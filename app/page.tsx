'use client'

import { useState } from 'react'
import Dashboard from '@/components/Dashboard'
import TransactionList from '@/components/TransactionList'
import BudgetPlan from '@/components/BudgetPlan'
import SavingPlan from '@/components/SavingPlan'
import AISuggestions from '@/components/AISuggestions'

type Tab = 'dashboard' | 'transactions' | 'budget' | 'savings' | 'suggestions'

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'dashboard',    label: 'Overview',     icon: '◈' },
  { id: 'transactions', label: 'Transactions',  icon: '⇅' },
  { id: 'budget',       label: 'Budget',        icon: '◎' },
  { id: 'savings',      label: 'Savings',       icon: '◇' },
  { id: 'suggestions',  label: 'AI Insights',   icon: '✦' },
]

export default function Home() {
  const [active, setActive] = useState<Tab>('dashboard')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(13,15,14,0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32,
              background: 'var(--accent)',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: '#000',
            }}>L</div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-primary)' }}>
              Ledger
            </span>
          </div>

          {/* Nav tabs */}
          <nav style={{ display: 'flex', gap: 4 }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 14px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  transition: 'all 0.18s ease',
                  background: active === tab.id ? 'var(--accent-dim)' : 'transparent',
                  color: active === tab.id ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <span style={{ fontSize: 12 }}>{tab.icon}</span>
                <span style={{ '@media(max-width:600px)': { display: 'none' } } as any}>
                  {tab.label}
                </span>
              </button>
            ))}
          </nav>

          {/* Month badge */}
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--text-muted)',
            letterSpacing: '0.08em',
          }}>
            {new Date().toLocaleString('default', { month: 'long', year: 'numeric' }).toUpperCase()}
          </div>
        </div>
      </header>

      {/* Page content */}
      <main style={{ flex: 1, padding: '32px 24px', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        {active === 'dashboard'    && <Dashboard    onNavigate={setActive} />}
        {active === 'transactions' && <TransactionList />}
        {active === 'budget'       && <BudgetPlan />}
        {active === 'savings'      && <SavingPlan />}
        {active === 'suggestions'  && <AISuggestions />}
      </main>
    </div>
  )
}
