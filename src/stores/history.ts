import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { Difficulty, GameMode, SessionStats } from '@/types/typing'

const STORAGE_KEY = 'child-typing-game.history.v1'
const MAX_ENTRIES = 200

export interface HistoryEntry {
  id: string
  at: number
  /** 玩法。舊紀錄無此欄位時讀取階段會補 'words'。 */
  mode: GameMode
  difficulty: Difficulty
  hits: number
  misses: number
  missedDrops: number
  mistypes: number
  accuracy: number
  durationMs: number
  wpm: number
  lpm: number
}

export interface DifficultyBest {
  bestWpm: number
  bestLpm: number
  bestAccuracy: number
  count: number
}

function readStorage(): HistoryEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeEntry).filter((e): e is HistoryEntry => e !== null)
  } catch {
    return []
  }
}

function writeStorage(entries: readonly HistoryEntry[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // 配額滿 / 隱私模式：靜默忽略
  }
}

function isDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard'
}

function isGameMode(value: unknown): value is GameMode {
  return value === 'words' || value === 'falling'
}

/**
 * 容忍舊版紀錄：若缺 mode / missedDrops / mistypes / lpm 等欄位，
 * 用合理預設值補足（保持向後相容，不丟棄歷史資料）。
 */
function normalizeEntry(value: unknown): HistoryEntry | null {
  if (!value || typeof value !== 'object') return null
  const e = value as Record<string, unknown>
  if (typeof e.id !== 'string') return null
  if (typeof e.at !== 'number') return null
  if (!isDifficulty(e.difficulty)) return null
  if (typeof e.hits !== 'number') return null
  if (typeof e.misses !== 'number') return null
  if (typeof e.accuracy !== 'number') return null
  if (typeof e.durationMs !== 'number') return null
  if (typeof e.wpm !== 'number') return null

  const mode: GameMode = isGameMode(e.mode) ? e.mode : 'words'
  const missedDrops = typeof e.missedDrops === 'number' ? e.missedDrops : 0
  const mistypes = typeof e.mistypes === 'number' ? e.mistypes : Math.max(0, e.misses - missedDrops)
  const minutes = e.durationMs / 60_000
  const lpm = typeof e.lpm === 'number' ? e.lpm : minutes > 0 ? e.hits / minutes : 0

  return {
    id: e.id,
    at: e.at,
    mode,
    difficulty: e.difficulty,
    hits: e.hits,
    misses: e.misses,
    missedDrops,
    mistypes,
    accuracy: e.accuracy,
    durationMs: e.durationMs,
    wpm: e.wpm,
    lpm,
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export const useHistoryStore = defineStore('history', () => {
  const entries = ref<HistoryEntry[]>([])
  const loaded = ref(false)

  function load(): void {
    if (loaded.value) return
    entries.value = readStorage().sort((a, b) => b.at - a.at)
    loaded.value = true
  }

  function record(input: {
    mode: GameMode
    difficulty: Difficulty
    stats: SessionStats
  }): HistoryEntry {
    if (!loaded.value) load()
    const entry: HistoryEntry = {
      id: generateId(),
      at: Date.now(),
      mode: input.mode,
      difficulty: input.difficulty,
      hits: input.stats.hits,
      misses: input.stats.misses,
      missedDrops: input.stats.missedDrops,
      mistypes: input.stats.mistypes,
      accuracy: input.stats.accuracy,
      durationMs: input.stats.durationMs,
      wpm: input.stats.wpm,
      lpm: input.stats.lpm,
    }
    const next = [entry, ...entries.value].slice(0, MAX_ENTRIES)
    entries.value = next
    writeStorage(next)
    return entry
  }

  function clear(): void {
    entries.value = []
    writeStorage([])
  }

  function entriesByMode(mode: GameMode): HistoryEntry[] {
    return entries.value.filter((e) => e.mode === mode)
  }

  function entriesBy(mode: GameMode, d: Difficulty): HistoryEntry[] {
    return entries.value.filter((e) => e.mode === mode && e.difficulty === d)
  }

  function getBest(mode: GameMode, d: Difficulty): DifficultyBest | null {
    const subset = entriesBy(mode, d)
    if (subset.length === 0) return null
    let bestWpm = 0
    let bestLpm = 0
    let bestAccuracy = 0
    for (const e of subset) {
      if (e.wpm > bestWpm) bestWpm = e.wpm
      if (e.lpm > bestLpm) bestLpm = e.lpm
      if (e.accuracy > bestAccuracy) bestAccuracy = e.accuracy
    }
    return { bestWpm, bestLpm, bestAccuracy, count: subset.length }
  }

  function recent(mode: GameMode | null, limit = 10): HistoryEntry[] {
    if (!loaded.value) load()
    const source = mode === null ? entries.value : entriesByMode(mode)
    return source.slice(0, limit)
  }

  const totalCount = computed(() => entries.value.length)
  const hasAny = computed(() => entries.value.length > 0)

  function totalCountByMode(mode: GameMode): number {
    return entriesByMode(mode).length
  }

  return {
    entries,
    loaded,
    totalCount,
    hasAny,
    load,
    record,
    clear,
    entriesByMode,
    entriesBy,
    getBest,
    recent,
    totalCountByMode,
  }
})
