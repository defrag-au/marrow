#!/usr/bin/env bash
# Build a storybook with the Mac's own compiler: Blood refuses to build its window with Nix's clang,
# whose headers are outside the package. Run it from the workspace. What to build:
# solid.stories.main, or the first argument. Where to: .tmp/stories, or the second. BLOOD names another compiler.
set -euo pipefail
mkdir -p "$(dirname "${2:-.tmp/stories}")"
exec env -u CC -u CPATH -u NIX_CFLAGS_COMPILE -u SDKROOT -u DEVELOPER_DIR PATH=/usr/bin:/bin:/usr/sbin:/sbin \
    "${BLOOD:-$HOME/.blood/bin/blood}" build "${1:-solid.stories.main}" --release -o "${2:-.tmp/stories}"
