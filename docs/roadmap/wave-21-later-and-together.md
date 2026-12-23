# Wave 21 · Getting older, living together, helping, and my staff

December 23, 2026. The next step after [item 500](after-500.md): parts of adult life the 311 stories didn't cover yet. All people, places and numbers are made up.

## Stories (39, in five groups)

| Group | Stories | File |
| --- | --- | --- |
| Getting older, my way | Small print, a loud TV, heavy boxes, retiring, a cane, "sweetie", a burned pot, up at night | `src/stories-years.js` |
| Living with someone | Should we? What the team thinks, who pays, two couches, the light at night, an hour alone, guests, and ending it | `src/stories-years.js` |
| I'm the one who helps | A fall, a new coworker, a sick neighbor, a secret, too many favors, a cat, a stranger with a map, a seizure | `src/stories-support.js` |
| Me and my staff | A goodbye, a new face at the door, nobody came, asking for someone else, a phone, "Are we friends?", a loan, my plan | `src/stories-support.js` |
| When a message goes wrong | Not delivered, wrong person, sharing a screen, a fake virus warning, a busy group, an update, a talk app that won't open | `src/stories-messages.js` |

Each has three or more endings, at least one answer that can go another way, and its own later scene in `src/scenario-depth.js`. Four are about hard things (`quiet`): an ending at home, a secret about being hurt, a seizure and asking for someone else in the shower. The app never offers those by itself.

## Hands-on activities (twelve)

- **Living together and getting help** (a new tile on the Skills page): who pays for what, two homes into one, what staff may and may not do, a plan for when nobody comes, Casey's list for the cat, questions for a new helper, and a goodbye card (`src/kits-support.js`).
- **Health visits:** a seizure step by step, and a card that says what helps someone see and hear.
- **Work:** keep working, work less, or stop.
- **Phone and online:** real warning or a trick, and a paper card for when a phone or talk app is off.

## Staff side (three courses, 44 in all)

| Course | What it covers | Goes with |
| --- | --- | --- |
| Helping with someone's money | Count together, receipts the same day, never borrow, payees, missing money | "Can you lend me twenty?" |
| When staff change | Telling the person first, a goodbye their way, a list in their words, no empty promises | "My favorite staff person is leaving" |
| Supporting two people who live together | Two plans, two sets of private facts, knocking, arguments, benefits | The eight stories about living with someone |

Each has a branching scene, a quick check, a later scene, a glossary word and links to the ethics code. The texts are in `src/staff-courses-life.js`. The three languages are in `src/staff-lang-life.js`, and no native speaker has read them yet.

## Where the facts come from

Read on December 23, 2026.

| Fact | Page |
| --- | --- |
| Stay, look at the time, on the side, nothing in the mouth, 911 after five minutes or for a second seizure | [CDC: first aid for seizures](https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html) |
| After a fall: stay still for a moment, check for an injury, get up slowly with something sturdy | [NIA: falls](https://www.nia.nih.gov/health/falls-and-falls-prevention/falls-and-fractures-older-adults-causes-and-prevention) |
| Forgetting things now and then is common. Getting lost, or trouble that goes on, is a reason to see a doctor | [NIA: memory](https://www.nia.nih.gov/health/memory-loss-and-forgetfulness/memory-problems-forgetfulness-and-aging) |
| People seem to mumble, or the TV has to be louder: ask for a hearing test | [NIA: hearing loss](https://www.nia.nih.gov/health/hearing-and-hearing-loss/hearing-loss-common-problem-older-adults) |
| Someone who gets SSI has to report it when someone moves in or out | [Social Security](https://www.ssa.gov/blog/en/posts/2026-10-01.html) |
| A real warning never asks you to call a number | [FTC: tech support scams](https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams) |
| A payee can't mix the person's money with other money, and keeps receipts | [Social Security: guide for payees](https://www.ssa.gov/pubs/EN-05-10076.pdf) |
| Average turnover of direct support staff was 37% in 2024 | [National Core Indicators](https://idd.nationalcoreindicators.org/wp-content/uploads/2025/12/SotW-IDD-2024-At-a-Glance-ACCESSIBLE.pdf) |

That staff may not borrow money from people they support is a rule of agencies and of most states. The stories say it plainly, and "Me and my staff" sends someone to the agency, a coordinator or the state's hotline.

## Checked by

The rules for every story and activity (`tests/job-community.test.js`, `kits.test.js`, `scenario-depth.test.js`, `one-pronoun.test.js`), and the all-screen checks through `browser-tests/routes.js`. The new stories are read by the device's own voice, like most stories (only 68 have a recording). Nobody with a disability and no clinician has read them.
