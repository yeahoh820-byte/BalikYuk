# Financial ledger gap analysis

**Review date:** 18 December 2026  
**Scope:** Read-only inspection of the connected Supabase public schema, selected RPC definitions, constraints, and RLS policies.  
**Project:** `fecxlbvomnwksypfgama`  
**Important:** Findings only. No live database objects or data were changed.

## Current foundation

The database already has these useful components:
- `affiliate_commissions` with pending, validated, and rejected statuses.
- `wallets` with one wallet per user and a non-negative balance constraint.
- `wallet_transactions` for cashback, withdrawal, and adjustment events.
- `platform_revenue` with a unique commission reference.
- `withdrawals` with pending, approved, paid, and rejected states.
- RLS policies that restrict user reads to their own financial records and reserve privileged reads for admins.
- `request_withdrawal` uses a request key and checks that a reused key has identical request details.
- `admin_review_affiliate_commission` locks a pending commission row before validating/rejecting it and validates only pending records.
- `process_withdrawal` locks a withdrawal row and limits transitions based on its current status.

## Important gaps before real cashback payouts

### 1. Commission ingestion is not idempotent at the database level

The inspected `admin_create_affiliate_commission` validates the provider and a non-empty `source_item_key`, but inserts a new row every time. The live schema has no unique constraint on a partner transaction identifier or on the source item key/provider combination. A repeated import or admin retry can therefore create duplicate pending commission rows for the same partner event.

**Required design:** define the partner's true event identity first. Add a unique idempotency key scoped to provider (and, if needed, report/event type). The ingestion RPC should use that key to return the existing event or safely reconcile an update, never create a second commission for the same partner event. Do not assume `source_item_key` is globally unique until the partner confirms its semantics.

### 2. Commission lifecycle does not represent partner reversals

The live commission status constraint permits only `pending`, `validated`, and `rejected`. It does not represent cancelled, returned, reversed, or clawed-back commissions. There is no inspected immutable partner-event ledger for status changes.

**Required design:** retain source events append-only and model partner status transitions explicitly. If a previously credited commission is reversed, create a compensating wallet ledger entry and reconcile the wallet balance atomically; never silently rewrite the original cashback transaction or erase its history. A reversal must be tied to the original partner event and be idempotent.

### 3. Wallet balance is a mutable cached total, not a derived ledger balance

The `wallets.balance` column is mutable. The commission review RPC increments it and inserts a wallet transaction in one transaction, which is a useful start, but there is no database-enforced unique link preventing a duplicate cashback ledger event for the same commission. A future RPC change or a duplicate ingestion path could cause double credit if not guarded by a unique event reference.

**Required design:** add a unique idempotency/reference constraint for cashback credits and reversals, and implement every balance mutation in one locked server-side transaction. Provide a reconciliation query that compares each wallet balance with the signed sum of its ledger entries. Consider deriving balance from the ledger in the longer term.

### 4. Commission split is hard-coded in the validation RPC

The inspected review function calculates customer cashback as 30% of the affiliate commission and platform revenue as the remainder. This matches the current initial business rule, but the percentage is embedded in function code rather than a versioned configuration record.

**Required design:** record the split rate and calculation version on each commission at ingestion/validation time, or use a versioned provider/business configuration. Historical transactions must remain reproducible if the rate changes later. Customer share is based on actual eligible affiliate commission, not product price.

### 5. Withdrawal flow needs stronger positive-path and concurrency tests

The existing flow debits wallet balance when the withdrawal request is created, then marks the request approved/paid or refunds it on rejection. The request key has a unique constraint, and the function locks the wallet row before checking balance. The admin processing function locks the withdrawal row and rejects invalid repeated transitions.

**Required design/tests:** verify duplicate requests under concurrent sessions; verify only one refund on rejection; verify approval and paid transitions cannot be replayed; ensure every debit/refund has exactly one ledger entry; and verify the wallet's cached balance reconciles with the ledger after each transition. Do not test against customer accounts or production balances.

## Safe implementation order

1. Keep the live project read-only while the schema baseline and current RPCs are reviewed.
2. Write a migration proposal and pgTAP tests in the repository only.
3. Obtain owner approval for an isolated development database/branch before creating it, because compute may be billable.
4. Reproduce the schema in isolation and run negative authorization plus positive financial-path tests.
5. Review all diffs, grants, SECURITY DEFINER settings, RLS, constraints, and rollback strategy.
6. Only after partner transaction data is contractually/technically authorized, enable ingestion.
7. Enable real wallet credit and withdrawal only after idempotency, reversals, reconciliation, and payout operations pass isolated tests.

## Explicit non-goals

- No live migration, table alteration, or data update.
- No invented partner commission events or fake customer balances.
- No marketplace scraping, private endpoints, or unapproved API usage.
- No live payout or withdrawal processing.
