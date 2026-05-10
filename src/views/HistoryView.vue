<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { useHistoryStore, type HistoryEntry } from '@/stores/history'
import { DIFFICULTIES, GAME_MODES, type Difficulty, type GameMode } from '@/types/typing'

interface DifficultyMeta {
  label: string
  emoji: string
  color: string
}

interface ModeMeta {
  label: string
  emoji: string
}

const MODE_META: Record<GameMode, ModeMeta> = {
  words: { label: 'Words 單字', emoji: '📝' },
  falling: { label: 'Falling 掉落', emoji: '🌧️' },
}

const DIFFICULTY_META: Record<GameMode, Record<Difficulty, DifficultyMeta>> = {
  words: {
    easy: { label: '初級森林', emoji: '🌱', color: 'var(--c-mint-deep)' },
    medium: { label: '陽光草原', emoji: '☀️', color: 'var(--c-sun-deep)' },
    hard: { label: '火山島挑戰', emoji: '🔥', color: 'var(--c-fire-deep)' },
  },
  falling: {
    easy: { label: '小雨森林', emoji: '🌱', color: 'var(--c-mint-deep)' },
    medium: { label: '陽光雷陣雨', emoji: '☀️', color: 'var(--c-sun-deep)' },
    hard: { label: '暴風火山', emoji: '🔥', color: 'var(--c-fire-deep)' },
  },
}

const SPARK_W = 220
const SPARK_H = 56

interface SparkPoint {
  x: number
  y: number
  raw: number
}

interface SparkSeries {
  points: SparkPoint[]
  path: string
}

interface SummaryRow {
  difficulty: Difficulty
  meta: DifficultyMeta
  count: number
  bestPrimary: number | null
  bestAccuracy: number | null
  primaryDelta: number | null
  spark: SparkSeries | null
}

const router = useRouter()
const history = useHistoryStore()
const { hasAny, totalCount } = storeToRefs(history)

const activeMode = ref<GameMode>('words')
const showConfirm = ref(false)

onMounted(() => {
  history.load()
})

const isFalling = computed(() => activeMode.value === 'falling')
const primaryLabel = computed(() => (isFalling.value ? 'LPM' : 'WPM'))

function primaryOf(e: HistoryEntry): number {
  return activeMode.value === 'falling' ? e.lpm : e.wpm
}

const modeCount = computed(() => history.totalCountByMode(activeMode.value))
const hasModeRecord = computed(() => modeCount.value > 0)

const recent = computed<HistoryEntry[]>(() => history.recent(activeMode.value, 10))

function buildSpark(values: readonly number[]): SparkSeries | null {
  if (values.length < 2) return null
  let min = values[0] ?? 0
  let max = values[0] ?? 0
  for (const v of values) {
    if (v < min) min = v
    if (v > max) max = v
  }
  const span = max - min || 1
  const points: SparkPoint[] = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (SPARK_W - 8) + 4
    const y = SPARK_H - 6 - ((v - min) / span) * (SPARK_H - 12)
    return { x, y, raw: v }
  })
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')
  return { points, path }
}

const summary = computed<SummaryRow[]>(() => {
  const mode = activeMode.value
  return DIFFICULTIES.map((d) => {
    const all = history.entriesBy(mode, d)
    const best = history.getBest(mode, d)
    const lastTwo = all.slice(0, 2)
    const primaryDelta =
      lastTwo.length === 2 && lastTwo[0] && lastTwo[1]
        ? primaryOf(lastTwo[0]) - primaryOf(lastTwo[1])
        : null
    const series = all
      .slice(0, 20)
      .reverse()
      .map((e) => primaryOf(e))
    const bestPrimary = best ? (mode === 'falling' ? best.bestLpm : best.bestWpm) : null
    return {
      difficulty: d,
      meta: DIFFICULTY_META[mode][d],
      count: all.length,
      bestPrimary,
      bestAccuracy: best?.bestAccuracy ?? null,
      primaryDelta,
      spark: buildSpark(series),
    }
  })
})

