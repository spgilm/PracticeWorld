/** New Hampshire: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NH",name:"New Hampshire",checked:"2026-12-20",
 refs:{
  nhAPS:["NH DHHS · Report adult abuse","https://www.dhhs.nh.gov/report-concern/adult-abuse"],
  nhBEAS:["NH BEAS · Abuse Hurts at Any Age (PDF)","https://Www.Dhhs.Nh.Gov/sites/g/files/ehbemt476/files/documents/2021-11/beas-abuse-hurts.pdf"],
  nhDCYF:["NH DHHS · Report child abuse","https://dhhs.nh.gov/report-concern/report-child-abuse"],
  nhRule:["NH He-E 701.03 · Adult protection reports","https://regulations.justia.com/states/new-hampshire/he/subtitle-he-e/chapter-he-e-700/part-he-e-701/section-he-e-701-03"],
  nhMeds:["NH He-M 1201 · Healthcare coordination and administration of medications","https://gc.nh.gov/rules/state_agencies/he-m1200.html"]
 },
 rules:{
  abuse:[
   "Anyone who believes a vulnerable adult is being abused, neglected or exploited must report immediately to the Bureau of Elderly and Adult Services (BEAS), 1-800-949-0470 or 603-271-7014 (RSA 161-F:46).",
   "After hours, on weekends and on holidays, call 911 or the local police.",
   "Children under 18: report immediately to DCYF Central Intake, 1-800-894-5533 in New Hampshire or 603-271-6562, 24 hours a day.",
   "In an emergency, call 911 first."],
  incidents:[
   "BEAS starts an investigation within 72 hours of a report, or right away when someone is in danger (He-E 701.03).",
   "Follow your area agency’s incident procedures too. An incident report never replaces an abuse report."],
  medication:[
   "In developmental services, only authorized providers or licensed persons may give medication (He-M 1201.04).",
   "To become an authorized provider, finish at least 8 hours of classroom training from a nurse trainer using the state curriculum, then pass the nurse trainer’s direct observation (He-M 1201.06).",
   "Write up a medication error or refusal right away and send it to the nurse trainer within 24 hours."]
 },
 sources:{"abuse":["nhAPS","nhBEAS","nhDCYF"],"incidents":["nhRule"],"medication":["nhMeds"]}
});
