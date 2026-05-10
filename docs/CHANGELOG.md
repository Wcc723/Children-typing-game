# CHANGELOG

採用 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/) 與 [Semantic Versioning](https://semver.org/lang/zh-TW/) 慣例。

## [Unreleased]

### Added
- 專案初始化（Vue 3 + TypeScript + Vite + Pinia + Vue Router）。
- 建立 AI 輔助開發文件（`CLAUDE.md`、`docs/`、`.claude/rules/`、`.claude/hooks/`、`.claude/agents/`、`.claude/settings.json`）。
- `src/router/index.ts` 建立空 router 實例。
- `src/stores/counter.ts` 建立 Pinia store 範例。

### Changed
- 尚無。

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
