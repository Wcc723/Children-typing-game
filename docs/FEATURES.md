# FEATURES

## 功能總覽

| 功能                       | 狀態      | 備註                                                                      |
| -------------------------- | --------- | ------------------------------------------------------------------------- |
| 專案 scaffolding           | ✅ 已完成 | Vue 3 + Vite + Pinia + Router 基礎結構                                    |
| 路由設定                   | ✅ 已完成 | `home / stage / falling / result / history` 五條 route，採 lazy import    |
| 首頁（玩法 + 難度選單）    | ✅ 已完成 | HomeView：玩法 segmented control + 三顆難度卡 + 個人最佳 + 歷史入口       |
| Words 玩法                 | ✅ 已完成 | StageView：字元高亮、即時回饋、首鍵啟動 60 秒倒數                         |
| Falling 玩法               | ✅ 已完成 | FallingStageView：字母從上落下，hit zone 內按下命中；漏 5 個結束          |
| 計分系統                   | ✅ 已完成 | 命中 / 漏接 / 錯按 / 準確度 / 用時 / WPM / LPM                            |
| 關卡系統                   | 🚧 部分   | 三難度切換已可用；多關卡 / 關卡解鎖待後續                                 |
| 計時器                     | ✅ 已完成 | Words 60 秒倒數；Falling 從首鍵起累計 elapsed                             |
| 字庫                       | ✅ 已完成 | Words：easy / medium / hard 各 500 題；Falling：依難度字符池抽單字符      |
| 紀錄頁（歷史成績）         | ✅ 已完成 | HistoryView：玩法 tab + 個人最佳 / 趨勢 sparkline / 進步幅度 / 最近 10 場 |
| 持久化                     | ✅ 已完成 | history store 寫入 `localStorage`，鍵 `child-typing-game.history.v1`      |
| 角色 / 獎勵                | ⏳ 未開始 | 兒童導向的視覺回饋與激勵機制                                              |
| 音效                       | ⏳ 未開始 | 命中 / 錯誤 / 過關音效                                                    |
| 設定頁（音量、字級、難度） | ⏳ 未開始 | 持久化於 `localStorage`                                                   |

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

### Falling 玩法（音遊風）✅

`FallingStageView`（路由 `/falling`）— 字母從上方掉落，玩家須在中央 hit zone（80–120px 寬，`tolerance = ±50px`）通過時按下對應鍵：

- **結束條件**：累計漏接 5 個字母（`FALLING_MAX_MISSED_DROPS`），自動跳結算頁。
- **計時起點**：首次有效按鍵後字母開始掉落並 `session.start()`，避免使用者尚未準備就被漏接。
- **速度漸進加快**（拋物線）：`speed = baseSpeed[d] + accel[d] * t²`，上限 `MAX_SPEED = 600 px/s`；spawn 間隔 `max(MIN_INTERVAL, baseInterval[d] − decay·t)`，下限 `MIN_INTERVAL = 400ms`。
- **依難度差異化**（已針對兒童玩家放慢，預留更多反應時間）：
  - `baseSpeed`：easy=90 / medium=130 / hard=170 px/s；
  - `accel`：easy=0.4 / medium=0.7 / hard=1.0；
  - `baseInterval`：easy=1700 / medium=1300 / hard=1000 ms；`decay = 4 ms/s`。
- **容器尺寸**：`height: 70vh`（min 460px、max 720px）；hit zone 在容器 80% 處；字母從頂端到 hit zone 約 56vh，給小朋友充裕的觀察時間。
- **字符範圍**：`easy = a–z`；`medium = a–z + A–Z`；`hard = a–z + A–Z + ,.!?'"-`（嚴格區分大小寫）。
- **記分**：`hits` / `missedDrops` / `mistypes`（兩種失誤分開記）；`accuracy = hits / (hits + missedDrops + mistypes)`；`lpm = hits / 分鐘`。
- 涉及模組：
  - `src/composables/useFallingLetters.ts`：RAF 推進、spawn、命中 / 漏接判定；onMounted 由 view 啟動，onUnmounted 自動 cancelAnimationFrame。
  - `src/components/Falling/FallingArea.vue`：div + `transform: translate3d` 渲染字母；hit zone 彩虹條紋；命中 pop / 漏接 shake 動畫；`prefers-reduced-motion` 降級。
  - `src/components/Falling/FallingHud.vue`：5 顆愛心（漏接消耗）+ pills（hits / mistypes / accuracy / elapsed）。
  - `src/data/letterPools.ts`：`pickRandomChar(difficulty, exclude?)`。

