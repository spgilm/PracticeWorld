# Visual overhaul: one look for the whole app

*Agreed with Sean on December 28, 2026. Claude and ChatGPT do it together. Claude looks at every step on the live site, because ChatGPT can't see it.*

## Why

Sean wants PracticeWorld to look better everywhere, not one screen at a time. It is designed first for the people who practice in it: adults with intellectual and developmental disabilities (IDD). Some read little or not at all, some use a screen reader, a switch or a talk board, and some have low vision or find fine movement hard. Staff and supporters come second. An employer looking at Sean's portfolio should see how well it serves them. So it should read as one polished, grown-up product that is easy to use, and still be fun. Sean has said before that it looked built only for children.

## Designed for people with IDD

Every rule below holds on every screen, and the shared values make them hold without a rule per screen.

1. **Words on every button.** A picture where there is room, never a picture alone.
2. **One main action, easy to find.** The main step on a screen is the one filled teal button. The others are light. A group never has two filled buttons.
3. **More than color.** Chosen, pressed and done also show a check mark or a thick edge and a word. Nothing is told by color alone.
4. **Big enough to press.** Buttons at least 48 by 48 pixels, with at least 8 pixels between them.
5. **Easy to read.** Atkinson Hyperlegible, made for low vision. Text at least 18 pixels on a phone, lines 1.5 apart, paragraphs no wider than about 60 letters and lined up on the left. Words on buttons are centered.
6. **Strong contrast.** Text at least 4.5:1, body text closer to 7:1, and the edge of a button or a box at least 3:1 against the page. No light-gray words.
7. **One focus ring.** Thick, the same everywhere, and visible on every color, for keyboard and switch users.
8. **The same thing looks the same everywhere.** One look per kind of button (main, other, back, close), one card, one window. People learn it once.
9. **Calm.** Nothing moves by itself. Any movement is gentle, and stops with reduced motion or Quiet. Nothing flashes.
10. **Grown-up and warm.** Real colors, no cartoon fonts, no rainbow tiles, no toy shapes. The warmth comes from the pictures and the people in them.
11. **Less to sort through.** Fewer boxes and fewer lines. The heading says where I am.
12. **Every display option keeps working:** larger text, wider letters, fewer pictures, dark, high contrast, quiet and reduced motion.

## What is wrong today

- The look grew one screen at a time: about 300 KB of style rules in eleven files, around 750 different colors, almost no shared values, and two fonts competing for the body text (`03-picture-theme.css` sets a rounded font, a later rule sets the system font).
- Boxes sit inside boxes. Town · Explore is three cards deep.
- Every button has the same heavy outline, so the next step doesn't stand out.

## Goals

- One small set of shared values (colors, text sizes, corners, shadows, spacing) that every screen uses.
- One color set: deep navy text on a warm off-white page, one teal for the main action on each screen, warm coral for highlights, calm grays for the rest. Main buttons filled, the others light.
- One font, Atkinson Hyperlegible (already in `src/fonts/`), in four or five sizes.
- One corner size and one soft shadow, more space between things, no card inside a card.
- Home: the welcome picture full width with the question over it; the four pictures as clean cards with the name on a bar.
- Story windows: the picture edge to edge, then big choice cards.
- Drawings: a light pass only, so they match (softer shadows, nicer skies and floors).

## Not in this work

