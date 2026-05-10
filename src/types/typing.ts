export type Difficulty = 'easy' | 'medium' | 'hard'

export type CharStatus = 'pending' | 'correct' | 'wrong' | 'current'

export interface SessionStats {
  hits: number
  misses: number
  accuracy: number
  durationMs: number
  wpm: number
}

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard']

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '初級（小寫字母）',
  medium: '中級（字母與數字）',
  hard: '高級（含標點短句）',
}
