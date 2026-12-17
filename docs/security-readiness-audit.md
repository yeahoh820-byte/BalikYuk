# FixKembalian security readiness audit

**Review date:** 18 December 2026  
**Scope:** Read-only review of the current FixKembalian frontend and connected Supabase project.  
**Environment:** Supabase project `fecxlbvomnwksypfgama`; Git branch `feature/fixkembalian-catalog-demo`.  
**Important:** This report records observations only. No database, Auth, Edge Function, production, or marketplace settings were changed.

## Executive summary

The current Supabase database has useful baseline protections: all nine inspected public tables have Row Level Security enabled; the browser uses a Supabase publishable key rather than a service-role key; and the inspected privileged RPC functions deny anonymous execution. The profile table exposes no client UPDATE grant or UPDATE policy, so the ordinary browser client cannot self-promote a profile role through the Data API.

The project is **not yet security-clear for a public financial/cashback launch**. Supabase reports leaked-password protection disabled. Its database linter also reports eight SECURITY DEFINER functions executable by authenticated users. Manual inspection found role/authentication guards in the inspected functions, but those functions remain high-impact privileged code and need continued review and automated authorization tests. The dashboard warning should be addressed before opening registration broadly.

## Verified positive controls

### Database and RLS

The live schema inspection found RLS enabled on all nine public tables:

- `profiles`
- `wallets`
- `products`
- `affiliate_commissions`
- `wallet_transactions`
- `withdrawals`
- `product_submissions`
- `affiliate_providers`
- `platform_revenue`

The inspected policies scope ordinary user reads to their own profile, wallet, commission, transaction, and withdrawal rows. Product-submission policies scope buyer reads and writes to the authenticated user's own rows, while admin policies use the `is_admin()` helper.

### Privileged data access

The browser client uses a key with the `sb_publishable_` prefix. This is the intended public-client key type; it is not a service-role key. The current frontend source did not show a service-role key in the inspected client initialization.

The live grants query showed no `anon` table grants among the inspected public tables. Authenticated table grants are mostly SELECT-only; direct writes to wallet balances, commission records, wallet transactions, withdrawals, and platform revenue are not granted to ordinary authenticated clients.

The `profiles` table has SELECT grants and owner/admin SELECT policies, but no authenticated UPDATE grant or UPDATE policy in the inspected schema. This is an important protection for the `role` field.

### RPC and Edge Function checks

The eight SECURITY DEFINER functions reported by Supabase are:

- `admin_create_affiliate_commission`
- `admin_review_affiliate_commission`
- `admin_update_affiliate_link`
- `approve_product_submission`
- `is_admin`
- `process_withdrawal`
- `reject_product_submission`
- `request_withdrawal`

The inspected function privileges show anonymous execution denied and authenticated execution allowed. Manual source inspection found admin-role checks in the admin-only RPCs and an `auth.uid()` login check in `request_withdrawal`. This is consistent with the intended client workflow, but SECURITY DEFINER functions bypass ordinary RLS during execution and must be treated as privileged server-side endpoints.

The `generate-affiliate-link` Edge Function is active with JWT verification enabled. Its inspected source checks the caller's profile role before allowing the admin action.

## Findings and required follow-up

### 1. Leaked password protection is disabled

**Severity:** Warning  
**Evidence:** Supabase Security Issues reported `auth_leaked_password_protection` as disabled.

**Action:** In Supabase Dashboard, open Authentication → Settings / Password Security and enable leaked-password protection if the project plan supports it. Supabase documentation says this feature is available on Pro and above. If the current plan does not support it, record the limitation and keep a strong minimum password policy.

Reference: https://supabase.com/docs/guides/auth/password-security

### 2. SECURITY DEFINER RPCs are callable by authenticated users

**Severity:** Warning requiring manual review  
**Evidence:** Supabase reported eight functions. The inspected grants deny `anon` execution, but allow `authenticated` execution. Admin-only functions must retain a server-side role check inside the function body; hiding admin controls in the UI is not an authorization boundary.

**Action:** Add explicit automated tests proving a normal authenticated user cannot execute each admin-only operation, and that the intended admin can. Recheck function ownership, fixed `search_path`, grants, and every authorization branch after any function edit. Do not blindly revoke authenticated execution from all eight functions: `request_withdrawal` is a user-facing authenticated operation, and `is_admin()` is used by policies and the UI.

### 3. Database migration history is empty

**Severity:** Operational readiness gap  
**Evidence:** Supabase migration listing returned no migration records even though the hosted schema contains application tables and functions.

**Action:** Before the next database change, establish a reviewed, reproducible schema baseline in version control. Do not generate or apply a guessed migration against production. First capture the live schema, review it, and agree on a safe migration workflow with a separate development database/branch.

### 4. Authentication configuration needs a launch checklist

**Severity:** Launch gate  
**Action:** Before public registration, review email confirmation, password reset redirect URLs, allowed site URLs, password policy, leaked-password protection availability, rate limits, and email delivery configuration. Test sign-up, sign-in, reset, and recovery on the exact preview/production domains.


### 5. Affiliate account identifier is hard-coded in product approval RPC

**Severity:** Configuration / attribution risk  
**Evidence:** The inspected `approve_product_submission` function constructs a Shopee affiliate redirect URL using a literal `affiliate_id=11393331057`. The owner has now explicitly confirmed `11393331057` as the intended Shopee affiliate identifier for FixKembalian.

**Action:** Confirmation is complete, but the database implementation is not. Move the identifier into validated provider configuration, ensure the approval RPC fails closed when the provider is missing/inactive or the ID is invalid, and record configuration changes in an audit trail. The proposed implementation is documented in `docs/affiliate-provider-configuration.md`. Do not expose private partner credentials in frontend code.

### 6. Privileged RPC negative tests have been added but are not yet run

**Severity:** Verification pending  
**Evidence:** `supabase/tests/security_rpc_authorization.test.sql` contains 16 pgTAP assertions covering an ordinary authenticated user's access to six admin-only RPCs, the `is_admin()` result, anonymous execution denial, and expected authenticated access for the user-facing helper functions.

**Action:** Run these tests only against an isolated development database after the current schema is safely reproduced and pgTAP is enabled. The test file has not been executed against production. Add positive-path admin tests and financial-ledger invariants before enabling withdrawals or cashback payouts.

## Explicitly not changed

- No Supabase database DDL, rows, policies, grants, Auth settings, or Edge Function deployments.
- No Cloudflare production deployment or production configuration.
- No marketplace API, affiliate attribution, or payout integration.
- No merge of the GitHub pull request.

## Launch decision

**Current status: prototype / partner-review preparation only.**

Do not enable live cashback, real withdrawals, or public financial claims until the authentication warning is addressed, privileged RPC authorization tests pass, migration history is reproducible, and the relevant marketplace permissions and attribution tests are confirmed.

This is a technical readiness review, not a penetration test, legal opinion, or guarantee of security.