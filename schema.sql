-- ============================================
-- EXPENSE TRACKER — SUPABASE SCHEMA
-- ============================================

-- Transactions (income + expense)
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount      NUMERIC(12, 2) NOT NULL,
  category    TEXT NOT NULL,
  description TEXT,
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Budget plans (monthly)
CREATE TABLE IF NOT EXISTS budget_plans (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month        INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year         INTEGER NOT NULL,
  total_income NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(month, year)
);

-- Budget category allocations
CREATE TABLE IF NOT EXISTS budget_categories (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_plan_id   UUID NOT NULL REFERENCES budget_plans(id) ON DELETE CASCADE,
  category         TEXT NOT NULL,
  allocated_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  color            TEXT DEFAULT '#f59e0b',
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Savings goals
CREATE TABLE IF NOT EXISTS savings_goals (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  target_amount  NUMERIC(12, 2) NOT NULL,
  current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  deadline       DATE,
  icon           TEXT DEFAULT '🎯',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (enable when adding auth)
-- ============================================
-- ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE budget_plans ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

-- ============================================
-- SEED: Sample expense categories for UI
-- ============================================
-- Common expense categories:
-- Housing, Food & Dining, Transport, Health, Entertainment,
-- Shopping, Education, Utilities, Savings, Other

-- Common income categories:
-- Salary, Freelance, Investment, Business, Gift, Other
