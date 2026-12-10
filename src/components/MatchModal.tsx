import { motion } from 'motion/react'
import { compatibility } from '../lib/compat'
import type { Profile } from '../lib/types'

const COLORS = ['#fd267a', '#ff6036', '#ffd166', '#ffffff', '#ff8fb1']
const PARTICLES = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2 + ((i * 37) % 10) / 10
  const dist = 140 + ((i * 53) % 160)
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 60,
    rotate: ((i * 71) % 360) - 180,
    size: 6 + ((i * 13) % 8),
    color: COLORS[i % COLORS.length],
    delay: 0.15 + ((i * 17) % 10) / 40,
    round: i % 3 === 0,
  }
})

function Avatar({ p, from }: { p: Profile; from: -1 | 1 }) {
  return (
    <motion.div
      initial={{ x: from * 160, opacity: 0, rotate: from * -25 }}
      animate={{ x: 0, opacity: 1, rotate: from * -8 }}
      transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.25 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="grid size-28 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 p-1 shadow-2xl shadow-flame-500/40">
        <div className="grid size-full place-items-center rounded-full bg-neutral-900 text-5xl">{p.type_emoji}</div>
      </div>
      <span className="text-sm font-semibold text-white/90">{p.nickname}</span>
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-neutral-950/90 px-6 backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(253,38,122,0.25),transparent_60%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2">
        {PARTICLES.map((p, i) => (
          <motion.span
            key={i}
            className="absolute block"
            style={{ width: p.size, height: p.round ? p.size : p.size * 0.5, background: p.color, borderRadius: p.round ? 999 : 2 }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{ x: p.x, y: [0, p.y, p.y + 220], opacity: [0, 1, 0], scale: 1, rotate: p.rotate * 3 }}
            transition={{ duration: 2.2, delay: p.delay, ease: 'easeOut' }}
          />
        ))}
      </div>

      <motion.h2
        initial={{ scale: 0.3, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, opacity: 1, rotate: -6 }}
        transition={{ type: 'spring', stiffness: 220, damping: 12 }}
        className="relative bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text pb-2 text-center text-6xl font-black italic tracking-tight text-transparent drop-shadow-[0_4px_30px_rgba(253,38,122,0.45)]"
      >
        It's a Match!
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="relative mt-2 text-center text-white/70"
      >
        You and {other.nickname} liked each other's portfolios.
      </motion.p>

      <div className="relative my-10 flex items-center gap-4">
        <Avatar p={me} from={-1} />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.4, 1] }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="text-4xl"
        >
          ❤️
        </motion.div>
        <Avatar p={other} from={1} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-5 text-center"
      >
        <div className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-3xl font-black text-transparent">{score}% match</div>
        <p className="mt-1 text-sm text-white/70">{reason}</p>
      </motion.div>

      {onMessage && (
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
          whileTap={{ scale: 0.96 }}
          onClick={onMessage}
          className="relative mt-8 w-full max-w-sm rounded-full bg-gradient-to-r from-flame-500 to-flame-400 py-4 font-bold text-white shadow-lg shadow-flame-500/30"
        >
          Send a message
        </motion.button>
      )}
      <motion.button
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.95 }}
        whileTap={{ scale: 0.96 }}
        onClick={onClose}
        className={`relative w-full max-w-sm rounded-full py-4 font-bold ${onMessage ? 'mt-3 border border-white/20 bg-white/5 text-white/80' : 'mt-8 bg-gradient-to-r from-flame-500 to-flame-400 text-white shadow-lg shadow-flame-500/30'}`}
      >
        Keep swiping
      </motion.button>
    </motion.div>
  )
}
