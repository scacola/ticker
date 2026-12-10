import type { Analysis } from './types'
import { ensureSession, supabase } from './supabase'

const MESSAGES: Record<string, string> = {
  not_a_portfolio: "That doesn't look like a portfolio screenshot. Try another one!",
  invalid_image: "We couldn't read that image. Try a PNG or JPG screenshot.",
}
const FALLBACK = 'Our AI analyst spilled coffee on your chart. Please try again.'

async function toDataUrl(file: File, max = 1280): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error(MESSAGES.invalid_image))
      el.src = url
    })
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(MESSAGES.invalid_image)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function analyzeScreenshot(file: File, nickname: string): Promise<Analysis> {
  const [image] = await Promise.all([toDataUrl(file), ensureSession()])
  const { data, error } = await supabase.functions.invoke('analyze-portfolio', { body: { image, nickname } })
  if (error) {
    let code = ''
    const ctx = (error as { context?: unknown }).context
    if (ctx instanceof Response) code = (await ctx.json().catch(() => null))?.error ?? ''
    throw new Error(MESSAGES[code] ?? FALLBACK)
  }
  if (!data || data.error) throw new Error(MESSAGES[data?.error] ?? FALLBACK)
  return data as Analysis
}