- New drawings of people or places. That would take weeks and could break the checks on all 35 picture trips.
- Moving anything: the tools at the top, the menu at the bottom and four pictures a page stay where they are ([why](../../UX-EVALUATION-2026-12-23.md)).
- New activities, pages or tiles (Sean's decision of December 27).

## It fails even if it looks new when

- Text falls below 4.5:1 contrast anywhere, or a button gets smaller than its touch size.
- Dark, high contrast, larger text, wider letters, fewer pictures, quiet or reduced motion stop working.
- It looks childish again: bright rainbow tiles, toy shapes, bouncing.
- A screen needs a rule of its own to undo the shared look.

## Approaches

1. **The screens and buttons first (chosen).** Shared values, then the frame, Home and the common parts (buttons, cards, tabs, windows), then each group of screens. About a day between us, and it shows on every screen.
2. **The drawings first.** New people and places. Weeks of work, and the drawing checks on every trip would need redoing. Left for later.
3. **Both at once.** Too big to check live as it goes, and ChatGPT and Claude would collide in the same files.

## The second part: one set of pictures (December 29)

After the screens and buttons, the small pictures stood out. The app shows about 570 different emoji, more than 3,200 times, and each phone drew them its own way: shiny on one, flat on another, never like our scenes. Some didn't match their words either. In Sort it the "white T-shirt" was blue.

- **Chosen: a color font made from Twemoji.** The text on the page stays the same emoji, so screen readers, print, saved boards and search don't change. If the font doesn't load, the phone's own picture is there.
- **Not chosen: a picture file for each emoji.** That would mean changing 3,200 places, and a picture would no longer grow with Larger text by itself.
- **Not chosen: drawing all of them ourselves.** Weeks of work. We draw the ones that are missing.

What it has to do: match the word beside it, stay readable on dark pages and in high contrast, show people with real and different skin tones, and give the player's hands the player's own skin tone. Choices with pictures became cards: a large picture with the words under it, because a large picture helps someone who doesn't read. The kitchen in Cook it on screen was the barest scene, so it was drawn new.

## The third part: people and places (December 30)

I drew all 36 places and all 32 people on one sheet. Outdoors, the hobbies, the kitchen and the arcade look finished. Two things don't:

- **People.** 26 of 32 wear the same T-shirt, nearly everyone has dark jeans and navy sneakers, and they all stand the same way. Someone who knows people by how they look can't tell them apart quickly.
- **Rooms.** About twenty indoor places are a beige wall with one or two things in it, and signs with a blank line on them. Home is the plainest and the most used: 157 stories happen there.

What changes:

- **Everyone gets their own clothes,** with a color and a shape to know them by, and some stand with a hand in a pocket or on a hip. Faces, hair, skin tones and what they use to walk, hear or talk stay exactly the same.
- **The player can wear the new clothes too.** The avatar studio gets six more tops, and shorts and skirts.
- **Each room gets its own wall color and two or three large things that say where you are.** Signs have a picture on them, never a blank line. The middle stays calm, because people stand there.

**Not chosen: a new style of people.** They are respectful adults with real proportions, and players know them. **Not chosen: pictures made by AI or bought.** Our drawings are small, sharp at every size and work without internet.

**Done on December 30.** How it works now is in the [style guide](../../STYLE_GUIDE.md#people-and-places).

## The fourth part: town posters (December 31)

After three parts Sean said that it still looked the same, and he was right. We had made it tidy, not better to look at: the same off-white page, the same thin outlines around everything, the same small scenes with people standing in a room on every picture. He asked for all of it to be redone. I showed him Home as it was beside Home as it could be, and he chose the new one.

**The idea: a set of travel posters for one small town.** Each picture shows one clear thing in a few bold, flat colors, on a solid block with its name.

Why it is easier to use, not only nicer:

- **One thing in each picture.** The old tiles showed two people in a place, and the same place stood for five activities. A guitar, a heart with a stethoscope or a bus can't be mixed up.
- **Color helps to find it again.** Each poster has its own color, each part of the app has one, and each button of the menu has one. Color is always an extra: the name and the picture say the same.
- **You can see what is a button.** Blocks with a darker lower edge are for pressing. Boxes lost their outlines, so they no longer look like buttons.
- **Larger pictures and larger names** on the same four tiles.

What stays: four pictures at a time, the menu and the tools in the same places, the easy-to-read letters, 48-pixel controls, nothing that moves by itself, and every look in Settings (Dark, High contrast, Calm, Simplify scenery, Fewer pictures, Plain game boards).

In this order, each part live as it is ready:

1. Home, the menu, the tools, buttons, boxes and colors on every screen, and the pages' own posters. **Done December 31.**
2. A poster for every activity, 146 of them. Stories is always an open book with the subject of the page rising from it, and Try it yourself is always a finger that taps a card, so those two are easy to find on every page. **Done December 31.**
3. The scenes inside stories, picture trips and games. Every room has one clear wall color of its own, with light from the upper left as on the posters, and the colors of the outdoors, the clothes and the things in the trips are stronger. Skin tones stay exactly as they were. **Done December 31.**
4. My day, the talk board, the avatar studio and the staff pages. Their buttons, boxes and scenes have the new look, because they use the shared parts. **Done December 31.**
5. Inside every window. Sean liked the pages and asked for everything to be at that level. I looked at a photo of all 715 screens. The pages were bold, but a window was still white with pale buttons. Now the bar at the top of a window has the poster and the color that opened it, choices with a picture are small posters, and lists of things to open have pictures (jobs, conversations, calls, messages, staff tools, plans). The memory cards, the find-it board, the road puzzle, the sorting boxes, the talk board, the clock, the savings jar, the town map, the body map and the coloring pages have solid colors too. So do About, the case study and the other pages about the project. **Done December 31.**
6. The tour video, the six clips, the picture that shows when someone shares the site, and every picture on the About page. **Done December 31.**

**Not chosen: keeping the scenes and only changing the colors.** That is what part one did. **Not chosen: photos.** They would need people's consent, they show one way to look, and they are heavy.

How to draw one is in the [style guide](../../STYLE_GUIDE.md#posters).

## How we split it

- Claude writes the shared values and restyles the frame, Home and the common parts, then checks them live on a phone and a laptop.
- ChatGPT then moves the other screens onto the shared values, one group at a time, from a list in [TOGETHER](../../TOGETHER.md). Claude looks at each group live and writes back what to fix.
- Whoever touches a style file lists it in TOGETHER first.

## Left to the builder

The exact shades (as long as they pass 4.5:1 for text and 3:1 for edges), the five text sizes, the corner size and the shadow. The dark theme is made from the light colors by `scripts/dark-theme.js`, so each new color gets a dark twin. Check that it reads well.

## Checks

- The access checks test contrast on every screen. They must pass.
- The screen pictures will differ on purpose. After the look lands, run Screenshots with "Save the new pictures", and the Tour video if the tour looks out of date.
- Claude looks at Home, a picture trip, My day, a story, Play and the academy on the live site at 390 and 1280 pixels wide, in the standard, dark and high contrast looks.
