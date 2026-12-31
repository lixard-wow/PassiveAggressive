const $ = id => document.getElementById(id);
const canvas = $("cert-canvas");
const ctx = canvas.getContext("2d");
const PEN = "#1d3f94";
const INK = "#20282b";

function addGroup(name, awards) {
  const group = document.createElement("optgroup");
  group.label = name;
  for (const award of awards) group.append(new Option(award.title, award.id));
  $("cert-award").append(group);
}

function currentAward() {
  const id = $("cert-award").value;
  if (id === "own") {
    return { title: $("cert-own").value.trim() || $("cert-own").placeholder, reason: "For reasons everyone already knows." };
  }
  return [...AWARDS, ...VERDICTS].find(award => award.id === id);
}

function drawSeal(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = "#c3272b";
  ctx.beginPath();
  for (let point = 0; point < 48; point++) {
    const radius = point % 2 ? 108 : 122;
    const angle = point * Math.PI / 24;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#fdfdfa";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#fdfdfa";
  label(ctx, "Good", 0, -40, "900 38px Archivo", "center", 170);
  label(ctx, "enough", 0, 2, "900 38px Archivo", "center", 170);
  ctx.restore();
}

function drawCertificate() {
  const award = currentAward();
  const name = $("cert-name").value.trim() || $("cert-name").placeholder;
  const from = $("cert-from").value.trim() || "Everyone else";
  ctx.fillStyle = "#c9d6cd";
  ctx.fillRect(0, 0, 1600, 1130);
  sheet(ctx, 60, 50, 1480, 1020, "#fdfdfa", 0);
  ctx.strokeStyle = PEN;
  ctx.lineWidth = 14;
  ctx.strokeRect(100, 90, 1400, 940);
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 110, 1360, 900);
  ctx.fillStyle = INK;
  label(ctx, "This certificate is awarded to", 800, 175, "500 42px Archivo", "center", 1200);
  ctx.fillStyle = PEN;
  ctx.font = "400 130px 'Gochi Hand'";
  const nameSize = Math.min(130, Math.floor(130 * 1160 / ctx.measureText(name).width));
  label(ctx, name, 800, 385 - nameSize, `400 ${nameSize}px 'Gochi Hand'`, "center", 1160);
  ctx.fillRect(320, 398, 960, 3);
  ctx.fillStyle = INK;
  label(ctx, "for", 800, 425, "500 42px Archivo", "center", 1200);
  fitText(ctx, award.title, { font: "Archivo", weight: 900, max: 92, box: [200, 490, 1200, 210] }, true);
  label(ctx, award.reason, 800, 725, "400 40px Archivo", "center", 1200);
  ctx.fillStyle = PEN;
  label(ctx, from, 460, 845, "400 62px 'Gochi Hand'", "center", 500);
  ctx.fillStyle = INK;
  ctx.fillRect(210, 920, 500, 3);
  label(ctx, "Signed, with a smile", 460, 935, "500 30px Archivo", "center", 500);
  drawSeal(1290, 880);
  canvas.setAttribute("aria-label", `Certificate awarded to ${name} for ${award.title}. ${award.reason} Signed, ${from}`);
}

function refresh() {
  $("own-award").hidden = $("cert-award").value !== "own";
  $("cert-status").textContent = "";
  drawCertificate();
}

addGroup("Achievements", AWARDS);
addGroup("Quiz results", VERDICTS);
$("cert-award").append(new Option("Something else they did", "own"));

const wanted = new URLSearchParams(location.search).get("award");
if ([...AWARDS, ...VERDICTS].some(award => award.id === wanted)) $("cert-award").value = wanted;

$("cert-form").addEventListener("input", refresh);
$("cert-form").addEventListener("submit", event => {
  event.preventDefault();
  drawCertificate();
  savePicture(canvas, "certificate.png", $("cert-status"));
});

refresh();
whenFontsLoad(drawCertificate);
