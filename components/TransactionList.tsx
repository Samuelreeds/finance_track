'use client'

import { useEffect, useState } from 'react'
import type { Transaction, CreateTransactionPayload, TransactionType } from '@/lib/types'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/types'

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
  borderRadius: 9, color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none',
  transition: 'border-color 0.18s',
}

const labelStyle: React.CSSProperties = {
  fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em',
  textTransform: 'uppercase', display: 'block', marginBottom: 6,
}

export default function TransactionList() {
  const [txns, setTxns] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')

  // Form state
  const [form, setForm] = useState<CreateTransactionPayload>({
    type: 'expense', amount: 0, category: 'Food & Dining',
    description: '', date: new Date().toISOString().split('T')[0],
  })
  const [saving, setSaving] = useState(false)

  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const load = () => {
    setLoading(true)
    fetch(`/api/transactions?month=${month}&year=${year}&limit=100`)
      .then((r) => r.json())
      .then((data) => { setTxns(Array.isArray(data) ? data : []); setLoading(false) })
  }

  useEffect(load, [month, year])

  const handleSubmit = async () => {
    if (!form.amount || form.amount <= 0) return
    setSaving(true)
    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ type: 'expense', amount: 0, category: 'Food & Dining', description: '', date: new Date().toISOString().split('T')[0] })
    load()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/transactions?id=${id}`, { method: 'DELETE' })
    load()
  }

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const filtered = txns.filter((t) => filter === 'all' || t.type === filter)
  const totalIncome  = txns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = txns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--text-primary)' }}>Transactions</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
            {now.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', background: 'var(--accent)', color: '#000',
          border: 'none', borderRadius: 10, cursor: 'pointer',
          fontWeight: 600, fontSize: 13, fontFamily: 'var(--font-body)',
          transition: 'opacity 0.18s',
        }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add
        </button>
      </div>

      {/* Quick stats */}
      <div className="animate-fade-up" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {[
          { label: 'Income', value: fmt(totalIncome), color: 'var(--income)' },
          { label: 'Expenses', value: fmt(totalExpense), color: 'var(--expense)' },
          { label: 'Net', value: fmt(totalIncome - totalExpense), color: totalIncome - totalExpense >= 0 ? 'var(--income)' : 'var(--expense)' },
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

      {/* Add form */}
      {showForm && (
        <div className="animate-fade-up" style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-focus)',
          borderRadius: 14, padding: '24px',
        }}>
          <p style={{ fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>New Transaction</p>

          {/* Type toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <button key={t} onClick={() => {
                setForm((f) => ({ ...f, type: t, category: t === 'income' ? 'Salary' : 'Food & Dining' }))
              }} style={{
                flex: 1, padding: '10px', borderRadius: 9, border: '1px solid',
                cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-body)',
                transition: 'all 0.18s',
                borderColor: form.type === t ? (t === 'income' ? 'var(--income)' : 'var(--expense)') : 'var(--border)',
                background: form.type === t ? (t === 'income' ? 'var(--income-dim)' : 'var(--expense-dim)') : 'transparent',
                color: form.type === t ? (t === 'income' ? 'var(--income)' : 'var(--expense)') : 'var(--text-secondary)',
              }}>
                {t === 'income' ? '↑ Income' : '↓ Expense'}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle}>Amount</label>
              <input type="number" min="0" step="0.01" placeholder="0.00"
                value={form.amount || ''} onChange={(e) => setForm((f) => ({ ...f, amount: parseFloat(e.target.value) }))}
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <select value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                style={{ ...inputStyle, cursor: 'pointer' }}>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Description</label>
              <input type="text" placeholder="Optional note..."
                value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button onClick={handleSubmit} disabled={saving} style={{
              padding: '10px 28px', background: 'var(--accent)', color: '#000',
              border: 'none', borderRadius: 9, cursor: 'pointer',
              fontWeight: 600, fontSize: 13, opacity: saving ? 0.6 : 1,
              transition: 'opacity 0.18s',
            }}>
              {saving ? 'Saving…' : 'Save Transaction'}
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

      {/* Filter tabs */}
      <div className="animate-fade-up" style={{ display: 'flex', gap: 6 }}>
        {(['all', 'income', 'expense'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 16px', borderRadius: 20, border: '1px solid',
            cursor: 'pointer', fontSize: 12, fontWeight: 500, fontFamily: 'var(--font-body)',
            transition: 'all 0.18s',
            borderColor: filter === f ? 'var(--border-focus)' : 'var(--border)',
            background: filter === f ? 'var(--accent-dim)' : 'transparent',
            color: filter === f ? 'var(--accent)' : 'var(--text-secondary)',
          }}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <div style={{
        background: 'var(--bg-surface)', border: '1px solid var(--border)',
        borderRadius: 14, overflow: 'hidden',
      }}
        className="animate-fade-up">
        {loading ? (
          <div style={{ padding: 24 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 10 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>◎</div>
            <p style={{ fontSize: 14 }}>No transactions found</p>
          </div>
        ) : (
          filtered.map((t, i) => (
            <div key={t.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 20px',
              borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
              transition: 'background 0.15s',
            }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-elevated)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                  background: t.type === 'income' ? 'var(--income-dim)' : 'var(--expense-dim)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, color: t.type === 'income' ? 'var(--income)' : 'var(--expense)',
                }}>
                  {t.type === 'income' ? '↑' : '↓'}
                </div>
                <div>
                  <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>
                    {t.description || t.category}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {t.category} · {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 600,
                  color: t.type === 'income' ? 'var(--income)' : 'var(--expense)',
                }}>
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                </span>
                <button onClick={() => handleDelete(t.id)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', fontSize: 16, opacity: 0.5,
                  transition: 'opacity 0.15s',
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
