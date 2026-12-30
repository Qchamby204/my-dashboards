/* The Hourglass live sand (December 30, 2026 user direction: the sand falls in real time and
   glows at each weekly milestone). Presentation only: it reads dates through the page's own
   functions and never writes the record. The one thing it keeps is the last week shown, in
   hourglass:sand-week, so a new week can be marked the first time you open the page in it.

   On Weeks and Reckoning the title scene becomes a glass that measures this week of your life,
   the same week the wall marks as now. The top holds what is left of it and the bottom what has
   gone. Levels change once a minute (attribute writes only, which no page observer watches);
   the falling grains are a transform animation, so the page has no frame loop of its own.
   When the week turns, the glass glows and flips over. A week that holds one of your milestones,
   bonds or goals keeps a warm glow. Reduced motion keeps the levels and the glow, still. */
(()=>{
  'use strict';
  const root=document.documentElement;
  if(root.dataset.atlasApp!=='the-hourglass'||window.HourglassSand)return;
  const KEY='hourglass:sand-week';
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const still=()=>!!reduce?.matches;
  const SVG='http://www.w3.org/2000/svg';
  // Glass geometry in a 280 x 220 box: neck at y 110, top sand surface at most y 52, bottom heap at most y 128.
  const TOP=52,NECK=110,FLOOR=186,HEAP=128;
  let glass=null,timer=0,seen=-1,io=null,uid=0;

  function week(now=Date.now()){
    const idx=weekIndexOf(new Date(now));
    if(idx<0)return null;
    const r=Math.floor(idx/52),c=idx%52,yr=DAYS_YR*MS_DAY,b=birthDate().getTime();
    // weekIndexOf counts age plus 0.002 years, so each week starts that much earlier.
    const start=b+(r+c/52-.002)*yr,end=b+(c===51?r+1:r+(c+1)/52)*yr-.002*yr;
    return {idx,gone:Math.max(0,Math.min(1,(now-start)/(end-start)))};
  }
  function marked(idx){
    try{return lifeMarks().some(m=>m.week===idx);}catch{return false;}
  }
  function readSeen(){try{const v=localStorage.getItem(KEY);return v===null?NaN:Number(v);}catch{return NaN;}}
  function writeSeen(idx){try{localStorage.setItem(KEY,String(idx));}catch{}}

  function el(name,attrs,parent){const n=document.createElementNS(SVG,name);for(const k in attrs)n.setAttribute(k,attrs[k]);parent?.append(n);return n;}
  function build(){
    const id='hg-sand-'+(++uid);
    const wrap=document.createElement('span');
    wrap.className='hourglass-title-art hg-sand';wrap.setAttribute('aria-hidden','true');
    const svg=el('svg',{viewBox:'0 0 280 220',focusable:'false'});
    const defs=el('defs',{},svg);
    const ct=el('clipPath',{id:id+'-t'},defs),cb=el('clipPath',{id:id+'-b'},defs);
    const topCut=el('rect',{x:80,y:TOP,width:120,height:NECK-TOP},ct);
    const botCut=el('rect',{x:80,y:FLOOR,width:120,height:0},cb);
    el('path',{d:'M84 30V190M196 30V190',stroke:'#e6c38b','stroke-opacity':'.35','stroke-width':3},svg);
    const sand=el('g',{class:'hg-sand-fill',fill:'#d9a96f'},svg);
    el('path',{d:'M98 48H182C182 80 143 88 141 108H139C137 88 98 80 98 48Z','clip-path':'url(#'+id+'-t)'},sand);
    el('path',{d:'M139 112H141C143 132 182 140 182 172V187H98V172C98 140 137 132 139 112Z','clip-path':'url(#'+id+'-b)'},sand);
    const mound=el('path',{d:'',class:'hg-sand-mound'},sand);
    const stream=el('line',{x1:140,x2:140,y1:NECK,y2:NECK,stroke:'#d9a96f','stroke-width':2,class:'hg-sand-stream'},svg);
    el('path',{d:'M94 30V46C94 79 136 88 136 110C136 132 94 141 94 174V190M186 30V46C186 79 144 88 144 110C144 132 186 141 186 174V190',fill:'none',stroke:'#e6c38b','stroke-width':3,'stroke-linecap':'round',class:'hg-sand-glass'},svg);
    el('rect',{x:78,y:18,width:124,height:12,rx:6,fill:'#e6c38b'},svg);
    el('rect',{x:78,y:190,width:124,height:12,rx:6,fill:'#e6c38b'},svg);
    wrap.append(svg);
    const fall=document.createElement('span');fall.className='hg-sand-falling';
    for(let i=0;i<4;i++)fall.append(document.createElement('i'));
    wrap.append(fall);
    return {wrap,svg,topCut,botCut,mound,stream,idx:-1,turning:false};
  }
  function paint(g,gone){
    // The bulbs narrow to the neck, so a level falls fast at first and rises slowly at the end.
    const top=NECK-(NECK-TOP)*Math.sqrt(1-gone),bot=FLOOR-(FLOOR-HEAP)*(1-Math.sqrt(1-gone));
    g.topCut.setAttribute('y',top.toFixed(2));g.topCut.setAttribute('height',Math.max(0,NECK+2-top).toFixed(2));
    g.botCut.setAttribute('y',bot.toFixed(2));g.botCut.setAttribute('height',Math.max(0,FLOOR+2-bot).toFixed(2));
    const peak=Math.min(7,gone*60),half=Math.min(22,6+gone*40);
    g.mound.setAttribute('d',gone>0.002?'M'+(140-half)+' '+(bot+.5)+'Q140 '+(bot-peak*2)+' '+(140+half)+' '+(bot+.5)+'Z':'');
    const running=gone<.999;
    g.stream.setAttribute('y2',(running?bot-peak:NECK).toFixed(2));
    g.wrap.style.setProperty('--hg-fall',running?((bot-peak-NECK)/220*100).toFixed(2):'0');
  }
  function sync(){
    const g=glass;if(!g||!g.wrap.isConnected||g.turning)return;
    const w=week();if(!w)return;
    if(g.idx>=0&&w.idx!==g.idx){turn(w);return;}
    g.idx=w.idx;paint(g,w.gone);
    if(seen!==w.idx){seen=w.idx;writeSeen(w.idx);}
  }
  // The week has turned: glow, flip the glass, and start the new week full at the top.
  function turn(w){
    const g=glass;if(!g)return;
    g.turning=true;paint(g,1);
    if(still()){g.wrap.dataset.turn='still';done();setTimeout(()=>{if(g.wrap.dataset.turn==='still')delete g.wrap.dataset.turn;},2600);return;}
    g.wrap.dataset.turn='glow';
    setTimeout(()=>{if(g===glass)g.wrap.dataset.turn='flip';},600);
    setTimeout(()=>{if(g!==glass)return;g.wrap.dataset.turn='after';done();},1400);
    setTimeout(()=>{if(g.wrap.dataset.turn==='after')delete g.wrap.dataset.turn;},2400);
    function done(){g.turning=false;g.idx=w.idx;g.wrap.dataset.mark=marked(w.idx)?'on':'';paint(g,w.gone);seen=w.idx;writeSeen(w.idx);}
  }
  function run(){
    clearInterval(timer);timer=0;
    if(document.hidden||!glass?.wrap.isConnected)return;
    sync();timer=setInterval(sync,60000);
  }
  function mount(){
    io?.disconnect();io=null;
    const art=document.querySelector('#app .hourglass-opening:is([data-opening="weeks"],[data-opening="reckon"]) svg.hourglass-title-art');
    if(!art){glass=null;run();return;}
    const g=build(),w=week();
    art.replaceWith(g.wrap);glass=g;
    if(!w){run();return;}
    g.wrap.dataset.mark=marked(w.idx)?'on':'';
    const last=seen>=0?seen:readSeen();
    const preview=/[?&]sandturn=1\b/.test(location.search);
    if((Number.isFinite(last)&&last>=0&&last<w.idx)||preview){
      // First look in a new week: show last week run out, then turn it over.
      g.idx=Math.max(0,w.idx-1);g.turning=true;paint(g,1);
      setTimeout(()=>{if(glass===g&&g.wrap.isConnected)turn(week()||w);},700);
    }else{g.idx=w.idx;paint(g,w.gone);seen=w.idx;writeSeen(w.idx);}
    if(window.IntersectionObserver){io=new IntersectionObserver(e=>{if(e[0].isIntersecting)delete g.wrap.dataset.away;else g.wrap.dataset.away='';});io.observe(g.wrap);}
    run();
  }
  function start(){
    if(typeof render!=='function'||typeof weekIndexOf!=='function')return;
    if(source){const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('hourglass-sand.css?v=85e8a7891296',source).href;document.head.appendChild(css);}
    const previous=render;
    render=function(){previous.apply(this,arguments);mount();};
    document.addEventListener('visibilitychange',run);
    window.addEventListener('pageshow',run);
    window.addEventListener('pagehide',()=>{clearInterval(timer);timer=0;});
    window.HourglassSand=Object.freeze({week,sync});
    mount();
  }
  const source=document.currentScript?.src;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
