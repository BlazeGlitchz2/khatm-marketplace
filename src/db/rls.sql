-- Neon Serverless Postgres Row-Level Security (AGENTS.md Section 4)
-- Enforce BOTH ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY so table owners never bypass isolation.
-- Designed for Neon Managed Better Auth JWT claim helper `auth.user_id()`.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;

ALTER TABLE workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshops FORCE ROW LEVEL SECURITY;

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

ALTER TABLE payout_ledgers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_ledgers FORCE ROW LEVEL SECURITY;

ALTER TABLE paymob_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE paymob_events FORCE ROW LEVEL SECURITY;

ALTER TABLE consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_logs FORCE ROW LEVEL SECURITY;

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;

-- User can read/update only their own record
CREATE POLICY users_self_isolation ON users
  FOR ALL
  TO authenticated
  USING (auth_user_id = auth.user_id())
  WITH CHECK (auth_user_id = auth.user_id());

-- Workshop owner can manage own workshop; verified public storefront reads published workshops via view/service
CREATE POLICY workshops_owner_isolation ON workshops
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = workshops.owner_user_id
        AND u.auth_user_id = auth.user_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = workshops.owner_user_id
        AND u.auth_user_id = auth.user_id()
    )
  );

-- Buyers can read their own orders
CREATE POLICY orders_buyer_read ON orders
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = orders.buyer_user_id
        AND u.auth_user_id = auth.user_id()
    )
  );

-- Workshop owners can read only their own append-only payout ledger rows
CREATE POLICY payout_ledgers_workshop_read ON payout_ledgers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workshops w
      JOIN users u ON u.id = w.owner_user_id
      WHERE w.id = payout_ledgers.workshop_id
        AND u.auth_user_id = auth.user_id()
    )
  );

-- Consent logs and audit logs are strictly append-only (no client UPDATE/DELETE)
CREATE POLICY consent_logs_append_only ON consent_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY audit_logs_service_only ON audit_logs
  FOR SELECT
  TO authenticated
  USING (actor_id = auth.user_id());
