# Stylesheet component map

The app's styles are in `styles/`, thirteen files split by subject. The build joins them into one `style.css` in the order of their numbers (`scripts/styles.js`), so a visitor downloads one file.

| File | What it covers |
|---|---|
| `01-base.css` | Page layout, type, native controls, the grid, sound and the launcher |
| `02-rooms-and-scenes.css` | Rooms, hands-on activities, avatars, the town and scene art |
| `03-picture-theme.css` | The illustrated look that covers the whole app |
| `04-my-day-and-staff.css` | My day, My tools, work and money, the Staff academy, the calm look |
| `05-play-and-living.css` | Welcome screen, games, chapters, town life, talking, living, work |
| `06-comfort.css` | Accounts, photos, reading comfort, high contrast, switches, offline |
| `07-pictures-lead.css` | Home and the main pages with pictures first, moving scenes, hobbies |
| `08-access.css` | Sizes, focus, narrow phones and larger text, on every screen |
| `09-newer-screens.css` | Screens added from roadmap item 101 on |
| `10-tabs-and-rows.css` | Every row of tabs and every row of buttons, and nothing else |
| `11-pages.css` | The frame around everything (tools, menu, Back) and the pages of picture tiles |
| `12-one-look.css` | The shared values (colors, text sizes, corners, shadow) and the parts every screen uses. Use its values for every new rule |
| `13-small-posters.css` | The bar at the top of every window, and choices with a picture as small posters |

The dark theme is a separate file, `dark.css`, that the build makes from these thirteen (`scripts/dark-theme.js`). `styles/dark.css` holds the few rules only the dark theme needs. A new color here gets its dark twin by itself. If a color belongs to a picture or a game, add its class to `KEEP` in the script so it stays as drawn.

A later rule wins over an earlier one of the same strength, so don't move rules between files. Add new ones at the end of the last file that fits. CSS layers were considered and left out: many later rules rely on being more specific than earlier ones, and layers would change which rule wins.

## One look (December 28, and the bold colors of December 31, 2026)

Every screen uses the shared values in `12-one-look.css`. [The design](superpowers/specs/2026-12-28-visual-overhaul-design.md) says why, and lists the twelve rules that make the app easy to use for adults with IDD.

