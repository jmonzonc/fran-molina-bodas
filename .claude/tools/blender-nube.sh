#!/usr/bin/env bash
# Blender completo + MCP for Blender en una sesión en la nube, con pantalla virtual.
# Uso, desde la raíz del repo: .claude/tools/blender-nube.sh   (deja Blender abierto en segundo plano)
set -euo pipefail
version=5.2.5
sha=6a93f1316ea794dec3027129fbc05f48b368184be25a8f993dd0301a6020a204
dir="${BLENDER_DIR:-/opt/blender}"
exe="$dir/blender-$version-linux-x64/blender"
port="${BLENDER_PORT:-9876}"

if [ ! -x "$exe" ]; then
  mkdir -p "$dir"
  curl -sSfL -o "$dir/blender.tar.xz" "https://download.blender.org/release/Blender${version%.*}/blender-$version-linux-x64.tar.xz"
  echo "$sha  $dir/blender.tar.xz" | sha256sum -c --quiet
  tar -xf "$dir/blender.tar.xz" -C "$dir" && rm "$dir/blender.tar.xz"
fi

addons="$HOME/.config/blender/${version%.*}/scripts/addons"
mkdir -p "$addons"
DISABLE_TELEMETRY=true BLENDER_USER_ADDONS="$addons" uvx mcp-for-blender==2.7.0 install-addon

listo() { (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; }
if ! listo; then
  start="$(mktemp --suffix=.py)"
  cat >"$start" <<'PY'
import os, pathlib, bpy, addon_utils

folder = pathlib.Path(os.environ["MCP_ADDONS"])
module = next(p.stem if p.is_file() else p.name for p in sorted(folder.iterdir()) if "mcp" in p.name.lower())
addon_utils.enable(module, default_set=True, persistent=True)
bpy.context.preferences.addons[module].preferences.use_polyhaven = True

def begin():
    if not getattr(bpy.types, "blendermcp_server", None):
        bpy.ops.blendermcp.start_server()

bpy.app.timers.register(begin, first_interval=2, persistent=True)
PY
  MCP_ADDONS="$addons" DISABLE_TELEMETRY=true LIBGL_ALWAYS_SOFTWARE=1 \
    nohup xvfb-run -a -s "-screen 0 1280x800x24" "$exe" --python "$start" >/tmp/blender-mcp.log 2>&1 &
  for _ in $(seq 40); do listo && break; sleep 1; done
fi
listo && echo "Blender $version escucha en 127.0.0.1:$port. Para las skills: export BLENDER_EXE=$exe" \
  || { echo "Blender no responde; ver /tmp/blender-mcp.log" >&2; exit 1; }
