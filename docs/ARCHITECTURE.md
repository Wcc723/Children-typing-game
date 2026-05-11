# ARCHITECTURE

## 目錄結構

```
child-typing-game/
├── index.html                  # Vite 入口 HTML，掛載 #app 並引入 src/main.ts
├── env.d.ts                    # 全域型別宣告（Vite client types）
├── package.json                # pnpm scripts、依賴
├── tsconfig.json               # 根 tsconfig（references 到 app / node）
├── tsconfig.app.json           # 應用碼：DOM lib、含 src/、noUncheckedIndexedAccess、@/* 別名
├── tsconfig.node.json          # Node 端工具（vite.config.ts 等）
├── vite.config.ts              # Vite 設定；function form：build 時 base = '/Children-typing-game/'
├── .prettierrc.json            # semi:false、singleQuote:true、printWidth:100
├── public/                     # 不經 Vite 處理、直接複製的靜態資源
└── src/
    ├── main.ts                 # 建立 app、掛 Pinia、掛 router、mount('#app')
    ├── App.vue                 # RouterView shell + 背景裝飾層
    ├── assets/
    │   └── main.css            # CSS variables（design tokens）、字體匯入、全域 reset
    ├── router/
    │   └── index.ts            # 5 條 route（全部 lazy import）
    ├── types/
    │   └── typing.ts           # Difficulty、GameMode、SessionStats、CharStatus 等共用型別與常數
    ├── data/
    │   ├── letterPools.ts      # Falling 玩法字符池（LETTER_POOLS）+ pickRandomChar
    │   └── wordlists/
    │       ├── easy.ts         # easyWords（500 題，小寫字母單字）
    │       ├── medium.ts       # mediumWords（500 題，字母與數字）
    │       ├── hard.ts         # hardLines（500 題，含標點短句）
    │       └── index.ts        # pickNext(difficulty, exclude?)：隨機取下一題
    ├── stores/
    │   ├── counter.ts          # scaffold 殘留，未被任何元件引用（可移除）
    │   ├── gameSession.ts      # 當局狀態：mode / difficulty / hits / missedDrops / mistypes / stats
    │   └── history.ts          # localStorage 持久化 + 查詢 helper（getBest / recent / entriesBy）
    ├── composables/
    │   ├── useCountdown.ts     # Words 玩法用 60s 倒數（setInterval，onUnmounted 清理）
    │   ├── useTyping.ts        # Words 鍵盤監聽、字元 index 推進、CharStatus 計算
    │   └── useFallingLetters.ts# Falling RAF spawn / 推進 / 命中判定 / 漏接（onUnmounted 清理）
    ├── components/
    │   ├── Typing/
    │   │   ├── TypingArea.vue  # 單字顯示 + 逐字著色
    │   │   └── Hud.vue         # Words 玩法倒數 / 分數 HUD
    │   └── Falling/
    │       ├── FallingArea.vue # 字母掉落畫布 + hit zone 視覺
    │       └── FallingHud.vue  # Falling 玩法計時 / 生命（漏接數）HUD
    └── views/
        ├── HomeView.vue        # 玩法 segmented control + 難度卡 + 個人最佳 + 歷史入口
        ├── StageView.vue       # Words 主畫面（useTyping + useCountdown）
        ├── FallingStageView.vue# Falling 主畫面（useFallingLetters）
        ├── ResultView.vue      # 依 mode 分支顯示結算數據
        └── HistoryView.vue     # 玩法 tab + 個人最佳 + SVG sparkline + 最近 10 場 + 清空對話框
```

## 啟動流程

開發模式（`pnpm dev`）：

