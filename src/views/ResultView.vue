<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { useGameSessionStore } from '@/stores/gameSession'

interface Cheer {
  emoji: string
  title: string
  sub: string
}

const router = useRouter()
const session = useGameSessionStore()
const { endedAt, stats, mode } = storeToRefs(session)

const hasResult = computed(() => endedAt.value !== null)
const isFalling = computed(() => mode.value === 'falling')

const accuracyPercent = computed(() => `${Math.round(stats.value.accuracy * 100)}%`)
const durationSeconds = computed(() => (stats.value.durationMs / 1000).toFixed(1))
const wpmRounded = computed(() => stats.value.wpm.toFixed(1))
const lpmRounded = computed(() => stats.value.lpm.toFixed(1))

const cheer = computed<Cheer>(() => {
  const acc = stats.value.accuracy
  const total = stats.value.hits + stats.value.misses
  if (isFalling.value) {
    if (total === 0) return { emoji: '🌙', title: '掉落結束！', sub: '下次試試看接幾顆吧！' }
    if (acc >= 0.85) return { emoji: '🏆', title: '反應神速！', sub: '你是落字大師！' }
    if (acc >= 0.7) return { emoji: '🌟', title: '抓得真準！', sub: '再來一場挑戰自己！' }
    if (acc >= 0.5) return { emoji: '🎉', title: '節奏不錯哦！', sub: '熟悉位置之後會更穩！' }
    return { emoji: '💪', title: '加油！', sub: '盯著命中區，慢慢就抓得到節奏！' }
  }
  if (total === 0) return { emoji: '🌙', title: '時間到了！', sub: '下次試試看打字吧！' }
  if (acc >= 0.95) return { emoji: '🏆', title: '太厲害啦！', sub: '你是打字小天才！' }
  if (acc >= 0.8) return { emoji: '🌟', title: '做得很棒！', sub: '繼續挑戰下一關吧！' }
  if (acc >= 0.6) return { emoji: '🎉', title: '不錯哦！', sub: '再練幾次就更熟了！' }
  return { emoji: '💪', title: '加油！', sub: '慢慢來，每次都會進步！' }
})

function playAgain(): void {
  const lastMode = session.mode
  const lastDifficulty = session.difficulty
  session.reset()
  session.setMode(lastMode)
  session.setDifficulty(lastDifficulty)
  router.push({ name: lastMode === 'falling' ? 'falling' : 'stage' })
}

function backHome(): void {
  session.reset()
  router.push({ name: 'home' })
}
</script>

<template>
  <main class="result">
    <template v-if="hasResult">
      <div class="result__hero">
        <div class="result__trophy" aria-hidden="true">{{ cheer.emoji }}</div>
        <h1 class="result__title">{{ cheer.title }}</h1>
        <p class="result__subtitle">{{ cheer.sub }}</p>
      </div>

      <ul v-if="!isFalling" class="result__medals">
        <li class="result__medal result__medal--hit">
          <span class="result__medal-emoji" aria-hidden="true">✨</span>
          <span class="result__medal-label">命中</span>
          <span class="result__medal-value">{{ stats.hits }}</span>
        </li>
        <li class="result__medal result__medal--miss">
          <span class="result__medal-emoji" aria-hidden="true">💥</span>
          <span class="result__medal-label">錯誤</span>
          <span class="result__medal-value">{{ stats.misses }}</span>
        </li>
        <li class="result__medal result__medal--acc">
          <span class="result__medal-emoji" aria-hidden="true">🎯</span>
          <span class="result__medal-label">準確</span>
          <span class="result__medal-value">{{ accuracyPercent }}</span>
        </li>
        <li class="result__medal result__medal--time">
          <span class="result__medal-emoji" aria-hidden="true">⏱️</span>
          <span class="result__medal-label">用時</span>
          <span class="result__medal-value">{{ durationSeconds }}s</span>
        </li>
        <li class="result__medal result__medal--wpm">
          <span class="result__medal-emoji" aria-hidden="true">⚡</span>
          <span class="result__medal-label">WPM</span>
          <span class="result__medal-value">{{ wpmRounded }}</span>
        </li>
      </ul>

      <ul v-else class="result__medals">
        <li class="result__medal result__medal--hit">
          <span class="result__medal-emoji" aria-hidden="true">✨</span>
          <span class="result__medal-label">命中</span>
          <span class="result__medal-value">{{ stats.hits }}</span>
        </li>
        <li class="result__medal result__medal--missdrop">
          <span class="result__medal-emoji" aria-hidden="true">💧</span>
          <span class="result__medal-label">漏接</span>
          <span class="result__medal-value">{{ stats.missedDrops }}</span>
        </li>
        <li class="result__medal result__medal--mistype">
          <span class="result__medal-emoji" aria-hidden="true">⌨️</span>
          <span class="result__medal-label">錯按</span>
          <span class="result__medal-value">{{ stats.mistypes }}</span>
        </li>
        <li class="result__medal result__medal--acc">
          <span class="result__medal-emoji" aria-hidden="true">🎯</span>
          <span class="result__medal-label">準確</span>
          <span class="result__medal-value">{{ accuracyPercent }}</span>
        </li>
        <li class="result__medal result__medal--time">
          <span class="result__medal-emoji" aria-hidden="true">⏱️</span>
          <span class="result__medal-label">用時</span>
          <span class="result__medal-value">{{ durationSeconds }}s</span>
        </li>
        <li class="result__medal result__medal--lpm">
          <span class="result__medal-emoji" aria-hidden="true">⚡</span>
          <span class="result__medal-label">LPM</span>
          <span class="result__medal-value">{{ lpmRounded }}</span>
        </li>
      </ul>

      <div class="result__actions">
        <button type="button" class="result__btn result__btn--primary" @click="playAgain">
          <span aria-hidden="true">🔁</span>
          <span>再玩一次</span>
        </button>
        <button type="button" class="result__btn" @click="backHome">
          <span aria-hidden="true">🏠</span>
          <span>回首頁</span>
        </button>
      </div>
    </template>

    <template v-else>
      <div class="result__empty">
        <span class="result__empty-emoji" aria-hidden="true">🤔</span>
        <h1 class="result__title">還沒玩過呢！</h1>
        <p class="result__subtitle">看起來你直接打開了結算頁，先去玩一場吧。</p>
        <button type="button" class="result__btn result__btn--primary" @click="backHome">
          <span aria-hidden="true">🚀</span>
          <span>出發</span>
        </button>
      </div>
    </template>
  </main>
