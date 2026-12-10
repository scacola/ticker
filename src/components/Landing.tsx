import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ProfileHero } from './ProfileHero'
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
const COMPAT = [92, 87, 95, 89]

function PreviewCard({ p, idx }: { p: Example; idx: number }) {
  return (
    <div className="flex h-full w-full select-none flex-col overflow-hidden rounded-cb-xl border border-cb-hairline bg-white">
      <ProfileHero holdings={p.holdings} nickname={p.nickname} subtitle={p.type_name} className="h-[62%] shrink-0" />
      <div className="flex flex-1 flex-col gap-2 px-6 pt-3 pb-5">
        <div className="font-cb-mono text-sm text-cb-primary">{COMPAT[idx % COMPAT.length]}% compatible</div>
        <p className="line-clamp-2 font-cb-display text-lg leading-snug font-normal tracking-tight text-cb-ink">&ldquo;{p.bio}&rdquo;</p>
        <div className="mt-auto flex flex-wrap gap-1.5">
          {p.holdings.map((h) => (
            <span key={h.ticker} className="rounded-cb-pill bg-cb-surface-strong px-2.5 py-0.5 text-cb-caption text-cb-ink">
              {h.ticker}
            </span>
          ))}
        </div>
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
    <div className="min-h-dvh bg-white">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-5 pb-6">
        <header className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-cb-display text-2xl tracking-tight text-cb-ink"><span className="h-2.5 w-2.5 rounded-full bg-cb-primary" />Ticker</span>
          <span className="rounded-cb-pill bg-cb-surface-strong px-3 py-1 text-cb-caption text-cb-ink">Beta</span>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-7 flex flex-col gap-3"
        >
          <span className="text-cb-caption tracking-[0.12em] text-cb-muted uppercase">Matched by risk, not looks</span>
          <h1 className="font-cb-display text-cb-display-md font-normal tracking-tight text-balance text-cb-ink">Tinder, but for your portfolio</h1>
          <p className="text-cb-body-md text-pretty text-cb-body">
            Upload your holdings. We read your risk profile and introduce you to someone who balances it.
          </p>
        </motion.div>

        <div className="relative mx-auto mt-6 min-h-[22rem] w-full max-w-[20rem] flex-1">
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
                  exit={{ x: d * 340, rotate: d * 10, opacity: 0, transition: { duration: 0.45, ease: 'easeIn' } }}
                  transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                >
                  <PreviewCard p={EXAMPLES[k % EXAMPLES.length]} idx={k} />
                  {off === 0 && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.8, duration: 0.25 }}
                      className={`absolute top-5 rounded-full border px-3.5 py-1 text-[11px] tracking-[0.25em] uppercase backdrop-blur ${
                        d > 0 ? 'right-5 border-cb-primary bg-cb-primary text-white' : 'left-5 border-white/40 bg-black/50 text-white'
                      }`}
                    >
                      {d > 0 ? 'Like' : 'Pass'}
                    </motion.span>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="h-14 w-full rounded-cb-pill bg-cb-primary font-medium text-white transition hover:brightness-110 active:scale-[0.99]"
          >
            Find your match
          </button>
          <span className="text-cb-caption text-cb-muted">No sign-up. About 30 seconds.</span>
        </div>
      </div>
    </div>
  )
}
