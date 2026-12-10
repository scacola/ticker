import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Profile } from '../lib/types'
import { MatchModal } from './MatchModal'
import { Matches } from './Matches'
import { Chat } from './Chat'
import { StockAvatar } from './StockAvatar'
import { ProfileHero } from './ProfileHero'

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

function CardBody({ s }: { s: Scored }) {
  const { p, c } = s
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-cb-xl border border-cb-hairline bg-white">
      <ProfileHero holdings={p.holdings} nickname={p.nickname} subtitle={p.type_name} className="min-h-44 flex-1" />
      <div className="flex shrink-0 flex-col gap-3 p-5">
        <div className="flex items-baseline justify-between">
          <span className="font-cb-mono text-cb-body-sm font-medium text-cb-primary tabular-nums">{c.score}% compatible</span>
          <span className="font-cb-mono text-cb-caption text-cb-muted tabular-nums">RISK {p.risk_score}</span>
        </div>
        <p className="line-clamp-3 font-cb-display text-cb-title-md font-normal tracking-tight text-cb-ink">&ldquo;{p.bio}&rdquo;</p>
        <p className="line-clamp-2 text-cb-body-sm text-cb-body">{p.roast}</p>
        <div className="flex flex-wrap gap-1.5">
          {p.holdings.slice(0, 5).map((h) => {
            const hit = c.shared.includes(h.ticker.toUpperCase())
            return (
              <span
                key={h.ticker}
                className={`rounded-cb-pill px-2.5 py-0.5 font-cb-mono text-cb-caption tabular-nums ${hit ? 'bg-cb-primary text-white' : 'bg-cb-surface-strong text-cb-ink'}`}
              >
                {h.ticker} <span className="opacity-60">{h.weight}%</span>
              </span>
            )
          })}
        </div>
        <p className="line-clamp-2 border-t border-cb-hairline pt-3 text-cb-body-sm text-cb-muted">{c.reason}</p>
      </div>
    </div>
  )
}

function TopCard({ s, onSwipe, flyRef }: { s: Scored; onSwipe: (d: Dir) => void; flyRef: RefObject<((d: Dir) => void) | null> }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-250, 250], [-12, 12])
  const likeOpacity = useTransform(x, [20, 110], [0, 1])
  const nopeOpacity = useTransform(x, [-110, -20], [1, 0])
  const busy = useRef(false)

  const fly = useCallback(
    (d: Dir) => {
      if (busy.current) return
      busy.current = true
      animate(x, d === 'right' ? 600 : -600, { duration: 0.3, ease: 'easeIn' }).then(() => onSwipe(d))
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
      initial={{ scale: 0.97, y: 8 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      <CardBody s={s} />
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-6 top-6 -rotate-6 rounded-cb-pill bg-cb-primary px-4 py-1.5 font-cb-sans text-cb-body-md font-semibold tracking-wide text-white uppercase"
      >
        Like
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute right-6 top-6 rotate-6 rounded-cb-pill border-2 border-cb-ink bg-white px-4 py-1.5 font-cb-sans text-cb-body-md font-semibold tracking-wide text-cb-ink uppercase"
      >
        Pass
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
    const wants = (who: Profile['interested_in'] | undefined, g: Profile['gender']) =>
      !who || who === 'everyone' || g == null || (who === 'men' && g === 'man') || (who === 'women' && g === 'woman')
    const list = ((data ?? []) as Profile[]).filter(
      (p) => !skip.has(p.id) && wants(me.interested_in, p.gender) && wants(p.interested_in, me.gender),
    )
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
      <div className={`mx-auto h-dvh w-full max-w-md flex-col gap-3 px-4 pb-4 pt-3 ${view === 'deck' ? 'flex' : 'hidden'}`}>
        <header className="flex shrink-0 items-center justify-between">
          <span className="font-cb-display text-2xl font-normal tracking-tight text-cb-ink">Ticker</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('matches')}
              className="flex h-9 items-center gap-2 rounded-cb-pill bg-cb-surface-strong px-4 text-cb-body-sm font-medium text-cb-ink transition hover:bg-cb-hairline"
            >
              Matches <span className="font-cb-mono text-cb-primary tabular-nums">{matchCount}</span>
            </button>
            <StockAvatar holdings={me.holdings} size={32} name={me.nickname} />
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          {loading ? (
            <div className="absolute inset-0 animate-pulse rounded-cb-xl bg-cb-surface-strong" />
          ) : top ? (
            <>
              {next && (
                <div key={next.p.id} className="absolute inset-0 translate-y-2 scale-[0.97] opacity-50">
                  <CardBody s={next} />
                </div>
              )}
              <TopCard key={top.p.id} s={top} onSwipe={onSwipe} flyRef={flyRef} />
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-cb-xl border border-cb-hairline bg-white p-8 text-center"
            >
              <Heading level={3} justify="center">
                No one new right now.
              </Heading>
              <Text as="p" type="supporting" color="secondary" justify="center">
                New portfolios show up as people join.
              </Text>
              <div className="mt-2">
                <Button
                  label="Refresh"
                  variant="secondary"
                  onClick={() => {
                    setLoading(true)
                    load()
                  }}
                />
              </div>
            </motion.div>
          )}
        </div>

        {top && !loading && (
          <div className="flex shrink-0 items-center justify-center gap-6">
            <button
              type="button"
              aria-label="Pass"
              onClick={() => flyRef.current?.('left')}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-cb-hairline bg-white text-cb-ink transition hover:bg-cb-surface-soft active:scale-95"
            >
              <Icon icon="close" />
            </button>
            <button
              type="button"
              aria-label="Like"
              onClick={() => flyRef.current?.('right')}
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-cb-primary text-white transition hover:brightness-110 active:scale-95"
            >
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden>
                <path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.4 3.4 5 6.9 5c2 0 3.6 1.1 4.6 2.6h1C13.5 6.1 15.1 5 17.1 5c3.5 0 5.8 3.4 4.4 6.8C19.5 16.4 12 21 12 21z" />
              </svg>
            </button>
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
