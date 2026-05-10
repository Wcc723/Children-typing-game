<script setup lang="ts">
import type { FallingLetter } from '@/composables/useFallingLetters'

defineProps<{
  letters: readonly FallingLetter[]
  hitZoneY: number
  hitZoneHeight: number
}>()
</script>

<template>
  <div class="falling-area">
    <div
      class="falling-area__zone"
      :style="{ top: `${hitZoneY - hitZoneHeight / 2}px`, height: `${hitZoneHeight}px` }"
      aria-hidden="true"
    >
      <span class="falling-area__zone-label">命中區</span>
    </div>

    <span
      v-for="l in letters"
      :key="l.id"
      class="falling-letter"
      :class="`is-${l.status}`"
      :style="{
        left: `${l.x * 100}%`,
        '--ty': `${l.y}px`,
      }"
      aria-hidden="true"
    >
      {{ l.char }}
    </span>
  </div>
</template>

<style scoped>
.falling-area {
  position: relative;
  width: min(720px, 100%);
  height: 80vh;
  min-height: 720px;
  max-height: 960px;
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-xl);
  box-shadow:
    var(--sh-card-lg),
    0 16px 32px rgba(45, 42, 74, 0.1);
  overflow: hidden;
}

.falling-area__zone {
  position: absolute;
  left: 0;
  right: 0;
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 126, 179, 0.18) 0 18px,
    rgba(255, 210, 94, 0.18) 18px 36px,
    rgba(174, 240, 210, 0.22) 36px 54px,
    rgba(154, 220, 255, 0.18) 54px 72px,
    rgba(200, 164, 245, 0.18) 72px 90px
  );
  border-top: 3px dashed var(--c-coral);
  border-bottom: 3px dashed var(--c-coral);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 0.75rem;
  pointer-events: none;
}

.falling-area__zone-label {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.78rem;
  letter-spacing: 0.18em;
  color: var(--c-ink);
  background: rgba(255, 255, 255, 0.85);
  border: 2px solid var(--c-ink);
  border-radius: var(--r-pill);
  padding: 0.15rem 0.65rem;
}

.falling-letter {
  position: absolute;
  top: 0;
  /* left 由 inline style 設為容器百分比；margin-left 把字母中心對齊該百分比點 */
  width: 56px;
  height: 56px;
  margin-left: -28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 2rem;
  color: var(--c-ink);
  background: var(--c-paper);
  border: 3px solid var(--c-ink);
  border-radius: 14px;
  box-shadow: 0 5px 0 var(--c-ink);
  will-change: transform;
  font-variant-numeric: tabular-nums;
  user-select: none;
  transform: translate3d(0, var(--ty, 0), 0);
}

.falling-letter.is-falling {
  background: var(--c-cream);
}

.falling-letter.is-hit {
  background: var(--c-mint);
  color: #1a7f4a;
  animation: pop-hit 320ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.falling-letter.is-missed {
  background: var(--c-coral);
  color: #fff;
  animation: pop-miss 320ms ease forwards;
}

@keyframes pop-hit {
  0% {
    transform: translate3d(0, var(--ty, 0), 0) scale(1);
    box-shadow: 0 5px 0 var(--c-ink);
  }
  50% {
    transform: translate3d(0, var(--ty, 0), 0) scale(1.4);
    box-shadow:
      0 5px 0 var(--c-ink),
      0 0 0 14px rgba(76, 199, 141, 0.35);
  }
  100% {
    opacity: 0;
    transform: translate3d(0, var(--ty, 0), 0) scale(1.6);
  }
}

@keyframes pop-miss {
  0% {
    transform: translate3d(0, var(--ty, 0), 0);
  }
  30% {
    transform: translate3d(-6px, var(--ty, 0), 0);
  }
  60% {
    transform: translate3d(6px, var(--ty, 0), 0);
  }
  100% {
    opacity: 0;
    transform: translate3d(0, calc(var(--ty, 0) + 24px), 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .falling-letter.is-hit,
  .falling-letter.is-missed {
    animation: none;
    opacity: 0;
  }
}
</style>
