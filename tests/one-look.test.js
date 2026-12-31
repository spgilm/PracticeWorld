"use strict";
/** One look (styles/12-one-look.css): the shared values pass contrast, and the look leaves themes, pictures and sizes alone. */
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
// The file without its comments, so a word in a note can't pass or fail a check.
const look=fs.readFileSync(path.join(root,"styles/12-one-look.css"),"utf8").replace(/\/\*[\s\S]*?\*\//g,"");
// Each rule as [selector, declarations]. The file has no nested blocks besides @font-face.
const rules=[...look.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m=>[m[1].trim(),m[2]]);
/** The value of a shared style name. */
const value=name=>{ const m=new RegExp(name+"\\s*:\\s*([^;]+);").exec(look); return m&&m[1].trim(); };

// The WCAG contrast ratio, the same math as tests/contrast.test.js.
const rgb=hex=>{ let h=hex.slice(1); if(h.length===3) h=[...h].map(c=>c+c).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
/** A color part as light, the way WCAG counts it. */
const linear=v=>{ v/=255; return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4; };
/** How bright a color is, from 0 to 1. */
const light=hex=>{ const [r,g,b]=rgb(hex).map(linear); return 0.2126*r+0.7152*g+0.0722*b; };
/** The contrast between two colors. */
const ratio=(a,b)=>{ const [hi,lo]=[light(a),light(b)].sort((x,y)=>y-x); return (hi+0.05)/(lo+0.05); };

const names=["--look-ink","--look-paper","--look-surface","--look-calm","--look-line","--look-seam","--look-key","--look-main","--look-main-hover","--look-main-soft",
  "--look-warm","--look-warm-soft","--look-focus","--look-radius","--look-shadow","--look-gap",
  "--look-text-s","--look-text-m","--look-text-l","--look-text-xl","--look-text-xxl"];

test("every shared value is defined once",()=>{
  // Themes such as Calm may change a value later; the list itself is in the first :root block.
  const list=/:root\{([^}]*)\}/.exec(look)[1];
  for(const name of names) assert.equal(list.split(name+":").length-1,1,name);
});

test("words, edges and the focus ring pass contrast on every surface",()=>{
  /** A shared color by its short name. */
  const c=name=>value("--look-"+name);
  /** These two colors have to be far enough apart. */
  const at=(ink,paper,min)=>assert.ok(ratio(c(ink),c(paper))>=min,ink+" on "+paper+": "+ratio(c(ink),c(paper)).toFixed(2)+", needs "+min);
  for(const paper of ["paper","surface","main-soft","warm-soft"]){ at("ink",paper,7); at("calm",paper,4.5); }
  at("ink","warm",4.5);
  for(const button of ["main","main-hover"]) at("surface",button,4.5);
  for(const paper of ["paper","surface"]){ at("main",paper,4.5); at("line",paper,3); }
  for(const paper of ["paper","surface","main-soft"]) at("focus",paper,3);
  // A button is a filled block with a darker lower edge. The edge shows where it is, also on the block itself.
  at("ink","key",7); at("line","key",3);
});

test("the new look leaves the themes and pictures alone",()=>{
  assert.doesNotMatch(look,/!important/,"High contrast wins with !important, so this file never uses it");
  assert.doesNotMatch(look,/(^|[;{\s])(fill|stroke)\s*:/,"drawings keep their own colors");
  for(const [selector,body] of rules.filter(([s])=>/:disabled/.test(s))){
    const o=/opacity\s*:\s*([\d.]+)/.exec(body);
    assert.ok(!o||Number(o[1])>=1,selector+" fades a disabled button below readable contrast");
  }
});

test("nothing moves by itself",()=>{
  assert.doesNotMatch(look,/(^|[;{\s])(animation|transition)(-[a-z]+)?\s*:/);
});

test("buttons grow with their words",()=>{
  for(const [selector,body] of rules.filter(([s])=>/button/.test(s)))
    assert.doesNotMatch(body,/(^|[;{\s])(height|width)\s*:/,selector+" sets a fixed size; use min-height or min-width");
});

test("the frame uses the shared values, and where I am shows without color too",()=>{
  const frame=fs.readFileSync(path.join(root,"styles/11-pages.css"),"utf8");
  // The bar at the top has the color of the part someone is in. The words in it are on plates of their own, so any color works.
  assert.match(frame,/body:not\(\.high-contrast-play\)>header\{background:var\(--area\)\}/);
  assert.match(frame,/\.brand\{[^}]*background:var\(--look-ink\); color:#fff/);
  assert.match(/\.header-tools button\{([^}]*)\}/.exec(frame)[1],/background:var\(--look-surface\); color:var\(--look-ink\)/);
  for(const part of ["day","practice","play","town","staff"]){
    const deep=new RegExp("body\\[data-area="+part+"\\]\\{--area:#[0-9a-f]{6}; --area-deep:(#[0-9a-f]{6})\\}").exec(frame);
    assert.ok(deep&&ratio(deep[1],value("--look-paper"))>=7,part+": the page's name is easy to read in its color");
  }
  assert.match(frame,/\.main-menu\{[^}]*background:var\(--look-surface\)/);
  const current=/\.main-menu button\[aria-current\]\{([^}]*)\}/.exec(frame)[1];
  assert.match(current,/background:var\(--tone,var\(--look-ink\)\)/,"a filled block in the button's own color");
  const tones=[...frame.matchAll(/\.main-menu \[data-page=\w+\]\{--tone:(#[0-9a-f]{6})\}/g)].map(m=>m[1]);
  assert.equal(new Set(tones).size,5,"five buttons, five colors");
  for(const tone of tones) assert.ok(ratio(tone,"#ffffff")>=4.5,tone+" carries white words");
  assert.match(current,/text-decoration:underline/,"an underline shows where I am without color");
});

test("one main button look, one chosen look, and Calm keeps its own main color",()=>{
  const main=rules.filter(([s])=>/button\.vs-primary/.test(s)&&/:not\(:disabled/.test(s)&&!/:hover/.test(s));
  assert.equal(main.length,1,"one rule paints the main button");
  assert.match(main[0][1],/background:var\(--look-main\)/);
  assert.match(main[0][1],/color:var\(--look-surface\)/);
  assert.match(main[0][0],/\.picture-tile/,"a picture tile never turns into a main button");
  const chosen=rules.find(([s])=>/\[aria-pressed="true"\]/.test(s));
  assert.match(chosen[1],/border:\s*3px solid/,"chosen shows a thick edge, not only a color");
  assert.match(look,/html\.theme-calm\{[^}]*--look-main:#41616a/);
});

test("one focus ring, and switch scanning keeps its own",()=>{
  const ring=rules.find(([s])=>/:focus-visible/.test(s));
  assert.match(ring[0],/:not\(\.scan-now,\.scan-row\)/);
  assert.match(ring[1],/outline:4px solid var\(--look-focus\)/);
  assert.match(ring[1],/outline-offset:3px/,"the ring sits on the page, outside a filled button");
});

test("the page box rules are as strong as the older look's, so they win by loading last",()=>{
  // 03-picture-theme.css styles every page box with this selector. A plain ".panel" rule is weaker and never showed.
  const old="body:not(.high-contrast-play) .panel:not(.world-home)";
  const theme=fs.readFileSync(path.join(root,"styles/03-picture-theme.css"),"utf8");
  assert.ok(theme.includes(old+" {"),"03 changed its page box selector; match it here");
  const box=rules.find(([s])=>s===old);
  assert.ok(box,"12-one-look needs a page box rule with the same selector as 03");
  assert.match(box[1],/border:1px solid transparent/,"white on the pale page shows without a line");
  assert.match(box[1],/border-radius:var\(--look-radius\)/);
  assert.match(box[1],/box-shadow:var\(--look-shadow\)/);
});

test("never a box in a box: a page box that holds cards goes flat, and a card inside a card goes flat",()=>{
  // My day showed why the outer box goes flat: flattening the activity cards instead ran them together.
  const holder=rules.find(([s])=>s==="body:not(.high-contrast-play) .panel:not(.world-home):has(:is(.panel,.big-card,.vs-card,.vs-now,.vs-step-card,.vs-group,.mt-panel,.explore-section))");
  assert.ok(holder,"the flat page box rule must be at least as strong as 03's page box rule");
  assert.match(holder[1],/background:transparent/);
  assert.match(holder[1],/border-color:transparent/);
  assert.match(holder[1],/box-shadow:none/);
  const nested=rules.find(([s])=>s===":is(.big-card,.vs-card) :is(.panel,.big-card,.vs-card)");
  assert.match(nested[1],/border-color:transparent/);
});

test("a My day card has one filled button: Done is light beside Show steps",()=>{
  const done=rules.find(([s])=>/button\.vs-done:not\(:disabled\)/.test(s));
  assert.match(done[1],/background:var\(--key-fill\)/);
});

test("Home and the story windows use the shared values, and their cues show without color",()=>{
  /** What the rule with this selector says. */
  const rule=selector=>{ const r=rules.find(([s])=>s===selector); assert.ok(r,selector); return r[1]; };
  assert.match(rule("body:not(.high-contrast-play) #screen .now-strip-main"),/background:var\(--look-warm\)/);
  const tile=rule("body:not(.high-contrast-play) #screen .picture-tile");
  assert.match(tile,/border-radius:var\(--look-radius\)/);
  assert.match(tile,/background:var\(--bar,/); assert.match(tile,/color:var\(--bar-words,/);
  const card=rule(".lessons .practice-card");
  assert.match(card,/background:var\(--look-main-soft\)/);
  assert.match(card,/border-left:5px solid/,"a thick edge marks the box, not only its color");
});

test("the page color is the paper value, written out so Dark turns it into its page color",()=>{
  const page=rules.find(([s])=>s==="body,body:not(.high-contrast-play)");
  assert.match(page[1],new RegExp("background:"+value("--look-paper")+";"));
});

test("a chip with one short word is still big enough to press",()=>{
  // The golf holes are chips that say 1 to 6. With the new font they were 43 pixels wide (access-everywhere caught it).
  const chip=rules.find(([s])=>s===".pick-chip");
  assert.match(chip[1],/min-width:48px/);
});

test("a conversation has no scroll bar of its own inside its window",()=>{
  // The bus conversation with pictures grew past the old 22rem cap and became a scroll box nothing could focus.
  const log=rules.find(([s])=>s===".chat-log");
  assert.match(log[1],/max-height:none/);
  assert.match(log[1],/overflow:visible/);
});

// One rule's declarations from a style file, found by its exact selector at the start of a line.
const ruleIn=(text,selector)=>{
  const plain=text.replace(/\/\*[\s\S]*?\*\//g,"");
  const m=new RegExp("(?:^|\\n)"+selector.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\{([^}]*)\\}").exec(plain);
  assert.ok(m,selector);
  return m[1];
};

test("Settings: one box for each group, the rows inside are not boxes, and a ticked row shows without color",()=>{
  const comfort=fs.readFileSync(path.join(root,"styles/06-comfort.css"),"utf8");
  assert.match(ruleIn(comfort,"#play-preferences"),/border:1px solid var\(--look-seam\)/);
  const row=ruleIn(comfort,"body:not(.high-contrast-play) #play-preferences label");
  assert.match(row,/border:0/,"a row is not a box inside its group's box");
  assert.match(row,/padding:10px 8px/,"the row stays one big target");
  assert.match(ruleIn(comfort,"body:not(.high-contrast-play) #play-preferences label:has(input:checked)"),/background:var\(--look-main-soft\)/);
  assert.match(ruleIn(comfort,"#play-preferences input:is([type=checkbox],[type=radio])"),/inline-size:28px;block-size:28px/);
  assert.match(ruleIn(comfort,"#play-preferences select"),/min-height:48px/);
  const pages=fs.readFileSync(path.join(root,"styles/11-pages.css"),"utf8");
  assert.match(ruleIn(pages,".setting-fold"),/border:1px solid var\(--look-line\)/);
  assert.match(ruleIn(pages,"#sound-tools"),/border:1px solid var\(--look-line\)/);
  // Every window's X is dark, so it stands out from the other buttons and is easy to find.
  const exit=rules.find(([s])=>s==="body:not(.high-contrast-play) dialog .audio-tools-header button.dialog-exit");
  assert.match(exit[1],/background:var\(--look-ink\)/);
  assert.match(exit[1],/color:var\(--look-surface\)/);
});

test("games and hobbies: a picked choice has the shared chosen look and its check mark, and the footer buttons match the rest",()=>{
  const pictures=fs.readFileSync(path.join(root,"styles/07-pictures-lead.css"),"utf8");
  const picked=ruleIn(pictures,'#screen .play-choice:where(:not(.world-tile))[aria-pressed="true"]');
  assert.match(picked,/background:var\(--look-main-soft\)/);
  assert.match(picked,/border:3px solid var\(--look-main\)/);
  assert.match(pictures,/\[aria-pressed="true"\]::before\{content:""/,"the check mark stays, so a picked choice shows without color");
  assert.match(ruleIn(pictures,"#screen .play-choice:where(:not(.world-tile))"),/border-bottom:4px solid var\(--look-line\)/);
  const play=fs.readFileSync(path.join(root,"styles/05-play-and-living.css"),"utf8");
  const footer=/footer \.footer-links>a,footer \.footer-links>button\{([^}]*)\}/.exec(play)[1];
  assert.match(footer,/border-bottom:4px solid var\(--look-line\)/);
  assert.match(footer,/border-radius:var\(--look-radius\)/);
  for(const on of ['.build-notes-switch[aria-pressed="true"]','footer .footer-links>.build-notes-switch[aria-pressed="true"]'])
    assert.match(ruleIn(play,on),/border:3px solid var\(--look-main\)/,on);
  assert.match(ruleIn(play,".player-card.is-active"),/border:3px solid var\(--look-main\)/);
});

test("a picked chip and a picked quiet space setting have the chosen look, not a dark fill",()=>{
  const picked=rules.find(([s])=>s==='body:not(.high-contrast-play) :is(.pw-workspace .pick-chip,.quiet-picks button)[aria-pressed="true"]');
  assert.ok(picked,"the shared rule for picked chips");
  assert.match(picked[1],/background:var\(--look-main-soft\)/);
  assert.match(picked[1],/border:3px solid var\(--look-main\)/);
  const newer=fs.readFileSync(path.join(root,"styles/09-newer-screens.css"),"utf8");
  assert.match(newer,/\.pick-chip\[aria-pressed="true"\]::before\{content:"✓"/,"the check mark shows a picked chip without color");
});

test("Talk: a fold inside Say it my way is a line, a sticker note leaves room under it, and saved things are not boxes in a box",()=>{
  const newer=fs.readFileSync(path.join(root,"styles/09-newer-screens.css"),"utf8");
  const inner=ruleIn(newer,":is(.say-it,.story-help) :is(.say-it,.story-help)");
  assert.match(inner,/border:0/);
  assert.match(inner,/border-top:1px solid var\(--look-line\)/);
  assert.match(ruleIn(newer,":is(.say-it,.story-help)"),/padding:0 14px 12px/,"the box pads its content, so nothing touches its edge");
  assert.match(ruleIn(newer,":is(.saved-kind,.saved-all)"),/border:0;border-top:1px solid var\(--look-line\)/);
  assert.match(ruleIn(newer,".saved-all"),/border:2px solid var\(--look-warm\)/,"Remove everything still stands apart");
  const play=fs.readFileSync(path.join(root,"styles/05-play-and-living.css"),"utf8");
  assert.match(ruleIn(play,"dialog[open]:has(>.sticker-card),body:has(>.sticker-card)"),/padding-bottom:11rem/);
  assert.match(ruleIn(play,".chat-bubble.is-mine"),/background:var\(--look-main-soft\)/);
  assert.match(ruleIn(play,".talk-message"),/border:2px solid var\(--look-ink\)/);
});

// Every rule in styles/, as [selector, declarations], without the comments. Rules inside @media count too.
const everyRule=[...require("../scripts/styles.js").read(root).replace(/\/\*[\s\S]*?\*\//g,"").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m=>[m[1].trim().replace(/\s+/g," "),m[2]]);

test("a picked control is never a dark fill: dark means where I am",()=>{
  // Tabs and steps show where I am. The song pads and the ballot are the thing itself. Plain game boards and the other themes have their own look.
  const fine=/avatar-editor-tabs|comic-steps|page-choices|main-menu|song-pad|ballot|high-contrast-play |theme-|body\.high-contrast/;
  // Two older fills stay in 09 for Plain game boards. 12-one-look.css covers them everywhere else.
  const covered=['.pw-workspace .pick-chip[aria-pressed="true"]','.quiet-picks button[aria-pressed="true"]'];
  const dark=everyRule.filter(([s,b])=>/\[aria-pressed="?true"?\]$|:has\(input:checked\)$/.test(s)&&/background:\s*var\(--look-(ink|main)\)|background:\s*#[0-4]/.test(b)&&!fine.test(s)&&!covered.includes(s)).map(([s])=>s);
  assert.deepEqual(dark,[]);
});

test("the older color names point to the shared values, so a rule that still uses one matches",()=>{
  const all=require("../scripts/styles.js").read(root);
  for(const [old,now] of [["--ink","--look-ink"],["--world-ink","--look-ink"],["--muted","--look-calm"],["--sea","--look-main"],["--edge","--look-seam"],["--lift","--look-shadow"],["--world-edge","--look-line"]])
    assert.ok(new RegExp("[{;\\s]"+old+":var\\("+now+"\\)").test(all),old+" and "+now);
  assert.doesNotMatch(all,/--pw-(ink|sea|line|paper)/);
});

test("a shape says what it is: a button is a block with a lower edge, a fold has a line, a box has a soft line or none",()=>{
  const button=rules.find(([s,b])=>s===":where(body:not(.high-contrast-play)) button"&&/background/.test(b));
  assert.match(button[1],/border:2px solid transparent;\s*border-bottom:4px solid var\(--look-line\)/);
  assert.match(button[1],/background:var\(--key-fill\)/);
  // The strong line around a box is for what someone can use: a field, a fold, a cell of a table, a word on the talk board.
  const usable=/input|select|textarea|label|talk-|vs-dots|check\b|fold|summary|sound-tools|say-it|story-help|learner-more|catalog-section|aac-settings|academy-setup|chapter-arc|vs-group|state-find|high-contrast|stage-control|\b(td|th)\b|map-tile|object-card|dialog-exit|player-pic|theme-|panel :is|pw-workspace,/;
  const boxed=everyRule.filter(([s,b])=>/border:[123]px solid var\(--look-line\)/.test(b)&&!usable.test(s)).map(([s])=>s);
  assert.deepEqual(boxed,[]);
  assert.match(rules.find(([s])=>/^\.high-contrast-play :is\(button/.test(s))[1],/border-color:#000/,"plain mode has a black line around every button");
});

test("no hard colored edge under a box, and no answer colored by its place in the row",()=>{
  // The older look put a thick colored line under boxes and buttons (0 3px 0). The shared shadow is soft. Drawings may keep theirs.
  const scenes=/cafe-counter|cafe-plate|picnic|market-container|daily|kitchen|avatar|scene|perspective|sprite|personal|leisure|object-card|memory-card|high-contrast-play |followup|letter-paper/;
  const hard=everyRule.filter(([s,b])=>/box-shadow:\s*0 [2-9]px 0 (#|var)/.test(b)&&!scenes.test(s)).map(([s])=>s);
  assert.deepEqual(hard,[]);
  assert.deepEqual(everyRule.filter(([s,b])=>/(choice-response|symbol-board|spoken-choice)/.test(s)&&/nth-child/.test(s)&&/background/.test(b)).map(([s])=>s),[]);
});

test("My day and My tools: the step I am on, and a picked tool, show without color",()=>{
  const day=fs.readFileSync(path.join(root,"styles/04-my-day-and-staff.css"),"utf8");
  /** What the rule with this selector says, in any file. */
  const rule=selector=>{ const at=everyRule.find(([s])=>s===selector); assert.ok(at,selector); return at[1]; };
  assert.match(rule(".vs-checklist li.is-current"),/border-color:var\(--look-main\)/);
  assert.match(rule(".vs-checklist li"),/border:3px solid transparent/,"the row doesn't move when it becomes the current one");
  assert.match(rule('button.mt-tool[aria-pressed="true"],button.mt-choice[aria-pressed="true"]'),/border:3px solid var\(--look-main\)/);
  assert.match(rule(".vs-now"),/background:var\(--look-warm-soft\)/);
  assert.match(rule(".mt-emergency"),/border:3px solid #b3261e/,"an emergency keeps its red");
  assert.doesNotMatch(day,/linear-gradient\(160deg/);
});

test("one focus ring: every ring that names a color uses the shared one, except on a dark bar or a toy phone",()=>{
  const own=/header|visit-card|phone-bar|scan-|high-contrast-play |theme-/;
  const odd=everyRule.filter(([s,b])=>/:focus-visible/.test(s)&&!own.test(s)&&/outline(-color)?:[^;]*#[0-9a-f]{3,8}/i.test(b)).map(([s])=>s);
  assert.deepEqual(odd,[]);
});

test("words sit in the middle of a button, unless a row says otherwise",()=>{
  assert.match(rules.find(([s,b])=>s==="button"&&/text-align/.test(b))[1],/text-align:center/);
});

test("a game board keeps its squares when they can't be pressed",()=>{
  // The dashed white look for a button that can't be pressed once painted over the dark squares of the checkers board.
  const off=rules.filter(([s,b])=>/:disabled(?![,)])/.test(s)&&/dashed/.test(b));
  assert.equal(off.length,1);
  for(const board of [".checkers-board",".pairs-board",".jigsaw-board"]) assert.ok(off[0][0].includes(board+" *"),board);
  const square=everyRule.find(([s])=>s===".pw-workspace .checkers-board button");
  assert.match(square[1],/background:#7d5a43/);
});

test("small posters: the colors carry dark lines, the bar of a window has words that are easy to read, and nothing moves",()=>{
  // Without the comments, so a word in a note can't pass or fail a check.
  const small=fs.readFileSync(path.join(root,"styles/13-small-posters.css"),"utf8").replace(/\/\*[\s\S]*?\*\//g,"");
  const tints=[...small.matchAll(/--tint-[a-z]+:(#[0-9a-f]{6})/g)].map(m=>m[1]);
  assert.equal(new Set(tints).size,6,"six colors take turns");
  for(const tint of tints) assert.ok(ratio(value("--look-ink"),tint)>=6,tint+": a dark line on it");
  assert.match(small,/dialog>\.audio-tools-header\{[^}]*background:var\(--bar,var\(--look-ink\)\);\s*color:var\(--bar-words,#fff\)/);
  const {bars,bar}=require("../src/posters.js");
  for(const name of Object.keys(bars)){ const {color,words}=bar(name); assert.ok(ratio(color,words)>=7,name+": "+words+" on "+color); }
  assert.doesNotMatch(small,/!important|theme-/,"High contrast, Calm and Dark still win");
  assert.doesNotMatch(small,/(^|[;{\s])(animation|transition)(-[a-z]+)?\s*:/);
  // Each kind of word on the talk board has one color, and dark words on it.
  for(const [kind,color] of Object.values(require("../src/aac-boards.js").types)) assert.ok(ratio(value("--look-ink"),color)>=7,kind);
});
