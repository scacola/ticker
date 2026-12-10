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
      className={`rounded-full bg-cb-surface-dark p-1 ring-2 ring-white/80 ${from === 1 ? '-ml-4' : 'z-10'}`}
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-cb-surface-dark px-6 text-white"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="flex w-full max-w-sm flex-col items-center gap-6 text-center"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="text-cb-caption font-medium tracking-[0.2em] text-cb-on-dark-soft uppercase">New match</span>
          <h2 className="font-cb-display text-cb-display-sm leading-none font-normal tracking-tight text-white">It's a match</h2>
        </div>

        <div className="flex items-center justify-center">
          <Portrait p={me} from={-1} />
          <Portrait p={other} from={1} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-cb-body-md text-white">You and {other.nickname} balance each other out.</p>
          <span className="font-cb-mono text-cb-body-md text-[#3d7bff] tabular-nums">{score}% compatible</span>
          <p className="line-clamp-3 text-cb-body-sm text-cb-on-dark-soft">{reason}</p>
        </div>

        <div className="flex w-full flex-col gap-3">
          {onMessage && (
            <button type="button" onClick={onMessage} className="h-12 w-full rounded-cb-pill bg-cb-primary font-medium text-white transition hover:brightness-110 active:scale-[0.98]">
              Send a message
            </button>
          )}
          <button type="button" onClick={onClose} className="h-12 w-full rounded-cb-pill border border-white/30 font-medium text-white transition hover:border-white/60 active:scale-[0.98]">
            Keep swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
