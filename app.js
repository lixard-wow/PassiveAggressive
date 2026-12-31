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
const ctx = canvas.getContext("2d");
const PAPERS = {
  sticky: { size: [1200, 1200], font: "'Gochi Hand'", weight: 400, max: 150, box: [210, 230, 780, 620] },
  sign: { size: [1500, 1100], font: "Archivo", weight: 800, max: 150, box: [190, 330, 1120, 460] },
  memo: { size: [1200, 1500], font: "Archivo", weight: 400, max: 74, box: [210, 610, 780, 560] }
};

function wrap(text, width) {
  const rows = [];
  for (const part of text.split("\n")) {
    let row = "";
    for (const word of part.split(/\s+/)) {
      let piece = word;
      if (row && ctx.measureText(`${row} ${piece}`).width <= width) {
        row += ` ${piece}`;
        continue;
      }
      if (row) rows.push(row);
      while (ctx.measureText(piece).width > width && piece.length > 1) {
        let cut = piece.length - 1;
        while (cut > 1 && ctx.measureText(piece.slice(0, cut)).width > width) cut--;
        rows.push(piece.slice(0, cut));
        piece = piece.slice(cut);
      }
      row = piece;
    }
    rows.push(row);
  }
  return rows;
}

function fitText(text, paper, centered) {
  const [x, y, width, height] = paper.box;
  let size = paper.max;
  let rows;
  do {
    ctx.font = `${paper.weight} ${size}px ${paper.font}`;
    rows = wrap(text, width);
    if (rows.length * size * 1.12 <= height) break;
    size -= 4;
  } while (size > 24);
  ctx.textAlign = centered ? "center" : "left";
  ctx.textBaseline = "top";
  const top = centered ? y + (height - rows.length * size * 1.12) / 2 : y;
  rows.forEach((row, index) => ctx.fillText(row, centered ? x + width / 2 : x, top + index * size * 1.12));
}

function sheet(x, y, width, height, color, radius) {
  ctx.save();
  ctx.shadowColor = "rgba(32,56,44,.35)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
  ctx.restore();
}

function label(text, x, y, font, align, width) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y, width);
}

function drawNote() {
  const kind = checked("paper");
  const paper = PAPERS[kind];
  const text = $("note-text").value.trim() || "No, nothing. Never mind.";
  const from = $("note-from").value.trim() || "You know who";
  [canvas.width, canvas.height] = paper.size;
  const [width, height] = paper.size;
  ctx.fillStyle = "#c9d6cd";
  ctx.fillRect(0, 0, width, height);
  if (kind === "sticky") {
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-0.03);
    ctx.translate(-width / 2, -height / 2);
    sheet(130, 130, 940, 940, "#ffe66d", 0);
    ctx.fillStyle = "#1d3f94";
    fitText(text, paper, false);
    label(`– ${from}`, 990, 930, "400 64px 'Gochi Hand'", "right", 780);
  } else if (kind === "sign") {
    sheet(80, 80, 1340, 940, "#fdfdfa", 34);
    ctx.strokeStyle = "#b9c3bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(104, 104, 1292, 892, 20);
    ctx.stroke();
    ctx.fillStyle = "#c3272b";
    label("A FRIENDLY REMINDER", 750, 180, "900 88px Archivo", "center", 1120);
    ctx.fillStyle = "#20282b";
    fitText(text, paper, true);
    label(`Thank you! ${from}`, 750, 860, "500 50px Archivo", "center", 1120);
  } else {
    sheet(110, 90, 980, 1320, "#fdfdfa", 0);
    ctx.fillStyle = "#20282b";
    label("Memo", 210, 180, "900 130px Archivo", "left", 780);
    label("To: You know who you are", 210, 360, "500 44px Archivo", "left", 780);
    label(`From: ${from}`, 210, 420, "500 44px Archivo", "left", 780);
    label("About: Nothing. It's fine.", 210, 480, "500 44px Archivo", "left", 780);
    ctx.fillRect(210, 560, 780, 4);
    fitText(text, paper, false);
    label("No need to reply. I'll know.", 210, 1270, "500 40px Archivo", "left", 780);
  }
  canvas.setAttribute("aria-label", `Preview of your note: ${text} Signed, ${from}`);
}

$("note-form").addEventListener("input", drawNote);
$("note-form").addEventListener("submit", event => {
  event.preventDefault();
  drawNote();
  canvas.toBlob(blob => {
    if (!blob) {
      $("note-status").textContent = "That didn't save. Try again, if it's not too much trouble.";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "its-fine.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    $("note-status").textContent = "Saved. I'm sure they'll love it.";
  }, "image/png");
});

drawNote();
Promise.all([document.fonts.load("400 60px 'Gochi Hand'"), document.fonts.load("400 60px Archivo"), document.fonts.load("900 60px Archivo")]).then(drawNote, () => {});
