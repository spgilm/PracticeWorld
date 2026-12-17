"use strict";
// Explicitly opt into optional playback tools without changing tested behavior.
async function openAudioTools(page){
 const disclosure=page.locator("#play-audio-disclosure");
 if(!(await disclosure.evaluate(n=>n.open)))await disclosure.locator("summary").click();
}
module.exports={openAudioTools};
