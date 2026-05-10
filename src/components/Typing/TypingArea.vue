<script setup lang="ts">
import type { CharStatus } from '@/types/typing'

defineProps<{
  source: string
  statuses: CharStatus[]
}>()

function statusClass(status: CharStatus | undefined): string {
  return `is-${status ?? 'pending'}`
}

function isSpace(ch: string): boolean {
  return ch === ' '
}
</script>

<template>
  <div class="typing-area" aria-label="目前題目">
    <span class="typing-area__sticker" aria-hidden="true">✨</span>
    <div class="typing-area__text">
      <span
        v-for="(ch, i) in source"
        :key="i"
        class="typing-area__char"
        :class="[statusClass(statuses[i]), { 'is-space': isSpace(ch) }]"
      >
        <template v-if="isSpace(ch)">·</template>
        <template v-else>{{ ch }}</template>
      </span>
    </div>
  </div>
</template>

<style scoped>
.typing-area {
  position: relative;
  width: min(720px, 100%);
  padding: 2.4rem 2rem 2rem;
  background: var(--c-paper);
  border: 4px solid var(--c-ink);
  border-radius: var(--r-xl);
  box-shadow:
    var(--sh-card-lg),
    0 16px 32px rgba(45, 42, 74, 0.1);
}

.typing-area::before {
  content: '';
  position: absolute;
  top: -10px;
  left: 32px;
  right: 32px;
  height: 8px;
  background: repeating-linear-gradient(
    90deg,
    var(--c-coral) 0 18px,
    var(--c-sun) 18px 36px,
    var(--c-mint-deep) 36px 54px,
    var(--c-grape) 54px 72px,
    var(--c-sky) 72px 90px
  );
  border: 2px solid var(--c-ink);
  border-radius: var(--r-pill);
}

.typing-area__sticker {
  position: absolute;
  top: -22px;
  right: -16px;
  font-size: 2.6rem;
  line-height: 1;
  transform: rotate(20deg);
  filter: drop-shadow(0 4px 0 rgba(45, 42, 74, 0.2));
}

.typing-area__text {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(2rem, 4.6vw, 2.8rem);
  line-height: 1.5;
  letter-spacing: 0.04em;
  text-align: center;
  word-break: break-word;
  color: var(--c-pending);
}

.typing-area__char {
  display: inline-block;
  padding: 0 0.05em;
  border-radius: 8px;
  transition:
    transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1),
    color 120ms ease,
    background 120ms ease;
}

.typing-area__char.is-space {
  color: rgba(45, 42, 74, 0.18);
}

.typing-area__char.is-pending {
  color: var(--c-pending);
}

.typing-area__char.is-correct {
  color: var(--c-correct);
  animation: pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.typing-area__char.is-wrong {
  color: var(--c-wrong);
  background: rgba(255, 84, 112, 0.18);
  animation: shake 280ms ease;
}

.typing-area__char.is-current {
  color: var(--c-ink);
  background: var(--c-current);
  border-radius: 8px;
  transform: translateY(-2px);
  animation: blink 0.9s ease-in-out infinite;
}

@keyframes pop {
  0% {
    transform: scale(0.7) translateY(0);
  }
  60% {
    transform: scale(1.25) translateY(-4px);
  }
  100% {
    transform: scale(1) translateY(0);
  }
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-4px);
  }
  50% {
    transform: translateX(4px);
  }
  75% {
    transform: translateX(-3px);
  }
}

@keyframes blink {
  0%,
  100% {
    background: var(--c-current);
  }
  50% {
    background: #fff0a3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing-area__char.is-current,
  .typing-area__char.is-correct,
  .typing-area__char.is-wrong {
    animation: none;
  }
}
</style>
