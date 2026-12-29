# The pictures you asked for

Look ran on 7fdf78e. Each picture says where it came from. The list is [ask.json](../ask.json). A new list replaces these.

## price

![At the checkout](price.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:pay-checkout`, then `.trip-rounds summary`, `4. Check the price`.
- Replay in ask.json with `{"picture":"price","open":"tile:pay-checkout","press":[".trip-rounds summary","4. Check the price"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `4. Check the price`.
- The words: Mei’s screen says the soup is $5.50. The tag on the shelf said $4.50.
- Touch areas in pixels: Ask Mei 156×165 · Leave it 168×145
- Focus is on: Mei’s screen says the soup is $5.50. The tag on the shelf sa
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## bag

![At the checkout](bag.jpg)

- Picture from the workflow copy.
- 320 by 844. Requested `tile:pay-checkout`, then `.trip-rounds summary`, `4. Check the price`, `[data-tap=ask]`, `[data-tap=keep]`.
- Replay in ask.json with `{"picture":"bag","open":"tile:pay-checkout","press":[".trip-rounds summary","4. Check the price","[data-tap=ask]","[data-tap=keep]"],"waitFor":"","width":320,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `4. Check the price` → `ask` → `keep`.
- The words: “A paper bag is 10¢. A used box is free,” says Mei.
- Touch areas in pixels: 10¢ 68×90 · Free 68×90 · None 68×90
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## reader

![At the checkout](reader.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:pay-checkout`, then `.trip-rounds summary`, `4. Check the price`, `[data-tap=skip]`, `[data-tap=box]`, `[data-tap=card]`, `[data-tap=again]`.
- Replay in ask.json with `{"picture":"reader","open":"tile:pay-checkout","press":[".trip-rounds summary","4. Check the price","[data-tap=skip]","[data-tap=box]","[data-tap=card]","[data-tap=again]"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `4. Check the price` → `skip` → `box` → `card` → `again`.
- The words: Look first. If the first time worked, you’d pay twice.
- Touch areas in pixels: Ask Mei 107×166 · Pay again 129×141
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## swap-close

![At the checkout](swap-close.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:pay-checkout`, then `.trip-rounds summary`, `2. It costs too much`, `[data-tap=remove]`, `[data-tap=chicken]`, `Close view`.
- Replay in ask.json with `{"picture":"swap-close","open":"tile:pay-checkout","press":[".trip-rounds summary","2. It costs too much","[data-tap=remove]","[data-tap=chicken]","Close view"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `2. It costs too much` → `remove` → `chicken` → `Close view`.
- The words: “No problem,” says Mei. Now it’s $15.
- Touch areas in pixels: Pay 168×145 · Pick again 156×145
- Focus is on: Close view
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## refund

![At the checkout](refund.jpg)

- Picture from the workflow copy.
- 390 by 844, dark look. Requested `tile:pay-checkout`, then `.trip-rounds summary`, `5. My refund`, `[data-tap=ask]`, `[data-tap=both]`.
- Replay in ask.json with `{"picture":"refund","open":"tile:pay-checkout","press":[".trip-rounds summary","5. My refund","[data-tap=ask]","[data-tap=both]"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":true,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `5. My refund` → `ask` → `both`.
- The words: That’s $17. You have $16. The $7 isn’t there yet.
- Touch areas in pixels: $8 85×112 · $17 85×112 · Home 85×112
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## numbers

![Order at the counter](numbers.jpg)

- Picture from the workflow copy.
- 320 by 844. Requested `tile:order-counter`, then `.trip-rounds summary`, `5. Two orders`, `[data-tap=give]`, `[data-tap=change]`.
- Replay in ask.json with `{"picture":"numbers","open":"tile:order-counter","press":[".trip-rounds summary","5. Two orders","[data-tap=give]","[data-tap=change]"],"waitFor":"","width":320,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `5. Two orders` → `give` → `change`.
- The words: Your slip says 36. Two orders are ready: 36 and 63.
- Touch areas in pixels: 36 61×102 · 63 61×102 · Show me 91×133
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## missing

![Order at the counter](missing.jpg)

- Picture from the workflow copy.
- 390 by 844, the player uses a power chair. Requested `tile:order-counter`, then `.trip-rounds summary`, `5. Two orders`, `[data-tap=give]`, `[data-tap=change]`, `[data-tap=mine]`.
- Replay in ask.json with `{"picture":"missing","open":"tile:order-counter","press":[".trip-rounds summary","5. Two orders","[data-tap=give]","[data-tap=change]","[data-tap=mine]"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":"power-chair"}`.
- Completed actions: `.trip-rounds summary` → `5. Two orders` → `give` → `change` → `mine`.
- The words: You have the soup and the sandwich. Your receipt says a roll too. The roll isn’t here.
- Touch areas in pixels: Wait 112×160 · Money back 145×127
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## gone

![Order at the counter](gone.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:order-counter`, then `.trip-rounds summary`, `4. The last one is gone`.
- Replay in ask.json with `{"picture":"gone","open":"tile:order-counter","press":[".trip-rounds summary","4. The last one is gone"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `4. The last one is gone`.
- The words: You pick the sandwich. “Sorry,” says Morgan. “The last one is gone.” You didn’t pay yet.
- Touch areas in pixels: Menu 123×65 · Leave 114×65
- Focus is on: You pick the sandwich. “Sorry,” says Morgan. “The last one i
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## left

![Can I borrow some money?](left.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:lend-money`, then `.trip-rounds summary`, `4. Lunch money`, `[data-tap=lend]`.
- Replay in ask.json with `{"picture":"left","open":"tile:lend-money","press":[".trip-rounds summary","4. Lunch money","[data-tap=lend]"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `4. Lunch money` → `lend`.
- The words: On Friday Omar gives you $4. “I’ll bring the rest next week,” he says.
- Touch areas in pixels: OK 66×59 · Write it 106×59 · Which day? 145×59
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## shares

![Can I borrow some money?](shares.jpg)

- Picture from the workflow copy.
- 390 by 844, Larger text. Requested `tile:lend-money`, then `.trip-rounds summary`, `5. Bowling for three`, `[data-tap=ok]`, `[data-tap=one]`.
- Replay in ask.json with `{"picture":"shares","open":"tile:lend-money","press":[".trip-rounds summary","5. Bowling for three","[data-tap=ok]","[data-tap=one]"],"waitFor":"","width":390,"height":844,"larger":true,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.trip-rounds summary` → `5. Bowling for three` → `ok` → `one`.
- The words: One game is $15. For two, that’s $7.50 each. Nobody has paid yet.
- Touch areas in pixels: OK 119×59 · Another day 158×59
- Focus is on: the window itself
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## jars

![Everyday money](jars.jpg)

- Picture from the workflow copy.
- 390 by 844. Requested `tile:money2`, then `Savings jar`, `Save for two things`.
- Replay in ask.json with `{"picture":"jars","open":"tile:money2","press":["Savings jar","Save for two things"],"waitFor":"","width":390,"height":844,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `Savings jar` → `Save for two things`.
- Focus is on: Put both jars together
- The app asked the voice for nothing.
- Nothing spills out or looks tight.

## answers

![My interview time changed](answers.jpg)

- Picture from the workflow copy.
- 390 by 1200. Requested `tile:interview-ride`, then `.hobby-keys summary`.
- Replay in ask.json with `{"picture":"answers","open":"tile:interview-ride","press":[".hobby-keys summary"],"waitFor":"","width":390,"height":1200,"larger":false,"contrast":false,"dark":false,"live":false,"listen":false,"arms":"","mobility":""}`.
- Completed actions: `.hobby-keys summary`.
- The words: Nia can drive you to tomorrow’s 10 AM interview. Amina asks, “Can we meet at 2 PM instead?”
- Touch areas in pixels: My ride 93×59 · In writing 121×59 · New day 104×59
- Focus is on: Play with buttons
- The app asked the voice for nothing.
- Nothing spills out or looks tight.
