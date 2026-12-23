# Wave 14 · Phone and online (items 396–410)

Started December 22, 2026.

## Stories

Eleven stories under Phones and online (`src/stories-digital.js`, group `digital`).

| Story | What it is about | Item |
| --- | --- | --- |
| "This is my new number" | calling the old number, asking something only Nia knows | 397 |
| I'm locked out | the notebook, the code, and a caller who wants the code | 399 |
| $9.99, every month | finding "Cancel", or deciding to keep it | 401 |
| The $19 shoes | a clock that starts again, shipping for $24 | 402 |
| Before I post it | a yes that isn't there, a house number, taking it down | 403 |
| He won't stop writing | blocking, pictures of the messages, reporting | 404 |
| The computer said so | a wrong last bus, and two answers | 405 |
| It wrote it for me | too angry, too sorry, and a wrong day | 406 |
| My phone is so slow | a pop-up that lies, and photos saved first | 407 |
| Your parcel is waiting | the shop's own app instead of the link | 408 |
| I left my phone on the bus | locking it, a safe place to meet | 409 |

## Hands-on activities

"Phone and online, hands on" has thirteen (`src/kits-phone.js`): eight new messages (396), who is it really (397, 408), what can this app use (398), get back into my account (399), try out phone settings (400), stop a payment I forgot (401), same lamp two shops (402), who gets to see this photo (403), when someone is mean online (404), would I check that (405), is this what I meant (406), my phone acts strange (407), and if I lose my phone (409).

**Try out phone settings** is a new kind of activity: a pretend phone that shows bigger letters, bold, colors, space, captions and how a message comes in. "Put it all back" returns it to the start. It changes nothing in the app itself.

## Data audit (410)

`tests/kits.test.js` checks that the activities have no box to type in and no way to send, that every phone number is one of the 555-01xx numbers set aside for stories (or a real help line), that every web address ends in `.example`, and that kept cards don't sync. The app link lists of official sources are the only real addresses.

## Sources

Checked December 22, 2026: [FTC, spam texts](https://consumer.ftc.gov/articles/how-recognize-and-report-spam-text-messages), [FTC, fake emergencies](https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money), [FTC, free trials and auto-renewals](https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions), [FTC, phones](https://consumer.ftc.gov/articles/how-protect-your-phone-hackers), [FCC, lost devices](https://www.fcc.gov/consumers/guides/protect-your-mobile-device), [U.S. Fire Administration, batteries](https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/batteries/).
