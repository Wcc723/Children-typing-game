# CLAUDE.md

## 專案概述

**child-typing-game** — 兒童打字練習小遊戲，含 Words 單字打字與 Falling 字母掉落兩種玩法；歷史成績持久化於 localStorage。Vue 3 + TypeScript + Vite 的前端 SPA，使用 Pinia 管理狀態、Vue Router 處理頁面切換，部署至 GitHub Pages。

## 常用指令

| 指令              | 用途                                                     |
| ----------------- | -------------------------------------------------------- |
| `pnpm install`    | 安裝依賴                                                 |
| `pnpm dev`        | 啟動開發伺服器（Vite，預設 http://localhost:5173）       |
| `pnpm build`      | 型別檢查 + 產出 production bundle（`dist/`）             |
| `pnpm preview`    | 預覽 production build                                    |
| `pnpm type-check` | 僅執行 `vue-tsc --build`                                 |
| `pnpm format`     | 用 Prettier 格式化 `src/`                                |
| `pnpm deploy`     | 執行 predeploy（build + 複製 404.html）再推送至 gh-pages |

## 關鍵規則

- **套件管理用 pnpm**：不要使用 `npm` 或 `yarn`；不要直接呼叫 `pnpm add <pkg>` 改動依賴，必要時先說明需求並等使用者確認。
- **TypeScript 嚴格模式**：`tsconfig.app.json` 已開啟 `noUncheckedIndexedAccess`，存取陣列 / 物件索引時需處理 `undefined`。
- **Path alias**：使用 `@/...` 引用 `src/` 內檔案，不要使用相對路徑（`../../`）。
- **Prettier 規範**：`semi: false`、`singleQuote: true`、`printWidth: 100`，提交前執行 `pnpm format`。
- **Composition API + `<script setup>`**：所有元件使用 `<script setup lang="ts">`，不寫 Options API。
- **狀態管理**：跨元件共享狀態用 Pinia store（`src/stores/`），不要把全域狀態塞進 ref 或 provide/inject。
- **RAF / 計時器清理**：`requestAnimationFrame`、`setInterval`、`setTimeout`、`addEventListener` 等副作用必須在 `onUnmounted` 內清除（`useFallingLetters` 的 RAF loop 已示範此模式）。
- 功能開發使用 `docs/plans/` 記錄計畫；完成後移至 `docs/plans/archive/`。

## 詳細文件

- [./docs/README.md](./docs/README.md) — 項目介紹與快速開始
- [./docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — 架構、目錄結構、資料流
- [./docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) — 開發規範、命名規則
- [./docs/FEATURES.md](./docs/FEATURES.md) — 功能列表與完成狀態
- [./docs/CHANGELOG.md](./docs/CHANGELOG.md) — 更新日誌
- [./docs/plans/](./docs/plans/) — 功能計畫文件（進行中）

## 必要遵守項目

- **禁止使用 `v-html`** 渲染未消毒的內容（XSS 風險），打字遊戲必然涉及使用者文字輸入時尤其注意。
- **禁止直接改動依賴**：需要新套件時先說明理由並等使用者確認，再執行 `pnpm add`。
- **路由與 store 須各自獨立**：`router/` 不引入 store 邏輯、`stores/` 不依賴路由。
- **每個 Pinia store 一個檔案**：`src/stores/<name>.ts`，使用 `defineStore('<name>', () => { ... })` 的 setup 寫法。
- **元件須單一職責**：複雜邏輯抽成 composable（`src/composables/<useXxx>.ts`），元件只處理 UI 與綁定。
- **副作用必須清理**：所有 RAF / timer / event listener 在 `onUnmounted` 停止，避免 view 切換後仍在背景執行。
