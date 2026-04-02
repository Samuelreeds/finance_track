import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabaseAdmin } from '@/lib/supabase'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const db = supabaseAdmin()

export async function GET(req: NextRequest) {
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const end = new Date(year, month, 0).toISOString().split('T')[0]

  // Gather financial snapshot
  const [{ data: txns }, { data: budget }, { data: savings }] = await Promise.all([
    db.from('transactions').select('*').gte('date', start).lte('date', end),
    db.from('budget_plans')
      .select('*, categories:budget_categories(*)')
      .eq('month', month)
      .eq('year', year)
      .single(),
    db.from('savings_goals').select('*'),
  ])

  const totalIncome = (txns ?? [])
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount), 0)

  const totalExpense = (txns ?? [])
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0)

  const categoryBreakdown = (txns ?? [])
    .filter((t) => t.type === 'expense')
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + Number(t.amount)
      return acc
    }, {})

  const prompt = `You are a personal finance advisor. Based on the user's financial data below, provide 4–5 concise, actionable suggestions to help them earn more or save more this month. Be specific, practical, and encouraging. Format your response as a JSON array of objects: [{"title": "...", "description": "...", "type": "earn" | "save" | "invest", "impact": "low" | "medium" | "high"}]

Financial Snapshot (${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}):
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpense.toFixed(2)}
- Net: $${(totalIncome - totalExpense).toFixed(2)}
- Expense breakdown: ${JSON.stringify(categoryBreakdown)}
- Budget plan: ${budget ? JSON.stringify((budget as any).categories?.map((c: any) => ({ category: c.category, allocated: c.allocated_amount }))) : 'Not set'}
- Active savings goals: ${JSON.stringify((savings ?? []).map((g) => ({ name: g.name, target: g.target_amount, current: g.current_amount })))}

Return ONLY valid JSON array, no markdown or explanation.`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : '[]'
    const suggestions = JSON.parse(text.replace(/```json|```/g, '').trim())
    return NextResponse.json({ suggestions, snapshot: { totalIncome, totalExpense } })
  } catch (err) {
    console.error('AI suggestions error:', err)
    return NextResponse.json({
      suggestions: [
        {
          title: 'Track every expense',
          description: 'Log all purchases to identify patterns and cut unnecessary spending.',
          type: 'save',
          impact: 'medium',
        },
        {
          title: 'Start a side project',
          description: 'Offer freelance skills in your area of expertise to earn extra income.',
          type: 'earn',
          impact: 'high',
        },
      ],
      snapshot: { totalIncome, totalExpense },
    })
  }
}
