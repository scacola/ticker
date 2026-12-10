export type Holding = { ticker: string; weight: number }

export type Analysis = {
  type_name: string
  type_emoji: string
  risk_score: number
  roast: string
  bio: string
  holdings: Holding[]
}

export type Profile = Analysis & {
  id: string
  user_id: string | null
  nickname: string
  is_seed: boolean
  created_at: string
}

export type Match = { id: string; a: string; b: string; created_at: string }

export type Like = { liker_id: string; likee_id: string; liked: boolean }
