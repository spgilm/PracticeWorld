# Is it easy to find your way? An evaluation for people with IDD

December 23, 2026. What research says works for adults with intellectual and developmental disabilities (IDD), how the app measured up, and what was rebuilt because of it.

**What this is and isn't.** It compares the app with published research and guidelines, and it counts what is on each screen. Nobody with IDD has tested the app for it. [A 15-minute try-out](TRY_IT_SCRIPT.md) is ready for the day someone can, and that would tell us more than this page does.

## What the research says

| Finding | Where it comes from | What it asks of us |
| --- | --- | --- |
| Aim for five or fewer main choices on a screen, and move extras out of the way. Some people can hold only one to three things in mind | [W3C, Making Content Usable](https://www.w3.org/TR/coga-usable/) | A short Home |
| Common tools belong in the same place on every page, with familiar words and a picture that always means the same thing | W3C | A menu that never moves |
| The most important things go first, and key controls show without scrolling | W3C | No long pages to reach something |
| People were quicker with a horizontal menu than a vertical one, and more of them liked it better | [Williams and Hennig](https://pmc.ncbi.nlm.nih.gov/articles/PMC4467236/), 94 adults with IDD | A bar across the screen |
| Larger text was preferred, but it slowed people down when it pushed content off the screen | Williams and Hennig | Short pages, more than small letters |
| Nearly everyone liked pictures. They didn't make finding things faster on their own | Williams and Hennig | A picture and a word, always together |
| Moving from the front page to another part was hard for many. So was scrolling. Short sentences and sound on every page helped | [Healthy Mind](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458530/), an app adapted for people with IDD | Fewer steps that need explaining, and Listen on every page |
| Some people got anxious when they weren't sure what to do | Healthy Mind | Say where you are and how to go back |

## What was measured

`scripts/ux-count.js` opens every screen on a phone (390 × 844) and a laptop, and counts what can be pressed, how much of it shows before scrolling, and how long the page is. It runs in the Screenshots workflow ("Count the choices on every screen").

### Before

| Page, on a phone | Things to press | Screens long |
| --- | --- | --- |
| Home | 40 | 4.0 |
| Places | 39 | 3.0 |
| Play | 53 | 4.8 |
| Skills | 79 | 8.5 |
| Staff | 26 | 2.1 |
| All activities | 157 | 18.0 |
| The middle one of 346 activities | 12 | 1.3 |

So the activities were fine, and the way to them wasn't.

### What was wrong, worst first

1. **Too many choices on the main pages.** Home had eight times the five that the W3C suggests.
2. **Long pages hid most of what there is.** To reach My resume you scrolled past seven screens of pictures.
3. **The menu came and went.** Its six tabs were on the main pages only. In town or in a hobby, the way home was a button called "Choose a scenario."
4. **Groups were sorted by how things were built.** "Everyday life, hands on," "Tools for work and life" and "At home" all had something about home.
5. **One thing, several names and doors.** Quiet space was also "Calm." The talk board was "Open talk board," "Talk" and a tile. Six buttons led into the town.
6. **Words from the workshop.** "Choose a scenario," "Practice modes," "Activate spoken control," "Play preferences."
7. **Many ways back.** "Return to town," "Leave activity," "End practice," "Back to scenarios," each in its own spot.
8. **Staff pages sat among the player's pages.** They are for someone else.

## What changed

**One frame around everything.** At the top: Find, Listen, Quiet, Settings. The menu: Home, My day, Practice, Play, Talk. It is a bar at the bottom of a phone and under the tools on a laptop. Each button has a picture and a word, and none of them moves, not even inside an activity. The page you are on is filled in and underlined.

**Home fits on one phone screen.** What is happening now, then four pictures: Practice, Play, Go to town, and the last thing you did. Everything else is under See more. Staff and supporters have one door at the bottom.

**Practice is sorted by part of life:** At home, Out and about, People, Health and safety, Money, Find a job, At work, Phone and online, My rights. Each opens a page of its own. Play works the same way.

**Every page shows four pictures.** The rest is behind one button that is always called See more. Until someone has habits of their own, a part of life starts with Stories and Try it yourself.

**What someone uses most comes first.** More about this below.

**One way back.** Back is always at the top left, beside the title. A screen reader hears where it goes. Every screen starts at its top, so Back and the tools are in view. The phone's own Back button works too, and it closes a window before it leaves a page.

**My day and Settings are shorter.** The activity for now shows all four of its buttons. The others show two, and the rest is under See more. Settings is a list of groups that open in place.

**Plain words.** Settings, Listen, Home. Listen turns into Stop while it is on.

**Nothing was taken out.** Older versions of an activity are still in Find and under "See everything," the long list. Someone who likes the long list can keep it as their Home (Settings). Simple Home, with three big buttons, is still there for people who want even less.

### After

| Page, on a phone | Things to press | On the page itself | Screens long |
| --- | --- | --- | --- |
| Home | 21, was 40 | 7, was 21 | 1.4, was 4.0 |
| Practice, was Skills | 19, was 79 | 5, was 60 | 1.1, was 8.5 |
| Play | 19, was 53 | 5, was 34 | 1.1, was 4.8 |
| Town, was Places | 20, was 39 | 5, was 20 | 1.1, was 3.0 |
| Staff | 20, was 26 | 5, was 7 | 1.1, was 2.1 |
| Each part of life, and each kind of fun | 20 | 5 | 1.1 |
| My day | 44, was 49 | | 3.0, was 3.5 |
| Settings | 19, was 68 | | 1.9, was 7.1 |

"On the page itself" leaves out the frame: the tools, the menu, Back, the sound tools and the links at the very bottom. The frame is 14 or 15 buttons and is always the same, where it used to be 19 that came and went.

Four pictures and See more make five, on every page. All of it shows before scrolling, on a phone and on a laptop. The part of a page below one screen is the sound tools and the small print. With See more open, the longest page (Practice) is 1.8 screens.

### What it costs

Most activities are now three presses from Home (Practice, a part of life, the activity), or four when they are under See more. Before, many were two presses with a long scroll between them. The studies above say scrolling was one of the hard parts, so this trade was made on purpose. Find, "Again" on Home, favorites and "most used first" are the short cuts.

## Most used first

The first new layout had up to nine pictures on a page. Sean asked for four, with the ones someone uses most at the front. That fits the advice above about few choices with the important ones first. But pictures that change places have a price, and research on menus is clear about it:

| Finding | Where it comes from | What we did |
| --- | --- | --- |
| Moving the four most used items to the top of a menu can make picking faster | Sears and Shneiderman, 1994, as described by [Norrie and Murray-Smith, 2016](https://www.dcs.gla.ac.uk/~rod/publications/NorMur16a.pdf) | The most used come first |
| A menu that rearranged itself was slower than one that stayed the same | [Findlater and McGrenere, 2004](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf) | Nothing moves while the app is open. The order is worked out when it opens |
| On a phone's Home screen, picking took longer after a bigger change in the layout | Norrie and Murray-Smith, 2016 | One try changes nothing, and a page only changes when a habit does |
| People mostly liked it best when they could arrange the menu themselves | Findlater and McGrenere | Favorites that someone picked come before anything counted |

None of these studies were about people with IDD. For people who learn where a thing is, a move may cost more than it did there. So:

- **One try changes nothing.** An activity has to be opened twice within about two weeks.
- **A habit fades.** A count is worth half after 30 days without use, so last year's favorite doesn't stay in the way.
- **It can be turned off:** "Put what I use most first," in Settings under Home and town. The setup lock covers it, too.
- **It stays on the device.** Each player has their own counts. They are never sent anywhere, and Saved things shows them and can delete them.

Watch for this in a try-out: does someone look for a picture where it used to be?

## Still weak

- **Windows have their own ways back.** The × is always at the top right, and every way back now has the same arrow, but "Back to scenarios" and its cousins still sit in different places inside.
- **My day is still three screens long**, because it shows the whole day. "One at a time" is the short way to use it. The talk board has 62 words on its first page on purpose: they stay in the same spot so a hand can learn them.
- **The older town screens** still have more on them than a newer screen would.
- **Three presses** may be one too many for some people. Watch for it in a try-out.
- **Everything here is a prediction** until people with IDD use it.
