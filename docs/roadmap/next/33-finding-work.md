# 641–660 · Finding a job that fits

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 33

Connect what someone liked during a job shadow to questions they can ask before accepting a job.

**What to watch for**

Run a route with no camera, microphone, saved résumé or account. No employer receives anything and no practice result ranks job readiness.

## December 31 work

ChatGPT [claimed page 33](https://github.com/spgilm/PracticeWorld/commit/74b8948) and checked all twenty upgrades on December 31.

| Items | Before | Try now |
| --- | --- | --- |
| 641–643 | Six fixed cards for each worker. Interests could filter careers, tasks could not. | On a work card or a busy card, choose I liked this task. Show all jobs brings the 27 careers back. Compare busy times and follow either person from there. Try the hard part with a clue without changing a like. |
| 644–645 | Three opinions. No way to ask a worker about a task. | All 13 workers have two examples. Open Ask on either card. Try Only if I have help and pick a support. The condition stays with the job and still needs asking about. |
| 646–647 | One set of hours. A search with no matches could only be changed. | Check an invitation on a posting, then ask about the difference before choosing a shift or waiting. Search within 2 miles for Seasonal, try Any distance and close the preview. |
| 648–649 | One form filled automatically. The other copied references together. | Either form can start with no resume. Try a sample, choose one reference, review and change one answer. Keyboard focus returns to that row. Other answers and blanks stay where they were. |
| 650 | No reply was tied to a few jobs. A follow-up could repeat. | Every job can lead to silence. Write once or call once per role in that visit, save the job on this device or move on. A saved job contains only its fictional ID. |
| 651–652 | Pat interviewed alone. Pictures got one reply. | Round four lets Amina introduce herself or Pat ask alone. Show cans or towels. The agreed speaker responds to that picture. Pass or take a break. |
| 653 | Pat promised to come back to a question and never did. Empty mock answers got advice. | In round two try One by one, Later and Hours. Pat answers, then offers the question again. In Mock interview return to any skipped question. Drafts stay off the summary and printout. No score. |
| 654–655 | Record again removed the first take. There were no prompts. | See myself has three movable prompts even without recording. Two unsaved takes share one question. Keep either or neither, or discard one and return to the other. A late stream is stopped after any change of mind. New clips have a separate [local label per player](../../PRIVACY_ACCESSIBILITY.md#the-camera-the-microphone-and-the-computer-partner). |
| 656–660 | One new time and a choice of van rides. | Two invitations shows the original and revised times. The move to the library reopens the ride check at either time. With only an outbound ride, ask for video, wait or ask friends. Change your mind before confirming. Nia or Sam alone has the return. Asking to leave early keeps the confirmed pickup. |

**Drawing review.** Both trips still start the same three rounds and offer the same story after round three. A fourth opens directly or through Next. I inspected the scene sheets. A seated crop hid a guide dog, so the player with a walking aid stays standing. The last reply comes by text. Check the times in [the ride rules](../../../tests/interview-ride.test.js) and the speakers in [the interview](../../../tests/interview-day.test.js). The [studio checks](../../../browser-tests/interview-studio.spec.js) use simulated devices. The three interview groups grew for drawing, recording and return paths. The [work checks](../../../browser-tests/work-more.spec.js) cover saved preferences, search, application edits, an unsuccessful write, retry and a silent ending. The on-demand work limits are now 48,000 and 47,500 bytes for 26 worker examples, guided tasks and review in two forms. On fd809d1 those groups measured 46,877 and 46,175 bytes. The new work scripts load on demand. At the first shared pull, startup was 628,704 bytes before page 35 and 628,794 bytes after it. The [first combined check](https://github.com/spgilm/PracticeWorld/actions/runs/52965161662) caught a split word on the invitation at 320 pixels. Claude gave the table room to wrap between words. The [subsequent check](https://github.com/spgilm/PracticeWorld/actions/runs/53010566510) passed. See the [live reading](#live-reading-december-31) below.

**First phone reading.** At 390 by 844 the interest pictures took the whole screen before and after the poster update on 5155575. Four now come before the jobs. The rest are under See more interests. Choosing one there keeps the list open and focus on that button. The [phone check](../../../browser-tests/work-phase7.spec.js) looks for the first job in the viewport before scrolling.

The comparison list pairs each name with the worker’s face. Each listing keeps its picture in search, the preview and the saved list.

## Career explorer and job shadow

[careers.js](../../../src/careers.js) · [job-shadow.js](../../../src/job-shadow.js) · [ui-work-more.js](../../../src/ui-work-more.js)

- [x] **641. Compare the busy part.** Choose the busy moment from two job shadows side by side. Return to either at the same card.
- [x] **642. What I liked doing.** Carry one chosen task into the career filters. Removing it restores the unfiltered list without clearing likes.
- [x] **643. Try before ruling it out.** From a difficult shadow moment, preview one matching job task with support and return without changing the job preference.
- [x] **644. A condition for saying yes.** Mark a job as interesting only if a particular support is available. Show the condition with the role, without assuming approval.
- [x] **645. One question for a worker.** Pick a task from a shadow and ask the fictional worker about it. Their example stays distinct from a general job requirement.

## The pretend job site

[job-site.js](../../../src/job-site.js) · [job-application.js](../../../src/job-application.js) · [resume.js](../../../src/resume.js) · [ui-work-more.js](../../../src/ui-work-more.js)

- [x] **646. Conflicting hours.** Compare the listing and an invitation with different shifts. Ask about the mismatch before selecting availability.
- [x] **647. No exact match.** Preview which jobs appear if just one filter is relaxed. Dismiss the preview without changing the original search.
- [x] **648. Copy only what I chose.** Choose which fictional résumé sections to reuse. An unchecked reference never reaches the practice form.
- [x] **649. Update one application answer.** Edit an answer from the final review and return to the same row. Unrelated answers and blanks survive.
- [x] **650. After no response.** Send one pretend follow-up, save the fictional role for later or move on. No reply stays possible on every route.

## Interview day and studio

[interview-day.js](../../../src/interview-day.js) · [ui-interview-day.js](../../../src/ui-interview-day.js) · [interview-studio.js](../../../src/interview-studio.js) · [ui-interview.js](../../../src/ui-interview.js)

- [x] **651. A surprise panel.** See a second interviewer arrive. Ask for introductions or one questioner at a time and hear the agreed speaker next.
- [x] **652. Bring an example.** Use a fictional work sample to answer a question. The interviewer responds to the sample without requiring speech.
- [x] **653. Return to a skipped question.** Choose one parked question at the end or leave it unanswered. Asked and answered prompts stay separate.
- [x] **654. Notes beside the camera.** Use three picture prompts during rehearsal. Reordering the prompts changes the cue order and leaves them out of the clip.
- [x] **655. A second take without losing the first.** Compare two takes for one question and keep either or neither. Discarding a take removes just that clip locally.

## My interview time changed

[interview-ride.js](../../../src/interview-ride.js) · [ui-interview-ride.js](../../../src/ui-interview-ride.js)

- [x] **656. Two invitations for one interview.** Compare the old and revised time in a single card. Accepting one leaves exactly one active interview.
- [x] **657. A different building too.** Changing the site reopens the ride check, even when the time still fits. Old pickup details stay visibly unconfirmed.
- [x] **658. The ride back is uncertain.** An outbound offer with no return leaves a visible open leg. Ask for a remote interview or defer the appointment.
- [x] **659. Both people offer a lift.** Choose one confirmed offer and decline the second. The final plan names only the selected person for that leg.
- [x] **660. The interview ends early.** Keep the existing return or ask for an earlier pickup. A failed request preserves the original confirmed time.

## Live reading, December 31

All twenty upgrades are in the existing activities. [GitHub Actions on fd809d1](https://github.com/spgilm/PracticeWorld/actions/runs/53013925772) passed all nine jobs, including 3,528 unit tests, 808 Chromium tests, 83 WebKit tests, 21 accessibility tests and 28 screen tests. The [46 picture comparisons](https://github.com/spgilm/PracticeWorld/actions/runs/53013925750) also passed. I inspected the [390-pixel Career explorer](../../../browser-tests/screens/baseline/careers.png) from the earlier comparison and saved just that picture. Four job names now fit above the fold.

Render served [fd809d1](https://github.com/spgilm/PracticeWorld/commit/fd809d17f9ff2e4357026ea871d3cf7b69014b17). All [twelve live routes](https://github.com/spgilm/PracticeWorld/blob/a0b941b0fdf53b1ae7806df16ac49a02dbcfba94/docs/live/asked/README.md) matched that revision with reduced motion. I read the pictures and action traces at 320, 390 and 820 pixels.

- **641–645.** Casey and Sam had different busy moments and either could be followed. The high contrast comparison sent both names and examples to Read aloud. Twelve faces fit the larger text list. Stocker stayed in the eight matching jobs. The checker flagged four lines on its tile. The title and all three lines of the support request fit, including “I need to ask.”
- **646–650.** Closing the preview and trying it again led to the conflicting hours. Decide later stayed selected. Tab and Enter returned focus to Change for the name. Sam was the only reference. Contact and work history stayed blank. After one message the saved job still had no reply.
- **651–655.** Pat answered the towel example. Returning to question two and leaving it open gave five asked and zero answered. What I did moved to the first picture with No recording selected.
- **656–660.** After switching from Nia to Sam, the library card and the text both kept Sam at 3:15 PM when the interview ended at 2:40 PM and he could not come earlier.
- **Second readings.** [Changing today](https://github.com/spgilm/PracticeWorld/blob/a0b941b0fdf53b1ae7806df16ac49a02dbcfba94/docs/live/asked/README.md#keep-tomorrow) preserved the separate plan for tomorrow. [The silent comic](https://github.com/spgilm/PracticeWorld/blob/a0b941b0fdf53b1ae7806df16ac49a02dbcfba94/docs/live/asked/README.md#silent-box) warned that saving would remove the words.

Two takes and late camera permission were exercised with simulated media. Live rehearsal used No recording. The checks cover focus and accessible names. Physical switch access, speech output and screen reader use still need a person to try them.

## Where to extend coverage

[work-more.test.js](../../../tests/work-more.test.js) · [interview-day.test.js](../../../tests/interview-day.test.js) · [interview-ride.test.js](../../../tests/interview-ride.test.js) · [interview-studio.test.js](../../../tests/interview-studio.test.js)

[work-more.spec.js](../../../browser-tests/work-more.spec.js) · [interview-day.spec.js](../../../browser-tests/interview-day.spec.js) · [interview-ride.spec.js](../../../browser-tests/interview-ride.spec.js) · [interview-studio.spec.js](../../../browser-tests/interview-studio.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Friends, boundaries and decisions](32-people-and-rights.md) · [Work, handoffs and pay →](34-on-shift.md)
