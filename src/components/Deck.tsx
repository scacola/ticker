import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Profile } from '../lib/types'
import { MatchModal } from './MatchModal'
import { Matches } from './Matches'
import { Chat } from './Chat'

type Dir = 'left' | 'right'
type View = 'deck' | 'matches' | { chat: { match: Match; other: Profile } }
type Scored = { p: Profile; c: ReturnType<typeof compatibility> }

function order(me: Profile, list: Profile[]): Scored[] {
  const scored = list.map((p) => ({ p, c: compatibility(me, p) })).sort((x, y) => y.c.score - x.c.score)
  const real = scored.filter((s) => !s.p.is_seed)
  const seeds = scored.filter((s) => s.p.is_seed)
  const out: Scored[] = []
  while (real.length || seeds.length) {
    if (real.length) out.push(real.shift()!)
    if (seeds.length) out.push(seeds.shift()!)
    if (seeds.length && out.length > 2) out.push(seeds.shift()!)
  }
  return out
}

function RiskMeter({ score }: { score: number }) {
  const label = score >= 80 ? 'Degen' : score >= 60 ? 'Spicy' : score >= 40 ? 'Balanced' : score >= 20 ? 'Careful' : 'Bunker'
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-semibold uppercase tracking-wider text-white/50">
        <span>Risk · {label}</span>
        <span className="text-white/80">{score}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full"
          style={{ width: `${score}%`, background: 'linear-gradient(90deg,#34d399,#facc15 50%,#ff6036 75%,#fd267a)', backgroundSize: `${(100 / Math.max(score, 1)) * 100}% 100%` }}
        />
      </div>
    </div>
  )
}

