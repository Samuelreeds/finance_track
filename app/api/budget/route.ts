import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import type { CreateBudgetPayload } from '@/lib/types'

const db = supabaseAdmin()

// GET /api/budget?month=4&year=2026
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const month = Number(searchParams.get('month'))
  const year = Number(searchParams.get('year'))

  const { data: plan, error } = await db
    .from('budget_plans')
    .select('*, categories:budget_categories(*)')
    .eq('month', month)
    .eq('year', year)
    .single()

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!plan) return NextResponse.json(null)

  // Enrich: sum spent per category from transactions
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const end = new Date(year, month, 0).toISOString().split('T')[0]

  const { data: transactions } = await db
    .from('transactions')
    .select('category, amount')
    .eq('type', 'expense')
    .gte('date', start)
    .lte('date', end)

  const spentMap: Record<string, number> = {}
  for (const t of transactions ?? []) {
    spentMap[t.category] = (spentMap[t.category] ?? 0) + Number(t.amount)
  }

  plan.categories = (plan.categories ?? []).map((c: any) => ({
    ...c,
    spent_amount: spentMap[c.category] ?? 0,
  }))

  return NextResponse.json(plan)
}

// POST /api/budget — upsert a budget plan
export async function POST(req: NextRequest) {
  const body: CreateBudgetPayload = await req.json()
  const { month, year, total_income, categories } = body

  // Upsert plan
  const { data: plan, error: planError } = await db
    .from('budget_plans')
    .upsert({ month, year, total_income }, { onConflict: 'month,year' })
    .select()
    .single()

  if (planError) return NextResponse.json({ error: planError.message }, { status: 500 })

  // Replace categories
  await db.from('budget_categories').delete().eq('budget_plan_id', plan.id)

  if (categories.length > 0) {
    const { error: catError } = await db.from('budget_categories').insert(
      categories.map((c) => ({ ...c, budget_plan_id: plan.id }))
    )
    if (catError) return NextResponse.json({ error: catError.message }, { status: 500 })
  }

  return NextResponse.json(plan, { status: 201 })
}
