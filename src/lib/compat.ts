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
  const prefix = shared.length ? `You both hold ${list(shared.slice(0, 3))} — ` : ''

  let lines: string[]
  if (d >= 50)
    lines = youHigh
      ? [`they'd keep your ${me.risk_score} risk in check.`, `finally, someone to talk you off the ledge at 3am.`, `their calm is the stop-loss you never set.`]
      : [`they'll bring the thrill to your ${me.risk_score}-risk life.`, `you're the hedge to their YOLO.`, `they're the volatility your portfolio secretly craves.`]
  else if (d >= 25)
    lines = [`different enough to diversify, close enough to agree on dinner.`, `a balanced allocation, emotionally speaking.`, `a ${low.risk_score} meets a ${high.risk_score}: healthy tension, low drawdown.`]
  else
    lines = [`same risk appetite, same panic-sell timing.`, `you'll either moon together or bag-hold together.`, `perfectly correlated. Zero diversification, maximum vibes.`]

  const line = pick(lines, seed)
  const reason = prefix ? prefix + line : line.charAt(0).toUpperCase() + line.slice(1)
  return { score, reason, shared }
}
