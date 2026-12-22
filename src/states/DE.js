/** Delaware: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"DE",name:"Delaware",checked:"2026-12-22",
 refs:{
  deAPS:["Delaware DSAAPD · Adult Protective Services","https://dhss.delaware.gov/dsaapd/division-of-services-for-aging-and-adults-with-physical-disabilities/adult-protective-services/"],
  deLaw:["16 Del. C. § 1132 · Reporting abuse in facilities","https://delcode.delaware.gov/title16/c011/sc03/index.html"],
  deKids:["Delaware courts · Child abuse reporting form (PDF)","https://courts.delaware.gov/forms/download.aspx?id=136178"],
  deHomes:["16 DE Admin. Code 3310 · Neighborhood homes, final rule, February 2022","https://regulations.delaware.gov/register/february2022/final/25%20DE%20Reg%20765%2002-01-22.htm"],
  deDDDS:["Delaware DDDS · Home page, with the Incident Reporting System","https://dhss.delaware.gov/ddds/"],
  deLLAM:["24 Del. C. § 1932 · Limited lay administration of medications","https://delcode.delaware.gov/title24/c019/index.html"]
 },
 rules:{
  abuse:[
   "Vulnerable adults, including adults with a disability: call Adult Protective Services at 1-888-277-4302 (888-APS-4302), or 711 for relay. Call within 24 hours of noticing possible harm.",
   "In licensed residential facilities, staff must report to the Department by phone or in person right away, then file a written report within 48 hours (16 Del. C. § 1132).",
   "Children: call the DFS Report Line at 1-800-292-9582, 24 hours a day. Report by phone right away.",
   "In an emergency, call 911 first."],
  incidents:[
   "The same law covers mistreatment, financial exploitation and medication diversion, not only abuse and neglect.",
   "In licensed neighborhood homes, a reportable incident goes to DDDS immediately, and to the Division of Health Care Quality within 8 hours (16 DE Admin. Code 3310).",
   "For other services, use the DDDS online Incident Reporting System. Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish a limited lay administration of medications (LLAM) program approved by the Board of Nursing before giving medication (24 Del. C. § 1932).",
   "If your LLAM training is out of date, don’t give medication until your agency confirms that you can."]
 },
 sources:{abuse:["deAPS","deLaw","deKids"],incidents:["deHomes","deLaw","deDDDS"],medication:["deLLAM"]}
});
