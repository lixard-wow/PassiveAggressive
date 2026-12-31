const SITUATIONS = [
  { id: "late", label: "You're late", words: ["late", "waiting", "on time", "where are you", "hurry", "slow", "tardy"], lines: [
    ["So glad you could make it!", "No rush, we started with the easy stuff."],
    ["Don't worry, we only repeated the first part twice.", "I love how relaxed you are about time."],
    ["We'd started to talk about you in the past tense.", "I aged, but in a good way."] ] },
  { id: "email", label: "Read my email", words: ["email", "e-mail", "reply", "respond", "inbox", "message", "text me back", "ignoring", "answer me"], lines: [
    ["Just floating this back to the top of your inbox!", "Checking in, in case my last note got lost."],
    ["As mentioned below. And below that. And below that.", "Resending, since the internet must be broken on your end."],
    ["Per my last email, which I now know was a diary entry.", "I've attached my first email to this one so they can keep each other company."] ] },
  { id: "dishes", label: "Do your dishes", words: ["dish", "dishes", "sink", "kitchen", "mug", "plate", "wash", "dishwasher"], lines: [
    ["Looks like someone left their mug to soak. Since Tuesday!", "The sponge is on the left, if anyone was curious."],
    ["I washed your bowl. We're close now.", "The dishwasher is the large box directly under your plate."],
    ["Your pan has been in the sink so long it gets mail here.", "I named the thing growing in your mug. Come say goodbye to Dennis."] ] },
  { id: "loud", label: "Be quiet", words: ["loud", "quiet", "noise", "shut up", "music", "volume", "talking", "yelling", "stop talking"], lines: [
    ["I can hear how much fun you're having!", "What a clear, carrying voice you have."],
    ["I feel like I know your sister now, from all the calls.", "Great song. All eleven times."],
    ["I've learned your whole playlist against my will.", "The neighbors asked me to say hello. The ones across the river."] ] },
  { id: "wrong", label: "You're wrong", words: ["wrong", "incorrect", "mistake", "error", "stupid", "dumb", "idiot", "not true", "bad idea", "terrible idea"], lines: [
    ["That's certainly one way to look at it.", "Interesting! Where did you read that?"],
    ["I love how confident you are about it.", "Let's put that one in the ideas drawer."],
    ["You've given me a lot to correct.", "I'd explain, but you seem so happy."] ] },
  { id: "told", label: "I told you so", words: ["told you", "warned", "knew it", "i said", "should have listened", "listen"], lines: [
    ["What a surprise this must be for you!", "Funny how that turned out."],
    ["If only someone had said something. In March. In writing.", "I'm just happy we all got there in the end."],
    ["I had this moment framed ahead of time.", "I won't say it. I've had it printed on a mug instead."] ] },
  { id: "myself", label: "I'll do it myself", words: ["myself", "do it", "help", "lazy", "your job", "do your job", "work", "nobody helps", "chores", "clean"], lines: [
    ["No, no, you sit. I've got it.", "Don't get up!"],
    ["I went ahead and did your half too. It was nice and quick.", "Happy to help you help me do your part."],
    ["I've put your name on it, since you were there in spirit.", "Please stay seated. It would only confuse everyone now."] ] },
  { id: "no", label: "No", words: ["no", "nope", "never", "don't want", "not going", "can't come", "leave me alone", "go away", "not interested"], lines: [
    ["Let me check and get back to you!", "That sounds like so much fun for you."],
    ["I'd love to, but I've already said I'd rather not.", "I'll pencil it in. Very lightly."],
    ["I'm busy that day. Which day was it?", "I'd come, but then I'd be there."] ] },
  { id: "food", label: "That was my lunch", words: ["lunch", "food", "ate", "eat", "fridge", "sandwich", "snack", "leftovers", "hungry", "yogurt", "stole"], lines: [
    ["I hope whoever had my lunch enjoyed it!", "Someone must have the same name as me. And the same handwriting."],
    ["The sandwich was mine, but the memory is yours.", "Next time I'll pack enough for the thief."],
    ["To whoever ate my yogurt: that date was not a suggestion.", "Enjoy it. I'd already licked the lid."] ] },
  { id: "meeting", label: "Pointless meeting", words: ["meeting", "call", "zoom", "teams", "agenda", "waste of time", "boring", "pointless"], lines: [
    ["What a thorough conversation that was.", "Great to see everyone's ceilings again."],
    ["I got so much done during that.", "Shall we schedule a follow-up to find out what this was?"],
    ["That could have been an email, and I'd have ignored that too.", "Thank you for the hour. I wasn't using it."] ] },
  { id: "park", label: "Learn to park", words: ["park", "parking", "car", "drive", "driving", "driveway", "traffic", "blocked"], lines: [
    ["You found a spot! And part of another one.", "The lines are more of a guideline, I suppose."],
    ["I had no idea your car was expecting.", "Thanks for leaving me room to get in through the trunk."],
    ["I took a photo of your parking. It's on our fridge.", "Beautiful parking. Did you hear it happen?"] ] },
  { id: "money", label: "You owe me money", words: ["money", "owe", "pay", "paid", "rent", "bill", "borrow", "cash", "dollars", "venmo", "loan"], lines: [
    ["No rush at all on that twenty!", "Remember that nice dinner I bought us?"],
    ["Cute shoes. New?", "I'm thinking of my twenty as a pen pal."],
    ["It would have been its birthday today. The twenty.", "I've told my grandkids about that loan. They're not born yet."] ] },
  { id: "thanks", label: "You're welcome", words: ["thank", "thanks", "grateful", "appreciate", "welcome", "ungrateful", "rude", "manners"], lines: [
    ["Oh, it was nothing. Truly, you said so yourself.", "You're welcome! In case that comes up."],
    ["I heard your thank you. It must have been very quiet.", "Don't mention it. You're doing great so far."],
    ["I'll add it to the list of things you didn't notice.", "Your thank-you card must be stuck behind the others."] ] },
  { id: "mad", label: "I'm mad at you", words: ["mad", "angry", "hate", "annoyed", "annoying", "upset", "furious", "sick of", "pissed", "tired of"], lines: [
    ["I'm fine!", "No, nothing's wrong. Why, does something seem wrong?"],
    ["I'm not upset. I'm just going to close this cabinet normally.", "Do whatever you want."],
    ["I said it's fine, with a period.", "I've already forgiven you, on nine separate occasions, out loud, to other people."] ] }
];

