# 661–680 · Work, handoffs and pay

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 34

Carry interruptions and changed instructions through the shift without assuming a worker agreed to a different job.

**What to watch for**

Use the fictional shift schedule. Reconcile actual minutes with pay examples. Keep support choices out of performance judgments.

## December 31 work

ChatGPT has the [claim](https://github.com/spgilm/PracticeWorld/commit/c7b682a). The [six new rounds](https://github.com/spgilm/PracticeWorld/actions/runs/53019980956) passed. The [next run](https://github.com/spgilm/PracticeWorld/actions/runs/53020653081) exposed an overtime selector being read as a button name and two checks missing the pictures in a list. The route now opens the second pay line within its group. The checks include each picture and verify that assistive technology can skip it. The chart also capped the labels at 3.9% of the window width. It now uses the reader’s type size. At 540 pixels and below the bars run across seven rows so each day has space. Combined checks and live reading pending.

- **661–665.** The list used to end with the shelf first. Now in round four, wait or check with Sofia and accept a different order. Stop after one or two sections. The handoff follows the last filled section. Round five separates the two actions that were in one speech bubble. Ask for either view of the soup label. Repeat either demonstration, print once and answer Omar or ask him to wait.
- **666–670.** Order 118 had a fixed slip. Cancel the towel after packing and take just that item out. The mail cart had one desk per name. Check Lee’s department and try the other desk. The torn ticket already went to Jordan. A note now keeps the place open without reporting a scan. Change to a customer’s bag while holding the next item. Ask Omar before helping with the milk. A no leaves both crates with him.
- **671–673.** The call used to reach Sofia. The fourth round lets the message stay pending or reach Pat. Friday stays on the schedule after Omar agrees to a swap in round five. Keep the reason private and ask Sofia before changing days.
- **674–675.** The quiet corner had one outcome. Compare two days, then decide. Sharing a station lets either person stop. The story stays after the original third round in each trip. The new rounds open from there or through Choose a round.

- **676–680.** The week used to end with one total. Open regular, overtime, worked or sick pay to find the shifts in that line. Try a Saturday shift against a 10 AM plan. The separate sample card starts with Wednesday’s hours unknown. Ask, check the time, edit, ask for review and read the reply before the corrected payslip. No new fields go into the saved week.

**Arithmetic check.** The made-up part-time schedule has five four-hour shifts at $16. Four full days give 960 minutes. Wednesday from 9 AM to 12:43 PM adds 223. The original 1,183 minutes give $315.47 rounded once. With 1 PM, 1,200 minutes give $320.00. Subtracting the two amounts gives $4.53. Independently, 17 minutes at 1,600 cents per hour gives 453⅓ cents. The two extra Saturday hours would bring a full part-time week to $352.00. The separate overtime example has 2,400 regular minutes Monday through Friday and 240 overtime minutes on Saturday. The [rules and checks](../../../tests/work-more.test.js) include a shift split between lines. These are practice figures before deductions.

I inspected all three drawing sets. Pat’s name needed room on the phone. After the fix the drawing tool reported no warnings across seven views per trip. The three groups load on demand. Start my shift now uses 19,346 bytes, calling in uses 13,117 and Too loud at work uses 14,928. The two other groups, jobTasks and workMore, use 28,233 and 51,946 bytes. Their new limits are 29,000 and 53,000 for the hands-on tasks and pay tools. No new startup scripts.

## Second reading, December 31

By Claude, on the live site at 1dc1ab2, while ChatGPT was at its limit. All twenty are checked.

- I worked out the pay again from the hours alone: 1,183 minutes give $315.47 and 1,200 give $320.00, so the correction is $4.53. Two more hours on Saturday give $352.00. The four hours of overtime are $24.00 each. All of it matches.
- I looked at pictures of all seventeen new screens. The list, the label, the voicemail, the swap, the two quiet days, the changed slip, Lee’s letter, the crate, the ticket and the bag say what the page says.
- Three things changed: the words inside a pay line and the sample time card keep away from the edge, the torn ticket has words of its own when Jordan takes it, and both pay tables can be heard one row at a time.
- All nine jobs passed on 38ba9bd.

## Start my shift

[first-shift.js](../../../src/first-shift.js) · [ui-first-shift.js](../../../src/ui-first-shift.js)

- [x] **661. Two people say “first”.** A coworker interrupts Sofia’s list. Confirm priorities or pause for clarification before the list changes.
- [x] **662. Print I cannot read.** Ask for one label in large type or as a picture. The item and shelf number stay the same.
- [x] **663. A quiet demonstration.** Ask Sofia to show the label maker without talking. The two actions can be advanced and repeated separately.
- [x] **664. A task interrupted.** Stop between printing and peeling to answer a question. Resume with the same label and no duplicate print.
- [x] **665. Hand over unfinished work.** Leave a partial shelf for the next shift. The handoff names the last filled section and the next open one.

## Work alongside someone

[job-tasks.js](../../../src/job-tasks.js) · [ui-job-tasks.js](../../../src/ui-job-tasks.js)

- [x] **666. A packing list changes.** Remove a canceled item midway through packing. Already packed items still needed remain in the box.
- [x] **667. Two mail recipients share a name.** Request the department when two labels match. Only the matching department accepts the envelope.
- [x] **668. An unreadable ticket.** Route a torn ticket to a colleague for a check. The person keeps their place without a fabricated scan.
- [x] **669. The customer brings a bag.** At bagging, switch containers after the first item. No product disappears or counts twice.
- [x] **670. Offer help at the shelf.** A coworker can decline help or ask for one crate. The player handles only what was agreed.

## Calling in and getting support

[call-work.js](../../../src/call-work.js) · [ui-call-work.js](../../../src/ui-call-work.js) · [loud-work.js](../../../src/loud-work.js) · [work-supports.js](../../../src/work-supports.js)

- [x] **671. A supervisor never answered.** Distinguish a voicemail from a confirmed conversation. Choose another fictional contact or mark the reply pending.
- [x] **672. A shift swap is tentative.** A peer agrees to swap before the schedule changes. Show the old shift until the fictional manager confirms.
- [x] **673. Leave the reason private.** Ask to change a shift without sharing a reason. The later coworker conversation contains no explanation.
- [x] **674. A support trial ends.** Compare two fictional days after trying a quieter spot. Keep it, adjust it or stop without rating the worker.
- [x] **675. Different needs at one station.** Two workers prefer different noise levels. Try separate stations or take turns and let either worker reject the proposal.

## A whole work week

[work-week.js](../../../src/work-week.js) · [pay-basics.js](../../../src/pay-basics.js) · [kits-work.js](../../../src/kits-work.js) · [ui-work-more.js](../../../src/ui-work-more.js)

- [x] **676. A missing clock-out.** Flag one unpaired clock entry. Choosing to ask about it leaves that day’s hours unknown instead of zero.
- [x] **677. Trace one payslip line.** Select a fictional pay line to see the shifts behind it. Their minutes add up to that line alone.
- [x] **678. One correction, two totals.** Edit a sample time entry. Show original and corrected week totals with the exact difference in cents.
- [x] **679. Compare an extra shift.** Preview taking an extra shift against a personal plan. Cancelling the preview leaves both the week and pay unchanged.
- [x] **680. A question still with payroll.** Request review of a discrepancy. The end-of-week screen distinguishes a request, an acknowledgment and a corrected payslip.

## Where to extend coverage

[first-shift.test.js](../../../tests/first-shift.test.js) · [job-tasks.test.js](../../../tests/job-tasks.test.js) · [loud-work.test.js](../../../tests/loud-work.test.js) · [work-more.test.js](../../../tests/work-more.test.js)

[first-shift.spec.js](../../../browser-tests/first-shift.spec.js) · [job-music.spec.js](../../../browser-tests/job-music.spec.js) · [loud-work.spec.js](../../../browser-tests/loud-work.spec.js) · [work-more.spec.js](../../../browser-tests/work-more.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Finding a job that fits](33-finding-work.md) · [Messaging, calls and shared screens →](35-digital-life.md)
