/**
 * adventures.js — Optional fictional everyday adventures. Each situation has explicit choices, reversible selection and voluntary skip/pause/exit.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Fictional, untimed practice adventures. No score, storage or participant identifiers.
const adventures=[
{id:"picnic",title:"Plan a park picnic",icon:"🧺",steps:[
{prompt:"You have a free afternoon. What would you like to do?",choices:[["Visit the park","A picnic can be a relaxing way to spend time outside."],["Invite a friend","You can ask a friend and respect their answer."],["Go on my own","Time on your own is a valid choice."]]},
{prompt:"What would you like to bring?",choices:[["Water and a snack","Water and a snack can help you feel comfortable."],["A book","A book can be a fun activity."],["Just myself","You can decide what you need."]]},
{prompt:"The park is louder than expected. What works for you?",choices:[["Find a quiet spot","You can choose a calmer place."],["Ask for help","Asking for help is a useful skill."],["Go home","Changing your plan is okay."]]}]},
{id:"market",title:"Visit the weekend market",icon:"🛍️",steps:[
{prompt:"You see a stall you like. How would you start?",choices:[["Say hello","A greeting can start a conversation."],["Point to an item","Pointing is a valid way to communicate."],["Look without talking","You can browse without speaking."]]},
{prompt:"You have five pretend dollars. An item costs seven. What could you do?",choices:[["Choose a cheaper item","Choosing within your budget keeps spending manageable."],["Save for another day","Waiting is a useful money skill."],["Ask about the price","You can ask for more information before deciding."]]},
{prompt:"The seller offers something you do not want.",choices:[["No, thank you","You can decline an offer."],["Shake my head","A clear gesture can express your choice."],["Leave the stall","You do not have to buy anything."]]}]},
{id:"library",title:"Find a new hobby",icon:"📚",steps:[
{prompt:"At the library, what would you like to explore?",choices:[["Music","Music can be a hobby you enjoy."],["Art","Art offers many ways to express yourself."],["Stories","Stories can help you explore new interests."]]},
{prompt:"You cannot find what you want.",choices:[["Ask the librarian","You can ask a person for help."],["Look at the signs","Signs can help you find your way."],["Try something else","Changing your mind is fine."]]},
{prompt:"Someone invites you to a group activity.",choices:[["Join the group","You can try a new activity if you want."],["Watch first","Observing is a way to learn."],["Decline","You decide whether to join."]]}]}
];

// Connected, self-directed outings. State is fictional and local to this story;
// it never debits the free-play wallet or records participant information.
const pick=(label,to,patch={})=>({label,to,patch});
const place=(title,art,prompt,choices)=>({title,art,prompt,choices});
const journeys={
 "town-day":{id:"town-day",title:"My day in town",icon:"🏘️",start:"pack",nodes:{
 pack:place("My apartment","residence","What would you like to take with you?",()=>[
  pick("Pack a snack","travel",{bag:"Snack"}),pick("Pack a book","travel",{bag:"Book"}),pick("Go without a bag","travel",{bag:"Nothing"})]),
 travel:place("Outside my apartment","town","How would you like to travel?",()=>[
  pick("Take the bus","bus",{travel:"Bus"}),pick("Walk into town","square",{travel:"Walk"}),pick("Stay home today","finish")]),
 bus:place("At the bus stop","bus","The bus is here. It goes into town.",()=>[
  pick("Ride into town","square"),pick("Ask for a stop reminder","reminder"),pick("Go home instead","finish")]),
 reminder:place("On the bus","bus","The driver says: I'll tell you when we arrive.",()=>[
  pick("Get off in town","square"),pick("Get off and go home","finish")]),
 square:place("Town square","town","Where would you like to go first?",()=>[
  pick("Visit the café","cafe"),pick("Visit the library","library"),pick("Relax at the park","park")]),
 cafe:place("At the café","cafe","A sandwich costs 3 pretend dollars. Looking is free.",s=>[
  ...(s.coins>=3?[pick("Review a sandwich order","review")]:[]),pick("Look for a quiet table","cafeSeat"),pick("Leave without buying","afterCafe")]),
 review:place("Café counter","cafe","Would you like to buy the sandwich?",s=>[
  ...(s.coins>=3?[pick("Pay 3 pretend dollars","cafeSeat",{coins:s.coins-3,item:"Sandwich"})]:[]),pick("Change my mind","cafeSeat"),pick("Leave without buying","afterCafe")]),
 cafeSeat:place("Café seating","cafe","You can enjoy a quiet seat, or keep exploring.",s=>[
  ...(s.item==="Sandwich"?[pick("Save my sandwich for the park","afterCafe")]:[pick("Sit for a moment","afterCafe")]),
  pick("Find somewhere else","afterCafe"),pick("Go home","finish")]),
 afterCafe:place("Back in town","town","What would you like to do next?",()=>[
  pick("Visit the park","park"),pick("Visit the library","library"),pick("Head home","finish")]),
 library:place("At the library","library","There are books, music and quiet places.",()=>[
  pick("Look at books","reading"),pick("Try a music activity","music"),pick("Go somewhere quieter","park")]),
 reading:place("Reading corner","library",s=>s.bag==="Book"?"You brought a book! Would you like to read it here?":"There are free books to read here.",s=>[
  pick(s.bag==="Book"?"Read my own book":"Read a library book","afterLibrary",{activity:"Reading"}),pick("Look around without reading","afterLibrary"),pick("Go home","finish")]),
 music:place("Music corner","library","You can look at music without making a sound.",()=>[
  pick("Explore music","afterLibrary",{activity:"Music"}),pick("Watch quietly","afterLibrary",{activity:"Watching"}),pick("Leave the library","afterLibrary")]),
 afterLibrary:place("Outside the library","town","Would you like to visit the park or head home?",()=>[
  pick("Visit the park","park"),pick("Head home","finish")]),
 park:place("At the park","park","Morgan is here. Would you like company?",()=>[
  pick("Spend time with Morgan","picnic",{company:"Morgan"}),pick("Enjoy time on my own","picnic",{company:"My own company"}),pick("Head home","finish")]),
 picnic:place("A quiet park bench","park",s=>s.company==="Morgan"?"Morgan says: What would you like to do?":"You can enjoy this space on your own.",s=>{
  const packed=s.bag==="Snack"?pick("Eat my packed snack","rest",{bag:"Nothing",activity:"Picnic"}):s.bag==="Book"?pick("Read my book","rest",{activity:"Reading"}):null;
  const sandwich=s.item==="Sandwich"?pick("Eat my sandwich","rest",{item:"Nothing",activity:"Picnic"}):null;
  // Both belongings remain usable; the second page retains birdwatching and going home.
  if(packed&&sandwich)return [sandwich,packed,pick("More park choices","parkOptions")];
  return [...[sandwich||packed].filter(Boolean),pick("Watch the birds","rest",{activity:"Birdwatching"}),pick("Go home","finish")];
 }),
 parkOptions:place("At the park","park","You can watch the birds or head home.",()=>[
  pick("Watch the birds","rest",{activity:"Birdwatching"}),pick("Go home","finish")]),
 rest:place("Relaxing at the park","park","You can stay a little longer or head home.",()=>[
  pick("Enjoy the view","view"),pick("Head home now","finish")]),
 view:place("A view of the park","park","Look at the trees and the sky. Stay here for as long as you like.",()=>[
  pick("Head home now","finish")]),
 finish:place("My apartment","residence","You're home. Every way of spending your day is okay.",()=>[])
 }},
 "grocery-day":{id:"grocery-day",title:"Shop and make a snack",icon:"🛒",start:"home",nodes:{
 home:place("My apartment","residence","Would you like to shop for a snack?",()=>[
  pick("Go to the supermarket","shelf"),pick("Stay home today","finish")]),
 shelf:place("Supermarket shelf","market","Choose something to put in your basket.",()=>[
  pick("Pick up bread","checkout",{basket:"Bread"}),pick("Pick up fruit","checkout",{basket:"Fruit"}),pick("Browse without buying","empty")]),
 checkout:place("Checkout counter","market",s=>s.basket+" costs "+groceryPrice(s.basket)+" pretend dollars. Do you want to buy it?",s=>[
  ...(groceryPrice(s.basket)>0&&s.coins>=groceryPrice(s.basket)?[pick("Pay "+groceryPrice(s.basket)+" pretend dollars","carry",{coins:s.coins-groceryPrice(s.basket),bag:s.basket,basket:"Nothing"})]:[]),
  pick("Put it back","empty",{basket:"Nothing"}),pick("Leave without buying","finish",{basket:"Nothing"})]),
 empty:place("Leaving the supermarket","market","You can leave without buying anything.",()=>[
  pick("Go home","finish"),pick("Enjoy a quiet moment","quiet")]),
 carry:place("Outside the supermarket","town",s=>"You have "+s.bag.toLowerCase()+" in your shopping bag.",()=>[
  pick("Carry groceries home","kitchen"),pick("Save groceries for later","finish")]),
 kitchen:place("My kitchen","kitchen","You can unpack your shopping bag or save the groceries for later.",s=>[
  pick("Unpack my groceries","counter",{counter:s.bag,bag:"Nothing"}),pick("Save groceries for later","finish")]),
 counter:place("Kitchen counter","kitchen",s=>s.counter==="Bread"?"Put a slice of pretend bread on the plate.":"Put the pretend fruit on the plate.",s=>[
  pick(s.counter==="Bread"?"Place bread on plate":"Place fruit on plate","plate",{item:s.counter,counter:"Nothing"}),pick("Put groceries away","finish",{cupboard:s.counter,counter:"Nothing"})]),
 plate:place("My snack plate","kitchen",s=>"Your "+s.item.toLowerCase()+" is on the plate. What would you like to do?",()=>[
  pick("Enjoy my snack","relax",{item:"Nothing",activity:"Snack"}),pick("Save my snack","finish"),pick("Look at my snack","look")]),
 look:place("My snack plate","kitchen","You can look at your creation for as long as you like.",()=>[
  pick("Enjoy my snack","relax",{item:"Nothing",activity:"Snack"}),pick("Save my snack","finish")]),
 relax:place("My kitchen","kitchen","You can relax now. There is no need to do anything else.",()=>[
  pick("Finish for today","finish")]),
 quiet:place("A quiet spot","park","Take your time. You do not need to buy anything.",()=>[
  pick("Go home","finish")]),
 finish:place("My apartment","residence","Your day is yours. You can play again or choose something else.",()=>[])
 }},
 "home-routine":{id:"home-routine",title:"My morning at home",icon:"🏠",start:"home",nodes:{
 home:place("My apartment","residence","What would you like to do at home?",()=>[
  pick("Get ready for my day","sink"),pick("Make a simple breakfast","kitchen"),pick("Rest for now","finish",{activity:"Rest"})]),
 sink:place("At my sink","residence","You can wash your hands, or skip this activity.",()=>[
  pick("Wet my hands","soap",{hands:"Wet"}),pick("Skip washing for now","clothes"),pick("Rest for now","finish",{activity:"Rest"})]),
 soap:place("At my sink","residence","Use soap and rub your hands for about 20 seconds.",()=>[
  pick("Rub my hands with soap","rinse",{hands:"Soapy"}),pick("Stop and turn off the water","clothes",{hands:"Not finished"})]),
 rinse:place("At my sink","residence","Rinse away the soap with water.",()=>[
  pick("Rinse and turn off the water","dry",{hands:"Rinsed"}),pick("Stop and turn off the water","clothes",{hands:"Not finished"})]),
 dry:place("At my sink","residence","You can dry your hands with a towel.",()=>[
  pick("Dry my hands","clothes",{hands:"Clean and dry"}),pick("Move on for now","clothes",{hands:"Rinsed"})]),
 clothes:place("My bedroom","residence","Choose something you would like to wear.",()=>[
  pick("Choose a shirt","next",{clothes:"Shirt"}),pick("Choose a sweater","next",{clothes:"Sweater"}),pick("Keep my clothes","next",{clothes:"Unchanged"})]),
 next:place("My apartment","residence","Would you like to make a breakfast or relax?",()=>[
  pick("Make a simple breakfast","kitchen"),pick("Relax at home","finish",{activity:"Rest"}),pick("Finish for now","finish")]),
 kitchen:place("My kitchen","kitchen","Choose a pretend food to put on your plate.",()=>[
  pick("Choose fruit","plate",{breakfast:"Fruit"}),pick("Choose bread","plate",{breakfast:"Bread"}),pick("Skip breakfast","drink")]),
 plate:place("My breakfast plate","kitchen",s=>"Your "+s.breakfast.toLowerCase()+" is on the plate.",()=>[
  pick("Enjoy my breakfast","drink",{breakfast:"Enjoyed",activity:"Breakfast"}),pick("Save my breakfast for later","drink",{breakfast:"Saved"}),pick("Put my food away","drink",{breakfast:"Nothing"})]),
 drink:place("My kitchen","kitchen","Would you like a drink?",()=>[
  pick("Pour a cup of water","cup",{drink:"Water"}),pick("No drink for now","finish")]),
 cup:place("My kitchen","kitchen","Your cup of pretend water is ready.",()=>[
  pick("Enjoy my water","finish",{drink:"Enjoyed"}),pick("Save my water for later","finish",{drink:"Saved"})]),
 finish:place("My apartment","residence","Your morning is yours. You can rest or choose another activity.",()=>[])
 }},
 "restaurant-day":{id:"restaurant-day",title:"Go out for a meal",icon:"🍽️",start:"home",nodes:{
 home:place("My apartment","residence","Would you like to visit a restaurant?",()=>[
  pick("Walk to the restaurant","arrival",{travel:"Walk"}),pick("Take the bus","bus",{travel:"Bus"}),pick("Stay home","finish")]),
 bus:place("On the bus","bus","The restaurant stop is next.",()=>[
  pick("Get off at the restaurant","arrival"),pick("Ask for help finding my stop","busHelp"),pick("Go home","finish")]),
 busHelp:place("On the bus","bus","The driver says: This is your stop.",()=>[
  pick("Get off at the restaurant","arrival"),pick("Go home","finish")]),
 arrival:place("At the restaurant","cafe","Choose where you would like to sit.",()=>[
  pick("Choose a table","menu",{seat:"Table"}),pick("Ask for a quiet table","menu",{seat:"Quiet table"}),pick("Leave the restaurant","finish")]),
 menu:place("My menu","cafe","Choose a meal, or look without ordering.",()=>[
  pick("Choose a sandwich ($3)","review",{order:"Sandwich"}),pick("Choose soup ($4)","review",{order:"Soup"}),pick("Look without ordering","browse")]),
 review:place("Check my order","cafe",s=>s.order+" costs "+restaurantPrice(s.order)+" pretend dollars. You have "+s.coins+".",()=>[
  pick("Ask to order my meal","server"),pick("Ask what is in my meal","ingredients"),pick("Cancel my order","browse",{order:"Nothing"})]),
 ingredients:place("Talk with the server","cafe","The server can tell you the ingredients. In real life, check with the server about any food you need to avoid.",()=>[
  pick("Ask to order my meal","server"),pick("Cancel my order","browse",{order:"Nothing"})]),
 server:place("Talk with the server","cafe","Your order is not paid for yet. Choose how to continue.",()=>[
  pick("Ask for the bill","bill"),pick("Change my mind","browse",{order:"Nothing"})]),
 bill:place("Check my bill","cafe",s=>"Your bill is "+restaurantPrice(s.order)+" pretend dollars. You have "+s.coins+".",s=>[
  ...(restaurantPrice(s.order)>0&&s.coins>=restaurantPrice(s.order)?[pick("Pay "+restaurantPrice(s.order)+" pretend dollars","meal",{coins:s.coins-restaurantPrice(s.order),item:s.order,order:"Nothing"})]:[]),
  pick("Ask for help with the bill","billHelp"),pick("Cancel before paying","browse",{order:"Nothing"})]),
 billHelp:place("Check my bill","cafe",s=>"The server says: You would have "+(s.coins-restaurantPrice(s.order))+" pretend dollars left.",s=>[
  ...(restaurantPrice(s.order)>0&&s.coins>=restaurantPrice(s.order)?[pick("Pay "+restaurantPrice(s.order)+" pretend dollars","meal",{coins:s.coins-restaurantPrice(s.order),item:s.order,order:"Nothing"})]:[]),
  pick("Cancel before paying","browse",{order:"Nothing"})]),
 meal:place("My table","cafe",s=>"Your "+s.item.toLowerCase()+" is here. What would you like to do?",s=>[
  pick("Enjoy my meal","afterMeal",{item:"Nothing",activity:"Meal"}),pick("Take my meal home","finish",{bag:s.item,item:"Nothing"}),pick("Sit for a moment","afterMeal")]),
 afterMeal:place("My table","cafe","You can relax or go home when you are ready.",s=>[
  ...(s.item!=="Nothing"?[pick("Take my meal home","finish",{bag:s.item,item:"Nothing"})]:[]),pick("Head home","finish")]),
 browse:place("At the restaurant","cafe","Looking is free. You do not need to buy a meal.",()=>[
  pick("Enjoy a quiet moment","quiet"),pick("Head home","finish")]),
 quiet:place("A quiet spot","park","Stay here for as long as you like.",()=>[pick("Head home","finish")]),
 finish:place("My apartment","residence","You are home. You can choose another activity or rest.",()=>[])
 }},
 "art-day":{id:"art-day",title:"Make a picture",icon:"🎨",start:"studio",nodes:{
 studio:place("My art studio","residence","Make any picture you like, or just relax.",()=>[
  pick("Paint a landscape","sky"),pick("Make a pattern","pattern"),pick("Just look around","gallery")]),
 sky:place("Choose a sky","residence","Choose a color for your picture.",()=>[
  pick("Blue sky","land",{sky:"Blue"}),pick("Sunset sky","land",{sky:"Sunset"}),pick("Skip the sky","land")]),
 land:place("Make a landscape","residence","What would you like to add?",()=>[
  pick("Add mountains","detail",{shape:"Mountains"}),pick("Add a garden","detail",{shape:"Garden"}),pick("Keep it simple","detail")]),
 detail:place("Decorate my picture","residence","Add something else, or keep your picture as it is.",()=>[
  pick("Add stars","preview",{detail:"Stars"}),pick("Add butterflies","preview",{detail:"Butterflies"}),pick("Leave it as it is","preview")]),
 pattern:place("Choose a pattern","residence","Pick the shapes you enjoy looking at.",()=>[
  pick("Make circles","color",{shape:"Circles"}),pick("Make squares","color",{shape:"Squares"}),pick("Make waves","color",{shape:"Waves"})]),
 color:place("Choose a color","residence","Choose the colors for your shapes.",()=>[
  pick("Ocean colors","detail",{sky:"Blue"}),pick("Sunset colors","detail",{sky:"Sunset"}),pick("Garden colors","detail",{sky:"Green"})]),
 preview:place("My picture","residence","Your picture is yours. Look at it for as long as you like.",()=>[
  pick("Display my picture","display",{activity:"Art"}),pick("Keep looking","gallery"),pick("Finish for today","finish")]),
 display:place("My picture on the wall","residence","Your picture is on the wall. Enjoy it or finish whenever you like.",()=>[
  pick("Keep looking","gallery"),pick("Finish for today","finish")]),
 gallery:place("A quiet art corner","residence","There is nothing you need to do here.",()=>[
  pick("Finish for today","finish")]),
 finish:place("My art studio","residence","You can make another picture or choose a different activity.",()=>[])
 }}
};
function restaurantPrice(item){return item==="Sandwich"?3:item==="Soup"?4:0;}
function groceryPrice(item){return item==="Bread"?2:item==="Fruit"?3:0;}
function isJourney(id){return Object.hasOwn(journeys,id);}
function journeyStart(id){return {id,node:journeys[id].start,bag:"Nothing",coins:5,item:"Nothing",company:"Not chosen",travel:"Not chosen",activity:"Not chosen",...(id==="grocery-day"?{basket:"Nothing",counter:"Nothing",cupboard:"Nothing"}:id==="art-day"?{sky:"Plain",shape:"None",detail:"None"}:id==="restaurant-day"?{order:"Nothing",seat:"Not chosen"}:id==="home-routine"?{hands:"Not washed",clothes:"Not chosen",breakfast:"Nothing",drink:"Nothing"}:{}),history:[],paused:false,done:false};}
function journeyCurrent(s){
 if(!isJourney(s.id)||!Object.hasOwn(journeys[s.id].nodes,s.node))throw Error("Unknown journey node");
 const n=journeys[s.id].nodes[s.node];
 return {title:n.title,art:n.art,prompt:typeof n.prompt==="function"?n.prompt(s):n.prompt,choices:n.choices(s)};
}
function journeyTransition(s,a){
 if(a.type==="pause")return {...s,paused:true};
 if(a.type==="resume")return {...s,paused:false};
 if(s.paused)return s;
 if(a.type==="reset")return journeyStart(s.id);
 if(a.type==="undo"){
  if(!s.history.length)return s;
  return {...s,...s.history.at(-1),history:s.history.slice(0,-1),done:false};
 }
 if(s.done)return s;
 if(a.type!=="choose"||!Number.isInteger(a.index))throw Error("Unknown journey action");
 const choice=journeyCurrent(s).choices[a.index];if(!choice)throw Error("Unknown journey choice");
 const {id,history,paused,done,...snapshot}=s;
 const next={...s,...choice.patch,node:choice.to,history:[...history,snapshot]};
 return {...next,done:journeyCurrent(next).choices.length===0};
}

function get(id){if(isJourney(id))return journeys[id];const d=adventures.find(a=>a.id===id);if(!d)throw Error("Unknown adventure");return d;}
function start(id){if(isJourney(id))return journeyStart(id);get(id);return {id,index:0,history:[],feedback:null,paused:false,done:false};}
function transition(s,a){if(isJourney(s.id))return journeyTransition(s,a);const d=get(s.id);if(a.type==="pause")return {...s,paused:true};if(a.type==="resume")return {...s,paused:false};if(s.paused)return s;if(a.type==="reset")return start(s.id);if(s.done)return s;if(a.type==="choose"){if(s.feedback!==null)return s;const c=d.steps[s.index].choices[a.index];if(!Number.isInteger(a.index)||!c)throw Error("Unknown choice");return {...s,feedback:c[1],history:[...s.history,{step:s.index,choice:a.index}]};}if(a.type==="change"){if(s.feedback===null)return s;return {...s,feedback:null,history:s.history.slice(0,-1)};}if(a.type==="next"){if(s.feedback===null)return s;return s.index===d.steps.length-1?{...s,done:true,feedback:null}:{...s,index:s.index+1,feedback:null};}if(a.type==="skip"){if(s.feedback!==null)return s;return s.index===d.steps.length-1?{...s,done:true}:{...s,index:s.index+1};}throw Error("Unknown action");}
const api={adventures,journeys,isJourney,journeyCurrent,get,start,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.adventureKit=api;
})();