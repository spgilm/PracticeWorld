/** Delaware: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"DE",name:"Delaware",checked:"2026-12-21",
 refs:{
  deAPS:["Delaware DSAAPD · Adult Protective Services","https://dhss.delaware.gov/dsaapd/division-of-services-for-aging-and-adults-with-physical-disabilities/adult-protective-services/"],
  deKids:["Delaware courts · Child abuse reporting form (PDF)","https://courts.delaware.gov/forms/download.aspx?id=136178"],
  dePolicy:["Delaware DDDS · Abuse, neglect and mistreatment policy (PDF)","https://dhss.delaware.gov/wp-content/uploads/sites/5/ddds/pdf/policy_admin_abuse_june_2011.pdf"],
  deStandards:["Delaware DDDS · Provider standards (PDF)","https://dhss.delaware.gov/ddds/files/providerstds07012018.pdf"],
  deLLAM:["Delaware DDDS · Limited Lay Administration of Medications guidelines (PDF)","https://dhss.delaware.gov/ddds/files/LLAM_Guidelines_2023.12.01.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults, including adults with a disability: call Adult Protective Services at 1-888-277-4302 (888-APS-4302), or 711 for relay. Call within 24 hours of noticing possible harm.",
   "If the person gets DDDS services, also report right away the way DDDS and your agency’s policy say.",
   "Children: call the DFS Report Line at 1-800-292-9582, 24 hours a day. Report by phone right away.",
   "In an emergency, call 911 first."],
  incidents:[
   "In DDDS services, abuse, neglect, mistreatment, financial exploitation, missing or diverted medication and significant injuries are all reportable (DHSS Policy Memorandum 46).",
   "Report right away. Ask your agency who files the written report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish the DDDS course called Limited Lay Administration of Medications (LLAM) before giving medication.",
   "If your LLAM training has expired, you are not authorized to give medication until you renew it."]
 },
 sources:{abuse:["deAPS","deStandards","deKids"],incidents:["dePolicy","deStandards"],medication:["deLLAM"]}
});
