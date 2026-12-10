import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ResultCard } from './ResultCard'
import type { Analysis } from '../lib/types'

const EXAMPLES: (Analysis & { nickname: string })[] = [
  {
    nickname: 'Jake, 29',
    type_name: 'Diamond Hands Degen',
    type_emoji: '💎',
    risk_score: 88,
    roast: 'Their stop-loss is "never". Their strategy is "vibes".',
    bio: 'High risk, high reward. I\'m talking about dating me.',
    holdings: [
      { ticker: 'TSLA', weight: 35 },
      { ticker: 'COIN', weight: 25 },
      { ticker: 'GME', weight: 25 },
      { ticker: 'NVDA', weight: 15 },
    ],
  },
  {
    nickname: 'Mina, 31',
    type_name: 'Index Fund Monk',
    type_emoji: '🧘',
    risk_score: 23,
    roast: 'Has not opened their brokerage app since 2019 and is thriving.',
    bio: 'Patient, low-maintenance, compounding quietly. Ask me in 30 years.',
    holdings: [
      { ticker: 'VOO', weight: 50 },
      { ticker: 'VTI', weight: 30 },
      { ticker: 'BND', weight: 20 },
    ],
  },
  {
    nickname: 'Leo, 27',
    type_name: 'AI Hype Rider',
    type_emoji: '🤖',
    risk_score: 71,
    roast: 'Their portfolio is just a Jensen Huang fan club membership.',
    bio: 'Trained on 10,000 earnings calls. Fine-tuned for romance.',
    holdings: [
      { ticker: 'NVDA', weight: 45 },
      { ticker: 'AMD', weight: 20 },
      { ticker: 'PLTR', weight: 20 },
      { ticker: 'MSFT', weight: 15 },
    ],
  },
  {
    nickname: 'Grace, 34',
    type_name: 'Dividend Grandma',
    type_emoji: '🍵',
    risk_score: 18,
    roast: 'Calls a 3% yield "living dangerously".',
    bio: 'I bring passive income and homemade cookies.',
    holdings: [
      { ticker: 'KO', weight: 30 },
      { ticker: 'JNJ', weight: 25 },
      { ticker: 'O', weight: 25 },
      { ticker: 'SCHD', weight: 20 },
    ],
  },
]

const dirOf = (k: number) => (k % 3 === 1 ? -1 : 1)

export function Landing({ onStart }: { onStart: () => void }) {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 2500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-flame-500/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-flame-400/15 blur-[120px]" />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-8 pt-6">
        <header className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-flame-500 to-flame-400 text-base shadow-lg shadow-flame-500/30">
            📈
          </span>
          <span className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-2xl font-black tracking-tight text-transparent">
            Ticker
          </span>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-8 text-center"
        >
          <h1 className="text-[2.6rem] font-black leading-[1.05] tracking-tight">
            Tinder, but for
            <br />
            <span className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-transparent">your portfolio</span>
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-neutral-400">
            Your holdings say more about you than your bio. Get roasted, then swipe on people whose risk appetite
            completes yours.
          </p>
        </motion.div>

        <div className="relative mx-auto mt-10 aspect-[3/4] w-[min(72vw,280px)]">
          <AnimatePresence initial={false}>
            {[2, 1, 0].map((off) => {
              const k = i + off
              const d = dirOf(k)
              return (
                <motion.div
                  key={k}
                  className="absolute inset-0"
                  style={{ zIndex: 10 - off }}
                  initial={{ scale: 0.8, y: 50, opacity: 0 }}
                  animate={{
                    scale: 1 - off * 0.06,
                    y: off * 20,
                    rotate: off === 0 ? 0 : off === 1 ? -3 : 4,
                    x: 0,
                    opacity: off === 2 ? 0.6 : 1,
                  }}
                  exit={{ x: d * 380, y: -30, rotate: d * 24, opacity: 0, transition: { duration: 0.55, ease: 'easeIn' } }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                >
                  <ResultCard profile={EXAMPLES[k % EXAMPLES.length]} />
                  {off === 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 1.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.5, duration: 0.25 }}
                      className={`absolute top-8 rounded-xl border-4 px-3 py-1 text-3xl font-black tracking-widest ${
                        d > 0
                          ? 'left-6 -rotate-12 border-emerald-400 text-emerald-400'
                          : 'right-6 rotate-12 border-rose-500 text-rose-500'
                      }`}
                    >
                      {d > 0 ? 'LIKE' : 'NOPE'}
                    </motion.div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="mt-auto pt-12">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onStart}
            className="w-full rounded-full bg-gradient-to-r from-flame-500 to-flame-400 py-4 text-lg font-bold shadow-xl shadow-flame-500/30"
          >
            Find my match
          </motion.button>
          <p className="mt-3 text-center text-xs text-neutral-500">No sign-up. 30 seconds. Mildly humbling.</p>
        </div>
      </div>
    </div>
  )
}
