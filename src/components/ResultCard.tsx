import { Heading } from '@astryxdesign/core/Heading'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Text } from '@astryxdesign/core/Text'
import { StockAvatar, topTicker } from './StockAvatar'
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
  const top = topTicker(profile.holdings)

  return (
    <div className="w-full select-none overflow-hidden rounded-2xl border border-border bg-surface shadow-md">
      <div className="flex flex-col items-center gap-3 border-b border-border bg-muted px-6 pb-6 pt-8 text-center">
        <StockAvatar holdings={profile.holdings} size={96} name={profile.nickname} />
        <div className="flex flex-col items-center gap-1">
          <Heading level={2} maxLines={1} justify="center">
            {profile.nickname}
          </Heading>
          <Text color="secondary">{profile.type_name}</Text>
        </div>
        {top && (
          <Text type="supporting" color="secondary">
            Top holding {top}
          </Text>
        )}
      </div>

      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Text type="label">{riskLabel(risk)}</Text>
            <Text type="supporting" color="secondary" hasTabularNumbers>
              Risk {risk}/100
            </Text>
          </div>
          <ProgressBar label="Risk score" isLabelHidden value={risk} max={100} variant="accent" />
        </div>

        <div className="flex flex-col gap-1">
          <Text type="label" color="secondary">
            Bio
          </Text>
          <Text as="p" display="block">
            {profile.bio}
          </Text>
        </div>

        <div className="flex flex-col gap-1">
          <Text type="label" color="secondary">
            Roast
          </Text>
          <Text as="p" display="block" color="secondary">
            {profile.roast}
          </Text>
        </div>

        <div className="flex flex-wrap gap-2">
          {holdings.map((h) => (
            <span key={h.ticker} className="flex items-baseline gap-1.5 rounded-md border border-border px-2 py-1">
              <Text type="supporting" weight="semibold">
                {h.ticker}
              </Text>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {Math.round(((Number(h.weight) || 0) / total) * 100)}%
              </Text>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
