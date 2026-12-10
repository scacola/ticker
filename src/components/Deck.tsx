import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { Badge } from '@astryxdesign/core/Badge'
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

function riskLabel(score: number) {
  return score >= 80 ? 'Aggressive' : score >= 60 ? 'Growth' : score >= 40 ? 'Balanced' : score >= 20 ? 'Careful' : 'Conservative'
}

function RiskMeter({ score }: { score: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <Text type="supporting" color="secondary">
          Risk · {riskLabel(score)}
        </Text>
        <Text type="supporting" color="primary" weight="medium" hasTabularNumbers>
          {score}/100
        </Text>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-accent" style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

function CardBody({ s }: { s: Scored }) {
  const { p, c } = s
  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden rounded-xl border border-border bg-card p-5 shadow-lg">
      <div className="flex items-center gap-4">
        <StockAvatar holdings={p.holdings} size={72} name={p.nickname} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Heading level={3} maxLines={1}>
            {p.nickname}
          </Heading>
          <Text type="supporting" color="secondary" maxLines={1}>
            {p.type_name}
          </Text>
          <div>
            <Badge variant="neutral" label={`${c.score}% compatible`} />
          </div>
        </div>
      </div>
      <RiskMeter score={p.risk_score} />
      <Text as="p" type="large" color="primary" maxLines={3}>
        {p.bio}
      </Text>
      <Text as="p" type="supporting" color="secondary" maxLines={2}>
        {p.roast}
      </Text>
      <div className="flex flex-wrap gap-1.5">
        {p.holdings.slice(0, 6).map((h) => {
          const hit = c.shared.includes(h.ticker.toUpperCase())
          return (
            <span
              key={h.ticker}
              className={`rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums ${hit ? 'border-accent text-accent' : 'border-border text-secondary'}`}
            >
              {h.ticker} <span className="opacity-60">{h.weight}%</span>
            </span>
          )
        })}
      </div>
      <div className="mt-auto border-t border-border pt-3">
        <Text as="p" type="supporting" color="secondary" maxLines={3}>
          {c.reason}
        </Text>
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
        className="pointer-events-none absolute right-5 top-5 rounded-md border border-accent bg-card px-2.5 py-1 text-sm font-semibold text-accent"
      >
        Like
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute right-5 top-5 rounded-md border border-border-strong bg-card px-2.5 py-1 text-sm font-semibold text-secondary"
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
      <div className={`mx-auto h-dvh w-full max-w-md flex-col gap-3 px-4 pb-4 pt-3 ${view === 'deck' ? 'flex' : 'hidden'}`}>
        <header className="flex shrink-0 items-center justify-between">
          <Text type="large" weight="semibold" color="primary">
            Ticker
          </Text>
          <div className="flex items-center gap-2">
            <Button
              label="Matches"
              variant="ghost"
              size="sm"
              onClick={() => setView('matches')}
              endContent={<Badge variant="neutral" label={String(matchCount)} />}
            />
            <StockAvatar holdings={me.holdings} size={32} name={me.nickname} />
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          {loading ? (
            <div className="absolute inset-0 animate-pulse rounded-xl bg-skeleton" />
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
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-border p-8 text-center"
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
          <div className="grid shrink-0 grid-cols-2 gap-3">
            <Button label="Pass" variant="secondary" size="lg" width="100%" icon={<Icon icon="close" />} onClick={() => flyRef.current?.('left')} />
            <Button label="Like" variant="primary" size="lg" width="100%" icon={<Icon icon="check" />} onClick={() => flyRef.current?.('right')} />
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
