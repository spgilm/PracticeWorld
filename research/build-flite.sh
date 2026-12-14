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
  -sEXPORTED_RUNTIME_METHODS='["stringToNewUTF8"]' -o "$ROOT/research/output/flite.mjs"
cp COPYING "$ROOT/research/output/FLITE-COPYING"
wc -c "$ROOT/research/output/"*
