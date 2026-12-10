import { useState } from 'react'
import type { Holding } from '../lib/types'
import { logoUrl, topTicker } from './StockAvatar'

export function ProfileHero({ holdings, nickname, subtitle, className = '' }: { holdings: Holding[]; nickname: string; subtitle?: string; className?: string }) {
  const ticker = topTicker(holdings)
  const [failed, setFailed] = useState(false)
  const src = ticker && !failed ? logoUrl(ticker) : ''
  return (
    <div className={`relative overflow-hidden bg-[#1c1813] ${className}`}>
      {src && <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-150 object-contain opacity-40 blur-3xl saturate-150" />}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#0e0c0a_95%)]" />
      <div className="absolute inset-0 flex items-center justify-center pb-16">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#f5efe6] p-4 shadow-2xl ring-1 ring-gold/40">
          {src ? (
            <img src={src} alt={`${ticker} logo`} onError={() => setFailed(true)} draggable={false} className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="font-display text-3xl font-semibold text-ink">{ticker.slice(0, 4) || nickname.slice(0, 1)}</span>
          )}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/80 to-transparent px-6 pt-16 pb-5">
        <div className="font-display text-4xl leading-none font-semibold text-white">{nickname}</div>
        {subtitle && <div className="mt-1.5 text-xs tracking-[0.2em] text-gold uppercase">{subtitle}</div>}
      </div>
    </div>
  )
}
