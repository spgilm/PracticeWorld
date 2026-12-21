/** New York: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NY",name:"New York",checked:"2026-12-20",
 refs:{
  nyJC:["NY Justice Center · Reporting an incident","https://www.justicecenter.ny.gov/reporting-incident"],
  nyContact:["NY Justice Center · Contact us","https://www.justicecenter.ny.gov/contact-us"],
  nySCR:["NY OCFS Pub. 1159 · Reporting child abuse (PDF)","https://www.nyc.gov/assets/acs/pdf/child_welfare/OCFSPub1159.pdf"],
  nyOPWDD:["OPWDD · Contact us (reportable incidents)","https://opwdd.ny.gov/contact-us"],
  nyMeds:["NYSED · RN supervision of unlicensed staff in OPWDD settings","https://www.op.nysed.gov/professions/registered-professional-nursing/sed-omrdd-memorandum-of-understanding-for-rn-nursing-supervision"]
 },
 rules:{
  abuse:[
   "Mandated reporters must report abuse, neglect and significant incidents immediately to the Justice Center’s Vulnerable Persons’ Central Register (VPCR), 1-855-373-2122, open 24 hours a day.",
   "If someone is in immediate danger, call 911 first, then call the hotline.",
   "Relay users dial 711 and give the operator 1-855-373-2122. Deaths are reported at 1-855-373-2124.",
   "Children: mandated reporters call the Statewide Central Register at 1-800-635-1522 (public line 1-800-342-3720), then send a written report (form LDSS-2221A) within 48 hours."],
  incidents:[
   "All reportable incidents in programs operated or certified by OPWDD go to the Justice Center at 1-855-373-2122.",
   "Also follow your agency’s own OPWDD incident procedures. An incident report never replaces an abuse report."],
  medication:[
   "In OPWDD settings, direct support staff give medication only after an OPWDD-approved medication course and certification, often called AMAP.",
   "Medication certification is renewed every year, and a registered nurse supervises unlicensed staff doing nursing tasks."]
 },
 sources:{"abuse":["nyJC","nyContact","nySCR"],"incidents":["nyOPWDD"],"medication":["nyMeds"]}
});
