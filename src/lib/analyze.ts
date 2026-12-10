import type { Analysis, Holding } from './types'

type Category = 'crypto' | 'meme' | 'ev' | 'ai' | 'bigtech' | 'korea' | 'other' | 'index' | 'dividend' | 'safe'

const TICKERS: Record<Exclude<Category, 'other'>, string[]> = {
  crypto: ['COIN', 'MSTR', 'IBIT', 'BITO', 'BTC', 'ETH', 'SOL', 'DOGE', 'MARA', 'RIOT', 'FBTC', 'HOOD'],
  meme: ['GME', 'AMC', 'BB', 'BBBY', 'DJT', 'RDDT'],
  ev: ['TSLA', 'RIVN', 'LCID', 'NIO'],
  ai: ['NVDA', 'AMD', 'SMCI', 'PLTR', 'TSM', 'AVGO', 'ARM', 'SOXL', 'SMH', '000660.KS'],
  bigtech: ['AAPL', 'MSFT', 'GOOGL', 'GOOG', 'AMZN', 'META', 'NFLX'],
  korea: ['005930.KS', '035420.KS', '035720.KS', '005380.KS', '373220.KS', '207940.KS'],
  index: ['VOO', 'VTI', 'SPY', 'QQQ', 'IVV', 'VT', 'VXUS', 'VEA', 'VWO', 'QQQM', 'SPLG'],
  dividend: ['KO', 'JNJ', 'PG', 'O', 'PEP', 'SCHD', 'VYM', 'JEPI', 'MCD', 'T', 'VZ', 'MO', 'PFE'],
  safe: ['BND', 'SGOV', 'TLT', 'GLD', 'SHY', 'BIL', 'AGG', 'IAU', 'CASH', 'USD'],
}

const RISK: Record<Category, number> = {
  crypto: 95, meme: 95, ev: 82, ai: 75, other: 60, bigtech: 50, korea: 50, index: 28, dividend: 18, safe: 5,
}

type Persona = { name: string; emoji: string; roasts: string[]; bios: string[] }

const PERSONAS: Record<string, Persona> = {
  crypto: {
    name: 'Crypto Night Owl', emoji: '🦉',
    roasts: [
      'Checks {t} at 3am like it owes them money.',
      'Calls a 40% drawdown "a healthy correction".',
      'Has explained the blockchain at every family dinner since 2017.',
    ],
    bios: [
      'Looking for someone who stays up as late as the charts do.',
      'Swipe right if you can HODL my hand through a bear market.',
      'I believe in decentralization, but I want to centralize on you.',
    ],
  },
  meme: {
    name: 'Meme Stock Romantic', emoji: '🚀',
    roasts: [
      'Their financial advisor is a subreddit.',
      'Bought {t} for the culture, kept it for the trauma.',
      'Thinks "fundamentals" is a type of breakfast cereal.',
    ],
    bios: [
      'Hopeless romantic. I hold through anything, including you.',
      'Looking for someone to go to the moon with. Round trip not guaranteed.',
      'Apes together strong. Us together stronger?',
    ],
  },
  ai: {
    name: 'AI Hype Rider', emoji: '🤖',
    roasts: [
      'Has said "it\'s still early" about {t} at least 400 times.',
      'Their portfolio is just a Jensen Huang fan club membership.',
      'Would short humanity if there were an ETF for it.',
    ],
    bios: [
      'Trained on 10,000 earnings calls. Fine-tuned for romance.',
      'Looking for my co-pilot. Must believe in exponential growth.',
      'My GPUs run hot. So do I.',
    ],
  },
  bigtech: {
    name: 'Big Tech Loyalist', emoji: '🍎',
    roasts: [
      'Owns {t} stock and three of their chargers.',
      'Diversified across five companies that all sell ads to each other.',
      'Thinks "risk" is when the new iPhone is slightly delayed.',
    ],
    bios: [
      'Brand loyal. If I commit, I commit for decades.',
      'Looking for my long-term hold. Must sync across devices.',
      'Stable, predictable, slightly overvalued. Like a good partner.',
    ],
  },
  index: {
    name: 'Index Fund Monk', emoji: '🧘',
    roasts: [
      'Has not opened their brokerage app since 2019 and is thriving.',
      'Their idea of excitement is a 0.03% expense ratio.',
      'Owns the whole market so they never have to make a decision.',
    ],
    bios: [
      'Patient, low-maintenance, compounding quietly. Ask me in 30 years.',
      'I don\'t time the market and I won\'t play games with you.',
      'Looking for someone to buy and hold. Forever.',
    ],
  },
  dividend: {
    name: 'Dividend Grandma', emoji: '🍵',
    roasts: [
      'Gets more excited about {t} payouts than their own birthday.',
      'Their portfolio could survive a nuclear winter and a Thanksgiving argument.',
      'Calls a 3% yield "living dangerously".',
    ],
    bios: [
      'I bring passive income and homemade cookies.',
      'Looking for someone who pays out consistently. Quarterly is fine.',
      'Old soul, steady cash flow, will remember your birthday.',
    ],
  },
  safe: {
    name: 'Cash Gang Bear', emoji: '🐻',
    roasts: [
      'Has been predicting a crash every week since 2012.',
      'Keeps 4% in {t} and 96% in anxiety.',
      'Their risk tolerance is lower than the yield on a savings account.',
    ],
    bios: [
      'I\'ll protect you from every recession. And every fun idea.',
      'Looking for someone who wants a bunker and a cuddle.',
      'Emotionally available, financially hedged.',
    ],
  },
  korea: {
    name: 'K-Market Patriot', emoji: '🇰🇷',
    roasts: [
      'Still waiting for the Korea discount to go away. Any day now.',
      'Holds {t} out of loyalty and pure stubbornness.',
      'Their portfolio has the same mood swings as a K-drama finale.',
    ],
    bios: [
      'Loyal, hardworking, and great at karaoke.',
      'Looking for a plot twist worthy of a weekend drama.',
      'Will share my chicken and my semiconductor takes.',
    ],
  },
  degen: {
    name: 'Diamond Hands Degen', emoji: '💎',
    roasts: [
      'Their stop-loss is "never". Their strategy is "vibes".',
      'Treats {t} like a personality trait.',
      'Portfolio volatility higher than their resting heart rate.',
    ],
    bios: [
      'High risk, high reward. I\'m talking about dating me.',
      'Looking for someone who doesn\'t panic sell when things get real.',
      'I never fold. Especially not on a good thing.',
    ],
  },
  balanced: {
    name: 'Balanced Adult', emoji: '⚖️',
    roasts: [
      'So reasonable it\'s honestly a little suspicious.',
      'Owns a bit of everything, including {t}, just to avoid commitment.',
      'The financial equivalent of ordering a medium salsa.',
    ],
    bios: [
      'Emotionally diversified. Rebalances after every argument.',
      'Looking for someone to complete my asset allocation.',
      'Steady, curious, and only mildly obsessed with spreadsheets.',
    ],
  },
}

