import { useState } from 'react'
import type { Holding } from '../lib/types'

export const logoUrl = (ticker: string) =>
  `https://financialmodelingprep.com/image-stock/${encodeURIComponent(ticker.toUpperCase())}.png`

export const topTicker = (holdings: Holding[]) =>
  [...holdings].sort((a, b) => b.weight - a.weight)[0]?.ticker ?? ''

const NAMED = { xsm: 20, sm: 24, md: 36, lg: 48, xl: 128 } as const
type Size = keyof typeof NAMED | number

export function StockAvatar({ holdings, size = 'lg', name }: { holdings: Holding[]; size?: Size; name?: string }) {
  const ticker = topTicker(holdings)
  const [failed, setFailed] = useState(false)
  const px = typeof size === 'number' ? size : NAMED[size]
  return (
    <span
      role="img"
      aria-label={name ? `${name}, top holding ${ticker}` : ticker}
      style={{ width: px, height: px, padding: px * 0.16 }}
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-cb-hairline"
    >
      {ticker && !failed ? (
        <img src={logoUrl(ticker)} alt="" draggable={false} onError={() => setFailed(true)} className="max-h-full max-w-full object-contain" />
      ) : (
        <span style={{ fontSize: px * 0.3 }} className="font-cb-display font-medium text-cb-ink">{(ticker || name || '?').slice(0, 4)}</span>
      )}
    </span>
  )
}
