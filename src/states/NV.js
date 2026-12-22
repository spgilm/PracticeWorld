/** Nevada: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NV",name:"Nevada",checked:"2026-12-22",
 refs:{
  nvAPS:["Nevada ADSD · Adult Protective Services","https://www.adsd.nv.gov/programs/programs-for-seniors/aps/"],
  nvKids:["Nevada DCFS · Child Protective Services","https://www.dcfs.nv.gov/Programs/CWS/child-protective-services/"],
  nvCare:["NAC 435.523 · Standards for supported living providers","https://www.law.cornell.edu/regulations/nevada/NAC-435-523"],
  nvMeds:["NAC 435.675 · Giving medication in supported living","https://www.law.cornell.edu/regulations/nevada/NAC-435-675"],
  nvManual:["Nevada ADSD · Adult Protective Services policy manual (PDF)","https://adsd.nv.gov/uploadedFiles/adsdnvgov/content/Program_Policies_and_Forms/Adult%20Protective%20Services%20Policy%20Manual%20Chapter%202000.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults 18 and over: call 702-486-6930 in Las Vegas and Clark County, or 1-888-729-0571 in the rest of the state.",
   "Mandated reporters report abuse of a vulnerable adult as soon as they can, and no later than 24 hours after learning of it (NRS 200.5093).",
   "Children: the number depends on the county. The state’s child protective services page lists them.",
   "Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "In an emergency, call 911 first."],
  incidents:[
   "We could not confirm an exact time limit. Report right away and follow your agency’s policy.",
   "Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In supported living, direct support staff may give medication after finishing a program approved by the state, with written permission from the person or their guardian (NAC 435.675).",
   "Follow the health care provider’s instructions exactly."]
 },
 sources:{abuse:["nvAPS","nvKids","nvManual"],incidents:["nvCare"],medication:["nvMeds"]}
});
