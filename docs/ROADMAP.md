# PracticeWorld roadmap: items 101–200

**Current plan** · [Items 501–1000](ROADMAP-501-1000.md) improve existing activities and tools.

**Continuation:** [items 201–500 — 300 prioritized, acceptance-tested features and improvements](ROADMAP-201-500.md). They were built on December 22, 2026, except for six that need a person. The 100 items below keep their historical status.

**Planned December 22, 2026, and mostly built the same day.** The list of what is done is under [Built so far](#built-so-far). Every item has a build-ready plan in [roadmap/](roadmap/), one file per phase. Items 1–100 are finished except photo sync, which is now item 198. They're in the [archived roadmap](archive/ROADMAP-100-steps-2026-12.md). For what exists today, read [the handoff](PHASE_8_HANDOFF.md). Confirm current main and live status before editing.

**Goal:** make what's there deeper, clearer and faster. The first 100 items made PracticeWorld wide: 151 stories, 10 town places, 29 staff courses and rules for every state. The next 100 make stories react, tie the tools together, cover the parts of adult life that are still missing, and get the code ready to be read by an employer.

**Who visits:** this is still a portfolio project. The likely visitors are potential employers with a few minutes. The app itself is made for adults with IDD and the staff who support them.

## What the review found

These come from reading the code and the live screens on December 22, 2026.

- **The first load is nearly full.** 173 script files, about 1.33 MB, with a limit of 1.40 MB. Little more fits until that changes (194).
- **Two talk boards do almost the same job** (103).
- **There's no search** across activities, and Home is long on a phone (102, 104).
- **The Staff academy looks plainer** than the player side (106).
- **Every story has 6 to 8 steps**, and most have one main path (111).
- **Topics with nothing yet:** voting, scams beyond single messages, passwords and sign-in codes, bank apps, AI and fake pictures, harassment, loss, food labels, subscriptions, changing jobs.
- **The national ethics code for direct support staff was revised in June 2026.** The courses need to be compared with it (181).
- **22 states** still have at least one "couldn't confirm" or "ask your agency" note (189).
- **Known access gaps:** switch scanning skips text boxes, and no real screen reader has been used in tests (191, 192).
- **One GitHub check usually fails on its first run** because the live site isn't ready yet (199).

## Owner decisions that still apply

- Plan first, then build. Work goes straight to main, and tests run in GitHub Actions.
- **Nothing costs money.** No app stores, no custom domain, no paid service.
- Player screens are in English. Staff screens are in four languages.
- Everything is fictional. Real photos come only from the person's device or free sources.
- AccessFlow stays live and untouched.
- Privacy choices are open as long as they're free, and private things stay on the device unless the person turns on sync.

## Free limits every item must respect

| Service | Free allowance | What to know |
|---|---|---|
| Render static site | 5 GB of traffic and 500 build minutes a month | Keep no payment method on the account, so a limit pauses the site instead of billing |
| Supabase Free | 500 MB database, 1 GB files, 5 GB traffic, 2 active projects | Pauses after a week without use. A workflow keeps it awake |
| GitHub Actions | Free for public repositories on standard machines, including Windows and Mac | Needed by 192 |

Checked December 22, 2026. Check again before any service change.

## Rules that stay in place

- Fun never depends on being right. There are no streaks, countdowns, leaderboards or ways to lose.
- Saying no, stopping and asking for help are always good answers.
- Pictures first, plain words, and a grown-up, friendly look.
- Every screen works with a keyboard, a screen reader, switch scanning, reduced motion and Quiet space.
- Health items never give medical advice, count calories or weight, or set body targets.
- No screen asks for a real password, code, card number or Social Security number.

## The 100

### [Phase 11: The first two minutes](roadmap/phase-11-first-two-minutes.md)
101. Guided visit for employers · 102. One search for everything · 103. One talk board · 104. Calmer Home · 105. Smooth moves between places · 106. New look for the Staff academy · 107. Feature pages that preview well · 108. Live project numbers · 109. Short feature clips · 110. One-page project sheet

### [Phase 12: Stories that go deeper](roadmap/phase-12-deeper-stories.md)
111. Stories that remember · 112. Pick how much help · 113. Try it another way · 114. Say it my way · 115. Chapters: Getting around on my own · 116. Chapters: A new friendship · 117. Chapters: My health, my say · 118. Chapters: Speaking up · 119. Practice comes back later · 120. Story maker

### [Phase 13: A town worth exploring](roadmap/phase-13-town.md)
121. A street you can walk · 122. People with their own day · 123. Weather to plan around · 124. My apartment · 125. Faces and hands that match the words · 126. More people like me · 127. Bank and thrift store · 128. Train station and ride service · 129. Town map · 130. The sound of each place

### [Phase 14: Phones, technology and staying safe online](roadmap/phase-14-technology.md)
131. Practice phone · 132. Passwords and sign-in codes · 133. Real or scam? · 134. Fix it: phone and Wi-Fi · 135. Shopping online · 136. Free trials and subscriptions · 137. Bank app · 138. Finding my way with a phone · 139. AI helpers and fake pictures · 140. What I share, and who sees it

### [Phase 15: Health and feeling well](roadmap/phase-15-health.md)
141. Show where it hurts · 142. Visit card and hospital card · 143. Eyes, blood test and vaccine visits · 144. A stay in the hospital · 145. Reading a food label · 146. Move my way · 147. Winding down · 148. My calm plan · 149. Big changes and loss · 150. A better Quiet space

### [Phase 16: Rights, relationships and community](roadmap/phase-16-rights-community.md)
151. Voting practice · 152. I run my meeting · 153. Help me decide · 154. Dating, consent and breaking up · 155. Bullying and harassment · 156. Police and first responders · 157. Family life · 158. Celebrations · 159. Choosing where I live · 160. Write a letter, ask for change

### [Phase 17: Work and money, for real](roadmap/phase-17-work.md)
161. A whole work week · 162. Hands-on job tasks · 163. Five more jobs · 164. See yourself in an interview · 165. Applying online · 166. Telling work about my disability · 167. Moving up, moving on · 168. Pay, from first form to payday · 169. My own small business · 170. A day on the job

### [Phase 18: Play, hobbies and making things](roadmap/phase-18-play.md)
171. Music maker · 172. Paint studio · 173. Jigsaw puzzles · 174. Word and picture games · 175. Play together · 176. Cook it on screen · 177. A garden that keeps growing · 178. Comic maker · 179. A new surprise every day · 180. Pet school and new pets

### [Phase 19: Staff and supporters](roadmap/phase-19-staff.md)
181. The 2026 ethics code · 182. Learning paths · 183. Six health and safety courses · 184. Six everyday support courses · 185. Hard conversations for staff · 186. Watch, then write · 187. Build a teaching plan · 188. Supporter corner · 189. Settle the open state rules · 190. Supervisor's toolkit

### [Phase 20: Access, engineering and version 2](roadmap/phase-20-access-engineering.md)
191. Typing with switches · 192. Tests with real screen readers · 193. Easier to understand · 194. A much lighter first load · 195. Code that's easy to read · 196. Styles in layers · 197. Safer by default · 198. Photos on a second device · 199. Checks that pass the first time · 200. Version 2

## Built so far

101–109, 111–195 and 197–200 (without a GitHub release). The [handoff](PHASE_8_HANDOFF.md) says how they work.

Partly built (two items):

- **189, state rules:** ten states still have a question their official pages don't settle.
- **196, styles in layers:** split by subject, and the dark theme has its own colors. CSS layers are not used, because they would change which rules win.

Dropped by Sean on December 22, 2026: **110**, the one-page project sheet, and the GitHub release part of **200**. Don't make or suggest either.

## Build order

The numbers group items by subject. Build in this order instead, because some items make room for others.

| Round | Items | Why now |
|---|---|---|
| 1. Make room | 194, 199, 181 | The first load is nearly full, the checks should be green, and the ethics code is a facts problem |
| 2. First impression | 102, 104, 106, 103, 101, 105 | What an employer sees first |
| 3. Better stories | 111, 112, 113, 114, 119 | Every later story uses these |
| 4. Showpieces | 120, 125, 131, 133, 162, 171 | The strongest things to demo |
| 5. Adult life | 132, 134–137, 139–143, 145–160 | Fills the biggest gaps |
| 6. Town | 121–124, 126–130, 138 | Ties the places together |
| 7. Chapters | 115–118, 144 | Need the engine, the cards and the letter builder |
| 8. Work and play | 161, 163–170, 172–180 | Any order inside the round |
| 9. Staff | 182–190 | Uses the story engine and the new faces |
| 10. Finish | 191–193, 195–198, 107–110, 200 | Access, clean code, then retake every picture and release |

If time is short, rounds 1 to 4 (20 items) make the biggest difference to a visitor.
