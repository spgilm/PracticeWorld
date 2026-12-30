/** Walking Main Street, packing, the map, the map app and a ride (roadmap items 121–123, 128, 129, 138 and 741–750). */
const {test,expect}=require("@playwright/test");
test.use({storageState:{cookies:[],origins:[]},viewport:{width:390,height:844}});
const url="http://127.0.0.1:8000/";
/** Presses a button by its name. */
const press=(root,name)=>root.getByRole("button",{name,exact:typeof name==="string"}).click();

test("walk by button, by arrow key and by the list of doors, then go in",async({page})=>{
  await page.clock.setFixedTime(new Date(2027,4,11,11)); // a Tuesday morning in spring
  await page.goto(url); await page.evaluate(()=>openStreet());
  const d=page.getByRole("dialog",{name:"Walk down Main Street"}), at=d.locator(".street-info h3");
  await expect(at).toHaveText("Café");
  await press(d,"Walk right"); await expect(at).toHaveText("Library");
  await page.keyboard.press("ArrowRight"); await expect(at).toHaveText("Pharmacy"); await expect(d.locator(".street-info")).toContainText("Mei is here now");
  await d.locator(".street-doors summary").click();
  const names=await page.evaluate(()=>townStreet.doors.map(x=>x.name)); await expect(d.locator(".street-door-list button")).toHaveText(names);
  await d.locator(".street-door-list").getByRole("button",{name:"Thrift store"}).click();
  await expect(at).toHaveText("Thrift store"); await expect(d.locator(".street-scene [data-block]")).not.toHaveCount(4);
  await press(d,"Go in");
  await expect(page.locator('dialog.town-place[data-place="thrift"]')).toContainText("Gus says");
});
test("with reduced motion the street jumps, and falling rain holds still",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto(url); await page.evaluate(()=>openStreet());
  const d=page.getByRole("dialog",{name:"Walk down Main Street"});
  await expect(d.locator(".street-scene.is-still")).toHaveCount(1);
  await page.evaluate(()=>{ document.querySelector(".street-weather").innerHTML=townWeather.art(townWeather.kinds.rain); });
  expect(await page.evaluate(()=>getComputedStyle(document.querySelector(".weather-rain")).animationName)).toBe("none");
  expect(await page.evaluate(()=>getComputedStyle(document.querySelector(".street-slide")).transitionDuration)).toBe("0s");
});
test("pack for rain, and the umbrella comes along; a storm means staying in",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openStreet());
  await page.evaluate(()=>openPacking(townWeather.kinds.rain,thing=>{ window.packed=thing; }));
  const d=page.getByRole("dialog",{name:"What should I bring?"});
  const set=await page.evaluate(()=>townWeather.bring(townWeather.kinds.rain).items.map(i=>[i[1],i[3]==="bring"?"Bring it":"Leave it home"]));
  for(const [item,bin] of set){ await d.locator(".sort-item",{hasText:item}).click(); await d.locator(".sort-bin-button",{hasText:bin}).click(); }
  await press(d,"Go outside"); expect(await page.evaluate(()=>window.packed)).toBe("umbrella");
  await page.evaluate(()=>openPacking(townWeather.kinds.storm)); await press(d,"Stay in today");
});
test("the map and its list open the same places",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTownMap("cafe"));
  const d=page.getByRole("dialog",{name:"Town map"});
  await expect(d.locator(".map-pin")).toHaveCount(20); await expect(d.locator(".street-door-list button")).toHaveCount(20);
  await d.locator('[data-pin="gym"]').click(); const card=await d.locator("h3").textContent();
  await press(d,"Back to the map"); await d.locator(".street-door-list").getByRole("button",{name:"Gym"}).click();
  expect(await d.locator("h3").textContent()).toBe(card);
  await press(d,/On foot/); await expect(page.getByRole("dialog",{name:"Maps (pretend)"})).toBeVisible();
});
test("the map app gives a new way after a wrong turn, and works as a list",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openMapApp("home"));
  const d=page.getByRole("dialog",{name:"Maps (pretend)"});
  await d.getByLabel("Type a place").fill("train"); await press(d,"Train station");
  await d.locator("details summary").click(); expect(await d.locator("details li").count()).toBeGreaterThan(2);
  await press(d,"I walked there"); await expect(d.locator("h3")).toHaveText("The blue dot left the line");
  await press(d,"Stop and look at the map");
  while(await d.getByRole("button",{name:"I walked there"}).isVisible()) await press(d,"I walked there");
  await expect(d.locator("h3")).toHaveText("You’re there!");
});
test("walk to a place past a closed sidewalk, and back to a flag (741–745)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openStreet("cafe"));
  const d=page.getByRole("dialog",{name:"Walk down Main Street"}), at=d.locator(".street-info h3"), trip=d.locator(".street-trip"), news=d.locator(".street-news");
  await expect(trip).toBeHidden(); await d.locator(".street-help summary").click();
  await press(d,"Put a flag on this door"); await expect(d.getByRole("button",{name:"Take the flag away"})).toBeVisible();
  await d.getByLabel("Walk to").selectOption({label:"Restaurant"}); await expect(trip).toContainText("doors to the right");
  await press(d,"Turn around"); await expect(trip).toContainText("Turn around"); await expect(d.locator(".street-around")).toContainText("on your right");
  await press(d,"Turn around"); await press(d,"Practice a closed sidewalk");
  // Walk until the sidewalk is closed, then go around it.
  const around=d.getByRole("button",{name:"Cross and go around"});
  for(let i=0;i<20&&!(await around.count());i++) await press(d,"Walk right");
  await expect(news).toContainText("You can still get to the restaurant"); await around.click(); await expect(news).toContainText("crossed back"); await expect(at).toBeFocused();
  while((await at.textContent())!=="Restaurant") await press(d,"Walk right");
  await expect(trip).toContainText("You’re there"); await press(d,"Back to the café"); await expect(at).toHaveText("Café");
});
test("look closer, use the key, meet a friend and stop on the way (746–750)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openTownMap("cafe"));
  const d=page.getByRole("dialog",{name:"Town map"}), pins=d.locator(".map-pin");
  await d.getByText("Look closer").click(); await press(d,"Bottom right"); await expect(d.getByRole("button",{name:"Bottom right"})).toBeFocused();
  const few=await pins.count(); expect(few).toBeLessThan(12); await expect(d.locator(".street-door-list button")).toHaveCount(few); await expect(d.locator(".map-name")).toHaveCount(few);
  await pins.first().click(); await press(d,"Back to the map"); await expect(pins).toHaveCount(few); await expect(d.locator(".map-pin.is-goal")).toHaveCount(1);
  await press(d,"Show the whole town again"); await expect(pins).toHaveCount(20);
  await d.getByText("Map key").first().click(); await press(d,"Health"); await expect(d.locator(".street-door-list button")).toHaveText(["Pharmacy","Gym","Urgent care"]);
  await press(d,"Meet a friend"); await press(d,"Walt"); await expect(d).toContainText("Walt is at the bank"); await press(d,"Meet at the library"); await expect(d.locator(".task-say")).toContainText("You and Walt meet at the library");
  await press(d,"Back to the map"); await d.locator('[data-pin="gym"]').click();
  await d.getByLabel("Stop somewhere on the way").selectOption({label:"Pharmacy"}); await press(d,/On foot/);
  const app=page.getByRole("dialog",{name:"Maps (pretend)"}); await app.locator("details summary").click(); await expect(app.locator("details")).toContainText("the pharmacy"); await expect(app.locator("details li").last()).toContainText("Gym");
});
test("book a ride, see the pick-up window and cancel it",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openRideBooking());
  const d=page.getByRole("dialog",{name:"Book a practice ride"});
  await press(d,/A ramp or lift/); await press(d,"Book it");
  await expect(d.locator(".big-card")).toContainText("between 8:55 AM and 9:25 AM");
  await press(d,"When do I go to the door?"); await expect(d.locator(".task-say")).toContainText("8:55 AM");
  await press(d,"Cancel the ride"); await expect(d.locator("h3")).toHaveText("Canceled");
});
test("check the confirmation for a ramp, and keep the ride home when the ride there is cancelled (532, 533)",async({page})=>{
  await page.goto(url); await page.evaluate(()=>openRideBooking());
  const d=page.getByRole("dialog",{name:"Book a practice ride"});
  await d.locator("label",{hasText:/^A ride home at/}).locator("select").selectOption("900");
  await press(d,/A ramp or lift/); await press(d,"Book it");
  await expect(d.locator(".big-card .ride-status")).toHaveText("Status: not confirmed yet.");
  await expect(d.locator(".big-card")).not.toContainText("ramp");
  await press(d,"Leave it pending");
  await expect(d.locator(".ride-check")).toContainText("It stays pending");
  await press(d,"Ask them to add it");
  await expect(d.locator(".big-card")).toContainText("I need: a ramp or lift.");
  await expect(d.locator(".big-card .ride-status")).toHaveText("Status: booked.");
  await expect(d.locator(".return-card")).toContainText("between 3:00 PM and 3:30 PM");
  await press(d,"Cancel only the ride there");
  await expect(d.locator("h3")).toHaveText("Your ride home is still booked");
  await expect(d.locator(".big-card .ride-status")).toHaveText("Status: canceled. You don’t need this ride.");
  await expect(d.locator(".return-card")).toContainText("between 3:00 PM and 3:30 PM");
  await expect(d.locator(".return-card .ride-status")).toHaveText("Status: booked.");
});
