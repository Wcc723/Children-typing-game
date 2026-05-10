# FEATURES

## 功能總覽

| 功能                       | 狀態      | 備註                                               |
| -------------------------- | --------- | -------------------------------------------------- |
| 專案 scaffolding           | ✅ 已完成 | Vue 3 + Vite + Pinia + Router 基礎結構             |
| 路由設定                   | ✅ 已完成 | `home / stage / result` 三條 route，採 lazy import |
| 首頁（難度選單）           | ✅ 已完成 | HomeView：三顆難度按鈕 (`easy / medium / hard`)    |
| 打字練習主畫面             | ✅ 已完成 | StageView：字元高亮、即時回饋、首鍵啟動倒數        |
| 計分系統                   | ✅ 已完成 | 命中 / 錯誤 / 準確度 / 用時 / WPM                  |
| 關卡系統                   | 🚧 部分   | 三難度字庫切換已可用；多關卡 / 關卡解鎖待後續      |
| 計時器                     | ✅ 已完成 | 60 秒倒數，首鍵觸發                                |
| 角色 / 獎勵                | ⏳ 未開始 | 兒童導向的視覺回饋與激勵機制                       |
| 音效                       | ⏳ 未開始 | 命中 / 錯誤 / 過關音效                             |
| 設定頁（音量、字級、難度） | ⏳ 未開始 | 持久化於 `localStorage`                            |
| 紀錄頁（歷史成績）         | ⏳ 未開始 | 持久化於 `localStorage`                            |

狀態圖示：✅ 已完成、🚧 部分完成、⏳ 未開始、❌ 已棄用

---

## 已完成項目細節

### 專案 scaffolding ✅

- Vite 8 建構，dev server `npm run dev`，`@/* → src/*` 別名（同步在 `vite.config.ts` 與 `tsconfig.app.json`）。
- `main.ts` 註冊 Pinia 與 Vue Router 後 `mount('#app')`。
- TypeScript 嚴格模式 + `noUncheckedIndexedAccess`，使用 `vue-tsc --build` 型別檢查。
- Prettier 設定（`semi:false`、`singleQuote:true`、`printWidth:100`）。

### 路由設定 ✅

- `src/router/index.ts` 採 `createWebHistory(import.meta.env.BASE_URL)`。
- 三條 route 採 lazy import：
  - `/` → `HomeView`（難度選單）
  - `/stage` → `StageView`（打字主畫面）
  - `/result` → `ResultView`（結算）
- `App.vue` 為 `<RouterView />` shell，引入 `@/assets/main.css`。

### 首頁（難度選單）✅

- 三顆大按鈕（最小 72px 高），分別代表 `easy / medium / hard`。
- 點擊後 `gameSession.reset() + setDifficulty(d)`，再 `router.push({ name: 'stage' })`。

### 打字練習主畫面 ✅

實際行為：

- 進入時依當前難度抽一題，題目以等寬字呈現於畫面中央。
- 全域 `document keydown` 監聽（位於 `useTyping`），過濾 IME 組字與修飾鍵（Ctrl/Meta/Alt）；
  只接受單一字元 key（`e.key.length === 1`）。
- **首次有效按鍵啟動倒數**（`useCountdown.start()` + `gameSession.start()`）。
- 命中：字元變綠並 `recordHit()`；錯誤：字元變紅並 `recordMiss()`，**index 仍前進**（不允許 Backspace）。
- 整題完成自動抽下一題（`pickNext` 避免連續同題）。
- 倒數歸零 → `enabled = false` → `gameSession.finish()` → `router.push({ name: 'result' })`。
- 副作用清理：`useTyping` 與 `useCountdown` 都在 `onUnmounted` 移除 listener / clearInterval。

涉及模組：

- `src/views/StageView.vue`：頁面骨架，組合下列模組。
- `src/components/Typing/TypingArea.vue`：純展示，依 `source` 與 `statuses` 渲染字元 span（**不使用 `v-html`**）。
- `src/components/Typing/Hud.vue`：顯示剩餘秒數、即時 hits / misses / accuracy。
- `src/composables/useTyping.ts`：鍵盤事件處理、字元 index 推進、`statuses` computed。
- `src/composables/useCountdown.ts`：100ms tick + `Date.now()` 計算 elapsed，避免背景化漂移。
- `src/stores/gameSession.ts`：難度、命中、錯誤、起訖時間、`stats` computed。
- `src/data/wordlists/{easy,medium,hard,index}.ts`：字庫與 `pickNext(d, exclude?)`。

### 計分系統 ✅

`useGameSessionStore.stats` 為 computed，依 `hits / misses / startedAt / endedAt` 即時導出：

| 欄位         | 計算                                             |
| ------------ | ------------------------------------------------ |
| `hits`       | 命中數                                           |
| `misses`     | 錯誤數                                           |
| `accuracy`   | `hits / (hits + misses)`，分母為 0 時為 0        |
| `durationMs` | `endedAt - startedAt`，未 finish 為 0            |
| `wpm`        | `(hits / 5) / (durationMs / 60_000)`，0 時長為 0 |

ResultView 顯示全部 5 項；命中 / 錯誤獨立欄、準確度百分比、用時秒數、WPM 取一位小數。

### 計時器 ✅

- 限時 60 秒（`STAGE_DURATION_MS = 60_000`）。
- `useCountdown(totalMs)` 內部以 `setInterval(100)` + `Date.now()` 計算 elapsed；歸零時 `clearInterval` 並呼叫 `onTimeout` 註冊的 callback。
- `onUnmounted` 強制 stop，避免路由切換後殘留。

### 關卡系統 🚧

- 三難度字庫已實作：
  - `easy`：a-z 小寫單字（4-6 字元，35 個）
  - `medium`：字母 + 數字組合（30 個）
  - `hard`：含基本標點（`,.!?'"-`）的短句（20 條）
- `pickNext(difficulty, exclude?)` 提供隨機抽題並避免立即重複。
- 多關卡解鎖、星等、字庫擴充屬後續工作。

---

## 規劃中（未實作）

### 角色 / 獎勵 ⏳

- 兒童導向的視覺回饋（角色、貼紙、進度條動畫）與激勵機制。

### 音效 ⏳

- 命中 / 錯誤 / 過關音效；需處理瀏覽器自動播放限制（首次互動後解鎖 AudioContext）。

### 持久化資料 ⏳

- 設定（音量、字級、難度、Backspace 開關）以 `localStorage` 存取。
- 歷史成績以 `localStorage` 存取，鍵名前綴 `child-typing-game.`。
- 嚴禁存敏感資訊。

### 結算頁 fallback 強化 ⏳

- 目前直接訪問 `/result` 或重整時，因 store 是記憶體狀態而失去資料，顯示「沒有遊戲紀錄」。
- 後續可加 `sessionStorage` 持久化最近一場成績。

---

> 規格細節由 `docs/plans/<feature>.md` 持續展開；功能完成後請：
>
> 1. 更新本檔對應條目至「✅ 已完成」並補上實際行為描述；
> 2. 在 `docs/CHANGELOG.md` 新增條目。
