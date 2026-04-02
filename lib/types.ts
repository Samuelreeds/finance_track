// ============================================
// SHARED TYPES
// ============================================

export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  description?: string
  date: string
  created_at: string
}

export interface BudgetPlan {
  id: string
  month: number
  year: number
  total_income: number
  created_at: string
  categories?: BudgetCategory[]
}

export interface BudgetCategory {
  id: string
  budget_plan_id: string
  category: string
  allocated_amount: number
  color: string
  spent_amount?: number // computed from transactions
}

export interface SavingsGoal {
  id: string
  name: string
  target_amount: number
  current_amount: number
  deadline?: string
  icon: string
  created_at: string
}

// ============================================
// FORM PAYLOADS
// ============================================

export type CreateTransactionPayload = Omit<Transaction, 'id' | 'created_at'>
export type CreateBudgetPayload = {
  month: number
  year: number
  total_income: number
  categories: Array<{ category: string; allocated_amount: number; color: string }>
}
export type CreateSavingsGoalPayload = Omit<SavingsGoal, 'id' | 'created_at'>
export type UpdateSavingsGoalPayload = { id: string; current_amount: number }

// ============================================
// CONSTANTS
// ============================================

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Food & Dining',
  'Transport',
  'Health',
  'Entertainment',
  'Shopping',
  'Education',
  'Utilities',
  'Subscriptions',
  'Other',
] as const

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Business',
  'Gift',
  'Side Income',
  'Other',
] as const

export const BUDGET_COLORS = [
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#f97316', // orange
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#ef4444', // red
  '#6b7280', // gray
]
