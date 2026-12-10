import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Text } from '@astryxdesign/core/Text'
import { StockAvatar } from './StockAvatar'
import type { Holding } from '../lib/types'

type Example = { nickname: string; type_name: string; risk_score: number; bio: string; holdings: Holding[] }

const EXAMPLES: Example[] = [
  {
    nickname: 'Jake, 29',
    type_name: 'High-conviction trader',
    risk_score: 88,
    bio: 'Concentrated, impatient, honest about it. Looking for someone who rebalances.',
    holdings: [
      { ticker: 'TSLA', weight: 35 },
      { ticker: 'COIN', weight: 25 },
      { ticker: 'GME', weight: 25 },
      { ticker: 'NVDA', weight: 15 },
    ],
  },
  {
    nickname: 'Mina, 31',
    type_name: 'Index investor',
    risk_score: 23,
    bio: 'Three funds, no app notifications. I plan in decades.',
    holdings: [
      { ticker: 'VOO', weight: 50 },
      { ticker: 'VTI', weight: 30 },
      { ticker: 'BND', weight: 20 },
    ],
  },
  {
    nickname: 'Leo, 27',
    type_name: 'AI-heavy growth',
    risk_score: 71,
    bio: 'Mostly semiconductors. Open to diversifying, in life and otherwise.',
    holdings: [
      { ticker: 'NVDA', weight: 45 },
      { ticker: 'AMD', weight: 20 },
      { ticker: 'PLTR', weight: 20 },
      { ticker: 'MSFT', weight: 15 },
    ],
  },
  {
    nickname: 'Grace, 34',
    type_name: 'Dividend collector',
    risk_score: 18,
    bio: 'Steady income, quarterly check-ins. Calm is a feature.',
    holdings: [
      { ticker: 'KO', weight: 30 },
      { ticker: 'JNJ', weight: 25 },
      { ticker: 'O', weight: 25 },
      { ticker: 'SCHD', weight: 20 },
    ],
  },
]

const dirOf = (k: number) => (k % 3 === 1 ? -1 : 1)

function PreviewCard({ p }: { p: Example }) {
  return (
    <div className="flex h-full w-full select-none flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-md">
      <div className="flex items-center gap-3">
        <StockAvatar holdings={p.holdings} size={48} name={p.nickname} />
        <div className="flex min-w-0 flex-col">
          <Text weight="semibold" maxLines={1}>
            {p.nickname}
          </Text>
          <Text type="supporting" color="secondary" maxLines={1}>
            {p.type_name}
          </Text>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between">
          <Text type="supporting" color="secondary">
            Risk
          </Text>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            {p.risk_score}/100
          </Text>
        </div>
        <ProgressBar label="Risk score" isLabelHidden value={p.risk_score} />
      </div>
      <Text as="p" display="block" type="supporting">
        {p.bio}
      </Text>
      <div className="mt-auto flex flex-wrap gap-1.5">
        {p.holdings.map((h) => (
          <span key={h.ticker} className="rounded-md border border-border px-1.5 py-0.5">
            <Text type="supporting" color="secondary">
              {h.ticker}
            </Text>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Landing({ onStart }: { onStart: () => void }) {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 2800)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-dvh bg-body">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-8 pt-6">
        <header className="flex items-center justify-between">
          <Text weight="bold" size="lg">
            Ticker
          </Text>
          <Text type="supporting" color="secondary">
            Beta
          </Text>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-12 flex flex-col gap-4"
        >
          <Heading level={1} type="display-2" textWrap="balance">
            Tinder, but for your portfolio
          </Heading>
          <Text as="p" display="block" type="large" color="secondary" textWrap="pretty">
            Upload your holdings. We read your risk profile and match you with someone who balances it.
          </Text>
        </motion.div>

        <div className="relative mx-auto mt-12 h-72 w-full max-w-[18rem]">
          <AnimatePresence initial={false}>
            {[2, 1, 0].map((off) => {
              const k = i + off
              const d = dirOf(k)
              return (
                <motion.div
                  key={k}
                  className="absolute inset-0"
                  style={{ zIndex: 10 - off }}
                  initial={{ scale: 0.9, y: 24, opacity: 0 }}
                  animate={{
                    scale: 1 - off * 0.04,
                    y: off * 12,
                    rotate: off === 0 ? 0 : off === 1 ? -1.5 : 2,
                    x: 0,
                    opacity: off === 2 ? 0.5 : 1,
                  }}
                  exit={{ x: d * 320, rotate: d * 10, opacity: 0, transition: { duration: 0.45, ease: 'easeIn' } }}
                  transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                >
                  <PreviewCard p={EXAMPLES[k % EXAMPLES.length]} />
                  {off === 0 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.8, duration: 0.2 }}
                      className={`absolute top-5 right-5 rounded-full border px-2.5 py-0.5 ${
                        d > 0 ? 'border-border-success bg-success-muted' : 'border-border bg-muted'
                      }`}
                    >
                      <Text type="supporting" weight="semibold" color={d > 0 ? 'primary' : 'secondary'}>
                        {d > 0 ? 'Like' : 'Pass'}
                      </Text>
                    </motion.span>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="mt-auto flex flex-col gap-3 pt-12">
          <Button label="Get started" variant="primary" size="lg" width="100%" onClick={onStart} />
          <Text type="supporting" color="secondary" justify="center" display="block">
            No sign-up. Takes about 30 seconds.
          </Text>
        </div>
      </div>
    </div>
  )
}
