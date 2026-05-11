# DEVELOPMENT

## 命名規則

| 類別           | 命名                   | 範例                                       |
| -------------- | ---------------------- | ------------------------------------------ |
| Vue 元件檔     | PascalCase `.vue`      | `TypingArea.vue`、`FallingHud.vue`         |
| Composable     | `useXxx.ts`，camelCase | `useTyping.ts`、`useFallingLetters.ts`     |
| Pinia store 檔 | camelCase 名詞         | `gameSession.ts`、`history.ts`             |
| Pinia store ID | kebab-case 字串        | `defineStore('game-session', ...)`         |
| 路由 name      | kebab-case             | `name: 'falling'`、`name: 'history'`       |
| 型別 / 介面    | PascalCase             | `SessionStats`、`FallingLetter`            |
| 常數           | UPPER_SNAKE            | `FALLING_MAX_MISSED_DROPS`、`SPEED_PARAMS` |
| 函式 / 變數    | camelCase              | `pickNext`、`recordHit`                    |
| 事件名（emit） | kebab-case             | `@score-changed`、`@stage-clear`           |
| CSS class      | kebab-case             | `.typing-area`、`.is-active`               |

## 模組系統

- 採 ES Modules（`package.json` 的 `"type": "module"`）。
- import 一律用 `@/...` 別名引用 `src/` 內檔案，避免相對路徑回溯。
- 同一檔案優先具名 `export`，避免多 default export，以利 IDE 自動 import。

## 新增 Route

1. 在 `src/views/` 建立頁面元件，例如 `src/views/PracticeView.vue`。
2. 編輯 `src/router/index.ts`，加入 lazy import route：
   ```ts
   {
     path: '/practice',
     name: 'practice',
     component: () => import('@/views/PracticeView.vue'),
   }
   ```
3. 確認 `App.vue` 有 `<RouterView />`（已存在，無需修改）。

## 新增 Pinia Store

1. 在 `src/stores/` 建立檔案，例如 `src/stores/settings.ts`：

   ```ts
   import { ref } from 'vue'
   import { defineStore } from 'pinia'

   export const useSettingsStore = defineStore('settings', () => {
     const soundEnabled = ref(true)
     function toggleSound() {
       soundEnabled.value = !soundEnabled.value
     }
     return { soundEnabled, toggleSound }
   })
   ```

2. 元件中使用：
   ```ts
   import { useSettingsStore } from '@/stores/settings'
   const settings = useSettingsStore()
   ```
