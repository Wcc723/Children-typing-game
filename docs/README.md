# child-typing-game

兒童打字練習小遊戲，含 Words 單字打字與 Falling 字母掉落兩種玩法，歷史成績持久化於 localStorage，部署於 GitHub Pages。

## 技術棧

| 類別     | 技術                     | 版本    |
| -------- | ------------------------ | ------- |
| 前端框架 | Vue                      | ^3.5.32 |
| 語言     | TypeScript               | ~6.0.0  |
| 建構工具 | Vite                     | ^8.0.8  |
| 狀態管理 | Pinia                    | ^3.0.4  |
| 路由     | vue-router               | ^5.0.4  |
| 開發工具 | vite-plugin-vue-devtools | ^8.1.1  |
| 格式化   | Prettier                 | 3.8.3   |
| 型別檢查 | vue-tsc                  | ^3.2.6  |

Node 版本需求：`^20.19.0 || >=22.12.0`。

## 玩法概念

**Words（單字打字）**：從 HomeView 選難度後進入 StageView，看見一個單字並逐字鍵入，第一個有效按鍵啟動 60 秒倒數；時間到進入 ResultView 結算 WPM / 正確率。

**Falling（字母掉落）**：切換至 Falling 模式後進入 FallingStageView，字母從畫面上方掉落，玩家按下對應鍵即命中；漏接 5 個字母後遊戲結束，進入 ResultView 結算 LPM / 正確率。

## 快速開始

```sh
# 1. 安裝依賴
pnpm install

# 2. 啟動開發伺服器（http://localhost:5173）
pnpm dev

# 3. 型別檢查 + 打包
pnpm build

# 4. 預覽 production build
pnpm preview
```

## 常用指令

| 指令              | 用途                                                       |
| ----------------- | ---------------------------------------------------------- |
| `pnpm dev`        | 啟動 Vite dev server，支援 HMR                             |
| `pnpm build`      | 平行執行 `type-check` 與 `build-only`，產出至 `dist/`      |
| `pnpm build-only` | 直接 `vite build`（不做型別檢查）                          |
| `pnpm type-check` | `vue-tsc --build`，僅型別檢查                              |
| `pnpm preview`    | 啟動本機伺服器預覽 `dist/`                                 |
| `pnpm format`     | `prettier --write --experimental-cli src/`                 |
| `pnpm deploy`     | predeploy（build + 複製 `dist/404.html`）後推送至 gh-pages |

## 文件索引

| 文件                                 | 內容                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 目錄結構、啟動流程、模組職責、狀態流、路由表、部署設定                               |
| [DEVELOPMENT.md](./DEVELOPMENT.md)   | 命名規則、新增頁面 / store / composable / 玩法的步驟、Falling 調校參數、計畫歸檔流程 |
| [FEATURES.md](./FEATURES.md)         | 功能清單與狀態                                                                       |
| [CHANGELOG.md](./CHANGELOG.md)       | 版本變更紀錄                                                                         |
| [plans/](./plans/)                   | 功能計畫文件（進行中放這裡，完成後移至 `plans/archive/`）                            |

## 路徑別名

`@/*` 對映 `src/*`（同時設定於 `vite.config.ts` 與 `tsconfig.app.json`）。

```ts
// 推薦
import { useGameSessionStore } from '@/stores/gameSession'
import { useFallingLetters } from '@/composables/useFallingLetters'

// 避免
import { useGameSessionStore } from '../../stores/gameSession'
```

## IDE 推薦

- VS Code + [Vue (Official) / Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)（請停用 Vetur）
- Chromium：[Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
