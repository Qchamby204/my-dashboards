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
  const resourceKinds = {saved:'Saved file or prototype', device:'Mac file location', external:'Source or external resource', unresolved:'Original file to locate'};
  const panel = el('dialog', 'map-detail');
  panel.setAttribute('aria-labelledby','map-detail-name');
  const close = el('button','map-close','Close'); close.type = 'button';
  const area = el('p','map-detail-area'), title = el('h2'), about = el('p','map-detail-about');
  title.id = 'map-detail-name';
  const status = el('p','map-detail-status'), launch = el('a','desk-primary');
  const record = el('a','map-record-link','View resource record');
  panel.append(close, area, title, about, status, launch, record); document.body.append(panel);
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
    launch.href = item.launch?.url || item.href;
    record.hidden = !item.launch;
    if (item.launch) record.href = item.href;
    else record.removeAttribute('href');
    if (item.app || !item.launch) launch.dataset.atlasAppLink = item.app || 'neural-map';
    else delete launch.dataset.atlasAppLink;
    launch.textContent = item.launch?.label || (item.app ? 'Open ' + item.name : 'View resource record');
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
    const branch = {box,list,count,label,name,items:[]}; groups.push(branch); return branch;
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

  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attributes = {}) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };

  // The coastlines are traced from the five relief tiles. Named seats keep a
  // dashboard in the same place when its directory order or title changes.
  const provinces = {
    life: {
      coast: 'M220,35L230,35L230,40L260,35L265,50L320,55L325,65L335,65L345,75L345,85L355,95L370,95L370,100L385,100L390,90L405,95L415,80L440,85L445,75L470,75L480,65L480,75L490,80L490,90L505,95L505,105L495,110L495,130L490,135L475,130L470,145L460,150L460,160L470,160L470,170L485,175L495,190L490,195L480,185L470,190L475,180L455,180L455,185L440,180L430,190L440,200L440,220L465,215L470,240L455,245L455,250L440,250L440,260L430,260L430,255L415,255L410,245L390,245L385,235L375,235L375,230L360,225L360,230L345,230L340,235L335,260L315,260L315,265L290,270L270,295L255,290L245,300L215,305L215,295L200,290L195,305L185,305L175,320L160,320L145,305L145,290L135,280L125,280L120,270L110,270L105,260L95,260L95,235L110,225L110,215L120,210L125,195L115,185L110,190L95,185L95,190L75,190L70,200L60,200L60,195L45,190L45,175L50,175L45,160L50,160L50,145L60,145L60,110L70,105L70,85L100,75L100,80L125,80L125,85L160,80L165,90L185,90L200,75L205,50L220,45Z',
      seats: {
        "life-map": [198,118,"Life Map"],
        "life-map-yearbook-studio": [248,78,"Meridian"],
        "atlas-yearbook": [318,103,"Yearbook"],
        "life-ledger": [448,123,"Life Ledger"],
        "northplan": [88,143,"NorthPlan"],
        "aqueduct-household": [138,138,"Household"],
        "yourwealth": [193,193,"YourWealth"],
        "workout-forge": [268,163,"Forge"],
        "the-chef": [368,153,"Chef"],
        "baby-brain": [153,258,"Baby Brain"],
        "auggie-together": [243,258,"Auggie"],
        "roles-neural-map": [318,218,"Roles"],
        "the-hourglass": [418,213,"Hourglass"]
      }
    },
    work: {
      coast: 'M330,40L340,40L350,50L370,50L375,60L385,60L385,75L390,80L470,75L470,80L500,80L500,85L515,80L520,85L520,115L525,115L525,135L520,140L515,135L500,135L500,140L465,135L465,140L455,140L445,150L420,155L420,170L430,180L435,175L440,180L460,180L460,185L510,180L505,210L490,215L480,225L480,235L465,230L450,250L425,245L415,235L385,235L385,230L375,230L370,240L345,240L330,255L330,265L320,270L320,280L305,290L305,300L290,300L290,305L275,300L275,290L255,290L245,280L230,280L230,270L220,275L215,270L215,255L200,240L195,245L170,240L160,250L160,265L150,265L140,275L135,270L115,270L110,280L100,280L100,275L70,270L65,245L60,245L60,225L50,220L50,210L55,210L60,195L70,195L70,180L80,175L80,165L95,160L110,145L120,95L130,95L130,90L140,90L140,95L160,95L160,90L170,90L170,95L195,95L195,90L210,95L210,90L220,90L230,80L245,80L245,75L255,75L255,70L295,55L295,45L330,45Z',
      seats: {
        "portfolio-studio": [223,123,"Portfolio Studio"],
        "advisor-guild": [313,83,"Advisor Guild"],
        "the-herald": [383,123,"Herald"],
        "market-replay": [473,108,"Market Replay"],
        "practice-goal-chart": [143,148,"Practice Goals"],
        "prospecting-command-center": [283,168,"Prospecting"],
        "operations-cadence": [108,228,"Operations"],
        "atlas-saved-tools": [208,213,"Saved Tools"],
        "the-aqueduct": [283,258,"Aqueduct"],
        "portfolio-outcomes-lab": [353,203,"Outcomes Lab"],
        "clearbill": [448,208,"Clearbill"]
      }
    },
    community: {
      coast: 'M330,30L345,30L350,40L360,40L370,50L365,55L355,55L355,50L320,55L320,45L325,45ZM225,50L250,50L260,60L300,65L300,80L310,80L310,90L315,90L315,105L320,110L300,115L300,125L280,125L280,130L265,130L260,140L240,140L240,150L235,150L235,160L275,200L295,200L295,195L310,195L315,200L315,195L330,195L330,190L345,190L350,195L350,185L370,175L370,160L375,160L380,145L370,140L365,115L375,110L375,100L390,85L395,65L405,70L405,80L410,80L410,70L415,75L425,70L425,80L450,75L450,90L470,90L480,80L480,100L490,100L490,105L480,105L480,115L495,120L500,125L500,140L515,150L510,160L515,160L515,185L520,190L505,195L500,210L485,210L485,215L470,210L475,220L450,225L450,235L440,235L440,245L430,245L425,255L395,260L385,275L380,270L375,275L355,275L350,285L340,285L340,280L310,285L300,275L300,285L290,290L290,275L265,270L265,265L245,265L240,275L225,275L215,290L205,290L205,300L195,305L195,315L150,320L145,305L135,305L135,295L125,295L125,280L110,265L115,240L130,235L125,230L130,225L125,220L130,210L115,215L115,200L85,200L85,210L75,210L75,200L60,185L50,185L45,170L60,160L55,140L60,135L75,135L75,120L90,120L90,110L105,105L115,95L115,85L145,80L155,70L155,60L175,60L180,70L190,70L185,80L195,85L200,65L220,60ZM70,215L80,215L80,230L100,245L85,260L90,275L65,270L45,250L50,235L55,235L55,225L70,220Z',
      seats: {
        "united-way": [178,128,"United Way"],
        "biz-for-climate": [413,173,"Biz for Climate"],
        "mr-everywhere": [198,243,"Mr. Everywhere"]
      }
    },
    learning: {
      coast: 'M325,40L335,50L355,55L355,65L375,65L375,70L395,70L395,75L425,70L415,85L405,85L405,100L390,115L395,125L405,125L420,140L435,140L440,135L440,145L450,150L450,145L460,145L460,135L470,135L490,115L500,115L515,130L510,135L510,170L500,170L500,175L475,170L465,180L465,175L450,175L440,160L435,165L415,165L410,170L410,185L400,185L400,195L395,195L395,220L380,220L375,230L365,230L365,245L320,245L320,250L310,245L295,260L295,275L285,280L285,295L280,290L260,295L265,285L255,285L245,265L215,260L215,255L200,260L200,265L155,255L155,260L140,265L145,280L130,285L125,280L120,230L115,230L115,215L110,210L105,210L105,220L110,220L105,240L95,250L85,250L80,265L40,270L35,225L45,215L40,195L55,180L75,180L75,170L95,170L100,160L125,160L125,150L150,145L155,135L165,135L165,125L170,130L180,130L180,125L215,130L220,120L245,120L250,110L270,105L270,95L295,70L310,70L310,55Z',
      seats: {
        "the-library": [288,128,"Library"],
        "courier": [398,153,"Courier"],
        "communication-trainer": [133,203,"Communicator"],
        "neural-map": [273,223,"Neural Map"]
      }
    },
    system: {
      coast: 'M285,40L300,40L300,55L305,60L320,60L325,70L375,65L385,75L385,90L365,105L365,120L375,120L375,125L390,125L405,110L440,110L440,105L450,105L455,115L475,110L475,115L510,120L520,130L520,140L510,150L485,155L485,150L465,150L465,140L455,140L450,150L435,150L435,165L440,170L470,170L470,175L490,170L500,185L510,185L515,210L500,210L485,230L480,225L470,230L470,220L455,220L440,235L440,230L425,230L420,220L405,220L400,205L390,205L380,215L380,225L390,225L395,245L405,245L420,265L415,265L415,280L375,285L380,300L370,300L370,310L355,305L360,285L325,275L325,265L315,255L305,255L305,245L290,245L285,250L280,300L230,305L230,300L210,300L200,290L205,285L210,235L180,235L180,245L160,245L160,260L155,260L145,250L145,235L135,230L140,205L135,210L120,210L115,205L115,210L85,210L80,215L75,205L65,205L65,195L50,200L45,185L30,175L30,150L35,145L45,145L45,140L75,140L75,135L95,135L95,130L100,135L120,130L120,120L125,120L125,85L120,85L125,70L150,65L150,60L170,60L175,75L220,80L220,75L245,70L250,55L280,50Z',
      seats: {
        "reminders": [143,158,"Reminders"],
        "quinton-os": [273,173,"Strengths Compass"],
        "review": [408,183,"Review"]
      }
    }
  };

  function newSeat(coast, seats) {
    const ctx = document.createElement('canvas').getContext('2d');
    const outline = new Path2D(coast);
    let best = [285,178], clearance = -1;
    for (let y=24; y<336; y+=12) {
      for (let x=24; x<550; x+=12) {
        if (![[0,0],[-9,0],[9,0],[0,-9],[0,9]].every(([dx,dy])=>ctx.isPointInPath(outline,x+dx,y+dy))) continue;
        const distance = Math.min(...seats.map(([a,b])=>(a-x)**2+(b-y)**2));
        if (distance > clearance) {best=[x,y];clearance=distance;}
      }
    }
    return best;
  }

  // Clip the map against each neighbour's perpendicular bisector.
  function provincePath(seat, seats) {
    let polygon = [[0,0],[570,0],[570,356],[0,356]];
    for (const other of seats) {
      if (other === seat) continue;
      const dx=other[0]-seat[0], dy=other[1]-seat[1];
      const mid=(other[0]**2+other[1]**2-seat[0]**2-seat[1]**2)/2;
      const next=[];
      for (let i=0; i<polygon.length; i++) {
        const a=polygon[i], b=polygon[(i+1)%polygon.length];
        const side=a[0]*dx+a[1]*dy-mid, end=b[0]*dx+b[1]*dy-mid;
        if (side<=0) next.push(a);
        if ((side<=0)!==(end<=0)) {
          const t=side/(side-end);
          next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
        }
      }
      polygon=next;
    }
    // Trace each shared edge in a canonical direction so adjoining provinces
    // share the same bends with no gaps or overlapping fills.
    const boundary=[];
    for (let i=0;i<polygon.length;i++) {
      const round=p=>p.map(n=>Math.round(n*10)/10);
      const a=round(polygon[i]), b=round(polygon[(i+1)%polygon.length]);
      const reverse=a[0]>b[0] || (a[0]===b[0] && a[1]>b[1]);
      const [start,end]=reverse ? [b,a] : [a,b];
      const dx=end[0]-start[0], dy=end[1]-start[1], length=Math.hypot(dx,dy);
      if (length<.1) continue;
      const parts=Math.max(1,Math.ceil(length/17)), line=[];
      const phase=start[0]*.071+start[1]*.037+end[1]*.053;
      for (let k=0;k<=parts;k++) {
        const t=k/parts, bend=Math.sin(Math.PI*t)*Math.min(5,length*.065)*(Math.sin(phase+6*t)+.45*Math.sin(phase+15*t));
        line.push([(start[0]+t*dx-bend*dy/length).toFixed(1),(start[1]+t*dy+bend*dx/length).toFixed(1)]);
      }
      if (reverse) line.reverse();
      boundary.push(...line.slice(0,-1));
    }
    return 'M'+boundary.map(p=>p.join(',')).join('L')+'Z';
  }

  function survey(regionId, branch, terrain, label) {
    const geography=provinces[regionId];
    if (!geography) return;
    const known=geography.seats, items=branch.items;
    const positions=new Map(items.filter(item=>known[item.app]).map(item=>[item,known[item.app].slice(0,2)]));
    for (const item of items.filter(item=>!positions.has(item)).sort((a,b)=>a.app.localeCompare(b.app))) {
      positions.set(item,newSeat(geography.coast,[...positions.values()]));
    }
    const chartArt=svg('svg',{class:'province-overlay',viewBox:'0 0 570 356','aria-hidden':'true'});
    const defs=svg('defs'), clip=svg('clipPath',{id:'coast-'+regionId});
    clip.append(svg('path',{d:geography.coast,'clip-rule':'evenodd'}));defs.append(clip);chartArt.append(defs);
    const cells=svg('g',{'clip-path':'url(#coast-'+regionId+')'});
    const detail=el('div','province-plate');
    detail.setAttribute('role','group');detail.setAttribute('aria-label',label+' province map');
    const viewport=el('div','province-viewport'), land=el('div','province-land');
    viewport.id='province-viewport-'+regionId;
    const relief=terrain.cloneNode(false);land.append(relief);viewport.append(land);detail.append(viewport);
    const zoom=el('button','province-zoom','Zoom in');zoom.type='button';
    zoom.setAttribute('aria-controls',viewport.id);zoom.setAttribute('aria-pressed','false');
    zoom.addEventListener('click',()=>{
      const enlarged=detail.classList.toggle('enlarged');
      zoom.textContent=enlarged ? 'Fit island' : 'Zoom in';
      zoom.setAttribute('aria-pressed',String(enlarged));
      viewport.tabIndex=enlarged ? 0 : -1;
      viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
      viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2;
    });
    const detailedArt=svg('svg',{class:'province-sheet',viewBox:'0 0 570 356',role:'group','aria-label':label+' provinces'});
    const detailCells=svg('g',{'clip-path':'url(#island-coast-'+regionId+')','aria-hidden':'true'});
    const detailDefs=defs.cloneNode(true);detailDefs.firstElementChild.id='island-coast-'+regionId;
    detailedArt.append(detailDefs,detailCells);
    const inks=['#96d4be','#dfbf84','#9dbed8','#a4b891','#c3aaca','#a9c8ce'];
    items.forEach((item,i)=>{
      const seat=positions.get(item), number=String(i+1).padStart(2,'0');
      const line=svg('path',{d:provincePath(seat,[...positions.values()]),class:'province-cell',fill:inks[i%inks.length]});
      cells.append(line);
      const territory=svg('g',{'data-province':item.app,class:'province-territory'});
      const tooltip=svg('title');tooltip.textContent=item.name;
      territory.append(tooltip,line.cloneNode(true));detailCells.append(territory);
      const pin=svg('g',{transform:'translate('+seat.join(' ')+')',class:'province-pin','data-pin':item.app,role:'button',tabindex:'0','aria-haspopup':'dialog','aria-label':'Province '+number+', '+item.name});
      pin.append(svg('circle',{r:9}));const n=svg('text',{y:3.8});n.textContent=number;pin.append(n);
      const name=svg('text',{y:22,class:'province-label'});name.textContent=known[item.app]?.[2]||item.name;pin.append(name);
      detailedArt.append(pin);
      const mark=el('span','province-number',number);mark.setAttribute('aria-hidden','true');item.button.prepend(mark);
      const highlight=on=>{territory.classList.toggle('lit',on);pin.classList.toggle('lit',on);item.button.classList.toggle('mapped',on);};
      for (const target of [territory,pin,item.button]) {
        target.addEventListener('pointerenter',()=>highlight(true));
        target.addEventListener('pointerleave',()=>highlight(false));
      }
      item.button.addEventListener('focus',()=>highlight(true));
      item.button.addEventListener('blur',()=>highlight(false));
      pin.addEventListener('focus',()=>highlight(true));
      pin.addEventListener('blur',()=>highlight(false));
      pin.addEventListener('keydown',event=>{
        if (event.key==='Enter' || event.key===' ') {
          event.preventDefault();select(item,pin);
        }
      });
      for (const target of [territory,pin]) target.addEventListener('click',()=>select(item,pin));
    });
    chartArt.append(cells);terrain.append(chartArt);
    land.append(detailedArt);detail.append(zoom);branch.box.insertBefore(detail,branch.list);
  }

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
    survey(id, branch, terrain, label);
    regions.set(id,{link,branch,icon,label}); chart.append(link);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      query.value='';selected=id;view(false);filter();
      map.focus({preventScroll:true});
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
    add(shelves.get(ref.group), {name:ref.name, group:ref.group, href:url.href, launch:ref.launch, about:resourceKinds[ref.type] || 'Catalogue record'});
  }
  const controls=map.querySelector('.map-controls'), groupList=byId('map-groups'), references=byId('map-resources');
  let searching=false, referenceWasOpen=false;
  function renderMode() {
    const search=Boolean(query.value.trim()), region=regions.get(selected);
    chart.hidden=globe || search || Boolean(region);
    groupList.hidden=globe || (!search && !region);
    byId('map-region-return').hidden=globe || !region;
    byId('map-heading').textContent=search ? 'Search Atlas' : globe ? 'The globe' : region ? region.label : 'The islands';
    byId('map-count').textContent=region ? region.branch.items.length+' provinces' : regions.size+' islands · '+apps.size+' provinces';
    const hint=byId('map-hint');
    hint.hidden=search;
    hint.textContent=globe ? 'Drag to rotate. Select a point to preview its tool.' : region ? 'Select a province to preview its dashboard.' : 'Select an island to explore its provinces.';
    if (search!==searching) {
      if (search) {referenceWasOpen=references.open;references.open=true;}
      else references.open=referenceWasOpen;
      searching=search;
    }
    // Keep the input mounted and focused while typing, including on iOS.
    map.classList.toggle('searching-atlas',search);
    map.classList.toggle('on-island',Boolean(region));
  }
  function view(useGlobe) {
    globe = useGlobe;
    renderMode();
    byId('hub-globe-stage').hidden = !globe;
    byId('map-globe-keys').hidden = !globe;
    byId('map-view').setAttribute('aria-pressed',String(!globe));
    byId('globe-view').setAttribute('aria-pressed',String(globe));
    try { history.replaceState({...history.state, atlasMapMode:globe ? 'globe' : 'map'}, ''); } catch {}
  }
  function filter() {
    const words = clean(query.value.trim()).split(/\s+/).filter(Boolean);
    if (words.length && globe) view(false);
    renderMode();
    byId('map-groups').classList.toggle('is-filtered', Boolean(words.length));
    byId('map-groups').classList.toggle('region-selected', Boolean(selected));
    for (const [id,region] of regions) {
      region.branch.label.textContent = id === selected ? 'Province index' : region.branch.name;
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
  map.tabIndex=-1;
  controls.querySelector('a[href="#map-resources"]').addEventListener('click',()=>{references.open=true;});
  filter(); view(history.state?.atlasMapMode === 'globe'); map.hidden = false;
  document.documentElement.classList.add('hub-map-on');
  function followRegion() {
    const id = location.hash.startsWith('#map-area-') ? location.hash.slice(10) : '';
    const region = regions.get(id);
    if (location.hash==='#map-resources') references.open=true;
    if (!region && !selected && location.hash !== '#map-overview') return;
    selected=region ? id : null;
    query.value=''; view(false); filter();
    if (region || location.hash==='#map-overview') requestAnimationFrame(()=>map.scrollIntoView({block:'start'}));
  }
  byId('map-region-return').firstElementChild.addEventListener('click',()=>{
    selected=null;view(false);filter();
    chart.tabIndex=-1;chart.focus({preventScroll:true});
  });
  window.addEventListener('hashchange',followRegion);
  followRegion();
})();
