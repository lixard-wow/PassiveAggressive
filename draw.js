function wrapText(ctx, text, width) {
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

function fitText(ctx, text, paper, centered) {
  const [x, y, width, height] = paper.box;
  let size = paper.max;
  let rows;
  do {
    ctx.font = `${paper.weight} ${size}px ${paper.font}`;
    rows = wrapText(ctx, text, width);
    if (rows.length * size * 1.12 <= height) break;
    size -= 4;
  } while (size > 24);
  ctx.textAlign = centered ? "center" : "left";
  ctx.textBaseline = "top";
  const top = centered ? y + (height - rows.length * size * 1.12) / 2 : y;
  rows.forEach((row, index) => ctx.fillText(row, centered ? x + width / 2 : x, top + index * size * 1.12));
}

function sheet(ctx, x, y, width, height, color, radius) {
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

function label(ctx, text, x, y, font, align, width) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y, width);
}

function savePicture(canvas, name, status) {
  canvas.toBlob(blob => {
    if (!blob) {
      status.textContent = "That didn't save. Try again, if it's not too much trouble.";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    status.textContent = "Saved. I'm sure they'll love it.";
  }, "image/png");
}

function whenFontsLoad(redraw) {
  const fonts = ["400 60px 'Gochi Hand'", "400 60px Archivo", "900 60px Archivo"];
  Promise.all(fonts.map(font => document.fonts.load(font))).then(redraw, () => {});
}

const PAPERS = {
  sticky: { size: [1200, 1200], font: "'Gochi Hand'", weight: 400, max: 150, box: [210, 230, 780, 620] },
  sign: { size: [1500, 1100], font: "Archivo", weight: 800, max: 150, box: [190, 330, 1120, 460] },
  memo: { size: [1200, 1500], font: "Archivo", weight: 400, max: 74, box: [210, 610, 780, 560] }
};

function paintNote(canvas, { kind, text, from }) {
  const ctx = canvas.getContext("2d");
  const paper = PAPERS[kind];
  [canvas.width, canvas.height] = paper.size;
  const [width, height] = paper.size;
  ctx.fillStyle = "#c9d6cd";
  ctx.fillRect(0, 0, width, height);
  if (kind === "sticky") {
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-0.03);
    ctx.translate(-width / 2, -height / 2);
    sheet(ctx, 130, 130, 940, 940, "#ffe66d", 0);
    ctx.fillStyle = "#1d3f94";
    fitText(ctx, text, paper, false);
    label(ctx, `– ${from}`, 990, 930, "400 64px 'Gochi Hand'", "right", 780);
  } else if (kind === "sign") {
    sheet(ctx, 80, 80, 1340, 940, "#fdfdfa", 34);
    ctx.strokeStyle = "#b9c3bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(104, 104, 1292, 892, 20);
    ctx.stroke();
    ctx.fillStyle = "#c3272b";
    label(ctx, "A FRIENDLY REMINDER", 750, 180, "900 88px Archivo", "center", 1120);
    ctx.fillStyle = "#20282b";
    fitText(ctx, text, paper, true);
    label(ctx, `Thank you! ${from}`, 750, 860, "500 50px Archivo", "center", 1120);
  } else {
    sheet(ctx, 110, 90, 980, 1320, "#fdfdfa", 0);
    ctx.fillStyle = "#20282b";
    label(ctx, "Memo", 210, 180, "900 130px Archivo", "left", 780);
    label(ctx, "To: You know who you are", 210, 360, "500 44px Archivo", "left", 780);
    label(ctx, `From: ${from}`, 210, 420, "500 44px Archivo", "left", 780);
    label(ctx, "About: Nothing. It's fine.", 210, 480, "500 44px Archivo", "left", 780);
    ctx.fillRect(210, 560, 780, 4);
    fitText(ctx, text, paper, false);
    label(ctx, "No need to reply. I'll know.", 210, 1270, "500 40px Archivo", "left", 780);
  }
  canvas.setAttribute("aria-label", `Note: ${text} Signed, ${from}`);
}

function drawSeal(ctx, x, y) {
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

function paintCertificate(canvas, { award, name, from }) {
  const ctx = canvas.getContext("2d");
  [canvas.width, canvas.height] = [1600, 1130];
  ctx.fillStyle = "#c9d6cd";
  ctx.fillRect(0, 0, 1600, 1130);
  sheet(ctx, 60, 50, 1480, 1020, "#fdfdfa", 0);
  ctx.strokeStyle = "#1d3f94";
  ctx.lineWidth = 14;
  ctx.strokeRect(100, 90, 1400, 940);
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 110, 1360, 900);
  ctx.fillStyle = "#20282b";
  label(ctx, "This certificate is awarded to", 800, 175, "500 42px Archivo", "center", 1200);
  ctx.fillStyle = "#1d3f94";
  ctx.font = "400 130px 'Gochi Hand'";
  const nameSize = Math.min(130, Math.floor(130 * 1160 / ctx.measureText(name).width));
  label(ctx, name, 800, 385 - nameSize, `400 ${nameSize}px 'Gochi Hand'`, "center", 1160);
  ctx.fillRect(320, 398, 960, 3);
  ctx.fillStyle = "#20282b";
  label(ctx, "for", 800, 425, "500 42px Archivo", "center", 1200);
  fitText(ctx, award.title, { font: "Archivo", weight: 900, max: 92, box: [200, 490, 1200, 210] }, true);
  label(ctx, award.reason, 800, 725, "400 40px Archivo", "center", 1200);
  ctx.fillStyle = "#1d3f94";
  label(ctx, from, 460, 845, "400 62px 'Gochi Hand'", "center", 500);
  ctx.fillStyle = "#20282b";
  ctx.fillRect(210, 920, 500, 3);
  label(ctx, "Signed, with a smile", 460, 935, "500 30px Archivo", "center", 500);
  drawSeal(ctx, 1290, 880);
  canvas.setAttribute("aria-label", `Certificate awarded to ${name} for ${award.title}. ${award.reason} Signed, ${from}`);
}
