# Database baseline and security test runbook

This runbook prevents future database changes from being improvised against the live project.

## Current state

- The connected Supabase project is `fecxlbvomnwksypfgama`.
- The hosted database contains nine application tables and multiple functions.
- Supabase migration history currently returns no migration records.
- No isolated Supabase development branch has been created. Creating one may incur compute charges and must be approved before use.
- The repository now contains a pgTAP negative-authorization test at `supabase/tests/security_rpc_authorization.test.sql`. It has **not** been executed against the live database.

## Capture a schema baseline safely

Use the Supabase CLI from a trusted local development environment after verifying the linked project reference:

```sh
supabase link --project-ref fecxlbvomnwksypfgama
supabase db dump --linked --schema public --file supabase/schema-baseline.sql
```

The dump command reads the linked database schema; it does not apply changes. Review the generated file before committing it. Treat the output as a snapshot of the current hosted schema, not automatically as a migration that can be replayed against a database containing data.

Before creating a replayable baseline migration:

1. Capture the schema and extensions required by the project.
2. Identify objects managed outside the `public` schema, including Auth hooks and Storage policies if any.
3. Compare the snapshot against a clean, disposable database.
4. Resolve dependencies, ownership, grants, RLS policies, triggers, and function settings.
5. Run migrations and tests on an isolated development database.
6. Only then propose a reviewed migration plan for production. Never run a guessed baseline against production.

## Run the pgTAP authorization test

The test file checks that a logged-in user with no admin profile cannot call six admin-only RPCs, that `is_admin()` returns false for that user, and that anonymous execution is denied for the privileged RPCs, including `is_admin()`.

It uses a synthetic UUID with no profile row. The admin guards should reject each call before any application row can be changed. It also checks that authenticated access remains available for `request_withdrawal` and `is_admin()`.

Run only in an isolated Supabase development database with the pgTAP extension enabled:

```sh
supabase test db
```

Expected result: all 16 assertions pass. If the schema is not available in the isolated database or pgTAP is not enabled, the test setup is incomplete; do not work around that by running it against production.

## Required next test layer

The negative tests do not yet prove that a real admin can successfully perform each operation. Add positive-path tests using a disposable admin and disposable rows in a development database. Cover at least:

- admin creates a commission and duplicate source keys are handled safely;
- admin validates/rejects a pending commission exactly once;
- cashback and platform revenue sum to the source commission;
- wallet balance and ledger entries remain consistent;
- admin approves/rejects product submissions with valid/invalid URLs;
- withdrawal request is idempotent for the same request key;
- withdrawal approve, paid, and reject transitions cannot be replayed or double-refunded.

Never test financial state transitions with real customer accounts or production balances.

## Operational note

Creating a Supabase development branch may incur hourly compute charges. Do not create one until the owner explicitly agrees to the displayed cost. No development branch has been created as part of this work.
