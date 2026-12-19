-- FixKembalian member referral program
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referral_code text;

UPDATE public.profiles
SET referral_code = 'FK' || substr(upper(replace(gen_random_uuid()::text, '-', '')), 1, 10)
WHERE referral_code IS NULL OR btrim(referral_code) = '';

ALTER TABLE public.profiles
  ALTER COLUMN referral_code SET DEFAULT ('FK' || substr(upper(replace(gen_random_uuid()::text, '-', '')), 1, 10)),
  ALTER COLUMN referral_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_referral_code_uidx
  ON public.profiles (referral_code);

CREATE TABLE IF NOT EXISTS public.referrals (
  referred_user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  referrer_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  referral_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT referrals_no_self_referral CHECK (referred_user_id <> referrer_user_id)
);
CREATE INDEX IF NOT EXISTS referrals_referrer_user_id_idx ON public.referrals (referrer_user_id, created_at);

CREATE TABLE IF NOT EXISTS public.referral_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commission_id uuid NOT NULL UNIQUE REFERENCES public.affiliate_commissions(id) ON DELETE RESTRICT,
  referrer_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  referred_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  platform_share_amount numeric NOT NULL CHECK (platform_share_amount > 0),
  reward_amount numeric NOT NULL CHECK (reward_amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT referral_rewards_not_self CHECK (referrer_user_id <> referred_user_id)
);
CREATE INDEX IF NOT EXISTS referral_rewards_referrer_created_idx ON public.referral_rewards (referrer_user_id, created_at DESC);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_rewards ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE ON public.referrals, public.referral_rewards FROM anon, authenticated;
GRANT SELECT ON public.referrals, public.referral_rewards TO authenticated;

