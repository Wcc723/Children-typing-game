<script setup lang="ts">
import { computed } from 'vue'

import { FALLING_MAX_MISSED_DROPS } from '@/types/typing'

const props = defineProps<{
  hits: number
  mistypes: number
  missedDrops: number
  elapsedMs: number
}>()

const accuracy = computed(() => {
  const total = props.hits + props.mistypes + props.missedDrops
  if (total === 0) return '—'
  return `${Math.round((props.hits / total) * 100)}%`
})

const elapsedSeconds = computed(() => (props.elapsedMs / 1000).toFixed(1))

const lives = computed(() => {
  const remaining = Math.max(0, FALLING_MAX_MISSED_DROPS - props.missedDrops)
  const list: { i: number; alive: boolean }[] = []
  for (let i = 0; i < FALLING_MAX_MISSED_DROPS; i++) {
    list.push({ i, alive: i < remaining })
  }
  return list
})
</script>

<template>
  <div class="fhud">
    <div class="fhud__lives" aria-label="剩餘漏接次數">
      <span
        v-for="heart in lives"
        :key="heart.i"
        class="fhud__heart"
        :class="{ 'is-dead': !heart.alive }"
        aria-hidden="true"
      >
        {{ heart.alive ? '❤️' : '🩶' }}
      </span>
    </div>

    <div class="fhud__stats">
      <div class="fhud__pill fhud__pill--hit">
        <span class="fhud__pill-emoji" aria-hidden="true">✅</span>
        <span class="fhud__pill-label">命中</span>
        <span class="fhud__pill-value">{{ hits }}</span>
      </div>
      <div class="fhud__pill fhud__pill--mistype">
        <span class="fhud__pill-emoji" aria-hidden="true">⌨️</span>
        <span class="fhud__pill-label">錯按</span>
        <span class="fhud__pill-value">{{ mistypes }}</span>
      </div>
      <div class="fhud__pill fhud__pill--acc">
        <span class="fhud__pill-emoji" aria-hidden="true">🎯</span>
        <span class="fhud__pill-label">準確</span>
        <span class="fhud__pill-value">{{ accuracy }}</span>
      </div>
      <div class="fhud__pill fhud__pill--time">
        <span class="fhud__pill-emoji" aria-hidden="true">⏱️</span>
        <span class="fhud__pill-label">用時</span>
        <span class="fhud__pill-value">{{ elapsedSeconds }}s</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fhud {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
  width: min(720px, 100%);
}

.fhud__lives {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 1.2rem;
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-pill);
  box-shadow: 0 7px 0 var(--c-ink);
}

.fhud__heart {
  font-size: 1.8rem;
  line-height: 1;
  filter: drop-shadow(0 2px 0 rgba(45, 42, 74, 0.18));
  transition:
    transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 200ms ease;
}

.fhud__heart.is-dead {
  opacity: 0.45;
  transform: scale(0.85);
  filter: grayscale(0.8);
}

.fhud__stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
  width: 100%;
}

.fhud__pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  padding: 0.6rem 0.3rem;
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: var(--r-md);
  box-shadow: var(--sh-card);
  font-family: var(--font-display);
}

.fhud__pill--hit {
  background: #d8f7e0;
}

.fhud__pill--mistype {
  background: #fff0bf;
}

.fhud__pill--acc {
  background: var(--c-sky);
}

.fhud__pill--time {
  background: var(--c-cream-deep);
}

.fhud__pill-emoji {
  font-size: 1.2rem;
  line-height: 1;
}

.fhud__pill-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--c-soft);
}

.fhud__pill-value {
  font-size: 1.3rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--c-ink);
  line-height: 1.1;
}
</style>