- **Use a shared value, never a new color.** Words `var(--look-ink)`, second-level words `var(--look-calm)`, the page `#e6eff8`, cards and windows `var(--look-surface)`, the main step `var(--look-main)`, chosen `var(--look-main-soft)`, highlights `var(--look-warm)`. One corner, `var(--look-radius)`, and one shadow, `var(--look-shadow)`. Colors that belong to a drawing or a game stay as they are.
- **A shape says what it is.** A filled block with a darker lower edge is a button (`border:2px solid transparent; border-bottom:4px solid var(--look-line)`). A thin strong line with a triangle is a part that opens. A soft line (`var(--look-seam)`) or no line is only a box. Don't put a strong line around something nobody can press.
- **A button's fill is `var(--key-fill)`.** It is white on the page and pale blue in a white window or card. A tinted box that holds buttons goes on the list in `12-one-look.css`, so its buttons are white again.
- **Four jobs for a button.** Other buttons are light, with the lower edge. Chosen has a soft fill and a thick edge, and a check mark where the button has room for one. A dark fill means "where I am" (the menu and tabs) or See more, never "picked". The main step is the one filled blue button in a group (`vs-primary` or `primary`). A button that can't be pressed stays readable, with a dashed edge.
- **Each part of the app has a color,** on the bar at the top and in the names of its pages (`--area` and `--area-deep` in `11-pages.css`, set by `frame()` in `src/ui-pages.js`). Each button of the menu has one too (`--tone`). The color is an extra. The name, the picture and the underline say the same thing.
- **No box in a box.** A page box that holds cards goes flat, so the cards keep their edges. A card inside a card loses its edge and shadow by itself.
- **A new rule has to be as strong as the old one it replaces.** Loading last only wins a tie. The older look styles every page box with `body:not(.high-contrast-play) .panel:not(.world-home)` in `03-picture-theme.css`, so `12-one-look.css` uses that same selector. Before you count on a rule, search the earlier files for a stronger one on the same thing.
- **`12-one-look.css` never uses `!important` and never names a theme.** High contrast wins with `!important`, and the dark theme skips any rule that names a theme. Calm changes the values instead (`html.theme-calm{--look-main:…}`).
- **The page color is written out** (`#e6eff8`, not a variable), so the dark theme turns it into its page color.
- **No color because of a place in the row for answers.** Three answers are the same kind of thing, so they look the same. Things to pick with a picture are different: there the color is behind the picture, as on a poster ([small posters](#small-posters)). Talk board words have the color of their kind.
- **A button that can't be pressed** is white with a dashed edge, except on a game board (`.checkers-board`, `.pairs-board`, `.jigsaw-board`), where it is part of the picture. A new board with real buttons in it goes on that list in `12-one-look.css`.
- **What keeps its own colors:** drawings, game boards and pieces, play money, receipts and other paper props, toy phones, emergency red, the read-aloud highlight and the tour's orange ring.
- **The older names** (`--ink`, `--muted`, `--sea`, `--edge`, `--world-ink`) point to the `--look-` ones. Use the `--look-` names in new rules.
- `tests/one-look.test.js` checks the values, their contrast and these rules, and `tests/dark-theme.test.js` checks every words-and-fill pair in the dark theme too.

## Posters

A picture to choose is a poster: one clear thing in a few bold colors, on a block with its name. Someone who doesn't read can tell what it is from across a table. They are in `src/posters/`, one file each, and `src/posters.js` has the color of each bar.

- **One subject.** Draw the thing the activity is about, large, in the middle. At most two small things beside it. If you need a word to understand the picture, draw something else.
- **400 by 300.** The sides and the top can be cut off by a few pixels, and Home cuts more from the top and bottom. Keep what matters between 40 and 360 across and 40 and 260 down.
- **Flat and bold.** Two or three shades for the background, then the subject in strong colors that stand out from it. Light comes from the upper left: a lighter shape there, a darker one on the right. No outlines, no gradients, no words, no thin lines.
- **Adults do these things.** Hands and faces have real and different skin tones. No cartoon animals that talk, no toys unless the activity is about them.
- **The first line of the file says what is on it.** One shape per line after that, so a change is easy to read.
- **The bar** has a dark color taken from the picture (or gold with dark words). Give the first four on a page four different colors, because people learn to find an activity by its color. `posters.bar()` picks white or dark words, and a test wants 7 to 1.
- **Two that repeat.** Stories is an open book with the subject of the page rising from it. Try it yourself is a finger that taps a card. They look the same on every page, so someone can find them without reading.
- **The same activity has the same picture everywhere:** on its page, in Find, in Start playing and in Do it again. Another name for it goes in `also` in `src/posters.js`.
- `node scripts/posters.js` lists the activities that don't have one yet, and a test wants none. `node scripts/posters.js sheet.html` makes a page with all of them, to look at side by side.
- **Look at it small.** In Find it is 80 pixels wide. If you can't tell what it is there, take something out.

Simplify scenery and Plain game boards show the small icon instead, and Fewer pictures shows only the names.

## Small posters

Inside a window the posters go on (`styles/13-small-posters.css`).

- **The bar at the top of a window** has the picture and the color of the tile that opens it, so someone can see that this is the right place without reading. `dayWorkspace.open(title)` does it by itself when the title is the name of a tile. When it isn't, add the title to `also` in `src/posters.js`, or give the poster's name: `dayWorkspace.open(place.title, { poster: "main-street" })`. A window that belongs to no activity, such as Settings, has the dark bar.
- **A choice with a picture** is a small poster: a strong color, a white circle, and one small picture on it, with the name below. `pictureTile` and `pickRow` make them. In `pickRow` a picture can be `"@Bea"`, for someone's face.
- **A row in a list** has its picture on the left. `pictureEntry(picture, words, fn)` makes one from a small picture, a face (`"@Nia"`) or a drawn place. A list of things to open always has pictures. A list of answers has none, so nobody thinks the picture is a hint.
- **Six colors take turns** (`--tint-sky` to `--tint-green`), by place in the list. They mean nothing. A new kind of list goes in the six `:nth-child` rules at the top of the file.
- **Fewer pictures** keeps the names and makes the small pictures smaller. Plain game boards has none of this.

## Small pictures

The small pictures (emoji) come from our own font, so they look the same on every phone and match the scenes: flat, calm colors and no shine. `src/fonts/practiceworld-pictures.woff2` holds 573 of them. Most drawings are from Twemoji ([license and changes](../src/fonts/PICTURES.md)).

- **Write the emoji as you always did.** A screen reader still gets the same character. A small picture beside words stays out of the name, because the words say it: `pictured(node, picture, words)` in `src/app.js` hides it for you. Don't join them in one text (`pic + " " + name`), or a screen reader says "T-shirt, white large square, White shirt".
- **The picture has to match its word.** If the word says "white shirt", the picture is white. Write the thing, a joiner and a colored square (`👕‍⬜`). `RECOLORED` in `scripts/picture-font.py` lists the ones there are. For something without an emoji, such as a towel or a yogurt cup, put a drawing of 36 by 36 in `scripts/pictures/`, named after two emoji with a joiner between them (`🧺‍⬜` is `1f9fa-200d-2b1c.svg`). Without the font, the two stand side by side.
- **After adding a new one,** run the Picture font workflow with Save. Until then that picture is the phone's own, so nothing breaks. `tests/picture-font.test.js` fails when more than twelve are waiting.
- **Skin tones.** Hands, other body parts and the person for "I" take the player's skin tone (`wearPictureTones()` in `src/ui-avatar.js`). Other people have different, fixed ones (`PEOPLE` in the same script). Round smileys are yellow.
- **On dark pages** a nearly black edge, such as a phone or a pan, turns light gray by itself.
- **A choice with a picture is a card:** a large picture with its words under it, in a grid of equal cards. Use `pictureTile(picture, words, fn)` in a `goal-grid`, or `pickRow` for things that can be picked. Don't put the picture in front of the words in one line.

## People and places

Drawings of people and rooms are what players look at first, so each person and each place can be known without reading.

- **Everyone has their own clothes.** The list at the top of `src/ui-character.js` (`avatarPalettes`) says what each person wears: a shirt color, a top, pants or a skirt, shoes and a way to stand. No two people have the same top in the same color; `tests/people.test.js` checks it. Stories mention some clothes (Omar’s red shirt), so look there before you change a color.
- **The clothes themselves** are in `src/clothes.js`: tops, collars, legs, and laps for people who sit. A new top there also needs a line in `src/avatar.js`, so the player can choose it.
- **Hands.** With two free hands, someone in town stands with a hand in a pocket, on a hip, or both together. A gesture or a thing to hold comes first, and an aid keeps its hand. In picture trips arms hang down, because the trip puts things in them.
- **Winter.** Outdoors in the snow, neighbors wear long sleeves and cover their legs. The player’s own look never changes by itself.
- **Rooms** are in `src/places-art.js`, 720 by 360. The ones that few pages need at the start are in `src/town-art.js` and load with stories and places in town. Until then such a room is an empty room, and it fills itself in. Put a new room there, and its name in the `late` list. Start with `shell(wall, floor)`. Give a room one clear wall color that no other room nearby has (`shell` and `paint` add the light), and two or three large things that say where you are, at the left (up to 260) and the right (from 570). People stand between them, so keep the middle calm.
- **A sign shows a picture** (`sign` and `symbols`), never a line that stands for words. Words aren’t drawn in rooms.
- **The floor** goes on below the room in a picture trip. Its color is in `front()` in the same file, and `tests/rooms.test.js` compares the two.

## The frame and its pages

The tools at the top, the menu and Back are in `index.html` and `src/ui-pages.js`. They are the same on every page and inside every full-page activity, so **don't move, hide or rename one of them for a single screen**. [The evaluation](UX-EVALUATION-2026-12-23.md) says why.

- What is on a page comes from `src/topics.js`: four pictures, and the rest under See more, ten at most. An activity has one place. `tests/topics.test.js` checks both. What someone uses most takes the first places (`src/most-used.js`), and nothing moves while the app is open.
- `grid()` in `src/ui-pages.js` draws the pictures. It writes how many there are on the box (`data-count`), and the style sheet picks how many go in a row.
- One picture means one thing. An arrow to the left is one screen back. The one other place is Move west, on a walking pad. An up, down or right arrow points the way the words say (`actionIcon` in `src/visual.js`).

## Tabs and rows of buttons

Use `pageChoices()` for tabs and a `day-actions` box for a row of buttons. Both are laid out in `10-tabs-and-rows.css` and nowhere else, so don't add widths or columns for them in another file.

- Each button takes an equal share of its row and grows to fill what is left, so a row has no holes.
- No button gets narrower than its longest word, so no word is cut in two. Larger text and wider letters need no rules of their own.
- `pageChoices()` writes the number of tabs on the bar (`data-count`), and the style sheet picks how many go in a row from it. Four are two and two on a phone, seven are four and three.

Give a list whose labels are whole sentences one column on a phone. A sentence in a tile 100 pixels wide becomes a tower of five short lines.

## A picture and something to do

**What stays on says so.** A mirror, a stencil, a lock or one sound alone stays on until someone turns it off. Put a `.helper-line` under the picture: a few words for what is on, and the button that ends it. Nobody should have to remember it, or look for it in a fold.

**Try first, then use.** A change to the whole piece (other paper, a border, another ending) shows in the picture right away and only counts after its own button. Go back leaves everything as it was.

On a screen 1000px wide or more, a picture sits beside what the person can do, so nothing hides below the fold. On a phone the two stack. Don't build this by hand:

- In a window: `const { scene, words } = storySpread(page, heading)`. Put the picture in `scene` and the rest in `words`.
- On the page (games and hobbies): `playSpread(left, right)`. A side can be one element or a list.

Both live in `src/ui-utils.js`. They keep one column with Larger text, extra-wide letters or Fewer pictures. A list of six or more `.lesson-entry` buttons inside `.lesson-choices` becomes two columns by itself.

The first 32 parts are numbered inside files 01 to 03:

- 01 · Base layout, typography and native controls
- 02 · Chosen buttons and form fields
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
- 22 · Connected town, quiet visual play and keyboard-accessible creative spaces; also sizes and dims the backdrop for the Communication tools and Settings `<dialog>`s (same modal pattern as Audio settings in 06), so neither pushes the rest of the screen down when open.
- 23 · Original local vector art and preference-controlled visual density.
- 24 · A continuous, illustrated town footpath with an accessible control equivalent.
- 25 · Walkable storefront and consistent room composition.
- 26 · Learner-first play: visible turn ownership, one clear question, large reply targets.
- 27 · PracticeWorld illustrated theme. Native text and interaction semantics stay authoritative.
- 28 · Preserve specialized game controls while carrying a single calm card treatment (not a per-position color cycle) into the full catalogue; also styles the catalogue's collapsible `<details>` groups and their fold-all/open-all controls.
- 29 · Dashboard-first layout based on the illustrated AccessFlow references.
- 30 · Site-wide illustrated visual language: retain the distinct gameplay geometry and states.
- 31 · Hands-on play: touch the object to change the world, with keyboard equivalents.
- 32 · Connected play spaces use the same picture-first cartoon theme.

## Change procedure

1. Find the component and its later overrides; inspect narrow-screen, high-contrast, reduced-motion, simplified/picture and large-text variants.
2. Retain native-control geometry, labels, focus and non-color feedback.
3. Test the same activity at narrow and wide viewports and with accessibility preferences, then run historical browser suites. A future physical split must preserve exact cascade and account for extra asset requests; no speed gain is assumed.
