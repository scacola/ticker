import { motion } from 'motion/react'
import { compatibility } from '../lib/compat'
import type { Profile } from '../lib/types'
import { StockAvatar } from './StockAvatar'

function Portrait({ p, from }: { p: Profile; from: -1 | 1 }) {
  return (
    <motion.div
      initial={{ x: from * 32, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.15 }}
      className={`rounded-full bg-ink p-1 ring-2 ring-gold ${from === 1 ? '-ml-4' : 'z-10'}`}
    >
      <StockAvatar holdings={p.holdings} size={96} name={p.nickname} />
    </motion.div>
  )
}

export function MatchModal({ me, other, onClose, onMessage }: { me: Profile; other: Profile; onClose: () => void; onMessage?: () => void }) {
  const { score, reason } = compatibility(me, other)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="It's a match"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 px-6 backdrop-blur-md"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="flex w-full max-w-sm flex-col items-center gap-6 text-center"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs tracking-[0.3em] text-gold uppercase">New match</span>
          <h2 className="font-display text-5xl leading-none font-semibold italic text-white">It's a match</h2>
        </div>

        <div className="flex items-center justify-center">
          <Portrait p={me} from={-1} />
          <Portrait p={other} from={1} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-base text-secondary">You and {other.nickname} balance each other out.</p>
          <span className="text-sm tracking-[0.18em] text-gold uppercase tabular-nums">{score}% compatible</span>
          <p className="line-clamp-3 text-sm text-secondary">{reason}</p>
        </div>

        <div className="flex w-full flex-col gap-3">
          {onMessage && (
            <button type="button" onClick={onMessage} className="h-12 w-full rounded-full bg-gold font-medium text-ink transition hover:brightness-110 active:scale-[0.98]">
              Send a message
            </button>
          )}
          <button type="button" onClick={onClose} className="h-12 w-full rounded-full border border-white/15 text-primary transition hover:border-white/30 active:scale-[0.98]">
            Keep swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