const UNMATCHED = [
  ["Thanks so much for sharing that.", "Noted!", "What a thing to say out loud."],
  ["I'm sure you meant that nicely.", "I'll give that all the thought it deserves.", "Okay! Well! Good for you."],
  ["I read that twice, to be fair to you.", "Bless your heart, and whoever has to work with it.", "I'll be keeping that one for the group chat."]
];

const DAILY = [
  "I refilled the printer. Again. It's a gift I have.",
  "Whoever took the good scissors: I hope they're making you happy.",
  "The thermostat is not a toy. It's a battleground.",
  "I love that we all pretend not to see the trash.",
  "Thank you for leaving one sheet on the roll. So thoughtful.",
  "Coffee's empty. I assume it did that by itself.",
  "Don't get up. I'll hold this door until spring.",
  "Some of us read the instructions. Hi.",
  "The plant died. It was a group project.",
  "Great job, everyone who did it.",
  "I'm not keeping score. It's 14 to 2.",
  "Happy to be copied on this for no reason.",
  "To the person who hits Reply All: we feel like family now.",
  "I put the chair back. You're welcome, the chair.",
  "Please enjoy the crumbs I found on my keyboard. They're yours.",
  "Just a reminder that reminders exist.",
  "I didn't say anything. I want that noted.",
  "Your alarm is lovely. All five of them.",
  "The lid goes with the container. They were in love.",
  "I'm sure you were about to do it.",
  "I saw you wave at me. After I'd let you merge. Hours after.",
  "It's not the end of the world. It's just the end of the milk.",
  "No, you pick the restaurant. Not that one.",
  "I've moved your cup to where cups go.",
  "Someone has to be the bigger person. I've been measured.",
  "Thanks for the feedback. I've put it with the rest.",
  "We should do this again sometime, she wrote, with no date.",
  "If you're reading this, you walked right past the trash.",
  "Lights left on again. The empty room says thanks.",
  "I'd hate to be a bother, so here is a sign.",
  "New day, same spoon in the sink."
];
