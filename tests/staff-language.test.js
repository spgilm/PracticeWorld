"use strict";
/** Staff languages: every string in Spanish, Portuguese and Haitian Creole, with numbers and placeholders kept. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
/** The text of a file in the project. */
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
for(const f of fs.readdirSync(path.join(root,"src")).filter(f=>/^staff-lang-.*\.js$/.test(f)).sort()) require("../src/"+f);
for(const f of fs.readdirSync(path.join(root,"src/states")).filter(f=>/-lang\.js$/.test(f)).sort()) require("../src/states/"+f);
const stateIndex=require("../src/states/index.js");
const lang=require("../src/i18n.js");
const academy=require("../src/staff-academy.js");
const shift=require("../src/shift-sim.js");
const coach=require("../src/doc-coach.js");
const record=require("../src/practice-record.js");

/** Every English string the Staff academy can show. */
function staffStrings(){
  const out=new Set(), add=s=>{ if(typeof s==="string"&&s.trim()) out.add(s); };
  for(const st of Object.values(academy.states)){ add(st.name); for(const list of Object.values(st.rules)) list.forEach(add); }
  stateIndex.regions.forEach(add); stateIndex.list.forEach(s=>add(s.name));
  for(const c of academy.courses){
    add(c.title); add(c.summary); c.points.forEach(add);
    for(const n of Object.values(c.scenario.nodes)){ add(n.text); (n.choices||[]).forEach(ch=>{ add(ch.label); add(ch.feedback); (ch.or||[]).forEach(r=>add(r.feedback)); }); }
    for(const [p,o,,w] of c.check){ add(p); o.forEach(add); add(w); }
  }
  const ethics=require("../src/ethics-code.js");
  for(const p of ethics.parts){ add(p.name); add(p.about); add(p.text); p.choices.forEach(c=>{ add(c.label); add(c.why); }); }
  ethics.groups.forEach(([name])=>add(name));
  for(const term of require("../src/glossary.js").terms) add(term.line);
  for(const sim of shift.shifts){
    add(sim.title);
    for(const st of sim.steps){
      add(st.title); add(st.text);
      st.choices.forEach(ch=>{ add(ch.label); add(ch.feedback); });
    }
    add(sim.note.prompt); sim.note.facts.forEach(add);
  }
  for(const t of require("../src/staff-talks.js").talks){ add(t.title); for(const n of Object.values(t.nodes)){ add(n.text); add(n.said); (n.choices||[]).forEach(c=>{ add(c.label); add(c.feedback); (c.or||[]).forEach(w=>add(w.feedback)); }); } }
  add("You turned to {name} first. Then the talk went on without {name}.");
  const desk=require("../src/staff-desk.js");
  for(const t of desk.tasks){ [t.title,t.about,t.done,t.first,...(t.groups||[])].forEach(add); (t.lines||[]).forEach(l=>{ add(l[0]); add(l[2]); }); (t.steps||[]).forEach(s=>{ add(s.ask); add(s.line); s.ways.forEach(w=>{ add(w.label); add(w.why); }); }); }
  add("It could look that way. Read it once more.");
  for(const steps of Object.values(shift.later)) for(const [,good,poor] of Object.values(steps)){ add(good); add(poor); }
  const dsp=require("../src/data.js").scenarios;
  for(const graph of dsp){
    add(graph.title);
    for(const n of Object.values(graph.nodes)){
      add(n.text);
      (n.choices||[]).forEach(c=>{ add(c.label); add(c.feedback); (c.or||[]).forEach(w=>add(w.feedback)); });
    }
  }
  const depth=require("../src/scenario-depth.js");
  for(const id of [...dsp.map(g=>g.id),...academy.courses.map(c=>c.scenario.id),...require("../src/staff-talks.js").talks.map(t=>"talk-"+t.id)]){
    for(const node of Object.values(depth.build(id).nodes)){
      add(node.text); (node.when||[]).forEach(w=>add(w.text));
      (node.choices||[]).forEach(c=>{add(c.label);add(c.feedback);});
    }
  }
  ["Explore what happens next","Another situation","What happens next?","Previous outcome","Choices","Return to original practice",
    "Outcome","Read aloud","Stop reading","Go back one step","Try it again","Use the talk board","Quiet space"].forEach(add);
  for(const s of require("../src/observe.js").scenes){ add(s.title); add(s.sample); s.beats.forEach(b=>{ add(b.see); add(b.say); }); s.facts.forEach(f=>add(f.name)); }
  const paths=require("../src/learning-paths.js"), teach=require("../src/teaching-plan.js");
  for(const p of paths.paths){ add(p.title); add(p.about); p.steps.forEach(s=>add(s.title)); } Object.values(paths.tools).forEach(add);
  teach.levels.forEach(l=>{ add(l.name); add(l.about); }); teach.learners.forEach(l=>add(l.line)); require("../src/team-plan.js").huddle.forEach(([,text])=>add(text));
  for(const w of Object.values(require("../src/walk-first.js").courses)){ add(w.ask); add(w.about); }
  ["This felt good to {name}","This was okay for {name}","{name} felt left out"].forEach(add);
  for(const r of coach.rules){ add(r.why); add(r.tip); }
  coach.samples.forEach(add);
  for(const f of ["src/course-scenes.js","src/ui-glossary.js","src/ui-team-dashboard.js","src/ui-staff-academy.js","src/ui-legacy.js","src/ui-ethics.js","src/ui-staff-tools.js","src/ui-staff-practice.js","src/ui-staff-desk.js","src/ui-learning-paths.js","src/practice-record.js","src/doc-coach.js"]){
    const src=read(f);
    for(const m of src.matchAll(/(?:staffT|\bt)\(\s*"((?:[^"\\]|\\.)*)"/g)) add(JSON.parse('"'+m[1]+'"'));
    for(const m of src.matchAll(/tips\.push\(\s*"((?:[^"\\]|\\.)*)"\)/g)) add(JSON.parse('"'+m[1]+'"'));
  }
  for(const m of read("src/practice-record.js").matchAll(/s\.runs\s*===\s*1\s*\?\s*"([^"]*)"\s*:\s*"([^"]*)"/g)){ add(m[1]); add(m[2]); }
  add(record.notice);
  return [...out];
}
module.exports={staffStrings};

