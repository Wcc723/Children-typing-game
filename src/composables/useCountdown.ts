import { onUnmounted, ref } from 'vue'

const TICK_MS = 100

export function useCountdown(totalMs: number) {
  const remainingMs = ref(totalMs)
  const isRunning = ref(false)

  let startTs = 0
  let timerId: ReturnType<typeof setInterval> | null = null
  let timeoutCallback: (() => void) | null = null

  function clearTimer(): void {
    if (timerId !== null) {
      clearInterval(timerId)
      timerId = null
    }
  }

  function tick(): void {
    const elapsed = Date.now() - startTs
    const remaining = Math.max(0, totalMs - elapsed)
    remainingMs.value = remaining
    if (remaining === 0) {
      isRunning.value = false
      clearTimer()
      timeoutCallback?.()
    }
  }

  function start(): void {
    if (isRunning.value) return
    startTs = Date.now()
    remainingMs.value = totalMs
    isRunning.value = true
    timerId = setInterval(tick, TICK_MS)
  }

  function stop(): void {
    isRunning.value = false
    clearTimer()
  }

  function onTimeout(cb: () => void): void {
    timeoutCallback = cb
  }

  onUnmounted(() => {
    clearTimer()
  })

  return { remainingMs, isRunning, start, stop, onTimeout }
}
