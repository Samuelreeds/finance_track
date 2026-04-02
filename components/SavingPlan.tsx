'use client'

import { useEffect, useState } from 'react'
import type { SavingsGoal, CreateSavingsGoalPayload } from '@/lib/types'

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
  borderRadius: 9, color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none',
  transition: 'border-color 0.18s',
}

const GOAL_ICONS = ['🎯', '🏠', '✈️', '🚗', '💻', '🎓', '💍', '🏖️', '📦', '💰', '🛡️', '🧘']

export default function SavingPlan() {
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [depositId, setDepositId] = useState<string | null>(null)
  const [depositAmount, setDepositAmount] = useState('')

  const [form, setForm] = useState<CreateSavingsGoalPayload>({
    name: '', target_amount: 0, current_amount: 0, icon: '🎯', deadline: undefined,
  })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    fetch('/api/savings').then((r) => r.json()).then((data) => {
      setGoals(Array.isArray(data) ? data : [])
      setLoading(false)
    })
  }

  useEffect(load, [])

  const handleCreate = async () => {
    if (!form.name || !form.target_amount) return
    setSaving(true)
    await fetch('/api/savings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, target_amount: Number(form.target_amount), current_amount: Number(form.current_amount) }),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ name: '', target_amount: 0, current_amount: 0, icon: '🎯' })
    load()
  }

  const handleDeposit = async (goal: SavingsGoal) => {
    const amt = parseFloat(depositAmount)
    if (isNaN(amt) || amt <= 0) return
    await fetch('/api/savings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: goal.id, current_amount: Math.min(goal.target_amount, goal.current_amount + amt) }),
    })
    setDepositId(null)
    setDepositAmount('')
    load()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/savings?id=${id}`, { method: 'DELETE' })
    load()
  }

  const totalTarget  = goals.reduce((s, g) => s + g.target_amount, 0)
  const totalSaved   = goals.reduce((s, g) => s + g.current_amount, 0)
  const daysUntil    = (d?: string) => {
    if (!d) return null
    const days = Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)
    return days > 0 ? days : 0
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--text-primary)' }}>Savings Goals</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
            Track and grow your savings towards big goals
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', background: 'var(--accent)', color: '#000',
          border: 'none', borderRadius: 10, cursor: 'pointer',
          fontWeight: 600, fontSize: 13,
        }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Goal
        </button>
      </div>

      {/* Summary */}
      {goals.length > 0 && (
        <div className="animate-fade-up" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {[
            { label: 'Total Saved', value: fmt(totalSaved), color: 'var(--income)' },
            { label: 'Total Target', value: fmt(totalTarget), color: 'var(--accent)' },
            { label: 'Progress', value: `${totalTarget > 0 ? ((totalSaved / totalTarget) * 100).toFixed(0) : 0}%`, color: 'var(--text-primary)' },
          ].map((s) => (
            <div key={s.label} style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '16px 20px', textAlign: 'center',
            }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create form */}
      {showForm && (
        <div className="animate-fade-up" style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-focus)',
          borderRadius: 14, padding: '24px',
        }}>
          <p style={{ fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>New Savings Goal</p>

          {/* Icon picker */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Icon</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {GOAL_ICONS.map((ic) => (
                <button key={ic} onClick={() => setForm((f) => ({ ...f, icon: ic }))} style={{
                  width: 40, height: 40, borderRadius: 10, border: '1px solid',
                  borderColor: form.icon === ic ? 'var(--accent)' : 'var(--border)',
                  background: form.icon === ic ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                  cursor: 'pointer', fontSize: 20,
                }}>
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Goal Name</label>
              <input type="text" placeholder="e.g. Emergency Fund, New Laptop..."
                value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Target Amount</label>
              <input type="number" min="0" placeholder="5000"
                value={form.target_amount || ''}
                onChange={(e) => setForm((f) => ({ ...f, target_amount: parseFloat(e.target.value) || 0 }))}
                style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Already Saved</label>
              <input type="number" min="0" placeholder="0"
                value={form.current_amount || ''}
                onChange={(e) => setForm((f) => ({ ...f, current_amount: parseFloat(e.target.value) || 0 }))}
                style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Target Date (optional)</label>
              <input type="date" value={form.deadline || ''}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                style={{ ...inputStyle, maxWidth: 220 }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button onClick={handleCreate} disabled={saving} style={{
              padding: '10px 28px', background: 'var(--accent)', color: '#000',
              border: 'none', borderRadius: 9, cursor: 'pointer', fontWeight: 600, fontSize: 13,
              opacity: saving ? 0.6 : 1,
            }}>
              {saving ? 'Saving…' : 'Create Goal'}
            </button>
            <button onClick={() => setShowForm(false)} style={{
              padding: '10px 20px', background: 'transparent', color: 'var(--text-secondary)',
              border: '1px solid var(--border)', borderRadius: 9, cursor: 'pointer', fontSize: 13,
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Goals grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 200, borderRadius: 14 }} />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 24px',
          background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14,
        }}
          className="animate-fade-up">
          <div style={{ fontSize: 40, marginBottom: 12 }}>◇</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 4 }}>No savings goals yet</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Set targets for things you're saving towards</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}
          className="animate-fade-up">
          {goals.map((goal) => {
            const pct = Math.min(100, (goal.current_amount / goal.target_amount) * 100)
            const days = daysUntil(goal.deadline)
            const isComplete = pct >= 100

            return (
              <div key={goal.id} style={{
                background: 'var(--bg-surface)', border: `1px solid ${isComplete ? 'rgba(52,211,153,0.3)' : 'var(--border)'}`,
                borderRadius: 14, padding: '22px', position: 'relative', overflow: 'hidden',
                transition: 'border-color 0.2s',
              }}>
                {isComplete && (
                  <div style={{
                    position: 'absolute', top: 12, right: 12,
                    background: 'var(--income-dim)', color: 'var(--income)',
                    fontSize: 10, padding: '3px 8px', borderRadius: 20, fontWeight: 600, letterSpacing: '0.05em',
                  }}>
                    COMPLETE ✓
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: 'var(--bg-elevated)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24,
                  }}>
                    {goal.icon}
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{goal.name}</p>
                    {days !== null && (
                      <p style={{ fontSize: 11, color: days < 30 ? 'var(--expense)' : 'var(--text-muted)' }}>
                        {days === 0 ? 'Deadline today!' : `${days} days left`}
                      </p>
                    )}
                  </div>
                </div>

                {/* Circular-ish progress bar */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {fmt(goal.current_amount)}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)', alignSelf: 'flex-end', marginBottom: 2 }}>
                      / {fmt(goal.target_amount)}
                    </span>
                  </div>
                  <div style={{ height: 8, background: 'var(--bg-hover)', borderRadius: 99 }}>
                    <div style={{
                      height: '100%', width: `${pct}%`, borderRadius: 99,
                      background: isComplete ? 'var(--income)' : 'linear-gradient(90deg, var(--accent), var(--income))',
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>
                    {pct.toFixed(0)}% · {fmt(goal.target_amount - goal.current_amount)} to go
                  </p>
                </div>

                {/* Deposit */}
                {depositId === goal.id ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input type="number" min="0" placeholder="Amount to add"
                      value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)}
                      style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-focus)', borderRadius: 8, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none' }}
                      autoFocus />
                    <button onClick={() => handleDeposit(goal)} style={{
                      padding: '8px 14px', background: 'var(--income)', color: '#000',
                      border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 12,
                    }}>+Add</button>
                    <button onClick={() => setDepositId(null)} style={{
                      padding: '8px', background: 'transparent', border: '1px solid var(--border)',
                      borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)',
                    }}>×</button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {!isComplete && (
                      <button onClick={() => { setDepositId(goal.id); setDepositAmount('') }} style={{
                        flex: 1, padding: '8px', background: 'var(--income-dim)', color: 'var(--income)',
                        border: '1px solid rgba(52,211,153,0.2)', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 500,
                      }}>
                        + Add Funds
                      </button>
                    )}
                    <button onClick={() => handleDelete(goal.id)} style={{
                      padding: '8px 12px', background: 'transparent', color: 'var(--text-muted)',
                      border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', fontSize: 12,
                    }}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