DROP POLICY IF EXISTS "Members view own referrals" ON public.referrals;
CREATE POLICY "Members view own referrals" ON public.referrals FOR SELECT TO authenticated
USING (referrer_user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Admins view all referrals" ON public.referrals;
CREATE POLICY "Admins view all referrals" ON public.referrals FOR SELECT TO authenticated
USING ((SELECT public.is_admin()) IS TRUE);

DROP POLICY IF EXISTS "Members view own referral rewards" ON public.referral_rewards;
CREATE POLICY "Members view own referral rewards" ON public.referral_rewards FOR SELECT TO authenticated
USING (referrer_user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Admins view all referral rewards" ON public.referral_rewards;
CREATE POLICY "Admins view all referral rewards" ON public.referral_rewards FOR SELECT TO authenticated
USING ((SELECT public.is_admin()) IS TRUE);

ALTER TABLE public.wallet_transactions DROP CONSTRAINT IF EXISTS transaction_type_check;
ALTER TABLE public.wallet_transactions ADD CONSTRAINT transaction_type_check
CHECK (transaction_type = ANY (ARRAY['cashback'::text, 'withdrawal'::text, 'adjustment'::text, 'referral_bonus'::text]));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE
  v_referral_code text;
  v_referrer_id uuid;
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  INSERT INTO public.wallets (user_id) VALUES (NEW.id);

  v_referral_code := upper(btrim(COALESCE(NEW.raw_user_meta_data ->> 'referral_code', '')));
  IF v_referral_code <> '' THEN
    SELECT id INTO v_referrer_id
    FROM public.profiles
    WHERE referral_code = v_referral_code AND id <> NEW.id AND role = 'user'
    LIMIT 1;
    IF v_referrer_id IS NOT NULL THEN
      INSERT INTO public.referrals (referred_user_id, referrer_user_id, referral_code)
      VALUES (NEW.id, v_referrer_id, v_referral_code)
      ON CONFLICT (referred_user_id) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_review_affiliate_commission(p_commission_id uuid, p_action text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE
  v_commission public.affiliate_commissions%ROWTYPE;
  v_cashback numeric;
  v_platform_amount numeric;
  v_wallet_balance numeric;
  v_referrer_id uuid;
  v_referral_bonus numeric := 0;
  v_validated_count integer := 0;
BEGIN
  IF COALESCE((SELECT public.is_admin()), false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;
  IF p_commission_id IS NULL THEN RAISE EXCEPTION 'Commission ID is required'; END IF;
  IF p_action IS NULL OR p_action NOT IN ('validate', 'reject') THEN
    RAISE EXCEPTION 'Action must be validate or reject';
  END IF;

  SELECT * INTO v_commission FROM public.affiliate_commissions
  WHERE id = p_commission_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Commission not found'; END IF;
  IF v_commission.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending commissions can be reviewed';
  END IF;

  IF p_action = 'reject' THEN
    UPDATE public.affiliate_commissions
    SET status = 'rejected', cashback_amount = 0,
        reviewed_by = (SELECT auth.uid()), reviewed_at = now()
    WHERE id = p_commission_id;
    RETURN jsonb_build_object('success', true, 'commission_id', p_commission_id, 'status', 'rejected');
  END IF;

  -- Existing split remains unchanged: 30% buyer, 70% platform.
  v_cashback := floor(v_commission.commission_amount * 0.30);
  v_platform_amount := v_commission.commission_amount - v_cashback;
  IF v_cashback <= 0 OR v_platform_amount <= 0 THEN
    RAISE EXCEPTION 'Calculated cashback or platform amount is invalid';
  END IF;

  UPDATE public.affiliate_commissions
  SET status = 'validated', cashback_amount = v_cashback,
      reviewed_by = (SELECT auth.uid()), reviewed_at = now()
  WHERE id = p_commission_id;

  INSERT INTO public.wallets (user_id, balance) VALUES (v_commission.user_id, v_cashback)
  ON CONFLICT (user_id) DO UPDATE SET balance = public.wallets.balance + EXCLUDED.balance
  RETURNING balance INTO v_wallet_balance;

  INSERT INTO public.wallet_transactions (user_id, transaction_type, amount, description, reference_id)
  VALUES (v_commission.user_id, 'cashback', v_cashback,
          'Cashback komisi affiliate tervalidasi', p_commission_id);
  INSERT INTO public.platform_revenue (commission_id, user_id, amount)
  VALUES (p_commission_id, v_commission.user_id, v_platform_amount);

  -- Serialize validations for each referred member before counting the first three.
  SELECT referrer_user_id INTO v_referrer_id
  FROM public.referrals WHERE referred_user_id = v_commission.user_id FOR UPDATE;

  IF v_referrer_id IS NOT NULL THEN
    SELECT count(*)::integer INTO v_validated_count
    FROM public.affiliate_commissions
    WHERE user_id = v_commission.user_id AND status = 'validated';

    IF v_validated_count <= 3 THEN
      v_referral_bonus := floor(v_platform_amount * 0.10);
      IF v_referral_bonus > 0 THEN
        INSERT INTO public.wallets (user_id, balance) VALUES (v_referrer_id, v_referral_bonus)
        ON CONFLICT (user_id) DO UPDATE SET balance = public.wallets.balance + EXCLUDED.balance;
        INSERT INTO public.wallet_transactions (user_id, transaction_type, amount, description, reference_id)
        VALUES (v_referrer_id, 'referral_bonus', v_referral_bonus,
                'Bonus ajak teman: 10% dari bagian platform', p_commission_id);
        INSERT INTO public.referral_rewards
          (commission_id, referrer_user_id, referred_user_id, platform_share_amount, reward_amount)
        VALUES (p_commission_id, v_referrer_id, v_commission.user_id, v_platform_amount, v_referral_bonus);
      END IF;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'success', true, 'commission_id', p_commission_id, 'status', 'validated',
    'cashback_amount', v_cashback, 'platform_revenue', v_platform_amount,
    'referral_bonus', v_referral_bonus, 'wallet_balance', v_wallet_balance
  );
END;
$function$;
