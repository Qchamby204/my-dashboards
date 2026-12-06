// Atlas's hub owns the active dashboard inventory; this directory retains older resources.
const clean = value => value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
export function hubEntries(html) {
  const entries = [];
  for (const [,area,section] of html.matchAll(/<section\b[^>]*\bdata-area="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
    for (const [,href,attrs,body] of section.matchAll(/<a class="hub-card" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)) {
      const url = new URL(href, 'https://qchamby204.github.io/my-dashboards/');
      const publicDashboard = url.origin === 'https://qchamby204.github.io' && url.pathname.startsWith('/my-dashboards/');
      const privateProspecting = url.origin === 'https://atlas-os-quinton.qchambers123018.chatgpt.site' && url.pathname === '/apps/prospecting';
      const path = privateProspecting ? 'prospecting-command-center.html' : publicDashboard ? url.pathname.split('/').pop() : null;
      if (path === 'neural-map.html') continue;
      const title = clean(body.match(/<h3>([\s\S]*?)<\/h3>/)?.[1] || '');
      const description = clean(body.match(/<p>([\s\S]*?)<\/p>/)?.[1] || '');
      entries.push({id: attrs.match(/\bdata-hub-id="([^"]+)"/)?.[1], path, area, title, description, url: url.href});
    }
  }
  return entries;
}
export function hubApps(html) {
  return hubEntries(html).filter(entry => entry.path);
}
const priorRoutes = {'Prospecting Command Center': 'prospecting-command-center.html', 'Operations Cadence': 'operations-cadence.html'};
// Only a confirmed working destination can become a resource's main launch action.
export const primaryDoor = tool => tool.doors?.find(door =>
  ['asset', 'live', 'site', 'drive', 'view'].includes(door.k) && /^https?:\/\//.test(door.url));
export function buildCatalog(resources, apps, links = []) {
  const cats = structuredClone(resources), used = new Set();
  for (const cat of cats) for (const group of cat.groups || [cat]) for (const tool of group.tools) {
    const path = priorRoutes[tool.full] || (tool.doors || []).find(d => d.k === 'live')?.url.split('/').pop();
    const app = apps.find(a => a.path === path);
    if (app) {
      used.add(app.path); tool.aliases = [tool.full, tool.file]; tool.full = app.title; tool.file = app.description;
      tool.path = app.path; tool.resourceType = 'dashboard'; tool.note = '';
      tool.doors = [{k: 'live', label: 'Open dashboard', url: app.url}, ...(tool.doors || []).filter(d => d.k !== 'live')];
    } else {
      const original = primaryDoor(tool);
      const local = tool.macPath || tool.doors.some(door => door.k === 'file');
      const chat = tool.doors.some(door => door.k === 'chat');
      tool.needsOriginal = !original;
      tool.resourceType = tool.savedFiles?.length ? 'saved' : original ? 'external' : local ? 'device' : chat ? 'external' : 'unresolved';
    }
  }
  for (const app of apps.filter(a => !used.has(a.path))) {
    const work = app.area === 'work' || app.path === 'crucible.html';
    const cat = cats.find(c => c.key === (work ? 'work' : 'personal'));
    const group = work ? cat.groups.find(g => g.title === (['portfolio-studio.html', 'the-aqueduct.html', 'crucible.html'].includes(app.path) ? 'Clients' : 'Practice')) : cat;
    group.tools.push({id: 'app-' + app.path.replace('.html', ''), label: app.title, full: app.title, file: app.description, path: app.path, resourceType: 'dashboard', doors: [{k: 'live', label: 'Open dashboard', url: app.url}]});
  }
  const recorded = new Set(cats.flatMap(cat => (cat.groups || [cat]).flatMap(group =>
    group.tools.flatMap(tool => (tool.doors || []).filter(door => door.k !== 'collection').map(door => door.url.replace(/\/$/, '')))
  )));
  for (const link of links) {
    if (recorded.has(link.url.replace(/\/$/, ''))) continue;
    if (!link.id) throw Error('Missing data-hub-id on the Atlas card for ' + link.title);
    const area = link.area === 'community' ? 'bfc' : link.area === 'work' ? 'work' : 'personal';
    const cat = cats.find(category => category.key === area);
    const group = cat.groups ? cat.groups.find(group => group.title === 'Practice') : cat;
    group.tools.push({
      id: 'hub-' + link.id, label: link.title, full: link.title, file: link.description,
      resourceType: 'external', hubLink: true,
      doors: [{k: 'site', label: 'Open ' + link.title, url: link.url}]
    });
    recorded.add(link.url.replace(/\/$/, ''));
  }
  // Preserve original resource IDs (and favourites), but give the enlarged branches room.
  cats.find(c => c.key === 'work').position = [500, 180];
  cats.find(c => c.key === 'work').groups.forEach((g, i) => {
    g.position = [140 + i * 360, -80];
    const columns = g.title === 'Clients' ? 2 : 1;
    const rows = Math.ceil(g.tools.length / columns);
    g.slots = g.tools.map((_, n) => [columns === 2 && n >= rows ? 160 : g.title === 'Practice' ? 150 : -150, (n % rows - (rows - 1) / 2) * 58, columns === 2 && n >= rows || g.title === 'Practice' ? 'R' : 'L']);
  });
  const personal = cats.find(c => c.key === 'personal'); personal.position = [-40, 600];
  personal.slots = personal.tools.map((_, i) => [-250, (i - (personal.tools.length - 1) / 2) * 58, 'L']);
  const ent = cats.find(c => c.key === 'ent'); ent.position = [1000, 470];
  ent.slots = ent.tools.map((_, i) => [250, (i - (ent.tools.length - 1) / 2) * 58, 'R']);
  const bfc = cats.find(c => c.key === 'bfc'); bfc.position = [500, 1000];
  bfc.slots = bfc.tools.map((_, i) => [(i - (bfc.tools.length - 1) / 2) * 210, 200, 'D']);
  return cats;
}
