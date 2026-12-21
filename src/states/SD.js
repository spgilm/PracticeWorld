/** South Dakota: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"SD",name:"South Dakota",checked:"2026-12-21",
 refs:{
  sdAdult:["South Dakota DHS · Adult protective services","https://dhs.sd.gov/en/ltss/adult-protective-services"],
  sdPhone:["South Dakota Association of Healthcare Organizations · Who to call (PDF, 2019)","https://sdaho.org/wp-content/uploads/2019/04/Spencer-April-24-200.pdf"],
  sdKids:["South Dakota DSS · Child protection","https://dss.sd.gov/childprotection/"],
  sdIncident:["ARSD 46:11:03:02 · Critical incident reports","https://www.law.cornell.edu/regulations/south-dakota/ARSD-46-11-03-02"],
  sdMeds:["ARSD 46:11:07:07 · Medication administration training","https://www.law.cornell.edu/regulations/south-dakota/ARSD-46-11-07-07"]
 },
 rules:{
  abuse:[
   "Adults: call the Department of Human Services at 1-833-663-9673, or use the online form on its website.",
   "Children: call the child abuse hotline at 1-877-244-0864, weekdays from 8 a.m. to 5 p.m. Outside those hours, call 911 or local law enforcement in an emergency.",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents: the provider tells the state by the end of the next business day, then files the written report online within 7 calendar days (ARSD 46:11:03:02).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff need at least 20 hours of medication training, supervised by a registered nurse, with class and practice time (ARSD 46:11:07:07).",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["sdAdult","sdPhone","sdKids"],incidents:["sdIncident"],medication:["sdMeds"]}
});
