#!/usr/bin/env bash
# Prepara claude-seo en una sesión de Claude Code en la nube.
# Uso, desde la raíz del repo: source .claude/skills/seo/scripts/preparar-nube.sh
_seo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export CLAUDE_SEO_DATA_DIR="${CLAUDE_SEO_DATA_DIR:-$HOME/.local/share/claude-seo}"

# claude-seo rechaza los proxys en 127.0.0.1 si no se nombran; el de la sesión lo es.
if [ -n "${HTTPS_PROXY:-}" ]; then
  _seo_proxy="${HTTPS_PROXY#*://}"; _seo_proxy="${_seo_proxy##*@}"
  export CLAUDE_SEO_TRUSTED_PROXIES="${_seo_proxy%%/*}"
fi

if ! "$_seo_dir/claude-seo" doctor --json | grep -q '"ready": true'; then
  "$_seo_dir/claude-seo" setup >/tmp/claude-seo-setup.log 2>&1
fi

# cdn.playwright.dev está bloqueado en la nube: enlaza el Chromium del contenedor
# con el número de revisión que espera el Playwright de claude-seo.
if ! "$_seo_dir/claude-seo" doctor --json | grep -q '"browser_ready": true'; then
  python3 - "$CLAUDE_SEO_DATA_DIR" <<'PY'
import json, sys
from pathlib import Path

data = Path(sys.argv[1])
spec = next(data.glob(".venv/lib/python*/site-packages/playwright/driver/package/browsers.json"), None)
if spec:
    rev = {b["name"]: b["revision"] for b in json.loads(spec.read_text())["browsers"]}
    linked = 0
    for name, prefix in (("chromium", "chromium-"), ("chromium-headless-shell", "chromium_headless_shell-")):
        source = next((p for p in sorted(Path("/opt/pw-browsers").glob(prefix + "*")) if p.is_dir()), None)
        if source:
            target = data / "ms-playwright" / f"{prefix}{rev[name]}"
            target.parent.mkdir(parents=True, exist_ok=True)
            if not target.exists():
                target.symlink_to(source)
            linked += 1
    state = data / "runtime-state.json"
    if linked == 2 and state.is_file():
        state.write_text(json.dumps({**json.loads(state.read_text()), "browser_ready": True}))
PY
fi
"$_seo_dir/claude-seo" doctor --json
unset _seo_dir _seo_proxy
