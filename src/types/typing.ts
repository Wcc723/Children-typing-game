export type Difficulty = 'easy' | 'medium' | 'hard'

export type GameMode = 'words' | 'falling'

export type CharStatus = 'pending' | 'correct' | 'wrong' | 'current'

export interface SessionStats {
  hits: number
  /** 合計失誤 = missedDrops + mistypes（既有消費者相容） */
  misses: number
  /** 字母通過 hit zone 未被按到（僅 falling 模式會 > 0） */
  missedDrops: number
  /** 玩家錯按 / 範圍外按 */
  mistypes: number
  /** hits / (hits + misses)，分母 0 時為 0 */
  accuracy: number
  durationMs: number
  /** Words per minute = (hits / 5) / 分鐘；words 主指標 */
  wpm: number
  /** Letters per minute = hits / 分鐘；falling 主指標 */
  lpm: number
}

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard']

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '初級（小寫字母）',
  medium: '中級（字母與數字）',
  hard: '高級（含標點短句）',
}

export const GAME_MODES: readonly GameMode[] = ['words', 'falling']

export const GAME_MODE_LABELS: Record<GameMode, string> = {
  words: '單字打字',
  falling: '字母掉落',
}

export const FALLING_MAX_MISSED_DROPS = 5
