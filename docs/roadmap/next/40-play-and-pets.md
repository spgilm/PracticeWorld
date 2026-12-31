# 781–800 · Games, gardens and pets

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 40

Offer another interesting move without making time, speech or winning a condition of play.

**What to watch for**

Try a single-action control as well as touch. A pause cannot spoil a turn, lose a pet or take away something the person made.

## What changed, December 31

**Puzzles and matching**

- Jigsaw puzzles has **More ways to do it**: **Edge pieces first** and **Picture under my puzzle**. When the outside is done, the other pieces come in by themselves. Placed pieces never move. Pieces and spaces also have the same shape now, so there is no gap between rows.
- Memory match has **Two people**. After two cards it is the other person’s turn, a pair or not. **Pass** leaves a card up for the other one to use. Every pair belongs to both.
- Bus route puzzle has **Add a stop on the way**. After a finished road, **Close one square** leaves the rest of the road and asks for another way. **Open the square again** puts it back. Two of the eight levels have only one way, so there the button isn’t shown.

**Bowling, golf and fishing**

- **Practice on some pins** sets up one of four spares as often as someone likes. The game waits as it was.
- **We share each turn** gives Morgan the second ball. The player can take it, and once in a game Morgan offers it back.
- Each hole has a second place to start. Its picture shows the straight way to the flag, and the words say what is in the way. **Show my last shot** keeps a still line until a new hole.
- **Look closer** puts the catch next to another fish and says what is the same. **Back to my fish** goes to the same choice.

**My garden and Potted plants**

- Each bed has **Plan what’s next** and **See it in each season**. A plan is only a note, and nothing is planted by itself. The seasons show the plant when it’s ready and don’t touch the saved garden.
- **Share some, keep some** counts both parts before anything leaves the basket.
- **Move the pots** takes the plant, its growth and its button along. When Walt says no, there is something else to offer, or **Keep everything**.

**My pet**

- **More with my pet** opens four windows. A pet goes to one of two toys, or to neither. Its bed can stand in three places with a blanket, and My pet shows it there. Each trick has a hand sign in the person’s own skin color, and two tricks make a routine with a break. A visitor sits in an armchair, and after a no the pet has its space until the visit ends.
- Putting toys away, stopping a routine or saying no takes nothing from the pet: a test looks at what is saved.

**Checked.** All nine jobs passed on cd3cdb6. On the run before it, one new test clicked a building that is marked as not available; the test uses the keyboard now.

**Seen live on cd3cdb6, December 31.** In My pet, the bed moved to the scratching tree with its blanket. Escape closed only the window on top, and the keyboard was back on the button that opened it. The other screens were looked at in pictures before they went up, on a phone, on a laptop and in the dark look.

**Not checked by a person.** Switch scanning and the talk board weren’t tried in these windows by hand. They are ordinary buttons and pictures, and the tests press them with a keyboard.

## Puzzles and matching

[jigsaw.js](../../../src/jigsaw.js) · [ui-jigsaw.js](../../../src/ui-jigsaw.js) · [game-memory.js](../../../src/game-memory.js) · [game-route.js](../../../src/game-route.js)

- [x] **781. Edge pieces first.** Filter the jigsaw tray to outer pieces. Show all again with every placed piece still fixed.
- [x] **782. A picture under my puzzle.** Choose a faint guide image beneath empty spaces. Removing it does not lift placed pieces.
- [x] **783. Two people share a memory board.** Take turns searching for pairs on one board. Either person can pass and all matches belong to the pair.
- [x] **784. Road through a chosen stop.** Select a reachable intermediate tile on the bus puzzle. A complete road must visit it and the original destination.
- [x] **785. Repair just one stretch.** After a road is complete, close a tile on a level with an alternate solution. Keep the unaffected road and offer a way back.

## Bowling, golf and fishing

[ui-bowling.js](../../../src/ui-bowling.js) · [ui-golf.js](../../../src/ui-golf.js) · [ui-fishing.js](../../../src/ui-fishing.js) · [hobby-rules.js](../../../src/hobby-rules.js)

- [x] **786. Try a particular spare.** Start from a chosen pin arrangement and restore it after a roll, without replaying the whole lane.
- [x] **787. Share a frame with Morgan.** Let Morgan take the second ball at the pins the player left. Either partner can pass the turn back.
- [x] **788. Golf from a new angle.** Choose between two starting points on the same hole. Each preview shows the actual obstacles from that point.
- [x] **789. Remember my last shot.** Toggle a still line of the last golf path before aiming again. A new hole clears it without replaying motion.
- [x] **790. A closer look at a fish.** Inspect an enlarged catch and compare its markings with a second species. Return to the same keep-or-release choice.

## My garden and Potted plants

[garden.js](../../../src/garden.js) · [ui-garden.js](../../../src/ui-garden.js) · [potted-plants.js](../../../src/potted-plants.js) · [ui-potted-plants.js](../../../src/ui-potted-plants.js)

- [x] **791. Plan the next planting.** Reserve a crop for an occupied plot. Harvesting offers the plan but does not plant it automatically.
- [x] **792. A basket for two purposes.** Choose a quantity to share and keep the remainder. Backing out restores the previous basket count.
- [x] **793. A view of another season.** Preview a planted bed in a different season. Growth and harvest dates in the saved garden stay unchanged.
- [x] **794. Arrange the pots.** Move a pot to a new position. Plant identity, growth and the button description travel with it.
- [x] **795. A second offer to Walt.** When Walt would like something different, offer a different harvest or keep both. Only an accepted item leaves the basket.

## My pet and Pet school

[pet-care.js](../../../src/pet-care.js) · [pet-school.js](../../../src/pet-school.js) · [ui-my-pet.js](../../../src/ui-my-pet.js) · [ui-pet-school.js](../../../src/ui-pet-school.js)

- [x] **796. Offer two toys.** Let the pet approach one toy or neither. The person can put both away without reducing a care measure.
- [x] **797. A familiar place to rest.** Choose a resting corner and place a blanket there. The pet can rest there or stay where it is.
- [x] **798. A gesture for a trick.** Use a visual cue card to ask for a learned trick. The pet animation follows the selected cue even with all sound off.
- [x] **799. A short routine together.** Arrange two known tricks in order and insert a break. Stop after either trick without changing learning progress.
- [x] **800. A visit without performing.** Invite a familiar fictional visitor to sit quietly near the pet. Declining play ends with the pet’s space respected.

## Where to extend coverage

[hobby-rules.test.js](../../../tests/hobby-rules.test.js) · [create-play.test.js](../../../tests/create-play.test.js) · [play-phase2.test.js](../../../tests/play-phase2.test.js)

[hobby-play.spec.js](../../../browser-tests/hobby-play.spec.js) · [games-and-making.spec.js](../../../browser-tests/games-and-making.spec.js) · [free-play.spec.js](../../../browser-tests/free-play.spec.js) · [play-phase2.spec.js](../../../browser-tests/play-phase2.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Making things my way](39-making-things.md) · [More ways to enjoy an outing →](41-adventures.md)