function CardBody({ s }: { s: Scored }) {
  const { p, c } = s
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 shadow-2xl shadow-black/60">
      <div className="relative grid h-[38%] shrink-0 place-items-center bg-gradient-to-br from-flame-500/90 via-flame-400/70 to-neutral-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
        <span className="relative text-8xl drop-shadow-xl">{p.type_emoji}</span>
        <div className="absolute right-4 top-4 rounded-full bg-black/40 px-3 py-1.5 text-sm font-bold backdrop-blur">
          <span className="text-white">{c.score}%</span> <span className="text-white/70">match</span>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-2xl font-bold leading-tight">{p.nickname}</h3>
          <p className="text-sm font-medium text-flame-400">{p.type_name}</p>
        </div>
        <RiskMeter score={p.risk_score} />
        <p className="text-[15px] leading-snug text-white/90">“{p.bio}”</p>
        <p className="line-clamp-2 text-xs italic text-white/45">🔥 {p.roast}</p>
        <div className="flex flex-wrap gap-1.5">
          {p.holdings.slice(0, 6).map((h) => {
            const hit = c.shared.includes(h.ticker.toUpperCase())
            return (
              <span
                key={h.ticker}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${hit ? 'bg-gradient-to-r from-flame-500 to-flame-400 text-white' : 'bg-white/10 text-white/70'}`}
              >
                {h.ticker} <span className="opacity-60">{h.weight}%</span>
              </span>
            )
          })}
        </div>
        <div className="mt-auto rounded-2xl bg-white/5 px-3 py-2.5 text-[13px] leading-snug text-white/75">
          <span className="font-bold text-white">💘 {c.score}% match · </span>
          {c.reason}
        </div>
      </div>
    </div>
  )
}

function TopCard({ s, onSwipe, flyRef }: { s: Scored; onSwipe: (d: Dir) => void; flyRef: RefObject<((d: Dir) => void) | null> }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-250, 250], [-18, 18])
  const likeOpacity = useTransform(x, [20, 110], [0, 1])
  const nopeOpacity = useTransform(x, [-110, -20], [1, 0])
  const busy = useRef(false)

  const fly = useCallback(
    (d: Dir) => {
      if (busy.current) return
      busy.current = true
      animate(x, d === 'right' ? 600 : -600, { duration: 0.32, ease: 'easeIn' }).then(() => onSwipe(d))
    },
    [x, onSwipe],
  )

  useEffect(() => {
    flyRef.current = fly
    return () => {
      flyRef.current = null
    }
  }, [fly, flyRef])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110 || info.velocity.x > 700) fly('right')
    else if (info.offset.x < -110 || info.velocity.x < -700) fly('left')
    else animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 })
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragMomentum={false}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.95, y: 12 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <CardBody s={s} />
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-6 top-8 -rotate-12 rounded-xl border-4 border-emerald-400 px-3 py-1 text-4xl font-black tracking-wider text-emerald-400"
      >
        LIKE
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute right-6 top-8 rotate-12 rounded-xl border-4 border-flame-500 px-3 py-1 text-4xl font-black tracking-wider text-flame-500"
      >
        NOPE
      </motion.div>
    </motion.div>
  )
}

const pairKey = (x: string, y: string) => (x < y ? [x, y] : [y, x])

export function Deck({ me }: { me: Profile }) {
  const [queue, setQueue] = useState<Scored[]>([])
  const [loading, setLoading] = useState(true)
  const [matchCount, setMatchCount] = useState(0)
  const [matched, setMatched] = useState<{ match: Match; other: Profile } | null>(null)
  const [view, setView] = useState<View>('deck')
  const seen = useRef(new Set<string>())
  const known = useRef(new Map<string, Profile>())
  const flyRef = useRef<((d: Dir) => void) | null>(null)

  const load = useCallback(async () => {
    const [{ data: likes }, { data: matches }] = await Promise.all([
      supabase.from('likes').select('likee_id').eq('liker_id', me.id).eq('liked', true),
      supabase.from('matches').select('id'),
    ])
    for (const m of matches ?? []) seen.current.add(m.id)
    setMatchCount(seen.current.size)
    const skip = new Set((likes ?? []).map((l) => l.likee_id as string))
    const { data } = await supabase.from('profiles').select('*').neq('id', me.id)
    const list = ((data ?? []) as Profile[]).filter((p) => !skip.has(p.id))
    for (const p of list) known.current.set(p.id, p)
    setQueue(order(me, list))
    setLoading(false)
  }, [me])

  const showMatch = useCallback(
    async (m: Match) => {
      if (seen.current.has(m.id)) return
      seen.current.add(m.id)
      setMatchCount(seen.current.size)
      const otherId = m.a === me.id ? m.b : m.a
      let other = known.current.get(otherId)
      if (!other) {
        const { data } = await supabase.from('profiles').select('*').eq('id', otherId).single()
        if (!data) return
        other = data as Profile
        known.current.set(otherId, other)
      }
      setMatched({ match: m, other })
    },
    [me.id],
  )

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const channel = supabase
      .channel('matches-' + me.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'matches' }, (payload) => {
        const m = payload.new as Match
        if (m.a === me.id || m.b === me.id) showMatch(m)
      })
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [me.id, showMatch])

  const onSwipe = useCallback(
    async (d: Dir) => {
      const top = queue[0]
      if (!top) return
      setQueue((q) => q.slice(1))
      const liked = d === 'right'
      const { error } = await supabase.from('likes').upsert({ liker_id: me.id, likee_id: top.p.id, liked })
      if (error || !liked) return
      const [a, b] = pairKey(me.id, top.p.id)
      const { data } = await supabase.from('matches').select('*').eq('a', a).eq('b', b).maybeSingle()
      if (data) showMatch(data as Match)
    },
    [queue, me.id, showMatch],
  )

  const top = queue[0]
  const next = queue[1]

  return (
    <>
      {view === 'matches' && <Matches me={me} onBack={() => setView('deck')} onOpen={(match, other) => setView({ chat: { match, other } })} />}
      {typeof view === 'object' && <Chat key={view.chat.match.id} me={me} match={view.chat.match} other={view.chat.other} onBack={() => setView('matches')} />}
      <div className={`mx-auto min-h-dvh w-full max-w-md flex-col px-4 pb-6 pt-4 ${view === 'deck' ? 'flex' : 'hidden'}`}>
        <header className="mb-4 flex items-center justify-between">
          <span className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-2xl font-black tracking-tight text-transparent">
            Ticker
          </span>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('matches')} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:bg-white/15">
              💞 Matches <span className="text-flame-400">({matchCount})</span>
            </button>
            <span className="flex items-center gap-1.5 rounded-full bg-white/10 py-1 pl-1 pr-3 text-xs font-semibold">
              <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 text-sm">{me.type_emoji}</span>
              {me.nickname}
            </span>
          </div>
        </header>

        <div className="relative min-h-[420px] flex-1">
          {loading ? (
            <div className="absolute inset-0 animate-pulse rounded-3xl bg-white/5" />
          ) : top ? (
            <>
              {next && (
                <div key={next.p.id} className="absolute inset-0 translate-y-3 scale-95 opacity-60">
                  <CardBody s={next} />
                </div>
              )}
              <TopCard key={top.p.id} s={top} onSwipe={onSwipe} flyRef={flyRef} />
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/15 p-8 text-center"
            >
              <span className="text-6xl">📉</span>
              <h3 className="text-2xl font-bold">You've swiped the whole market.</h3>
              <p className="text-sm text-white/60">New investors are joining all the time. Check back for fresh tickers.</p>
              <button
                onClick={() => {
                  setLoading(true)
                  load()
                }}
                className="mt-2 rounded-full bg-gradient-to-r from-flame-500 to-flame-400 px-6 py-3 font-bold shadow-lg shadow-flame-500/30"
              >
                Refresh
              </button>
            </motion.div>
          )}
        </div>

        {top && !loading && (
          <div className="mt-6 flex items-center justify-center gap-8">
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.08 }}
              onClick={() => flyRef.current?.('left')}
              aria-label="Pass"
              className="grid size-16 place-items-center rounded-full border-2 border-flame-500/60 bg-neutral-900 text-2xl font-bold text-flame-500 shadow-lg"
            >
              ✕
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.08 }}
              onClick={() => flyRef.current?.('right')}
              aria-label="Like"
              className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 text-3xl text-white shadow-xl shadow-flame-500/40"
            >
              ♥
            </motion.button>
          </div>
        )}

        <AnimatePresence>
          {matched && (
            <MatchModal
              key={matched.match.id}
              me={me}
              other={matched.other}
              onClose={() => setMatched(null)}
              onMessage={() => {
                setView({ chat: matched })
                setMatched(null)
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
