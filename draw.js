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
