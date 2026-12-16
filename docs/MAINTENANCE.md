# Maintenance guide

PracticeWorld is a static browser application with independent fictional activity models and native HTML controls. Keep changes small enough for another developer to review and test independently.

## Code style

Use two-space indentation, descriptive names and one statement per line. Prefer early returns and named helpers when they clarify a meaningful operation. Keep related code together rather than splitting functions merely to meet a line-count target.

Comments should explain constraints, side effects, unusual browser behavior or the reason for a decision. Do not narrate obvious statements. Use JSDoc for public interfaces and functions whose inputs, results or side effects are not apparent. Write documentation in the present tense; record dated changes and test evidence in CHECKPOINT.md rather than adding a second architecture narrative for each revision.

## State and accessibility

Domain transitions own validation and fictional state. Renderers translate that state into native controls and commit changes through the existing lifecycle: transition, redraw, focus, optional feedback. Keep session ownership in the shell and reset lifecycle in session.js. Preserve scan order, accessible names, refusal, pause, return routes, reduced motion and private draft handling.

Use textContent for participant-supplied text. Decorative SVG is hidden from assistive technology; only allowlisted appearance data may enter SVG markup. Keep generated voice shards and their provenance unchanged unless an audio release explicitly requires edits.

Classic scripts load in dependency order and app.js starts the application last. Preserve CommonJS exports used by the unit suite. New scripts need matching HTML registration and build coverage. Do not introduce a second state store.

## Review and verification

Read the relevant domain, renderer and tests before editing. Distinguish a bug fix from a behavior-preserving refactor and a gameplay change. Check the existing branch before updating a file. Run the unit suite, syntax checks, reproducible build and applicable browser tests. Keep historical assertions intact and record incomplete checks as such.

Use the source and dependency inventories to locate review candidates, not to prove unused bindings. Review CSS in its cascade context, including media queries and specificity. See STYLE_GUIDE.md for the stylesheet index. Do not remove repeated selectors merely because they look similar.

## Performance

Avoid temporary collections and redundant work when doing so makes the implementation clearer. Bound retained state and dispose of audio and animation resources. Visibility caches are valid only for a single traversal. Reuse immutable artwork data, not mutable DOM nodes.

Use the existing repeated browser workload and paired comparison runner described in TESTING.md. Report operation counts separately from latency, and do not infer a memory leak or a persistent speedup from one sample.

## Documentation

Keep README and user-facing help aligned with actual interactions. ARCHITECTURE.md describes current ownership and boundaries; MODULE_REFERENCE.md is the source index; TESTING.md describes reproducible checks; CHECKPOINT.md records verified revisions and results. Update privacy documentation when storage or speech behavior changes.

No real participant testing or clinical certification is implied by automated tests. Do not add paid services, change accounts, deploy manually or use personal data without separate authorization.
