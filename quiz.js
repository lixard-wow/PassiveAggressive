const QUESTIONS = [
  { text: "Someone left a dish in the sink.", answers: [
    ["I wash it.", 0, "Sure you do."],
    ["I ask them to wash it.", 1, "Out loud? To their face? Wow."],
    ["I wash it loudly.", 2, "Yes. We heard."],
    ["I put it on their pillow.", 3, "Well, now they know where it is."] ] },
  { text: "A friend shows up 20 minutes late.", answers: [
    ["\"No problem at all!\"", 0, "And you meant it. How unusual."],
    ["\"You're late.\"", 1, "Accurate. A little plain."],
    ["\"I ordered for you. It was hot.\"", 2, "The past tense is doing lovely work there."],
    ["\"Oh! Was that today?\"", 3, "You'd been there since noon."] ] },
  { text: "How do you sign off an annoyed email?", answers: [
    ["I wait and write a nicer one.", 0, "That must be so peaceful for you."],
    ["\"Can we talk about this?\"", 1, "Nobody has ever enjoyed reading that."],
    ["\"Thanks in advance.\"", 2, "The advance is a nice touch."],
    ["\"Thanks.\" And I copy their boss.", 3, "One period. So much weather."] ] },
  { text: "You text someone \"K.\" What does it mean?", answers: [
    ["Okay.", 0, "It has never once meant that."],
    ["I was busy.", 1, "Too busy for the O. We understand."],
    ["They know what they did.", 2, "They don't, which is the fun part."],
    ["It's the last thing they'll hear from me until spring.", 3, "Spring is optimistic."] ] },
  { text: "Nobody can pick a restaurant.", answers: [
    ["I suggest one.", 0, "Look at you, solving things."],
    ["I stay home.", 1, "They did wonder. Briefly."],
    ["\"Anything's fine!\" It is not.", 2, "We could tell from the exclamation point."],
    ["\"Wherever you want. Not there.\"", 3, "Eleven more guesses and they'll have it."] ] },
  { text: "Someone asks if you're mad.", answers: [
    ["\"Yes, and here's why.\"", 0, "Did you read that in a book?"],
    ["\"A little.\"", 1, "How little? No, don't tell us."],
    ["\"Nope.\" Then I close a cabinet.", 2, "The cabinet had a lot to say."],
    ["\"Why? Should I be?\"", 3, "They're still thinking about it."] ] },
  { text: "Last one. How did you find these questions?", answers: [
    ["Fun!", 0, "Thank you. We're not used to it."],
    ["A bit long.", 1, "There were seven."],
    ["Interesting.", 2, "We know what that word means."],
    ["No, they were fine.", 3, "Oh, you're good."] ] }
];

const $ = id => document.getElementById(id);
let current = 0;
let score = 0;

function shuffle(list) {
  const mixed = [...list];
  for (let index = mixed.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [mixed[index], mixed[other]] = [mixed[other], mixed[index]];
  }
  return mixed;
}

function choose(button, points, aside) {
  score += points;
  for (const other of $("answers").children) {
    other.disabled = true;
    other.setAttribute("aria-pressed", String(other === button));
  }
  $("aside").textContent = aside;
  $("next").textContent = current === QUESTIONS.length - 1 ? "Go on, tell me" : "Next, I suppose";
  $("next").hidden = false;
  $("next").focus();
}

function showQuestion(moveFocus) {
  const question = QUESTIONS[current];
  $("count").textContent = `Question ${current + 1} of ${QUESTIONS.length}`;
  $("question").textContent = question.text;
  $("aside").textContent = "";
  $("next").hidden = true;
  $("answers").replaceChildren(...shuffle(question.answers).map(([text, points, aside]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", () => choose(button, points, aside));
    return button;
  }));
  if (moveFocus) $("question").focus();
}

function showVerdict() {
  const verdict = VERDICTS.find(entry => score <= entry.upTo);
  $("verdict-title").textContent = verdict.title;
  $("verdict-text").textContent = verdict.text;
  $("verdict-cert").href = `/certificates.html?award=${verdict.id}`;
  $("card").hidden = true;
  $("verdict").hidden = false;
  $("verdict-title").focus();
}

$("next").addEventListener("click", () => {
  current++;
  if (current < QUESTIONS.length) showQuestion(true);
  else showVerdict();
});
$("retake").addEventListener("click", () => {
  current = 0;
  score = 0;
  $("verdict").hidden = true;
  $("card").hidden = false;
  showQuestion(true);
});

showQuestion(false);
