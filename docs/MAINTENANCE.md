# Maintenance and contribution guide

## Before editing
1. Fetch main and compare to the last checkpoint; never overwrite another change.
2. Read the feature domain, UI renderer and existing tests together.
3. Distinguish a bug fix, behavior-preserving refactor and new gameplay. Keep changes focused.
4. Keep generated audio shards and provenance JSON intact unless an explicitly authorized audio release requires change.

## Code conventions
Use descriptive names and small functions, two-space indentation for new code, explicit state transitions and early guards. Document ownership and invariants at module level; add function comments for inputs, results, side effects and non-obvious constraints. Explain why a guard exists rather than paraphrasing syntax. Use local helpers for repeated logic, but avoid abstractions that hide a feature's rules. Prefer immutable state updates and bounded arrays. Preserve classic script order and CommonJS exports.

UI must use native controls, authored accessible names and textContent for participant text. Decorative SVG must remain hidden from assistive technology. Preserve existing scan order, pause, focus restoration, exit routes, AAC and reduced motion. CSS changes must preserve specialized game geometry and high-contrast overrides; the cascade contains historical layers, so test before removing selectors.

## Performance
Optimize only measurable or structurally evident redundancy; do not claim latency improvements without measurements. Avoid repeated lookups, unbounded collections, network assets, and repeated computed styles in a traversal. Keep read-only rendering separate from state changes. Generated voice shards are large but intentionally embedded for predictable same-origin audio.

## Documentation and verification
Update the user guide for changed interactions, architecture/module reference for changed ownership, privacy for data lifecycle, testing for new verification and checkpoint for exact results. Keep old evidence in archives; never replace it with unverified counts. Run source syntax, unit, browser, deterministic build and public asset checks. Verify current Render revision separately. If any check is incomplete, state that clearly.

No paid services, manual deploy, account changes, personal data, or clinical certification claims without separate authorization. No real participant testing is implied by CI.

## Renderer extraction and CSS navigation

Move complete function declarations into a dedicated classic script, register it after its domain and before app.js, retain shell state ownership, and do not add top-level initialization. Check every existing accessible name and historical action. The current stylesheet contents map is the navigation index; preserve rule order, specificity and media conditions. A future physical CSS split needs equivalent cascade, build/hosting changes and browser evidence, not merely prettier file boundaries. Keep typed JSDoc for domain inputs/results, renderer side effects, storage and private speech; do not add comments that claim behavior not implemented.

Keep lifecycle operations in session.js and renderer definitions in their feature files. Do not introduce a parallel session store or reorder reset operations without explicit migration tests. For component navigation use STYLE_GUIDE.md; keep the stylesheet's cascade intact. Profile repeated cycles and post-GC snapshots before optimizing based on measured data.

## Venue maintenance checklist
When changing a venue, keep the lifecycle shell responsible for commit/render/focus and use a named room renderer for its presentation. Keep collection rendering read-only. Reuse the domain eligibility helpers for disabled controls; preserve old focus keys, accessible names and DOM order. Keep catalogue order even when counting inventory via a Map. Test replay, empty and full bounds, paused interactions, shared state, reduced motion and mobile widths. Prefer function-level extraction within a classic script when introducing another runtime asset would add no useful isolation. Re-profile before claiming speedups; single-pass counting is a structural improvement, not a measured latency result.
