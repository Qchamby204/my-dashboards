import {parseActivity, STORAGE_KEY} from './atlas-activity-core.mjs?v=fcd93aec54ec';

const byId = id => document.getElementById(id);
const cards = [...document.querySelectorAll('a.hub-card')];
const tools = new Map();
const cardIds = new Map();
for (const card of cards) {
  const id = card.dataset.hubId || new URL(card.href).pathname.split('/').pop().replace(/\.html$/, '');
  tools.set(id, {
    id, href: card.href, name: card.querySelector('h3').textContent.trim(),
    about: card.querySelector('p').textContent.trim(), icon: card.querySelector('.hub-icon').textContent.trim()
  });
  const url = new URL(card.href);
  cardIds.set(url.origin + url.pathname, id);
  card.dataset.atlasAppLink = id;
}

const workspaces = {
  planning: ['life-map', 'life-ledger', 'life-map-yearbook-studio', 'atlas-yearbook', 'roles-neural-map', 'the-hourglass', 'reminders'],
  practice: ['operations-cadence', 'practice-goal-chart', 'atlas-saved-tools', 'prospecting-command-center', 'portfolio-studio', 'the-herald', 'advisor-guild', 'portfolio-outcomes-lab', 'market-replay', 'the-aqueduct', 'clearbill'],
  family: ['auggie-together', 'aqueduct-household', 'the-chef', 'baby-brain', 'yourwealth', 'northplan'],
  training: ['workout-forge', 'communication-trainer', 'the-library', 'quinton-os'],
  board: ['united-way', 'biz-for-climate', 'mr-everywhere']
};
const focus = byId('desk-focus-choice');
if (Object.hasOwn(workspaces, history.state?.atlasFocus)) focus.value = history.state.atlasFocus;
const directory = byId('hub-directory');
const timeline = tools.get('life-ledger').href + '#timeline';
const localDay = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
const displayTime = min => (Math.floor(min / 60) % 12 || 12) + ':' + String(min % 60).padStart(2, '0') + (min < 720 ? ' AM' : ' PM');
const array = value => Array.isArray(value) ? value : [];
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const node = (tag, cls, text) => {
  const element = document.createElement(tag);
  if (cls) element.className = cls;
  if (text) element.textContent = text;
  return element;
};
function recentTools(now) {
  const aliases = {library: 'the-library', prospecting: 'prospecting-command-center'};
  const events = parseActivity(read(STORAGE_KEY)).events.filter(e => e.type === 'open' || e.type === 'launch');
  // Browser Back also remembers launches into tools that have no Atlas telemetry.
  const visits = [...events, ...array(history.state?.atlasVisits)]
    .filter(e => e && Number.isFinite(Date.parse(e.at)) && Date.parse(e.at) <= +now)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return [...new Set(visits.map(e => tools.get(aliases[e.app] || e.app)).filter(Boolean))];
}
function rememberLaunch(event) {
  const link = event.target.closest?.('a[href]');
  if (!link || event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
  const url = new URL(link.href);
  const app = cardIds.get(url.origin + url.pathname);
  if (!app) return;
  link.dataset.atlasAppLink = app;
  const visits = array(history.state?.atlasVisits).filter(v => v?.app !== app);
  try { history.replaceState({...history.state, atlasVisits: [{app, at:new Date().toISOString()}, ...visits].slice(0, 12)}, ''); } catch {}
}
function agenda(now) {
  const today = localDay(now), minute = now.getHours() * 60 + now.getMinutes();
  const rows = [];
  const drafts = read('lifeledger:drafts:v1');
  const items = array(drafts?.dayTimelines?.[today]?.items);
  const saved = items.length && !drafts?.resetPending ? array(read('lifeledger:v2')).find(d => d?.date === today)?.units : {};
  const block = items.filter(i => i && typeof i.name === 'string' && i.name.trim() && Number.isInteger(i.minute) && i.minute >= 0 && i.minute < 1440 && !(saved?.[i.key] > 0))
    .filter(i => i.minute + Math.min(i.duration ?? 30, 1440 - i.minute) > minute).sort((a,b) => a.minute - b.minute)[0];
  if (block) rows.push({id:'life-ledger', href:timeline, title:block.name, meta:(block.minute <= minute ? 'Now' : 'Up next') + ' · ' + displayTime(block.minute) + ' · Timeline Builder'});
  const prefs = read('atlas.reminders.v1');
  const reminder = !prefs?.paused && array(prefs?.reminders).filter(r => r?.enabled && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(r.time) &&
    (r.date ? r.date === today : array(r.days).includes(now.getDay())))
    .map(r => ({r, minute:Number(r.time.slice(0,2))*60+Number(r.time.slice(3))})).filter(r => r.minute >= minute).sort((a,b) => a.minute-b.minute)[0];
  if (reminder) rows.push({id:'reminders', title:String(reminder.r.title || 'Reminder'), meta:displayTime(reminder.minute) + ' · Reminders'});
  const horizon = new Date(now); horizon.setDate(horizon.getDate() + 7);
  const lastDay = localDay(horizon);
  const valid = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  const projects = array(read('lifemap_v1')?.projects).filter(p => p && !p.archived && p.status !== 'Done' && typeof p.task === 'string' && p.task.trim())
    .map(p => ({p, date:[valid(p.due) && p.due, valid(p.plan) && p.plan >= today && p.plan].filter(Boolean).sort()[0]}))
    .filter(item => item.date && item.date <= lastDay).sort((a,b) => a.date.localeCompare(b.date));
  for (const {p,date} of projects.slice(0, 3 - rows.length)) {
    const when = date === today ? 'Today' : new Date(date+'T12:00:00').toLocaleDateString(undefined,{month:'short', day:'numeric'});
    rows.push({id:'life-map', title:p.task, meta:(date < today ? 'Overdue · ' : '') + when + ' · Life Map'});
  }
  return rows;
}

// Reuse links across refreshes so keyboard focus survives the minute tick.
function paintLinks(host, items, type) {
  const old = [...host.children];
  items.forEach((item, i) => {
    const tool = tools.get(item.id);
    if (!tool) return;
    let link = old[i];
    if (!link) {
      link = node('a', 'desk-row');
      const icon = node('span','desk-icon'), words = node('span','desk-words'), arrow = node('span','desk-arrow','↗');
      icon.setAttribute('aria-hidden','true'); arrow.setAttribute('aria-hidden','true');
      words.append(node('strong'), node('small'));
      link.append(icon, words, arrow); host.append(link);
    }
    link.href = item.href || tool.href;
    link.dataset.atlasAppLink = tool.id;
    link.children[0].textContent = tool.icon;
    link.children[1].firstChild.textContent = item.title || tool.name;
    link.children[1].lastChild.textContent = item.meta || tool.about;
    link.classList.toggle('desk-tool', type === 'tool');
  });
  old.slice(items.length).forEach(n => n.remove());
}
function paintRecents(recent) {
  const host = byId('hub-recents'), selected = recent.slice(0,3);
  const signature = JSON.stringify(selected.map(tool => tool.id));
  if (host.dataset.recent === signature) return;
  host.dataset.recent = signature; host.hidden = !selected.length;
  if (!selected.length) { host.replaceChildren(); return; }
  const row = node('div','hub-recent-row');
  for (const tool of selected) {
    const link = node('a','hub-recent',tool.name);
    link.href = tool.href; link.dataset.atlasAppLink = tool.id; row.append(link);
  }
  host.replaceChildren(node('h2','','Recently opened'), row);
}
function refresh() {
  const now = new Date(), hour = now.getHours();
  byId('hub-greeting').textContent = (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening') + ', Quinton.';
  byId('hub-date').textContent = now.toLocaleDateString(undefined, {weekday:'long',month:'long',day:'numeric'});
  document.querySelector('.hub-roster').textContent = cards.length + ' apps and tools · ' + directory.querySelectorAll('section[data-area]').length + ' areas';
  const recent = recentTools(now);
  const pinned = array(read('atlas:hub-pins')).filter(id => typeof id === 'string').map(id => tools.get(id.replace(/\.html$/, ''))).filter(Boolean);
  const primary = recent[0] || pinned[0] || tools.get('life-ledger');
  const action = byId('desk-resume-link');
  const label = byId('desk-resume-label'), title = byId('desk-resume-title'), detail = byId('desk-resume-detail');
  action.dataset.atlasAppLink = primary.id;
  if (recent.length || pinned.length) {
    const status = window.AtlasHubLive?.status(primary.href)?.text;
    label.textContent = recent.length ? 'Pick up where you left off' : 'From your pins';
    title.textContent = primary.name;
    detail.textContent = status && !status.startsWith('Opened ') ? status : primary.about;
    action.href = primary.href;
    action.textContent = (recent.length ? 'Resume ' : 'Open ') + primary.name;
  } else {
    const evening = hour >= 18;
    label.textContent = 'Start here';
    title.textContent = evening ? 'Close your day' : 'Plan your day';
    detail.textContent = evening ? 'Review today’s habits and save your evening reflection.' : 'Arrange today’s habits and commitments in Timeline Builder.';
    action.href = evening ? primary.href + '#today' : timeline;
    action.textContent = evening ? 'Open today’s check-in' : 'Open Timeline Builder';
  }
  const rows = agenda(now);
  if (!rows.length) rows.push({id:'life-map',title:'Review your plan',meta:'No upcoming items saved on this device'});
  paintLinks(byId('desk-agenda-list'), rows, 'agenda');
  const related = [...recent, ...pinned].find(t => Object.values(workspaces).some(ids => ids.includes(t.id)));
  const auto = Object.keys(workspaces).find(key => workspaces[key].includes(related?.id)) || 'planning';
  const key = focus.value === 'auto' ? auto : focus.value;
  const ids = workspaces[key], name = focus.querySelector('option[value="'+key+'"]').textContent;
  byId('desk-context').textContent = focus.value === 'auto' && related ? name + ' · Based on ' + related.name : name;
  const ordered = [...new Set([...pinned.map(t=>t.id).filter(id=>ids.includes(id)), ...ids])];
  const choices = ordered.filter(id => id !== primary.id && tools.has(id)).slice(0,3);
  // Small workspaces keep all their tools available even when one is the resume action.
  if (choices.length < 3 && ids.includes(primary.id)) choices.push(primary.id);
  paintLinks(byId('desk-focus-tools'), choices.map(id => ({id})), 'tool');
  paintRecents(recent);
  byId('hub-desk').hidden = false;
}
function directoryTarget() {
  const target = byId(location.hash.slice(1));
  return target && (target === directory || directory.contains(target) || target.id === 'dashboards') ? target : null;
}
function revealTarget() {
  const target = directoryTarget();
  if (!target) return;
  directory.open = true;
  requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
}
directory.open = Boolean(directoryTarget());
byId('hub-browse').addEventListener('click', () => { directory.open = true; });
window.addEventListener('hashchange', revealTarget);
window.addEventListener('click', rememberLaunch, true);
window.addEventListener('auxclick', rememberLaunch, true);
focus.addEventListener('change', () => {
  try { history.replaceState({...history.state, atlasFocus:focus.value}, ''); } catch {}
  refresh();
});
window.addEventListener('atlas:hub-pins', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('focus', refresh);
window.addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) refresh(); }, 60000);
refresh();
revealTarget();
