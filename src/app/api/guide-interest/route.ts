import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const AUDIENCES = new Set([
  'Sommelier or wine professional', 'Wine enthusiast', 'Casual wine drinker',
  'New to wine', 'Hospitality or food professional', 'Wine student or educator', 'Other',
])
const EXPERIENCE = new Set(['Just starting out', 'Learning the basics', 'Comfortable exploring wine', 'Advanced or professional'])
const attempts = new Map<string, number[]>()

function getSupabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing Supabase credentials')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

const clean = (value: unknown) => typeof value === 'string' ? value.trim() : ''

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (clean(body.website)) return NextResponse.json({ ok: true })

  const audience = clean(body.audience)
  const experience = clean(body.experience)
  if (!AUDIENCES.has(audience)) return NextResponse.json({ error: 'Select the option that best describes you.' }, { status: 422 })
  if (!EXPERIENCE.has(experience)) return NextResponse.json({ error: 'Select your wine experience.' }, { status: 422 })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const now = Date.now()
  const recent = (attempts.get(ip) ?? []).filter(time => now - time < 60 * 60 * 1000)
  if (recent.length >= 5) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 })
  attempts.set(ip, [...recent, now])

  try {
    const { error } = await getSupabase().from('guide_interest').insert({ audience, experience })
    if (error) throw error
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error('[guide-interest] insert failed:', error)
    return NextResponse.json({ error: 'Unable to register right now. Please try again later.' }, { status: 503 })
  }
}

export async function GET(req: Request) {
  const secret = process.env.INTELLIGENCE_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { data, error } = await getSupabase()
      .from('guide_interest')
      .select('id, created_at, audience, experience')
      .order('created_at', { ascending: false })
      .limit(500)
    if (error) throw error
    return NextResponse.json({ registrations: data ?? [] })
  } catch (error) {
    console.error('[guide-interest] query failed:', error)
    return NextResponse.json({ error: 'Unable to load registrations.' }, { status: 500 })
  }
}
