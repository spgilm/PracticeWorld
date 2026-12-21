/** Massachusetts: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MA",name:"Massachusetts",checked:"2026-12-20",
 refs:{
  cppd:["CPPD (formerly DPPC) · How to file a report","https://www.mass.gov/info-details/how-to-file-a-report-of-abuse-or-neglect"],
  cppdHome:["Commission for the Protection of Persons with Disabilities","https://cppdmass.gov/"],
  aps:["Mass.gov · Mandated reporters of abuse in adults 60+","https://www.mass.gov/info-details/who-is-a-mandated-reporter-of-elder-abuse"],
  dcf:["Mass.gov · Report child abuse or neglect as a mandated reporter","https://mass.gov/how-to/report-child-abuse-or-neglect-as-a-mandated-reporter"],
  dds13:["115 CMR 13.00 · DDS incident reporting","https://www.mass.gov/regulations/115-CMR-13-incident-reporting"],
  map:["Mass.gov · Become MAP certified","https://www.mass.gov/info-details/become-map-certified"]
 },
 rules:{
  abuse:[
   "Adults with disabilities ages 18 to 59: call CPPD, the Commission for the Protection of Persons with Disabilities (formerly DPPC), 24 hours a day at 1-800-426-9009. Deaf and hard of hearing callers can use VRS or MassRelay 711.",
   "Adults 60 and over living in the community: call Adult Protective Services at 1-800-922-2275.",
   "Children under 18: report to DCF right away. Weekdays 9 to 5 call the local DCF area office. Nights, weekends and holidays call the Child-at-Risk Hotline, 1-800-792-5200.",
   "People of any age in a long-term care facility: call the Department of Public Health at 1-800-462-5540.",
   "Make the oral report immediately, then file the written report within 48 hours. Reporting is your own duty: do not rely on a supervisor to file it for you.",
   "In an emergency, call 911 first."],
  incidents:[
   "DDS incident reports (115 CMR 13.00) are reviewed at a major or minor level. In the DDS paper process, major-level incidents are sent within 1 day of discovery and minor-level incidents within 3 days.",
   "An incident report never replaces a mandated abuse report. If both apply, do both."],
  medication:[
   "In DDS, DMH, DCF and MassAbility community programs, unlicensed staff must be MAP certified before they give medication. You must be 18 or older, and you may not give medication until you pass every part of the MAP test.",
   "MAP sites have licensed professionals available 24 hours a day for medication questions."]
 },
 sources:{"abuse":["cppd","cppdHome","aps","dcf"],"incidents":["dds13"],"medication":["map"]}
});
