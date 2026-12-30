(function () {
  const WORKER_URL = 'https://pa-proxy.pnutjr-lw.workers.dev';
  const CLASS_COLORS = {
    'Death Knight': '#C41E3A', 'Demon Hunter': '#C957F0', Druid: '#FF7C0A', Evoker: '#33937F',
    Hunter: '#AAD372', Mage: '#3FC7EB', Monk: '#00FF98', Paladin: '#F48CBA', Priest: '#FFFFFF',
    Rogue: '#FFF468', Shaman: '#2E8AE6', Warlock: '#8788EE', Warrior: '#C69B6D',
  };
  const ROLES = [['tanks', 'Tanks'], ['healers', 'Healers'], ['dps', 'DPS']];
  const ERRORS = {
    link_expired: 'This link has expired. Use /raid in Discord to get a new one.',
    invalid_raid: 'Check the form. The raid needs a name and a start time in the future.',
  };
  const byId = id => document.getElementById(id);
  const list = byId('raidList');
  const form = byId('raidForm');
  let raids = [];
  let editingId = null;
  let managing = false;
  let busy = false;
  let token = '';

  const link = location.hash.match(/^#manage=([\w.-]+)$/);
  try {
    if (link) sessionStorage.setItem('raidManage', link[1]);
    token = sessionStorage.getItem('raidManage') || '';
  } catch { token = link ? link[1] : ''; }
  if (link) history.replaceState(null, '', location.pathname);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showStatus(text, isError = false) {
    const status = byId('manageStatus');
    status.textContent = text;
    status.classList.toggle('is-error', isError);
    status.hidden = !text;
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
    if (managing) {
      const edit = element('button', 'btn btn-secondary', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', () => startEdit(raid));
      const cancel = element('button', 'btn btn-secondary', 'Cancel raid');
      cancel.type = 'button';
      cancel.addEventListener('click', () => {
        if (confirm(`Cancel "${raid.title}"? This removes the signup and its list, and pings everyone who signed up.`)) {
          submit({ action: 'cancel', eventId: raid.id });
        }
      });
      foot.append(edit, cancel);
    }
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

  async function manage(body) {
    const response = await fetch(`${WORKER_URL}/raids/manage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, ...body }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(ERRORS[data.error] || 'Something went wrong. Try again in a minute.');
    return data;
  }

  function localInput(date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function resetForm() {
    editingId = null;
    form.reset();
    byId('formTitle').textContent = 'New raid signup';
    byId('raidSubmit').textContent = 'Post signup';
    byId('raidReset').hidden = true;
    byId('pingRow').hidden = false;
  }

  function startEdit(raid) {
    editingId = raid.id;
    byId('raidTitle').value = raid.title;
    byId('raidStart').value = localInput(new Date(raid.startTime));
    byId('raidImage').value = raid.image;
    byId('raidDetails').value = raid.details;
    byId('raidTanks').value = raid.needed.tanks;
    byId('raidHealers').value = raid.needed.healers;
    byId('raidDps').value = raid.needed.dps;
    byId('raidColor').value = raid.color;
    byId('raidNames').checked = raid.showNames;
    byId('formTitle').textContent = 'Edit raid signup';
    byId('raidSubmit').textContent = 'Save changes';
    byId('raidReset').hidden = false;
    byId('pingRow').hidden = true;
    showStatus('');
    byId('raidTitle').focus();
  }

  async function submit(body) {
    if (busy) return;
    busy = true;
    byId('raidSubmit').disabled = true;
    showStatus('Sending to Discord...');
    try {
      const { id } = await manage(body);
      const deadline = Date.now() + 45000;
      let result = { state: 'waiting' };
      while (result.state === 'waiting' && Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        result = await manage({ action: 'status', id });
      }
      if (result.state !== 'done') {
        showStatus('The bot has not answered yet. If it comes back within 30 minutes it will finish this, so do not send it again.', true);
      } else if (!result.ok) {
        showStatus(`Discord did not accept this: ${result.message}`, true);
      } else {
        resetForm();
        showStatus(result.message);
      }
      await loadRaids();
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      busy = false;
      byId('raidSubmit').disabled = false;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const raid = {
      title: byId('raidTitle').value,
      details: byId('raidDetails').value,
      image: byId('raidImage').value,
      startTime: new Date(byId('raidStart').value).toISOString(),
      color: byId('raidColor').value,
      tanks: Number(byId('raidTanks').value),
      healers: Number(byId('raidHealers').value),
      dps: Number(byId('raidDps').value),
      showNames: byId('raidNames').checked,
      ping: byId('raidPing').checked,
    };
    submit(editingId ? { action: 'edit', eventId: editingId, raid } : { action: 'create', raid });
  });
  byId('raidReset').addEventListener('click', resetForm);

  async function openManager() {
    if (!token) return;
    try {
      await manage({ action: 'session' });
      managing = true;
      byId('managePanel').hidden = false;
      byId('raidZone').textContent = `(${Intl.DateTimeFormat().resolvedOptions().timeZone})`;
      if (raids.length) render();
    } catch (error) {
      try { sessionStorage.removeItem('raidManage'); } catch {}
      if (link) showStatus(error.message, true);
    }
  }

  loadRaids();
  openManager();
  setInterval(() => { if (!document.hidden && !busy) loadRaids(); }, 30000);
})();
