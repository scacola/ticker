import type { Profile } from './types'

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const pick = <T>(arr: T[], seed: number) => arr[seed % arr.length]

const list = (items: string[]) =>
  items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

export function compatibility(me: Profile, other: Profile): { score: number; reason: string; shared: string[] } {
  const mine = new Set(me.holdings.map((h) => h.ticker.toUpperCase()))
  const shared = [...new Set(other.holdings.map((h) => h.ticker.toUpperCase()))].filter((t) => mine.has(t))
  const d = Math.abs(me.risk_score - other.risk_score)
  const seed = hash([me.id, other.id].sort().join(':'))
  const base = 48 + 0.5 * d + 18 * Math.exp(-d / 10)
  const jitter = (seed % 7) - 3
  const score = Math.round(Math.max(1, Math.min(99, base + Math.min(shared.length, 3) * 5 + jitter)))

  const high = me.risk_score >= other.risk_score ? me : other
  const low = high === me ? other : me
  const youHigh = high === me
  const prefix = shared.length ? `You both hold ${list(shared.slice(0, 3))}. ` : ''

  let lines: string[]
  if (d >= 50)
    lines = youHigh
      ? [`Their ${other.risk_score} risk score offsets your ${me.risk_score}.`, `They play it safe where you don't.`, `A steadier hand next to your ${me.risk_score}-risk portfolio.`]
      : [`Their ${other.risk_score} risk score adds upside to your ${me.risk_score}.`, `They take the bets you'd skip.`, `More volatility than you, in a good way.`]
  else if (d >= 25)
    lines = [`Different enough to diversify, close enough to agree.`, `A ${low.risk_score} and a ${high.risk_score}: some tension, little drawdown.`, `Balanced risk across the two of you.`]
  else
    lines = [`Nearly the same appetite for risk.`, `Similar risk scores, similar instincts.`, `You'd likely buy and sell on the same days.`]

  const line = pick(lines, seed)
  const reason = prefix + line
  return { score, reason, shared }
}
