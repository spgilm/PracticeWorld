/** Maryland: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MD",name:"Maryland",checked:"2026-12-21",
 refs:{
  mdHotline:["Maryland DHS · Child and Adult Protective Services hotline (PDF)","https://dhs.maryland.gov/documents/Hotline%20Outreach/Hotline%20Flyer_General_2.pdf"],
  mdAdults:["Maryland DHS · Adult services","https://dhs.maryland.gov/adult-services/"],
  mdSteps:["LifeBridge Health Center for Hope · Reporting vulnerable adult abuse","https://www.lifebridgehealth.org/center-for-hope/reporting-abuse/reporting-vulnerable-adult-abuse"],
  mdPORII:["Maryland DDA · Appendix G, participant safeguards (PDF)","https://health.maryland.gov/dda/Documents/Appendix%20G%20Participant%20Safeguards%20Revised%20-%20July%2017%2c%202025.pdf"],
  mdPORIItraining:["Maryland DDA · PORII training, July 2026 (PDF)","https://health.maryland.gov/dda/Documents/CCS%20PORII%20Training%20July%2029%2c%202026.pptx.pdf"],
  mdNursing:["Maryland Board of Nursing · Developmental disabilities practice questions","https://mbon.maryland.gov/Pages/practice-dd-practice-setting-faqs.aspx"],
  mdHealth:["Maryland DDA · Health and nursing","https://health.maryland.gov/dda/Pages/health_and_nursing.aspx"]
 },
 rules:{
  abuse:[
   "Call Maryland’s 24-hour protective services hotline at 1-800-917-7383 (1-800-91-PREVENT). The same number takes reports about children and about vulnerable adults.",
   "Report by phone first, then follow up in writing.",
   "If the person gets services from the Developmental Disabilities Administration (DDA), also follow the incident steps on this page.",
   "In an emergency, call 911 first."],
  incidents:[
   "Type 1 incidents include abuse, neglect, a death, a hospital or emergency room visit, an injury, choking and a medication error. Tell DDA as soon as one is discovered. The full report is due within 1 working day.",
   "Type 2 incidents are reported within 1 working day. The agency’s own investigation report is due within 10 working days.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only as a Certified Medication Technician (CMT), under a registered nurse who delegates the task.",
   "If anything about a medication is unclear, stop and call the delegating nurse before you give it."]
 },
 sources:{abuse:["mdHotline","mdAdults","mdSteps"],incidents:["mdPORII","mdPORIItraining"],medication:["mdNursing","mdHealth"]}
});
