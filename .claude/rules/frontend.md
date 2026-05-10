---
paths:
  - "src/**/*.vue"
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# 前端與模板規則（Vue 3 + TypeScript）

## 元件

- 一律使用 `<script setup lang="ts">`。**禁止** Options API。
- 元件檔名 PascalCase（`TypingArea.vue`），多字組合避免縮寫（`Btn` ❌、`Button` ✅）。
- 元件位置：`src/components/<Domain>/<Name>.vue`；對應路由的頁面元件放 `src/views/`。
- Props 與 emits 使用 `defineProps<T>()` 與 `defineEmits<T>()` 的型別語法，不使用 runtime declaration：
  ```vue
  <script setup lang="ts">
  defineProps<{ word: string; isActive?: boolean }>()
  const emit = defineEmits<{ (e: 'hit', char: string): void }>()
  </script>
  ```
- 元件須單一職責：複雜邏輯抽成 composable 或拆子元件，**不要**寫超過 200 行的 `.vue`。

## Template

- **禁止 `v-html`** 渲染未消毒內容（XSS 風險）。打字遊戲會處理使用者輸入，特別注意。
- `v-for` 一律加 `:key`，且 `key` 須為穩定識別（不要用 array index 當 key 除非清單只增不變動）。
- 條件渲染用 `v-if` / `v-else-if` / `v-else`，**不要**對同一元素同時用 `v-for` + `v-if`（語意衝突）。
- 雙向綁定在表單元素用 `v-model`；自訂元件 `v-model` 使用 `defineModel()`（Vue 3.4+）。
- 事件綁定用 kebab-case：`@score-changed`，emit 名稱與接收一致。

## 樣式

- `<style scoped>`：避免樣式滲漏；全域樣式放 `src/assets/main.css`。
- CSS class 命名 kebab-case，狀態 class 以 `is-` / `has-` 前綴：`.is-active`、`.has-error`。
- 不使用 inline style 寫複雜邏輯；條件樣式用 `:class="{ 'is-active': active }"`。

## Composition API

- Reactive 狀態用 `ref` / `reactive`；computed 用 `computed`；副作用用 `watch` / `watchEffect`。
- **不要**直接修改 `props`（單向資料流）；如需內部狀態，用 `toRef` 或自家 `ref`。
- 所有 `addEventListener` / `setInterval` / `setTimeout` 必須在 `onUnmounted` 清除。
- 跨元件邏輯抽成 `src/composables/useXxx.ts`，命名以 `use` 開頭。

## Pinia

- 一個 store 一個檔案：`src/stores/<name>.ts`。
- 採 setup 寫法 `defineStore('<id>', () => { ... })`，store ID 使用 kebab-case 字串。
- 解構 store 保持 reactivity 須用 `storeToRefs`；action 不需用它解構。
- **元件不直接 mutate state**：透過 store 內定義的 action 修改。

## TypeScript

- 嚴格模式 + `noUncheckedIndexedAccess`：存取陣列元素須處理 `undefined`：
  ```ts
  const first = words[0]
  if (!first) return
  ```
- 型別 / 介面用 PascalCase；export 型別放 `src/types/` 或元件檔內就近。
- **避免 `any`**；不知道型別時用 `unknown` 並收斂後再使用。

## Import

- 一律使用 `@/...` 別名引用 `src/` 內檔案，**禁止**相對路徑回溯（`../../`）。
- 第三方先、`@/...` 次之、相對最後，每段以空行分隔。

## 國際化與兒童 UX

- 字元 / 文字直接寫於 template 即可；如未來導入 i18n，集中於 `src/locales/`。
- 兒童導向 UI 須注意：點擊區域 ≥ 44x44px、字級偏大、色彩對比足夠、避免閃爍動畫（光敏性）。
