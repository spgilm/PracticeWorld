/** District of Columbia: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"DC",name:"District of Columbia",checked:"2026-12-21",
 refs:{
  dcDDS:["DC DDS · How to report an incident","https://dds.dc.gov/service/how-report-imeu"],
  dcKids:["DC CFSA · Report child abuse and neglect","https://www.cfsa.dc.gov/service/report-child-abuse-and-neglect"],
  dcProcedure:["DC DDS · Incident management procedure, November 2024 (PDF)","https://aje-dc.org/wp-content/uploads/2025/01/IMEU-Procedure-Final-11.1.2024.pdf"],
  dcTME:["DC Health · Trained Medication Employee rules (PDF)","https://doh.dc.gov/sites/default/files/dc/sites/doh/publication/attachments/Nursing_DC_Municipal_Regulations_for_Trained_Medication_Employees.pdf"],
  dcTMEform:["DC Health · Trained Medication Employee application (PDF)","https://doh.dc.gov/sites/default/files/dc/sites/doh/service_content/attachments/15%20TME%20EXAMINATION%20APPLICATION.pdf"]
 },
 rules:{
  abuse:[
   "Adults who live in their own or their family’s home: call Adult Protective Services at 202-541-3950.",
   "If the person gets services from the Department on Disability Services (DDS), also follow the incident steps on this page the same day.",
   "Children up to age 18: call the CFSA hotline at 202-671-7233 (202-671-SAFE), 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "Serious reportable incidents: tell DDS during business hours. After hours, enter it in the MCIS system right away or speak directly with the DDA Duty Officer.",
   "Either way, the incident must be in MCIS by 5 p.m. the next business day.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only as a Trained Medication Employee (TME), certified by the DC Board of Nursing.",
   "TME certification is renewed every 2 years."]
 },
 sources:{abuse:["dcDDS","dcKids"],incidents:["dcDDS","dcProcedure"],medication:["dcTME","dcTMEform"]}
});
