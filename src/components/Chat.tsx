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
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col bg-white text-cb-ink">
      <header className="flex shrink-0 items-center gap-3 border-b border-cb-hairline bg-white px-2 py-2">
        <IconButton label="Back" variant="ghost" icon={<Icon icon="chevronLeft" />} onClick={onBack} />
        <StockAvatar holdings={other.holdings} size={36} name={other.nickname} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-cb-display text-cb-title-md font-normal leading-tight tracking-tight text-cb-ink">{other.nickname}</div>
          <div className="truncate text-cb-caption text-cb-muted">{other.type_name}</div>
        </div>
        <span className="shrink-0 pr-2 font-cb-mono text-cb-caption text-cb-primary tabular-nums">{c.score}% match</span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {loaded && messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-2 py-8 text-center">
            <StockAvatar holdings={other.holdings} size={72} name={other.nickname} />
            <p className="mt-3 font-cb-display text-cb-title-lg font-normal tracking-tight text-cb-ink">You matched with {other.nickname}</p>
            <p className="max-w-xs text-cb-body-sm text-cb-body">{c.reason}</p>
            <div className="mt-5 flex w-full flex-col items-stretch gap-2">
              {icebreakers.map((q) => (
                <button
                  key={q}
                  disabled={sending}
                  onClick={() => send(q)}
                  className="rounded-cb-pill bg-cb-surface-strong px-4 py-2.5 text-left text-cb-body-sm text-cb-ink transition-colors hover:bg-cb-hairline disabled:opacity-50"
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
                    mine ? 'rounded-br-md bg-cb-primary text-white' : 'rounded-bl-md bg-cb-surface-strong text-cb-ink'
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
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-cb-surface-strong px-3.5 py-3" aria-label={`${other.nickname} is typing`}>
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="block size-1.5 rounded-full bg-current text-cb-muted"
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

      <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-cb-hairline bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Message"
          aria-label="Message"
          className="min-w-0 flex-1 rounded-cb-pill border border-transparent bg-cb-surface-strong px-4 py-2.5 text-[15px] text-cb-ink outline-none placeholder:text-cb-muted focus:border-cb-hairline"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!text.trim() || sending}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cb-primary text-white transition hover:brightness-110 active:scale-95 disabled:opacity-40"
        >
          <Icon icon="arrowUp" />
        </button>
      </form>
    </div>
  )
}
