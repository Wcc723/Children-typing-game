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
- **字庫擴充至各 500 題**：easy 手寫 500 個常見英文兒童詞彙；medium 由 50 base × 10 數字後綴生成 500；hard 由 10 句型 × 10 名詞 × 5 形容詞生成 500 句含標點短句。
- **歷史成績功能**：新增 `/history` 路由與 `HistoryView`，顯示每難度個人最佳、SVG sparkline 趨勢、進步幅度（▲▼＝✨）標籤、最近 10 場列表、清空確認對話框。
- **持久化**：`history` Pinia store 將每場結果寫入 `localStorage`（key `child-typing-game.history.v1`，最多 200 筆），StageView 倒數歸零且有按鍵時自動 `record()`。
- **首頁強化**：HomeView 加入個人最佳 WPM 概覽列（三難度），新增「歷史成績」紫色大按鈕含場次徽章。
- **第二玩法 Falling 字母掉落**：新增 `/falling` 路由 + `FallingStageView`；字母從上方掉落，玩家須在中央 hit zone 通過時按下對應字母；漏接 5 個字母結束。
- **Falling 速度動態**：`speed = baseSpeed[d] + accel·t²`（上限 600 px/s），spawn 間隔依時間衰減（下限 400ms），三難度差異化參數。
- **Falling 字符範圍**：easy = a–z；medium = 大小寫字母；hard = 大小寫 + `,.!?'"-` 標點。
- **新計分指標**：拆分 `missedDrops`（漏接）與 `mistypes`（錯按）；新增 LPM = 字母/分鐘（Falling 主指標），WPM 仍保留為 Words 主指標。
- **首頁玩法切換**：HomeView 頂部 segmented control（Words / Falling），下方難度卡 emoji / 副標、個人最佳列指標（WPM ↔ LPM）依當前 mode 動態切換。
- **歷史頁玩法 tab**：HistoryView 頂部加 Words / Falling tab，個人最佳卡 / sparkline / 最近 10 場依 active tab 過濾；舊紀錄無 mode 自動歸入 Words。
- **新增 letterPools**：`src/data/letterPools.ts` + `pickRandomChar(difficulty, exclude?)`。
- **新增 useFallingLetters composable**：RAF 推進、spawn 控制、命中與漏接判定、`onUnmounted` 自動 cancelAnimationFrame。
- **FallingArea / FallingHud 元件**：div + `transform: translate3d` 字母動畫；hit zone 彩虹條紋 + 5 顆愛心生命；命中 pop 動畫 / 漏接 shake 動畫。
- **ResultView 依 mode 分支**：Words 顯示 5 項；Falling 顯示 6 項（含 LPM、漏接、錯按）；標題 / 鼓勵語 / 「再玩一次」目的地都依 mode 切換。

### Changed

- `src/router/index.ts` 註冊 `home / stage / falling / result / history` 五條 route，採 lazy import。
- `src/App.vue` 改為 `<RouterView />` shell。
- `gameSession.recordMiss` 改名 `recordMistype`；StageView 同步更新 caller。
- `HistoryEntry` schema 擴充欄位：新增 `mode / missedDrops / mistypes / lpm`；舊紀錄讀取時透過 `normalizeEntry` 容忍式補欄位（mode 預設 `words`），不換 storage key。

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
