# Shopee affiliate provider configuration

**Status:** Design prepared; not applied to Supabase.  
**Owner confirmation:** The owner confirmed Shopee affiliate identifier `11393331057` for FixKembalian on 18 December 2026.

## Current verified state

The live database currently has one row in `public.affiliate_providers`:

- `provider_code`: `shopee_direct`
- `display_name`: `Shopee Direct`
- `is_active`: `true`

The table currently contains only `provider_code`, `display_name`, `is_active`, and `created_at`. It does not yet have an affiliate identifier column.

The live `public.approve_product_submission(uuid,text)` function is `SECURITY DEFINER`, has an empty fixed `search_path`, checks `public.is_admin()`, validates a Shopee product URL, and locks the pending submission. It currently embeds `affiliate_id=11393331057` in the redirect URL. No database changes have been made as part of this design.

## Intended implementation

1. Add a nullable `affiliate_id` text column to `public.affiliate_providers`.
2. Add a database check constraint allowing only 1–32 decimal digits or NULL. Do not treat this identifier as a secret; it is part of the generated attribution URL.
3. Populate the existing `shopee_direct` provider row with the owner-confirmed identifier `11393331057`. The migration must assert that exactly one matching provider row exists; it must fail rather than silently seed zero or multiple rows.
4. Update `approve_product_submission` to read the identifier from the active `shopee_direct` provider row. It must fail closed before inserting a product if the provider is absent, inactive, NULL, or malformed.
5. Keep the admin authorization check, fixed empty `search_path`, URL validation, pending-row lock, and existing response contract. Use fully qualified object names and `pg_catalog` functions.
6. Add an append-only provider-configuration audit record for changes to the affiliate identifier. Record provider code, previous value, new value, timestamp, and authenticated actor when available. Restrict audit-table reads/writes to trusted administrative/server-side paths; do not grant anonymous or ordinary authenticated direct writes.
7. Expose configuration changes only through a separately authorized admin operation after the admin UI and its authorization tests are reviewed. Do not add a public client-side setting or put partner credentials in frontend code.

## Function behavior (target)

The approval function should retrieve the provider configuration using a qualified query similar to:

```sql
select affiliate_id
into v_affiliate_id
from public.affiliate_providers
where provider_code = 'shopee_direct'
  and is_active = true;

if not found
   or v_affiliate_id is null
   or v_affiliate_id !~ '^[0-9]{1,32}$' then
  raise exception 'Konfigurasi affiliate Shopee belum valid';
end if;
```

The redirect should concatenate the validated `v_affiliate_id`, not a literal identifier. The real migration must preserve the exact deployed function signature, return type, owner/grants, security-definer setting, fixed search path, and existing admin guard.

## Required tests before rollout

- The existing owner-confirmed ID is stored on exactly one active `shopee_direct` row.
- A valid pending Shopee submission produces a redirect containing `affiliate_id=11393331057`.
- Missing, inactive, NULL, and malformed provider configuration fails before any product or submission row is changed.
- A normal authenticated user cannot approve products or alter provider configuration.
- Anonymous callers cannot execute privileged configuration operations.
- An authorized admin can change the identifier and the audit trail records old/new values and actor.
- Repeated approval cannot create duplicate products or reprocess a non-pending submission.
- Existing product URL validation and `sub_id` generation remain intact.

## Safe rollout gate

The connected production database has no recorded migration history, while its hosted schema already contains application objects. Therefore this design must not be applied directly to production or represented as a ready-to-run migration yet.

Before implementation:

1. Create an isolated Supabase development branch only after the owner reviews and approves any displayed compute cost.
2. Reproduce and review the current schema baseline in version control.
3. Generate the migration using the Supabase CLI workflow, then apply it only to development.
4. Inspect the resulting function definition, grants, RLS, and audit-table access.
5. Run pgTAP negative and positive-path tests plus the financial-ledger regression suite.
6. Review the migration diff and obtain explicit approval before any production rollout.

**No production database, Auth setting, Edge Function, Cloudflare production deployment, or marketplace integration was changed for this work.**
