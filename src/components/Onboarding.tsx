import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ResultCard } from './ResultCard'
import { analyzeHoldings } from '../lib/analyze'
import { SAMPLES } from '../lib/samples'
import { analyzeScreenshot } from '../lib/vision'
import { ensureSession, supabase } from '../lib/supabase'
import type { Analysis, Holding, Profile } from '../lib/types'

type Step = 'name' | 'choose' | 'loading' | 'result'

const LOADING = [
  'Reading your portfolio...',
  'Judging your life choices...',
  'Calculating your risk appetite...',
  'Consulting the meme oracles...',
  'Writing your dating bio...',
]

const page = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
  transition: { duration: 0.3 },
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function Onboarding({ onDone }: { onDone: (profile: Profile) => void }) {
  const [step, setStep] = useState<Step>('name')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [msg, setMsg] = useState(0)

  useEffect(() => {
    if (step !== 'loading') return
    const t = setInterval(() => setMsg((m) => (m + 1) % LOADING.length), 1100)
    return () => clearInterval(t)
  }, [step])

  const name = nickname.trim()

  async function run(analyze: () => Promise<Analysis>, fromUpload: boolean) {
    setError(null)
    setMsg(0)
    setStep('loading')
    let analysis: Analysis
    try {
      ;[analysis] = await Promise.all([analyze(), sleep(2200)])
    } catch (e) {
      setError(
        fromUpload
          ? `${e instanceof Error && e.message ? e.message : "We couldn't read that screenshot."} Or pick a sample portfolio below.`
          : 'Something went wrong analyzing that portfolio. Try again?',
      )
      setStep('choose')
      return
    }
    try {
      const user = await ensureSession()
      const { type_name, type_emoji, risk_score, roast, bio, holdings } = analysis
      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          { user_id: user.id, nickname: name, type_name, type_emoji, risk_score, roast, bio, holdings },
          { onConflict: 'user_id' },
        )
        .select()
        .single()
      if (error) throw error
      setProfile(data as Profile)
      setStep('result')
    } catch (e) {
      console.error(e)
      setError("Couldn't save your profile. Check your connection and try again.")
      setStep('choose')
    }
  }

  const onFile = (file: File | undefined) => {
    if (file) run(() => analyzeScreenshot(file, name), true)
  }
  const onSample = (holdings: Holding[]) => run(async () => analyzeHoldings(holdings), false)

  const stepIndex = step === 'name' ? 0 : step === 'result' ? 2 : 1

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-flame-500/20 blur-[120px]" />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-8 pt-6">
        <div className="flex items-center justify-between">
          <span className="bg-gradient-to-r from-flame-500 to-flame-400 bg-clip-text text-xl font-black tracking-tight text-transparent">
            Ticker
          </span>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  n <= stepIndex ? 'w-6 bg-gradient-to-r from-flame-500 to-flame-400' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 'name' && (
            <motion.form
              key="name"
              {...page}
              className="flex flex-1 flex-col pt-16"
              onSubmit={(e) => {
                e.preventDefault()
                if (name) setStep('choose')
              }}
            >
              <h2 className="text-4xl font-black leading-tight tracking-tight">What should we call you?</h2>
              <p className="mt-3 text-neutral-400">This is how you'll appear to your future portfolio-mates.</p>
              <div className="relative mt-10">
                <input
                  autoFocus
                  value={nickname}
                  maxLength={24}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Your nickname"
                  className="w-full border-b-2 border-white/15 bg-transparent pb-3 text-3xl font-bold outline-none transition-colors placeholder:text-neutral-700 focus:border-flame-500"
                />
                <span className="absolute bottom-4 right-0 text-xs text-neutral-500">{nickname.length}/24</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={!name}
                className="mt-auto w-full rounded-full bg-gradient-to-r from-flame-500 to-flame-400 py-4 text-lg font-bold shadow-xl shadow-flame-500/30 transition-opacity disabled:opacity-30 disabled:shadow-none"
              >
                Continue
              </motion.button>
            </motion.form>
          )}

          {step === 'choose' && (
            <motion.div key="choose" {...page} className="flex flex-1 flex-col pt-10">
              <button onClick={() => setStep('name')} className="self-start text-sm text-neutral-500 hover:text-white">
                ← Back
              </button>
              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight">
                Show us your portfolio, <span className="text-flame-400">{name}</span>
              </h2>
              <p className="mt-2 text-neutral-400">We'll turn it into your dating profile.</p>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                >
                  {error}
                </motion.div>
              )}

              <label className="group mt-6 flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-white/15 bg-white/[0.03] px-6 py-8 text-center transition-colors hover:border-flame-500/60 hover:bg-flame-500/5">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-flame-500 to-flame-400 text-2xl shadow-lg shadow-flame-500/30 transition-transform group-hover:scale-110">
                  📸
                </span>
                <span className="mt-1 text-lg font-bold">Upload a screenshot</span>
                <span className="text-sm text-neutral-400">From any brokerage app</span>
                <span className="text-xs text-neutral-500">🔒 We never store your image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    onFile(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
              </label>

              <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-neutral-600">
                <span className="h-px flex-1 bg-white/10" />
                or try a sample
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SAMPLES.map((s) => (
                  <motion.button
                    key={s.id}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onSample(s.holdings)}
                    className="flex flex-col items-start gap-1 rounded-2xl bg-white/[0.06] p-4 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:ring-flame-500/50"
                  >
                    <span className="text-3xl">{s.emoji}</span>
                    <span className="mt-1 font-bold">{s.name}</span>
                    <span className="text-xs text-neutral-400">{s.holdings.map((h) => h.ticker).join(' · ')}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div key="loading" {...page} className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="relative h-28 w-28">
                <motion.span
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-flame-500 to-flame-400"
                  animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.span
                  className="absolute inset-0 grid place-items-center rounded-full bg-gradient-to-r from-flame-500 to-flame-400 text-5xl shadow-2xl shadow-flame-500/40"
                  animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  🔍
                </motion.span>
              </div>
              <div className="mt-10 h-8">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={msg}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-xl font-bold"
                  >
                    {LOADING[msg]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <p className="mt-2 text-sm text-neutral-500">This won't hurt. Much.</p>
            </motion.div>
          )}

          {step === 'result' && profile && (
            <motion.div key="result" {...page} className="flex flex-1 flex-col pt-6">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center text-sm font-semibold uppercase tracking-widest text-neutral-400"
              >
                Your investor personality
              </motion.p>
              <motion.div
                initial={{ opacity: 0, scale: 0.7, rotate: -8, y: 60 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 16, delay: 0.15 }}
                className="mx-auto mt-4 w-full max-w-[340px]"
              >
                <ResultCard profile={profile} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-auto pt-6"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onDone(profile)}
                  className="w-full rounded-full bg-gradient-to-r from-flame-500 to-flame-400 py-4 text-lg font-bold shadow-xl shadow-flame-500/30"
                >
                  Start swiping
                </motion.button>
                <button
                  onClick={() => setStep('choose')}
                  className="mt-3 w-full text-center text-sm text-neutral-500 hover:text-white"
                >
                  Try another portfolio
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
