import type { Holding } from './types'

export const SAMPLES: { id: string; emoji: string; name: string; holdings: Holding[] }[] = [
  {
    id: 'yolo',
    emoji: '🎰',
    name: 'YOLO Trader',
    holdings: [
      { ticker: 'TSLA', weight: 35 },
      { ticker: 'COIN', weight: 25 },
      { ticker: 'GME', weight: 25 },
      { ticker: 'NVDA', weight: 15 },
    ],
  },
  {
    id: 'boglehead',
    emoji: '🧘',
    name: 'Boglehead',
    holdings: [
      { ticker: 'VOO', weight: 50 },
      { ticker: 'VTI', weight: 30 },
      { ticker: 'BND', weight: 20 },
    ],
  },
  {
    id: 'ai',
    emoji: '🤖',
    name: 'AI Maximalist',
    holdings: [
      { ticker: 'NVDA', weight: 45 },
      { ticker: 'AMD', weight: 20 },
      { ticker: 'PLTR', weight: 20 },
      { ticker: 'MSFT', weight: 15 },
    ],
  },
  {
    id: 'dividend',
    emoji: '🍵',
    name: 'Dividend Collector',
    holdings: [
      { ticker: 'KO', weight: 30 },
      { ticker: 'JNJ', weight: 25 },
      { ticker: 'O', weight: 25 },
      { ticker: 'SCHD', weight: 20 },
    ],
  },
]
