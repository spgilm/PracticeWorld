# Stylesheet component map

The runtime uses one stylesheet, style.css. Sections are listed in their exact cascade order below. This pass does not modify declarations, selectors, specificity, media queries or asset loading. Later overrides deliberately refine earlier feature styles. Do not reorder or remove them based on matching names alone.

- 01 · Base layout, typography and native controls
- 02 · Workplace map and illustrated locations
- 03 · Activity, life and exploration layouts
- 04 · Spatial grid and room themes
- 05 · Room tasks, avatars and furniture
- 06 · Audio access and contextual interaction
- 07 · Launcher and picture-mode presentation
- 08 · Optional uncluttered view: guidance remains in DOM and in spoken screen access.
- 09 · Tablet and landscape responsive overrides
- 10 · Scene actions and independent living activities
- 11 · Hands-on selection and destinations
- 12 · Spatial scene: illustrations remain decorative; existing native controls are the hotspots.
- 13 · Audio diagnostic status
- 14 · Optional multi-step rooms: decorative scene behind native accessible controls.
- 15 · Optional repair commands retain native focus, wrapping and touch targets.
- 16 · Shared original character portraits use authored poses without timed animation.
- 17 · Immersive avatar stages. Original SVG backgrounds and full-body characters remain responsive.
- 18 · Perspective room: graphical interaction over the authoritative accessible grid.
- 19 · Subtle conversational gesture; motion is visual feedback, not inferred emotion.
- 20 · Explicit recorded playback is visible beside the platform speech option.
- 21 · Leisure scenes: static, high contrast, responsive; no mandatory animation.
- 22 · Connected town, quiet visual play and keyboard-accessible creative spaces.
- 23 · Original local vector art and preference-controlled visual density.
- 24 · A continuous, illustrated town footpath with an accessible control equivalent.
- 25 · Walkable storefront and consistent room composition.
- 26 · Learner-first play: visible turn ownership, one clear question, large reply targets.
- 27 · PracticeWorld illustrated theme. Native text and interaction semantics stay authoritative.
- 28 · Preserve specialized game controls while carrying the illustrated palette into the full catalogue.
- 29 · Dashboard-first layout based on the illustrated AccessFlow references.
- 30 · Site-wide illustrated visual language: retain the distinct gameplay geometry and states.
- 31 · Hands-on play: touch the object to change the world, with keyboard equivalents.
- 32 · Connected play spaces use the same picture-first cartoon theme.

## Change procedure

1. Find the component and its later overrides; inspect narrow-screen, high-contrast, reduced-motion, simplified/picture and large-text variants.
2. Retain native-control geometry, labels, focus and non-color feedback.
3. Test the same activity at narrow and wide viewports and with accessibility preferences, then run historical browser suites. A future physical split must preserve exact cascade and account for extra asset requests; no speed gain is assumed.

## Venue cross-references
Section 32's connected venues inherit the original illustrated layout (22–23) and later theme refinements (27–31). Review them together before changing a venue selector. The December 16 update added one explanatory comment to section 32 only; removing that exact comment returns the prior file byte-for-byte. Run `node scripts/audit-source.js` for the section offsets and identical rule-line candidates. Candidates are not safe deletions without examining media scope, specificity, fallback ordering and subsequent declarations.

## Parsed cascade review
The previous line-based audit returned zero identical rule-line groups; this does not exclude repeated selectors or rules on different source lines. The new Chromium CSSOM audit traverses each parsed stylesheet and grouping rule, records exact serialized duplicate style rules within the same parent scope, adjacent identical rules and repeated selector candidates. It never mutates the stylesheet. Do not treat matching selectors, or even matching nonadjacent rule text, as safe deletion without checking intervening overrides, media context, specificity and script observations. No declaration or stylesheet byte changed in pass 5.
