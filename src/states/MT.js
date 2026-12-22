/** Montana: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MT",name:"Montana",checked:"2026-12-22",
 refs:{
  mtAPS:["Montana DPHHS · Adult Protective Services","https://dphhs.mt.gov/sltc/aps/"],
  mtKids:["Child abuse reporting numbers by state (Maryland DHS list)","https://dhs.maryland.gov/child-protective-services/reporting-suspected-child-abuse-or-neglect/local-offices/"],
  mtMeds:["ARM 37.34.114 · Certification to assist with medication","https://www.law.cornell.edu/regulations/montana/ARM-37-34-114"],
  mtGuide:["Montana DPHHS · Incident report reference guide (PDF)","https://www.dphhs.mt.gov/assets/BHDD/DDP/PoliciesandProcedures/IncidentReportReferenceGuide.Final.10.18.2024.pdf"]
 },
 rules:{
  abuse:[
   "Older adults and adults with a developmental disability: call Adult Protective Services at 1-844-277-9300, or report online.",
   "Children: call the child abuse hotline at 1-866-820-5437.",
   "In an emergency, call 911 first."],
  incidents:[
   "In developmental disability services, call Adult or Child Protective Services immediately about abuse, neglect or exploitation, and no later than 8 hours after you see or learn of it.",
   "Critical incidents go into the state’s data system within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff may help a person take their own medication after certification. You need at least 85% on the state test, and the certificate lasts no more than 2 years (ARM 37.34.114).",
   "If your certification has expired, don’t give medication until it is renewed."]
 },
 sources:{abuse:["mtAPS","mtKids"],incidents:["mtAPS","mtGuide"],medication:["mtMeds"]}
});
