/** Fictional tab-local schedule and reporting exercises. No storage or game side effects. */
(() => {
  "use strict";
  const catalog = [
    ["cafe", "Visit the café", "cafe", "sun"],
    ["friend", "Talk with Morgan", "talk", "mint"],
    ["bowling", "Go bowling", "bowling", "rose"],
    ["apartment", "My apartment", "home", "lilac"]
  ];
  const games = [
    ["snack","Make a café snack","cafe","sun"],
    ["garden","Grow a garden","calm","mint"],
    ["shop","Go grocery shopping","town","sky"],
    ["pet","Play with a pet","home","lilac"]
  ];
  const choices = [...catalog,...games];

  /** Removed items retain completion for this day. Re-adding appends the same row. */
  function includeActivity(rows,removed,id,include) {
    const choice=choices.find(entry=>entry[0]===id);
    if (!choice || typeof include!=="boolean") throw Error("Invalid activity selection");
    const row=rows.find(entry=>entry.id===id);
    if (!!row===include) return {rows,removed};
    if (!include) return {rows:rows.filter(entry=>entry!==row),removed:[...removed,row]};
    const restored=removed.find(entry=>entry.id===id) || {id,label:choice[1],completed:false};
    return {rows:[...rows,restored],removed:removed.filter(entry=>entry.id!==id)};
  }

  const initial = () => catalog.map(([id,label]) => ({id,label,completed:false}));

  /** Keep stable IDs and allow deferral without marking a task complete. */
  function change(rows,id,command) {
    const item = rows.find(row => row.id === id);
    if (!item) throw Error("Unknown activity");
    if (command === "later") return [...rows.filter(row => row !== item), item];
    if (command !== "toggle") throw Error("Unknown schedule command");
    return rows.map(row => row === item ? {...row,completed:!row.completed} : row);
  }

  /** Select the first unfinished row and its successor without modifying the schedule.
   * The First/Then view deliberately shows the immediate following row, even if completed.
   * The daily focus view instead previews the next unfinished row.
   */
  function getFirstThenActivities(activities, { nextIncomplete = false } = {}) {
    const firstIndex = activities.findIndex((activity) => !activity.completed);

    if (firstIndex === -1) {
      return {
        first: null,
        then: null,
        allDone: activities.length > 0,
      };
    }

    let nextIndex = firstIndex + 1;
    if (nextIncomplete) {
      while (nextIndex < activities.length && activities[nextIndex].completed) {
        nextIndex += 1;
      }
    }

    return {
      first: activities[firstIndex] ?? null,
      then: activities[nextIndex] ?? null,
      allDone: false,
    };
  }

  // AccessFlow reporting-basics v1. Fixed authored content only.
  const sampleModule = {
    id: "reporting-basics", version: 1, title: "Member reporting basics",
    instructions: "A member's account retains its original source when staff review it. Unknown information is not the same as zero. Review these principles and complete the knowledge check.",
    videoUrl: "", passPercent: 80,
    questions: [
      {prompt:"A member tells you what they drank earlier. Which source is appropriate?",options:["Direct staff observation","Staff recorded member report","Unknown source"],correct:1},
      {prompt:"A member is not sure about a quantity. What should you record?",options:["A guessed quantity","Zero","Unknown or leave the optional amount blank"],correct:2},
      {prompt:"Does a staff review change a member report into direct observation?",options:["No","Yes","Only after a quiz"],correct:0}
    ]
  };
  function grade(answers) {
    const {questions,passPercent} = sampleModule;
    if (answers.length !== questions.length || questions.some((q,i) => !Object.hasOwn(q.options,answers[i]) || !Number.isInteger(answers[i]))) {
      throw Error("Answer every question.");
    }
    const correct = questions.filter((q,i) => answers[i] === q.correct).length;
    return {correct,total:questions.length,passed:correct*100 >= passPercent*questions.length};
  }

  // Closed vocabulary prevents free-text personal details from entering the demo.
  const sources = ["Member report", "Direct staff observation"];
  const examples = [
    ["Alex said they wanted a break.", "Alex said they wanted to continue.", "Alex said the room was too loud.", "Alex asked for headphones."],
    ["Alex pointed to the break card.", "Alex selected a different activity.", "Alex put on headphones.", "Alex moved to the quiet area."]
  ];
  function record(source,example,time) {
    if (!Number.isInteger(source) || !Number.isInteger(example) || !examples[source]?.[example]) throw Error("Choose a practice example.");
    return Object.freeze({source:sources[source],text:examples[source][example],recordedAt:time.toISOString()});
  }
  /** Reorder by stable identity without rewriting activity records. */
  function moveActivity(rows,id,step) {
    const index=rows.findIndex(row=>row.id===id);
    if(step!==1 && step!==-1) throw Error("Invalid move");
    const target=index+step;
    if(index<0 || target<0 || target>=rows.length) return rows;
    const next=rows.slice();
    [next[target],next[index]]=[next[index],next[target]];
    return next;
  }
  /** Only known activity IDs and a display preference may cross the storage boundary. */
  function restorePlan(raw) {
    const {ids,view}=JSON.parse(raw);
    if(!Array.isArray(ids) || ids.length>choices.length || new Set(ids).size!==ids.length ||
       !["full","pair","focus"].includes(view)) throw Error("Invalid schedule");
    const rows=ids.map(id=>{
      const choice=choices.find(entry=>entry[0]===id);
      if(!choice) throw Error("Unknown activity");
      return {id,label:choice[1],completed:false};
    });
    return {rows,removed:[],view};
  }
  function savePlan(rows,view) {
    return JSON.stringify({ids:rows.map(row=>row.id),view});
  }

  const api = {restorePlan,savePlan,moveActivity,catalog,games,choices,includeActivity,initial,change,getFirstThenActivities,sampleModule,grade,sources,examples,record};
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.dayKit = api;
})();
