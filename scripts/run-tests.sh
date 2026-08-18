#!/usr/bin/env bash
#
# Runs every script under test/ as a plain Node process and reports a PASS/FAIL
# summary. The tests are top-level `assert` scripts (no test framework), so the
# contract is simply: exit 0 means pass.
#
# Most tests require("../app/...") — the compiled output — so the tree is built
# first. Set SKIP_BUILD=1 to reuse an existing app/ build.
#
set -u

cd "$(dirname "$0")/.."

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  echo "==> npm run build"
  if ! npm run build; then
    echo "==> build failed, not running tests" >&2
    exit 1
  fi
  echo
fi

shopt -s nullglob
tests=(test/*.js)
shopt -u nullglob

if [ ${#tests[@]} -eq 0 ]; then
  echo "==> no test files found under test/" >&2
  exit 1
fi

log_dir="$(mktemp -d)"
trap 'rm -rf "$log_dir"' EXIT

passed=0
failed=0
failed_names=()

echo "==> running ${#tests[@]} test(s)"
for test_file in "${tests[@]}"; do
  log_file="$log_dir/$(basename "$test_file").log"
  if node "$test_file" >"$log_file" 2>&1; then
    echo "PASS $test_file"
    passed=$((passed + 1))
  else
    echo "FAIL $test_file"
    failed=$((failed + 1))
    failed_names+=("$test_file")
    # Only failures print their output, so a green run stays readable.
    sed 's/^/     | /' "$log_file"
  fi
done

echo
echo "==> ${passed} passed, ${failed} failed, ${#tests[@]} total"

if [ "$failed" -ne 0 ]; then
  for name in "${failed_names[@]}"; do
    echo "==> failed: $name" >&2
  done
  exit 1
fi
