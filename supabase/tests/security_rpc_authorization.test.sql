-- FixKembalian: negative authorization tests for admin-only RPCs.
-- Run ONLY against an isolated Supabase development database after enabling pgTAP.
-- This test creates no application rows; each privileged call must fail at its
-- authorization guard before reaching any data-dependent operation.

begin;

select plan(16);

-- A UUID with no profiles row represents an authenticated ordinary user.
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000099', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

select is(public.is_admin(), false, 'ordinary authenticated user is not an admin');

select throws_ok(
  $$select public.admin_create_affiliate_commission(
    null::uuid, null::text, null::text, 10::numeric,
    null::uuid, 'shopee_direct'::text, null::text, null::text
  )$$,
  '42501', 'Admin access required',
  'ordinary user cannot create affiliate commission'
);

select throws_ok(
  $$select public.admin_review_affiliate_commission(
    null::uuid, 'validate'::text
  )$$,
  '42501', 'Admin access required',
  'ordinary user cannot review affiliate commission'
);

select throws_ok(
  $$select public.admin_update_affiliate_link(
    null::uuid, 'https://shopee.co.id/example'
  )$$,
  'P0001', 'Hanya admin yang boleh mengubah link affiliate',
  'ordinary user cannot update affiliate link'
);

select throws_ok(
  $$select public.approve_product_submission(
    null::uuid, 'https://shopee.co.id/product/1/2'
  )$$,
  'P0001', 'Hanya admin yang boleh menyetujui produk',
  'ordinary user cannot approve product submission'
);

select throws_ok(
  $$select public.reject_product_submission(
    null::uuid, 'not authorized'
  )$$,
  'P0001', 'Hanya admin yang boleh menolak produk',
  'ordinary user cannot reject product submission'
);

select throws_ok(
  $$select public.process_withdrawal(null::uuid, 'paid')$$,
  'P0001', 'Akses khusus admin',
  'ordinary user cannot process withdrawal'
);

-- Confirm anonymous execution is denied at the database privilege layer too.
select ok(
  not has_function_privilege('anon', 'public.is_admin()'::regprocedure, 'EXECUTE'),
  'anon cannot execute is_admin'
);
select ok(
  not has_function_privilege('anon', 'public.admin_create_affiliate_commission(uuid,text,text,numeric,uuid,text,text,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute admin_create_affiliate_commission'
);
select ok(
  not has_function_privilege('anon', 'public.admin_review_affiliate_commission(uuid,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute admin_review_affiliate_commission'
);
select ok(
  not has_function_privilege('anon', 'public.admin_update_affiliate_link(uuid,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute admin_update_affiliate_link'
);
select ok(
  not has_function_privilege('anon', 'public.approve_product_submission(uuid,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute approve_product_submission'
);
select ok(
  not has_function_privilege('anon', 'public.reject_product_submission(uuid,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute reject_product_submission'
);
select ok(
  not has_function_privilege('anon', 'public.process_withdrawal(uuid,text)'::regprocedure, 'EXECUTE'),
  'anon cannot execute process_withdrawal'
);

-- Authenticated users may call these RPCs only because each function performs
-- its own admin check. This is intentional; do not revoke indiscriminately.
select ok(
  has_function_privilege('authenticated', 'public.request_withdrawal(numeric,text,text,text,uuid)'::regprocedure, 'EXECUTE'),
  'authenticated users retain access to their own request_withdrawal RPC'
);
select ok(
  has_function_privilege('authenticated', 'public.is_admin()'::regprocedure, 'EXECUTE'),
  'authenticated users can evaluate is_admin for RLS/UI authorization'
);

select * from finish();
rollback;
