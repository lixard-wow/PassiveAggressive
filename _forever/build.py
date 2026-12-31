import html
import json
import random
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = Path(__file__).resolve().parent / "data"
IMG = ROOT / "img" / "forever"
SITE = "https://passiveaggressive.us"
GTAG = "G-L6P9NYS2P5"


def esc(s):
    return html.escape(str(s or ""), quote=True)


def rich(s):
    s = str(s or "")
    m = re.match(r"^(.{2,60}?) (?:-|—|–) (.+)$", s, re.S)
    if m:
        return f"<strong>{esc(m.group(1))}</strong> &mdash; {esc(m.group(2))}"
    return esc(s)


def nice_date(iso):
    d = date.fromisoformat(iso)
    return d.strftime("%B ") + str(d.day) + d.strftime(", %Y")


def short_levels(s):
    m = re.match(r"\s*(\d+)\s*-\s*(\d+)", str(s or ""))
    return f"{m.group(1)}–{m.group(2)}" if m else levels_text(s)


def short_place(s):
    return re.sub(r"\s*\(.*?\)", "", str(s or "")).strip()


def levels_text(s):
    return esc(str(s or "").replace("-", "–"))


FAMILIES = [
    ("dragon", ["onyxia", "dragon", "whelp"]),
    ("fire", ["fire", "molten", "blackrock", "lava", "ragefire", "blackmaw", "flame"]),
    ("snow", ["snow", "frost", "ice", "thane", "winter", "frozen"]),
    ("water", ["drowned", "sunken", "naga", "blackfathom", "sea", "flood", "tide"]),
    ("arcane", ["arcane", "dalaran", "magic", "shaper", "mage", "kirin"]),
    ("undead", ["undead", "scourge", "scholomance", "stratholme", "plague", "lordaeron", "barrow", "downs", "crypt", "necro", "shadowfang", "scarlet"]),
    ("desert", ["desert", "sand", "farrak", "tanaris", "uldaman", "excavation", "titan", "earthen"]),
    ("prison", ["prison", "stockade", "alcaz", "stronghold", "fortress", "krol", "deadmines", "gnomeregan"]),
    ("nature", ["jungle", "wailing", "maraudon", "kraul", "dire maul", "forest", "hyjal", "druid", "grove"]),
]

PALETTES = {
    "dragon": ("#2a0d08", "#0c0404", "#e0602a", "#3a130c"),
    "fire": ("#2e1206", "#0e0503", "#f08a2c", "#401a08"),
    "snow": ("#1a2a3a", "#070c14", "#bcd8f0", "#24384c"),
    "water": ("#082a30", "#03100f", "#4fc3c7", "#0d3a40"),
    "arcane": ("#24123e", "#0a0516", "#c084fc", "#30195a"),
    "undead": ("#141c18", "#050807", "#8fd18a", "#1f2a24"),
    "desert": ("#3a2610", "#120a04", "#e8c070", "#4a3216"),
    "prison": ("#22201e", "#08080a", "#c8a96e", "#33302c"),
    "nature": ("#10260f", "#040b04", "#9ccc65", "#183a16"),
    "dusk": ("#1c1830", "#07060e", "#c8a96e", "#28223f"),
}


def family_of(inst):
    text = " ".join([inst.get("id", ""), inst.get("name", ""), inst.get("theme", "") or "", inst.get("zone", "") or ""]).lower()
    for fam, words in FAMILIES:
        if any(w in text for w in words):
            return fam
    return "dusk"


def ridge(rng, w, base, amp, step):
    pts = [(0, base)]
    y = base
    x = 0
    while x < w:
        x += step
        y = max(base - amp, min(base + amp * 0.4, y + rng.uniform(-amp * 0.45, amp * 0.45)))
        pts.append((min(x, w), y))
    return "M0,260 " + " ".join(f"L{x:.0f},{y:.0f}" for x, y in pts) + f" L{w},260 Z"


