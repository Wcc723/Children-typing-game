<script setup lang="ts">
import '@/assets/main.css'
</script>

<template>
  <div class="app-shell">
    <div class="app-shell__bg" aria-hidden="true">
      <span class="bg-shape bg-shape--cloud-1"></span>
      <span class="bg-shape bg-shape--cloud-2"></span>
      <span class="bg-shape bg-shape--star"></span>
      <span class="bg-shape bg-shape--zigzag"></span>
    </div>
    <RouterView />
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  isolation: isolate;
}

.app-shell__bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}

.bg-shape {
  position: absolute;
  display: block;
}

.bg-shape--cloud-1 {
  top: 8%;
  left: 6%;
  width: 120px;
  height: 50px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: var(--r-pill);
  filter: blur(0.5px);
  animation: drift 14s ease-in-out infinite;
}

.bg-shape--cloud-1::before,
.bg-shape--cloud-1::after {
  content: '';
  position: absolute;
  background: inherit;
  border-radius: 50%;
}

.bg-shape--cloud-1::before {
  width: 50px;
  height: 50px;
  top: -20px;
  left: 18px;
}

.bg-shape--cloud-1::after {
  width: 60px;
  height: 60px;
  top: -28px;
  left: 50px;
}

.bg-shape--cloud-2 {
  bottom: 18%;
  right: 8%;
  width: 90px;
  height: 38px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: var(--r-pill);
  animation: drift 18s ease-in-out infinite reverse;
}

.bg-shape--cloud-2::before {
  content: '';
  position: absolute;
  width: 44px;
  height: 44px;
  background: inherit;
  border-radius: 50%;
  top: -22px;
  left: 12px;
}

.bg-shape--star {
  top: 24%;
  right: 12%;
  width: 26px;
  height: 26px;
  background: var(--c-sun);
  clip-path: polygon(
    50% 0%,
    61% 35%,
    98% 35%,
    68% 57%,
    79% 91%,
    50% 70%,
    21% 91%,
    32% 57%,
    2% 35%,
    39% 35%
  );
  animation: twinkle 3s ease-in-out infinite;
}

.bg-shape--zigzag {
  bottom: 8%;
  left: 12%;
  width: 80px;
  height: 8px;
  background: repeating-linear-gradient(45deg, var(--c-coral) 0 8px, transparent 8px 16px);
  border-radius: 4px;
  transform: rotate(-15deg);
  opacity: 0.55;
}

@keyframes drift {
  0%,
  100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(20px);
  }
}

@keyframes twinkle {
  0%,
  100% {
    transform: scale(1) rotate(0);
    opacity: 0.85;
  }
  50% {
    transform: scale(1.2) rotate(20deg);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bg-shape--cloud-1,
  .bg-shape--cloud-2,
  .bg-shape--star {
    animation: none;
  }
}
</style>