function categorize(ticker: string): Category {
  const t = ticker.toUpperCase().trim()
  for (const [cat, list] of Object.entries(TICKERS)) if (list.includes(t)) return cat as Category
  if (t.endsWith('-USD')) return 'crypto'
  if (t.endsWith('.KS') || t.endsWith('.KQ')) return 'korea'
  return 'other'
}

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h)
}

export function analyzeHoldings(holdings: Holding[]): Analysis {
  const clean = holdings
    .map((h) => ({ ticker: h.ticker.toUpperCase().trim(), weight: Math.max(0, Number(h.weight) || 0) }))
    .filter((h) => h.ticker)
  const total = clean.reduce((s, h) => s + h.weight, 0)
  const sorted = clean
    .map((h) => ({ ...h, weight: total > 0 ? h.weight : 1 }))
    .sort((a, b) => b.weight - a.weight)
  const sum = sorted.reduce((s, h) => s + h.weight, 0) || 1

  const shares = new Map<Category, number>()
  let risk = 0
  for (const h of sorted) {
    const cat = categorize(h.ticker)
    const share = h.weight / sum
    shares.set(cat, (shares.get(cat) ?? 0) + share)
    risk += RISK[cat] * share
  }
  const risk_score = sorted.length ? Math.round(Math.min(100, Math.max(0, risk))) : 50

  const [topCat, topShare] = [...shares.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['other', 0]
  let key: string
  if (topShare >= 0.4 && topCat !== 'other' && topCat !== 'ev') key = topCat
  else if (risk_score >= 70) key = 'degen'
  else key = 'balanced'

  const persona = PERSONAS[key]
  const top = sorted[0]?.ticker ?? 'cash'
  const seed = hash(sorted.map((h) => h.ticker).join(','))
  const pick = (arr: string[], n: number) => arr[(seed + n) % arr.length].replaceAll('{t}', top)

  return {
    type_name: persona.name,
    type_emoji: persona.emoji,
    risk_score,
    roast: pick(persona.roasts, 0),
    bio: pick(persona.bios, 1),
    holdings: sorted.map((h) => ({ ticker: h.ticker, weight: Math.round((h.weight / sum) * 1000) / 10 })),
  }
}
