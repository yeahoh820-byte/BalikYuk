-- Restrict buyer edits on internal product-submission fields.
-- Buyers retain UPDATE access only to their own archive/hide timestamps.
-- Admin note writes go through a SECURITY DEFINER RPC with an explicit admin check.

CREATE OR REPLACE FUNCTION public.admin_update_product_submission_note(
  p_submission_id uuid,
  p_admin_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_status text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Hanya admin yang boleh mengubah catatan pengajuan';
  END IF;

  IF p_submission_id IS NULL THEN
    RAISE EXCEPTION 'ID pengajuan wajib diisi';
  END IF;

  SELECT status
    INTO v_status
    FROM public.product_submissions
   WHERE id = p_submission_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pengajuan tidak ditemukan';
  END IF;

  IF v_status <> 'pending' THEN
    RAISE EXCEPTION 'Catatan hanya bisa diubah saat pengajuan masih menunggu';
  END IF;

  UPDATE public.product_submissions
     SET admin_note = NULLIF(pg_catalog.btrim(p_admin_note), '')
   WHERE id = p_submission_id;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'submission_id', p_submission_id,
    'status', 'pending'
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_update_product_submission_note(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_product_submission_note(uuid, text) TO authenticated;

REVOKE UPDATE (status, admin_note, affiliate_url)
  ON TABLE public.product_submissions
  FROM authenticated;
