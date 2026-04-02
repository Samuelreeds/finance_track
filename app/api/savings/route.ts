import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import type { CreateSavingsGoalPayload } from '@/lib/types'

const db = supabaseAdmin()

// GET /api/savings
export async function GET() {
  const { data, error } = await db
    .from('savings_goals')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/savings
export async function POST(req: NextRequest) {
  const body: CreateSavingsGoalPayload = await req.json()
  const { data, error } = await db
    .from('savings_goals')
    .insert([body])
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

// PATCH /api/savings — update current_amount
export async function PATCH(req: NextRequest) {
  const { id, current_amount } = await req.json()
  const { data, error } = await db
    .from('savings_goals')
    .update({ current_amount })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE /api/savings?id=xxx
export async function DELETE(req: NextRequest) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const { error } = await db.from('savings_goals').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
