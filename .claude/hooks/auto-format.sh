#!/usr/bin/env bash
# 自動以 Prettier 格式化剛被 Edit / Write 的 .vue / .ts / .js / .json 檔。
# Hook 透過 stdin 收到 JSON payload，內含 tool_input.file_path。

set -euo pipefail

if ! command -v jq >/dev/null 2>&1; then
  exit 0
fi

payload="$(cat)"
file_path="$(echo "$payload" | jq -r '.tool_input.file_path // empty')"

if [[ -z "$file_path" ]]; then
  exit 0
fi

case "$file_path" in
  *.vue|*.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.json|*.md|*.css|*.html|*.yml|*.yaml)
    ;;
  *)
    exit 0
    ;;
esac

if [[ ! -f "$file_path" ]]; then
  exit 0
fi

repo_root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$repo_root"

if [[ ! -d "node_modules/prettier" ]] && ! command -v prettier >/dev/null 2>&1; then
  exit 0
fi

if [[ -x "node_modules/.bin/prettier" ]]; then
  ./node_modules/.bin/prettier --write --log-level warn "$file_path" >/dev/null 2>&1 || true
else
  prettier --write --log-level warn "$file_path" >/dev/null 2>&1 || true
fi

exit 0
