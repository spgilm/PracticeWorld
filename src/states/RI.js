/** Rhode Island: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"RI",name:"Rhode Island",checked:"2026-12-20",
 refs:{
  riQA:["RI BHDDH · Reporting abuse (developmental disabilities)","https://bhddh.ri.gov/developmental-disabilities/reporting-abuse"],
  riLaw:["R.I. Gen. Laws § 40.1-27-2 · Duty to report","https://webserver.rilegislature.gov/statutes/TITLE40.1/40.1-27/40.1-27-2.htm"],
  riWhere:["RI EOHHS · Where to report abuse (PDF)","https://eohhs.ri.gov/sites/g/files/xkgbur226/files/2026-02/RI%20CI%20Education%20Materials%20%281%29.pdf"],
  riMeds:["212-RICR-10-05-1.11 · Medication in developmental disability organizations","https://regulations.justia.com/states/rhode-island/title-212/chapter-10/subchapter-05/part-1/section-212-ricr-10-05-1-11"]
 },
 rules:{
  abuse:[
   "Abuse, neglect or mistreatment of a person with a developmental disability: call the BHDDH Quality Assurance hotline at 401-462-2629. It is open 24 hours a day, every day.",
   "Rhode Island law (R.I. Gen. Laws § 40.1-27-2) also requires a written report to BHDDH within 24 hours or by the end of the next business day.",
   "Adults 60 and over: also report to the Office of Healthy Aging Adult Protective Services, 401-462-0555, 24 hours a day.",
   "Children under 18: also report to DCYF at 1-800-RI-CHILD (1-800-742-4453), 24 hours a day.",
   "In an emergency, call 911 first."],
  incidents:[
   "Write incident reports the way your agency’s policy says. When an incident could involve abuse, neglect or mistreatment, also call the BHDDH Quality Assurance hotline, 401-462-2629.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In licensed developmental disability organizations, staff may give medication only after documented medication administration training by a professional nurse (212-RICR-10-05-1.11).",
   "The medication record lists every staff member allowed to give medication. After a medication error, follow your agency’s protocol and contact the agency nurse or prescriber."]
 },
 sources:{"abuse":["riQA","riLaw","riWhere"],"incidents":["riQA"],"medication":["riMeds"]}
});
