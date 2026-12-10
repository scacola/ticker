import { useEffect, useState } from 'react'
import { Landing } from './components/Landing'
import { Onboarding } from './components/Onboarding'
import { Deck } from './components/Deck'
import { supabase } from './lib/supabase'
import type { Profile } from './lib/types'

type Screen = 'landing' | 'onboarding' | 'deck'

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [me, setMe] = useState<Profile | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const uid = data.session?.user.id
      if (!uid) return
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', uid).maybeSingle()
      if (profile) setMe(profile as Profile)
    })
  }, [])

  if (screen === 'deck' && me) return <Deck me={me} />
  if (screen === 'onboarding') return <Onboarding onDone={(p) => { setMe(p); setScreen('deck') }} />
  return <Landing onStart={() => setScreen(me ? 'deck' : 'onboarding')} />
}
