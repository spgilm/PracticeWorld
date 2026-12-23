# Independent local voice research

**History.** The voices in the app today are made with Piper ([credits](../credits.html)). This page is the search that came before.

> Maintenance status, December 14, 2026: this is an isolated research record, not the production voice implementation. Current gameplay uses the existing 197 authored clips and established local speech path. No research distribution or new audio spending is authorized by this cleanup. Historical pending observations below are retained as such; they are not fresh verification.

[Live PracticeWorld](https://practiceworld.onrender.com/)

## Candidate assessment

- Flite: compact deterministic non-neural English synthesis, permissive BSD-like core and explicit exceptions. Pinned upstream source: https://github.com/festvox/flite/tree/6c9f20dc915b17f5619340069889db0aa007fcdc ; license: https://github.com/festvox/flite/blob/6c9f20dc915b17f5619340069889db0aa007fcdc/COPYING . Review the SLT voice files and all applicable notices before redistribution. The upstream documentation shows WebAssembly cross-compilation support.
- wafli v0.1.0: https://github.com/batram/wafli/releases/tag/v0.1.0 demonstrates Flite SLT with Emscripten. Its published wasm is 3,246,684 bytes. Examined repository lists third-party licenses but no explicit license grant for its original wrapper; do not copy its code or redistribute its release.
- eSpeak NG: https://github.com/espeak-ng/espeak-ng is GPL-3.0-or-later. Redistribution requires complying with applicable GPL source and licensing obligations; its compact formant voice is less natural. Existing generated recordings are not distribution of its engine.
- Kokoro/ONNX: natural neural speech with materially larger model/runtime downloads and additional voice/model license review. Defer until low-memory devices and same-origin hosting can be validated.

## Research implementation

The original MIT PracticeWorld C bridge under research/ is not copied to dist. The research workflow builds Flite from its exact commit, with an English SLT voice, and exercises arbitrary original sentences in Node WebAssembly without installed speech voices. PCM is checked for sample count, rate, channels, nonzero peak, and release. The build obtains tools and source in CI only; no user data enters it. No third-party wrapper is bundled. Results pending.

Before production distribution: complete a per-file license/notice review including SLT; pin the toolchain, retain license notices, record binary hashes and size, isolate synthesis in a terminable worker, test real browser WAV/PCM decoding, memory and latency, preserve explicit audio and pause, and prohibit network access from synthesis. A generated binary is not yet a verified browser runtime. No external API or purchase authorized.

## First build evidence and correction
Run 49333941043 compiled a 3,233,273-byte WASM binary using Emscripten 3.1.6~dfsg-7, but Node 22 rejected the generated mixed CommonJS/ES-module loader. This is a failed runtime test, not proof of synthesis. The next revision pins that compiler package and targets web/worker instead of Node; Node smoke supplies the binary explicitly. A research-only module worker, bounded client, WAV output and browser test now exercise arbitrary fictional English text, same-origin asset requests, and cancellation by worker termination. The prototype is excluded from dist. SLT source header and collection license are permissive; full notices and dependency review remain distribution gates.

## Pass 23 runtime correction
Run 49335105772 failed because the pinned Emscripten 3.1.6 runtime did not define stringToNewUTF8. Replaced that helper with an original bounded TextEncoder + malloc + HEAPU8 adapter, explicit NUL, byte erasure and finally-free. Added allocation/encoding regression checks, a 30-second worker request deadline, worker termination on failure and a 64 MiB WASM heap cap. Added real browser warm-engine offline synthesis and memory checks. Research output still excluded from production. Erasing the input allocation does not prove all native copies are erased; worker termination is the privacy boundary.

## Notice review and distribution boundary

The reviewed upstream Flite collection license expressly permits commercial redistribution subject to copyright/notice retention, attribution and marking changes; per-file exceptions remain applicable. The included CMU US SLT registration source carries CMU's permissive 1999–2007 notice. Its generated voice tables fall under the collection license; the voice is not an independently downloaded neural model. Emscripten 3.1.6 offers MIT/NCSA terms; its bundled musl libc is MIT with additional file-level notices, and compiler-rt includes Apache-2.0 with LLVM exceptions and legacy notices. Full upstream notice texts (plus SLT header and Emscripten authors) are retained under research/notices/. The distribution must also retain any applicable Apache-2.0 NOTICE content and additional linked-library notices. No wafli wrapper, Sonic, external neural weights or GPL speech engine is compiled into this candidate.

Sources:
- FLITE-COPYING.txt: https://github.com/festvox/flite/blob/6c9f20dc915b17f5619340069889db0aa007fcdc/COPYING
- EMSCRIPTEN-LICENSE.txt: https://github.com/emscripten-core/emscripten/blob/3.1.6/LICENSE
- MUSL-COPYRIGHT.txt: https://github.com/emscripten-core/emscripten/blob/3.1.6/system/lib/libc/musl/COPYRIGHT
- COMPILER-RT-LICENSE.txt: https://github.com/emscripten-core/emscripten/blob/3.1.6/system/lib/compiler-rt/LICENSE.TXT
- EMSCRIPTEN-AUTHORS.txt: https://github.com/emscripten-core/emscripten/blob/3.1.6/AUTHORS
- SLT-VOICE-NOTICE.txt: https://github.com/festvox/flite/blob/6c9f20dc915b17f5619340069889db0aa007fcdc/lang/cmu_us_slt/cmu_us_slt.c

Remaining release gate: record the actual final linker dependency map and package/runtime notices, including the Apache-licensed grapheme table exception if linked. Check the Ubuntu-patched package notices against these upstream versions. This is an engineering license review, not legal certification. Do not deploy the binary until successful real-browser synthesis, worker cancellation and memory evidence exist. The research notice files are not yet served to participants.

Privacy boundary: no production participant text is sent to the prototype. The worker fetches only static same-origin engine assets. A warm-engine offline test tests synthesis after asset loading; this is not a promise of cold-start offline site availability. Worker termination invalidates the entire synthesis session; the explicit input buffer wipe alone does not guarantee erasure of all intermediate native memory.

## Verified runtime reconciliation — December 14, 2026

Main 7ee21e5d3fa257fa825aa96b2cd92123af04abc5: research run 49342410751 job 151841023281 passed 3 input tests (0 failures/skips), three Node PCM samples and 3 tests each in Chromium and WebKit. WASM 3,233,272 bytes; observed heap 16,777,216 bytes; configured maximum 67,108,864 bytes. Both browsers produced distinct offline outputs of 35,440 and 51,520 bytes with a warm worker. Decoded duration approximately 3.325 seconds, peak approximately 0.677. Production run 49342410654: unit job 151841024246 1188 passed, zero failures/skips; Chromium job 151841023212 153 passed; WebKit job 151841024060 63 passed; live observation job 151841024311 all 20 assets HTTP 200 and matching SHA-256. Earlier production run 49342033951 all jobs successful; older research run 49342034040 still reported in progress at reconciliation. No runtime failure in newer research run. Production release remains blocked by final linker map, actual packaged compiler/runtime notices and binary hash manifest. Warm offline evidence is not cold-start offline support. No production voice changes authorized by this evidence alone.

## LLVM 15 evidence reconciliation

Run 49349520219 passed seven research unit tests but failed because Emscripten filtered -Map. Run 49351523986 passed its unit step but job 151873838253 failed because wasm-ld-15 rejects --why-extract. Commit 06bbc3153846045209b7518f147539e729a3d900 retains --trace and requires actual Flite archive-member references; verification pending. Neither failed run published an artifact. The failed linker invocation lists Flite SLT, usenglish, cmulex and core archives plus Emscripten system libraries; requested inputs are not proof of retained code. Pinned COPYING identifies lang/cmu_grapheme_lex/grapheme_unitran_tables.c as Apache-2.0, University of Illinois at Urbana-Champaign 2008–2012. Current build selects cmulex rather than cmu_grapheme_lex; exclusion remains to be verified. Production run 49351523980 unit job 151873838362 confirmed 1188 passed, zero failures/skips; live job 151873838473 confirmed 20 HTTP 200 exact SHA-256 matches. Browser jobs pending at observation. No production integration or redistribution approval.
