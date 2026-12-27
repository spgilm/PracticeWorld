# 781–800 · Games, gardens and pets

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 40

Offer another interesting move without making time, speech or winning a condition of play.

**What to watch for**

Try a single-action control as well as touch. A pause cannot spoil a turn, lose a pet or take away something the person made.

## Puzzles and matching

[jigsaw.js](../../../src/jigsaw.js) · [ui-jigsaw.js](../../../src/ui-jigsaw.js) · [game-memory.js](../../../src/game-memory.js) · [game-route.js](../../../src/game-route.js)

- [ ] **781. Edge pieces first.** Filter the jigsaw tray to outer pieces. Show all again with every placed piece still fixed.
- [ ] **782. A picture under my puzzle.** Choose a faint guide image beneath empty spaces. Removing it does not lift placed pieces.
- [ ] **783. Two people share a memory board.** Take turns searching for pairs on one board. Either person can pass and all matches belong to the pair.
- [ ] **784. Road through a chosen stop.** Select a reachable intermediate tile on the bus puzzle. A complete road must visit it and the original destination.
- [ ] **785. Repair just one stretch.** After a road is complete, close a tile on a level with an alternate solution. Keep the unaffected road and offer a way back.

## Bowling, golf and fishing

[ui-bowling.js](../../../src/ui-bowling.js) · [ui-golf.js](../../../src/ui-golf.js) · [ui-fishing.js](../../../src/ui-fishing.js) · [hobby-rules.js](../../../src/hobby-rules.js)

- [ ] **786. Try a particular spare.** Start from a chosen pin arrangement and restore it after a roll, without replaying the whole lane.
- [ ] **787. Share a frame with Morgan.** Let Morgan take the second ball at the pins the player left. Either partner can pass the turn back.
- [ ] **788. Golf from a new angle.** Choose between two starting points on the same hole. Each preview shows the actual obstacles from that point.
- [ ] **789. Remember my last shot.** Toggle a still line of the last golf path before aiming again. A new hole clears it without replaying motion.
- [ ] **790. A closer look at a fish.** Inspect an enlarged catch and compare its markings with a second species. Return to the same keep-or-release choice.

## My garden and Potted plants

[garden.js](../../../src/garden.js) · [ui-garden.js](../../../src/ui-garden.js) · [potted-plants.js](../../../src/potted-plants.js) · [ui-potted-plants.js](../../../src/ui-potted-plants.js)

- [ ] **791. Plan the next planting.** Reserve a crop for an occupied plot. Harvesting offers the plan but does not plant it automatically.
- [ ] **792. A basket for two purposes.** Choose a quantity to share and keep the remainder. Backing out restores the previous basket count.
- [ ] **793. A view of another season.** Preview a planted bed in a different season. Growth and harvest dates in the saved garden stay unchanged.
- [ ] **794. Arrange the pots.** Move a pot to a new position. Plant identity, growth and the button description travel with it.
- [ ] **795. A second offer to Walt.** When Walt would like something different, offer a different harvest or keep both. Only an accepted item leaves the basket.

## My pet and Pet school

[pet-care.js](../../../src/pet-care.js) · [pet-school.js](../../../src/pet-school.js) · [ui-my-pet.js](../../../src/ui-my-pet.js) · [ui-pet-school.js](../../../src/ui-pet-school.js)

- [ ] **796. Offer two toys.** Let the pet approach one toy or neither. The person can put both away without reducing a care measure.
- [ ] **797. A familiar place to rest.** Choose a resting corner and place a blanket there. The pet can rest there or stay where it is.
- [ ] **798. A gesture for a trick.** Use a visual cue card to ask for a learned trick. The pet animation follows the selected cue even with all sound off.
- [ ] **799. A short routine together.** Arrange two known tricks in order and insert a break. Stop after either trick without changing learning progress.
- [ ] **800. A visit without performing.** Invite a familiar fictional visitor to sit quietly near the pet. Declining play ends with the pet’s space respected.

## Where to extend coverage

[hobby-rules.test.js](../../../tests/hobby-rules.test.js) · [create-play.test.js](../../../tests/create-play.test.js) · [play-phase2.test.js](../../../tests/play-phase2.test.js)

[hobby-play.spec.js](../../../browser-tests/hobby-play.spec.js) · [games-and-making.spec.js](../../../browser-tests/games-and-making.spec.js) · [free-play.spec.js](../../../browser-tests/free-play.spec.js) · [play-phase2.spec.js](../../../browser-tests/play-phase2.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Making things my way](39-making-things.md) · [More ways to enjoy an outing →](41-adventures.md)
