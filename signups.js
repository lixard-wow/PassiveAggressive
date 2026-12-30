(function () {
  const WORKER_URL = 'https://pa-proxy.pnutjr-lw.workers.dev';
  const CLASS_COLORS = {
    'Death Knight': '#C41E3A', 'Demon Hunter': '#C957F0', Druid: '#FF7C0A', Evoker: '#33937F',
    Hunter: '#AAD372', Mage: '#3FC7EB', Monk: '#00FF98', Paladin: '#F48CBA', Priest: '#FFFFFF',
    Rogue: '#FFF468', Shaman: '#2E8AE6', Warlock: '#8788EE', Warrior: '#C69B6D',
  };
  const ROLES = [['tanks', 'Tanks'], ['healers', 'Healers'], ['dps', 'DPS']];
  const list = document.getElementById('raidList');
  let raids = [];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function roleColumn(raid, key, label) {
    const column = element('div');
    const heading = element('h4', '', label);
    const needed = raid.needed[key];
    heading.append(element('span', '', needed ? `${raid[key].length} / ${needed}` : String(raid[key].length)));
    const people = element('ul');
    for (const person of raid[key]) {
      const item = element('li', '', person.name ? `${person.name}${person.spec ? ` (${person.spec})` : ''}` : person.spec || 'Signed up');
      const className = Object.keys(CLASS_COLORS).find(name => person.spec.endsWith(name));
      if (className) item.style.color = CLASS_COLORS[className];
      people.append(item);
    }
    if (!raid[key].length) people.append(element('li', 'none', 'No one yet'));
    column.append(heading, people);
    return column;
  }

  function raidCard(raid) {
    const card = element('article', 'signup-card');
    card.style.setProperty('--raid-color', raid.color);
    const head = element('div', 'signup-head');
    if (raid.image) {
      const image = element('img');
      image.alt = '';
      image.addEventListener('error', () => image.remove());
      image.src = raid.image;
      head.append(image);
    }
    const heading = element('div');
    heading.append(element('h3', '', raid.title), element('p', 'signup-when', new Date(raid.startTime).toLocaleString([], {
      weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
    })));
    head.append(heading);
    card.append(head);
    if (raid.details) card.append(element('p', 'signup-details', raid.details));

    const roles = element('div', 'signup-roles');
    for (const [key, label] of ROLES) roles.append(roleColumn(raid, key, label));
    card.append(roles);

    const foot = element('div', 'signup-foot');
    const signup = element('a', 'btn btn-primary', 'Sign up in Discord');
    signup.href = raid.url;
    signup.target = '_blank';
    signup.rel = 'noopener';
    foot.append(signup);
    const extra = [['bench', 'bench'], ['tentative', 'tentative'], ['absent', 'absent']]
      .filter(([key]) => raid[key]).map(([key, label]) => `${raid[key]} ${label}`).join(', ');
    if (extra) foot.append(element('span', 'signup-extra', extra));
    card.append(foot);
    return card;
  }

  function render() {
    const open = raids.filter(raid => new Date(raid.startTime) > new Date());
    list.replaceChildren(...(open.length ? open.map(raidCard) : [element('p', 'signup-empty', 'No raids are open for signup right now.')]));
  }

  async function loadRaids() {
    try {
      const response = await fetch(`${WORKER_URL}/raids`);
      if (!response.ok) throw new Error();
      const next = (await response.json()).raids;
      if (JSON.stringify(next) === JSON.stringify(raids) && list.querySelector('.signup-card')) return;
      raids = next;
      render();
    } catch {
      if (!raids.length) list.replaceChildren(element('p', 'signup-empty', 'The raid list could not load. Try again in a minute.'));
    }
  }

  loadRaids();
  setInterval(() => { if (!document.hidden) loadRaids(); }, 30000);
})();
