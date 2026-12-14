# Source inventory

Every production source file is listed below by ownership. Domain and UI contracts are explained in [architecture](ARCHITECTURE.md). All paths are relative to the repository root.

## Shell and shared UI

- [app.js](../src/app.js)
- [ui-utils.js](../src/ui-utils.js)
- [visual.js](../src/visual.js)
- [ui-cartoon.js](../src/ui-cartoon.js)
- [ui-character.js](../src/ui-character.js)
- [dailyart.js](../src/dailyart.js)
- [skillroom.js](../src/skillroom.js)

## Conversation and staff practice

- [data.js](../src/data.js)
- [engine.js](../src/engine.js)
- [life.js](../src/life.js)
- [character.js](../src/character.js)
- [contextplay.js](../src/contextplay.js)
- [learner-dialogue.js](../src/learner-dialogue.js)
- [adventures.js](../src/adventures.js)
- [ui-life.js](../src/ui-life.js)
- [ui-learner.js](../src/ui-learner.js)

## Town and spatial play

- [explore.js](../src/explore.js)
- [spatial.js](../src/spatial.js)
- [downtown.js](../src/downtown.js)
- [roomplay.js](../src/roomplay.js)
- [roomview.js](../src/roomview.js)
- [sceneplay.js](../src/sceneplay.js)
- [ui-explore.js](../src/ui-explore.js)
- [ui-downtown.js](../src/ui-downtown.js)
- [ui-roomview.js](../src/ui-roomview.js)

## Everyday and workplace

- [activities.js](../src/activities.js)
- [workplace.js](../src/workplace.js)
- [world.js](../src/world.js)
- [daily.js](../src/daily.js)
- [kitchen.js](../src/kitchen.js)
- [skillplay.js](../src/skillplay.js)
- [followup.js](../src/followup.js)
- [ui-workplace.js](../src/ui-workplace.js)
- [ui-skills.js](../src/ui-skills.js)
- [ui-followup.js](../src/ui-followup.js)

## Personal and recreational play

- [avatar.js](../src/avatar.js)
- [ui-avatar.js](../src/ui-avatar.js)
- [personal-world.js](../src/personal-world.js)
- [town-leisure.js](../src/town-leisure.js)
- [recreation.js](../src/recreation.js)
- [ui-recreation.js](../src/ui-recreation.js)
- [cafe-play.js](../src/cafe-play.js)
- [ui-cafe-play.js](../src/ui-cafe-play.js)
- [market-play.js](../src/market-play.js)
- [ui-market-play.js](../src/ui-market-play.js)

## Audio

- [audio.js](../src/audio.js)
- [skillsound.js](../src/skillsound.js)
- [dialogue-bank.js](../src/dialogue-bank.js)
- [recorded-voice.js](../src/recorded-voice.js)

## Generated recordings
- [src/dialogue-clips-0.js](../src/dialogue-clips-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-1.js](../src/dialogue-clips-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-2.js](../src/dialogue-clips-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-3.js](../src/dialogue-clips-3.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-4.js](../src/dialogue-clips-4.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-5.js](../src/dialogue-clips-5.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-6.js](../src/dialogue-clips-6.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-7.js](../src/dialogue-clips-7.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-0.js](../src/dialogue-extra-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-1.js](../src/dialogue-extra-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-2.js](../src/dialogue-extra-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-3.js](../src/dialogue-extra-3.js) — generated authored recording shard; preserve exact bytes.

## Entry, styling, tooling
- [index.html](../index.html): shell and explicit script load order.
- [style.css](../style.css): responsive, accessibility and illustrated-theme cascade.
- [scripts/build.js](../scripts/build.js): deterministic static copy and hash manifest.
- [scripts/observe-deployment.js](../scripts/observe-deployment.js): read-only public asset check.
- [scripts/smoke.js](../scripts/smoke.js): reachability check.
- [scripts/generate-dialogue.js](../scripts/generate-dialogue.js): development-only generation; no participant input.
- [workflows](../.github/workflows/): test, deployment observation, voice generation and isolated research.
- [tests](../tests/), [browser-tests](../browser-tests/): Node and Playwright regressions.
- [research](../research/): isolated Flite candidate and notices, not production assets.