```
index.html
  └── <script type="module" src="/src/main.ts">
        └── createApp(App)
              ├── app.use(createPinia())   # 註冊狀態管理
              ├── app.use(router)          # 註冊路由
              └── app.mount('#app')        # 掛載到 index.html 的 <div id="app">
                    └── App.vue <RouterView />
                          ├── / → HomeView（選玩法 + 難度）
                          │     ├── 選 Words → setMode('words') → push('stage')
                          │     └── 選 Falling → setMode('falling') → push('falling')
                          ├── /stage → StageView（Words 玩法）
                          ├── /falling → FallingStageView（Falling 玩法）
                          ├── /result → ResultView（結算）
                          └── /history → HistoryView（歷史成績）
```

Production build（`pnpm build`）：

```
run-p type-check build-only
  ├── vue-tsc --build        # 型別檢查（含 .vue 檔）
  └── vite build             # 產出至 dist/，base = '/Children-typing-game/'
```

## 模組職責

| 模組         | 路徑                                   | 職責                                                                                                            |
| ------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 入口         | `src/main.ts`                          | 建立 Vue app、掛載 plugin、mount DOM                                                                            |
| 根元件       | `src/App.vue`                          | RouterView shell、背景裝飾（不含業務邏輯）                                                                      |
| 路由         | `src/router/index.ts`                  | 5 條 route 定義，全部 lazy import                                                                               |
| 共用型別     | `src/types/typing.ts`                  | Difficulty / GameMode / SessionStats / CharStatus / 常數                                                        |
| 字庫         | `src/data/wordlists/`                  | Words 玩法三難度各 500 題；`index.ts` 提供 `pickNext`                                                           |
| 字符池       | `src/data/letterPools.ts`              | Falling 玩法按難度分層的字符池；`pickRandomChar`                                                                |
| 當局狀態     | `src/stores/gameSession.ts`            | 進行中的 mode / difficulty / hits / missedDrops / mistypes / stats；`start` / `finish` / `reset`                |
| 歷史成績     | `src/stores/history.ts`                | localStorage 讀寫（key `child-typing-game.history.v1`，上限 200 筆）；`record` / `getBest` / `recent` / `clear` |
| Words 倒數   | `src/composables/useCountdown.ts`      | 60s setInterval 倒數，`onTimeout` callback，onUnmounted 清理                                                    |
| Words 鍵盤   | `src/composables/useTyping.ts`         | keydown 監聽、字元 index 推進、CharStatus computed、首鍵回調                                                    |
| Falling 核心 | `src/composables/useFallingLetters.ts` | RAF loop：spawn / 推進 / 命中判定 / 漏接計數，onUnmounted 停止 RAF                                              |
| Words UI     | `src/components/Typing/`               | TypingArea（單字著色）、Hud（倒數 / 命中數）                                                                    |
| Falling UI   | `src/components/Falling/`              | FallingArea（掉落畫布）、FallingHud（計時 / 生命）                                                              |
| 首頁         | `src/views/HomeView.vue`               | 玩法切換、難度選擇、個人最佳顯示、進入歷史                                                                      |
| Words 關卡   | `src/views/StageView.vue`              | 組合 useTyping + useCountdown，完成後呼叫 history.record 並跳 /result                                           |
| Falling 關卡 | `src/views/FallingStageView.vue`       | 組合 useFallingLetters，missedDrops ≥ 5 結束，呼叫 history.record 並跳 /result                                  |
| 結算         | `src/views/ResultView.vue`             | 依 gameSession.mode 分支顯示 WPM 或 LPM                                                                         |
| 歷史         | `src/views/HistoryView.vue`            | 玩法 tab、個人最佳、SVG sparkline 趨勢、進步幅度、最近 10 場、清空對話框                                        |

## 狀態流

### Words 玩法

```
HomeView
  └── setMode('words') + setDifficulty(d) + reset()
        → router.push('stage')

StageView
  └── useTyping（keydown 監聽）
        ├── onFirstKey → session.start() + startCountdown()
        ├── onHit      → session.recordHit()
        ├── onMiss     → session.recordMistype()
        └── onComplete → 換下一題（pickNext）

useCountdown
  └── onTimeout（60s 到）
        → session.finish()
        → history.record({ mode:'words', difficulty, stats })
        → router.push('result')

ResultView
  └── 讀 gameSession.stats 顯示 WPM / 正確率
```

