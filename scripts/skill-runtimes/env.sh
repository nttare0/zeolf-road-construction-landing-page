# shellcheck shell=bash
# Source this before using the skill runtimes in a shell:
#
#   source scripts/skill-runtimes/env.sh
#
# It puts the venv CLIs on PATH and points the browser at the shared libraries
# it needs when Chromium was seeded from the npm fallback build.

SKILL_RUNTIMES_DIR="${SKILL_RUNTIMES_DIR:-$HOME/.local/share/skill-runtimes}"
case ":$PATH:" in
  *":$SKILL_RUNTIMES_DIR/venv/bin:"*) ;;
  *) export PATH="$SKILL_RUNTIMES_DIR/venv/bin:$PATH" ;;
esac

# Chromium seeded from @sparticuz/chromium links against NSS libraries that are
# unpacked into ~/.local/lib/skill-chromium. Harmless when they are absent.
if [ -d "$HOME/.local/lib/skill-chromium" ]; then
  case ":${LD_LIBRARY_PATH:-}:" in
    *":$HOME/.local/lib/skill-chromium:"*) ;;
    *) export LD_LIBRARY_PATH="$HOME/.local/lib/skill-chromium${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" ;;
  esac
fi

if [ "${1:-}" = "--print" ]; then
  echo "    venv:    $SKILL_RUNTIMES_DIR/venv/bin"
  echo "    browPATH: ${LD_LIBRARY_PATH:-<system default>}"
  command -v graphify   >/dev/null 2>&1 && echo "    graphify: $(command -v graphify)"
  command -v scrapling  >/dev/null 2>&1 && echo "    scrapling: $(command -v scrapling)"
fi
