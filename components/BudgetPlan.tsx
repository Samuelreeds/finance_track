'use client'

import { useEffect, useState } from 'react'
import type { BudgetPlan as BudgetPlanType, BudgetCategory } from '@/lib/types'
import { EXPENSE_CATEGORIES, BUDGET_COLORS } from '@/lib/types'

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)', fontSize: 13, outline: 'none',
}

export default function BudgetPlan() {
  const [plan, setPlan] = useState<BudgetPlanType | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  // Edit form state
  const [totalIncome, setTotalIncome] = useState(0)
  const [rows, setRows] = useState<{ category: string; allocated_amount: number; color: string }[]>([])
  const [saving, setSaving] = useState(false)

  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const load = () => {
    setLoading(true)
    fetch(`/api/budget?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then((data) => {
        setPlan(data)
        if (data) {
          setTotalIncome(data.total_income)
          setRows((data.categories ?? []).map((c: BudgetCategory) => ({
            category: c.category,
            allocated_amount: c.allocated_amount,
            color: c.color,
          })))
        }
        setLoading(false)
      })
  }

  useEffect(load, [month, year])

  const allocated = rows.reduce((s, r) => s + Number(r.allocated_amount), 0)
  const remaining = totalIncome - allocated

  const handleAddRow = () => {
    const usedCats = rows.map((r) => r.category)
    const cat = EXPENSE_CATEGORIES.find((c) => !usedCats.includes(c)) || 'Other'
    setRows((r) => [...r, { category: cat, allocated_amount: 0, color: BUDGET_COLORS[rows.length % BUDGET_COLORS.length] }])
  }

  const handleSave = async () => {
    setSaving(true)
    await fetch('/api/budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year, total_income: totalIncome, categories: rows }),
    })
    setSaving(false)
    setEditing(false)
    load()
  }

  if (loading) return (
    <div style={{ padding: 24 }}>
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton" style={{ height: 60, marginBottom: 12, borderRadius: 12 }} />
      ))}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--text-primary)' }}>Budget Plan</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
            Allocate your income across spending categories
          </p>
        </div>
        <button onClick={() => setEditing(!editing)} style={{
          padding: '10px 20px', background: editing ? 'transparent' : 'var(--accent)',
          color: editing ? 'var(--text-secondary)' : '#000',
          border: editing ? '1px solid var(--border)' : 'none',
          borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 13,
          fontFamily: 'var(--font-body)',
        }}>
          {editing ? 'Cancel' : plan ? 'Edit Budget' : 'Create Budget'}
        </button>
      </div>

      {/* Editor */}
      {editing && (
        <div className="animate-fade-up" style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-focus)',
          borderRadius: 14, padding: '24px',
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Total Monthly Income
            </label>
            <input type="number" min="0" placeholder="5000"
              value={totalIncome || ''} onChange={(e) => setTotalIncome(parseFloat(e.target.value) || 0)}
              style={{ ...inputStyle, maxWidth: 260, fontSize: 18, fontFamily: 'var(--font-mono)', padding: '12px 16px' }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
          </div>

          {/* Allocation remaining */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 14px', borderRadius: 9,
            background: remaining < 0 ? 'var(--expense-dim)' : 'var(--income-dim)',
            border: `1px solid ${remaining < 0 ? 'var(--expense)' : 'var(--income)'}22`,
            marginBottom: 16,
          }}>
            <span style={{ fontSize: 12, color: remaining < 0 ? 'var(--expense)' : 'var(--income)' }}>
              {remaining < 0 ? '⚠ Over-allocated by ' : '✓ Remaining unallocated: '}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: remaining < 0 ? 'var(--expense)' : 'var(--income)' }}>
              {fmt(Math.abs(remaining))}
            </span>
          </div>

          {/* Category rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rows.map((row, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: 10, alignItems: 'center' }}>
                <select value={row.category}
                  onChange={(e) => setRows((r) => r.map((x, j) => j === i ? { ...x, category: e.target.value } : x))}
                  style={{ ...inputStyle, cursor: 'pointer' }}>
                  {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" min="0" placeholder="Amount"
                  value={row.allocated_amount || ''}
                  onChange={(e) => setRows((r) => r.map((x, j) => j === i ? { ...x, allocated_amount: parseFloat(e.target.value) || 0 } : x))}
                  style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
                <input type="color" value={row.color}
                  onChange={(e) => setRows((r) => r.map((x, j) => j === i ? { ...x, color: e.target.value } : x))}
                  style={{ width: 38, height: 36, borderRadius: 8, border: '1px solid var(--border)', background: 'none', cursor: 'pointer', padding: 2 }} />
                <button onClick={() => setRows((r) => r.filter((_, j) => j !== i))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, lineHeight: 1 }}>
                  ×
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button onClick={handleAddRow} style={{
              padding: '9px 18px', background: 'transparent', color: 'var(--text-secondary)',
              border: '1px dashed var(--border)', borderRadius: 9, cursor: 'pointer', fontSize: 13,
            }}>
              + Add Category
            </button>
            <button onClick={handleSave} disabled={saving} style={{
              padding: '9px 24px', background: 'var(--accent)', color: '#000',
              border: 'none', borderRadius: 9, cursor: 'pointer', fontWeight: 600, fontSize: 13,
              opacity: saving ? 0.6 : 1,
            }}>
              {saving ? 'Saving…' : 'Save Budget'}
            </button>
          </div>
        </div>
      )}

      {/* Budget view */}
      {!editing && (
        <div className="animate-fade-up">
          {!plan ? (
            <div style={{
              textAlign: 'center', padding: '60px 24px',
              background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14,
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>◎</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 6 }}>No budget set for this month</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Create a budget to track how you spend against your plan</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Income bar */}
              <div style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 14, padding: '20px 24px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Budget</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 22, color: 'var(--text-primary)', fontWeight: 600 }}>
                    {fmt(plan.total_income)}
                  </p>
                </div>
                {/* Stacked bar */}
                <div style={{ height: 10, borderRadius: 99, background: 'var(--bg-hover)', overflow: 'hidden', display: 'flex' }}>
                  {(plan.categories ?? []).map((cat) => {
                    const pct = (cat.allocated_amount / plan.total_income) * 100
                    return (
                      <div key={cat.id} style={{
                        width: `${pct}%`, height: '100%',
                        background: cat.color,
                        transition: 'width 0.6s ease',
                      }} title={`${cat.category}: ${fmt(cat.allocated_amount)}`} />
                    )
                  })}
                </div>
                {/* Legend */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginTop: 12 }}>
                  {(plan.categories ?? []).map((cat) => (
                    <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: cat.color }} />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cat.category}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {(plan.categories ?? []).map((cat) => {
                  const spent = cat.spent_amount ?? 0
                  const pct = Math.min(100, (spent / cat.allocated_amount) * 100)
                  const over = spent > cat.allocated_amount
                  return (
                    <div key={cat.id} style={{
                      background: 'var(--bg-surface)', border: '1px solid var(--border)',
                      borderRadius: 12, padding: '18px 20px', position: 'relative', overflow: 'hidden',
                    }}>
                      <div style={{
                        position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
                        background: over ? 'var(--expense)' : cat.color, borderRadius: '12px 0 0 12px',
                      }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{cat.category}</span>
                        {over && <span style={{ fontSize: 10, background: 'var(--expense-dim)', color: 'var(--expense)', padding: '2px 7px', borderRadius: 20 }}>Over budget</span>}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: over ? 'var(--expense)' : 'var(--text-primary)', fontWeight: 600 }}>
                          {fmt(spent)}
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>/ {fmt(cat.allocated_amount)}</span>
                      </div>
                      <div style={{ height: 5, background: 'var(--bg-hover)', borderRadius: 99 }}>
                        <div style={{
                          height: '100%', width: `${pct}%`, borderRadius: 99,
                          background: over ? 'var(--expense)' : cat.color,
                          transition: 'width 0.6s ease',
                        }} />
                      </div>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                        {fmt(cat.allocated_amount - spent)} remaining
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