{
  const rows=lang.rows();
  const strings=staffStrings();
  /** The numbers in a text. A translation keeps them all. */
  const numbers=s=>(s.match(/\d+(?:[-.:,]\d+)*/g)||[]).sort();
  /** The places where a name is filled in. */
  const holes=s=>(s.match(/\{\w+\}/g)||[]).sort();

  test("every staff string has Spanish, Portuguese and Haitian Creole",()=>{
    const missing=strings.filter(s=>!rows.has(s));
    assert.deepEqual(missing.slice(0,20),[],missing.length+" staff strings have no translation row");
    for(const [en,cols] of rows) cols.forEach((col,i)=>assert.ok(col&&col.trim(),"empty "+["es","pt","ht"][i]+" for: "+en));
  });

  test("translations keep every phone number, law number, time and placeholder",()=>{
    for(const [en,cols] of rows) cols.forEach((col,i)=>{
      assert.deepEqual(numbers(col),numbers(en),["es","pt","ht"][i]+" changed numbers in: "+en);
      assert.deepEqual(holes(col),holes(en),["es","pt","ht"][i]+" changed placeholders in: "+en);
    });
  });

  test("translation rows are unique and well formed",()=>{
    const all=(globalThis.staffLanguageRows||[]);
    const keys=all.map(r=>r.split("|")[0]);
    assert.equal(new Set(keys).size,keys.length,"duplicate English rows");
    for(const row of all) assert.equal(row.split("|").length,4,row.slice(0,80));
    const unused=keys.filter(k=>!strings.includes(k));
    assert.deepEqual(unused.slice(0,10),[],unused.length+" rows are no longer used");
  });

  test("staff text switches language and the player side stays English",()=>{
    assert.equal(lang.current(),"en");
    assert.equal(lang.t("Staff academy"),"Staff academy");
    assert.notEqual(lang.t("Staff academy",undefined,"es"),"Staff academy");
    assert.equal(lang.t("Step {n} of {total}",{n:2,total:7}),"Step 2 of 7");
    assert.match(lang.t("Step {n} of {total}",{n:2,total:7},"ht"),/2.*7/);
    assert.equal(lang.t("Not in the table"),"Not in the table");
    assert.doesNotMatch(read("src/ui-recreation.js"),/practiceLanguage|practice-language/);
    assert.doesNotMatch(read("src/audio.js"),/practiceLanguage/);
  });

  test("translated example notes still get flagged in their own language",()=>{
    for(const code of ["es","pt","ht"]) for(const sample of coach.samples)
      assert.ok(coach.check(lang.t(sample,undefined,code),code).length>=2,code+": "+lang.t(sample,undefined,code));
  });
}
