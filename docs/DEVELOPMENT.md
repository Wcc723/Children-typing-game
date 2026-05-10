# DEVELOPMENT

## 命名規則

| 類別 | 命名 | 範例 |
|------|------|------|
| Vue 元件檔 | PascalCase `.vue` | `TypingArea.vue`、`ScoreBoard.vue` |
| Composable | `useXxx.ts`，camelCase | `useTyping.ts`、`useTimer.ts` |
| Pinia store 檔 | camelCase 名詞 | `counter.ts`、`gameSession.ts` |
| Pinia store ID | kebab-case 字串 | `defineStore('game-session', ...)` |
| 路由 name | kebab-case | `name: 'game-stage'` |
| 型別 / 介面 | PascalCase | `TypingResult`、`StageConfig` |
| 常數 | UPPER_SNAKE | `MAX_LIVES`、`DEFAULT_DIFFICULTY` |
| 函式 / 變數 | camelCase | `calcAccuracy`、`isHit` |
| 事件名（emit） | kebab-case | `@score-changed`、`@stage-clear` |
| CSS class | kebab-case | `.typing-area`、`.is-active` |

## 模組系統

- 採 ES Modules（`package.json` 的 `"type": "module"`）。
- import 一律用 `@/...` 別名引用 `src/` 內檔案，避免相對路徑回溯。
- 同一檔案優先 `export`，避免多 default export，以利 IDE 自動 import。

## 新增 Route

1. 在 `src/views/` 或 `src/pages/` 建立頁面元件，例如 `src/views/StageView.vue`。
2. 編輯 `src/router/index.ts`，加入 route：
   ```ts
   import StageView from '@/views/StageView.vue'

   const router = createRouter({
     history: createWebHistory(import.meta.env.BASE_URL),
     routes: [
       { path: '/', name: 'home', component: HomeView },
       { path: '/stage/:id', name: 'stage', component: StageView, props: true },
     ],
   })
   ```
3. 在 `App.vue` 確認有 `<RouterView />`。

## 新增 Pinia Store

1. 在 `src/stores/` 建立檔案，例如 `gameSession.ts`：
   ```ts
   import { ref, computed } from 'vue'
   import { defineStore } from 'pinia'

   export const useGameSessionStore = defineStore('game-session', () => {
     const score = ref(0)
     const accuracy = computed(() => /* ... */)
     function addScore(points: number) {
       score.value += points
     }
     return { score, accuracy, addScore }
   })
   ```
2. 元件中使用：
   ```ts
   import { useGameSessionStore } from '@/stores/gameSession'
   const session = useGameSessionStore()
   ```
3. 解構保持 reactivity 需用 `storeToRefs`：
   ```ts
   import { storeToRefs } from 'pinia'
   const { score, accuracy } = storeToRefs(session)
   ```

## 新增 Composable

1. 在 `src/composables/` 建立 `useXxx.ts`。
2. 命名以 `use` 開頭，回傳 reactive 物件 / function。
3. 副作用必須在 `onUnmounted` 清理：
   ```ts
   import { onMounted, onUnmounted } from 'vue'

   export function useKeyboard(onKey: (e: KeyboardEvent) => void) {
     onMounted(() => window.addEventListener('keydown', onKey))
     onUnmounted(() => window.removeEventListener('keydown', onKey))
   }
   ```

## 新增元件

- 元件放在 `src/components/<Domain>/<Name>.vue`，例如 `src/components/Typing/TypingArea.vue`。
- 使用 `<script setup lang="ts">` + `defineProps` / `defineEmits`：
  ```vue
  <script setup lang="ts">
  defineProps<{ word: string; isActive?: boolean }>()
  const emit = defineEmits<{ (e: 'hit', char: string): void }>()
  </script>
  ```
- `<style scoped>`：避免樣式滲漏；全域樣式放 `src/assets/main.css`。

## 環境變數

Vite 環境變數命名以 `VITE_` 開頭，否則不會注入前端 bundle。

| 變數 | 用途 | 必要 | 預設 |
|------|------|------|------|
| `VITE_APP_TITLE` *(未來新增)* | 應用標題 | 否 | "兒童打字遊戲" |
| `VITE_PUBLIC_ASSET_BASE` *(未來新增)* | 靜態資源 base path | 否 | `/` |
| `BASE_URL` | Vite 內建，路由 history base | 否 | `/` |

機密金鑰**禁止**透過 `VITE_*` 注入前端，因為會打包進 client bundle 被任何使用者讀到。

## 計畫歸檔流程

1. **計畫檔命名**：`docs/plans/YYYY-MM-DD-<feature-name>.md`，例如 `docs/plans/2026-05-10-typing-stage.md`。
2. **計畫文件結構**：
   ```markdown
   # <feature 名稱>

   ## User Story
   作為 <角色>，我希望 <行為>，以便 <目的>。

   ## Spec
   - 功能規格、UI 行為、邊界條件
   - 涉及的檔案與資料結構

   ## Tasks
   - [ ] 任務 1
   - [ ] 任務 2
   ```
3. **完成後**：將檔案 `git mv` 至 `docs/plans/archive/`。
4. **同步更新**：
   - `docs/FEATURES.md`：把功能狀態改為「✅ 已完成」並補行為描述。
   - `docs/CHANGELOG.md`：在最新版本下新增條目。

## 程式碼風格

- 由 Prettier 控管：`semi: false`、`singleQuote: true`、`printWidth: 100`。
- commit 前執行 `npm run format`，避免在 PR 內混入大量格式變更。
- TypeScript 嚴格模式 + `noUncheckedIndexedAccess`：存取陣列元素需處理 `undefined`：
  ```ts
  const first = words[0]
  if (!first) return
  ```

## 註解原則

- 預設不寫註解。命名清楚比註解重要。
- 只在「為什麼這樣做」非顯而易見時才寫，例如 workaround、隱含限制、瀏覽器特殊行為。
- 不在註解寫「TODO/FIXME 留給之後做」——直接放入 `docs/plans/`。
