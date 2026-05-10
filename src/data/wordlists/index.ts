import type { Difficulty } from '@/types/typing'
import { easyWords } from '@/data/wordlists/easy'
import { mediumWords } from '@/data/wordlists/medium'
import { hardLines } from '@/data/wordlists/hard'

const POOLS: Record<Difficulty, readonly string[]> = {
  easy: easyWords,
  medium: mediumWords,
  hard: hardLines,
}

export function pickNext(difficulty: Difficulty, exclude?: string): string {
  const pool = POOLS[difficulty]
  if (pool.length === 0) {
    return ''
  }
  if (pool.length === 1) {
    return pool[0] ?? ''
  }
  let candidate = pool[Math.floor(Math.random() * pool.length)] ?? ''
  let safety = 5
  while (candidate === exclude && safety-- > 0) {
    candidate = pool[Math.floor(Math.random() * pool.length)] ?? ''
  }
  return candidate
}
