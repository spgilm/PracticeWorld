/* pages.js — Fills the About page and case study with live numbers from build-stats.json, which the
   build writes from the source and tests. If the file is missing, the numbers simply stay hidden. */
(function(){
  "use strict";
  var fmt=function(n){return Number(n).toLocaleString("en-US");};
  function fill(stats){
    var facts=document.getElementById("facts");
    if(facts){
      var rows=[[stats.unitTests,"unit tests"],[stats.browserTests,"browser tests in Chromium and WebKit"],[stats.stories,"practice stories"],
        [stats.courses,"staff courses"],[stats.states.length,"states' reporting rules"],[stats.recordedLines,"recorded voice lines"]];
      rows.forEach(function(r){var li=document.createElement("li"),b=document.createElement("strong"),s=document.createElement("span");
        b.textContent=fmt(r[0]);s.textContent=r[1];li.append(b,s);facts.append(li);});
      facts.hidden=false;
    }
    document.querySelectorAll("[data-stat]").forEach(function(node){
      var v=stats[node.getAttribute("data-stat")];
      if(Array.isArray(v)) v=v.length;
      if(v!==undefined) node.textContent=fmt(v);
    });
  }
  fetch("build-stats.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null;}).then(function(s){if(s)fill(s);}).catch(function(){});
})();
