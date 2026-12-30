"use strict";
/** The yearly rule re-check: when it is due, one issue per state, and which links count as broken. */
const test=require("node:test");
const assert=require("node:assert/strict");
const bot=require("../scripts/rule-recheck.js");
/** Midnight on this day. */
const at=day=>Date.parse(day+"T00:00:00Z");
const sample=[
  {id:"AA",name:"Alpha staff rules",checked:"2026-01-10",links:[["Alpha law","https://a.example/law"]]},
  {id:"BB",name:"Beta staff rules",checked:"2026-06-01",links:[["Beta law","https://b.example/law"],["Shared","https://a.example/law"]]},
  {id:"CC",name:"Gamma staff rules",checked:"2025-12-15",links:[["Gamma law","https://c.example/law"]]}
];

test("a re-check is due 30 days before 12 months, not before",()=>{
  assert.equal(bot.daysLeft("2026-01-10",at("2026-01-10")),365);
  assert.equal(bot.daysLeft("2026-01-10",at("2027-01-10")),0);
  assert.deepEqual(bot.due(sample,at("2026-11-14")).map(t=>t.id),[]);
  assert.deepEqual(bot.due(sample,at("2026-11-15")).map(t=>[t.id,t.left]),[["CC",30]]);
  assert.deepEqual(bot.due(sample,at("2026-12-20")).map(t=>[t.id,t.left]),[["CC",-5],["AA",21]]);
});

test("one issue per due state, with its links, and none twice",()=>{
  const now=at("2026-12-20");
  const first=bot.dueIssues(sample,[],now);
  assert.deepEqual(first.map(i=>i.title),["Re-check Gamma staff rules (last checked 2025-12-15)","Re-check Alpha staff rules (last checked 2026-01-10)"]);
  assert.match(first[0].body,/more than 12 months old/);
  assert.match(first[1].body,/in 21 days/);
  assert.match(first[1].body,/- \[ \] \[Alpha law\]\(https:\/\/a\.example\/law\)/);
  assert.deepEqual(bot.dueIssues(sample,[first[0].title],now).map(i=>i.title),[first[1].title]);
});

test("each source link is checked once and names every place that uses it",()=>{
  const rows=bot.links(sample,[["Course","https://d.example/"]]);
  assert.deepEqual(rows.map(r=>r.url),["https://a.example/law","https://b.example/law","https://c.example/law","https://d.example/"]);
  assert.deepEqual(rows[0].where,["Alpha staff rules","Beta staff rules"]);
  assert.match(bot.linksBody([{...rows[0],status:404}]),/Alpha law.*\(404\) · Alpha staff rules, Beta staff rules/);
});

test("only a page that is really gone counts as broken",async()=>{
  /** A pretend website that gives these answers, one after another. */
  const site=answers=>{ const seen=[]; return Object.assign(async(url,{method})=>{ seen.push(method); const a=answers[Math.min(seen.length,answers.length)-1]; if(a instanceof Error) throw a; return {status:a,body:null}; },{seen}); };
  const verdict=async(...answers)=>{ const get=site(answers); const r=await bot.checkLink("https://x.example/",get); return [r.verdict,r.status,get.seen.join(" ")]; };
  assert.deepEqual(await verdict(200),["ok",200,"HEAD"]);
  assert.deepEqual(await verdict(405,200),["ok",200,"HEAD GET"]);
  assert.deepEqual(await verdict(404,200),["ok",200,"HEAD GET"]);
  assert.deepEqual(await verdict(404,404),["broken",404,"HEAD GET GET"]);
  assert.deepEqual(await verdict(404,404,200),["ok",200,"HEAD GET GET"]);
  assert.deepEqual(await verdict(403,403,403),["unsure",403,"HEAD GET GET"]);
  const dns=Object.assign(new TypeError("fetch failed"),{cause:{code:"ENOTFOUND"}}), slow=Object.assign(new Error("slow"),{name:"TimeoutError"});
  assert.deepEqual(await verdict(dns),["broken","ENOTFOUND","HEAD GET GET"]);
  assert.deepEqual(await verdict(slow),["unsure","TimeoutError","HEAD GET GET"]);
});

test("the bot watches every state and the benefits facts",()=>{
  const all=bot.topics(), index=require("../src/states/index.js");
  assert.equal(all.length,index.list.length+1);
  for(const t of all){ assert.match(t.checked,/^\d{4}-\d{2}-\d{2}$/,t.id); assert.ok(t.links.length,t.id); for(const [title,url] of t.links){ assert.ok(title,t.id); assert.match(url,/^https:\/\//,t.id); } }
});

test("the look-up lists matching links and lines from a page",()=>{
  const html='<script>var incident=1</script><a class="x" href="/files/Incident%20Form.pdf"><b>Form</b></a><a href=\'other.html\'>Report an incident &amp; more</a><a href="skip.html">Skip</a><p>Call within 24 hours of an incident.</p>';
  const hit=bot.matches(html,"https://s.example/a/page.html","incident");
  assert.deepEqual(hit.links,[["https://s.example/files/Incident%20Form.pdf","Form"],["https://s.example/a/other.html","Report an incident & more"]]);
  assert.equal(hit.lines.length,1);
  assert.match(hit.lines[0],/within 24 hours/);
  assert.doesNotMatch(hit.lines[0],/var incident/);
});
