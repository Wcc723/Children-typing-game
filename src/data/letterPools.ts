import type { Difficulty } from '@/types/typing'

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const PUNCT = ',.!?\'"-'

export const LETTER_POOLS: Record<Difficulty, string> = {
  easy: LOWER,
  medium: LOWER + UPPER,
  hard: LOWER + UPPER + PUNCT,
}

export function pickRandomChar(difficulty: Difficulty, exclude?: string): string {
  const pool = LETTER_POOLS[difficulty]
  if (pool.length === 0) return ''
  if (pool.length === 1) return pool[0] ?? ''

  let candidate = pool[Math.floor(Math.random() * pool.length)] ?? ''
  let safety = 5
  while (candidate === exclude && safety-- > 0) {
    candidate = pool[Math.floor(Math.random() * pool.length)] ?? ''
  }
  return candidate
}
