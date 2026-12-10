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
    <div className="w-full select-none overflow-hidden rounded-cb-xl border border-cb-hairline bg-white">
      <ProfileHero holdings={profile.holdings} nickname={profile.nickname} subtitle={profile.type_name} className="h-72" />

      <div className="flex flex-col gap-6 px-6 pt-5 pb-7">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-cb-caption tracking-[0.12em] text-cb-muted uppercase">Risk &middot; {riskLabel(risk)}</span>
            <span className="font-cb-mono text-xl text-cb-ink tabular-nums">
              {risk}
              <span className="text-sm text-cb-muted">/100</span>
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-cb-pill bg-cb-surface-strong" role="meter" aria-label="Risk score" aria-valuenow={risk} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-cb-pill bg-cb-primary" style={{ width: `${risk}%` }} />
          </div>
        </div>

        <p className="font-cb-display text-cb-title-lg font-normal tracking-tight text-pretty text-cb-ink">&ldquo;{profile.bio}&rdquo;</p>

        <div className="flex flex-col gap-1.5">
          <span className="text-cb-caption tracking-[0.12em] text-cb-muted uppercase">Roast</span>
          <p className="text-cb-body-md text-cb-body">{profile.roast}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {holdings.map((h) => (
            <span key={h.ticker} className="flex items-baseline gap-1.5 rounded-cb-pill bg-cb-surface-strong px-3 py-1 text-cb-caption text-cb-ink">
              <span className="font-medium">{h.ticker}</span>
              <span className="font-cb-mono text-cb-body tabular-nums">{Math.round(((Number(h.weight) || 0) / total) * 100)}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
