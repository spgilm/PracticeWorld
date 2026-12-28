# Changing the code

## Before you start

1. Fetch main. Someone else may have changed the same file today.
2. Read the rules file, its screen file and its tests together.
3. Know which of these you're doing: fixing a mistake, making code clearer without changing what it does, or adding something. Keep each in its own commit when you can.

## How the code is written

- **Names say what a thing is.** Short names are fine inside a few lines (`h` for a heading, `b` for a button).
- **Every file starts with a comment** that says what it's for: the app, the scripts, the tests and the root pages. [The module reference](MODULE_REFERENCE.md) is made from the ones in `src/`, and `tests/opening-comments.test.js` fails for a script without one. A test file's comment says what it covers; the titles of its tests say the rest.
- **A function longer than a few lines gets a line above it** in plain words: what it's for, what a parameter means if the name doesn't say, and anything surprising. Say why, not what the next line does. A short callback that a label already explains, such as `button("Save", () => …)`, needs none. A drawing helper says what it draws.
- **The comment says what the code does now.** When a change makes a comment wrong, fix the comment in the same commit. A wrong comment is worse than none.
- **`src/qrcode-vendor.js` is someone else's code.** It stays as it came, so it can be compared with the original.
- **A window that grows past about 300 lines gets split.** Put the parts in functions with names, then in a file of their own. `ui-kits.js` and `ui-kit-kinds.js` show how: the window makes a few shared parts and hands them to the functions that need them.
- **Rules don't touch the page.** They take a state and return a new one.
- **Text a person typed** goes in with `textContent`.
- **Layout is by Prettier**, mistakes are caught by ESLint, and the files in `jsconfig.json` have their types checked. The `tidy` job runs all three.

## Moving or removing things

- A function that moves to another file stays a plain function with the same name. List the new file in its group in `src/loader.js`, before the file that calls it.
- Before removing something, search `src`, `tests` and `browser-tests` for its name. ESLint finds the ones left behind in `src` and `scripts`.
- Something that was saved under a key you remove: clear the old key in `src/app.js`, so it doesn't stay on people's devices.
- Styles: a later rule wins, so don't move rules between files. See [the style guide](STYLE_GUIDE.md).

## Making it faster

Measure first. "Page speed" in Actions opens Home on a slow phone, and `scripts/module-map.js` shows sizes. Don't take out an accessibility check to save time, and don't claim a speed-up without the two numbers.

## Which document to update

| You changed | Update |
| --- | --- |
| What a visitor can do | [Player guide](USER_GUIDE.md) or [staff guide](STAFF_GUIDE.md), and [the changelog](../CHANGELOG.md) |
| How parts work together | [Architecture](ARCHITECTURE.md) |
| What is saved or sent | `src/saved-things.js`, then `node scripts/data-map.js` |
| What a file is for | The comment at its top, then `node scripts/module-reference.js` |
| Something the next person will trip over | "Easy to get wrong" in [the handoff](PHASE_8_HANDOFF.md) |

Old records stay in [the archive](archive/) as they were written.
