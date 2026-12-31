# Accessibility report · December 23, 2026, with changes to December 28

This is a self-check against WCAG 2.2 levels A and AA. **It is not a claim of conformance.** Nobody outside the project has audited the app, and people with IDD, switch users and screen reader users have not tested it yet. That testing matters more than anything below.

## How it was checked

| Check | What it covers | Where |
|---|---|---|
| axe on every screen | All A and AA rules axe can test, on every page, game tile, tool and dialog the app can open by itself, at phone size. The app supplies the list, so new screens are added without editing the test. | `browser-tests/axe-all.spec.js`, `browser-tests/routes.js` |
| Contrast in the high-contrast theme | axe's contrast rule on the same screens | same file |
| Keyboard on every screen | The Tab key reaches every control, the outline shows, and nothing covers the control in use. Also checked at laptop size zoomed to 200% in the audit. | `browser-tests/access-everywhere.spec.js` |
| Small phone and larger text | At 320 pixels, with and without Larger text: no sideways scrolling and no split words on any screen. Larger text makes all text larger. | same file |
| Every theme | Contrast on every screen in the calm and dark themes. The dark theme has real colors of its own, so axe and the contrast check read it directly. | same file, `browser-tests/access-kit.js` |
| Sizes | Controls at least 44 by 44 pixels, words at least 13 pixels | same file |
| Color math | High-contrast text at least 7 to 1. Standard text at least 4.5 to 1 on every tile color. Scan colors stay apart with three kinds of color blindness. | `tests/contrast.test.js` |
| Text spacing and overflow | No button text leaves its box on a phone, with spacing wider than WCAG asks for. No word is split across lines on any screen, on a phone or a laptop, on any tab. | `browser-tests/layout-sweep.spec.js` |
| Keyboard, focus, switches, dwell | Focus moves and returns, shortcuts, one-switch and two-switch scanning, dwell | `browser-tests/access-phase10.spec.js`, `browser-tests/access-controls.spec.js` and the feature tests |
| Plain language | Player text averages 12 words a sentence or fewer, and none is over 20 | `tests/plain-language.test.js` |
| Pictures of key screens | 46 pictures in the standard, dark and high-contrast themes | `browser-tests/screens/` |
| Trips in pictures | Every step of every trip drawn without a browser, for a player who stands, uses a wheelchair or power chair, a walker or a guide dog: touch areas big enough, words that fit, nobody's face, talk board, device, walker or chair covered | `scripts/draw-steps.js`, `tests/draw-steps.test.js` |

### December 21 pass

The first full sweep opened 91 screens and found one serious problem: the talk board used a grid role without rows. A second pass went one step inside 31 activities and found one more: "Camera off" was black on dark blue in the high-contrast theme. Both are fixed.

Photographs of every screen at phone and laptop size then showed problems axe can't see, also fixed: the chore chart's first column collapsed to one letter a line on phones, choice bars stacked so high that they pushed the activity off the screen, form labels ran into their boxes, wide scenes cut off people's heads, dialogs stayed light in the dark theme, the Staff academy opened scrolled past its language and state choices, and the new-sticker card covered a third of a phone. A test now fails when any word is split across two lines.

### December 22 pass

The "Accessibility audit" workflow (`scripts/access-audit.js`) opened every screen by keyboard, zoomed, with larger text, in each theme and in a Windows contrast theme. It found these, all fixed and now covered by tests:

- After each action in a game, the keyboard jumped to the page title. It now stays on the control, and what changed is announced (`src/keep-place.js`).
- Messages were not heard while a dialog was open, because an open dialog hides the rest of the page from screen readers. They are now also said inside the dialog.
- The sticker card could cover the control in use. Controls now scroll clear of it, Escape closes it, and closing it returns to where the person was.
- Larger text left some sizes behind and was forgotten after a reload. Motion and scenery choices were forgotten too.
- On the smallest phones, words split in tabs, cards and the top buttons.
- Week tables had 29 pixel boxes on a phone. They now show one day at a time.
- Main buttons in the calm theme had a contrast of 2.6 to 1. Some pictures were negatives in the dark theme.
- Each screen now has its own page title, and table headings say whether they name a row or a column.

One result was a false alarm: axe reported dark theme headings at 1.3 to 1 because the dark theme was a color filter then, and axe can't see a filter. Since December 22 the dark theme has its own colors, so this can't happen again.

### December 23 pass

Every screen and every tab (524 views) was photographed in three looks: a phone, a phone with larger text, and a laptop. A script pressed every button. Then the pictures were looked at one by one. All of this is fixed:

- **Larger text** made tabs one to a row, put list pictures on a line of their own, made "Answer" and "Decline" fill the screen, and left window titles smaller than the headings under them.
- **Tabs and buttons** had their widths set in some 35 places. Words were split ("Recyclin-g", "appointmen-t") and long answers became towers of five short lines. One style file now lays out all of them.
- **Seven buttons did nothing and didn't say why**, such as "Say it" with no words picked. They say why now.
- **"Return to town" failed** on 16 screens when someone came from search or a link, and the avatar editor couldn't be closed when it was opened twice.
- **A new sticker** showed up behind the window it was earned in.

### December 24 to 28: trips in pictures

