import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { Difficulty, GameMode, SessionStats } from '@/types/typing'

export const useGameSessionStore = defineStore('game-session', () => {
  const mode = ref<GameMode>('words')
  const difficulty = ref<Difficulty>('easy')
  const hits = ref(0)
  const missedDrops = ref(0)
  const mistypes = ref(0)
  const startedAt = ref<number | null>(null)
  const endedAt = ref<number | null>(null)

  const misses = computed(() => missedDrops.value + mistypes.value)

  const stats = computed<SessionStats>(() => {
    const total = hits.value + misses.value
    const accuracy = total === 0 ? 0 : hits.value / total
    const durationMs =
      startedAt.value !== null && endedAt.value !== null ? endedAt.value - startedAt.value : 0
    const minutes = durationMs / 60_000
    const wpm = minutes > 0 ? hits.value / 5 / minutes : 0
    const lpm = minutes > 0 ? hits.value / minutes : 0
    return {
      hits: hits.value,
      misses: misses.value,
      missedDrops: missedDrops.value,
      mistypes: mistypes.value,
      accuracy,
      durationMs,
      wpm,
      lpm,
    }
  })

  function setMode(m: GameMode): void {
    mode.value = m
  }

  function setDifficulty(d: Difficulty): void {
    difficulty.value = d
  }

  function reset(): void {
    hits.value = 0
    missedDrops.value = 0
    mistypes.value = 0
    startedAt.value = null
    endedAt.value = null
  }

  function start(): void {
    startedAt.value = Date.now()
    endedAt.value = null
  }

  function recordHit(): void {
    hits.value += 1
  }

  function recordMistype(): void {
    mistypes.value += 1
  }

  function recordMissedDrop(): void {
    missedDrops.value += 1
  }

  function finish(): void {
    endedAt.value = Date.now()
  }

  return {
    mode,
    difficulty,
    hits,
    missedDrops,
    mistypes,
    misses,
    startedAt,
    endedAt,
    stats,
    setMode,
    setDifficulty,
    reset,
    start,
    recordHit,
    recordMistype,
    recordMissedDrop,
    finish,
  }
})
