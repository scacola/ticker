import { Avatar } from '@astryxdesign/core/Avatar'
import type { Holding } from '../lib/types'

export const logoUrl = (ticker: string) =>
  `https://financialmodelingprep.com/image-stock/${encodeURIComponent(ticker.toUpperCase())}.png`

export const topTicker = (holdings: Holding[]) =>
  [...holdings].sort((a, b) => b.weight - a.weight)[0]?.ticker ?? ''

type Size = 'xsm' | 'sm' | 'md' | 'lg' | 'xl' | 16 | 20 | 24 | 32 | 36 | 40 | 48 | 60 | 64 | 72 | 96 | 128 | 144 | 180

export function StockAvatar({ holdings, size = 'lg', name }: { holdings: Holding[]; size?: Size; name?: string }) {
  const ticker = topTicker(holdings)
  return <Avatar src={ticker ? logoUrl(ticker) : undefined} name={ticker || name || '?'} alt={name ? `${name}, top holding ${ticker}` : ticker} size={size} shape="rounded" tooltip={false} />
}
