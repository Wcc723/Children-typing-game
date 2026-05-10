<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { useGameSessionStore } from '@/stores/gameSession'
import { useHistoryStore } from '@/stores/history'
import { DIFFICULTIES, GAME_MODES, type Difficulty, type GameMode } from '@/types/typing'

interface DifficultyMeta {
  emoji: string
  title: string
  subtitle: string
}

interface ModeMeta {
  label: string
  shortLabel: string
  emoji: string
  tagline: string
}

const MODE_META: Record<GameMode, ModeMeta> = {
  words: {
    label: 'Words 單字打字',
    shortLabel: 'Words',
    emoji: '📝',
    tagline: '挑一座島，開始 60 秒打字探險！',
  },
  falling: {
    label: 'Falling 字母掉落',
    shortLabel: 'Falling',
    emoji: '🌧️',
    tagline: '看準時機按下對應字母，漏接 5 個就結束！',
  },
}

const DIFFICULTY_META: Record<GameMode, Record<Difficulty, DifficultyMeta>> = {
  words: {
    easy: { emoji: '🌱', title: '初級森林', subtitle: '小寫字母 a–z 散步' },
    medium: { emoji: '☀️', title: '陽光草原', subtitle: '字母配上閃亮數字' },
    hard: { emoji: '🔥', title: '火山島挑戰', subtitle: '完整句子加標點' },
  },
  falling: {
    easy: { emoji: '🌱', title: '小雨森林', subtitle: '小寫字母 a–z 慢慢落' },
    medium: { emoji: '☀️', title: '陽光雷陣雨', subtitle: '大小寫字母會混合落下' },
    hard: { emoji: '🔥', title: '暴風火山', subtitle: '加上標點符號的快速挑戰' },
  },
}

const session = useGameSessionStore()
const history = useHistoryStore()
const router = useRouter()
const { hasAny, totalCount } = storeToRefs(history)

const selectedMode = ref<GameMode>('words')

onMounted(() => {
  history.load()
})

const modeMeta = computed(() => MODE_META[selectedMode.value])
const difficultyMeta = computed(() => DIFFICULTY_META[selectedMode.value])

const bests = computed(() => {
  const mode = selectedMode.value
  return DIFFICULTIES.map((d) => {
    const best = history.getBest(mode, d)
    return {
      difficulty: d,
      meta: difficultyMeta.value[d],
      bestPrimary: mode === 'falling' ? (best?.bestLpm ?? null) : (best?.bestWpm ?? null),
    }
  })
})

const primaryLabel = computed(() => (selectedMode.value === 'falling' ? '最佳 LPM' : '最佳 WPM'))

const modeCount = computed(() => history.totalCountByMode(selectedMode.value))
const hasModeRecord = computed(() => modeCount.value > 0)

function selectMode(m: GameMode): void {
  selectedMode.value = m
}

function selectDifficulty(d: Difficulty): void {
  session.reset()
  session.setMode(selectedMode.value)
  session.setDifficulty(d)
  router.push({ name: selectedMode.value === 'falling' ? 'falling' : 'stage' })
}

function goHistory(): void {
  router.push({ name: 'history' })
}

function formatPrimary(v: number | null): string {
  if (v === null) return '—'
  return v.toFixed(1)
}
</script>

