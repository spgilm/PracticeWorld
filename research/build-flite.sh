#!/usr/bin/env bash
set -euo pipefail
# Research only: pin Flite; no third-party browser wrapper or runtime network requests.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
git init -q "$WORK/flite"
git -C "$WORK/flite" remote add origin https://github.com/festvox/flite.git
git -C "$WORK/flite" fetch --depth 1 origin 6c9f20dc915b17f5619340069889db0aa007fcdc
git -C "$WORK/flite" checkout -q FETCH_HEAD
cd "$WORK/flite"
test "$(git rev-parse HEAD)" = 6c9f20dc915b17f5619340069889db0aa007fcdc
printf '%s\n' 'LEXES = cmulex' 'LANGS = usenglish' 'VOXES = cmu_us_slt' > config/practiceworld.lv
emconfigure ./configure --host=wasm32-unknown-emscripten --disable-shared --disable-sockets --with-audio=none --with-lang=usenglish --with-lex=cmulex --with-vox=cmu_us_slt --with-langvox=practiceworld CC=emcc AR=emar RANLIB=emranlib CFLAGS="-O2 -DCST_AUDIO_NONE"
emmake make -C src -j2
emmake make -C lang -j2
LIB="$(find build -type d -name lib -print -quit)"
test -n "$LIB"
mkdir -p "$ROOT/research/output"
emcc "$ROOT/research/flite-bridge.c" -Iinclude -L"$LIB" -lflite_cmu_us_slt -lflite_usenglish -lflite_cmulex -lflite -lm -O2 \
  -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web,worker -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=67108864 -sFILESYSTEM=0 \
  -sEXPORTED_FUNCTIONS='["_malloc","_free","_pw_init","_pw_synthesize","_pw_count","_pw_rate","_pw_channels","_pw_samples","_pw_release"]' \
  -Wl,--trace \
  -o "$ROOT/research/output/flite.mjs" 2>&1 | tee "$ROOT/research/output/linker-trace.txt"
cp COPYING "$ROOT/research/output/FLITE-COPYING"
wc -c "$ROOT/research/output/"*

# Collect evidence only: this directory is not a production distribution.
OUT="$ROOT/research/output"
test -s "$OUT/linker-trace.txt"
# LLVM 15 --trace reports selected input files and archive members.
# Require concrete archive-member evidence, not merely a command line.
grep -E 'libflite[^[:space:]]*\.a\([^)]*\.o\)' "$OUT/linker-trace.txt" > "$OUT/linker-extract.txt"
test -s "$OUT/linker-extract.txt"
# Trace describes pre-optimization linkage, not final symbol retention.
mkdir -p "$OUT/notices"
cp "$ROOT"/research/notices/*.txt "$OUT/notices/"
cp "$ROOT/LICENSE" "$OUT/notices/PRACTICEWORLD-LICENSE.txt"
dpkg-query -W -f='${Package}\t${Version}\n' emscripten > "$OUT/toolchain-packages.tsv"
emcc --version > "$OUT/compiler-version.txt"
cp /usr/share/doc/emscripten/copyright "$OUT/notices/EMSCRIPTEN-PACKAGE-COPYRIGHT.txt"
git -C "$WORK/flite" rev-parse HEAD > "$OUT/flite-source-commit.txt"
# Inventory candidate exceptions for review; do not infer linkage from file names.
find "$WORK/flite" -type f \( -iname '*notice*' -o -iname '*license*' -o -iname '*copying*' \) -not -path '*/.git/*' | sed "s|$WORK/flite/||" | LC_ALL=C sort > "$OUT/upstream-notice-paths.txt"
(
 cd "$OUT"
 find . -type f ! -name SHA256SUMS -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > SHA256SUMS
 sha256sum -c SHA256SUMS
)
printf '%s\n' 'Research evidence only; linked dependency and package notice review required before redistribution.'
