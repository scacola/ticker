import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Message, Profile } from '../lib/types'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Icon } from '@astryxdesign/core/Icon'
import { StockAvatar } from './StockAvatar'

type Row = { match: Match; other: Profile; last?: Message }

export function Matches({ me, onOpen, onBack }: { me: Profile; onOpen: (match: Match, other: Profile) => void; onBack: () => void }) {
  const [rows, setRows] = useState<Row[] | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const { data: ms } = await supabase.from('matches').select('*').order('created_at', { ascending: false })
      const matches = (ms ?? []) as Match[]
      if (!matches.length) {
        if (alive) setRows([])
        return
      }
      const ids = matches.map((m) => (m.a === me.id ? m.b : m.a))
      const [{ data: ps }, { data: msgs }] = await Promise.all([
        supabase.from('profiles').select('*').in('id', ids),
        supabase.from('messages').select('*').in('match_id', matches.map((m) => m.id)).order('created_at', { ascending: false }),
      ])
      const byId = new Map(((ps ?? []) as Profile[]).map((p) => [p.id, p]))
      const lastBy = new Map<string, Message>()
      for (const msg of (msgs ?? []) as Message[]) if (!lastBy.has(msg.match_id)) lastBy.set(msg.match_id, msg)
      const out: Row[] = []
      for (const m of matches) {
        const other = byId.get(m.a === me.id ? m.b : m.a)
        if (other) out.push({ match: m, other, last: lastBy.get(m.id) })
      }
      out.sort((x, y) => (y.last?.created_at ?? y.match.created_at).localeCompare(x.last?.created_at ?? x.match.created_at))
      if (alive) setRows(out)
    })()
    return () => {
      alive = false
    }
  }, [me.id])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-white px-4 pb-6 pt-4 text-cb-ink">
      <header className="mb-4 flex items-center gap-2">
        <IconButton label="Back" variant="ghost" icon={<Icon icon="chevronLeft" />} onClick={onBack} />
        <h2 className="font-cb-display text-cb-title-lg font-normal tracking-tight text-cb-ink">Matches</h2>
      </header>

      {rows === null ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-cb-xl bg-cb-surface-strong" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-1 flex-col items-center justify-center gap-2 text-center"
        >
          <h3 className="font-cb-display text-cb-title-lg font-normal tracking-tight text-cb-ink">No matches yet</h3>
          <p className="text-cb-body-sm text-cb-body">Like a few profiles and they will show up here.</p>
          <div className="mt-3">
            <button type="button" onClick={onBack} className="h-11 rounded-cb-pill bg-cb-primary px-6 font-medium text-white transition hover:brightness-110 active:scale-[0.98]">
              Keep swiping
            </button>
          </div>
        </motion.div>
      ) : (
        <ul className="flex flex-col divide-y divide-cb-hairline">
          {rows.map(({ match, other, last }, i) => (
            <motion.li key={match.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <button
                onClick={() => onOpen(match, other)}
                className="flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-cb-surface-soft"
              >
                <StockAvatar holdings={other.holdings} size={48} name={other.nickname} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-medium text-cb-ink">{other.nickname}</span>
                    <span className="shrink-0 font-cb-mono text-cb-caption text-cb-primary tabular-nums">{compatibility(me, other).score}% match</span>
                  </span>
                  <span className="block truncate text-cb-caption text-cb-muted">{other.type_name}</span>
                  <span className={`block truncate text-cb-body-sm ${last ? 'text-cb-body' : 'font-medium text-cb-primary'}`}>
                    {last ? `${last.sender_id === me.id ? 'You: ' : ''}${last.body}` : 'New match'}
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  )
}