def motif(fam, rng, accent):
    out = []
    if fam == "snow":
        for _ in range(46):
            out.append(f'<circle cx="{rng.uniform(0,640):.0f}" cy="{rng.uniform(0,200):.0f}" r="{rng.uniform(0.6,2.0):.1f}" fill="#fff" opacity="{rng.uniform(0.2,0.6):.2f}"/>')
    elif fam in ("fire", "dragon"):
        for _ in range(34):
            out.append(f'<circle cx="{rng.uniform(0,640):.0f}" cy="{rng.uniform(60,250):.0f}" r="{rng.uniform(0.8,2.4):.1f}" fill="{accent}" opacity="{rng.uniform(0.3,0.8):.2f}"/>')
    elif fam == "water":
        for i in range(7):
            y = 150 + i * 14
            out.append(f'<path d="M0,{y} Q80,{y-6} 160,{y} T320,{y} T480,{y} T640,{y}" fill="none" stroke="{accent}" stroke-opacity="{0.08 + i*0.02:.2f}" stroke-width="1.5"/>')
    elif fam == "arcane":
        cx, cy = rng.uniform(380, 560), rng.uniform(60, 110)
        for r in (28, 46, 70):
            out.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{r}" fill="none" stroke="{accent}" stroke-opacity="0.22" stroke-width="1.2" stroke-dasharray="4 6"/>')
        for _ in range(20):
            out.append(f'<circle cx="{rng.uniform(0,640):.0f}" cy="{rng.uniform(0,180):.0f}" r="1.2" fill="{accent}" opacity="0.5"/>')
    elif fam == "undead":
        out.append(f'<circle cx="{rng.uniform(420,560):.0f}" cy="58" r="26" fill="{accent}" opacity="0.18"/>')
        for _ in range(9):
            x = rng.uniform(20, 620)
            h = rng.uniform(14, 26)
            out.append(f'<path d="M{x:.0f},{232-h:.0f} v{h:.0f} M{x-5:.0f},{238-h:.0f} h10" stroke="#000" stroke-opacity="0.55" stroke-width="2.5"/>')
    elif fam == "desert":
        out.append(f'<circle cx="{rng.uniform(80,560):.0f}" cy="70" r="34" fill="{accent}" opacity="0.22"/>')
        x = rng.uniform(380, 520)
        out.append(f'<path d="M{x:.0f},200 L{x+50:.0f},120 L{x+100:.0f},200 Z" fill="#000" opacity="0.35"/>')
    elif fam == "prison":
        for i in range(10):
            x = 40 + i * 62
            out.append(f'<rect x="{x}" y="0" width="5" height="260" fill="#000" opacity="0.28"/>')
    elif fam == "nature":
        for _ in range(16):
            x = rng.uniform(0, 640)
            h = rng.uniform(40, 90)
            out.append(f'<path d="M{x:.0f},{250-h:.0f} l-14,{h*0.6:.0f} h28 Z M{x:.0f},{250-h*0.6:.0f} l-18,{h*0.6:.0f} h36 Z" fill="#000" opacity="0.4"/>')
    else:
        for _ in range(30):
            out.append(f'<circle cx="{rng.uniform(0,640):.0f}" cy="{rng.uniform(0,150):.0f}" r="1" fill="#fff" opacity="{rng.uniform(0.2,0.6):.2f}"/>')
    return "".join(out)


def card_svg(inst):
    fam = family_of(inst)
    top, bottom, accent, mid = PALETTES[fam]
    rng = random.Random(inst["id"])
    gx = rng.uniform(25, 75)
    layers = [
        ridge(rng, 640, 170, 40, 40),
        ridge(rng, 640, 200, 30, 32),
        ridge(rng, 640, 232, 18, 24),
    ]
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260" width="640" height="260" preserveAspectRatio="xMidYMid slice">'
        f'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'
        f'<radialGradient id="g" cx="{gx:.0f}%" cy="30%" r="55%"><stop offset="0" stop-color="{accent}" stop-opacity="0.35"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient></defs>'
        '<rect width="640" height="260" fill="url(#s)"/><rect width="640" height="260" fill="url(#g)"/>'
        + motif(fam, rng, accent)
        + f'<path d="{layers[0]}" fill="{mid}" opacity="0.85"/>'
        + f'<path d="{layers[1]}" fill="{bottom}" opacity="0.75"/>'
        + f'<path d="{layers[2]}" fill="#000" opacity="0.6"/>'
        + "</svg>"
    )


