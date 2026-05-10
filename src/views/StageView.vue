<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import Hud from '@/components/Typing/Hud.vue'
import TypingArea from '@/components/Typing/TypingArea.vue'
import { useCountdown } from '@/composables/useCountdown'
import { useTyping } from '@/composables/useTyping'
import { pickNext } from '@/data/wordlists'
import { useGameSessionStore } from '@/stores/gameSession'
import { useHistoryStore } from '@/stores/history'
import type { Difficulty } from '@/types/typing'

const STAGE_DURATION_MS = 60_000

const DIFFICULTY_EMOJI: Record<Difficulty, string> = {
  easy: '🌱',
  medium: '☀️',
  hard: '🔥',
}

const router = useRouter()
const session = useGameSessionStore()
const history = useHistoryStore()
const { hits, misses, startedAt, difficulty } = storeToRefs(session)

const source = ref(pickNext(session.difficulty))
const enabled = ref(true)

const { remainingMs, start: startCountdown, onTimeout } = useCountdown(STAGE_DURATION_MS)

const { statuses } = useTyping({
  source,
  enabled,
  onFirstKey: () => {
    if (startedAt.value === null) {
      session.start()
      startCountdown()
    }
  },
  onHit: () => session.recordHit(),
  onMiss: () => session.recordMistype(),
  onComplete: () => {
    source.value = pickNext(session.difficulty, source.value)
  },
})

onTimeout(() => {
  enabled.value = false
  session.finish()
  if (session.hits + session.misses > 0) {
    history.record({
      mode: 'words',
      difficulty: session.difficulty,
      stats: session.stats,
    })
  }
  router.push({ name: 'result' })
})

onMounted(() => {
  source.value = pickNext(session.difficulty)
})

const difficultyEmoji = computed(() => DIFFICULTY_EMOJI[difficulty.value])

function goHome(): void {
  router.push({ name: 'home' })
}
</script>

<template>
  <main class="stage">
    <header class="stage__header">
      <button type="button" class="stage__back" @click="goHome">
        <span aria-hidden="true">←</span>
        <span>回首頁</span>
      </button>
      <span class="stage__chip" :class="`stage__chip--${difficulty}`">
        <span class="stage__chip-emoji" aria-hidden="true">{{ difficultyEmoji }}</span>
        {{ difficulty.toUpperCase() }}
      </span>
    </header>

    <Hud :remaining-ms="remainingMs" :hits="hits" :misses="misses" />

    <p class="stage__hint" :class="{ 'stage__hint--idle': startedAt === null }">
      <span class="stage__hint-emoji" aria-hidden="true">{{
        startedAt === null ? '⌨️' : '🚀'
      }}</span>
      <span>{{ startedAt === null ? '按下任何字母鍵開始！' : '加油，繼續打！' }}</span>
    </p>

    <TypingArea :source="source" :statuses="statuses" />

    <span class="stage__cheer stage__cheer--one" aria-hidden="true">🎯</span>
    <span class="stage__cheer stage__cheer--two" aria-hidden="true">🌈</span>
  </main>
</template>

<style scoped>
.stage {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem 3rem;
  gap: 1.6rem;
}

.stage__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(720px, 100%);
}

.stage__back {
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

.stage__back:hover {
  transform: translateY(-2px);
  box-shadow: 0 9px 0 var(--c-ink);
}

.stage__back:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--c-ink);
}

.stage__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.1rem;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: 0.15em;
  color: #fff;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: var(--sh-card);
}

.stage__chip--easy {
  background: var(--c-mint-deep);
}

.stage__chip--medium {
  background: var(--c-sun-deep);
}

.stage__chip--hard {
  background: var(--c-fire-deep);
}

.stage__chip-emoji {
  font-size: 1.2rem;
}

.stage__hint {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  padding: 0.65rem 1.3rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1rem;
  color: var(--c-ink);
  box-shadow: var(--sh-card);
}

.stage__hint--idle {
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

.stage__hint-emoji {
  font-size: 1.4rem;
  line-height: 1;
}

.stage__cheer {
  position: absolute;
  font-size: 2.6rem;
  pointer-events: none;
  filter: drop-shadow(0 5px 0 rgba(45, 42, 74, 0.18));
  animation: spin 12s linear infinite;
}

.stage__cheer--one {
  top: 14%;
  left: 5%;
}

.stage__cheer--two {
  bottom: 18%;
  right: 6%;
  animation-duration: 16s;
  animation-direction: reverse;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 540px) {
  .stage__cheer {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage__hint--idle,
  .stage__cheer {
    animation: none;
  }
}
</style>
