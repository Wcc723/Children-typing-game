import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { Difficulty, SessionStats } from '@/types/typing'

export const useGameSessionStore = defineStore('game-session', () => {
  const difficulty = ref<Difficulty>('easy')
  const hits = ref(0)
  const misses = ref(0)
  const startedAt = ref<number | null>(null)
  const endedAt = ref<number | null>(null)

  const stats = computed<SessionStats>(() => {
    const total = hits.value + misses.value
    const accuracy = total === 0 ? 0 : hits.value / total
    const durationMs =
      startedAt.value !== null && endedAt.value !== null ? endedAt.value - startedAt.value : 0
    const minutes = durationMs / 60_000
    const wpm = minutes > 0 ? hits.value / 5 / minutes : 0
    return {
      hits: hits.value,
      misses: misses.value,
      accuracy,
      durationMs,
      wpm,
    }
  })

  function setDifficulty(d: Difficulty): void {
    difficulty.value = d
  }

  function reset(): void {
    hits.value = 0
    misses.value = 0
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

  function recordMiss(): void {
    misses.value += 1
  }

  function finish(): void {
    endedAt.value = Date.now()
  }

  return {
    difficulty,
    hits,
    misses,
    startedAt,
    endedAt,
    stats,
    setDifficulty,
    reset,
    start,
    recordHit,
    recordMiss,
    finish,
  }
})
