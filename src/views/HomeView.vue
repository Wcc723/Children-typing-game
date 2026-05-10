<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useGameSessionStore } from '@/stores/gameSession'
import { DIFFICULTIES, type Difficulty } from '@/types/typing'

interface DifficultyMeta {
  emoji: string
  title: string
  subtitle: string
}

const META: Record<Difficulty, DifficultyMeta> = {
  easy: { emoji: '🌱', title: '初級森林', subtitle: '小寫字母 a–z 散步' },
  medium: { emoji: '☀️', title: '陽光草原', subtitle: '字母配上閃亮數字' },
  hard: { emoji: '🔥', title: '火山島挑戰', subtitle: '完整句子加標點' },
}

const session = useGameSessionStore()
const router = useRouter()

function selectDifficulty(d: Difficulty): void {
  session.reset()
  session.setDifficulty(d)
  router.push({ name: 'stage' })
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
      <p class="home__subtitle">挑一座島，開始 60 秒打字探險！</p>
    </div>

    <ul class="home__deck">
      <li v-for="d in DIFFICULTIES" :key="d" class="home__slot">
        <button
          type="button"
          class="home__card"
          :class="`home__card--${d}`"
          @click="selectDifficulty(d)"
        >
          <span class="home__card-emoji" aria-hidden="true">{{ META[d].emoji }}</span>
          <span class="home__card-body">
            <span class="home__card-tag">{{ d.toUpperCase() }}</span>
            <span class="home__card-title">{{ META[d].title }}</span>
            <span class="home__card-sub">{{ META[d].subtitle }}</span>
          </span>
          <span class="home__card-arrow" aria-hidden="true">→</span>
        </button>
      </li>
    </ul>

    <p class="home__footer">
      <span aria-hidden="true">⏱️</span>
      第一次按下字母才會開始倒數哦！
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
