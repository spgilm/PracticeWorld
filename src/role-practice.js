/** Parallel perspectives on fictional situations. Each choice has a consequence,
 * including repair paths. No scenario reads a student's actual communication. */
const rolePractice = (() => {
  "use strict";
  const choice = (label, next, feedback) => ({ label, next, feedback });
  const scene = (text, ...choices) => ({ text, choices });
  const end = text => ({ text, end: true });
  const story = (id, title, art, nodes) => ({ id, title, art, start: "start", nodes });

  const student = [
    story("student-work", "My first shift", "cafe", {
      start: scene(
        "You are setting tables. The manager gives three steps very fast. You missed a step.",
        choice("Ask for one step at a time", "cue", "The manager slows down. You can ask for the kind of help you want."),
        choice("Guess what comes next", "repair", "Two tables now have cups but no napkins. You can still ask.")
      ),
      repair: scene(
        "The manager asks what would help.",
        choice("Show me one table", "demo", "You can copy a finished example."),
        choice("Can I see a picture?", "cue", "A picture can help you remember the steps.")
      ),
      cue: scene(
        "The picture shows a cup and a napkin. Your table has a cup.",
        choice("Add a napkin", "done", "Now your table matches the picture."),
        choice("Ask for a demonstration", "demo", "Watching is another way to learn.")
      ),
      demo: end("You watch the manager set one table. You can try the next one."),
      done: end("You set the table using a picture. You can use it again.")
    }),
    story("student-bus", "A different bus stop", "town", {
      start: scene(
        "Your bus stop is closed. A sign points to a different stop. You are unsure where to go.",
        choice("Ask the transit worker", "ask", "You can show your route number or say it."),
        choice("Follow the crowd", "repair", "People split up. They may need different buses.")
      ),
      repair: scene(
        "You are beside the station desk.",
        choice("Ask at the desk", "ask", "You can check the route before boarding."),
        choice("Call my trusted support person", "call", "You can ask someone you trust to help you plan.")
      ),
      ask: scene(
        "You need bus 8. The worker points to a bus marked 6.",
        choice("Get on without checking", "miss", "The number is different. Check before boarding."),
        choice("Show my route and ask again", "ride", "The worker checks the sign with you.")
      ),
      miss: end("This bus goes somewhere else. Ask the driver for help and contact your trusted person."),
      call: end("You wait together on the phone in a public place while you make a plan."),
      ride: end("You find bus 8 and confirm the destination with the driver.")
    }),
    story("student-photo", "Before I post", "talk", {
      start: scene(
        "You took a photo with a friend. You want to share it online.",
        choice("Ask my friend first", "ask", "Being in a photo and sharing it online are separate choices."),
        choice("Post it now", "repair", "Your friend did not get to choose who saw the photo.")
      ),
      ask: scene(
        "Your friend says no.",
        choice("Keep it offline", "safe", "You respected their answer."),
        choice("Post to a small group", "repair", "Even a small group can copy a photo.")
      ),
      repair: scene(
        "Your friend asks you to take it down.",
        choice("Remove it and ask others to delete copies", "removed", "Acting quickly can limit sharing. Copies may still exist."),
        choice("Ask a trusted person to help remove it", "help", "You can get help without giving away your password.")
      ),
      safe: end("You decide to share a picture of your drawing instead."),
      removed: end("The post is down. You apologize and agree to ask before posting."),
      help: end("You find the delete button together and remove the post.")
    }),
    story("student-break", "A noisy group", "calm", {
      start: scene(
        "The group is playing music. It feels too loud. You want a change.",
        choice("Point to my break card", "pause", "A card can tell someone you want a break."),
        choice("Ask for quieter music", "music", "You can ask for a change and stay with the group.")
      ),
      pause: scene(
        "You are in a quiet area. Someone asks if you want to return.",
        choice("I need more time", "rest", "You can take more time."),
        choice("I want to try again", "join", "You can change your mind later.")
      ),
      music: scene(
        "The music is softer. How does it feel now?",
        choice("Still too loud. I want a break.", "rest", "You can try another support."),
        choice("This works for me.", "join", "You told the group what helped.")
      ),
      rest: end("You choose a quiet activity for now."),
      join: end("You join the group with the music turned down.")
    })
  ];
  const staff = [
    story("staff-work", "Coach without taking over", "cafe", {
      start: scene(
        "At a café placement, Jo pauses after putting out cups. Their learning plan includes a picture checklist.",
        choice("Finish all the tables for Jo", "repair", "The task is finished but Jo loses the chance to practice."),
        choice("Wait, then ask if Jo wants a cue", "cue", "A pause gives Jo time to process and choose support.")
      ),
      repair: scene(
        "Jo says, “I wanted to do that.”",
        choice("Apologize and offer the next table", "cue", "Acknowledge the impact and return control."),
        choice("Explain that speed matters more", "lost", "This prioritizes output over the learning goal.")
      ),
      cue: scene(
        "Jo chooses the picture checklist and reaches for a napkin.",
        choice("Step back and stay available", "done", "Let the chosen support work. Record the cue actually used."),
        choice("Direct every movement", "lost", "Extra prompts can hide what Jo can do independently.")
      ),
      done: end("Jo finishes with the checklist. Discuss which support to keep next shift."),
      lost: end("Jo stops practicing. Ask what would help before restarting and revisit the teaching plan.")
    }),
    story("staff-bus", "Support a route change", "town", {
      start: scene(
        "A stop closes during travel practice. Lee uses a device to ask where bus 8 is. A transit worker turns to you.",
        choice("Invite the worker to speak with Lee", "direct", "You keep Lee in the conversation."),
        choice("Answer for Lee and lead the way", "repair", "Lee loses the opportunity to verify the route.")
      ),
      repair: scene(
        "Lee selects “Wait” on the device.",
        choice("Stop safely and ask Lee how to proceed", "direct", "Honor the message and allow time to respond."),
        choice("Keep walking to avoid delay", "miss", "The schedule has displaced Lee's request.")
      ),
      direct: scene(
        "Lee points to bus 6. The travel plan calls for checking the number before boarding.",
        choice("Board without checking", "miss", "A choice still needs access to accurate information."),
        choice("Offer the route card and time to compare", "ready", "The card makes the mismatch visible without taking over.")
      ),
      ready: end("Lee asks the driver and finds bus 8. Document the route change and support used."),
      miss: end("The route remains unconfirmed. Pause in a safe place and use the agreed travel backup plan.")
    }),
    story("staff-photo", "Photo boundaries", "talk", {
      start: scene(
        "A coworker wants a group photo on a personal phone for a public post. One person turns away.",
        choice("Take it and check later", "repair", "A personal device now holds an image without confirmed permission."),
        choice("Pause the photo and check policy", "ask", "Participation in the event does not grant permission for publicity.")
      ),
      ask: scene(
        "A publicity form exists. The person signals no.",
        choice("Offer a photo-free way to participate", "safe", "Respect a current refusal and keep the activity accessible."),
        choice("Take the picture anyway", "repair", "The person's refusal was ignored.")
      ),
      repair: scene(
        "The image is already on the phone. What next?",
        choice(
          "Stop sharing and use the privacy incident process",
          "report",
          "Prompt reporting allows authorized staff to direct containment and handling."
        ),
        choice("Forward it to the team for advice", "spread", "Forwarding increases exposure.")
      ),
      safe: end("The person stays in the activity without being photographed."),
      report: end("Follow the privacy lead's instructions and record facts in the approved channel."),
      spread: end("More copies now exist. Stop distribution and promptly report the full scope through approved channels.")
    }),
    story("staff-break", "Respond to sensory overload", "calm", {
      start: scene(
        "Music starts. Sam covers their ears and shows a break card. There is no immediate danger.",
        choice("Require a spoken request", "repair", "Sam has already communicated. Another demand adds pressure."),
        choice("Acknowledge the card and offer a quiet space", "pause", "You respond to communication without making speech a condition.")
      ),
      repair: scene(
        "Sam backs away and shows the card again.",
        choice("Step back, acknowledge the card and pause", "pause", "Reduce demands and allow space. Keep communication available."),
        choice("Repeat the instruction louder", "pressure", "More sound may increase distress.")
      ),
      pause: scene(
        "In the quiet space, Sam selects “more time.”",
        choice("Offer time and agree on a check-in", "rest", "Follow the support plan and let Sam choose whether to return."),
        choice("Announce that the break is over", "pressure", "A fixed demand ignores the new message.")
      ),
      rest: end("Sam chooses a quiet activity. Record the request, support offered and observed outcome."),
      pressure: end("Sam moves farther away. Reduce stimulation and revisit the support plan with Sam.")
    })
  ];
  // The first step can go another way (practice-paths.js).
  const node = typeof module !== "undefined",
    paths = node ? require("./story-paths.js") : storyPaths,
    more = node ? require("./practice-paths.js") : practicePaths;
  return { student: paths.grow(student, more), staff: paths.grow(staff, more) };
})();
if (typeof module !== "undefined") module.exports = rolePractice;
