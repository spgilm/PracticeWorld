# PracticeWorld engineering roadmap · items 201–500

**Next** · [Items 501–1000](ROADMAP-501-1000.md) improve existing activities and tools.

Planned December 22, 2026, after Sean requested realistic decision trees and a robust portfolio-quality project. **All 300 were worked through on December 22, 2026.** The check marks below say what is done and what still needs a person. Items 1–200 retain their status and owner decisions in [the existing roadmap](ROADMAP.md). The current optional scenario-depth implementation precedes these items; its acceptance requires green CI, live deployment verification and physical-device follow-up for audio.

## Operating plan

- Work in order of dependencies rather than treating the ID as a deadline. Each wave has 15 independent, reviewable items, and all 300 have an observable acceptance criterion.
- Track each item as **planned → implementing → CI verified → deployed → manually verified**, or **blocked/deferred** with a reason. Don't call a feature done from a code diff alone.
- Complete 201–215 first, then 216–245. Mobile, audio, accessibility and privacy regressions are interrupt priorities regardless of number. Content expansion follows graph and accessibility foundations. Performance work is measured before and after.
- Group related finished changes into bounded commits on main. Tests, builds and browser tests use GitHub Actions only. Keep existing assertions, original recorded audio, local/private authored-text separation, direct AAC access, fictional examples, participant autonomy, optional participation, keyboard/switch/screen-reader access, and zero incremental cost.
- Staff-facing content requires English, Spanish, Brazilian Portuguese and Haitian Creole. Native-language or physical-device reviews must be identified as pending until actually completed.
- Do not change AccessFlow, create paid resources, or make a GitHub release (Sean doesn't want one). Do not manufacture certifications, real user outcomes, clinical advice or legal conclusions. Review current official sources before adding consequential safety, health or legal claims.
- Every item must have scope, tests, source/asset impact, accessibility and privacy checks, docs, and a rollback/recovery path where applicable. Update the handoff and record actual CI/live evidence.
- Prioritize by benefit to adults with IDD, reliability, user autonomy, feasibility at zero cost, and portfolio clarity. Do not inflate test counts by duplicating equivalent assertions.

## The order from here (Sean, December 22, 2026)

Sean read the short version of this plan, chose the order, and said to push through all 300. This replaces "in ID order" above. The plain-words version of the whole list is in a Claude doc he has; this file is the one to build from.

1. **Real-life practice:** Waves 9–12 (321–380). He wants all four: living at home, getting around town, relationships and health visits. New situations branch from the start.
2. **Work, phone safety and games:** Waves 13–15 (381–425).
3. **Staff training:** Waves 16–17 (426–455).
4. **Along the way:** what is left of Waves 1–4, and Waves 7 and 18–20. Do each one with the work it belongs to, not as a block of its own.
5. **Last:** Waves 5, 6 and 8 (261–290, 306–320). Sean believes the phone sound is fixed. A real problem he reports still comes first.

## Implementation checkpoint · December 22, 2026

[Wave 1 scenario integrity and ten individualized pilots](roadmap/wave-01-scenario-integrity.md): versioned stories, stable choice names, and a report of every branch. 211–215 came later, with the rest of Waves 1 to 4.

[Wave 2, stories that really branch](roadmap/wave-02-lived-consequences.md): the stories themselves now branch, for 412 of the 431 sources. That page says what each item covers and what is left.

[Wave 3, coming back to a story](roadmap/wave-03-my-stories.md): "My stories", two ways side by side, "My choices so far", what a chapter series remembers, and "What is saved here".

[Wave 4, being understood](roadmap/wave-04-being-understood.md): seven stories about saying it again, showing it, taking time and ending a talk.

[Wave 9, running my home](roadmap/wave-09-running-my-home.md): eleven stories and eleven hands-on activities.

[Wave 10, getting around and joining in](roadmap/wave-10-out-in-town.md): fourteen stories, fourteen hands-on activities, and people in town who remember a finished story.

[Wave 11, getting along](roadmap/wave-11-getting-along.md): twelve stories, twelve hands-on activities, and a calm plan that offers one idea at a time.

[Wave 12, health visits, my way](roadmap/wave-12-health-visits.md): eleven stories, ten hands-on activities, and cards with parts that can be cleared one by one.

[Wave 13, work and money](roadmap/wave-13-work-and-money.md): nine stories, ten hands-on activities, and a page of skills someone has practiced.

[Wave 14, phone and online](roadmap/wave-14-phone-and-online.md): eleven stories and thirteen hands-on activities, with a pretend phone to try settings on.

[Wave 15, games and making things](roadmap/wave-15-games-and-making.md): a café for two, a picture maker, clues, first letters and more ways into old games.

[Waves 16 and 17, staff](roadmap/wave-16-17-staff.md): seven more talks, seven hands-on tasks, sources and reviews, and a shift that remembers.

[Waves 1 to 4, the rest](roadmap/waves-01-04-rest.md): start later, what each choice takes, a journal, and answers in someone's own words.

[Waves 5 to 8, phone, sound, access and look](roadmap/waves-05-08-phone-sound-access-look.md): favorites first, try a look, check the voice, a second try, and where the focus goes.

[Waves 18 to 20, saved things, speed and tests](roadmap/waves-18-20-data-speed-tests.md): the evidence for each item.

[After item 500](roadmap/after-500.md): what only a person can do, what is weak, and what to do next.

**What a check mark means.** 294 items are checked. Each is built, passed all nine jobs in [run 51230680543](https://github.com/spgilm/PracticeWorld/actions/runs/51230680543), and is live at `3b1a81a`. Some were there before this plan, and the wave pages say which. Claude opened a few of the new screens on the live site (the picture maker, the staff tools, one staff task and a story to its end), and the rest only in tests. **Six are not checked** (264, 269, 276, 298, 299, 300): the work is done, and only a person with a phone or a screen reader can finish them. No native speaker has read the translations. [What to do after 500](roadmap/after-500.md) has the rest.

## Backlog

### Wave 1 · Scenario engine and content integrity (201–215)

**Dependency / gate:** Start here; prerequisite for all later story waves.

- [x] **201. Unified graph inventory.** Acceptance: Every authored catalog enumerates stable source IDs, owner, domain, node/edge count and current depth from a reproducible CI report.
- [x] **202. Conditional reachability.** Acceptance: Traverse node plus fact state; reject branches that are structurally reachable but never available in a real play path.
- [x] **203. Graph schema versioning.** Acceptance: Validate versioned scenario documents and refuse unknown versions without corrupting existing sessions.
- [x] **204. Scenario fixtures.** Acceptance: Create reusable small graphs for forks, repairs, convergence, refusal, ambiguous input and stale references.
- [x] **205. Path budget.** Acceptance: Set configurable depth and state limits; report excessive paths without silently dropping choices.
- [x] **206. Choice identity.** Acceptance: Assign stable choice IDs independent of wording or display order; old saved progress stays interpretable.
- [x] **207. Outcome identity.** Acceptance: Give outcomes stable semantic IDs rather than relying on transient presentation labels.
- [x] **208. Fact registry.** Acceptance: Declare typed, bounded fictional facts; detect missing, contradictory and unused facts at authoring time.
- [x] **209. State-aware feedback.** Acceptance: Support explicit conditional consequence text while retaining an unambiguous default.
- [x] **210. Branch coverage ledger.** Acceptance: Produce per-scenario edge, outcome and conditional-state coverage in CI.
- [x] **211. No forced completion.** Acceptance: Automatically verify every scenario has a discoverable stop or defer route at every active decision.
- [x] **212. Revision compatibility.** Acceptance: Keep old recordings and completion metadata readable when a story version changes.
- [x] **213. Story duration estimates.** Acceptance: Derive optional short/medium/long labels from step ranges, never from timers or performance grades.
- [x] **214. Scenario dependency manifest.** Acceptance: Document related tools, vocabulary, illustrations and source recordings for each catalog item.
- [x] **215. Authoring quality checklist.** Acceptance: Require realistic options, consent, repair and consequences at review; record exceptions explicitly.

### Wave 2 · Deeper decisions and lived consequences (216–230)

**Dependency / gate:** Build after graph identity and reachability.

- [x] **216. Immediate vs delayed consequences.** Acceptance: Model the difference between a decision's current response and its later outcome in at least ten pilot stories.
- [x] **217. Multiple reasonable routes.** Acceptance: Add two non-punitive viable choices to every audited decision that currently has a single sanctioned answer.
- [x] **218. Choice trade-offs.** Acceptance: Show time, comfort, cost or effort differences before decisions without steering people toward one lifestyle.
- [x] **219. Multi-step repairs.** Acceptance: Add paths where miscommunication can be corrected after more than one attempt.
- [x] **220. Reversible choices.** Acceptance: Offer an explicit opportunity to change course when the fictional situation allows it.
- [x] **221. Uncertain information.** Acceptance: Add decisions where asking for clarification, waiting or declining is a legitimate choice.
- [x] **222. Context-sensitive refusals.** Acceptance: Respect no, not now and changed minds within stories rather than treating refusal as a failed ending.
- [x] **223. Help escalation.** Acceptance: Distinguish self-directed help, trusted support and authorized staff assistance in consequences.
- [x] **224. Negotiation paths.** Acceptance: Practice proposing a compromise and declining it without forcing agreement.
- [x] **225. Third-party autonomy.** Acceptance: Simulate a second person choosing differently without treating their refusal as an obstacle to overcome.
- [x] **226. Resource limitations.** Acceptance: Introduce realistic fictional constraints such as a closed location or unavailable item, with alternatives.
- [x] **227. Deferred outcomes.** Acceptance: Allow a branch to end with an unresolved question and optional later continuation.
- [x] **228. Contextual recaps.** Acceptance: Summarize selected actions and unresolved questions accurately without evaluative labels.
- [x] **229. Branch comparisons.** Acceptance: Show two voluntarily explored paths side by side, using only authored consequences.
- [x] **230. Scenario quality review.** Acceptance: Sample every catalog's new paths for implausible outcomes, duplicate choices and unsupported safety claims.

### Wave 3 · Multi-session story experience (231–245)

**Dependency / gate:** Depends on scenario identity; opt-in local storage only.

- [x] **231. Optional save point.** Acceptance: Save only approved fictional choice IDs at a user-selected checkpoint; reload resumes that exact state.
- [x] **232. Resume preview.** Acceptance: Display the story and next decision before continuing; allow start over or discard.
- [x] **233. Local scenario journals.** Acceptance: Offer a user-controlled summary of selected authored outcomes, default off and deletable.
- [x] **234. Session expiration.** Acceptance: Expire stale replay checkpoints safely and explain their status without losing other preferences.
- [x] **235. Branch history timeline.** Acceptance: Navigate visited decisions with stable IDs and keyboard support.
- [x] **236. Bookmark a dilemma.** Acceptance: Allow one fictional scenario node to be bookmarked without recording private text.
- [x] **237. Alternate starting points.** Acceptance: Offer shortened practice from a selected challenge with clear missing-context assumptions.
- [x] **238. Cross-chapter facts.** Acceptance: Carry explicitly named fictional flags into later chapters with isolated series namespaces.
- [x] **239. Chapter reset scopes.** Acceptance: Reset one chapter, an arc or all fictional story progress with confirmation.
- [x] **240. Return-to-world links.** Acceptance: Link a scenario outcome back to the appropriate fictional location or routine without duplicate navigation.
- [x] **241. Optional practice sequence.** Acceptance: Let users assemble a short sequence of stories and leave it whenever they choose.
- [x] **242. My-way ending notes.** Acceptance: Allow optional local-only reflection with clear clear/delete controls and no external narration.
- [x] **243. Replay accessibility preferences.** Acceptance: Persist separately the person's help, audio and display choices without coupling them to story success.
- [x] **244. Behavioral consistency tests.** Acceptance: Check expected state after navigating backward, repeating, quitting and reopening a chapter.
- [x] **245. Branch-session privacy audit.** Acceptance: Show which identifiers are stored and confirm no drafted messages or transcripts leave the device.

### Wave 4 · Communication and self-advocacy (246–260)

**Dependency / gate:** Preserve the shared AAC board; do not grade communication.

- [x] **246. Context AAC packs.** Acceptance: Expose optional vocabulary for each story domain without overwriting personal boards.
- [x] **247. Personally relevant phrases.** Acceptance: Allow local custom phrases to be organized by activity with deletion and export support.
- [x] **248. Communication repair scripts.** Acceptance: Practice asking for repetition, clarification or a different format across five everyday contexts.
- [x] **249. Conversation choices without speech.** Acceptance: Offer pointing, typing, gesture and AAC as equal participation options.
- [x] **250. Partner wait time.** Acceptance: Let a practice partner wait for input without counting down or prompting repeatedly.
- [x] **251. Consent to assistance.** Acceptance: Add clear ask-before-help patterns to interactions that currently assume help.
- [x] **252. Direct-person address.** Acceptance: Audit dialogue in supported scenarios so characters address the person, not the supporter.
- [x] **253. Mixed communication modes.** Acceptance: Allow switching among AAC, text and authored selection within the same fictional dialogue.
- [x] **254. False-match recovery.** Acceptance: When own-words matching is uncertain, offer clarification rather than choosing on the person's behalf.
- [x] **255. Explicit message editing.** Acceptance: Provide undo, clear and edit-before-send consistently at every text/AAC composer.
- [x] **256. Conversation exit phrase.** Acceptance: Offer a quick local phrase for ending or pausing a conversation without explanation.
- [x] **257. Role-specific talk boards.** Acceptance: Separate learner and fictional staff vocabulary while keeping the same core AAC access.
- [x] **258. Tone interpretation humility.** Acceptance: Offer several possible meanings for ambiguous tone rather than asserting a person's intent.
- [x] **259. Partner perspective review.** Acceptance: Show what was actually communicated and what remains unknown, without diagnosing emotions.
- [x] **260. AAC regression matrix.** Acceptance: Test 24-token bounds, privacy, direct speech, switching, keyboard, touch, high contrast and focus.

### Wave 5 · Mobile interaction and responsive navigation (261–275)

**Dependency / gate:** Use physical user reports plus simulated 320–480px widths.

- [x] **261. Touch target audit.** Acceptance: Measure primary and secondary targets on narrow phones; repair undersized or overlapping controls.
- [x] **262. One-handed controls.** Acceptance: Keep frequent stop, back and help actions reachable without creating sticky overlays that block content.
- [x] **263. Dialog stacking rules.** Acceptance: Verify nested tools return focus and do not leave invisible modal barriers.
- [ ] **264. Android back behavior.** Acceptance: Use safe in-app back pathways without intercepting browser navigation unexpectedly. **Built. Needs an Android phone.**
- [x] **265. Scroll restoration.** Acceptance: Return to the same list position after closing a detail or scenario.
- [x] **266. Narrow landscape layouts.** Acceptance: Check gaming and training screens at phone landscape sizes with on-screen keyboard visible.
- [x] **267. Large text at 200%.** Acceptance: Prevent clipped text, unscrollable controls and trapped focus when font size is enlarged.
- [x] **268. Safe-area spacing.** Acceptance: Keep headers and action rows visible around notches and system navigation areas.
- [ ] **269. Virtual keyboard handling.** Acceptance: Keep active input and submit/cancel controls accessible when mobile keyboard appears. **Built. Needs an Android phone.**
- [x] **270. Touch gesture alternatives.** Acceptance: Provide native buttons for every drag, swipe, hold or multi-touch interaction.
- [x] **271. Pointer cancellation.** Acceptance: Prevent accidental actions when a finger moves off a control before release.
- [x] **272. Reduced-motion orientation.** Acceptance: Replace motion-dependent direction cues with static arrows and labels.
- [x] **273. Phone chooser density.** Acceptance: Use progressive sections and preserve selected item without an excessive wall of tiles.
- [x] **274. Offline timeout recovery.** Acceptance: When connectivity is weak, offer a retry and clear status without blanking the current page.
- [x] **275. Device smoke checklist.** Acceptance: Maintain reproducible Android Chrome and iOS Safari manual checklists with results marked verified or pending.

### Wave 6 · Audio, voices and inclusive sensory support (276–290)

**Dependency / gate:** Preserve private local speech and the 197 existing recordings.

- [ ] **276. Real Android voice check.** Acceptance: Record manual results for named default, test speech, reload persistence and previously silent buttons. **The page to write on is ready. Needs an Android phone.**
- [x] **277. Voice selection diagnostics.** Acceptance: Show which local voice is selected and whether the engine has reported start/end, without claiming audibility.
- [x] **278. Voice inventory refresh.** Acceptance: Test transient empty lists, delayed inventories, removal and interrupted reload across engines.
- [x] **279. Quiet-first start.** Acceptance: Verify no narration or effects play before the user chooses audio.
- [x] **280. Speech queue ownership.** Acceptance: Prove canceled, stale and overlapping requests never resume unexpectedly.
- [x] **281. Recorded playback interruption.** Acceptance: Check play, pause, seek, replay, backgrounding, resume and failure fallback.
- [x] **282. Rate normalization.** Acceptance: Keep speech speed within supported bounds, and document fallback when an engine ignores it.
- [x] **283. Narration action inventory.** Acceptance: Enumerate explicit authored speech controls across routes and audit every reachable action.
- [x] **284. Private speech inventory.** Acceptance: Verify AAC, typed drafts, notes and custom content never use network/system fallback.
- [x] **285. Voice language verification.** Acceptance: Test supported translated staff voice routes and disclose when only English is available.
- [x] **286. Speaker and word cues.** Acceptance: Match visual speaking indicators and highlighted words to current, not canceled, playback.
- [x] **287. Accessible sound alternatives.** Acceptance: Provide optional visual equivalents to cues that rely on chimes or ambient sounds.
- [x] **288. Per-feature sound controls.** Acceptance: Separate ambience, effects and narration; changes take effect immediately and remain reversible.
- [x] **289. Narration source integrity.** Acceptance: Validate recording manifest, segments, source text hashes and fallback eligibility.
- [x] **290. Audio failure drill.** Acceptance: Simulate unavailable API, stalled start, error after start, no media and offline voice assets without hanging UI.

### Wave 7 · Keyboard, switch and screen-reader access (291–305)

**Dependency / gate:** Preserve native controls; verify real assistive technology where available.

- [x] **291. Focus ownership map.** Acceptance: Document initial focus, return focus and escape behavior for every dialog type.
- [x] **292. Native navigation audit.** Acceptance: Use native button, link, select and input semantics wherever possible.
- [x] **293. Meaningful labels.** Acceptance: Audit icon-only controls and duplicate names; expose context without redundant announcements.
- [x] **294. Switch scan grouping.** Acceptance: Make scan order predictable and offer separate groups for scene actions, choices and help.
- [x] **295. Switch scan recovery.** Acceptance: After a rerender, restore the nearest valid target without auto-activating anything.
- [x] **296. Form scanning.** Acceptance: Cover fields, text editing, radio groups, select options and confirmation paths.
- [x] **297. Screen reader announcements.** Acceptance: Ensure one polite message per relevant state change; suppress repeated or stale updates.
- [ ] **298. TalkBack manual route.** Acceptance: Document an Android TalkBack walkthrough for home, AAC, story and settings. **The walk is written. Needs a person who uses TalkBack.**
- [ ] **299. VoiceOver manual route.** Acceptance: Maintain iOS/macOS walkthroughs, separating automated and physical results. **The walk is written. Needs a person who uses VoiceOver.**
- [ ] **300. NVDA manual route.** Acceptance: Publish a Windows keyboard/screen-reader script with scope and observed findings. **The walk is written. Needs a person who uses NVDA.**
- [x] **301. High contrast semantics.** Acceptance: Check selected, disabled, focus and feedback states using more than hue.
- [x] **302. Color-independent maps.** Acceptance: Provide text-supported map directions and landmarks for every visual route exercise.
- [x] **303. Accessible game boards.** Acceptance: Give coordinate or row/column descriptions and alternative interaction options.
- [x] **304. Accessible media.** Acceptance: Provide captions or text equivalents for all new visual mini-demonstrations.
- [x] **305. Accessibility regression gate.** Acceptance: Fail new code for confirmed critical violations and track any known, disclosed exceptions.

### Wave 8 · Visual design and personalization (306–320)

**Dependency / gate:** Retain adult-respectful cartoon styling.

- [x] **306. Design token inventory.** Acceptance: Document colors, typography, radius, spacing and focus used by all screen families.
- [x] **307. Typography hierarchy.** Acceptance: Make instruction, consequence, choice and navigation text visually distinct at all supported sizes.
- [x] **308. Simpler story outcome screen.** Acceptance: Prioritize outcome, optional follow-up and return; move recap behind disclosure.
- [x] **309. Consistent chooser layouts.** Acceptance: Use the same accessible card spacing and selection feedback across activity libraries.
- [x] **310. Quiet-space appearance.** Acceptance: Offer low-stimulation palette and static visuals without removing necessary information.
- [x] **311. Contrast-safe illustrations.** Acceptance: Preserve essential details in dark and high-contrast themes.
- [x] **312. Adaptive picture/word choice.** Acceptance: Allow optional label density without hiding the accessible name or necessary content.
- [x] **313. Avatar continuity.** Acceptance: Preserve the chosen avatar across every applicable fictional location and chapter.
- [x] **314. Avatar inclusive options.** Acceptance: Expand style, hair, clothing and mobility-aid combinations with neutral labels.
- [x] **315. Pronoun preferences.** Acceptance: Use fictional preferred pronouns where relevant without asking for real identity information.
- [x] **316. Character variety.** Acceptance: Add diverse adult roles, ages and communication preferences without stereotyping.
- [x] **317. Scene reuse guidelines.** Acceptance: Match scene art to the location and decision; avoid decoration unrelated to the context.
- [x] **318. Theme previews.** Acceptance: Preview theme changes before accepting with an accessible reset choice.
- [x] **319. Personal home layout.** Acceptance: Let a person reorder favorite tiles locally without affecting another profile.
- [x] **320. Visual regression catalog.** Acceptance: Capture priority screens in light, dark, contrast, large text and phone layouts; review changes before baseline updates.

### Wave 9 · Independent living scenarios (321–335)

**Dependency / gate:** Fictional daily-life practice, never medical or financial advice.

- [x] **321. Grocery substitution.** Acceptance: Model missing items, budget choices and ingredient uncertainty with optional return or decline.
- [x] **322. Compare grocery receipts.** Acceptance: Practice detecting duplicate fictional charges and asking the store to review.
- [x] **323. Meal planning with preferences.** Acceptance: Offer flexible meal choices respecting dietary preferences without calorie or weight targets.
- [x] **324. Restaurant access planning.** Acceptance: Practice choosing seating, menu formats and communication support.
- [x] **325. Laundry complication.** Acceptance: Practice finding occupied/broken machines, checking labels and making another plan.
- [x] **326. Room organization choices.** Acceptance: Let learners choose where objects go and change the arrangement later.
- [x] **327. Household repair follow-up.** Acceptance: Practice documenting a request, changing an appointment and asking for clarification.
- [x] **328. Apartment walkthrough.** Acceptance: Compare accessibility, layout, cost and personal preferences using fictional listings.
- [x] **329. Shared household decisions.** Acceptance: Explore responsibilities, guests, quiet time and boundaries with multiple acceptable agreements.
- [x] **330. Home supplies planning.** Acceptance: Build a fictional shopping list and adjust when something is unavailable.
- [x] **331. Mail organization.** Acceptance: Sort fictional mail and identify the appropriate trusted contact for questions.
- [x] **332. Daily scheduling conflicts.** Acceptance: Practice moving activities, resting and declining nonessential tasks.
- [x] **333. Personal care preferences.** Acceptance: Practice communication about privacy, timing and consent without collecting real health information.
- [x] **334. Emergency preparedness rehearsal.** Acceptance: Rehearse reading a fictional plan after safety instructions have been reviewed by appropriate authorities.
- [x] **335. Independent-living scenario review.** Acceptance: Verify every new scenario supports informed choice, accessible alternatives and a genuine stop path.

### Wave 10 · Community, travel and civic participation (336–350)

**Dependency / gate:** Focus on safe fictional planning, not current travel or legal advice.

- [x] **336. Multi-stop town trip.** Acceptance: Build a three-location itinerary that changes if one destination is closed.
- [x] **337. Route accessibility choice.** Acceptance: Compare accessible fictional paths, lifts and quieter waiting spaces.
- [x] **338. Wrong-platform recovery.** Acceptance: Practice checking updated signs and asking an appropriate worker.
- [x] **339. Missed connection.** Acceptance: Offer realistic waiting, alternative route and reschedule outcomes without punishing delays.
- [x] **340. Ride booking issues.** Acceptance: Extend incorrect pickup, no-show and cancellation branches with verified fictional confirmations.
- [x] **341. Community event accessibility.** Acceptance: Let users choose seating, quiet areas, duration and optional participation.
- [x] **342. Library account follow-up.** Acceptance: Practice holds, renewals, accessible formats and asking staff.
- [x] **343. Volunteer commitment.** Acceptance: Practice agreeing to a manageable schedule, declining extra shifts and changing availability.
- [x] **344. Public recreation planning.** Acceptance: Compare accessible fictional activities, equipment and costs without performance scores.
- [x] **345. Civic meeting participation.** Acceptance: Practice requesting information, taking a turn or choosing not to speak.
- [x] **346. Voting accommodation rehearsal.** Acceptance: Practice asking for accessible fictional instructions, preserving ballot privacy and linking official resources.
- [x] **347. Community problem-solving.** Acceptance: Explore writing an issue report, asking for alternatives and following up without harassment.
- [x] **348. Service appointment navigation.** Acceptance: Combine transit, arrival, accessible communication and optional rescheduling.
- [x] **349. Weather change planning.** Acceptance: Practice checking official fictional alerts and adapting an outing without encouraging risky travel.
- [x] **350. Community world continuity.** Acceptance: Carry only fictional completed activities and selected preferences into a later town visit.

### Wave 11 · Relationships, boundaries and emotional wellness (351–365)

**Dependency / gate:** No assessment, diagnosis, coercion, streaks or relationship scoring.

- [x] **351. Mutual invitation paths.** Acceptance: Practice making an invitation, receiving a no and changing a plan respectfully.
- [x] **352. Responding to changed consent.** Acceptance: Model accepting a new no or change of mind at any stage.
- [x] **353. Friendship pace.** Acceptance: Practice different contact preferences without rewarding frequent messaging.
- [x] **354. Communication mismatch.** Acceptance: Explore repairing confusion when both people intended something different.
- [x] **355. Personal space in groups.** Acceptance: Practice asking for space, choosing another greeting or leaving.
- [x] **356. Dating plan comparisons.** Acceptance: Practice choosing public meeting arrangements, boundaries and independent travel options.
- [x] **357. Ending a relationship.** Acceptance: Offer respectful language, safe exits and support choices without pressuring reconciliation.
- [x] **358. Family preference conflict.** Acceptance: Practice expressing different wishes and setting boundaries without requiring justification.
- [x] **359. Shared celebration planning.** Acceptance: Let people customize participation, quiet time, gifts and alternatives.
- [x] **360. Responding to bullying.** Acceptance: Offer safe disengagement, trusted support and documented facts with no mandatory confrontation.
- [x] **361. Helping a friend without taking over.** Acceptance: Practice asking what support they actually want.
- [x] **362. Loss and routine changes.** Acceptance: Offer optional remembrance, rest, talking or ordinary activities with no required grief timeline.
- [x] **363. Emotion language cards.** Acceptance: Support self-described feelings, uncertain feelings and a choice not to label them.
- [x] **364. Calm plan flexibility.** Acceptance: Keep multiple coping preferences and allow skipping suggestions without a warning.
- [x] **365. Wellness content review.** Acceptance: Review all scenarios for unsupported therapeutic claims, coercion and stereotypes.

### Wave 12 · Health communication and information navigation (366–380)

**Dependency / gate:** Practice communication only; no personalized treatment recommendations.

- [x] **366. Clinic preparation.** Acceptance: Build an optional fictional question list with AAC and plain words.
- [x] **367. Appointment rescheduling.** Acceptance: Practice conflicting times, accessible transportation and alternative arrangements.
- [x] **368. Unclear health instructions.** Acceptance: Practice asking the authorized professional to explain without inventing dosages.
- [x] **369. Communicating observations.** Acceptance: Distinguish what a learner noticed, what they reported and what is unknown.
- [x] **370. Body-map accessibility.** Acceptance: Add equivalent text/body-region choices, keyboard access and refusal to answer.
- [x] **371. Visit privacy choices.** Acceptance: Practice deciding who can attend, see a card or hear a discussion.
- [x] **372. Hospital arrival preferences.** Acceptance: Practice communicating sensory needs, preferred name and chosen support.
- [x] **373. Waiting room updates.** Acceptance: Practice sharing a change in condition with appropriate staff rather than waiting silently.
- [x] **374. Discharge questions.** Acceptance: Rehearse clarifying fictional written instructions with the appropriate professional.
- [x] **375. Pharmacy communication.** Acceptance: Practice label differences, waiting, incorrect details and asking the pharmacist.
- [x] **376. Dental access.** Acceptance: Practice a stop signal, requesting a break and choosing another explanation.
- [x] **377. Food allergy communication.** Acceptance: Practice asking for reliable ingredient confirmation and choosing not to eat an uncertain item.
- [x] **378. Care card scope.** Acceptance: Make fictional card fields optional, clearly local and removable independently.
- [x] **379. Health-scenario source review.** Acceptance: Require current primary medical guidance for newly asserted safety facts; flag unresolved material.
- [x] **380. Health tool safety tests.** Acceptance: Ensure no diagnosis, medication adjustments, calorie targets, forced disclosure or emergency-call testing.

### Wave 13 · Vocational practice and financial literacy (381–395)

**Dependency / gate:** Fictional simulations only; no individualized investment or legal recommendations.

- [x] **381. Job preference discovery.** Acceptance: Compare task type, noise, schedule, travel and communication needs without assigning a job.
- [x] **382. Accessible application drafts.** Acceptance: Practice fictional forms with clearly dummy information and optional help.
- [x] **383. Interview follow-up.** Acceptance: Add realistic follow-up questions, time to think and declining inappropriate questions.
- [x] **384. Employer scheduling trade-offs.** Acceptance: Practice negotiating a shift that fits the person's other commitments.
- [x] **385. First-week adaptation.** Acceptance: Link onboarding and task changes through remembered fictional choices.
- [x] **386. Workplace accommodations.** Acceptance: Practice requesting one adjustment, reviewing its fit and choosing another.
- [x] **387. Task quality repair.** Acceptance: Rehearse identifying an error, fixing it with guidance and handing over unresolved work.
- [x] **388. Competing priorities.** Acceptance: Model a supervisor request plus a customer request with a choice to clarify priority.
- [x] **389. Supported job coaching.** Acceptance: Practice asking before assistance and fading prompts when the worker requests it.
- [x] **390. Customer service boundaries.** Acceptance: Practice declining unsupported requests and involving authorized coworkers.
- [x] **391. Pay statement comparison.** Acceptance: Use fictional arithmetic and records to identify differences and ask payroll questions.
- [x] **392. Budget planning alternatives.** Acceptance: Compare realistic fictional trade-offs without judgement or financial recommendations.
- [x] **393. Banking literacy.** Acceptance: Practice comparing written fictional fees, receipts and authorized support channels.
- [x] **394. Leaving and starting again.** Acceptance: Practice notice, transition questions, changing plans and choosing next opportunities.
- [x] **395. Vocational progress portfolio.** Acceptance: Allow an optional local summary of fictional skills tried, never claim certification or actual job history.

### Wave 14 · Digital independence and safety (396–410)

**Dependency / gate:** Never ask for real credentials or use external AI with private content.

- [x] **396. Practice phone message inbox.** Acceptance: Add mixed legitimate and suspicious fictional messages that branch on verification.
- [x] **397. Known-contact verification.** Acceptance: Practice separately verifying a message, caller or voice through a known channel.
- [x] **398. App permission choices.** Acceptance: Compare mock camera, microphone, contact and location permission options.
- [x] **399. Sign-in recovery alternatives.** Acceptance: Practice recovery with fabricated details only, including declining questionable requests.
- [x] **400. Accessibility settings lab.** Acceptance: Let users try fictional phone text, captions and voice settings with a reset option.
- [x] **401. Unknown subscription notice.** Acceptance: Practice finding renewal terms, choosing to cancel or review before committing.
- [x] **402. Online checkout clarification.** Acceptance: Compare delivery, conditions and fictional amounts without real payments.
- [x] **403. Privacy-safe photo sharing.** Acceptance: Practice selecting an audience and changing consent before posting.
- [x] **404. Report and block choices.** Acceptance: Explore disengagement, blocking or trusted support in simulated harmful messages.
- [x] **405. AI-generated content evaluation.** Acceptance: Practice verifying factual claims and recognizing uncertainty without implying perfect detection.
- [x] **406. AI draft review.** Acceptance: Compare intended meaning with authored pretend output before choosing to use or discard it.
- [x] **407. Device troubleshooting depth.** Acceptance: Add status-driven branches for safe checks, data preservation and contacting authorized support.
- [x] **408. Fake delivery and support calls.** Acceptance: Add distinct verification routes for the fictional parcel, billing and support requests.
- [x] **409. Device loss rehearsal.** Acceptance: Practice using known official recovery channels without entering actual account information.
- [x] **410. Digital safety data audit.** Acceptance: Confirm mock credentials, contacts and messages are never transmitted or persisted as real identifiers.

### Wave 15 · Games, creative play and connection (411–425)

**Dependency / gate:** Voluntary play; no losses, timers, forced streaks or leaderboards.

- [x] **411. Cooperative café orders.** Acceptance: Practice coordinating two fictional roles with equal opportunities to pause.
- [x] **412. Market stall planning.** Acceptance: Let users plan a fictional stall, choose inventory and adapt to changing demand.
- [x] **413. Accessible music sequences.** Acceptance: Create original user-arranged note patterns with visual and tactile alternatives.
- [x] **414. Picture puzzle variants.** Acceptance: Offer multiple sizes, accessible piece labels and optional hints.
- [x] **415. Story comic branches.** Acceptance: Allow optional alternate endings to user-created comics without cloud submission.
- [x] **416. Painting tool accessibility.** Acceptance: Add adjustable brush sizes and non-drag alternatives.
- [x] **417. Garden seasonal choices.** Acceptance: Change fictional garden conditions while keeping care voluntary and reversible.
- [x] **418. Pet activity preferences.** Acceptance: Offer pet play, rest or observation without penalties for missing sessions.
- [x] **419. Town exploration clues.** Acceptance: Provide optional landmarks and hints rather than hidden required solutions.
- [x] **420. Cooperative turn-taking.** Acceptance: Use clear turns, consent to continue and convenient stopping in two-player local games.
- [x] **421. Creative scene builder.** Acceptance: Combine original props, characters and rooms into a local fictional picture.
- [x] **422. Accessible word practice.** Acceptance: Pair letters, spoken prompts and picture alternatives without reading-level grades.
- [x] **423. Relaxed activity shuffle.** Acceptance: Let users choose another activity or turn off suggestions permanently.
- [x] **424. Game accessibility acceptance.** Acceptance: Audit every new game for keyboard, switch, touch, audio-off and reduced-motion access.
- [x] **425. Creative export privacy.** Acceptance: Export user-created fictional art locally with preview and no automatic public sharing.

### Wave 16 · Staff Academy: practice realism (426–440)

**Dependency / gate:** Training only, not certification; keep four-language support.

- [x] **426. Course graph enrichment.** Acceptance: Review each of 41 course continuations with staff-specific plausible actions and accurate feedback.
- [x] **427. Contextual staff handoff.** Acceptance: Practice incomplete facts, unresolved tasks and source attribution across shifts.
- [x] **428. Consent during support.** Acceptance: Model asking, current consent, withdrawal and noncoercive alternative options.
- [x] **429. Observation vs interpretation.** Acceptance: Compare objective observations, person-reported statements and staff assumptions.
- [x] **430. Documentation repair.** Acceptance: Practice correcting a fictional entry using transparent attribution rather than backdating.
- [x] **431. Communication partner simulation.** Acceptance: Add multiple perspectives and accessible repair methods without interpreting intent as fact.
- [x] **432. Staff role boundaries.** Acceptance: Practice escalating to authorized roles instead of acting beyond training or authority.
- [x] **433. Family communication.** Acceptance: Practice privacy-conscious responses and direct involvement of the person supported.
- [x] **434. Teaching prompt choices.** Acceptance: Practice adjusting or reducing prompts at the learner's request.
- [x] **435. Sensory support scenarios.** Acceptance: Model respecting a break request and not demanding return to the activity.
- [x] **436. Positive support review.** Acceptance: Show how environment, communication and preferences affect choices without diagnosing behavior.
- [x] **437. Incident follow-up.** Acceptance: Separate immediate fictional response from later documentation and authorized reporting.
- [x] **438. Team meeting rehearsal.** Acceptance: Practice supporting the person's own agenda, accessible participation and optional deferral.
- [x] **439. Source freshness register.** Acceptance: Track each course's official source, review date, open questions and reviewer responsibility.
- [x] **440. Training disclaimer consistency.** Acceptance: Ensure assessment scores are voluntary practice and never imply real credentials or competence.

### Wave 17 · Staff Academy: languages and operational tools (441–455)

**Dependency / gate:** Requires native-speaker review before describing translations as validated.

- [x] **441. Translation coverage dashboard.** Acceptance: Report missing, duplicate and stale text keys for all four languages.
- [x] **442. Native review workflow.** Acceptance: Add review status and evidence per language without claiming unperformed review.
- [x] **443. Plain-language review.** Acceptance: Test long training explanations for readability while retaining qualifications and official source links.
- [x] **444. Localized speech preview.** Acceptance: Show intended language, available local voice and fallback limitations before speaking.
- [x] **445. Localized scenario feedback.** Acceptance: Verify conditional variants and every follow-up label at runtime in three translated languages.
- [x] **446. Course navigation persistence.** Acceptance: Retain course/section location while changing language without saving private notes.
- [x] **447. Fictional shift branching.** Acceptance: Add consequences to shift decisions rather than relying solely on a final score.
- [x] **448. Shift documentation artifact.** Acceptance: Preview a fictional handoff summary showing selected actions and open questions.
- [x] **449. Teaching plan iterations.** Acceptance: Rehearse changing a goal or approach based on the person's preference without silently overwriting versions.
- [x] **450. Observation replay tools.** Acceptance: Provide independent replay and static transcript views without countdowns.
- [x] **451. Supervisor review simulation.** Acceptance: Practice supportive coaching and documenting agreed follow-up without staff surveillance.
- [x] **452. Learning path flexibility.** Acceptance: Offer optional order, skip and revisit without automatic certification.
- [x] **453. State source discrepancy log.** Acceptance: List unresolved state rule questions, known dates and official source URLs without invented answers.
- [x] **454. Staff data separation.** Acceptance: Audit that training exports and fictional notes cannot enter participant cloud sync accidentally.
- [x] **455. Academy accessibility evidence.** Acceptance: Maintain keyboard, screen reader, four-language, layout and audio verification for every major tool.

### Wave 18 · Privacy, persistence and user control (456–470)

**Dependency / gate:** Zero paid services; local-first; real participant data not appropriate for demo.

- [x] **456. Data classification inventory.** Acceptance: Classify every local key, memory state and cloud field as authored, preference or private.
- [x] **457. Storage schema versions.** Acceptance: Add versioned validation, migration and known-field stripping across local settings.
- [x] **458. Profile isolation audit.** Acceptance: Prove switching profiles cannot expose another profile's draft, preferences or reflection.
- [x] **459. Private draft lifecycle.** Acceptance: Define discard, clear, reopen and reload behavior and verify each editor.
- [x] **460. Storage quota recovery.** Acceptance: Handle full or denied storage gracefully without losing the active session.
- [x] **461. Backup schema validation.** Acceptance: Reject corrupted, oversized and unknown-version imports before modifying any data.
- [x] **462. Backup conflict preview.** Acceptance: Show which settings would change and require explicit confirmation before replacing.
- [x] **463. Selective local export.** Acceptance: Allow users to choose data categories and preview what will leave the browser.
- [x] **464. Deletion confirmation scopes.** Acceptance: Remove a selected category or profile without deleting unrelated data.
- [x] **465. Sync opt-in transparency.** Acceptance: Explain data categories and network destination before enabling optional sync.
- [x] **466. Sync collision handling.** Acceptance: Reconcile conflicting fictional preferences without silently replacing a newer local edit.
- [x] **467. Account-free parity.** Acceptance: Test every learner feature with no account, guest disabled and no network.
- [x] **468. CSP regression.** Acceptance: Keep strict CSP intact and test script injection, unsafe URLs and unexpected remote assets.
- [x] **469. Dependency threat review.** Acceptance: Maintain a short dependency ledger, version pinning and reason for each dependency.
- [x] **470. Privacy evidence report.** Acceptance: Publish reproducible tests for private text, photos, exports, voice routing and telemetry absence.

### Wave 19 · Offline, performance and architecture (471–485)

**Dependency / gate:** Measure before optimizing; preserve behavior and first-load budget.

- [x] **471. Lazy adventure group.** Acceptance: Load adventure domain and renderer only when opened; compare first-load bytes.
- [x] **472. Lazy town leisure group.** Acceptance: Keep launch metadata eager and load heavy leisure logic only when needed.
- [x] **473. Lazy sticker book.** Acceptance: Keep awards functional but defer the book renderer until opening.
- [x] **474. Scenario catalog partitions.** Acceptance: Split the curated depth content by domain when measurements show benefit. **Measured, and not split: it would not help yet.**
- [x] **475. Startup resource inventory.** Acceptance: Record request count, raw/gzip bytes and time to usable home on a clean visit.
- [x] **476. Phone startup benchmark.** Acceptance: Measure repeated cold and warm simulated mobile runs with median and spread.
- [x] **477. Long-session memory profile.** Acceptance: Compare repeated story, dialog and game cycles for retained state/listener growth.
- [x] **478. Audio listener cleanup.** Acceptance: Verify closed dialogs release callbacks and cancel active speech.
- [x] **479. DOM mutation profile.** Acceptance: Identify redundant rerenders and preserve focus while removing verified unnecessary work.
- [x] **480. Image loading strategy.** Acceptance: Defer nonessential art, size assets and prefetch only when justified.
- [x] **481. Service worker version recovery.** Acceptance: Test cache upgrades, interrupted offline update and rollback without stale mixed revisions.
- [x] **482. Offline scenario coverage.** Acceptance: Verify all cached curated follow-ups work without internet after offline pack completion.
- [x] **483. Bundle size budgets.** Acceptance: Set measured budgets per lazy group and fail unexpected regressions with actionable diagnostics.
- [x] **484. Module ownership map.** Acceptance: Document dependencies and split large modules by responsibility rather than line count alone.
- [x] **485. Architecture benchmark report.** Acceptance: Compare before/after repeated measurements and disclose inconclusive or negative optimizations.

### Wave 20 · Testing, reliability and portfolio evidence (486–500)

**Dependency / gate:** Build release confidence without requiring a real user base or spending money.

- [x] **486. Graph property tests.** Acceptance: Automatically generate valid and invalid small graphs to challenge transition invariants.
- [x] **487. Full branch smoke traversal.** Acceptance: Visit representative paths from every renderer, not just scenario graph units.
- [x] **488. Browser state matrix.** Acceptance: Run core workflows in Chromium and WebKit with touch, keyboard and reduced motion.
- [x] **489. All-route navigation audit.** Acceptance: Fail unreachable route inventory entries and report exact routes and conditions.
- [x] **490. Inner-tab geometry audit.** Acceptance: Check opened dialogs and all tabs at 320, 360, 768 and 1280 widths.
- [x] **491. Dialog leak regression.** Acceptance: Repeat nested opening/closing and assert no abandoned modal or active speech.
- [x] **492. Fictional data integrity tests.** Acceptance: Verify IDs and references across town, stories, goals, routines and training catalogs.
- [x] **493. Original-recording preservation.** Acceptance: Track recording count and source hashes; avoid regenerating or removing unmodified content.
- [x] **494. CI reliability classification.** Acceptance: Separate infrastructure retries from real assertion failures and retain failure logs.
- [x] **495. Deploy revision proof.** Acceptance: Verify live revision and manifest hashes match the checked main commit before calling a change live.
- [x] **496. Live smoke checklist.** Acceptance: Check homepage, named audio, story follow-up, AAC and staff course after deployment.
- [x] **497. Portfolio demonstration script.** Acceptance: Prepare a concise optional tour showing accessibility, branching, offline and privacy features.
- [x] **498. Engineering case study.** Acceptance: Explain the architecture, trade-offs and measured evidence without fabricating usage or employer outcomes.
- [x] **499. Release readiness checklist.** Acceptance: Require green checks, accessibility evidence, privacy review, deployment proof and human approval where reserved.
- [x] **500. Next roadmap review.** Acceptance: Review completed items, remaining gaps and test evidence, then prioritize a new backlog without claiming real-world validation.

## Reporting template

For each completed item record ID, commit SHA, tests added or preserved, CI run and conclusion, live revision, device/access evidence, any manual review still pending, cost impact, and the next unblocked item. Never mark physical or native-language verification as complete based solely on simulated browser checks.
