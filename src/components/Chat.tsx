import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Message, Profile } from '../lib/types'

const merge = (list: Message[], m: Message) =>
  list.some((x) => x.id === m.id) ? list : [...list, m].sort((x, y) => x.created_at.localeCompare(y.created_at))

const time = (s: string) => new Date(s).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

export function Chat({ me, match, other, onBack }: { me: Profile; match: Match; other: Profile; onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loaded, setLoaded] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  const c = useMemo(() => compatibility(me, other), [me, other])

  const icebreakers = useMemo(
    () => [
      c.shared[0] ? `So… how do you feel about ${c.shared[0]}?` : `What's the one stock you'd never sell?`,
      `What's your worst trade ever?`,
      other.risk_score >= 50 ? `Would you rather: 10% guaranteed or 50/50 for 3x?` : `Index funds on a first date: romantic or boring?`,
    ],
    [c.shared, other.risk_score],
  )

  useEffect(() => {
    let alive = true
    supabase
      .from('messages')
      .select('*')
      .eq('match_id', match.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!alive) return
        setMessages((prev) => ((data ?? []) as Message[]).reduce(merge, prev))
        setLoaded(true)
      })
    const channel = supabase
      .channel('messages-' + match.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'match_id=eq.' + match.id }, (payload) => {
        const m = payload.new as Message
        if (m.sender_id !== me.id) setTyping(false)
        setMessages((prev) => merge(prev, m))
      })
      .subscribe()
    return () => {
      alive = false
      supabase.removeChannel(channel)
    }
  }, [match.id, me.id])

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, typing])

  const send = async (raw: string) => {
    const body = raw.trim().slice(0, 500)
    if (!body || sending) return
    setSending(true)
    const { data, error } = await supabase.from('messages').insert({ match_id: match.id, sender_id: me.id, body }).select().single()
    setSending(false)
    if (error || !data) return
    setText('')
    setMessages((prev) => merge(prev, data as Message))
    if (!other.is_seed) return
    setTyping(true)
    const res = await supabase.functions.invoke('seed-reply', { body: { match_id: match.id } }).catch(() => null)
    const reply = (res?.data as { message?: Message } | null)?.message
    if (reply) setMessages((prev) => merge(prev, reply))
    setTyping(false)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(text)
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-neutral-950/90 px-4 py-3 backdrop-blur">
        <button onClick={onBack} aria-label="Back" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-xl text-white/80 transition hover:bg-white/15">
          ‹
        </button>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 p-0.5">
          <span className="grid size-full place-items-center rounded-full bg-neutral-900 text-xl">{other.type_emoji}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold leading-tight">{other.nickname}</div>
          <div className="truncate text-xs font-medium text-flame-400">{other.type_name}</div>
        </div>
        <span className="shrink-0 rounded-full bg-gradient-to-r from-flame-500 to-flame-400 px-3 py-1 text-xs font-bold shadow-lg shadow-flame-500/30">
          💘 {c.score}%
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {loaded && messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 p-1 shadow-2xl shadow-flame-500/30">
              <span className="grid size-full place-items-center rounded-full bg-neutral-900 text-5xl">{other.type_emoji}</span>
            </span>
            <p className="text-lg font-bold">You matched with {other.nickname}</p>
            <p className="max-w-xs text-sm text-white/55">{c.reason}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-white/40">Break the ice</p>
            <div className="flex flex-col items-center gap-2">
              {icebreakers.map((q) => (
                <motion.button
                  key={q}
                  whileTap={{ scale: 0.96 }}
                  disabled={sending}
                  onClick={() => send(q)}
                  className="rounded-full border border-flame-500/40 bg-flame-500/10 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-flame-500/20"
                >
                  {q}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="flex flex-col gap-1.5">
          {messages.map((m, i) => {
            const mine = m.sender_id === me.id
            const prev = messages[i - 1]
            const gap = !prev || prev.sender_id !== m.sender_id
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${mine ? 'justify-end' : 'justify-start'} ${gap && i ? 'mt-2' : ''}`}
              >
                <div
                  title={time(m.created_at)}
                  className={`max-w-[78%] whitespace-pre-wrap break-words px-4 py-2.5 text-[15px] leading-snug ${
                    mine
                      ? 'rounded-3xl rounded-br-lg bg-gradient-to-r from-flame-500 to-flame-400 text-white shadow-md shadow-flame-500/20'
                      : 'rounded-3xl rounded-bl-lg bg-neutral-800 text-white/90'
                  }`}
                >
                  {m.body}
                </div>
              </motion.div>
            )
          })}
          <AnimatePresence>
            {typing && (
              <motion.div key="typing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 flex justify-start">
                <div className="flex items-center gap-1 rounded-3xl rounded-bl-lg bg-neutral-800 px-4 py-3.5" aria-label="typing…">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="block size-2 rounded-full bg-white/60"
                      animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottom} />
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-neutral-950 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Type a message…"
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-neutral-900 px-4 py-3 text-[15px] text-white outline-none placeholder:text-white/35 focus:border-flame-500/60"
        />
        <motion.button
          type="submit"
          whileTap={{ scale: 0.9 }}
          disabled={!text.trim() || sending}
          aria-label="Send"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-400 text-lg font-bold text-white shadow-lg shadow-flame-500/30 transition disabled:opacity-40"
        >
          ➤
        </motion.button>
      </form>
    </div>
  )
}
