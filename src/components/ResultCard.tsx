import { ProfileHero } from './ProfileHero'
import type { Analysis } from '../lib/types'

function riskLabel(r: number) {
  if (r >= 70) return 'High risk'
  if (r >= 40) return 'Moderate risk'
  return 'Low risk'
}

export function ResultCard({ profile }: { profile: Analysis & { nickname: string } }) {
  const total = profile.holdings.reduce((s, h) => s + (Number(h.weight) || 0), 0) || 1
  const holdings = [...profile.holdings].sort((a, b) => b.weight - a.weight).slice(0, 5)
  const risk = Math.round(Math.min(100, Math.max(0, profile.risk_score)))

  return (
    <div className="w-full select-none overflow-hidden rounded-[28px] bg-surface shadow-2xl ring-1 ring-white/5">
      <ProfileHero holdings={profile.holdings} nickname={profile.nickname} subtitle={profile.type_name} className="h-72" />

      <div className="flex flex-col gap-6 px-6 pt-4 pb-7">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] tracking-[0.25em] text-gold uppercase">Risk &middot; {riskLabel(risk)}</span>
            <span className="font-display text-xl text-primary tabular-nums">
              {risk}
              <span className="text-sm text-secondary">/100</span>
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10" role="meter" aria-label="Risk score" aria-valuenow={risk} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-gold" style={{ width: `${risk}%` }} />
          </div>
        </div>

        <p className="font-display text-2xl leading-snug text-primary text-pretty">&ldquo;{profile.bio}&rdquo;</p>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] tracking-[0.25em] text-gold uppercase">The roast</span>
          <p className="text-[15px] leading-relaxed text-secondary italic">{profile.roast}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {holdings.map((h) => (
            <span key={h.ticker} className="flex items-baseline gap-1.5 rounded-full border border-gold/30 px-3 py-1 text-xs">
              <span className="font-medium tracking-wide text-primary">{h.ticker}</span>
              <span className="text-secondary tabular-nums">{Math.round(((Number(h.weight) || 0) / total) * 100)}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