</template>

<style scoped>
.result {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.25rem 3rem;
  gap: 1.6rem;
}

.result__hero,
.result__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}

.result__trophy {
  font-size: 4.5rem;
  line-height: 1;
  filter: drop-shadow(0 6px 0 rgba(45, 42, 74, 0.2));
  animation: trophy-bounce 2.4s ease-in-out infinite;
}

.result__empty-emoji {
  font-size: 4rem;
  filter: drop-shadow(0 6px 0 rgba(45, 42, 74, 0.18));
}

@keyframes trophy-bounce {
  0%,
  100% {
    transform: translateY(0) rotate(-4deg);
  }
  50% {
    transform: translateY(-10px) rotate(4deg);
  }
}

.result__title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(2.2rem, 6vw, 3rem);
  margin: 0;
  color: var(--c-ink);
  text-shadow:
    -2px 2px 0 var(--c-sun),
    -4px 4px 0 var(--c-ink);
}

.result__subtitle {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--c-soft);
  text-align: center;
}

.result__medals {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  width: min(540px, 100%);
}

.result__medal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  padding: 1.2rem 1rem 1rem;
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-lg);
  box-shadow: 0 7px 0 var(--c-ink);
  font-family: var(--font-display);
  color: var(--c-ink);
  transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
  animation: pop-in 480ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
}

.result__medal:nth-child(1) {
  animation-delay: 0.1s;
}
.result__medal:nth-child(2) {
  animation-delay: 0.2s;
}
.result__medal:nth-child(3) {
  animation-delay: 0.3s;
}
.result__medal:nth-child(4) {
  animation-delay: 0.4s;
}
.result__medal:nth-child(5) {
  animation-delay: 0.5s;
}

@keyframes pop-in {
  0% {
    opacity: 0;
    transform: scale(0.6) translateY(20px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.result__medal:hover {
  transform: translateY(-4px) rotate(-2deg);
}

.result__medal--hit {
  background: #d8f7e0;
}
.result__medal--miss {
  background: #ffd6d6;
}
.result__medal--acc {
  background: #fff0bf;
}
.result__medal--time {
  background: var(--c-sky);
}
.result__medal--wpm {
  background: var(--c-grape);
  color: #fff;
  grid-column: 1 / -1;
}
.result__medal--missdrop {
  background: #c0e8ff;
}
.result__medal--mistype {
  background: #ffe1c0;
}
.result__medal--lpm {
  background: var(--c-grape);
  color: #fff;
  grid-column: 1 / -1;
}

.result__medal-emoji {
  font-size: 2.2rem;
  line-height: 1;
}

.result__medal-label {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  opacity: 0.75;
}

.result__medal-value {
  font-size: 2.2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.result__actions {
  display: flex;
  gap: 0.85rem;
  flex-wrap: wrap;
  justify-content: center;
}

.result__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 56px;
  min-width: 160px;
  padding: 0.85rem 1.6rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--c-ink);
  box-shadow: 0 7px 0 var(--c-ink);
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;
}

.result__btn--primary {
  background: var(--c-coral);
  color: #fff;
}

.result__btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 0 var(--c-ink);
}

.result__btn:active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 var(--c-ink);
}

@media (prefers-reduced-motion: reduce) {
  .result__trophy,
  .result__medal {
    animation: none;
  }
}
</style>