### Falling 玩法

```
HomeView
  └── setMode('falling') + setDifficulty(d) + reset()
        → router.push('falling')

FallingStageView
  └── window keydown 監聽
        ├── 首鍵（startedAt === null）
        │     → session.start() + start()（啟動 RAF loop）
        └── 後續按鍵 → useFallingLetters.handleKey(key)
              ├── 命中（字母在 hit zone 內且字符相符）→ session.recordHit()
              └── 未命中 → session.recordMistype()

useFallingLetters RAF tick
  └── 字母 y 超過 hit zone 底邊 → status = 'missed' → session.recordMissedDrop()

watch(missedDrops)
  └── ≥ FALLING_MAX_MISSED_DROPS (5) → finish()
        → session.finish()
        → history.record({ mode:'falling', difficulty, stats })
        → router.push('result')

ResultView
  └── 讀 gameSession.stats 顯示 LPM / 正確率
```

### 設計原則

- 元件不直接 mutate store state，透過 store action（`recordHit` / `recordMissedDrop` 等）修改。
- 副作用集中於 composable，`onUnmounted` 必須清理（RAF、setInterval、event listener）。
- `router/` 不引入任何 store；`stores/` 不引入 router。

## 路由表

`src/router/index.ts` 採 `createWebHistory(import.meta.env.BASE_URL)`，全部 route 使用 lazy import（`() => import(...)`）：

| name      | path       | component              | 說明               |
| --------- | ---------- | ---------------------- | ------------------ |
| `home`    | `/`        | `HomeView.vue`         | 玩法選擇、難度選擇 |
| `stage`   | `/stage`   | `StageView.vue`        | Words 關卡         |
| `falling` | `/falling` | `FallingStageView.vue` | Falling 關卡       |
| `result`  | `/result`  | `ResultView.vue`       | 結算畫面           |
| `history` | `/history` | `HistoryView.vue`      | 歷史成績           |

> lazy import 讓各頁面分割成獨立 chunk，減少初次載入體積。

## TypeScript 設定重點

| 設定                       | 值                                | 影響                                            |
| -------------------------- | --------------------------------- | ----------------------------------------------- |
| `noUncheckedIndexedAccess` | `true`                            | `arr[0]` 型別為 `T \| undefined`，需手動處理    |
| `paths."@/*"`              | `["./src/*"]`                     | TS 端 `@/...` 別名，配合 `vite.config.ts` alias |
| `tsBuildInfoFile`          | `./node_modules/.tmp/...`         | 增量編譯資訊不污染 repo 根目錄                  |
| `extends`                  | `@vue/tsconfig/tsconfig.dom.json` | Vue 官方推薦設定（含 strict）                   |

`src/types/typing.ts` 為全專案共用型別來源，新增玩法或難度時從這裡擴充：

```ts
export type GameMode = 'words' | 'falling' // 擴充玩法時在此加
export type Difficulty = 'easy' | 'medium' | 'hard'
export const FALLING_MAX_MISSED_DROPS = 5 // Falling 生命上限常數
```

## 部署注意事項

**Vite base 條件式設定**（`vite.config.ts`）：

```ts
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Children-typing-game/' : '/',
  // ...
}))
```

開發時 base 為 `/`，production build 自動套用 GitHub Pages 子路徑。

**`pnpm deploy` 流程**：

```
pnpm predeploy
  ├── pnpm build                          # type-check + vite build
  └── node -e "copyFileSync('dist/index.html', 'dist/404.html')"
        # 複製為 404.html 作為 SPA fallback（GitHub Pages 對未知路徑回傳 404.html）

pnpm deploy
  └── gh-pages -d dist                    # 推送 dist/ 至 gh-pages branch
```

**SPA fallback 原理**：GitHub Pages 對不存在的路徑回傳 `404.html`，內容與 `index.html` 相同，Vue Router 接管後即可正確渲染對應頁面。
