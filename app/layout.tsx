import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Ledger — Personal Finance Tracker',
  description: 'Track income, expenses, budgets, and savings goals',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