<template>
  <main class="home">
    <div class="home__hero">
      <span class="home__sticker home__sticker--star" aria-hidden="true">⭐</span>
      <span class="home__sticker home__sticker--bolt" aria-hidden="true">⚡</span>
      <span class="home__sticker home__sticker--sparkle" aria-hidden="true">✨</span>

      <h1 class="home__title">
        <span class="home__title-line">兒童</span>
        <span class="home__title-line home__title-line--accent">打字</span>
        <span class="home__title-line">大冒險</span>
      </h1>
      <p class="home__subtitle">{{ modeMeta.tagline }}</p>
    </div>

    <div class="home__modes" role="tablist" aria-label="切換玩法">
      <button
        v-for="m in GAME_MODES"
        :key="m"
        type="button"
        class="home__mode"
        :class="{ 'is-active': selectedMode === m }"
        :aria-pressed="selectedMode === m"
        role="tab"
        @click="selectMode(m)"
      >
        <span class="home__mode-emoji" aria-hidden="true">{{ MODE_META[m].emoji }}</span>
        <span class="home__mode-label">{{ MODE_META[m].shortLabel }}</span>
      </button>
    </div>

    <ul v-if="hasModeRecord" class="home__bests" :aria-label="primaryLabel">
      <li v-for="row in bests" :key="row.difficulty" class="home__best">
        <span class="home__best-emoji" aria-hidden="true">{{ row.meta.emoji }}</span>
        <span class="home__best-meta">
          <span class="home__best-label">{{ primaryLabel }}</span>
          <span class="home__best-value">{{ formatPrimary(row.bestPrimary) }}</span>
        </span>
      </li>
    </ul>

    <ul class="home__deck">
      <li v-for="d in DIFFICULTIES" :key="d" class="home__slot">
        <button
          type="button"
          class="home__card"
          :class="`home__card--${d}`"
          @click="selectDifficulty(d)"
        >
          <span class="home__card-emoji" aria-hidden="true">{{ difficultyMeta[d].emoji }}</span>
          <span class="home__card-body">
            <span class="home__card-tag">{{ d.toUpperCase() }}</span>
            <span class="home__card-title">{{ difficultyMeta[d].title }}</span>
            <span class="home__card-sub">{{ difficultyMeta[d].subtitle }}</span>
          </span>
          <span class="home__card-arrow" aria-hidden="true">→</span>
        </button>
      </li>
    </ul>

    <div class="home__more">
      <button type="button" class="home__more-btn" @click="goHistory">
        <span aria-hidden="true">📚</span>
        <span class="home__more-label">歷史成績</span>
        <span v-if="hasAny" class="home__more-badge">{{ totalCount }} 場</span>
      </button>
    </div>

    <p class="home__footer">
      <span aria-hidden="true">⏱️</span>
      <template v-if="selectedMode === 'words'">第一次按下字母才會開始倒數哦！</template>
      <template v-else>第一次按鍵後字母才會開始掉落！</template>
    </p>
  </main>
</template>

<style scoped>
.home {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem 4rem;
  gap: 2.25rem;
  text-align: center;
}

.home__hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  padding: 0 1rem;
}

.home__sticker {
  position: absolute;
  font-size: 2.4rem;
  line-height: 1;
  filter: drop-shadow(0 4px 0 rgba(45, 42, 74, 0.18));
}

.home__sticker--star {
  top: -1rem;
  left: -2.6rem;
  transform: rotate(-12deg);
  animation: float 4s ease-in-out infinite;
}

.home__sticker--bolt {
  top: -1.6rem;
  right: -2.2rem;
  transform: rotate(15deg);
  animation: float 4s ease-in-out 0.7s infinite;
}

.home__sticker--sparkle {
  bottom: -1.4rem;
  right: 0.5rem;
  font-size: 1.6rem;
  animation: float 4s ease-in-out 1.4s infinite;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotate(var(--rot, 0deg));
  }
  50% {
    transform: translateY(-8px) rotate(var(--rot, 0deg));
  }
}

.home__title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(2.6rem, 8vw, 4.4rem);
  line-height: 1;
  margin: 0;
  letter-spacing: 0.02em;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  color: var(--c-ink);
}

.home__title-line--accent {
  color: var(--c-coral);
  display: inline-block;
  transform: rotate(-3deg);
  text-shadow:
    -2px 2px 0 var(--c-sun),
    -4px 4px 0 var(--c-ink);
}

.home__subtitle {
  margin: 0;
  font-size: 1.05rem;
  color: var(--c-soft);
  font-weight: 700;
}

.home__deck {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 1.1rem;
  width: min(460px, 100%);
}

.home__slot {
  display: contents;
}

.home__card {
  --card-bg: var(--easy-bg);
  --card-accent: var(--easy-accent);
  --card-shadow-color: var(--easy-shadow);
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1.1rem;
  width: 100%;
  min-height: 96px;
  padding: 1.2rem 1.5rem;
  background: var(--card-bg);
  color: var(--c-ink);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-lg);
  box-shadow:
    var(--sh-card-lg),
    0 16px 30px var(--card-shadow-color);
  font-family: var(--font-display);
  text-align: left;
  transition:
    transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 140ms ease;
}

