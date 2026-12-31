# PracticeWorld

**A place to practice real life at your own pace.** PracticeWorld helps adults with intellectual and developmental disabilities (IDD) try out social, work and community situations. It also trains the staff who support them. The people, places and money in it are made up.

[**Open PracticeWorld**](https://practiceworld.onrender.com/) · [Case study](https://practiceworld.onrender.com/case-study.html) · [Inside a story](https://practiceworld.onrender.com/branches.html) · [What's new](https://practiceworld.onrender.com/whats-new.html)

[![Watch the 80-second tour on the case study page. It has no sound, and a transcript is below it.](media/video/tour.jpg)](https://practiceworld.onrender.com/case-study.html#tour)

## Who made it

Sean Gilmore started PracticeWorld as a solo developer. He now directs two AI assistants, **Claude** and **ChatGPT**, as professional development tools. Under his direction they have produced most of the current code, illustrations, writing and tests, which has taken the project well beyond what one developer could have built alone. The goals, priorities and product decisions are his.

[The case study](https://practiceworld.onrender.com/case-study.html#made) says who did what, and the assistants coordinate through [one page of notes](docs/TOGETHER.md). In the commit history ChatGPT's work is under Sean's name. This is a portfolio project, not a product.

## What's in it

| For the person | For staff and supporters |
| --- | --- |
| **388 short stories** that go different ways, depending on what you choose. The same choice can go differently on another day | **50 short courses** with a practice scene and a check, in English, Spanish, Portuguese and Haitian Creole |
| **89 hands-on activities:** sort the mail, read a payslip, plan a trip, fix a full day | **Reporting and medication rules** for all 50 states and Washington, DC, each with its official source |
| **21 job tracks**, interview practice, a pretend job site and a whole work week | **Fifteen hard conversations**, practice shifts and a coach for writing notes |
| **My day**, a picture schedule with steps, and a **talk board** for people who use pictures to speak | **Team tools** that use a code instead of a name |
| Games, a paint studio, comics, music, a garden, pets, and a town to walk around | Ten-minute activities and ready-made plans for family and friends |

Nothing has a score or a timer to beat. "No", "stop" and "not now" are always real answers. No account is needed.

**Good places to start:** [a first day at work](https://practiceworld.onrender.com/#go=story:first-day) · [the Staff academy](https://practiceworld.onrender.com/#go=page:staff) · [a course on sensory needs](https://practiceworld.onrender.com/#go=course:sensory)

## How it's built

Plain HTML, CSS and JavaScript, with no framework and nothing to install. The rules of each activity are separate from the screen that draws it, so they can be tested without a browser. All the art is drawn in code. [How it's put together](docs/ARCHITECTURE.md) takes five minutes to read, and [the module reference](docs/MODULE_REFERENCE.md) says what every file is for.

- **The first visit is about 250 KB.** Everything else loads when someone opens it. It works without internet after that.
- **It works by keyboard, screen reader, one or two switches, and eye gaze**, with calm, dark and high-contrast colors, larger text and fewer pictures. [Accessibility report](docs/ACCESSIBILITY_REPORT.md)
- **What someone makes stays on their device**, unless they sign in and turn sync on. [Privacy report](docs/PRIVACY_REPORT.md)

## How it's checked

Every push runs more than 3,300 unit tests and 750 browser tests in GitHub Actions, and the site updates only when they all pass. Some of them open every screen in the app and check it for accessibility problems, split words and buttons that spill. A monthly job checks the links behind the state rules. [Testing](docs/TESTING.md) · [A review of the whole app](docs/REVIEW-2026-12-23.md)

**What hasn't been done:** nobody with an intellectual or developmental disability has tested it yet, and fluent speakers haven't reviewed the translations. It's a prototype. It isn't a certified communication aid, clinical advice or staff certification, and it makes no claim of meeting WCAG in full.

## Run it yourself

With Node 22:

```sh
node scripts/build.js
node scripts/serve.js
```

Then open http://localhost:8000. [All the documents](docs/README.md) are in `docs/`.

## Licenses

The code is under the [MIT license](LICENSE). Picture symbols in `src/symbols/` are Mulberry Symbols by Steve Lee, CC BY-SA 4.0. The small pictures are a font made from Twemoji, CC BY 4.0, with [some drawings of our own](src/fonts/PICTURES.md). Photos in `media/photos/` are CC0 or public domain, and [credits.html](credits.html) lists each one. The voices are computer voices made with Piper, and the same page says which.
