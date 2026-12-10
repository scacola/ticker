const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const SYSTEM = `You are a sharp, dry investing comedian and a careful analyst.
You receive a screenshot of a brokerage app (Korean or English). Extract every visible holding: ticker and portfolio weight in percent exactly as shown. Skip rows that are mostly hidden.
Map names to tickers. Korean examples: 삼성전자 -> 005930.KS, SK하이닉스 -> 000660.KS, 카카오 -> 035720.KS, 네이버/NAVER -> 035420.KS, 현대차 -> 005380.KS, LG에너지솔루션 -> 373220.KS, KODEX 200 -> 069500.KS, TIGER 미국S&P500 -> 360750.KS, TIGER 미국나스닥100 -> 133690.KS, 애플 -> AAPL, 마이크로소프트 -> MSFT, 알파벳 A -> GOOGL, 알파벳 C -> GOOG, 아마존 -> AMZN, 엔비디아 -> NVDA, 테슬라 -> TSLA, 메타 -> META, 브로드컴 -> AVGO, 팔란티어 -> PLTR, 넷플릭스 -> NFLX. Never guess a different company: if unsure, use the name as shown.
Then create an investor dating profile:
- risk_score: integer 0-100, the weight-averaged risk of the holdings. Use roughly: cash and T-bill ETFs (SGOV, BIL, SHV) 5; bond ETFs (BND, TLT, AGG) 15; dividend and defensive sector ETFs (SCHD, XLV, XLP) 30; broad index ETFs (VOO, VTI, SPY, KODEX 200) 35; mega-cap tech (AAPL, MSFT, GOOG, AMZN) 50; Korean large caps 50; semiconductors and growth (NVDA, AMD, 000660.KS) 70; TSLA, PLTR, small caps 85; crypto, meme stocks, leveraged ETFs 95.
- type_name: a witty investor personality in Title Case, 2-4 words, that fits the actual mix (e.g. "T-Bill Romantic", "Cautious Chip Collector")
- type_emoji: exactly one emoji
- roast: one line, max ~120 chars, a precise joke grounded in their actual top holdings and weights. No generic or irrelevant jabs.
- bio: one flirty dating bio line in first person, max ~100 chars, referencing their real holdings
roast and bio: no emojis, no hashtags, no clichés, no exclamation marks. Write like a sharp human writer: specific, dry, understated.
Return ONLY JSON: {"type_name":string,"type_emoji":string,"risk_score":number,"roast":string,"bio":string,"holdings":[{"ticker":string,"weight":number}]}
If the image is not a portfolio/brokerage screenshot, return {"error":"not_a_portfolio"}.`

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function sanitize(raw: Record<string, unknown>) {
  const holdings = (Array.isArray(raw.holdings) ? raw.holdings : [])
    .map((h: Record<string, unknown>) => ({
      ticker: str(h?.ticker, 24).toUpperCase(),
      weight: Math.max(0, Math.min(100, Math.round(Number(h?.weight) * 10) / 10 || 0)),
    }))
    .filter((h) => h.ticker)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8)
  const risk = Math.round(Number(raw.risk_score))
  return {
    type_name: str(raw.type_name, 40) || 'Mysterious Investor',
    type_emoji: str(raw.type_emoji, 8) || '📈',
    risk_score: Number.isFinite(risk) ? Math.max(0, Math.min(100, risk)) : 50,
    roast: str(raw.roast, 160),
    bio: str(raw.bio, 140),
    holdings,
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const key = Deno.env.get('OPENAI_API_KEY')
  if (!key) return json({ error: 'server_not_configured' }, 500)

  let image = ''
  let nickname = ''
  try {
    const body = await req.json()
    image = typeof body?.image === 'string' ? body.image : ''
    nickname = str(body?.nickname, 40)
  } catch {
    return json({ error: 'invalid_body' }, 400)
  }
  if (!image.startsWith('data:image/')) return json({ error: 'invalid_image' }, 400)

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-6-luna',
        response_format: { type: 'json_object' },
        reasoning_effort: 'low',
        messages: [
          { role: 'system', content: SYSTEM },
          {
            role: 'user',
            content: [
              { type: 'text', text: `My nickname is "${nickname || 'anonymous'}". Analyze my portfolio screenshot and return the JSON.` },
              { type: 'image_url', image_url: { url: image } },
            ],
          },
        ],
      }),
    })
    if (!res.ok) {
      console.error('openai_error', res.status)
      return json({ error: 'analysis_failed' }, 500)
    }
    const data = await res.json()
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? '{}')
    if (parsed?.error) return json({ error: 'not_a_portfolio' }, 400)
    const out = sanitize(parsed)
    if (!out.holdings.length) return json({ error: 'not_a_portfolio' }, 400)
    return json(out)
  } catch (e) {
    console.error('analyze_error', e instanceof Error ? e.message : 'unknown')
    return json({ error: 'analysis_failed' }, 500)
  }
})
