const $ = id => document.getElementById(id);
const checked = name => document.querySelector(`input[name="${name}"]:checked`).value;

let picked = SITUATIONS[0];
let lastLine = $("result-text").textContent;

function escapeWord(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findSituation(text) {
  const clean = text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  let best = null;
  let bestScore = 0;
  for (const situation of SITUATIONS) {
    let score = 0;
    for (const word of situation.words) {
      if (new RegExp(`\\b${escapeWord(word)}\\b`).test(clean)) score += word.length;
    }
    if (score > bestScore) {
      best = situation;
      bestScore = score;
    }
  }
  return best;
}

function showLine() {
  const pool = (picked ? picked.lines : UNMATCHED)[Number(checked("level"))];
  const choices = pool.filter(line => line !== lastLine);
  lastLine = choices[Math.floor(Math.random() * choices.length)];
  $("result-text").textContent = lastLine;
}

function markChip() {
  for (const chip of $("chips").children) {
    chip.setAttribute("aria-pressed", String(picked !== null && chip.dataset.id === picked.id));
  }
}

for (const situation of SITUATIONS) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.textContent = situation.label;
  chip.dataset.id = situation.id;
  chip.addEventListener("click", () => {
    $("meaning").value = "";
    picked = situation;
    markChip();
    showLine();
  });
  $("chips").append(chip);
}
markChip();

$("translate-form").addEventListener("submit", event => {
  event.preventDefault();
  const text = $("meaning").value.trim();
  if (text) picked = findSituation(text);
  markChip();
  showLine();
});
document.querySelectorAll('input[name="level"]').forEach(radio => radio.addEventListener("change", showLine));
$("again").addEventListener("click", showLine);
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lastLine);
    $("copy").textContent = "Copied. Good luck.";
  } catch {
    $("copy").textContent = "Couldn't copy. Not my fault.";
  }
  setTimeout(() => { $("copy").textContent = "Copy"; }, 2000);
});

function putOnNote(line) {
  $("note-text").value = line;
  drawNote();
  $("notes").scrollIntoView();
}
$("use").addEventListener("click", () => putOnNote(lastLine));

const now = new Date();
const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
$("daily-text").textContent = DAILY[day % DAILY.length];
$("daily-use").addEventListener("click", () => putOnNote($("daily-text").textContent));

const canvas = $("note-canvas");

function currentNote() {
  return {
    kind: checked("paper"),
    text: $("note-text").value.trim() || "No, nothing. Never mind.",
    from: $("note-from").value.trim() || "You know who"
  };
}

function drawNote() {
  $("note-status").textContent = "";
  paintNote(canvas, currentNote());
}

$("note-form").addEventListener("input", drawNote);
$("note-link").addEventListener("click", () => copyLink(currentNote(), $("note-status")));
$("note-form").addEventListener("submit", event => {
  event.preventDefault();
  drawNote();
  savePicture(canvas, "its-fine.png", $("note-status"));
});

drawNote();
whenFontsLoad(drawNote);
