# FEATURES

## 功能總覽

| 功能 | 狀態 | 備註 |
|------|------|------|
| 專案 scaffolding | ✅ 已完成 | Vue 3 + Vite + Pinia + Router 基礎結構 |
| 路由設定 | 🚧 部分 | 已建立 router 實例但 `routes: []` |
| 首頁 | ⏳ 未開始 | `App.vue` 目前僅有預設文字 |
| 打字練習主畫面 | ⏳ 未開始 | 鍵盤事件、字元高亮、即時回饋 |
| 計分系統 | ⏳ 未開始 | 命中數 / 錯誤數 / 準確度 / WPM |
| 關卡系統 | ⏳ 未開始 | 難度分級、字庫切換 |
| 計時器 | ⏳ 未開始 | 倒數、總用時統計 |
| 角色 / 獎勵 | ⏳ 未開始 | 兒童導向的視覺回饋與激勵機制 |
| 音效 | ⏳ 未開始 | 命中 / 錯誤 / 過關音效 |
| 設定頁（音量、字級、難度） | ⏳ 未開始 | 持久化於 `localStorage` |
| 紀錄頁（歷史成績） | ⏳ 未開始 | 持久化於 `localStorage` |

狀態圖示：✅ 已完成、🚧 部分完成、⏳ 未開始、❌ 已棄用

---

## 已完成項目細節

### 專案 scaffolding ✅

- Vite 8 建構，dev server `npm run dev`，`@/* → src/*` 別名（同步在 `vite.config.ts` 與 `tsconfig.app.json`）。
- `main.ts` 註冊 Pinia 與 Vue Router 後 `mount('#app')`。
- TypeScript 嚴格模式 + `noUncheckedIndexedAccess`，使用 `vue-tsc --build` 型別檢查。
- Prettier 設定（`semi:false`、`singleQuote:true`、`printWidth:100`）。

### 路由設定 🚧

- `src/router/index.ts` 已建立 `createRouter` 實例，採 `createWebHistory(import.meta.env.BASE_URL)`。
- 目前 `routes: []`，尚未綁定任何頁面元件。
- `App.vue` 尚未放 `<RouterView />`，需在加入第一個 route 時補上。

---

## 規劃中（未實作）

### 打字練習主畫面 ⏳

預計行為：

- 從字庫抽取一題（單字 / 句子）顯示於畫面中央。
- 使用者按鍵時即時比對：命中字元變色（綠），錯誤字元高亮（紅）並計入錯誤數。
- 整題完成後自動切換下一題、計分、累計命中與錯誤。
- 支援 Backspace 修正（可由設定頁開關）。

涉及模組（規劃）：

- `src/views/StageView.vue`：頁面骨架。
- `src/components/Typing/TypingArea.vue`：題目顯示與字元狀態。
- `src/composables/useTyping.ts`：鍵盤事件處理、字元 index 推進、錯誤判定。
- `src/stores/gameSession.ts`：當前 session 的分數、準確度、命中數。

### 計分系統 ⏳

- 命中數、錯誤數、準確度（命中 / 總按鍵）。
- WPM (Words Per Minute) 計算：`(命中字元數 / 5) / (用時分鐘)`。
- 結算頁顯示總分、準確度、用時、最佳連擊。

### 關卡 / 字庫 ⏳

- 字庫格式 JSON：依難度（easy / medium / hard）分檔，支援單字與短句。
- 中文支援屬可選範圍：兒童導向若採注音 / 拼音輸入需另設方案，此議題待規格確認再展開。

### 持久化資料 ⏳

- 設定（音量、字級、難度、Backspace 開關）以 `localStorage` 存取。
- 歷史成績以 `localStorage` 存取，鍵名前綴 `child-typing-game.`。
- 嚴禁存敏感資訊。

---

> 規格細節由 `docs/plans/<feature>.md` 持續展開；功能完成後請：
> 1. 更新本檔對應條目至「✅ 已完成」並補上實際行為描述；
> 2. 在 `docs/CHANGELOG.md` 新增條目。