3. 解構保持 reactivity 須用 `storeToRefs`（action 不需要）：
   ```ts
   import { storeToRefs } from 'pinia'
   const { soundEnabled } = storeToRefs(settings)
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

4. RAF loop 範本（參考 `useFallingLetters.ts`）：

   ```ts
   let rafHandle: number | null = null

   function tick(ts: number) {
     // ... 更新狀態
     rafHandle = requestAnimationFrame(tick)
   }

   function start() {
     rafHandle = requestAnimationFrame(tick)
   }

   function stop() {
     if (rafHandle !== null) {
       cancelAnimationFrame(rafHandle)
       rafHandle = null
     }
   }

   onUnmounted(() => stop())
   ```

## 新增元件

- 元件放在 `src/components/<Domain>/<Name>.vue`，例如 `src/components/Falling/FallingArea.vue`。
- 使用 `<script setup lang="ts">` + `defineProps` / `defineEmits`：
  ```vue
  <script setup lang="ts">
  defineProps<{ word: string; isActive?: boolean }>()
  const emit = defineEmits<{ (e: 'hit', char: string): void }>()
  </script>
  ```
- `<style scoped>`：避免樣式滲漏；全域樣式與 design tokens 放 `src/assets/main.css`。

## 新增玩法

新增一種 GameMode 需要改動以下位置，缺一不可：

1. **`src/types/typing.ts`**：在 `GameMode` union 加入新值，並在 `GAME_MODE_LABELS` 補中文標籤。
   ```ts
   export type GameMode = 'words' | 'falling' | 'myNewMode'
   export const GAME_MODE_LABELS: Record<GameMode, string> = {
     words: '單字打字',
     falling: '字母掉落',
     myNewMode: '新玩法名稱',
   }
   ```
2. **`src/stores/gameSession.ts`**：確認 `mode` ref 的型別 `Ref<GameMode>` 自動涵蓋新值，無需修改 store 邏輯（除非新玩法有特殊計分欄位）。
3. **`src/stores/history.ts`**：`isGameMode` guard 須加入新值，否則舊紀錄正規化會把它當作 `'words'`：
   ```ts
   function isGameMode(value: unknown): value is GameMode {
     return value === 'words' || value === 'falling' || value === 'myNewMode'
   }
   ```
4. **`src/router/index.ts`**：加入新玩法的 route。
5. **新建 `src/views/<NewMode>StageView.vue`**：實作關卡頁面，結束時呼叫 `history.record({ mode: 'myNewMode', ... })` 並跳 `/result`。
6. **`src/views/HomeView.vue`**：在玩法 segmented control 加入新選項。
7. **`src/views/ResultView.vue`**：依 `gameSession.mode === 'myNewMode'` 分支顯示適合的結算數據。
8. **`src/views/HistoryView.vue`**：在玩法 tab 加入新模式的篩選分頁。
9. **文件**：更新 `docs/FEATURES.md` 與 `docs/CHANGELOG.md`。

## Falling 玩法調校參數

調校位置：`src/composables/useFallingLetters.ts`

| 常數                             | 型別              | 影響                                                          |
| -------------------------------- | ----------------- | ------------------------------------------------------------- |
| `SPEED_PARAMS[difficulty].base`  | `number`（px/s）  | 遊戲開始時的字母下落速度                                      |
| `SPEED_PARAMS[difficulty].accel` | `number`（px/s³） | 速度隨時間加速的幅度（`base + accel * t²`）                   |
| `MAX_SPEED`                      | `number`（px/s）  | 速度上限，防止無法操作                                        |
| `SPAWN_PARAMS[difficulty].base`  | `number`（ms）    | 遊戲開始時的字母生成間隔                                      |
| `SPAWN_PARAMS[difficulty].decay` | `number`（ms/s）  | 間隔隨時間縮短的速率（`base - decay * t`）                    |
| `MIN_SPAWN_INTERVAL`             | `number`（ms）    | 生成間隔下限，防止過度密集                                    |
| `REMOVE_DELAY_MS`                | `number`（ms）    | 字母 hit / missed 後從 DOM 移除的延遲（讓 fade-out 動畫播完） |

調校位置：`src/views/FallingStageView.vue`

| 常數                    | 影響                                                 |
| ----------------------- | ---------------------------------------------------- |
| `HIT_ZONE_CENTER_RATIO` | hit zone 中心線相對容器高度的位置（0.85 = 距頂 85%） |
| `HIT_ZONE_HEIGHT_RATIO` | hit zone 視覺高度佔容器高度的比例（0.3 = 30%）       |

調整 `HIT_ZONE_CENTER_RATIO` 往上移（減小值）可給玩家更多反應時間；調整 `HIT_ZONE_HEIGHT_RATIO` 增大可放寬命中判定容忍度。

字符池組成調整位置：`src/data/letterPools.ts`（修改 `LETTER_POOLS` 各難度的字元字串）。

## 環境變數

Vite 環境變數命名以 `VITE_` 開頭，否則不會注入前端 bundle。

| 變數       | 用途                         | 必要 | 預設                                     |
| ---------- | ---------------------------- | ---- | ---------------------------------------- |
| `BASE_URL` | Vite 內建，路由 history base | 否   | 開發 `/`；build 由 `vite.config.ts` 決定 |

機密金鑰**禁止**透過 `VITE_*` 注入前端，會打包進 client bundle。

**deploy-time 設定**（非 env，但類似概念）：`vite.config.ts` 以 function form 判斷 `command`：

```ts
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Children-typing-game/' : '/',
}))
```

需要改部署子路徑時修改此字串，同時確認 `router/index.ts` 的 `import.meta.env.BASE_URL` 會自動對齊。

## 計畫歸檔流程

1. **計畫檔命名**：`docs/plans/YYYY-MM-DD-<feature-name>.md`，例如 `docs/plans/2026-05-10-falling-mode.md`。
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
   - `docs/FEATURES.md`：把功能狀態改為已完成並補行為描述。
   - `docs/CHANGELOG.md`：在最新版本下新增條目。

## 程式碼風格

- 由 Prettier 控管：`semi: false`、`singleQuote: true`、`printWidth: 100`。
- commit 前執行 `pnpm format`，避免在 PR 內混入大量格式變更。
- TypeScript 嚴格模式 + `noUncheckedIndexedAccess`：存取陣列元素需處理 `undefined`：
  ```ts
  const first = words[0]
  if (!first) return
  ```

## 註解原則

- 預設不寫註解。命名清楚比註解重要。
- 只在「為什麼這樣做」非顯而易見時才寫，例如 workaround、隱含限制、瀏覽器特殊行為。
- 不在註解寫「TODO/FIXME 留給之後做」——直接放入 `docs/plans/`。
