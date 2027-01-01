const $ = id => document.getElementById(id);
const canvas = $("note-canvas");
let item = null;

function paint() {
  if (!item) return;
  if (item.kind === "certificate") paintCertificate(canvas, item);
  else paintNote(canvas, item);
}

function openLink() {
  item = unpackLink(location.hash.slice(1));
  const isCertificate = item !== null && item.kind === "certificate";
  $("opened").hidden = true;
  $("closed").hidden = false;
  $("note-status").textContent = "";
  $("show").hidden = item === null;
  $("instead").hidden = item !== null;
  if (!item) {
    $("title").textContent = "This note fell off.";
    $("intro").textContent = "Part of the link is missing. I'm sure it was lovely.";
    return;
  }
  $("title").textContent = isCertificate ? "You've won something." : "Someone left you a note.";
  $("intro").textContent = isCertificate ? "Try to act surprised." : "They said there's no rush. They said it twice.";
  $("opened-title").textContent = isCertificate ? "Congratulations, I guess" : "Here it is";
  $("reply").textContent = isCertificate ? "Give one back" : "Write one back";
  $("reply").href = isCertificate ? "/certificates.html" : "/#notes";
}

$("show").addEventListener("click", () => {
  $("closed").hidden = true;
  $("opened").hidden = false;
  paint();
  $("opened-title").focus();
});
$("save").addEventListener("click", () => {
  paint();
  savePicture(canvas, item.kind === "certificate" ? "certificate.png" : "its-fine.png", $("note-status"));
});
window.addEventListener("hashchange", openLink);

openLink();
whenFontsLoad(paint);
