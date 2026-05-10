# CHANGELOG

採用 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/) 與 [Semantic Versioning](https://semver.org/lang/zh-TW/) 慣例。

## [Unreleased]

### Added

- 專案初始化（Vue 3 + TypeScript + Vite + Pinia + Vue Router）。
- 建立 AI 輔助開發文件（`CLAUDE.md`、`docs/`、`.claude/rules/`、`.claude/hooks/`、`.claude/agents/`、`.claude/settings.json`）。
- **MVP 第一關卡**：HomeView 三難度選單、StageView 60 秒限時打字、ResultView 結算頁。
- 三難度字庫：`easy`（a-z 小寫）、`medium`（字母+數字）、`hard`（含 `,.!?'"-` 短句）。
- `useTyping` composable：document keydown 監聽、IME / 修飾鍵過濾、字元 index 推進、命中/錯誤判定。
- `useCountdown` composable：100ms tick + `Date.now()` 計算 elapsed，`onTimeout` 註冊歸零回呼。
- `gameSession` Pinia store：difficulty / hits / misses / startedAt / endedAt 與 `stats` computed（含 accuracy、durationMs、WPM）。
- `TypingArea` / `Hud` 純展示元件：字元高亮以 `v-for + :class` 實作（不使用 `v-html`）。
- 全域樣式 `src/assets/main.css`（重設、字級、配色）。

### Changed

- `src/router/index.ts` 註冊 `home / stage / result` 三條 route，採 lazy import。
- `src/App.vue` 改為 `<RouterView />` shell。

### Removed

- 尚無。

---

## 紀錄格式

每個條目需簡述「使用者可感受到的變化」，避免抽象描述。範例：

```markdown
## [0.2.0] — 2026-MM-DD

### Added

- 打字練習主畫面：支援單字題目、即時字元高亮、Backspace 修正。
- 計分系統：命中數、準確度、WPM 三項指標於結算頁顯示。

### Fixed

- 修正特定瀏覽器下 IME 組字期間誤判錯誤的問題。
```
