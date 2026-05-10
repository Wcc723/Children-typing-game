import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

import type { CharStatus } from '@/types/typing'

export interface UseTypingOptions {
  source: Ref<string>
  enabled: Ref<boolean>
  onFirstKey?: () => void
  onHit?: () => void
  onMiss?: () => void
  onComplete?: () => void
}

export function useTyping(opts: UseTypingOptions) {
  const index = ref(0)
  const wrongChars = ref<Set<number>>(new Set())
  let firstKeyFired = false

  const statuses = computed<CharStatus[]>(() => {
    const length = opts.source.value.length
    const result: CharStatus[] = new Array(length)
    for (let i = 0; i < length; i++) {
      if (i < index.value) {
        result[i] = wrongChars.value.has(i) ? 'wrong' : 'correct'
      } else if (i === index.value) {
        result[i] = 'current'
      } else {
        result[i] = 'pending'
      }
    }
    return result
  })

  function resetCharState(): void {
    index.value = 0
    wrongChars.value = new Set()
  }

  watch(opts.source, () => {
    resetCharState()
  })

  function handleKeydown(e: KeyboardEvent): void {
    if (!opts.enabled.value) return
    if (e.isComposing) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key.length !== 1) return

    if (!firstKeyFired) {
      firstKeyFired = true
      opts.onFirstKey?.()
    }

    const target = opts.source.value[index.value]
    if (target === undefined) return

    if (e.key === target) {
      opts.onHit?.()
    } else {
      wrongChars.value.add(index.value)
      opts.onMiss?.()
    }

    index.value += 1

    if (index.value >= opts.source.value.length) {
      opts.onComplete?.()
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeydown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })

  return { index, statuses }
}
