import { onUnmounted, ref, type Ref } from 'vue'

import { pickRandomChar } from '@/data/letterPools'
import type { Difficulty } from '@/types/typing'

export interface FallingLetter {
  id: number
  char: string
  /** 0 至 1 normalized；view 端依容器寬度計算 px */
  x: number
  /** px from top */
  y: number
  status: 'falling' | 'hit' | 'missed'
  spawnedAt: number
  /** 轉為 hit / missed 的時間戳；用於 fade-out 後移除 */
  resolvedAt: number | null
}

export interface UseFallingOptions {
  difficulty: Ref<Difficulty>
  /** 容器高度（px），用於 sanity check */
  containerHeight: Ref<number>
  /** Hit zone 中心線（px from top） */
  hitZoneY: Ref<number>
  /** 命中容差（中心線 ±tolerance），預設 50 */
  tolerance?: number
  isActive: Ref<boolean>
  onHit: (char: string) => void
  onMistype: () => void
  onMissedDrop: () => void
}

export interface UseFallingReturn {
  letters: Ref<FallingLetter[]>
  start: () => void
  stop: () => void
  handleKey: (key: string) => void
}

const REMOVE_DELAY_MS = 320

const SPEED_PARAMS: Record<Difficulty, { base: number; accel: number }> = {
  easy: { base: 120, accel: 0.6 },
  medium: { base: 160, accel: 1.0 },
  hard: { base: 200, accel: 1.4 },
}

const SPAWN_PARAMS: Record<Difficulty, { base: number; decay: number }> = {
  easy: { base: 1400, decay: 5 },
  medium: { base: 1100, decay: 5 },
  hard: { base: 850, decay: 5 },
}

const MAX_SPEED = 600
const MIN_SPAWN_INTERVAL = 400

export function useFallingLetters(opts: UseFallingOptions): UseFallingReturn {
  const tolerance = opts.tolerance ?? 50
  const letters = ref<FallingLetter[]>([])

  let nextId = 1
  let rafHandle: number | null = null
  let startedAt = 0
  let lastTickTs = 0
  let nextSpawnDueAt = 0
  let lastSpawnedChar: string | undefined

  function speedAt(elapsedSec: number): number {
    const { base, accel } = SPEED_PARAMS[opts.difficulty.value]
    return Math.min(MAX_SPEED, base + accel * elapsedSec * elapsedSec)
  }

  function spawnIntervalAt(elapsedSec: number): number {
    const { base, decay } = SPAWN_PARAMS[opts.difficulty.value]
    return Math.max(MIN_SPAWN_INTERVAL, base - decay * elapsedSec)
  }

  function spawn(now: number): void {
    const char = pickRandomChar(opts.difficulty.value, lastSpawnedChar)
    lastSpawnedChar = char
    letters.value.push({
      id: nextId++,
      char,
      x: 0.08 + Math.random() * 0.84,
      y: 0,
      status: 'falling',
      spawnedAt: now,
      resolvedAt: null,
    })
  }

  function tick(ts: number): void {
    if (!opts.isActive.value) {
      rafHandle = null
      return
    }

    const dtMs = lastTickTs === 0 ? 16 : ts - lastTickTs
    lastTickTs = ts

    const elapsedSec = (ts - startedAt) / 1000
    const speed = speedAt(elapsedSec)
    const dy = (speed * dtMs) / 1000
    const missThresholdY = opts.hitZoneY.value + tolerance

    let newMisses = 0

    for (const l of letters.value) {
      if (l.status !== 'falling') continue
      l.y += dy
      if (l.y > missThresholdY) {
        l.status = 'missed'
        l.resolvedAt = ts
        newMisses++
      }
    }

    while (ts >= nextSpawnDueAt) {
      spawn(ts)
      nextSpawnDueAt += spawnIntervalAt(elapsedSec)
    }

    // 移除已 resolved 且過 REMOVE_DELAY_MS 的字母（讓 fade-out 動畫播完）
    if (letters.value.some((l) => l.resolvedAt !== null && ts - l.resolvedAt > REMOVE_DELAY_MS)) {
      letters.value = letters.value.filter(
        (l) => l.resolvedAt === null || ts - l.resolvedAt <= REMOVE_DELAY_MS,
      )
    }

    if (newMisses > 0) {
      for (let i = 0; i < newMisses; i++) opts.onMissedDrop()
    }

    rafHandle = requestAnimationFrame(tick)
  }

  function start(): void {
    if (rafHandle !== null) return
    letters.value = []
    lastSpawnedChar = undefined
    nextId = 1
    const now = performance.now()
    startedAt = now
    lastTickTs = 0
    nextSpawnDueAt = now + spawnIntervalAt(0)
    rafHandle = requestAnimationFrame(tick)
  }

  function stop(): void {
    if (rafHandle !== null) {
      cancelAnimationFrame(rafHandle)
      rafHandle = null
    }
  }

  function handleKey(key: string): void {
    if (!opts.isActive.value) return
    if (key.length !== 1) return

    const center = opts.hitZoneY.value
    let bestIdx = -1
    let bestDistance = Infinity

    for (let i = 0; i < letters.value.length; i++) {
      const l = letters.value[i]
      if (!l) continue
      if (l.status !== 'falling') continue
      if (l.char !== key) continue
      const dist = Math.abs(l.y - center)
      if (dist > tolerance) continue
      if (dist < bestDistance) {
        bestDistance = dist
        bestIdx = i
      }
    }

    if (bestIdx >= 0) {
      const target = letters.value[bestIdx]
      if (target) {
        target.status = 'hit'
        target.resolvedAt = performance.now()
        opts.onHit(target.char)
      }
    } else {
      opts.onMistype()
    }
  }

  onUnmounted(() => {
    stop()
  })

  return { letters, start, stop, handleKey }
}
