'use client'

import { useEffect, useState } from 'react'
import type { Transaction, SavingsGoal, BudgetPlan as BudgetPlanType } from '@/lib/types'

interface Props {
  onNavigate: (tab: any) => void
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

const StatCard = ({
  label, value, sub, color, delay = 0,
}: {
  label: string; value: string; sub?: string; color: string; delay?: number
}) => (
  <div
    className="animate-fade-up"
    style={{
      animationDelay: `${delay}ms`,
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      padding: '22px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 3,
      background: color, borderRadius: '14px 14px 0 0',
    }} />
    <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
      {label}
    </p>
    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>
      {value}
    </p>
    {sub && (
      <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>{sub}</p>
    )}
  </div>
)

export default function Dashboard({ onNavigate }: Props) {
  const [txns, setTxns] = useState<Transaction[]>([])
  const [savings, setSavings] = useState<SavingsGoal[]>([])
  const [budget, setBudget] = useState<BudgetPlanType | null>(null)
  const [loading, setLoading] = useState(true)

  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  useEffect(() => {
    Promise.all([
      fetch(`/api/transactions?month=${month}&year=${year}`).then((r) => r.json()),
      fetch('/api/savings').then((r) => r.json()),
      fetch(`/api/budget?month=${month}&year=${year}`).then((r) => r.json()),
    ]).then(([t, s, b]) => {
      setTxns(Array.isArray(t) ? t : [])
      setSavings(Array.isArray(s) ? s : [])
      setBudget(b)
      setLoading(false)
    })
  }, [month, year])

  const totalIncome  = txns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = txns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const net          = totalIncome - totalExpense
  const savingsRate  = totalIncome > 0 ? ((net / totalIncome) * 100).toFixed(0) : '0'

  const recentTxns = txns.slice(0, 5)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Hero heading */}
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 38, color: 'var(--text-primary)', lineHeight: 1.1 }}>
          Your Money,<br />
          <span style={{ color: 'var(--accent)' }}>At a Glance</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: 14 }}>
          {now.toLocaleString('default', { month: 'long', year: 'numeric' })} · {txns.length} transactions
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: 14 }}>
        <StatCard label="Total Income"   value={loading ? '—' : fmt(totalIncome)}  color="var(--income)"  delay={0}  sub="This month" />
        <StatCard label="Total Expenses" value={loading ? '—' : fmt(totalExpense)} color="var(--expense)" delay={80} sub="This month" />
        <StatCard label="Net Balance"    value={loading ? '—' : fmt(net)}          color={net >= 0 ? 'var(--income)' : 'var(--expense)'} delay={160} sub={net >= 0 ? 'Positive cash flow' : 'Deficit'} />
        <StatCard label="Savings Rate"   value={loading ? '—' : `${savingsRate}%`} color="var(--accent)"  delay={240} sub="Of total income" />
      </div>

      {/* Budget + Savings row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Budget overview */}
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '22px 24px',
        }}
          className="animate-fade-up" >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Budget Breakdown</p>
            <button
              onClick={() => onNavigate('budget')}
              style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
              Manage →
            </button>
          </div>
          {!budget || !budget.categories?.length ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No budget set</p>
              <button onClick={() => onNavigate('budget')}
                style={{ marginTop: 10, padding: '8px 16px', background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid var(--border-focus)', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>
                Create Budget
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {budget.categories.slice(0, 4).map((cat) => {
                const pct = Math.min(100, ((cat.spent_amount ?? 0) / cat.allocated_amount) * 100)
                return (
                  <div key={cat.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{cat.category}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
                        {fmt(cat.spent_amount ?? 0)} / {fmt(cat.allocated_amount)}
                      </span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-hover)', borderRadius: 99 }}>
                      <div style={{
                        height: '100%', width: `${pct}%`, borderRadius: 99,
                        background: pct > 85 ? 'var(--expense)' : cat.color,
                        transition: 'width 0.6s ease',
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Savings overview */}
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '22px 24px',
        }}
          className="animate-fade-up">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Savings Goals</p>
            <button
              onClick={() => onNavigate('savings')}
              style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
              Manage →
            </button>
          </div>
          {savings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No goals yet</p>
              <button onClick={() => onNavigate('savings')}
                style={{ marginTop: 10, padding: '8px 16px', background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid var(--border-focus)', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>
                Add Goal
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {savings.slice(0, 3).map((goal) => {
                const pct = Math.min(100, (goal.current_amount / goal.target_amount) * 100)
                return (
                  <div key={goal.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      background: 'var(--bg-elevated)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, flexShrink: 0,
                    }}>
                      {goal.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>{goal.name}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div style={{ height: 5, background: 'var(--bg-hover)', borderRadius: 99, marginTop: 6 }}>
                        <div style={{
                          height: '100%', width: `${pct}%`, borderRadius: 99,
                          background: 'var(--income)', transition: 'width 0.6s ease',
                        }} />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div style={{
        background: 'var(--bg-surface)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '22px 24px',
      }}
        className="animate-fade-up">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Recent Activity</p>
          <button onClick={() => onNavigate('transactions')}
            style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
            View all →
          </button>
        </div>
        {recentTxns.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
            No transactions this month
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentTxns.map((t) => (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 8,
                transition: 'background 0.15s',
              }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                    background: t.type === 'income' ? 'var(--income-dim)' : 'var(--expense-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14,
                  }}>
                    {t.type === 'income' ? '↑' : '↓'}
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>
                      {t.description || t.category}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {t.category} · {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600,
                  color: t.type === 'income' ? 'var(--income)' : 'var(--expense)',
                }}>
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