def route_svg(inst):
    fam = family_of(inst)
    accent = PALETTES[fam][2]
    nodes = [("Entrance", False)] + [(b["name"], bool(b.get("optional"))) for b in inst.get("bosses", [])]
    per_row = 3
    cw, rh, pad = 190, 112, 70
    rows = (len(nodes) + per_row - 1) // per_row
    w = pad * 2 + cw * (per_row - 1)
    h = 70 + rh * rows
    pos = []
    for i in range(len(nodes)):
        r, c = divmod(i, per_row)
        if r % 2:
            c = per_row - 1 - c
        pos.append((pad + c * cw, 50 + r * rh))
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Route order for {esc(inst["name"])}" class="fv-route-svg">']
    parts.append(f'<rect width="{w}" height="{h}" rx="10" fill="#12121a"/>')
    d = "M" + " L".join(f"{x},{y}" for x, y in pos)
    parts.append(f'<path d="{d}" fill="none" stroke="{accent}" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>')
    num = 0
    for i, ((label, opt), (x, y)) in enumerate(zip(nodes, pos)):
        if i == 0:
            parts.append(f'<rect x="{x-16}" y="{y-16}" width="32" height="32" rx="6" fill="#1e1e28" stroke="{accent}" stroke-width="2"/>')
            parts.append(f'<path d="M{x-6},{y+7} v-10 a6,6 0 0 1 12,0 v10" fill="none" stroke="{accent}" stroke-width="2"/>')
        else:
            num += 1
            dash = ' stroke-dasharray="4 3"' if opt else ""
            fill = "#1e1e28" if opt else accent
            tc = accent if opt else "#0a0a0f"
            parts.append(f'<circle cx="{x}" cy="{y}" r="17" fill="{fill}" stroke="{accent}" stroke-width="2"{dash}/>')
            parts.append(f'<text x="{x}" y="{y+5}" text-anchor="middle" font-family="Cinzel,serif" font-size="15" font-weight="700" fill="{tc}">{num}</text>')
        short = label if len(label) <= 22 else label[:20] + "…"
        parts.append(f'<text x="{x}" y="{y+38}" text-anchor="middle" font-family="Open Sans,sans-serif" font-size="14" fill="#ddd">{esc(short)}</text>')
        if opt:
            parts.append(f'<text x="{x}" y="{y+54}" text-anchor="middle" font-family="Open Sans,sans-serif" font-size="11" fill="#888">optional</text>')
    parts.append(f'<text x="{w-14}" y="{h-10}" text-anchor="end" font-family="Open Sans,sans-serif" font-size="11" fill="#666">Boss order, not to scale</text>')
    parts.append("</svg>")
    return "".join(parts)


def banner_svg():
    rng = random.Random("forever-banner")
    layers = [ridge(rng, 1600, 200, 60, 50), ridge(rng, 1600, 240, 40, 40), ridge(rng, 1600, 275, 20, 30)]
    stars = "".join(f'<circle cx="{rng.uniform(0,1600):.0f}" cy="{rng.uniform(0,170):.0f}" r="{rng.uniform(0.5,1.6):.1f}" fill="#fff" opacity="{rng.uniform(0.2,0.7):.2f}"/>' for _ in range(120))
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 300" width="1600" height="300" preserveAspectRatio="xMidYMid slice">'
        '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1433"/><stop offset="1" stop-color="#07060e"/></linearGradient>'
        '<radialGradient id="m" cx="74%" cy="50%" r="30%"><stop offset="0" stop-color="#c8a96e" stop-opacity="0.45"/><stop offset="1" stop-color="#c8a96e" stop-opacity="0"/></radialGradient></defs>'
        '<rect width="1600" height="300" fill="url(#s)"/><rect width="1600" height="300" fill="url(#m)"/>'
        f'{stars}<circle cx="1180" cy="150" r="30" fill="#e8d5a3" opacity="0.8"/>'
        f'<path d="{layers[0]}" fill="#28223f"/><path d="{layers[1]}" fill="#141024"/><path d="{layers[2]}" fill="#050409"/>'
        "</svg>"
    )


