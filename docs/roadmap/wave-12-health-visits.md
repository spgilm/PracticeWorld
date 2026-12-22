# Wave 12 · Health visits, my way (items 366–380)

Started December 22, 2026. This is practice in talking and asking. It never names an illness, changes a medicine or gives a dose.

## Stories

Eleven stories under Body and health (`src/stories-care.js`, group `healthtalk`).

| Story | What it is about | Item |
| --- | --- | --- |
| My questions for the doctor | a list, a short visit, and calling later | 366 |
| Two things on Tuesday | moving a visit, a ride that starts at ten, asking about video | 367 |
| What does "take it easy" mean? | asking until it's clear, and saying it back | 368 |
| What I noticed | what you saw, what someone told you, what you don't know | 369 |
| Who comes in with me? | going in alone, a dad who answers for you, what stays private | 371 |
| At the hospital desk | your name, your card, low lights, "tell me first" | 372 |
| I feel worse now | telling the desk that something changed | 373 |
| Going home with a paper | who to call, when to worry, and "I'm not ready" | 374 |
| This bottle looks different | asking before you take it, and someone else's name on it | 375 |
| Stop means stop | your sign, a break, or another day | 376 |
| What's in the cake? | "I don't think so" isn't sure | 377 |

## Hands-on activities

"Health visits, my way" has ten (`src/kits-health.js`): questions for a visit, an appointment letter, clear or not clear, I noticed / I heard / I don't know, who can know what, while I wait, going home from the hospital, is this my bottle, a dentist plan, and safe / ask / leave it.

**Where it hurts (370).** The body map had a list beside the picture already. Now there is also "It's all over", "I'm not sure where" and "I'd rather not say here", each with a card to show.

**Health cards (378).** Each part can be cleared on its own, with Undo. The page says that every part can stay empty and that the card stays on this device.

## Source review (379)

Checked December 22, 2026. The activities that say something about safety link to their source.

| What the app says | Source |
| --- | --- |
| Check your name and the medicine's name on the label; ask if something looks unfamiliar | [MedlinePlus](https://medlineplus.gov/ency/patientinstructions/000766.htm) |
| The same medicine can come in another color or shape, and the pharmacist can tell you | [FDA](https://www.fda.gov/consumers/consumer-updates/fda-pharmacists-help-you-use-medicines-safely) |
| Before you go home: ask who to call, say it back in your own words, ask again if it isn't clear | [AHRQ, Be Prepared to Go Home](https://www.ahrq.gov/sites/default/files/wysiwyg/professionals/systems/hospital/engagingfamilies/strategy4/Strat4_Tool_2b_IDEAL_Booklet_508.pdf) |
| Ask about ingredients away from home; nuts can get in by contact; severe reaction, call 911 | [MedlinePlus, food allergy](https://medlineplus.gov/ency/article/000817.htm) and [nut allergies](https://medlineplus.gov/ency/article/007805.htm) |
| You can say whether family and friends hear about your health | [HHS](https://www.hhs.gov/hipaa/for-individuals/faq/523/can-my-health-care-provider-share-or-discuss-my-health-information-with-my-family/index.html). Someone with a guardian may have other rules, so the app doesn't promise more than "you can say". |

Nobody with a medical license has reviewed these pages.

## Safety checks (380)

`tests/kits.test.js` checks for doses, named illnesses and practice calls to 911, and that a medicine that looks different always leads to the pharmacist before it is taken.
