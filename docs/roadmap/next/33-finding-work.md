# 641–660 · Finding a job that fits

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 33

Connect what someone liked during a job shadow to questions they can ask before accepting a job.

**What to watch for**

Run a route with no camera, microphone, saved résumé or account. No employer receives anything and no practice result ranks job readiness.

## December 31 work

ChatGPT has the [page 33 claim](https://github.com/spgilm/PracticeWorld/commit/74b8948). All changes use the existing activities.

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

**Drawing review.** Both trips still start the same three rounds and offer the same story after round three. A fourth opens directly or through Next. I inspected the scene sheets. A seated crop hid a guide dog, so the player with a walking aid stays standing. The last reply comes by text. Check the times in [the ride rules](../../../tests/interview-ride.test.js) and the speakers in [the interview](../../../tests/interview-day.test.js). The [studio checks](../../../browser-tests/interview-studio.spec.js) use simulated devices. The three interview groups grew for drawing, recording and return paths. The [work checks](../../../browser-tests/work-more.spec.js) cover saved preferences, search, application edits, an unsuccessful write, retry and a silent ending. The on-demand work limits are now 48,000 and 47,500 bytes for 26 worker examples, guided tasks and review in two forms. Page 33 adds no startup code. At the first shared pull, startup was 628,704 bytes before page 35 and 628,794 bytes after it. The [first combined check](https://github.com/spgilm/PracticeWorld/actions/runs/52965161662) caught a split word on the invitation at 320 pixels. Claude gave the table room to wrap between words. The [subsequent check](https://github.com/spgilm/PracticeWorld/actions/runs/53010566510) passed. Final phone check and live reading pending.

**First phone reading.** At 390 by 844 the interest pictures took the whole screen before and after the poster update on 5155575. Four now come before the jobs. The rest are under See more interests. Choosing one there keeps the list open and focus on that button. The [phone check](../../../browser-tests/work-phase7.spec.js) looks for the first job in the viewport before scrolling.

The comparison list pairs each name with the worker’s face. Each listing keeps its picture in search, the preview and the saved list.

## Career explorer and job shadow

[careers.js](../../../src/careers.js) · [job-shadow.js](../../../src/job-shadow.js) · [ui-work-more.js](../../../src/ui-work-more.js)

- [ ] **641. Compare the busy part.** Choose the busy moment from two job shadows side by side. Return to either at the same card.
- [ ] **642. What I liked doing.** Carry one chosen task into the career filters. Removing it restores the unfiltered list without clearing likes.
- [ ] **643. Try before ruling it out.** From a difficult shadow moment, preview one matching job task with support and return without changing the job preference.
- [ ] **644. A condition for saying yes.** Mark a job as interesting only if a particular support is available. Show the condition with the role, without assuming approval.
- [ ] **645. One question for a worker.** Pick a task from a shadow and ask the fictional worker about it. Their example stays distinct from a general job requirement.

## The pretend job site

[job-site.js](../../../src/job-site.js) · [job-application.js](../../../src/job-application.js) · [resume.js](../../../src/resume.js) · [ui-work-more.js](../../../src/ui-work-more.js)

- [ ] **646. Conflicting hours.** Compare the listing and an invitation with different shifts. Ask about the mismatch before selecting availability.
- [ ] **647. No exact match.** Preview which jobs appear if just one filter is relaxed. Dismiss the preview without changing the original search.
- [ ] **648. Copy only what I chose.** Choose which fictional résumé sections to reuse. An unchecked reference never reaches the practice form.
- [ ] **649. Update one application answer.** Edit an answer from the final review and return to the same row. Unrelated answers and blanks survive.
- [ ] **650. After no response.** Send one pretend follow-up, save the fictional role for later or move on. No reply stays possible on every route.

## Interview day and studio

[interview-day.js](../../../src/interview-day.js) · [ui-interview-day.js](../../../src/ui-interview-day.js) · [interview-studio.js](../../../src/interview-studio.js) · [ui-interview.js](../../../src/ui-interview.js)

- [ ] **651. A surprise panel.** See a second interviewer arrive. Ask for introductions or one questioner at a time and hear the agreed speaker next.
- [ ] **652. Bring an example.** Use a fictional work sample to answer a question. The interviewer responds to the sample without requiring speech.
- [ ] **653. Return to a skipped question.** Choose one parked question at the end or leave it unanswered. Asked and answered prompts stay separate.
- [ ] **654. Notes beside the camera.** Use three picture prompts during rehearsal. Reordering the prompts changes the cue order and leaves them out of the clip.
- [ ] **655. A second take without losing the first.** Compare two takes for one question and keep either or neither. Discarding a take removes just that clip locally.

## My interview time changed

[interview-ride.js](../../../src/interview-ride.js) · [ui-interview-ride.js](../../../src/ui-interview-ride.js)

- [ ] **656. Two invitations for one interview.** Compare the old and revised time in a single card. Accepting one leaves exactly one active interview.
- [ ] **657. A different building too.** Changing the site reopens the ride check, even when the time still fits. Old pickup details stay visibly unconfirmed.
- [ ] **658. The ride back is uncertain.** An outbound offer with no return leaves a visible open leg. Ask for a remote interview or defer the appointment.
- [ ] **659. Both people offer a lift.** Choose one confirmed offer and decline the second. The final plan names only the selected person for that leg.
- [ ] **660. The interview ends early.** Keep the existing return or ask for an earlier pickup. A failed request preserves the original confirmed time.

## Where to extend coverage

[work-more.test.js](../../../tests/work-more.test.js) · [interview-day.test.js](../../../tests/interview-day.test.js) · [interview-ride.test.js](../../../tests/interview-ride.test.js) · [interview-studio.test.js](../../../tests/interview-studio.test.js)

[work-more.spec.js](../../../browser-tests/work-more.spec.js) · [interview-day.spec.js](../../../browser-tests/interview-day.spec.js) · [interview-ride.spec.js](../../../browser-tests/interview-ride.spec.js) · [interview-studio.spec.js](../../../browser-tests/interview-studio.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Friends, boundaries and decisions](32-people-and-rights.md) · [Work, handoffs and pay →](34-on-shift.md)
