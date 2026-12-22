/** Hawaii: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"HI",name:"Hawaii",checked:"2026-12-22",
 refs:{
  hiAPS:["Hawaii DHS · Adult Protective Services","https://humanservices.hawaii.gov/ssd/home/adult-services/"],
  hiKids:["Hawaii DHS · Child welfare services","https://humanservices.hawaii.gov/ssd/home/child-welfare-services/"],
  hiNurse:["Haw. Admin. R. § 16-89-100 · Delegating nursing tasks","https://www.law.cornell.edu/regulations/hawaii/Haw-Code-R-SS-16-89-100"],
  hiMemo:["Hawaii DDD · Waiver reporting requirements memo, October 2024 (PDF)","https://health.hawaii.gov/ddd/files/2025/10/CRB-FY2025-01-10-15-24-Waiver-Reporting-Requirements.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: call Adult Protective Services at 808-832-5115.",
   "Children: call 808-832-5300 on Oahu, or 1-888-380-3088 from the other islands, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "In waiver services, the provider tells the person’s case manager about an adverse event by the next business day.",
   "The written report is due within three days of the event. If that day is a weekend or holiday, it is due the next business day.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Only a registered nurse can hand a nursing task, such as giving medication, to staff without a license, and the nurse must supervise it (§ 16-89-100).",
   "Give medication only if your agency has trained you for it and authorized you."]
 },
 sources:{abuse:["hiAPS","hiKids"],incidents:["hiAPS","hiMemo"],medication:["hiNurse"]}
});
