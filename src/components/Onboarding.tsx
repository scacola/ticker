import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@astryxdesign/core/Button'
import { Spinner } from '@astryxdesign/core/Spinner'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { ResultCard } from './ResultCard'
import { StockAvatar } from './StockAvatar'
import { analyzeHoldings } from '../lib/analyze'
import { SAMPLES } from '../lib/samples'
import { analyzeScreenshot } from '../lib/vision'
import { ensureSession, supabase } from '../lib/supabase'
import type { Analysis, Gender, Holding, Interest, Profile } from '../lib/types'

type Step = 'name' | 'choose' | 'loading' | 'result'

const LOADING = ['Reading your holdings', 'Scoring risk', 'Writing your profile']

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
  const [gender, setGender] = useState<Gender | null>(null)
  const [interest, setInterest] = useState<Interest>('everyone')
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [msg, setMsg] = useState(0)

  useEffect(() => {
    if (step !== 'loading') return
    const t = setInterval(() => setMsg((m) => Math.min(m + 1, LOADING.length - 1)), 900)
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
          ? `${e instanceof Error && e.message ? e.message : "We couldn't read that screenshot."} Or pick a sample below.`
          : "We couldn't analyze that portfolio. Try again.",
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
          { user_id: user.id, nickname: name, gender, interested_in: interest, type_name, type_emoji, risk_score, roast, bio, holdings },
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
    <div className="min-h-dvh bg-white">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-8 pt-6">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-cb-display text-2xl tracking-tight text-cb-ink"><span className="h-2.5 w-2.5 rounded-full bg-cb-primary" />Ticker</span>
          <div className="flex gap-1.5" aria-label={`Step ${stepIndex + 1} of 3`}>
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className={`h-1 w-6 rounded-full transition-colors duration-300 ${n <= stepIndex ? 'bg-cb-primary' : 'bg-cb-surface-strong'}`}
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
                if (name && gender) setStep('choose')
              }}
            >
              <div className="flex flex-col gap-2">
                <h2 className="font-cb-display text-cb-display-sm font-normal tracking-tight text-cb-ink">What should we call you?</h2>
                <Text color="secondary">This name appears on your profile.</Text>
              </div>
              <div className="mt-10">
                <TextInput
                  label="Nickname"
                  value={nickname}
                  onChange={(v) => setNickname(v.slice(0, 24))}
                  placeholder="e.g. Alex"
                  size="lg"
                  hasAutoFocus
                  autoComplete="nickname"
                  enterKeyHint="next"
                  description={`${nickname.length}/24 characters`}
                />
              </div>
              <Segmented
                label="I am"
                value={gender}
                onChange={setGender}
                options={[
                  ['man', 'Man'],
                  ['woman', 'Woman'],
                ]}
              />
              <Segmented
                label="Show me"
                value={interest}
                onChange={setInterest}
                options={[
                  ['men', 'Men'],
                  ['women', 'Women'],
                  ['everyone', 'Everyone'],
                ]}
              />
              <div className="mt-auto pt-10">
                <button type="submit" disabled={!name || !gender} className="h-14 w-full rounded-cb-pill bg-cb-primary font-medium text-white transition hover:brightness-110 disabled:opacity-40">Continue</button>
              </div>
            </motion.form>
          )}

          {step === 'choose' && (
            <motion.div key="choose" {...page} className="flex flex-1 flex-col pt-8">
              <div className="-ml-2 self-start">
                <Button label="Back" variant="ghost" size="sm" onClick={() => setStep('name')} />
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <h2 className="font-cb-display text-cb-display-sm font-normal tracking-tight text-cb-ink">Add your portfolio</h2>
                <Text color="secondary">Upload a screenshot from any brokerage app, or start from a sample.</Text>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-6 rounded-cb-xl border border-border-error bg-error-muted px-4 py-3"
                >
                  <Text type="supporting">{error}</Text>
                </motion.div>
              )}

              <label className="mt-6 flex cursor-pointer flex-col items-center gap-1 rounded-cb-xl border border-dashed border-cb-hairline bg-cb-surface-soft px-6 py-8 text-center transition-colors hover:bg-cb-surface-strong">
                <Text weight="semibold">Upload a screenshot</Text>
                <Text type="supporting" color="secondary">
                  PNG or JPG. We read it once and don't store the image.
                </Text>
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

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-cb-hairline" />
                <Text type="supporting" color="secondary">
                  Or use a sample
                </Text>
                <span className="h-px flex-1 bg-cb-hairline" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSample(s.holdings)}
                    className="flex flex-col items-start gap-3 rounded-cb-xl border border-cb-hairline bg-white p-4 text-left transition-colors hover:bg-cb-surface-soft focus-visible:outline-2 focus-visible:outline-cb-primary"
                  >
                    <StockAvatar holdings={s.holdings} size={40} name={s.name} />
                    <div className="flex flex-col gap-0.5">
                      <Text weight="semibold">{s.name}</Text>
                      <Text type="supporting" color="secondary">
                        {s.holdings.map((h) => h.ticker).join(', ')}
                      </Text>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div key="loading" {...page} className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
              <Spinner size="xl" aria-label="Analyzing portfolio" />
              <div className="h-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={msg}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="font-cb-display text-cb-title-lg font-normal tracking-tight text-cb-ink">{LOADING[msg]}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <Text type="supporting" color="secondary">
                Usually takes a few seconds.
              </Text>
            </motion.div>
          )}

          {step === 'result' && profile && (
            <motion.div key="result" {...page} className="flex flex-1 flex-col gap-4 pt-8">
              <div className="flex flex-col gap-1">
                <h2 className="font-cb-display text-cb-display-sm font-normal tracking-tight text-cb-ink">Your profile</h2>
                <Text color="secondary">This is what other people see when they swipe.</Text>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 26, delay: 0.1 }}
                className="w-full"
              >
                <ResultCard profile={profile} />
              </motion.div>
              <div className="mt-auto flex flex-col gap-2 pt-4">
                <button type="button" onClick={() => onDone(profile)} className="h-14 w-full rounded-cb-pill bg-cb-primary font-medium text-white transition hover:brightness-110 disabled:opacity-40">Start swiping</button>
                <Button label="Try another portfolio" variant="ghost" width="100%" onClick={() => setStep('choose')} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T | null; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="mt-6 flex flex-col gap-2" role="radiogroup" aria-label={label}>
      <span className="text-cb-body-sm font-medium text-cb-ink">{label}</span>
      <div className="flex gap-1 rounded-cb-pill bg-cb-surface-strong p-1">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={`h-11 flex-1 rounded-cb-pill text-cb-body-sm font-medium transition-colors ${value === v ? 'bg-white text-cb-ink' : 'text-cb-body hover:text-cb-ink'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}
