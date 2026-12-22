/** Illinois: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"IL",name:"Illinois",checked:"2026-12-22",
 refs:{
  ilOIG:["59 Ill. Adm. Code 50.20 · Reporting to the Inspector General","https://www.law.cornell.edu/regulations/illinois/Ill-Admin-Code-tit-59-SS-50.20"],
  ilAPS:["Illinois Department on Aging · Adult Protective Services hotline","https://ilaging.illinois.gov/"],
  ilKids:["Illinois DCFS · How to report child abuse","https://dcfs.illinois.gov/safe-kids/reporting.html"],
  ilMeds:["59 Ill. Adm. Code 116.40 · Training staff to give medication","https://www.law.cornell.edu/regulations/illinois/Ill-Admin-Code-tit-59-SS-116.40"]
 },
 rules:{
  abuse:[
   "In a community agency: call the Inspector General (OIG) Hotline at 1-800-368-1463 immediately, and no later than 4 hours after finding out about alleged abuse, neglect or financial exploitation by staff or the agency.",
   "At home: for an adult 60 or older, or an adult 18 to 59 with a disability, call Adult Protective Services at 1-866-800-1409, 24 hours a day.",
   "Children: call the DCFS hotline at 1-800-252-2873 (1-800-25-ABUSE).",
   "In an emergency, call 911 first."],
  incidents:[
   "A death in an agency program is reported to the OIG Hotline within 24 hours. Suspected abuse or neglect is still due within 4 hours.",
   "If you see, are told of or suspect abuse, it must be reported, following your agency’s steps (59 Ill. Adm. Code 50.20).",
   "An incident report never replaces an abuse report."],
  medication:[
   "Direct care staff may give medication only after a Nurse-Trainer trains and authorizes them. The core direct support training comes first (59 Ill. Adm. Code 116.40).",
   "You are authorized for each person and their medications, not for everyone at once."]
 },
 sources:{abuse:["ilOIG","ilAPS","ilKids"],incidents:["ilOIG"],medication:["ilMeds"]}
});
