<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  remainingMs: number
  hits: number
  misses: number
}>()

const seconds = computed(() => (props.remainingMs / 1000).toFixed(1))
const accuracy = computed(() => {
  const total = props.hits + props.misses
  if (total === 0) return '—'
  return `${Math.round((props.hits / total) * 100)}%`
})
const isUrgent = computed(() => props.remainingMs > 0 && props.remainingMs <= 10_000)
const isOver = computed(() => props.remainingMs <= 0)
</script>

<template>
  <div class="hud">
    <div
      class="hud__timer"
      :class="{ 'hud__timer--urgent': isUrgent, 'hud__timer--over': isOver }"
      aria-label="剩餘時間"
    >
      <span class="hud__timer-icon" aria-hidden="true">⏰</span>
      <span class="hud__timer-value">{{ seconds }}</span>
      <span class="hud__timer-unit">秒</span>
    </div>

    <div class="hud__stats">
      <div class="hud__pill hud__pill--hit">
        <span class="hud__pill-emoji" aria-hidden="true">✅</span>
        <span class="hud__pill-label">命中</span>
        <span class="hud__pill-value">{{ hits }}</span>
      </div>
      <div class="hud__pill hud__pill--miss">
        <span class="hud__pill-emoji" aria-hidden="true">❌</span>
        <span class="hud__pill-label">錯誤</span>
        <span class="hud__pill-value">{{ misses }}</span>
      </div>
      <div class="hud__pill hud__pill--acc">
        <span class="hud__pill-emoji" aria-hidden="true">🎯</span>
        <span class="hud__pill-label">準確</span>
        <span class="hud__pill-value">{{ accuracy }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hud {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: min(720px, 100%);
}

.hud__timer {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.85rem 1.8rem;
  background: var(--c-sky);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: 0 8px 0 var(--c-ink);
  font-family: var(--font-display);
  color: var(--c-ink);
  transition:
    background 200ms ease,
    color 200ms ease,
    transform 120ms ease,
    box-shadow 120ms ease;
}

.hud__timer-icon {
  font-size: 1.6rem;
  line-height: 1;
}

.hud__timer-value {
  font-size: 2.4rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  line-height: 1;
}

.hud__timer-unit {
  font-size: 1.05rem;
  font-weight: 700;
}

.hud__timer--urgent {
  background: var(--c-coral);
  color: #fff;
  animation: urgent-pulse 0.7s ease-in-out infinite;
}

.hud__timer--over {
  background: var(--c-fire-deep);
  color: #fff;
  animation: none;
}

@keyframes urgent-pulse {
  0%,
  100% {
    transform: translateY(0) scale(1);
    box-shadow: 0 8px 0 var(--c-ink);
  }
  50% {
    transform: translateY(-3px) scale(1.04);
    box-shadow: 0 11px 0 var(--c-ink);
  }
}

.hud__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
  width: 100%;
}

.hud__pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  padding: 0.7rem 0.4rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-md);
  box-shadow: var(--sh-card);
  font-family: var(--font-display);
}

.hud__pill--hit {
  background: #d8f7e0;
}

.hud__pill--miss {
  background: #ffd6d6;
}

.hud__pill--acc {
  background: #fff0bf;
}

.hud__pill-emoji {
  font-size: 1.4rem;
  line-height: 1;
}

.hud__pill-label {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--c-soft);
}

.hud__pill-value {
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--c-ink);
  line-height: 1.1;
}

@media (prefers-reduced-motion: reduce) {
  .hud__timer--urgent {
    animation: none;
  }
}
</style>
