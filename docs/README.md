# child-typing-game

兒童打字練習小遊戲，前端 SPA。

## 技術棧

| 類別 | 技術 | 版本 |
|------|------|------|
| 前端框架 | Vue | ^3.5.32 |
| 語言 | TypeScript | ~6.0.0 |
| 建構工具 | Vite | ^8.0.8 |
| 狀態管理 | Pinia | ^3.0.4 |
| 路由 | vue-router | ^5.0.4 |
| 開發工具 | vite-plugin-vue-devtools | ^8.1.1 |
| 格式化 | Prettier | 3.8.3 |
| 型別檢查 | vue-tsc | ^3.2.6 |

Node 版本需求：`^20.19.0 || >=22.12.0`。

## 快速開始

```sh
# 1. 安裝依賴
npm install

# 2. 啟動開發伺服器（http://localhost:5173）
npm run dev

# 3. 型別檢查 + 打包
npm run build

# 4. 預覽 production build
npm run preview
```

## 常用指令

| 指令 | 用途 |
|------|------|
| `npm run dev` | 啟動 Vite dev server，支援 HMR |
| `npm run build` | 平行執行 `type-check` 與 `build-only`，產出至 `dist/` |
| `npm run build-only` | 直接 `vite build`（不做型別檢查） |
| `npm run type-check` | `vue-tsc --build`，僅型別檢查 |
| `npm run preview` | 啟動本機伺服器預覽 `dist/` |
| `npm run format` | `prettier --write src/` |

## 文件索引

| 文件 | 內容 |
|------|------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 架構、目錄結構、啟動流程、Pinia / Router 整合 |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | 命名規則、新增頁面 / store / composable 的步驟、計畫歸檔流程 |
| [FEATURES.md](./FEATURES.md) | 功能清單與狀態 |
| [CHANGELOG.md](./CHANGELOG.md) | 版本變更紀錄 |

## 路徑別名

`@/*` 對映 `src/*`（同時設定於 `vite.config.ts` 與 `tsconfig.app.json`）。

```ts
// 推薦
import App from '@/App.vue'
import { useCounterStore } from '@/stores/counter'

// 避免
import App from '../../App.vue'
```

## IDE 推薦

- VS Code + [Vue (Official) / Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)（請停用 Vetur）
- Chromium：[Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
