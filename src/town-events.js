/**
 * town-events.js — A different town event each week, chosen by the ISO week number. Seasonal events
 * only appear in season (holiday lights in December, snow days in winter, the summer fair in
 * summer). Each event has a scene, two short stories in the engine's format and a sticker.
 */
const townEvents=(()=>{
  const story=(id,title,setting,cast,text,a,b)=>({id,title,group:"town",setting,cast,card:"",start:"start",nodes:{
    start:{text,choices:[{label:a[0],next:"a",feedback:a[1]},{label:b[0],next:"b",feedback:b[1]}]},
    a:{text:a[2],end:true},b:{text:b[2],end:true}}});
  const events=Object.freeze([
    {id:"market",title:"Farmers market",months:[4,5,6,7,8,9,10,11],setting:"park",cast:["Mei","Kwame"],blurb:"Stalls of fruit, bread and flowers fill the square on Saturday morning.",stories:[
      story("ev-market-pay","Paying at a stall","park",["Mei"],"Apples are $2 a bag. You have a $5 bill.",
        ["Hand over the $5 and wait for change","Mei gives you $3 back and a smile.","You count your change: three dollars. Right amount."],
        ["Ask “How much for two bags?”","“Four dollars,” Mei says.","You buy two bags and get $1 back."]),
      story("ev-market-sample","Trying a sample","park",["Kwame"],"Kwame offers you a sample of honey on a little stick.",
        ["Say “Yes, please” and try it","It's sweet. Kwame tells you it's from a farm nearby.","You liked it. You might buy some next week."],
        ["Say “No, thank you”","Kwame says, “No problem! Have a good day.”","Saying no politely is always fine."])]},
    {id:"talent",title:"Talent show",months:"all",setting:"street",cast:["Nia","Andre"],blurb:"Neighbors sing, juggle and tell jokes on the little stage in the square.",stories:[
      story("ev-talent-sign","Signing up","street",["Nia"],"Nia is taking names for the talent show. You could sing, or just watch.",
        ["Sign up to sing one song","Nia writes your name down. You're fourth.","You sing your song. People clap."],
        ["Say you'll watch this time","“Great, save a seat in front,” Nia says.","You cheer for everyone. Maybe next time you'll sign up."]),
      story("ev-talent-cheer","Cheering for a friend","street",["Andre"],"Andre is nervous before his juggling act.",
        ["Say “You've got this!”","Andre takes a deep breath and smiles.","He drops one ball, picks it up, and finishes. Everyone claps."],
        ["Give him a thumbs-up","Andre gives you a thumbs-up back.","His act goes well. He thanks you after."])]},
    {id:"bowling",title:"Bowling night",months:"all",setting:"bowling",cast:["Ray","Lena"],blurb:"Lanes are half price and the snack bar has nachos.",stories:[
      story("ev-bowling-shoes","Renting shoes","bowling",["Ray"],"You need bowling shoes. Ray is at the counter.",
        ["Tell Ray your shoe size","Ray hands you a pair. “These should fit.”","The shoes fit. You're ready to bowl."],
        ["Say you don't know your size","Ray says, “Try a 9 and we'll swap if needed.”","You swap once and find the right size."]),
      story("ev-bowling-turn","Taking turns","bowling",["Lena"],"Lena bowled a strike and is cheering. It's your turn now.",
        ["Say “Nice one!” and take your turn","Lena says, “Your turn, go for it!”","You knock down six pins. Lena high-fives you."],
        ["Wait for Lena to finish cheering","After a moment Lena says, “Oh, your turn!”","You bowl and get a spare."])]},
    {id:"books",title:"Library book sale",months:"all",setting:"library",cast:["Priya","Omar"],blurb:"Every book is $1 this week, and the library has a reading corner.",stories:[
      story("ev-books-find","Finding a book","library",["Priya"],"You want a cookbook but there are hundreds of books.",
        ["Ask Priya where the cookbooks are","Priya points to a table: “Cooking is over there.”","You find a pasta cookbook for $1."],
        ["Look through every table","It takes a while.","You find a cookbook near the end. Asking might be faster next time."]),
      story("ev-books-card","Getting a library card","library",["Omar"],"Omar says you can get a free library card today.",
        ["Ask what you need to bring","“An ID and something with your address,” Omar says.","You come back with your ID and a letter. Now you have a card."],
        ["Say you'll come back another day","Omar gives you a flyer with the hours.","You put the flyer on your fridge."])]},
    {id:"garden",title:"Community garden day",months:[4,5,6,7,8,9,10],setting:"garden",cast:["Sofia","Gus"],blurb:"Neighbors plant, weed and water the garden beds together.",stories:[
      story("ev-garden-job","Picking a job","garden",["Sofia"],"Sofia asks if you'd like to plant seeds or water the beds.",
        ["Plant seeds","Sofia shows you how deep to plant them.","Your row of beans is planted. They'll sprout in a week."],
        ["Water the beds","You fill the watering can.","The beds are watered. Sofia says thank you."]),
      story("ev-garden-gloves","Borrowing gloves","garden",["Gus"],"The soil is muddy. Gus has extra gloves.",
        ["Ask Gus to borrow a pair","“Sure, here you go,” Gus says.","Your hands stay clean. You give them back at the end."],
        ["Get your hands dirty","The mud is cold.","You wash your hands at the garden sink after."])]},
    {id:"fair",title:"Summer fair",months:[6,7,8],setting:"park",cast:["Andre","Mei"],blurb:"Rides, games and lemonade in the park all weekend.",stories:[
      story("ev-fair-line","Waiting in line","park",["Andre"],"The line for the Ferris wheel is long. Andre is behind you.",
        ["Chat with Andre while you wait","Andre tells you about his dog.","The wait goes fast. The view from the top is great."],
        ["Pick a shorter line instead","You go to the ring toss.","You win a small prize."]),
      story("ev-fair-hot","A hot day","park",["Mei"],"It's very hot and you feel thirsty and tired.",
        ["Get water and sit in the shade","Mei says there's a bench under the trees.","You feel better after a rest."],
        ["Keep going","You start to feel dizzy.","You stop and drink water. Resting in the heat is important."])]},
    {id:"snow",title:"Snow day",months:[1,2,12],setting:"street",cast:["Kwame","Lena"],blurb:"Snow covers the town. Some places are closed and the bus is slow.",stories:[
      story("ev-snow-bus","The bus is late","street",["Kwame"],"The bus app says the bus is 25 minutes late because of snow.",
        ["Text your supervisor you'll be late","Your supervisor replies: “Thanks for letting me know. Be safe.”","You get to work late, and nobody is upset."],
        ["Walk instead","The sidewalk is icy.","You turn back and take the bus. Ice is dangerous."]),
      story("ev-snow-shovel","Shoveling the steps","street",["Lena"],"Your neighbor Lena is shoveling the steps.",
        ["Offer to help","“Thanks! Grab the other shovel,” Lena says.","The steps are clear in ten minutes."],
        ["Wave and stay inside","Lena waves back.","Later you bring her a cup of cocoa."])]},
    {id:"lights",title:"Holiday lights",months:[12],setting:"street",cast:["Nia","Gus"],blurb:"Lights are up all over town and there's music in the square.",stories:[
      story("ev-lights-walk","The lights walk","street",["Nia"],"Nia invites you to walk and look at the lights tonight.",
        ["Say yes and plan a time","“Meet at the square at 6,” Nia says.","You walk together. The lights are beautiful."],
        ["Say you'd rather stay in","“No problem, maybe next year,” Nia says.","You watch the lights from your window."]),
      story("ev-lights-gift","A small gift","street",["Gus"],"Gus gives you a card that says “Happy holidays.”",
        ["Say “Thank you, that's kind”","Gus smiles.","You feel good. You might make him a card too."],
        ["Give him a card back next time","You make a card at home.","Gus puts it on his wall."])]}
  ].map(Object.freeze));
  /** ISO 8601 week number. */
  function isoWeek(date) {
    const d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
    const day=d.getUTCDay()||7; d.setUTCDate(d.getUTCDate()+4-day);
    const yearStart=new Date(Date.UTC(d.getUTCFullYear(),0,1));
    return Math.ceil(((d-yearStart)/86400000+1)/7);
  }
  const inSeason=(event,month)=>event.months==="all"||event.months.includes(month);
  /** The event for the week that contains `date`. Seasonal events take turns with the rest. */
  function eventFor(date) {
    const month=date.getMonth()+1, week=isoWeek(date);
    const seasonal=events.filter(e=>e.months!=="all"&&e.months.length<=3&&inSeason(e,month));
    if(seasonal.length && week%2===0) return seasonal[(week/2)%seasonal.length];
    const pool=events.filter(e=>inSeason(e,month)&&!seasonal.includes(e));
    return pool[week%pool.length];
  }
  /** This week's event and the ones before it, newest first, without repeats. */
  function recent(date,weeks=8) {
    const out=[];
    for(let i=0;i<weeks;i++){ const e=eventFor(new Date(date.getFullYear(),date.getMonth(),date.getDate()-7*i)); if(!out.some(x=>x.event.id===e.id)) out.push({event:e,weeksAgo:i}); }
    return out;
  }
  const find=id=>events.find(e=>e.id===id)||null;
  return {events,isoWeek,inSeason,eventFor,recent,find};
})();
if(typeof module==="object"&&module.exports) module.exports=townEvents; else globalThis.townEvents=townEvents;
