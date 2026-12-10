import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { supabase } from '../lib/supabase'
import { compatibility } from '../lib/compat'
import type { Match, Message, Profile } from '../lib/types'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Icon } from '@astryxdesign/core/Icon'
import { StockAvatar } from './StockAvatar'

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
      `How do you feel about ${c.shared[0] ?? 'NVDA'} right now?`,
      `Worst trade you've made?`,
      other.risk_score >= 50 ? `What would make you sell everything?` : `Index funds or stock picking?`,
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
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col bg-body text-primary">
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-body px-2 py-2">
        <IconButton label="Back" variant="ghost" icon={<Icon icon="chevronLeft" />} onClick={onBack} />
        <StockAvatar holdings={other.holdings} size={36} name={other.nickname} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-xl leading-tight">{other.nickname}</div>
          <div className="truncate text-xs text-secondary">{other.type_name}</div>
        </div>
        <span className="shrink-0 pr-2 text-xs tabular-nums text-secondary">{c.score}% match</span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {loaded && messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-2 py-8 text-center">
            <StockAvatar holdings={other.holdings} size={72} name={other.nickname} />
            <p className="mt-3 font-display text-2xl italic">You matched with {other.nickname}</p>
            <p className="max-w-xs text-sm text-secondary">{c.reason}</p>
            <div className="mt-5 flex w-full flex-col items-stretch gap-2">
              {icebreakers.map((q) => (
                <button
                  key={q}
                  disabled={sending}
                  onClick={() => send(q)}
                  className="rounded-full border border-gold/30 bg-surface px-4 py-2.5 text-left text-sm text-primary transition-colors hover:bg-overlay-hover disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="flex flex-col gap-1">
          {messages.map((m, i) => {
            const mine = m.sender_id === me.id
            const prev = messages[i - 1]
            const gap = !prev || prev.sender_id !== m.sender_id
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`flex ${mine ? 'justify-end' : 'justify-start'} ${gap && i ? 'mt-3' : ''}`}
              >
                <div
                  title={time(m.created_at)}
                  className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-[15px] leading-snug ${
                    mine ? 'rounded-br-md bg-accent text-on-accent' : 'rounded-bl-md border border-border bg-surface text-primary'
                  }`}
                >
                  {m.body}
                </div>
              </motion.div>
            )
          })}
          <AnimatePresence>
            {typing && (
              <motion.div key="typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex justify-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-surface px-3.5 py-3" aria-label={`${other.nickname} is typing`}>
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="block size-1.5 rounded-full bg-current text-secondary"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottom} />
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-border bg-body px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Message"
          aria-label="Message"
          className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-[15px] text-primary outline-none placeholder:text-secondary focus:border-border-strong"
        />
        <IconButton type="submit" label="Send" variant="primary" icon={<Icon icon="arrowUp" />} isDisabled={!text.trim() || sending} />
      </form>
    </div>
  )
}
