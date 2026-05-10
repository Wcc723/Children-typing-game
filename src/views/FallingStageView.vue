<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import FallingArea from '@/components/Falling/FallingArea.vue'
import FallingHud from '@/components/Falling/FallingHud.vue'
import { useFallingLetters } from '@/composables/useFallingLetters'
import { useGameSessionStore } from '@/stores/gameSession'
import { useHistoryStore } from '@/stores/history'
import { FALLING_MAX_MISSED_DROPS, type Difficulty } from '@/types/typing'

// hit zone 佔容器底部 30%：top 70% → bottom 100%；中心於 85%
const HIT_ZONE_CENTER_RATIO = 0.85
const HIT_ZONE_HEIGHT_RATIO = 0.3

const DIFFICULTY_EMOJI: Record<Difficulty, string> = {
  easy: '🌱',
  medium: '☀️',
  hard: '🔥',
}

const router = useRouter()
const session = useGameSessionStore()
const history = useHistoryStore()
const { hits, missedDrops, mistypes, startedAt, difficulty } = storeToRefs(session)

const areaEl = useTemplateRef<HTMLElement>('areaEl')
const containerHeight = ref(0)
const hitZoneY = computed(() => containerHeight.value * HIT_ZONE_CENTER_RATIO)
const hitZoneHeight = computed(() => containerHeight.value * HIT_ZONE_HEIGHT_RATIO)

const isActive = ref(true)
const elapsedMs = ref(0)
let elapsedTimerId: ReturnType<typeof setInterval> | null = null

const { letters, start, stop, handleKey } = useFallingLetters({
  difficulty,
  containerHeight,
  hitZoneY,
  hitZoneHeight,
  isActive,
  onHit: () => session.recordHit(),
  onMistype: () => session.recordMistype(),
  onMissedDrop: () => session.recordMissedDrop(),
})

let resizeObserver: ResizeObserver | null = null

function measure(): void {
  if (areaEl.value) {
    containerHeight.value = areaEl.value.offsetHeight
  }
}

function onKeyDown(e: KeyboardEvent): void {
  if (!isActive.value) return
  if (e.isComposing) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key.length !== 1) return

  if (startedAt.value === null) {
    session.start()
    startElapsedTimer()
    start()
  }
  handleKey(e.key)
}

function startElapsedTimer(): void {
  if (elapsedTimerId !== null) return
  elapsedTimerId = setInterval(() => {
    if (startedAt.value !== null) {
      elapsedMs.value = Date.now() - startedAt.value
    }
  }, 100)
}

function stopElapsedTimer(): void {
  if (elapsedTimerId !== null) {
    clearInterval(elapsedTimerId)
    elapsedTimerId = null
  }
}

watch(missedDrops, (next) => {
  if (next >= FALLING_MAX_MISSED_DROPS) {
    finish()
  }
})

function finish(): void {
  if (!isActive.value) return
  isActive.value = false
  stop()
  stopElapsedTimer()
  session.finish()
  if (session.hits + session.missedDrops + session.mistypes > 0) {
    history.record({
      mode: 'falling',
      difficulty: session.difficulty,
      stats: session.stats,
    })
  }
  router.push({ name: 'result' })
}

onMounted(() => {
  measure()
  if (areaEl.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(areaEl.value)
  }
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  isActive.value = false
  stop()
  stopElapsedTimer()
  window.removeEventListener('keydown', onKeyDown)
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

const difficultyEmoji = computed(() => DIFFICULTY_EMOJI[difficulty.value])

function goHome(): void {
  router.push({ name: 'home' })
}
</script>

<template>
  <main class="fstage">
    <header class="fstage__header">
      <button type="button" class="fstage__back" @click="goHome">
        <span aria-hidden="true">←</span>
        <span>回首頁</span>
      </button>
      <span class="fstage__chip" :class="`fstage__chip--${difficulty}`">
        <span class="fstage__chip-emoji" aria-hidden="true">{{ difficultyEmoji }}</span>
        FALLING · {{ difficulty.toUpperCase() }}
      </span>
    </header>

    <FallingHud
      :hits="hits"
      :mistypes="mistypes"
      :missed-drops="missedDrops"
      :elapsed-ms="elapsedMs"
    />

    <p class="fstage__hint" :class="{ 'fstage__hint--idle': startedAt === null }">
      <span class="fstage__hint-emoji" aria-hidden="true">{{
        startedAt === null ? '⌨️' : '⚡'
      }}</span>
      <span>{{ startedAt === null ? '按下任何鍵開始！' : '看準時機按下對應字母！' }}</span>
    </p>

    <div ref="areaEl" class="fstage__area-wrap">
      <FallingArea :letters="letters" :hit-zone-y="hitZoneY" :hit-zone-height="hitZoneHeight" />
    </div>
  </main>
</template>

<style scoped>
.fstage {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem 1.25rem 2rem;
  gap: 1rem;
}

.fstage__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(720px, 100%);
}

.fstage__back {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 48px;
  padding: 0.55rem 1.2rem;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  background: var(--c-paper);
  color: var(--c-ink);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1rem;
  box-shadow: var(--sh-card);
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;
}

.fstage__back:hover {
  transform: translateY(-2px);
  box-shadow: 0 9px 0 var(--c-ink);
}

.fstage__back:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--c-ink);
}

.fstage__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.1rem;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.92rem;
  letter-spacing: 0.12em;
  color: #fff;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: var(--sh-card);
}

.fstage__chip--easy {
  background: var(--c-mint-deep);
}

.fstage__chip--medium {
  background: var(--c-sun-deep);
}

.fstage__chip--hard {
  background: var(--c-fire-deep);
}

.fstage__chip-emoji {
  font-size: 1.1rem;
}

.fstage__hint {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  padding: 0.6rem 1.2rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--c-ink);
  box-shadow: var(--sh-card);
}

.fstage__hint--idle {
  background: var(--c-sun);
  animation: nudge 1.6s ease-in-out infinite;
}

@keyframes nudge {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

.fstage__hint-emoji {
  font-size: 1.3rem;
  line-height: 1;
}

.fstage__area-wrap {
  width: min(720px, 100%);
}

@media (prefers-reduced-motion: reduce) {
  .fstage__hint--idle {
    animation: none;
  }
}
</style>