function formatDate(ts: number): string {
  const d = new Date(ts)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${mm}/${dd} ${hh}:${mi}`
}

function formatPrimary(v: number | null): string {
  if (v === null) return '—'
  return v.toFixed(1)
}

function formatAccuracy(v: number | null): string {
  if (v === null) return '—'
  return `${Math.round(v * 100)}%`
}

function entryDelta(entry: HistoryEntry, index: number): number | null {
  const previous = recent.value.slice(index + 1).find((e) => e.difficulty === entry.difficulty)
  if (!previous) return null
  return primaryOf(entry) - primaryOf(previous)
}

function formatDelta(delta: number | null): string {
  if (delta === null) return '首場！'
  if (Math.abs(delta) < 0.05) return '＝ 持平'
  const sign = delta > 0 ? '+' : '−'
  return `${sign}${Math.abs(delta).toFixed(1)} ${primaryLabel.value}`
}

function deltaClass(delta: number | null): string {
  if (delta === null) return 'is-first'
  if (Math.abs(delta) < 0.05) return 'is-flat'
  return delta > 0 ? 'is-up' : 'is-down'
}

function deltaIcon(delta: number | null): string {
  if (delta === null) return '✨'
  if (Math.abs(delta) < 0.05) return '＝'
  return delta > 0 ? '▲' : '▼'
}

function backHome(): void {
  router.push({ name: 'home' })
}

function selectMode(m: GameMode): void {
  activeMode.value = m
}

function confirmClear(): void {
  showConfirm.value = true
}

function doClear(): void {
  history.clear()
  showConfirm.value = false
}

function cancelClear(): void {
  showConfirm.value = false
}

function lastPoint(spark: SparkSeries | null): SparkPoint | null {
  if (!spark || spark.points.length === 0) return null
  return spark.points[spark.points.length - 1] ?? null
}
</script>

<template>
  <main class="hist">
    <header class="hist__header">
      <button type="button" class="hist__back" @click="backHome">
        <span aria-hidden="true">←</span>
        <span>回首頁</span>
      </button>
      <h1 class="hist__title">
        <span aria-hidden="true">📚</span>
        歷史成績
      </h1>
      <button
        v-if="hasAny"
        type="button"
        class="hist__clear"
        aria-label="清空歷史紀錄"
        @click="confirmClear"
      >
        🗑️
      </button>
      <span v-else aria-hidden="true" class="hist__clear-spacer"></span>
    </header>

    <div v-if="hasAny" class="hist__modes" role="tablist" aria-label="切換玩法">
      <button
        v-for="m in GAME_MODES"
        :key="m"
        type="button"
        class="hist__mode"
        :class="{ 'is-active': activeMode === m }"
        :aria-pressed="activeMode === m"
        role="tab"
        @click="selectMode(m)"
      >
        <span class="hist__mode-emoji" aria-hidden="true">{{ MODE_META[m].emoji }}</span>
        <span>{{ MODE_META[m].label }}</span>
      </button>
    </div>

    <template v-if="hasAny">
      <p class="hist__count">
        共 {{ totalCount }} 場
        <span v-if="modeCount !== totalCount">·當前玩法 {{ modeCount }} 場</span>
      </p>

      <template v-if="hasModeRecord">
        <section class="hist__bests">
          <article
            v-for="row in summary"
            :key="row.difficulty"
            class="hist__best"
            :style="{ '--accent': row.meta.color }"
          >
            <header class="hist__best-head">
              <span class="hist__best-emoji" aria-hidden="true">{{ row.meta.emoji }}</span>
              <span class="hist__best-name">{{ row.meta.label }}</span>
              <span class="hist__best-count">{{ row.count }} 場</span>
            </header>

            <template v-if="row.bestPrimary !== null">
              <div class="hist__best-numbers">
                <div class="hist__metric">
                  <span class="hist__metric-label">最佳 {{ primaryLabel }}</span>
                  <span class="hist__metric-value">{{ formatPrimary(row.bestPrimary) }}</span>
                </div>
                <div class="hist__metric">
                  <span class="hist__metric-label">最佳準確</span>
                  <span class="hist__metric-value">{{ formatAccuracy(row.bestAccuracy) }}</span>
                </div>
              </div>

              <p
                v-if="row.count >= 2 && row.primaryDelta !== null"
                class="hist__delta"
                :class="deltaClass(row.primaryDelta)"
              >
                <span aria-hidden="true" class="hist__delta-icon">{{
                  deltaIcon(row.primaryDelta)
                }}</span>
                比上一次 {{ formatDelta(row.primaryDelta) }}
              </p>
              <p v-else class="hist__delta is-first">
                <span aria-hidden="true" class="hist__delta-icon">✨</span>
                首場紀錄
              </p>

              <svg
                v-if="row.spark"
                class="spark"
                :viewBox="`0 0 ${SPARK_W} ${SPARK_H}`"
                aria-hidden="true"
                role="img"
              >
                <path
                  :d="row.spark.path"
                  fill="none"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="spark__line"
                />
                <circle
                  v-if="lastPoint(row.spark)"
                  :cx="lastPoint(row.spark)!.x"
                  :cy="lastPoint(row.spark)!.y"
                  r="4"
                  class="spark__dot"
                />
              </svg>
              <p v-else class="hist__spark-empty">至少兩場才會有趨勢圖</p>
            </template>
            <p v-else class="hist__empty-line">還沒玩過這個難度。</p>
          </article>
        </section>

        <section class="hist__list-wrap">
          <h2 class="hist__list-title">最近 10 場（{{ MODE_META[activeMode].label }}）</h2>
          <ol class="hist__list">
            <li
              v-for="(entry, i) in recent"
              :key="entry.id"
              class="hist__row"
              :class="`hist__row--${entry.difficulty}`"
            >
              <span class="hist__row-emoji" aria-hidden="true">{{
                DIFFICULTY_META[activeMode][entry.difficulty].emoji
              }}</span>
              <div class="hist__row-main">
                <span class="hist__row-difficulty">{{ entry.difficulty.toUpperCase() }}</span>
                <span class="hist__row-time">{{ formatDate(entry.at) }}</span>
              </div>
              <div class="hist__row-stats">
                <span class="hist__row-stat">
                  <span class="hist__row-stat-label">{{ primaryLabel }}</span>
                  <span class="hist__row-stat-value">{{ formatPrimary(primaryOf(entry)) }}</span>
                </span>
                <span class="hist__row-stat">
                  <span class="hist__row-stat-label">準</span>
                  <span class="hist__row-stat-value">{{ formatAccuracy(entry.accuracy) }}</span>
                </span>
              </div>
              <span class="hist__row-delta" :class="deltaClass(entryDelta(entry, i))">
                {{ formatDelta(entryDelta(entry, i)) }}
              </span>
            </li>
          </ol>
        </section>
      </template>

      <template v-else>
        <div class="hist__empty">
          <span class="hist__empty-emoji" aria-hidden="true">{{
            MODE_META[activeMode].emoji
          }}</span>
          <h2 class="hist__empty-title">這個玩法還沒紀錄</h2>
          <p class="hist__empty-sub">先去玩一場 {{ MODE_META[activeMode].label }} 吧！</p>
          <button type="button" class="hist__cta" @click="backHome">
            <span aria-hidden="true">🚀</span>
            <span>回首頁</span>
          </button>
        </div>
      </template>
    </template>

    <template v-else>
      <div class="hist__empty">
        <span class="hist__empty-emoji" aria-hidden="true">🌱</span>
        <h2 class="hist__empty-title">還沒有任何紀錄</h2>
        <p class="hist__empty-sub">完成一場挑戰後就會出現在這裡哦！</p>
        <button type="button" class="hist__cta" @click="backHome">
          <span aria-hidden="true">🚀</span>
          <span>來玩第一場</span>
        </button>
      </div>
    </template>

    <div v-if="showConfirm" class="hist__modal" role="dialog" aria-modal="true">
      <div class="hist__modal-card">
        <span class="hist__modal-emoji" aria-hidden="true">⚠️</span>
        <h3 class="hist__modal-title">確定要清空紀錄嗎？</h3>
        <p class="hist__modal-sub">這個動作無法回復。</p>
        <div class="hist__modal-actions">
          <button type="button" class="hist__btn hist__btn--danger" @click="doClear">清空</button>
          <button type="button" class="hist__btn" @click="cancelClear">取消</button>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.hist {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1.25rem 3rem;
  gap: 1.5rem;
}

.hist__header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  width: min(720px, 100%);
}

.hist__back,
.hist__clear {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  min-width: 44px;
  padding: 0.5rem 1rem;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  background: var(--c-paper);
  color: var(--c-ink);
  font-family: var(--font-display);
  font-weight: 700;
  box-shadow: 0 5px 0 var(--c-ink);
  font-size: 1rem;
  transition:
    transform 120ms ease,
    box-shadow 120ms ease;
}

.hist__clear {
  padding: 0.5rem 0.85rem;
  font-size: 1.2rem;
}

.hist__clear-spacer {
  display: inline-block;
  width: 44px;
  height: 44px;
}

.hist__back:hover,
.hist__clear:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 0 var(--c-ink);
}

.hist__back:active,
.hist__clear:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--c-ink);
}

.hist__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--c-ink);
  text-align: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}

.hist__count {
  margin: 0;
  font-weight: 700;
  color: var(--c-soft);
  background: var(--c-paper);
  border: 2px dashed var(--c-soft);
  border-radius: var(--r-pill);
  padding: 0.4rem 1rem;
  font-size: 0.92rem;
}

.hist__modes {
  display: inline-flex;
  gap: 0.4rem;
  padding: 0.35rem;
  background: var(--c-cream-deep);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: 0 5px 0 var(--c-ink);
}

.hist__mode {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0.45rem 1rem;
  background: transparent;
  color: var(--c-ink);
  border: 2px solid transparent;
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.92rem;
  letter-spacing: 0.04em;
  transition:
    background 160ms ease,
    color 160ms ease,
    border-color 160ms ease;
}

.hist__mode.is-active {
  background: var(--c-paper);
  border-color: var(--c-ink);
  box-shadow:
    0 3px 0 var(--c-ink),
    inset 0 0 0 2px var(--c-coral);
}

.hist__mode-emoji {
  font-size: 1.1rem;
  line-height: 1;
}

.hist__bests {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  width: min(720px, 100%);
}

@media (min-width: 720px) {
  .hist__bests {
    grid-template-columns: repeat(3, 1fr);
  }
}

.hist__best {
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-lg);
  box-shadow: 0 7px 0 var(--c-ink);
  padding: 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.hist__best-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.hist__best-emoji {
  font-size: 1.6rem;
  line-height: 1;
}

.hist__best-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--c-ink);
  flex: 1;
}

.hist__best-count {
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
  background: var(--accent);
  padding: 0.2rem 0.6rem;
  border: 2px solid var(--c-ink);
  border-radius: var(--r-pill);
  letter-spacing: 0.05em;
}

.hist__best-numbers {
  display: flex;
  gap: 0.6rem;
}

.hist__metric {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.55rem 0.7rem;
  background: var(--c-cream);
  border: 2px solid var(--c-ink);
  border-radius: var(--r-md);
}

.hist__metric-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--c-soft);
}

.hist__metric-value {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--c-ink);
}

.hist__delta {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  align-self: flex-start;
  padding: 0.3rem 0.8rem;
  border-radius: var(--r-pill);
  border: 2px solid var(--c-ink);
  background: var(--c-paper);
}

.hist__delta-icon {
  font-size: 0.95rem;
}

.hist__delta.is-up {
  background: #d8f7e0;
  color: #1a7f4a;
}

.hist__delta.is-down {
  background: #ffd6d6;
  color: #b13838;
}

.hist__delta.is-flat {
  background: var(--c-cream-deep);
  color: var(--c-soft);
}

.hist__delta.is-first {
  background: var(--c-sky);
  color: var(--c-ink);
}

.hist__spark-empty {
  margin: 0;
  font-size: 0.85rem;
  color: var(--c-soft);
  font-weight: 700;
  text-align: center;
}

.hist__empty-line {
  margin: 0;
  font-size: 0.9rem;
  color: var(--c-soft);
  font-weight: 700;
  font-family: var(--font-body);
}

.spark {
  width: 100%;
  height: 56px;
  background: var(--c-cream);
  border: 2px solid var(--c-ink);
  border-radius: var(--r-md);
  padding: 4px;
  display: block;
}

.spark__line {
  stroke: var(--accent, var(--c-coral));
}

.spark__dot {
  fill: var(--accent, var(--c-coral));
  stroke: var(--c-ink);
  stroke-width: 2;
}

.hist__list-wrap {
  width: min(720px, 100%);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.hist__list-title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--c-ink);
}

.hist__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.hist__row {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.85rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-md);
  box-shadow: 0 5px 0 var(--c-ink);
  font-family: var(--font-display);
}

.hist__row--easy {
  background: #e8faec;
}

.hist__row--medium {
  background: #fff7d6;
}

.hist__row--hard {
  background: #ffe1d6;
}

.hist__row-emoji {
  font-size: 1.4rem;
  line-height: 1;
}

.hist__row-main {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  min-width: 0;
}

.hist__row-difficulty {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--c-soft);
}

.hist__row-time {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--c-ink);
  font-variant-numeric: tabular-nums;
}

.hist__row-stats {
  display: flex;
  gap: 0.5rem;
}

.hist__row-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.05rem;
  padding: 0.25rem 0.5rem;
  background: var(--c-paper);
  border: 2px solid var(--c-ink);
  border-radius: var(--r-sm);
}

.hist__row-stat-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--c-soft);
}

.hist__row-stat-value {
  font-size: 0.95rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--c-ink);
  line-height: 1;
}

.hist__row-delta {
  font-size: 0.78rem;
  font-weight: 700;
  font-family: var(--font-display);
  padding: 0.2rem 0.55rem;
  border: 2px solid var(--c-ink);
  border-radius: var(--r-pill);
  background: var(--c-paper);
  white-space: nowrap;
}

.hist__row-delta.is-up {
  background: #d8f7e0;
  color: #1a7f4a;
}

.hist__row-delta.is-down {
  background: #ffd6d6;
  color: #b13838;
}

.hist__row-delta.is-flat {
  background: var(--c-cream-deep);
  color: var(--c-soft);
}

.hist__row-delta.is-first {
  background: var(--c-sky);
  color: var(--c-ink);
}

.hist__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1rem;
}

.hist__empty-emoji {
  font-size: 4rem;
  filter: drop-shadow(0 6px 0 rgba(45, 42, 74, 0.18));
}

.hist__empty-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.8rem;
  color: var(--c-ink);
  text-shadow:
    -2px 2px 0 var(--c-sun),
    -4px 4px 0 var(--c-ink);
}

.hist__empty-sub {
  margin: 0;
  color: var(--c-soft);
  font-weight: 700;
  text-align: center;
}

.hist__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 56px;
  padding: 0.85rem 1.6rem;
  background: var(--c-coral);
  color: #fff;
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.1rem;
  box-shadow: 0 7px 0 var(--c-ink);
}

.hist__cta:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 0 var(--c-ink);
}

.hist__cta:active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 var(--c-ink);
}

.hist__modal {
  position: fixed;
  inset: 0;
  background: rgba(45, 42, 74, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  padding: 1.5rem;
}

.hist__modal-card {
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-lg);
  box-shadow: 0 10px 0 var(--c-ink);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  width: min(360px, 100%);
}

.hist__modal-emoji {
  font-size: 2.6rem;
}

.hist__modal-title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.3rem;
  color: var(--c-ink);
}

.hist__modal-sub {
  margin: 0;
  color: var(--c-soft);
  font-weight: 700;
  font-size: 0.9rem;
}

.hist__modal-actions {
  display: flex;
  gap: 0.6rem;
  margin-top: 0.6rem;
}

.hist__btn {
  min-height: 44px;
  min-width: 100px;
  padding: 0.55rem 1.2rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-pill);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--c-ink);
  box-shadow: 0 5px 0 var(--c-ink);
}

.hist__btn--danger {
  background: var(--c-coral);
  color: #fff;
}

.hist__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 0 var(--c-ink);
}

.hist__btn:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--c-ink);
}
</style>
