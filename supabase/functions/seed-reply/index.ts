import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

type P = { id: string; nickname: string; type_name: string; risk_score: number; bio: string; roast: string; holdings: { ticker: string; weight: number }[]; is_seed: boolean }

const describe = (p: P) =>
  `${p.nickname}, "${p.type_name}", risk appetite ${p.risk_score}/100, holds ${p.holdings.map((h) => `${h.ticker} ${h.weight}%`).join(', ') || 'nothing yet'}. Bio: "${p.bio}"`

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)
  const key = Deno.env.get('OPENAI_API_KEY')
  if (!key) return json({ error: 'server_not_configured' }, 500)

  const { match_id } = await req.json().catch(() => ({}))
  if (typeof match_id !== 'string') return json({ error: 'bad_request' }, 400)

  const url = Deno.env.get('SUPABASE_URL')!
  const user = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: match } = await user.from('matches').select('id,a,b').eq('id', match_id).maybeSingle()
  if (!match) return json({ error: 'not_found' }, 404)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: people } = await admin.from('profiles').select('*').in('id', [match.a, match.b])
  const seed = (people as P[] | null)?.find((p) => p.is_seed)
  const human = (people as P[] | null)?.find((p) => p.id !== seed?.id)
  if (!seed || !human) return json({ error: 'not_seed' }, 400)

  const { data: history } = await admin
    .from('messages').select('sender_id,body').eq('match_id', match_id)
    .order('created_at', { ascending: false }).limit(20)
  const turns = (history ?? []).reverse().map((m) => ({
    role: m.sender_id === seed.id ? 'assistant' : 'user',
    content: m.body,
  }))
  if (!turns.length || turns[turns.length - 1].role !== 'user') return json({ error: 'nothing_to_reply' }, 400)

  const system = `You are ${describe(seed)}. You matched on Ticker, a dating app where your stock portfolio is your profile. You are chatting with ${describe(human)}.
Stay fully in character as a real person (never mention being an AI or a bot). Your texting style reflects your investing personality. Be flirty, witty and playful, tease them about their portfolio, reference tickers naturally. Reply in the same language they write in. Keep it to 1-2 short texts, max 200 characters. Do not use emojis or hashtags. Text like a real, slightly witty person, not a marketer. Avoid clichés and exclamation marks.`

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-6-luna',
      reasoning_effort: 'none',
      max_completion_tokens: 300,
      messages: [{ role: 'system', content: system }, ...turns],
    }),
  })
  if (!res.ok) return json({ error: 'reply_failed' }, 500)
  const body = String((await res.json()).choices?.[0]?.message?.content ?? '').trim().slice(0, 500)
  if (!body) return json({ error: 'reply_failed' }, 500)

  const { data: message, error } = await admin
    .from('messages').insert({ match_id, sender_id: seed.id, body }).select().single()
  if (error) return json({ error: 'insert_failed' }, 500)
  return json({ message })
})
