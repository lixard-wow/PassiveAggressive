const $ = id => document.getElementById(id);
const canvas = $("cert-canvas");

function addGroup(name, awards) {
  const group = document.createElement("optgroup");
  group.label = name;
  for (const award of awards) group.append(new Option(award.title, award.id));
  $("cert-award").append(group);
}

function currentAward() {
  const id = $("cert-award").value;
  return id === "own" ? ownAward($("cert-own").value.trim() || $("cert-own").placeholder) : findAward(id);
}

function currentCertificate() {
  return {
    kind: "certificate",
    award: currentAward(),
    name: $("cert-name").value.trim() || $("cert-name").placeholder,
    from: $("cert-from").value.trim() || "Everyone else"
  };
}

function drawCertificate() {
  paintCertificate(canvas, currentCertificate());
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
if (findAward(wanted)) $("cert-award").value = wanted;

$("cert-form").addEventListener("input", refresh);
$("cert-link").addEventListener("click", () => copyLink(currentCertificate(), $("cert-status")));
$("cert-form").addEventListener("submit", event => {
  event.preventDefault();
  drawCertificate();
  savePicture(canvas, "certificate.png", $("cert-status"));
});

refresh();
whenFontsLoad(drawCertificate);
