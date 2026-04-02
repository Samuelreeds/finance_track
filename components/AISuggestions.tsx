'use client'

import { useEffect, useState } from 'react'

interface Suggestion {
  title: string
  description: string
  type: 'earn' | 'save' | 'invest'
  impact: 'low' | 'medium' | 'high'
}

interface SuggestionsResponse {
  suggestions: Suggestion[]
  snapshot: { totalIncome: number; totalExpense: number }
}

const typeConfig = {
  earn:    { label: 'Earn More',   color: 'var(--income)',  bg: 'var(--income-dim)',  icon: '↑' },
  save:    { label: 'Save More',   color: 'var(--accent)',  bg: 'var(--accent-glow)', icon: '◇' },
  invest:  { label: 'Invest',      color: '#818cf8',         bg: 'rgba(129,140,248,0.12)', icon: '◎' },
}

const impactConfig = {
  low:    { label: 'Low Impact',    color: 'var(--text-muted)' },
  medium: { label: 'Medium Impact', color: 'var(--accent)' },
  high:   { label: 'High Impact',   color: 'var(--income)' },
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export default function AISuggestions() {
  const [data, setData] = useState<SuggestionsResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    setError(null)
    fetch('/api/suggestions')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false) })
      .catch(() => { setError('Failed to load suggestions'); setLoading(false) })
  }

  useEffect(load, [])

  const now = new Date()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header */}
      <div className="animate-fade-up" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--text-primary)' }}>
            AI Financial Insights
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
            Personalized suggestions for {now.toLocaleString('default', { month: 'long' })} based on your financial data
          </p>
        </div>
        <button onClick={load} disabled={loading} style={{
          padding: '10px 20px', background: 'transparent', color: loading ? 'var(--text-muted)' : 'var(--accent)',
          border: `1px solid ${loading ? 'var(--border)' : 'var(--border-focus)'}`,
          borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 500,
          whiteSpace: 'nowrap', flexShrink: 0, transition: 'all 0.18s',
        }}>
          {loading ? 'Analyzing…' : '✦ Refresh'}
        </button>
      </div>

      {/* Snapshot bar */}
      {data?.snapshot && (
        <div className="animate-fade-up" style={{
          display: 'flex', gap: 16, flexWrap: 'wrap',
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          borderRadius: 12, padding: '16px 22px',
        }}>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Monthly Income</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: 'var(--income)', fontWeight: 600 }}>
              {fmt(data.snapshot.totalIncome)}
            </p>
          </div>
          <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch' }} />
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Monthly Expenses</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: 'var(--expense)', fontWeight: 600 }}>
              {fmt(data.snapshot.totalExpense)}
            </p>
          </div>
          <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch' }} />
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Net Balance</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 600,
              color: data.snapshot.totalIncome - data.snapshot.totalExpense >= 0 ? 'var(--income)' : 'var(--expense)' }}>
              {fmt(data.snapshot.totalIncome - data.snapshot.totalExpense)}
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            <div style={{
              fontSize: 11, color: 'var(--accent)',
              background: 'var(--accent-dim)', padding: '4px 10px', borderRadius: 20,
              letterSpacing: '0.06em',
            }}>
              ✦ AI-POWERED
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{
            background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14,
            padding: '28px 24px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse-ring 2s ease infinite' }}>✦</div>
            <p style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 500, marginBottom: 4 }}>
              Analyzing your finances…
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Claude is reviewing your income, expenses, and goals
            </p>
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 110, borderRadius: 14 }} />
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div style={{
          background: 'var(--expense-dim)', border: '1px solid rgba(248,113,113,0.2)',
          borderRadius: 12, padding: '16px 20px', color: 'var(--expense)',
        }}>
          {error}
        </div>
      )}

      {/* Suggestions */}
      {!loading && data?.suggestions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="animate-fade-up">
          {data.suggestions.map((s, i) => {
            const tc = typeConfig[s.type] ?? typeConfig.save
            const ic = impactConfig[s.impact] ?? impactConfig.medium
            return (
              <div key={i} style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 14, padding: '22px 24px',
                display: 'flex', gap: 18, alignItems: 'flex-start',
                transition: 'border-color 0.18s, transform 0.18s',
                animationDelay: `${i * 80}ms`,
              }}
                className="animate-fade-up"
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(245,158,11,0.2)'
                  e.currentTarget.style.transform = 'translateX(4px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.transform = 'translateX(0)'
                }}
              >
                {/* Icon */}
                <div style={{
                  width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                  background: tc.bg, color: tc.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 600,
                }}>
                  {tc.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                    <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{s.title}</p>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 600, letterSpacing: '0.05em',
                      background: tc.bg, color: tc.color,
                    }}>
                      {tc.label.toUpperCase()}
                    </span>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 500,
                      background: 'var(--bg-elevated)', color: ic.color,
                    }}>
                      {ic.label}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {s.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Disclaimer */}
      <p className="animate-fade-up" style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', paddingBottom: 16 }}>
        Suggestions generated by Claude AI · Based on your financial data · Not professional financial advice
      </p>
    </div>
  )
}
