# Plans

放置開發中的功能計畫。命名格式：`YYYY-MM-DD-<feature-name>.md`。

## 文件結構

每份計畫應包含：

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

## 完成後

1. 將檔案移至 `archive/`：`git mv docs/plans/2026-05-10-foo.md docs/plans/archive/`
2. 更新 `docs/FEATURES.md` 對應條目至「✅ 已完成」。
3. 在 `docs/CHANGELOG.md` 新增條目。
