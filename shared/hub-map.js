/* Atlas tool explorer. Its active nodes come from the launch cards. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const map = byId('atlas-map');
  if (!map) return;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const clean = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nodes = [], groups = [], apps = new Map();
  const directory = byId('hub-directory'), picker = byId('map-globe-choice'), query = byId('map-query');
  const source = [...directory.querySelectorAll('section[data-area]')];
  const referenceIndex = JSON.parse(byId('atlas-reference-index').textContent);
  const neural = directory.querySelector('a[href*="/neural-map.html"]').href;
  const resourceKinds = {saved:'Saved file or prototype', device:'Local file', external:'External resource', unresolved:'Location needs review'};
  const panel = el('dialog', 'map-detail');
  panel.setAttribute('aria-labelledby','map-detail-name');
  const close = el('button','map-close','Close'); close.type = 'button';
  const area = el('p','map-detail-area'), title = el('h2'), about = el('p','map-detail-about');
  title.id = 'map-detail-name';
  const status = el('p','map-detail-status'), launch = el('a','desk-primary');
  panel.append(close, area, title, about, status, launch); document.body.append(panel);
  const closePanel = () => panel.close();
  close.addEventListener('click', closePanel);
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePanel();
  });
  launch.addEventListener('click', () => { if (panel.open) panel.close(); });
  function select(item, trigger) {
    if (!item) return;
    area.textContent = item.group;
    title.textContent = item.name;
    about.textContent = item.about;
    const live = item.app && window.AtlasHubLive?.status(item.href)?.text;
    status.textContent = live || ''; status.hidden = !live;
    launch.href = item.href;
    launch.dataset.atlasAppLink = item.app || 'neural-map';
    launch.textContent = item.app ? 'Open ' + item.name : 'View resource record';
    if (!panel.open) {
      if (trigger) trigger.focus({preventScroll:true});
      panel.showModal(); close.focus({preventScroll:true});
    }
  }
  function group(host, name, key) {
    const box = el('section','map-branch'); box.dataset.branch = key;
    const heading = el(key === 'reference' ? 'h4' : 'h3','map-branch-title'), label = el('span','',name), count = el('small');
    heading.append(label,count); box.append(heading);
    const list = el('div','map-nodes'); box.append(list); host.append(box);
    const branch = {box,list,count,items:[]}; groups.push(branch); return branch;
  }
  function add(branch, item) {
    const button = el('button','map-node',item.name); button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.addEventListener('click', () => select(item, button));
    branch.list.append(button);
    item.button = button; item.search = clean([item.name,item.group,item.about].join(' '));
    branch.items.push(item); nodes.push(item);
  }
  const key = el('nav','map-key');
  key.setAttribute('aria-label','Tool map areas');
  byId('map-hint').after(key);
  const shortNames = {life:'Life and home',work:'Work',community:'Community',learning:'Learning',system:'System'};
  for (const section of source) {
    const name = section.querySelector('h2').textContent.trim();
    const branch = group(byId('map-groups'), name, section.dataset.area);
    branch.box.id = 'map-area-' + section.dataset.area;
    branch.box.tabIndex = -1;
    const jump = el('a','',shortNames[section.dataset.area] || name);
    jump.href = '#' + branch.box.id; jump.dataset.branch = section.dataset.area; key.append(jump);
    jump.addEventListener('click',()=>{query.value='';filter();view(false);branch.box.focus({preventScroll:true});});
    const choices = el('optgroup'); choices.label = name; picker.append(choices);
    for (const card of section.querySelectorAll('a.hub-card')) {
      const url = new URL(card.href);
      const app = card.dataset.hubId || url.pathname.split('/').pop().replace(/\.html$/, '');
      const item = {app, name:card.querySelector('h3').textContent.trim(), group:name, href:card.href, about:card.querySelector('p').textContent.trim()};
      apps.set(item.href, item); add(branch,item);
      const option = el('option','',item.name); option.value = item.href; choices.append(option);
    }
  }
  const shelves = new Map();
  for (const ref of referenceIndex) {
    if (!shelves.has(ref.group)) shelves.set(ref.group, group(byId('map-resource-groups'),ref.group,'reference'));
    const url = new URL(neural); url.searchParams.set('tool',ref.id);
    add(shelves.get(ref.group), {name:ref.name, group:ref.group, href:url.href, about:resourceKinds[ref.type] || 'Catalogue record'});
  }
  let globe = false;
  function view(useGlobe) {
    globe = useGlobe;
    byId('map-groups').hidden = globe;
    byId('hub-globe-stage').hidden = !globe;
    byId('map-globe-keys').hidden = !globe;
    byId('map-view').setAttribute('aria-pressed',String(!globe));
    byId('globe-view').setAttribute('aria-pressed',String(globe));
    byId('map-hint').textContent = globe ? 'Drag to rotate. Select a point to preview its tool.' : 'Select a tool to preview it.';
    try { history.replaceState({...history.state, atlasMapMode:globe ? 'globe' : 'map'}, ''); } catch {}
  }
  function filter() {
    const words = clean(query.value.trim()).split(/\s+/).filter(Boolean);
    if (words.length && globe) view(false);
    byId('map-groups').classList.toggle('is-filtered', Boolean(words.length));
    let visible = 0;
    for (const branch of groups) {
      let count = 0;
      for (const item of branch.items) {
        item.button.hidden = !words.every(word => item.search.includes(word));
        if (!item.button.hidden) count++;
      }
      branch.box.hidden = !count; branch.count.textContent = String(count); visible += count;
    }
    byId('map-resources').hidden = ![...shelves.values()].some(b => !b.box.hidden);
    byId('map-empty').hidden = visible > 0;
    byId('map-results').textContent = words.length ? visible + (visible === 1 ? ' match' : ' matches') : '';
  }
  query.addEventListener('input',filter);
  byId('map-view').addEventListener('click',()=>view(false));
  byId('globe-view').addEventListener('click',()=>{query.value='';filter();view(true);});
  picker.addEventListener('change',()=>{select(apps.get(picker.value),picker);picker.value='';});
  window.addEventListener('atlas:preview-tool',event=>{
    const item = apps.get(event.detail?.href);
    if (item) {event.preventDefault();select(item, picker);}
  });
  byId('map-count').textContent = apps.size + ' tools · ' + referenceIndex.length + ' reference entries';
  filter(); view(history.state?.atlasMapMode === 'globe'); map.hidden = false;
  document.documentElement.classList.add('hub-map-on');
  const bookmarked = byId(location.hash.slice(1));
  if (bookmarked?.matches('.map-branch')) {view(false);requestAnimationFrame(()=>bookmarked.scrollIntoView());}
})();