Thirty-five situations, such as a bus ride or the laundromat, are now one big picture to touch. Each part that can be touched also has a button beside the picture, for a keyboard, a switch or eye gaze; focusing a button outlines its part of the picture, and the browser tests check that the outlined part is the one the button names. The touch areas are at least 44 pixels, and their words keep a margin inside them. **Focus the picture**, **Read the sign**, **Show what changed**, **What the symbols mean** and **Close view** change only what the picture shows, so someone with low vision can see one part large without losing their place. The drawings were checked for every way of getting around listed above, which found people standing in front of someone's chair and a bench drawn across a seated player's lap. Both are fixed and now reported by the script.

### What a screen reader says

The "Screen readers" workflow opens five everyday paths with a real screen reader and writes down every phrase. NVDA on Windows first ran on December 22, 2026. After one fix it heard the key words on all five paths.

| Path | What NVDA said, in short |
|---|---|
| Home | Every landmark, heading and button, with "pressed" or "not pressed" on the page tabs (Home as it was on December 22, before the layout was rebuilt) |
| A story | The scene, the question, each choice as a button, and the way out |
| A pop-up window | The close button with the window's name, then what is in it |
| My day | The three views, then each activity as a heading with its buttons |
| Talk board | The hint, the message buttons, then the word pages |

It led to one change: "First / Then" was read as "First slash Then", so the button now says "First, then". NVDA says the app's name as "Practice World", which is fine.

These runs show that the words are there and in order. They don't show whether the app is comfortable to use with a screen reader. That needs someone who uses one every day.

VoiceOver on a Mac, with Safari's engine, had its first full run the same day. It now hears the key words on all five paths (run 51091464169). VoiceOver also says what kind of thing each control is and how it stands: "Schedule selected toggle button", "Settings collapsed button", "end of Practice modes navigation".

## Results by guideline

**Tested** means an automated test covers it. **Reviewed** means the code or screens were read for it and no automated test proves it. **Needs people** means only real use can answer it.

| Guideline | Result | Notes |
|---|---|---|
| 1.1 Text alternatives | Tested, needs people | Pictures have names or are marked decorative. Whether the wording helps is for users to say. |
| 1.2 Time-based media | Reviewed | The tour video has no sound and has a full transcript. Recorded voices match the words on screen. How-to videos that a user adds are their own. |
| 1.3 Adaptable | Tested | Headings, labels, lists and groups. No locked screen orientation. The email box has autocomplete. |
| 1.4 Distinguishable | Tested | Contrast, reflow at 320 pixels on the main screens, text spacing. Larger text is a setting as well as a browser zoom. Sound never starts by itself. |
| 2.1 Keyboard | Tested | Every action is a native button or field. Single-key shortcuts can be turned off and wait while someone types (2.1.4). |
| 2.2 Enough time | Reviewed | Nothing has a time limit. One-switch scanning speed is adjustable, can be tried on sample pictures first and rests after three passes. The first stop can be longer. Moving scenery stops with Reduce motion, Quiet space or the device setting. |
| 2.3 Seizures | Reviewed | Nothing is designed to flash. This was not measured with a flash analysis tool. |
| 2.4 Navigable | Tested | Skip link, a title for each screen, focus order, visible focus, and focus not covered (2.4.11) on every screen, with the sticker card showing. |
| 2.5 Input modalities | Tested | Target size by axe. No dragging or multi-finger gestures are needed. The setup lock uses press and hold, which also works from the keyboard. |
| 3.1 Readable | Tested | Page language, and the language of translated staff text. |
| 3.2 Predictable | Reviewed | The same menu, and the same Find, Listen, Quiet and Settings buttons, everywhere. |
| 3.3 Input assistance | Reviewed | Labels, plain error messages and a chance to check before deleting. Sign-in uses an email link, so there is no password to remember. |
| 4.1 Compatible | Tested, needs people | Names, roles and values by axe. Changes are announced with status messages, also inside dialogs. How well that sounds in each screen reader needs a person. |

## Known gaps

- NVDA and VoiceOver have only been driven by a script. No testing by people who use a screen reader, and none at all with JAWS or TalkBack, a real switch or an eye-gaze device. The scanning and dwell tests use keys and a mouse.
- With every comfort setting on at once on a 320 pixel phone, a word may still split in a few places.
- Switch scanning passes over date and time boxes. Other text boxes open a switch keyboard with likely words first.
- Dwell uses the pointer, so it needs an eye-gaze or head-mouse device that moves the system pointer. The place to rest the eyes, the second look and the grace at an edge were tried with a mouse only.
- The tests use a pretend voice. Whether the sentences, the slower speed and the compared voices sound right on a real phone is for a person to say.
- “Bigger first” looks at what is within 24 pixels of a tap. Sliders, menus and drawing surfaces are left alone.
- Rows for scanning come from where controls sit on the screen, not from a hand-made order.
- Spanish, Portuguese and Haitian Creole staff text has not been reviewed by fluent speakers.
- axe can't judge many of the WCAG criteria. A passing sweep means "no known automatic failures", nothing more.

## Keeping it up

Every push to main runs these tests. After a big change, run the Accessibility audit workflow and read its report and photos. After a change to the look, run the Screenshots workflow with "all" and read `crowded.txt`. If you add a screen that opens from a function, add its name to `EXTRA` in `browser-tests/routes.js`.
