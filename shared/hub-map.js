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
  const groups = [], apps = new Map(), regions = new Map();
  const chart = byId('map-overview');
  let selected = null, globe = false;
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
    const region = regions.get(item.region);
    if (region) area.prepend(region.icon.cloneNode(true));
    panel.dataset.region = item.region || '';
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
    branch.items.push(item);
  }
  // The chart, tool list and previews use the same area and inventory records.
  const landmarks = {
    life: ['Life & home','M12 3 5 12h4l-5 6h7v3h2v-3h7l-5-6h4z'],
    work: ['Work','M3 21h18M5 20V9h5v11M11 20V3h7v17M14 7h1m-1 4h1m-1 4h1'],
    community: ['Community','M2 15h20M4 20V8m16 12V8M4 10q8 10 16 0M8 14v-2m8 2v-2'],
    learning: ['Learning','M2 19 9 7l4 6 3-9 7 15zM7 10l2 3 2-3'],
    system: ['System','m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10']
  };
  function markRegion(section, branch) {
    const id = section.dataset.area;
    const [label, detail] = landmarks[id] || [section.querySelector('h2').textContent, 'M12 3 21 12 12 21 3 12z'];
    const link = el('a','region-port');
    link.href = '#' + branch.box.id;
    link.dataset.region = id;
    link.setAttribute('aria-label', label + ', ' + branch.items.length + ' tools');
    const terrain = el('span','region-terrain'); terrain.setAttribute('aria-hidden','true');
    const caption = el('span','region-caption'), icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24'); icon.setAttribute('aria-hidden','true');
    const path = document.createElementNS(icon.namespaceURI,'path'); path.setAttribute('d',detail); icon.append(path);
    const count = el('small','',String(branch.items.length));count.setAttribute('aria-hidden','true');
    caption.append(icon,el('strong','',label),count);link.append(terrain,caption);
    const headingIcon = icon.cloneNode(true);
    branch.box.querySelector('.map-branch-title').prepend(headingIcon);
    regions.set(id,{link,branch,icon}); chart.append(link);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      query.value='';selected=id;view(false);filter();
      branch.box.focus({preventScroll:true});
    });
  }
  for (const section of source) {
    const name = section.querySelector('h2').textContent.trim();
    const branch = group(byId('map-groups'), name, section.dataset.area);
    branch.box.id = 'map-area-' + section.dataset.area;
    branch.box.tabIndex = -1;
    const choices = el('optgroup'); choices.label = name; picker.append(choices);
    for (const card of section.querySelectorAll('a.hub-card')) {
      const url = new URL(card.href);
      const app = card.dataset.hubId || url.pathname.split('/').pop().replace(/\.html$/, '');
      const item = {app, region:section.dataset.area, name:card.querySelector('h3').textContent.trim(), group:name, href:card.href, about:card.querySelector('p').textContent.trim()};
      apps.set(item.href, item); add(branch,item);
      const option = el('option','',item.name); option.value = item.href; choices.append(option);
    }
    markRegion(section,branch);
  }
  const shelves = new Map();
  for (const ref of referenceIndex) {
    if (!shelves.has(ref.group)) shelves.set(ref.group, group(byId('map-resource-groups'),ref.group,'reference'));
    const url = new URL(neural); url.searchParams.set('tool',ref.id);
    add(shelves.get(ref.group), {name:ref.name, group:ref.group, href:url.href, about:resourceKinds[ref.type] || 'Catalogue record'});
  }
  function view(useGlobe) {
    globe = useGlobe;
    chart.hidden = globe || Boolean(query.value.trim());
    byId('map-groups').hidden = globe;
    byId('map-region-return').hidden = globe || !selected;
    byId('hub-globe-stage').hidden = !globe;
    byId('map-globe-keys').hidden = !globe;
    byId('map-view').setAttribute('aria-pressed',String(!globe));
    byId('globe-view').setAttribute('aria-pressed',String(globe));
    byId('map-hint').textContent = globe ? 'Drag to rotate. Select a point to preview its tool.' : 'Choose a region to explore its tools.';
    try { history.replaceState({...history.state, atlasMapMode:globe ? 'globe' : 'map'}, ''); } catch {}
  }
  function filter() {
    const words = clean(query.value.trim()).split(/\s+/).filter(Boolean);
    if (words.length && globe) view(false);
    chart.hidden = globe || Boolean(words.length);
    byId('map-hint').hidden = Boolean(words.length);
    byId('map-region-return').hidden = globe || !selected;
    byId('map-groups').classList.toggle('is-filtered', Boolean(words.length));
    byId('map-groups').classList.toggle('region-selected', Boolean(selected));
    for (const [id,region] of regions) {
      if (id === selected) region.link.setAttribute('aria-current','location');
      else region.link.removeAttribute('aria-current');
    }
    let visible = 0;
    for (const branch of groups) {
      let count = 0;
      for (const item of branch.items) {
        item.button.hidden = !words.every(word => item.search.includes(word));
        if (!item.button.hidden) count++;
      }
      const outside = selected && branch.box.dataset.branch !== 'reference' && branch.box.dataset.branch !== selected;
      branch.box.hidden = !count || Boolean(outside); branch.count.textContent = String(count);
      if (!branch.box.hidden) visible += count;
    }
    byId('map-resources').hidden = ![...shelves.values()].some(b => !b.box.hidden);
    byId('map-empty').hidden = visible > 0;
    byId('map-results').textContent = words.length ? visible + (visible === 1 ? ' match' : ' matches') : '';
  }
  function clearRegion() {
    if (!selected) return;
    selected=null;
    if (location.hash.startsWith('#map-area-')) history.replaceState(history.state,'','#map-overview');
  }
  query.addEventListener('input',()=>{clearRegion();filter();});
  byId('map-view').addEventListener('click',()=>view(false));
  byId('globe-view').addEventListener('click',()=>{clearRegion();query.value='';filter();view(true);});
  picker.addEventListener('change',()=>{select(apps.get(picker.value),picker);picker.value='';});
  window.addEventListener('atlas:preview-tool',event=>{
    const item = apps.get(event.detail?.href);
    if (item) {event.preventDefault();select(item, picker);}
  });
  byId('map-count').textContent = apps.size + ' tools · ' + referenceIndex.length + ' reference entries';
  filter(); view(history.state?.atlasMapMode === 'globe'); map.hidden = false;
  document.documentElement.classList.add('hub-map-on');
  function followRegion() {
    const id = location.hash.startsWith('#map-area-') ? location.hash.slice(10) : '';
    const region = regions.get(id);
    if (!region && !selected && location.hash !== '#map-overview') return;
    selected=region ? id : null;
    query.value=''; view(false); filter();
    if (region) requestAnimationFrame(()=>region.branch.box.scrollIntoView({block:'start'}));
  }
  byId('map-region-return').firstElementChild.addEventListener('click',()=>{
    selected=null;view(false);filter();
    chart.tabIndex=-1;chart.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',followRegion);
  followRegion();
})();
