-- Allow a buyer to auto-process only their own pending Shopee submission.
-- Admins retain the ability to process any pending submission for recovery/support.
-- The row lock makes concurrent retries idempotent: only one request can approve it.

CREATE OR REPLACE FUNCTION public.approve_product_submission(
  p_submission_id uuid,
  p_resolved_product_url text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_submission record;
  v_product_id uuid;
  v_product_url text;
  v_affiliate_url text;
  v_match text[];
  v_title text;
BEGIN
  IF p_submission_id IS NULL THEN
    RAISE EXCEPTION 'ID pengajuan wajib diisi';
  END IF;

  IF p_resolved_product_url IS NULL THEN
    RAISE EXCEPTION 'URL produk wajib diisi';
  END IF;

  -- Authorization is enforced inside the privileged function.
  -- Non-admin callers can only lock a pending row they own.
  SELECT *
    INTO v_submission
    FROM public.product_submissions
   WHERE id = p_submission_id
     AND status = 'pending'
     AND platform = 'shopee'
     AND (
       public.is_admin()
       OR user_id = (SELECT auth.uid())
     )
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pengajuan tidak ditemukan, bukan milik akun ini, atau sudah diproses';
  END IF;

  v_match := pg_catalog.regexp_match(
    p_resolved_product_url,
    '^https://shopee[.]co[.]id/product/([0-9]+)/([0-9]+)/?$'
  );

  IF v_match IS NULL THEN
    RAISE EXCEPTION 'URL produk Shopee tidak valid';
  END IF;

  v_product_url := p_resolved_product_url;
  v_title := COALESCE(
    NULLIF(pg_catalog.btrim(v_submission.product_name), ''),
    'Produk Shopee ' || v_match[2]
  );

  -- Preserve the existing configured Shopee affiliate ID and per-submission sub_id.
  v_affiliate_url :=
    'https://s.shopee.co.id/an_redir?origin_link=' ||
    pg_catalog.replace(
      pg_catalog.replace(v_product_url, ':', '%3A'),
      '/', '%2F'
    ) ||
    '&affiliate_id=11393331057&sub_id=by_' ||
    pg_catalog.left(
      pg_catalog.replace(p_submission_id::text, '-', ''),
      16
    );

  INSERT INTO public.products (
    title,
    original_url,
    affiliate_url,
    marketplace,
    is_active
  )
  VALUES (
    v_title,
    v_product_url,
    v_affiliate_url,
    'shopee',
    true
  )
  RETURNING id INTO v_product_id;

  UPDATE public.product_submissions
     SET status = 'approved',
         affiliate_url = v_affiliate_url
   WHERE id = p_submission_id;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'submission_id', p_submission_id,
    'product_id', v_product_id,
    'status', 'approved',
    'affiliate_url', v_affiliate_url
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.approve_product_submission(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_product_submission(uuid, text) TO authenticated;