def head(title, desc, path):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <meta name="description" content="{esc(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{SITE}/{path}" />
  <meta property="og:title" content="{esc(title)}" />
  <meta property="og:description" content="{esc(desc)}" />
  <meta property="og:image" content="{SITE}/logo.png" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="{esc(title)}" />
  <meta name="twitter:description" content="{esc(desc)}" />
  <meta name="twitter:image" content="{SITE}/logo.png" />
  <title>{esc(title)}</title>
  <link rel="icon" type="image/png" sizes="32x32" href="favicon.png" />
  <link rel="shortcut icon" href="favicon.png" />
  <style>html,body{{background:#0a0a0f;color:#ccc}}</style>
  <link rel="stylesheet" href="styles.css" />
  <link rel="stylesheet" href="forever.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Open+Sans:wght@300;400;600&display=swap" rel="stylesheet" />

  <script async src="https://www.googletagmanager.com/gtag/js?id={GTAG}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
    gtag('config', '{GTAG}');
  </script>
</head>
<body>

  <script src="nav.js"></script>
"""


FOOT = """
  <footer>
    <div class="brand-bar"></div>
    <div class="container footer-inner">
      <div class="footer-logo">
        <img src="logo-small.webp" alt="PassiveAggressive" class="footer-logo-img" width="128" height="128" loading="lazy" />
        <span style="white-space:nowrap"><span style="color:var(--purple)">Passive</span><span style="color:#F4B800">Aggressive</span></span>
      </div>
      <p class="footer-sub">World of Warcraft Guides &bull; Est. 2026</p>
      <p class="footer-copy">&copy; 2026 PassiveAggressive. Not affiliated with Blizzard Entertainment.</p>
    </div>
  </footer>

  <script src="script.js"></script>
</body>
</html>
"""


def ul(items, cls=""):
    items = [i for i in (items or []) if i]
    if not items:
        return ""
    c = f' class="{cls}"' if cls else ""
    return f"<ul{c}>" + "".join(f"<li>{rich(i)}</li>" for i in items) + "</ul>"


def page_name(inst):
    return f"forever-{inst['id']}.html"


def boss_word(n, kind):
    return f"{n} Boss" + ("" if n == 1 else "es")


def card(inst, label):
    n = len(inst.get("bosses", []))
    tags = []
    if inst.get("new_in_forever"):
        tags.append('<span class="tag tag-live">New in Forever</span>')
    else:
        tags.append('<span class="tag tag-return">Classic</span>')
    if inst.get("kind") == "raid":
        tags.append(f'<span class="tag tag-prog">{esc(inst.get("group_size"))}-player</span>')
    else:
        tags.append(f'<span class="tag tag-farm">Lv {short_levels(inst.get("levels"))}</span>')
    zone = esc(inst.get("zone"))
    return f"""
        <a class="guide-card" href="{page_name(inst)}">
          <div class="guide-card-art fv-art" style="background-image:url('img/forever/{inst['id']}.svg')">
            <div class="guide-card-art-text">{esc(inst['name'])}<br>{esc(" · ".join(re.split(r"\s+-\s+", inst.get('theme') or '')[:2]))}<br>{esc(short_place(inst.get('zone')))}</div>
            <div class="guide-card-art-label">{esc(label)}</div>
          </div>
          <div class="guide-card-info">
            <h3>{esc(inst['name'])}</h3>
            <p>{boss_word(n, inst.get('kind'))} &bull; {esc(inst.get('summary'))}</p>
            <div class="guide-card-tags">{''.join(tags)}</div>
          </div>
        </a>"""


def instance_page(inst, researched):
    kind = inst.get("kind", "dungeon")
    is_raid = kind == "raid"
    name = inst["name"]
    n = len(inst.get("bosses", []))
    badge = "WoW Forever &bull; " + (f"{esc(inst.get('group_size'))}-Player Raid" if is_raid else f"Levels {short_levels(inst.get('levels'))}")
    badge += " &bull; " + ("New" if inst.get("new_in_forever") else "Classic")
    desc = f"WoW Forever {'raid' if is_raid else 'dungeon'} guide for {name}: route, tank quick reference, trash and boss-by-boss Tank, Healer and DPS notes."
    out = [head(f"{name} – WoW Forever {'Raid' if is_raid else 'Dungeon'} Guide – PassiveAggressive", desc, page_name(inst))]
    back = "forever.html#raids" if is_raid else "forever.html"
    out.append(f"""
  <section class="guide-detail-section">
    <div class="container">

      <a class="back-btn" href="{back}">&#8592; Back to Forever</a>

      <div class="guide-detail-header">
        <span class="season-badge fv-badge">{badge}</span>
        <h1>{esc(name)}</h1>
        <p>{boss_word(n, kind)} &bull; {esc(inst.get('zone'))} &bull; {esc(inst.get('summary'))}</p>
      </div>
""")
    facts = [
        ("Levels", levels_text(inst.get("levels")) if not is_raid else "60"),
        ("Group", f"{esc(inst.get('group_size'))} players"),
        ("Zone", esc(inst.get("zone"))),
        ("Length", esc(inst.get("length"))),
    ]
    if inst.get("keys_attunement"):
        facts.append(("Keys / attunement", esc(inst.get("keys_attunement"))))
    if inst.get("entrance"):
        facts.append(("Getting there", esc(inst.get("entrance"))))
    if inst.get("faction_notes"):
        facts.append(("Faction", esc(inst.get("faction_notes"))))
    out.append('      <dl class="fv-facts">' + "".join(f'<div class="fv-fact-wide"><dt>{k}</dt><dd>{v}</dd></div>' if len(v) > 48 else f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts if v) + "</dl>\n")
    seen, srcs = set(), []
    for u in inst.get("sources", []):
        dom = re.sub(r"^https?://(www\.)?", "", u).split("/")[0]
        if dom not in seen:
            seen.add(dom)
            srcs.append(u)
    srcs = srcs[:6]
    links = " &bull; ".join(f'<a href="{esc(u)}" target="_blank" rel="noopener">{esc(re.sub(r"^https?://(www\.)?", "", u).split("/")[0])}</a>' for u in srcs)
    conf = inst.get("confidence", "")
    caution = ""
    if conf and not conf.lower().startswith("high"):
        caution = f"<p class=\"fv-caution\">Confidence: {esc(conf)}</p>"
    out.append(f"""      <div class="guide-meta">
        <p>Guide content updated <time datetime="{researched}">{nice_date(researched)}</time>. Forever is new and still changing, so check abilities in game.</p>
        {caution}
        {'<p>More resources: ' + links + '</p>' if links else ''}
      </div>
""")
    out.append(f"""      <div class="fv-quick">
        <div class="fv-quick-title">&#128737; Tank Quick Reference</div>
        {ul(inst.get('tank_quick'))}
      </div>
""")
    route = inst.get("route") or []
    if route:
        out.append(f"""      <div class="fv-route">
        <h3>&#129517; {'Boss Order' if is_raid else 'Route'}</h3>
        <div class="fv-route-grid">
          <ol>{''.join(f'<li>{esc(s)}</li>' for s in route)}</ol>
          <img src="img/forever/route-{inst['id']}.svg" alt="Boss order diagram for {esc(name)}" loading="lazy" />
        </div>
      </div>
""")
    t = inst.get("trash") or {}
    cards = [("priority", "&#127919; Priority Targets", t.get("priority")), ("kick", "&#9889; Must Kick", t.get("kick")), ("cc", "&#128274; Dispels", t.get("dispel")), ("util", "&#9888; Danger Pulls", t.get("danger"))]
    cards = [c for c in cards if c[2]]
    if cards:
        out.append('      <div class="trash-section">\n        <h3>&#9876; Trash Notes</h3>\n        <div class="trash-grid">')
        for cls, title, items in cards:
            out.append(f'          <div class="trash-card"><div class="trash-card-title {cls}">{title}</div>{ul(items)}</div>')
        out.append("        </div>\n      </div>\n")
    bh = "bh-fv-" + family_of(inst)
    for i, b in enumerate(inst.get("bosses", []), 1):
        num = f"Boss {i} of {n}"
        if i == n:
            num += " &mdash; Final"
        if b.get("optional"):
            num += " &bull; Optional"
        if b.get("where"):
            num += " &bull; " + esc(b["where"])
        roles = ""
        for r, icon, label in (("tank", "&#128737;", "Tank"), ("healer", "&#10010;", "Healer"), ("dps", "&#9876;", "DPS")):
            if b.get(r):
                roles += f'<div class="role-card {r}"><div class="role-card-title">{icon} {label}</div>{ul(b[r])}</div>'
        body = f'<div class="boss-body"><div class="role-grid">{roles}</div></div>' if roles else ""
        out.append(f"""      <div class="boss-section">
        <div class="boss-header {bh}">
          <div class="boss-number">{num}</div>
          <h2>{esc(b['name'])}</h2>
          <p class="boss-tagline">{esc(b.get('summary'))}</p>
        </div>
        {body}
      </div>
""")
    extra = [("Everyone", inst.get("group_quick")), ("Quests to grab first", inst.get("quests")), ("Notable loot", inst.get("notable_loot"))]
    extra = [e for e in extra if e[1]]
    if extra:
        out.append('      <div class="fv-extra">' + "".join(f'<div class="fv-extra-card"><h3>{esc(h)}</h3>{ul(items)}</div>' for h, items in extra) + "</div>\n")
    out.append("    </div>\n  </section>\n")
    out.append(FOOT)
    return "".join(out)


def level_key(inst):
    m = re.match(r"\s*(\d+)", str(inst.get("levels") or ""))
    return int(m.group(1)) if m else (inst.get("min_level") or 99)


def sheet_rows(dungeons):
    rows = []
    for d in dungeons:
        tq = (d.get("tank_quick") or [])[:3]
        bosses = ", ".join(b["name"] for b in d.get("bosses", []) if not b.get("optional"))
        rows.append(f"""            <tr>
              <td><a href="{page_name(d)}">{esc(d['name'])}</a><span class="fv-sheet-sub">{esc(d.get('zone'))}</span></td>
              <td class="fv-nowrap">{short_levels(d.get('levels'))}</td>
              <td>{esc(bosses)}</td>
              <td>{ul(tq)}</td>
            </tr>""")
    return "\n".join(rows)


def basics_html(b):
    if not b:
        return "<p>Coming soon.</p>"
    out = []
    classes = b.get("tank_classes") or []
    if classes:
        out.append('<div class="guide-section-label">Tank Classes</div><div class="fv-class-grid">')
        for c in classes:
            if not c.get("can_tank", True):
                continue
            blocks = [("Core tools", c.get("core_tools")), ("Cooldowns", c.get("cooldowns")), ("Leveling", c.get("leveling_notes")), ("Forever changes", c.get("forever_changes"))]
            out.append(f'<div class="fv-extra-card"><h3>{esc(c.get("class"))}</h3>' + "".join(f'<h4>{h}</h4>{ul(i)}' for h, i in blocks if i) + "</div>")
        out.append("</div>")
    for key, label in (("threat", "Threat"), ("tank_tips", "Pulling &amp; Tanking"), ("systems", "Dungeon Systems"), ("consumables", "Tank Consumables")):
        if b.get(key):
            out.append(f'<div class="guide-section-label">{label}</div><div class="fv-extra-card fv-wide">{ul(b[key])}</div>')
    marks = b.get("marking") or []
    if marks:
        out.append('<div class="guide-section-label">Raid Marks</div><div class="fv-marks">' + "".join(f'<div><strong>{esc(m.get("mark"))}</strong><span>{esc(m.get("meaning"))}</span></div>' for m in marks) + "</div>")
    gt = b.get("group_tips") or {}
    if gt:
        out.append('<div class="guide-section-label">Healers &amp; DPS</div><div class="role-grid">')
        if gt.get("healer"):
            out.append(f'<div class="role-card healer"><div class="role-card-title">&#10010; Healer</div>{ul(gt["healer"])}</div>')
        if gt.get("dps"):
            out.append(f'<div class="role-card dps"><div class="role-card-title">&#9876; DPS</div>{ul(gt["dps"])}</div>')
        out.append("</div>")
    return "\n".join(out)


def hub(dungeons, raids, schedule, basics, researched):
    out = [head("WoW Forever – Dungeons & Raids – PassiveAggressive", "WoW Forever dungeon and raid guides: routes, tank quick reference, trash and boss notes for every dungeon from Ragefire Chasm to Shaper's Terrace, plus the Forever raids.", "forever.html")]
    groups = [("Levels 10–29", lambda d: level_key(d) < 30), ("Levels 30–49", lambda d: 30 <= level_key(d) < 50), ("Levels 50–60", lambda d: level_key(d) >= 50)]
    dpanel = []
    for label, test in groups:
        items = [d for d in dungeons if test(d)]
        if items:
            dpanel.append(f'<div class="guide-section-label">{label}</div><div class="guide-grid">' + "".join(card(d, "Lv " + short_levels(d.get("levels"))) for d in items) + "</div>")
    rpanel = []
    if schedule:
        rpanel.append('<div class="guide-section-label">Raid Schedule</div><div class="fv-sched">' + "".join(
            f'<div><strong>{esc(s.get("raid"))}</strong><span>{esc(s.get("size"))}</span><span>{esc(nice_date(s["opens"]) if re.fullmatch(r"\d{4}-\d\d-\d\d", str(s.get("opens"))) else s.get("opens"))}</span><em>{esc(s.get("notes"))}</em></div>' for s in schedule) + "</div>")
    if raids:
        rpanel.append('<div class="guide-section-label">Raids</div><div class="guide-grid">' + "".join(card(r, f"{r.get('group_size')}-man") for r in raids) + "</div>")
    if not rpanel:
        rpanel.append("<p>Raid guides are coming.</p>")
    out.append(f"""
  <header class="fv-hero">
    <img src="img/forever/banner.svg" alt="" class="fv-hero-bg" />
    <div class="container fv-hero-inner">
      <span class="season-badge fv-badge">WoW Forever</span>
      <h1>Forever Dungeons &amp; Raids</h1>
      <p>Routes, a tank quick reference and boss-by-boss notes for every Forever dungeon and raid. Tanks start with the blue box on each page. Everyone else has role cards under each boss.</p>
    </div>
  </header>

  <section class="guide-hub-section fv-hub">
    <div class="container">
      <div class="guide-tab-bar">
        <span class="guide-tab-btn active" data-tab="dungeons">Dungeons</span>
        <span class="guide-tab-sep">|</span>
        <span class="guide-tab-btn" data-tab="raids">Raids</span>
        <span class="guide-tab-sep">|</span>
        <span class="guide-tab-btn" data-tab="sheet">Tank Sheet</span>
        <span class="guide-tab-sep">|</span>
        <span class="guide-tab-btn" data-tab="basics">Basics</span>
      </div>

      <div class="guide-tab-panel" id="guide-panel-dungeons">
        {''.join(dpanel)}
      </div>

      <div class="guide-tab-panel" id="guide-panel-raids" style="display:none">
        {''.join(rpanel)}
      </div>

      <div class="guide-tab-panel" id="guide-panel-sheet" style="display:none">
        <p class="fv-sheet-intro">One line per dungeon: the three things to remember as tank. Print it or keep it on a second screen.</p>
        <div class="fv-sheet-wrap">
          <table class="fv-sheet">
            <thead><tr><th>Dungeon</th><th>Levels</th><th>Bosses</th><th>Tank notes</th></tr></thead>
            <tbody>
{sheet_rows(dungeons)}
            </tbody>
          </table>
        </div>
      </div>

      <div class="guide-tab-panel" id="guide-panel-basics" style="display:none">
        {basics_html(basics)}
      </div>

      <p class="fv-updated">Updated <time datetime="{researched}">{nice_date(researched)}</time>. Forever is still being patched, so level ranges and abilities may change.</p>
    </div>
  </section>

  <script>
    var FV_TABS = ['dungeons', 'raids', 'sheet', 'basics'];
    function showTab(tab) {{
      document.querySelectorAll('.guide-tab-btn').forEach(function (b) {{ b.classList.toggle('active', b.dataset.tab === tab); }});
      document.querySelectorAll('.guide-tab-panel').forEach(function (p) {{ p.style.display = p.id === 'guide-panel-' + tab ? '' : 'none'; }});
    }}
    document.querySelectorAll('.guide-tab-btn').forEach(function (btn) {{
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.addEventListener('click', function () {{ location.hash = btn.dataset.tab; showTab(btn.dataset.tab); }});
      btn.addEventListener('keydown', function (e) {{ if (e.key === 'Enter' || e.key === ' ') {{ e.preventDefault(); btn.click(); }} }});
    }});
    function restoreTab() {{
      var t = location.hash.replace('#', '');
      showTab(FV_TABS.indexOf(t) >= 0 ? t : 'dungeons');
    }}
    window.addEventListener('hashchange', restoreTab);
    restoreTab();
  </script>
""")
    out.append(FOOT)
    return "".join(out)


def load(name):
    p = DATA / name
    if not p.exists():
        return None
    return json.loads(p.read_text(encoding="utf-8"))


def main():
    researched = "2026-11-29"
    dungeons, raids, schedule = [], [], []
    for f in ("new_dungeons.json", "classic_low.json", "classic_high.json", "raids.json"):
        d = load(f)
        if not d:
            continue
        researched = max(researched, d.get("researched") or researched)
        for inst in d.get("instances", []):
            (raids if inst.get("kind") == "raid" else dungeons).append(inst)
        schedule += d.get("schedule", []) or []
    basics = load("basics.json")
    ids = [i["id"] for i in dungeons + raids]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        sys.exit(f"duplicate ids: {sorted(dup)}")
    dungeons.sort(key=lambda d: (level_key(d), d["name"]))
    IMG.mkdir(parents=True, exist_ok=True)
    (IMG / "banner.svg").write_text(banner_svg(), encoding="utf-8")
    for inst in dungeons + raids:
        (IMG / f"{inst['id']}.svg").write_text(card_svg(inst), encoding="utf-8")
        (IMG / f"route-{inst['id']}.svg").write_text(route_svg(inst), encoding="utf-8")
        (ROOT / page_name(inst)).write_text(instance_page(inst, researched), encoding="utf-8")
    (ROOT / "forever.html").write_text(hub(dungeons, raids, schedule, basics, researched), encoding="utf-8")
    print(f"{len(dungeons)} dungeons, {len(raids)} raids, schedule {len(schedule)}, basics {'yes' if basics else 'no'}")


if __name__ == "__main__":
    main()
