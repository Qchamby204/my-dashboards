import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildCatalog, hubEntries, primaryDoor} from './neural-catalog.mjs';
const root = new URL('../', import.meta.url);
const resources = JSON.parse(await readFile(new URL('atlas/neural-resources.json', root), 'utf8'));
const hubPath = new URL('index.html', root), hub = await readFile(hubPath, 'utf8');
const entries = hubEntries(hub);
const apps = entries.filter(entry => entry.path);
if (!apps.length || apps.some(a => !a.title || !a.path)) throw Error('Invalid Atlas dashboard inventory');
for (const app of apps) await readFile(new URL(app.path, root));
const cats = buildCatalog(resources, apps, entries.filter(entry => !entry.path));
// Derive map shortcuts and detail records from the same catalogue.
const doorKey = url => url.replace(/\/$/, '');
const live = new Set(entries.map(entry => doorKey(entry.url)));
const references = cats.flatMap(cat => (cat.groups || [cat]).flatMap(group => group.tools
  .filter(tool => !(tool.doors || []).some(door => door.k !== 'collection' && live.has(doorKey(door.url))))
  .map(tool => {
    const door = primaryDoor(tool);
    return {id: tool.id, name: tool.full || tool.label, group: group.title, type: tool.resourceType,
      ...(door ? {launch: {label: door.label || 'Open resource', url: door.url}} : {})};
  })));
const indexTag = /(<script type="application\/json" id="atlas-reference-index">)[\s\S]*?(<\/script>)/;
if (!indexTag.test(hub)) throw Error('Atlas reference index is missing');
await writeFile(hubPath, hub.replace(indexTag, (_, open, close) =>
  open + JSON.stringify(references).replaceAll('<', '\\u003c') + close));
const page = new URL('neural-map.html', root), before = await readFile(page, 'utf8');
const after = before.replace(/const CATS=\[[\s\S]*?\];\s*(?=const rad=)/, 'const CATS=' + JSON.stringify(cats, null, 2).replaceAll('<', '\\u003c') + ';\n\n');
if (after === before && !before.includes('"resourceType"')) throw Error('Neural Map catalog marker missing');
await writeFile(page, after);
const jsPath = new URL('shared/neural-enhancements.js', root);
const cssHash = createHash('sha256').update(await readFile(new URL('shared/neural-enhancements.css', root))).digest('hex').slice(0, 12);
const js = await readFile(jsPath, 'utf8');
await writeFile(jsPath, js.replace(/neural-enhancements\.css\?v=[a-z0-9]+/g, 'neural-enhancements.css?v=' + cssHash));
