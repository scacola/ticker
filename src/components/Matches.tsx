import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Message, Profile } from '../lib/types'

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
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-6 pt-4">
      <header className="mb-5 flex items-center gap-3">
        <button onClick={onBack} aria-label="Back" className="grid size-10 place-items-center rounded-full bg-white/10 text-xl text-white/80 transition hover:bg-white/15">
          ‹
        </button>
        <h2 className="text-2xl font-black tracking-tight">
          Your <span className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-transparent">matches</span>
        </h2>
      </header>

      {rows === null ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-3xl bg-white/5" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-1 flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/15 p-8 text-center"
        >
          <span className="text-6xl">💔</span>
          <h3 className="text-2xl font-bold">No matches yet. Go swipe!</h3>
          <button onClick={onBack} className="mt-2 rounded-full bg-gradient-to-r from-flame-500 to-flame-400 px-6 py-3 font-bold shadow-lg shadow-flame-500/30">
            Back to swiping
          </button>
        </motion.div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {rows.map(({ match, other, last }, i) => (
            <motion.li key={match.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <button
                onClick={() => onOpen(match, other)}
                className="flex w-full items-center gap-3 rounded-3xl border border-white/10 bg-neutral-900 p-3 text-left transition hover:border-flame-500/40 hover:bg-neutral-800/80"
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 p-0.5 shadow-lg shadow-flame-500/20">
                  <span className="grid size-full place-items-center rounded-full bg-neutral-900 text-2xl">{other.type_emoji}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-bold">{other.nickname}</span>
                    <span className="shrink-0 rounded-full bg-gradient-to-r from-flame-500 to-flame-400 px-2 py-0.5 text-[10px] font-bold">
                      {compatibility(me, other).score}%
                    </span>
                  </span>
                  <span className="block truncate text-xs font-medium text-flame-400">{other.type_name}</span>
                  <span className={`block truncate text-sm ${last ? 'text-white/60' : 'font-semibold text-white/80'}`}>
                    {last ? `${last.sender_id === me.id ? 'You: ' : ''}${last.body}` : 'Say hi 👋'}
                  </span>
                </span>
                <span className="text-xl text-white/30">›</span>
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  )
}