### 字庫 ✅

#### Words 玩法

每個難度 **500 題**：

- `easy`：500 個小寫英文兒童詞彙（4–8 字元）。手寫陣列。
- `medium`：500 個「字母 + 數字」組合，由 50 個 base × 10 種數字後綴於模組載入時程式化生成。
- `hard`：500 句含 `,.!?'"-` 標點的短句，由 10 個句型 × 10 個名詞 × 5 個形容詞於模組載入時程式化生成。
- `pickNext(difficulty, exclude?)`：隨機抽題並避免與上一題重複。
- 即使是程式化生成的 medium / hard，runtime 上仍是凍結的 `readonly string[]`；對 UI 而言與靜態檔無差別。

#### Falling 玩法

- 不使用 wordlists；改用 `src/data/letterPools.ts` 的字符池：`easy = LOWER`、`medium = LOWER + UPPER`、`hard = LOWER + UPPER + PUNCT`。
- `pickRandomChar(difficulty, exclude?)` 提供避免連續同字的隨機抽字。

### 關卡系統 🚧

- 三難度可選；同 session 內不切難度。
- 多關卡解鎖、星等、自訂字庫屬後續工作。

### 紀錄頁（歷史成績）✅

`HistoryView`（路由 `/history`）顯示：

- **頂部玩法 tab**（Words / Falling）：個人最佳 / sparkline / 最近 10 場都依 active tab 過濾。
- **每難度個人最佳卡**：依 mode 顯示「最佳 WPM」或「最佳 LPM」、最佳準確度、場次徽章；SVG sparkline（最近 20 場主指標）顯示趨勢；「比上一次 ±X WPM/LPM」進步幅度標籤（▲ 上升 / ▼ 下降 / ＝ 持平 / ✨ 首場）。
- **最近 10 場列表**：難度色塊、時間（MM/DD HH:MM）、主指標、準確度、與該難度上一場的差距。
- **清空紀錄**：按右上垃圾桶圖示彈出確認對話框。

### 持久化（history）✅

`src/stores/history.ts`：

| 項目        | 行為                                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 儲存位置    | `localStorage`，key = `child-typing-game.history.v1`                                                                                        |
| Schema      | `HistoryEntry { id, at, mode, difficulty, hits, misses, missedDrops, mistypes, accuracy, durationMs, wpm, lpm }`                            |
| 向後相容    | 讀取時 `normalizeEntry` 補欄位：缺 `mode` → `'words'`；缺 `missedDrops/mistypes` → 由舊 `misses` 推算；缺 `lpm` → 從 `hits/durationMs` 計算 |
| 上限        | 最近 200 筆（`MAX_ENTRIES`），超過時最舊的會被丟棄                                                                                          |
| 寫入時機    | StageView / FallingStageView 結算時呼叫 `record({ mode, difficulty, stats })`（避免空計分入庫）                                             |
| 讀取時機    | HomeView / HistoryView `onMounted` 呼叫 `load()`，`loaded` flag 避免重複讀                                                                  |
| 異常處理    | localStorage 不存在 / JSON 解析失敗 / 配額滿，皆靜默退回空陣列                                                                              |
| ID          | `crypto.randomUUID()`，環境不支援時 fallback 到 `${Date.now()}-<rand>`                                                                      |
| 查詢 helper | `entriesByMode(mode)` / `entriesBy(mode, d)` / `getBest(mode, d)` / `recent(mode, n)` / `totalCountByMode(mode)`                            |

---

## 規劃中（未實作）

### 角色 / 獎勵 ⏳

- 兒童導向的視覺回饋（角色、貼紙、進度條動畫）與激勵機制。

### 音效 ⏳

- 命中 / 錯誤 / 過關音效；需處理瀏覽器自動播放限制（首次互動後解鎖 AudioContext）。

### 設定頁 ⏳

- 音量、字級、難度預設、Backspace 開關等，以 `localStorage` 額外 key 持久化（與 history 分開）。

### 結算頁 fallback 強化 ⏳

- 目前直接訪問 `/result` 或重整時，因 store 是記憶體狀態而失去資料，顯示「沒有遊戲紀錄」。
- 後續可加 `sessionStorage` 持久化最近一場成績。

---

> 規格細節由 `docs/plans/<feature>.md` 持續展開；功能完成後請：
>
> 1. 更新本檔對應條目至「✅ 已完成」並補上實際行為描述；
> 2. 在 `docs/CHANGELOG.md` 新增條目。
