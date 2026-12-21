/** Virginia: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"VA",name:"Virginia",checked:"2026-12-21",
 refs:{
  vaAPS:["Virginia DARS · Adult Protective Services","https://dars.virginia.gov/aps/AdultProtServ.htm"],
  vaAdults:["City of Winchester · Who Adult Protective Services covers","https://winchesterva.gov/Services-Payments/Social-Services/Family-Services-Programs"],
  vaKids:["Virginia DSS · Child abuse and neglect hotline","https://dss.virginia.gov/cap"],
  vaMandated:["Campbell County · Reporting child abuse and neglect","https://www.campbellcountyva.gov/338/Reporting-Child-Abuse-Neglect"],
  vaIncidents:["Virginia DBHDS · Incident reporting requirements (PDF)","https://dojsettlementagreement.virginia.gov/dojapplication/external/documents/LIC20-Incident-Reporting-Requirements.pdf"],
  vaModule:["Virginia DBHDS · Incident reporting module, October 2025 (PDF)","https://dbhds.virginia.gov/wp-content/uploads/2025/10/Module-12-Incident-Reporting.pdf"],
  vaCHRIS:["Virginia DBHDS · Reporting in CHRIS (PDF)","https://dbhds.virginia.gov/wp-content/uploads/2024/07/2024-Reporting-in-CHRIS-Community-Web.Final_-1.pdf"],
  vaMeds:["18VAC90-21-30 · Medication training program length","https://law.lis.virginia.gov/admincode/title18/agency90/chapter21/section30"],
  vaProviders:["Virginia DBHDS · Provider development","https://dbhds.virginia.gov/developmental-services/provider-development/"]
 },
 rules:{
  abuse:[
   "Adults 60 or older, and adults 18 or older who can’t protect themselves: call the Adult Protective Services hotline at 1-888-832-3858, 24 hours a day, or the local department of social services.",
   "Children: call the state child abuse hotline at 1-800-552-7096, 24 hours a day, or the local department of social services. Mandated reporters report immediately.",
   "Providers also enter abuse and neglect allegations in the DBHDS reporting system, CHRIS, within 24 hours.",
   "In an emergency, call 911 first."],
  incidents:[
   "Level II and Level III serious incidents go into CHRIS within 24 hours of discovery (12VAC35-105-160).",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish a medication training program approved by the Board of Nursing before giving medication. The program is at least 32 hours long (18VAC90-21-30).",
   "Your certificate must be on file with your agency first."]
 },
 sources:{abuse:["vaAPS","vaAdults","vaKids","vaMandated","vaCHRIS"],incidents:["vaIncidents","vaModule"],medication:["vaMeds","vaProviders"]}
});
