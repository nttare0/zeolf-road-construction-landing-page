#!/usr/bin/env bash
# Smoke-test every skill runtime. Exits non-zero if any check fails.
#
#   ./scripts/skill-runtimes/verify.sh

set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=/dev/null
. "$HERE/env.sh"

pass=0; fail=0
check() { # name, command
  if out="$(eval "$2" 2>&1)"; then
    printf '  \033[32mPASS\033[0m  %-22s %s\n' "$1" "$(echo "$out" | tail -1 | cut -c1-70)"
    pass=$((pass+1))
  else
    printf '  \033[31mFAIL\033[0m  %-22s %s\n' "$1" "$(echo "$out" | tail -3 | tr '\n' ' ' | cut -c1-110)"
    fail=$((fail+1))
  fi
}

echo "Skill runtime smoke tests"
check "graphify CLI"   'graphify --version'
check "graphify extract" 'tmp=$(mktemp -d); printf "def f():\n    pass\n" > "$tmp/a.py"; cd "$tmp" && graphify extract . >/dev/null && test -s "$tmp/graphify-out/graph.json" 2>/dev/null || test -s "$tmp/a.py/graphify-out/graph.json"'
check "scrapling CLI"  'scrapling --version'
check "scraping (http)" \
  'f=$(mktemp -d)/p.html; printf "<h1 id=t>hi</h1>" > "$f"; python -c "import sys; from scrapling.fetchers import Fetcher; r=Fetcher.get(\"file://\"+sys.argv[1]); print(r.css(\"#t::text\").get())" "$f"'
check "scrapling stealth" \
  'f=$(mktemp -d)/p.html; printf "<h1 id=t>hi</h1>" > "$f"; python -c "import sys; from scrapling.fetchers import StealthyFetcher; r=StealthyFetcher.fetch(\"file://\"+sys.argv[1], headless=True, timeout=60000); print(r.css(\"#t::text\").get())" "$f"'
check "playwright python" \
  'python -c "from playwright.sync_api import sync_playwright; p=sync_playwright().start(); b=p.chromium.launch(headless=True,args=[\"--no-sandbox\"]); print(\"chromium\", b.version); b.close(); p.stop()"'
check "playwright png" \
  'python -c "import tempfile,os; from playwright.sync_api import sync_playwright; p=sync_playwright().start(); b=p.chromium.launch(headless=True,args=[\"--no-sandbox\"]); pg=b.new_page(); pg.set_content(\"<h1>x</h1>\"); f=os.path.join(tempfile.mkdtemp(),\"s.png\"); pg.screenshot(path=f); print(os.path.getsize(f),\"bytes\"); b.close(); p.stop()"'
check "playwright MCP" 'playwright-mcp --version'
check "MCP chromium launch" \
  'python - <<"PY2"
import json, os, subprocess, sys, time
chrome = os.path.expanduser("~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome")
p = subprocess.Popen(["playwright-mcp", "--headless", "--isolated", "--executable-path", chrome],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
msgs = [
 {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"verify","version":"1"}}},
 {"jsonrpc":"2.0","method":"notifications/initialized"},
 {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"browser_navigate","arguments":{"url":"about:blank"}}},
]
for m in msgs: p.stdin.write(json.dumps(m) + "\n")
p.stdin.flush()
deadline = time.time() + 25
ok = False
while time.time() < deadline:
    line = p.stdout.readline()
    if not line: break
    try:
        if json.loads(line).get("id") == 2: ok = True; break
    except Exception: pass
p.terminate()
print("navigate ok" if ok else "no response for id 2")
sys.exit(0 if ok else 1)
PY2'

echo
printf '  %d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
