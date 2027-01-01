const NOTE_KINDS = ["sticky", "sign", "memo"];

function packLink(item) {
  const parts = item.kind === "certificate"
    ? [item.kind, item.name, item.from, item.award.id, item.award.id === "own" ? item.award.title : ""]
    : [item.kind, item.text, item.from];
  const bytes = new TextEncoder().encode(JSON.stringify(parts));
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${location.origin}/note.html#${code}`;
}

function unpackLink(code) {
  try {
    const raw = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(raw, letter => letter.charCodeAt(0));
    const parts = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!Array.isArray(parts) || !parts.every(part => typeof part === "string")) return null;
    const [kind, main, from, awardId, title] = parts;
    if (!main || !from) return null;
    if (NOTE_KINDS.includes(kind)) return { kind, text: main.slice(0, 180), from: from.slice(0, 40) };
    if (kind !== "certificate") return null;
    const award = awardId === "own" && title ? ownAward(title.slice(0, 70)) : findAward(awardId);
    return award ? { kind, award, name: main.slice(0, 40), from: from.slice(0, 40) } : null;
  } catch {
    return null;
  }
}

async function copyLink(item, status) {
  const link = packLink(item);
  try {
    await navigator.clipboard.writeText(link);
    status.textContent = "Link copied. Send it whenever. Now is fine.";
  } catch {
    status.textContent = `Couldn't copy it, so here it is: ${link}`;
  }
}
