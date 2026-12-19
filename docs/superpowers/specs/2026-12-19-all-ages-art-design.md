# All ages and new art — short design

Date: 2026-12-19. Approved in chat ("Go ahead with it, I trust you").

## Intent
PracticeWorld read as a kids' app. Make it fit adults with IDD of every age, and their staff, without
losing the picture-first support that makes it accessible.

## Decisions
- **Wording:** user-facing "student" labels become all-ages ("Explore the town", "Life practice",
  "Practice real situations"); staff lessons talk about "the person you support". The Education track
  stays as one practice area (adult classes and transition-age learners still need it).
- **Pictures:** My day uses Mulberry Symbols — an open AAC symbol set drawn for adults with learning
  disabilities (CC BY-SA 4.0, attribution in `src/symbols/LICENSE.md`) — with emoji as an automatic
  fallback. Pictures live in `src/symbols/`, which the deployment publishes.
- **Cast:** the shared characters now span ages. Robin, Pat and Drew are older adults; Jamie wears
  glasses; Rosa and Walt join as older adults; Dana uses a communication device. Faces show an age
  look (younger, adult, older).
- **Avatar:** new Age look category, white hair, a walking cane and a communication device on a strap.
- **Scenes with people:** place cards, practice thumbnails and story scenes draw cast members into the
  setting instead of showing empty rooms.

## Approaches considered for pictures
1. Mulberry Symbols (chosen): adult-appropriate, recognizable AAC style, open license, consistent.
2. Hand-drawn SVG set: consistent with the cartoon scenes, but 170+ drawings and slower to recognize.
3. Keep emoji: zero work, but platform-dependent and not an AAC convention.

## Not in this step
Wheelchair users need a seated pose, which the standing character rig cannot draw yet; tracked for a
later art pass along with drawn work-site and clinic backdrops.
