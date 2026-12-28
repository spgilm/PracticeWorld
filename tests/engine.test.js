/** The story engine: graphs are checked, and boards, respect and replies work as written. */
const {test}=require('node:test');const assert=require('node:assert/strict');const {scenarios,contexts,words}=require('../src/data.js');const E=require('../src/engine.js');
for(const s of scenarios){test('valid graph '+s.id,()=>assert.equal(E.validate(s),true));function walk(st){if(s.nodes[st.node].end){test(s.id+' path '+st.history.map(h=>h.label).join(' / '),()=>assert.ok(st.history.length>=2));return;}s.nodes[st.node].choices.forEach((_,i)=>{const n=E.select(s,st,i);walk(n);});}walk(E.begin(s));}
for(const w of words)test('board '+w,()=>{const a=[];assert.deepEqual(E.compose(a,w),[w]);assert.deepEqual(a,[]);});
for(const w of ['no','stop','not now','a break','more time','finished'])test('respect '+w,()=>assert.equal(E.reply(w).paused,true));
for(const w of ['help','show me','again','I do not know'])test('ordinary reply '+w,()=>assert.equal(E.reply(w).paused,false));
test('invalid choice',()=>assert.throws(()=>E.select(scenarios[0],E.begin(scenarios[0]),99)));test('mismatched scenario',()=>assert.throws(()=>E.select(scenarios[1],E.begin(scenarios[0]),0)));test('reject blank',()=>assert.throws(()=>E.reply(' ')));test('reject oversized',()=>assert.throws(()=>E.reply('a'.repeat(601))));test('reject bad token',()=>assert.throws(()=>E.compose([],'bogus')));test('reject long board',()=>assert.throws(()=>E.compose(Array(24).fill('I'),'help')));
test('cycle',()=>assert.throws(()=>E.validate({id:'cycle',start:'a',nodes:{a:{text:'x',choices:[{label:'x',feedback:'x',next:'a'},{label:'y',feedback:'y',next:'a'}]}}})));
test('unreachable',()=>assert.throws(()=>E.validate({id:'x',start:'a',nodes:{a:{text:'x',end:true},b:{text:'y',end:true}}})));
for(const c of contexts)test('context '+c.id,()=>assert.ok(c.prompt&&c.speaker));
