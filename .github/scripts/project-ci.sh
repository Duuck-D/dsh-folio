#!/usr/bin/env bash
# Run from a disposable checkout. Verification never rebuilds release assets.
set -euo pipefail
cd "$(dirname "$0")/../.."
unset VCP_TEST_TARGET
export NO_COLOR=1
mode=${1-}
assets=${2-}
case "$mode:$#" in
  source:1|ci:1) ;;
  build:2|verify:2)
    [[ $assets == /* && ! -L $assets ]] || { echo '请提供独立的附件目录绝对路径' >&2; exit 2; } ;;
  *) echo 'usage: bash .github/scripts/project-ci.sh source|ci|{build|verify} /absolute/assets' >&2; exit 2 ;;
esac

tmp=$(mktemp -d "${TMPDIR:-/tmp}/dsh-folio-ci.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT
# Node exits successfully for skipped tests. Preserve its log and fail closed.
checked_tests() {
  "$@" 2>&1 | tee "$tmp/tests.log"
  if grep -Ei '(^|[[:space:]])(skipped|cancelled|todo) [1-9][0-9]*$|# (SKIP|TODO)([[:space:]]|$)' "$tmp/tests.log"; then
    echo '测试存在跳过、待办或取消项' >&2
    exit 1
  fi
}
# The Reader's full-screen Chinese paragraph requires real CJK glyph metrics.
# Keep the font in the job's private XDG tree, including when apt has no lists.
linux_fonts() {
  [[ ${GITHUB_ACTIONS:-} == true && ${RUNNER_OS:-} == Linux ]] || return 0
  local family='Noto Sans CJK SC' dir="$tmp/fonts"
  if [[ $(fc-match -f '%{family[0]}' "$family:lang=zh-cn") != "$family" ]]; then
    mkdir -p "$dir/lists/partial" "$dir/cache"
    (
      cd "$dir"
      # Use Ubuntu's signed archive and a job-local index. No sudo or host writes.
      echo 'deb [signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] https://archive.ubuntu.com/ubuntu noble main universe' > ubuntu.list
      local apt_opts=(-o "Dir::Etc::sourcelist=$dir/ubuntu.list" -o Dir::Etc::sourceparts=-
        -o "Dir::State::lists=$dir/lists" -o "Dir::Cache=$dir/cache" -o Acquire::Languages=none -o Acquire::Retries=3)
      apt-get "${apt_opts[@]}" update -qq
      apt-get "${apt_opts[@]}" download fonts-noto-cjk
      dpkg-deb -x fonts-noto-cjk_*.deb extracted
    )
    export XDG_DATA_HOME="$dir/extracted/usr/share"
    fc-cache -f "$XDG_DATA_HOME/fonts"
  fi
  fc-match 'sans-serif:lang=zh-cn:charset=6b63'
  [[ $(fc-match -f '%{family[0]}' "$family:lang=zh-cn:charset=6b63") == "$family" ]] ||
    { echo 'Ubuntu runner 未加载 Noto Sans CJK SC，无法验证中文阅读布局' >&2; exit 1; }
}
source_checks() {
  # npm ci and the build both write to the checkout.
  local web="${DSH_HOME:-$HOME/.dsh}/profiles/web/node_modules"
  if [[ . -ef $web/dsh-folio ]]; then
    echo '禁止在日用 DSH Web 的链接目标执行构建' >&2
    exit 1
  fi
  node .github/scripts/check-source.mjs
  checked_tests node --test .github/scripts/check-source.test.mjs
  linux_fonts
  npm ci --no-audit --no-fund
  npm ci --prefix tests/browser --no-audit --no-fund
  # Compare before writing so a stale checked-in asset cannot pass unnoticed.
  npm run build -- --rebuild
  npm run verify
  checked_tests npm run test:all
  checked_tests node --test .github/scripts/windows-report.test.mjs
  python3 -IB scripts/test_release_assets.py
}
verify_assets() {
  python3 -IB scripts/release-assets.py verify --ref HEAD "$assets"
  python3 -IB scripts/extract-assets.py "$assets" "$tmp/unpacked" "$(node -p "require('./package.json').version")"
}
case $mode in
  source) source_checks ;;
  ci|build)
    source_checks
    git diff --exit-code HEAD -- .
    if [[ $mode == build ]]; then
      python3 -IB scripts/release-assets.py build --ref HEAD "$tmp/assets"
      mkdir -p "$assets"
      [[ -z $(ls -A "$assets") ]] || { echo '附件目录必须为空' >&2; exit 1; }
      cp "$tmp"/assets/* "$assets/"
      verify_assets
    fi
    ;;
  verify) verify_assets ;;
esac