.home__card--easy {
  --card-bg: var(--easy-bg);
  --card-accent: var(--easy-accent);
  --card-shadow-color: var(--easy-shadow);
}

.home__card--medium {
  --card-bg: var(--medium-bg);
  --card-accent: var(--medium-accent);
  --card-shadow-color: var(--medium-shadow);
}

.home__card--hard {
  --card-bg: var(--hard-bg);
  --card-accent: var(--hard-accent);
  --card-shadow-color: var(--hard-shadow);
}

.home__card:hover,
.home__card:focus-visible {
  transform: translate(-2px, -4px) rotate(-1deg);
  box-shadow:
    0 14px 0 var(--c-ink),
    0 22px 40px var(--card-shadow-color);
  outline: none;
}

.home__card:active {
  transform: translate(0, 4px);
  box-shadow:
    0 2px 0 var(--c-ink),
    0 6px 14px var(--card-shadow-color);
}

.home__card-emoji {
  font-size: 3rem;
  line-height: 1;
  filter: drop-shadow(0 4px 0 rgba(45, 42, 74, 0.18));
}

.home__card-body {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.home__card-tag {
  align-self: flex-start;
  padding: 0.18rem 0.7rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: #fff;
  background: var(--card-accent);
  border-radius: var(--r-pill);
  border: 2px solid var(--c-ink);
}

.home__card-title {
  font-size: 1.4rem;
  font-weight: 700;
}

.home__card-sub {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--c-soft);
  font-family: var(--font-body);
}

.home__card-arrow {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--c-ink);
  transition: transform 200ms ease;
}

.home__card:hover .home__card-arrow {
  transform: translateX(6px);
}

.home__modes {
  display: inline-flex;
  gap: 0.4rem;
  padding: 0.35rem;
  background: var(--c-cream-deep);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: 0 5px 0 var(--c-ink);
}

.home__mode {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0.45rem 1.1rem;
  background: transparent;
  color: var(--c-ink);
  border: 2px solid transparent;
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: 0.04em;
  transition:
    background 160ms ease,
    color 160ms ease,
    border-color 160ms ease,
    transform 120ms ease;
}

.home__mode:hover {
  transform: translateY(-1px);
}

.home__mode.is-active {
  background: var(--c-paper);
  border-color: var(--c-ink);
  box-shadow:
    0 3px 0 var(--c-ink),
    inset 0 0 0 2px var(--c-coral);
}

.home__mode-emoji {
  font-size: 1.2rem;
  line-height: 1;
}

.home__bests {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  width: min(460px, 100%);
}

.home__best {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.8rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: 0 5px 0 var(--c-ink);
}

.home__best-emoji {
  font-size: 1.3rem;
  line-height: 1;
}

.home__best-meta {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  min-width: 0;
}

.home__best-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--c-soft);
  white-space: nowrap;
}

.home__best-value {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--c-ink);
  line-height: 1;
}

.home__more {
  width: min(460px, 100%);
}

.home__more-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 56px;
  padding: 0.7rem 1.2rem;
  background: var(--c-grape);
  color: #fff;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  box-shadow: 0 7px 0 var(--c-ink);
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;
}

.home__more-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 0 var(--c-ink);
}

.home__more-btn:active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 var(--c-ink);
}

.home__more-label {
  letter-spacing: 0.05em;
}

.home__more-badge {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  background: rgba(255, 255, 255, 0.95);
  color: var(--c-ink);
  padding: 0.18rem 0.6rem;
  border: 2px solid var(--c-ink);
  border-radius: var(--r-pill);
}

.home__footer {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--c-soft);
  background: var(--c-paper);
  padding: 0.6rem 1.1rem;
  border-radius: var(--r-pill);
  border: 2px dashed var(--c-soft);
}

@media (prefers-reduced-motion: reduce) {
  .home__sticker--star,
  .home__sticker--bolt,
  .home__sticker--sparkle {
    animation: none;
  }
}
</style>
