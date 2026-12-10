import { useState } from 'react'
import type { Holding } from '../lib/types'
import { logoUrl, topTicker } from './StockAvatar'

export function ProfileHero({ holdings, nickname, subtitle, className = '' }: { holdings: Holding[]; nickname: string; subtitle?: string; className?: string }) {
  const ticker = topTicker(holdings)
  const [failed, setFailed] = useState(false)
  const src = ticker && !failed ? logoUrl(ticker) : ''
  return (
    <div className={`relative overflow-hidden bg-cb-surface-dark ${className}`}>
      {src && <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-150 object-contain opacity-40 blur-3xl saturate-150" />}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#0a0b0d_95%)]" />
      <div className="absolute inset-0 flex items-center justify-center pb-16">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white p-4 ring-1 ring-white/20">
          {src ? (
            <img src={src} alt={`${ticker} logo`} onError={() => setFailed(true)} draggable={false} className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="font-display text-3xl font-semibold text-ink">{ticker.slice(0, 4) || nickname.slice(0, 1)}</span>
          )}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0b0d] via-[#0a0b0d]/80 to-transparent px-6 pt-16 pb-5">
        <div className="font-cb-display text-4xl leading-none font-normal tracking-[-1px] text-white">{nickname}</div>
        {subtitle && <div className="mt-1.5 text-xs tracking-[0.12em] text-cb-on-dark-soft uppercase">{subtitle}</div>}
      </div>
    </div>
  )
}
