# ARCHITECTURE

## 目錄結構

```
child-typing-game/
├── index.html              # Vite 入口 HTML，掛載 #app 並引入 src/main.ts
├── env.d.ts                # 全域型別宣告（Vite client types）
├── package.json            # npm scripts、依賴
├── tsconfig.json           # 根 tsconfig（references 到 app / node）
├── tsconfig.app.json       # 應用碼用：DOM lib、含 src/、開啟 noUncheckedIndexedAccess、設定 @/* 別名
├── tsconfig.node.json      # Node 端工具用（vite.config.ts 等）
├── vite.config.ts          # Vite 設定，註冊 vue 與 vue-devtools plugin、設 @ 別名
├── .prettierrc.json        # Prettier 設定（semi:false、singleQuote:true、printWidth:100）
├── public/                 # 不經 Vite 處理、直接複製的靜態資源
└── src/
    ├── main.ts             # 應用入口：建立 app、掛 Pinia、掛 router、mount('#app')
    ├── App.vue             # 根元件
    ├── router/index.ts     # Vue Router 實例（createWebHistory + import.meta.env.BASE_URL）
    └── stores/counter.ts   # Pinia store 範例
```

## 啟動流程

開發模式（`npm run dev`）：

```
index.html
  └── <script type="module" src="/src/main.ts">
        └── createApp(App)
              ├── app.use(createPinia())   # 註冊狀態管理
              ├── app.use(router)          # 註冊路由
              └── app.mount('#app')        # 掛載到 index.html 的 <div id="app">
```

Production build（`npm run build`）：

```
1. run-p type-check build-only       # 平行執行
   ├── vue-tsc --build               # 型別檢查（含 .vue 檔）
   └── vite build                    # 產出至 dist/
```

## 模組職責

| 模組 | 路徑 | 職責 |
|------|------|------|
| 入口 | `src/main.ts` | 建立 Vue app、掛載 plugin、mount DOM |
| 根元件 | `src/App.vue` | 整體頁面骨架；放置 `<RouterView />` |
| 路由 | `src/router/` | 定義 routes、history 模式、navigation guard |
| 狀態 | `src/stores/` | Pinia stores，每個檔案一個 store |
| 元件 | `src/components/` *(待建)* | 可重用 UI 元件 |
| 頁面 | `src/views/` 或 `src/pages/` *(待建)* | 對應 router 的頁面元件 |
| Composable | `src/composables/` *(待建)* | 抽出的 reactive 邏輯（`useXxx`） |
| 資產 | `src/assets/` *(待建)* | 經 Vite 處理的圖片 / CSS |

> 目前只有 `App.vue`、`main.ts`、`router/index.ts`、`stores/counter.ts`，其餘目錄會隨功能展開逐步建立。

## 狀態流

打字遊戲典型的狀態流（待功能落地後補實際結構）：

```
鍵盤事件 (KeyboardEvent)
  → composable (useTyping)：判斷正確/錯誤、推進字元 index
    → Pinia store：累計分數、命中數、錯誤數
      → 元件 (Template)：顯示進度、即時回饋
```

設計原則：

- **元件不直接修改 store**，透過 composable 或 store 內定義的 action 修改狀態。
- **副作用集中**：計時器、`window.addEventListener` 等放在 composable 並於 `onMounted` / `onUnmounted` 清理。
- **路由參數轉狀態**：關卡 ID、難度等可放 route params，元件用 `useRoute()` 讀取。

## 路由

`src/router/index.ts` 採 `createWebHistory(import.meta.env.BASE_URL)`：

- 預設 base 為 `/`。若要部署在子路徑（GitHub Pages 等）需設 `vite.config.ts` 的 `base`。
- 目前 `routes: []`；新增頁面請參考 [DEVELOPMENT.md](./DEVELOPMENT.md#新增-route)。

## TypeScript 設定重點

| 設定 | 值 | 影響 |
|------|----|----|
| `noUncheckedIndexedAccess` | `true` | `arr[0]` 型別為 `T \| undefined`，需手動處理 |
| `paths."@/*"` | `["./src/*"]` | TS 端的 `@/...` 別名，配合 `vite.config.ts` 中的 alias |
| `tsBuildInfoFile` | `./node_modules/.tmp/...` | 增量編譯資訊不會弄髒 repo 根目錄 |
| `extends` | `@vue/tsconfig/tsconfig.dom.json` | 套用 Vue 官方推薦設定（含 strict） |

## 部署注意事項

- 產出物為純靜態檔（`dist/`），可丟到任何靜態主機（Vercel、Netlify、GitHub Pages、S3）。
- 使用 `createWebHistory` 時，伺服器需把所有 path 重寫到 `index.html`，否則重新整理會 404。
