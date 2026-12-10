import { motion } from 'motion/react'
import type { Analysis } from '../lib/types'

function tint(risk: number) {
  const r = Math.min(100, Math.max(0, risk))
  return {
    from: `hsl(${190 + r * 1.5} 85% 48%)`,
    to: `hsl(${(220 + r * 1.6) % 360} 90% 52%)`,
  }
}

export function ResultCard({ profile }: { profile: Analysis & { nickname: string } }) {
  const { from, to } = tint(profile.risk_score)
  const total = profile.holdings.reduce((s, h) => s + (Number(h.weight) || 0), 0) || 1
  const holdings = profile.holdings.slice(0, 5)
  return (
    <div
      className="@container relative aspect-[3/4] w-full select-none overflow-hidden rounded-3xl text-white shadow-2xl shadow-black/50 ring-1 ring-white/10"
      style={{ background: `linear-gradient(155deg, ${from}, ${to})` }}
    >
      <div className="pointer-events-none absolute -left-1/4 -top-1/4 h-3/4 w-3/4 rounded-full bg-white/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

      <div className="relative flex h-full flex-col p-[6cqw]">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-black/25 px-[3cqw] py-[1.2cqw] text-[3.2cqw] font-semibold tracking-wide backdrop-blur">
            {profile.risk_score >= 70 ? '🔥 High risk' : profile.risk_score >= 40 ? '🌗 Mid risk' : '🧊 Low risk'}
          </span>
          <span className="text-[3.2cqw] font-black tracking-tight text-white/70">Ticker</span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <span className="text-[24cqw] leading-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]">{profile.type_emoji}</span>
        </div>

        <div className="flex flex-col gap-[2.6cqw]">
          <div>
            <h3 className="truncate text-[8.5cqw] font-extrabold leading-tight tracking-tight">{profile.nickname}</h3>
            <p className="text-[4.2cqw] font-semibold text-white/85">{profile.type_name}</p>
          </div>

          <div>
            <div className="mb-[1.2cqw] flex justify-between text-[2.8cqw] font-semibold uppercase tracking-widest text-white/60">
              <span>Risk appetite</span>
              <span className="text-white">{profile.risk_score}/100</span>
            </div>
            <div className="h-[1.8cqw] overflow-hidden rounded-full bg-white/20">
              <motion.div
                className="h-full rounded-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: `${profile.risk_score}%` }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
              />
            </div>
          </div>

          <div>
            <p className="text-[2.8cqw] font-semibold uppercase tracking-widest text-white/60">The roast</p>
            <p className="text-[3.8cqw] italic leading-snug">“{profile.roast}”</p>
          </div>

          <div>
            <p className="text-[2.8cqw] font-semibold uppercase tracking-widest text-white/60">Bio</p>
            <p className="text-[3.8cqw] leading-snug text-white/90">{profile.bio}</p>
          </div>

          <div className="flex flex-wrap gap-[1.6cqw]">
            {holdings.map((h) => (
              <span
                key={h.ticker}
                className="rounded-full bg-white/15 px-[2.6cqw] py-[1cqw] text-[3cqw] font-semibold ring-1 ring-white/20 backdrop-blur"
              >
                {h.ticker} <span className="text-white/60">{Math.round(((Number(h.weight) || 0) / total) * 100)}%</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
