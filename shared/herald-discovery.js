/* Public source metadata comes in. The Vault and editing choices never go to the collector. */
(()=>{
  'use strict';
  // Editorial prompts only. A title can suggest a question, never a finding or a view count.
  function discoveryAngle(title){
    if(typeof title!=='string')return null;
    const t=title.slice(0,700).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
      .replace(/\bu\.s\.(?:a\.)?/g,' us ').replace(/[^a-z0-9]+/g,' ').trim();
    if(!t||/\b(?:401 k|401k|529 plan|hsa|federal reserve|fed funds rate|us investors|us citizens|american investors|us election|parliamentary secretary|minister of finance|schedule for policy|financial advisors|advisor founders|your firm|firm s tax planning|bond issuance|auction results|politics|political|donald trump|prime minister|briefing session|funding announcement|call for proposals|requests for proposals|news release announcing|403 b|403b|roth|iras?|irs|social security|medicare|medicaid|us taxes|us retirement|american retirees|hmrc|isas?|australian super|campaign trail|elections?|media advisories|media advisory|avis aux medias|photo op|technical briefing|press conference|news conference|speaking notes|opening statements?|nomination|appointment|job posting|court sentences|sentenced|minister to|minister will|celebrates|honours|podcast trailer)\b/.test(t))return null;
    const retirement='Canadians preparing to retire',owner='Incorporated professionals and business owners',family='Canadian families planning a transfer of wealth',investor='Canadians managing a long-term portfolio';
    const idea=(topic,audience,question,why,add,change,pushback)=>({topic,audience,question,why,add,change,pushback});
    if(/\b(?:salary (?:from your corporation|or dividends?|vs dividends?)|pay yourself|shareholder loans?)\b/.test(t))
      return idea('Business',owner,'How much do I need to take out of my company to cover my life at home?',
        'An owner has two budgets and one spending decision.','List monthly household needs and irregular business expenses.','Start with the amount needed at home and work backwards.','What changes if the business has a slow quarter?');
    if(/\b(?:which (?:account|should you withdraw)|withdraw(?:al)? (?:from|order)|drawdown order|withdrawals? in retirement)\b/.test(t))
      return idea('Retirement',retirement,'Which account should cover my first year of retirement?',
        'A single year is easier to picture than a lifetime of withdrawals.','Put regular deposits beside the bills they need to cover.','Compare two possible withdrawal orders for the same household.','What happens if an unexpected expense comes up in the second year?');
    if(/\b(?:pay less tax in retirement|retirement tax|taxes in retirement|year end tax bill)\b/.test(t))
      return idea('Tax',retirement,'What would I check before making one more withdrawal in December?',
        'A withdrawal can look different alongside a full year of income.','Gather income already received and payments still due.','Compare two dates for funding the same purchase.','What else might change next year?');
    if(/\b(?:business succession|succession planning for business|sell(?:ing)? (?:a|my|your|the) (?:business|practice|company)|business sale|business exit|selling a company|transfert d entreprise)\b/.test(t))
      return idea('Business',owner,'Could I retire if part of the sale price comes later?',
        'A buyer’s offer can feel like a retirement number.','Draw a timeline of closing proceeds and later payments.','Build the spending plan around cash received at closing.','What if the next payment arrives late?');
    if(/\b(?:incorporated|excess cash in your corporation|corporation s year end|holdco|opco|private corporation|corporate (?:class|investing|investments?|tax|portfolio|savings)|professional corporations?|corporate investments|investing (?:in|inside|through|within) (?:your |a |my )?(?:business|corporation|company)|passive income (?:in|inside) (?:a |your )?corporation|salary (?:or|vs|versus|and) dividends?|dividends? (?:or|vs|versus) salary|business owners?|small business tax|societe de gestion)\b/.test(t))
      return idea('Business',owner,'How much of the cash in my company is actually available to invest?',
        'The bank balance can look like spare money.','List payroll, tax instalments and planned purchases by due date.','Show the business and household calendars together.','Which bills would still be due if revenue slowed?');
    if(/\b(?:power of attorney|powers of attorney|incapacity|procuration|mandat de protection)\b/.test(t))
      return idea('Estate',family,'Who could pay my bills if I couldn’t manage them tomorrow?',
        'A missed payment makes a distant concern feel immediate.','Map an upcoming bill to the person who could handle it.','Start with a debit date and work backwards to the paperwork.','Can that person find the documents and confirm their authority?');
    if(/\b(?:cottage|vacation property|family cabin|chalet)\b/.test(t)&&/\b(?:tax|inherit\w*|estate|gains?|sell|sale|transfer|passing|kids|children|succession)\b/.test(t))
      return idea('Estate',family,'Who will pay the upkeep if our children inherit the cottage?',
        'Sharing a property can mean sharing very different budgets.','Include insurance, maintenance and major repairs.','Start with the family’s annual budget and use plans.','Would equal ownership still feel fair if one child rarely visits?');
    if(/\b(?:estate planning|estate plan|estates|estate tax|inheritance|inheriting|inherited|beneficiar(?:y|ies)|executors?|probate|wills|family trusts?|estate freeze|estate transfers?|leaving a legacy|planification successorale|heritage|testament)\b/.test(t))
      return idea('Estate',family,'Will my executor have cash when the estate’s bills come due?',
        'A valuable estate can still raise a practical cash question.','List likely expenses and when funds might be accessible.','Walk through the first bills the executor could receive.','Which assets might take time or permission to sell?');
    if(/\b(?:oas|old age security|clawbacks?|pension de la securite de la vieillesse)\b/.test(t))
      return idea('Retirement','Canadians reviewing Old Age Security and other income','Could a one-time withdrawal change my Old Age Security payments?',
        'A single large expense can raise questions about future income.','Put the expense, withdrawal and benefit dates on one page.','Compare two ways to fund the same purchase.','What would each choice leave after tax and any benefit changes?');
    if(/\b(?:cpp|canada pension plan|regime de pensions du canada)\b/.test(t))
      return idea('Retirement',retirement,'If I wait to start CPP, what pays my bills in the meantime?',
        'A larger future payment can be easier to picture than the wait.','Map the gap between the last paycheque and the first pension payment.','Compare two start dates using the same household budget.','How would the plan hold up if investments fell during the wait?');
    if(/\b(?:rrifs?|ferr|registered retirement income funds?|rrsp meltdown|rrsp drawdown|rrsp withdrawals?|draw down your rrsp|melt down your rrsp)\b/.test(t))
      return idea('Retirement','Canadians drawing income from registered savings','What if my retirement account pays out more than I need to spend?',
        'An account withdrawal and a household budget can point to different amounts.','Separate tax, spending and money available to reinvest.','Follow a withdrawal from the account to the family budget.','Does taking money out mean it all needs to be spent?');
    if(/\b(?:pensions?|commuted value|defined benefit|annuit(?:y|ies)|rente viagere|regime de retraite)\b/.test(t))
      return idea('Retirement','Couples weighing retirement income options','How much household income would continue if one of us died first?',
        'A monthly pension quote can leave a partner’s budget out of view.','List each income source and check the survivor terms.','Compare the household budget before and after a death.','Which shared expenses would stay much the same?');
    if(/\b(?:sequence (?:of returns? )?risk|market crash|bear market|market downturn|market volatility)\b/.test(t)&&/\b(?:retire\w*|withdrawals?|drawdown)\b/.test(t))
      return idea('Retirement',retirement,'What would I sell if markets fell just as I retired?',
        'A falling balance feels different when it also funds groceries.','List the next bills and sources of cash outside the portfolio.','Compare the same spending plan with different timings for a decline.','Which expenses could wait and which would still need funding?');
    if(/\b(?:retirement spending|withdrawal rates?|safe withdrawal|decumulation|retirement income|retirement paycheque|drawdown strategy|retraite decaissement)\b/.test(t))
      return idea('Retirement',retirement,'Could I give myself a steady paycheque from an uneven portfolio?',
        'Replacing a regular deposit is a concrete retirement decision.','Separate essential bills from flexible purchases.','Start with monthly spending and work back to withdrawals.','What would change in an expensive year?');
    if(/\b(?:retire|retiring|retired|retirement|retirees?|retraite|financial independence)\b/.test(t))
      return idea('Retirement',retirement,'What changes in my budget the month I stop working?',
        'A retirement date puts an immediate deadline on the household budget.','Include expenses that arrive only once a year.','Compare the last working month with the first retired month.','Which costs could rise even as commuting disappears?');
    if(/\b(?:asset location|tax efficient invest\w*|tax efficiency|taxable accounts?|non registered accounts?)\b/.test(t))
      return idea('Tax',investor,'Which investments belong in which accounts?',
        'A family can own the same mix of investments in several ways.','Include account room, withdrawal dates and access to cash.','Hold the overall investment mix steady while changing account placement.','Would the arrangement still work if cash were needed sooner?');
    if(/\b(?:rrsps?|tfsas?|reer|celi|registered retirement savings plans?|tax free savings accounts?)\b/.test(t))
      return idea('Tax','Canadians deciding where to save their next paycheque','When might I need the money I’m about to put in an RRSP or TFSA?',
        'An account choice can feel different when the money has a job.','Check available room and the likely withdrawal date.','Compare the same savings goal in each account.','How would an earlier withdrawal change the comparison?');
    if(/\b(?:capital gains?|tax loss (?:selling|harvesting)|gains en capital)\b/.test(t))
      return idea('Tax',investor,'How much should I set aside if I sell an investment at a gain?',
        'A sale price can look like money ready to spend.','Gather the purchase record, selling costs and account type.','Work from expected proceeds to cash available after tax.','Would a different sale date change the decision or just the timing?');
    if(/\b(?:tax instalments?|income tax|tax returns?|tax season|tax credits?|tax deductions?|tax planning|tax tips?|tax refunds?|tax filing|tax changes|year end tax|impot sur le revenu|declaration de revenus)\b/.test(t))
      return idea('Tax','Canadians preparing for a tax planning conversation','Which changes in my life should I flag before filing my taxes?',
        'A new job, move or retirement can make last year’s checklist feel incomplete.','Match each change with records to gather.','Start with a calendar of events instead of a pile of slips.','Which questions need an answer before the year ends?');
    if(/\b(?:mortgage|mortgages|hypotheque|policy interest rate|policy rate|overnight rate|interest rates?|rate (?:hike|cut|decision)|key rate|taux directeur)\b/.test(t))
      return idea('Investing','Canadians balancing mortgage payments and savings','What would a different mortgage payment mean for my savings plan?',
        'A rate headline becomes personal when a renewal date is near.','Check the loan terms, renewal date and current savings deposits.','Compare two payment scenarios using the same income.','When would the change actually reach this household’s budget?');
    if(/\b(?:bonds?|fixed income|gics?|bond yields?|treasury bills?|cash wedge|cash reserves?|revenu fixe)\b/.test(t))
      return idea('Investing',investor,'Will my savings be available when the next big bill arrives?',
        'A quoted yield is easy to compare. Access to cash takes more thought.','Match each planned expense to a maturity or available balance.','Compare cash access alongside the quoted return.','What happens if the expense arrives early?');
    if(/\b(?:inflation|consumer price index|indice des prix a la consommation|purchasing power|cost of living)\b/.test(t))
      return idea('Investing','Canadians updating a long-term household budget','How closely does the inflation headline match my own spending?',
        'The monthly grocery bill may feel different from the national figure.','List the biggest categories in the household budget.','Compare a year of actual bills with the published measure.','Which price changes would alter a long-term plan?');
    if(/\b(?:market tim\w*|timing the market|behavio[u]?ral finance|investor behavio[u]?r|panic selling|market volatility|stock market crash|bear market|investing mistakes|investor mistakes|market downturn|emotional investing|tsx|market predictions?)\b/.test(t))
      return idea('Investing',investor,'What would have to change for me to sell during a market decline?',
        'The urge to act can arrive before a clear reason to act.','Write down the original purpose and the next withdrawal date.','Contrast a change in market prices with a change in household needs.','Would the decision be the same without today’s headline?');
    if(/\b(?:investment fees|fund fees|management fees|advisor fees|advice fees|cost of advice)\b/.test(t))
      return idea('Investing',investor,'What am I paying for across all my investment accounts?',
        'Several small charges can be hard to see together.','Group fees by service, account and dollar amount.','Read a full year of statements alongside the service agreement.','Which costs might already be included in another figure?');
    if(/\b(?:diversif\w*|concentration risk|home bias|asset allocation|etfs?|index funds?|investing|portfolios?|equities|stock picking|dividends?|global stocks|stock market|international stocks|rebalanc\w*)\b/.test(t))
      return idea('Investing',investor,'How much of my portfolio depends on the same companies?',
        'Different fund names can make overlap easy to miss.','Compare the underlying holdings across accounts.','Group the investments by company and industry.','Would adding another fund change the risks I already own?');
    return null;
  }

  const day=86400000;
  const kinds={video:'YouTube',podcast:'Podcast',update:'Public update',own:'Your Vault'};
  const validCount=x=>Number.isSafeInteger(x)&&x>=0;
  const shown=x=>x.toLocaleString('en-CA');
  function safeSource(raw){
    try{
      const u=new URL(raw);
      return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/(^|\.)(youtube\.com|canada\.ca|bankofcanada\.ca|retiringcanada\.ca|libsyn\.com|rationalreminder\.ca|podbean\.com|moneyscope\.ca|canadianretirementroadmap\.com|patrickbriscoe\.ca|rss\.com|podcasts\.apple\.com)$/.test(u.hostname);
    }catch{return false;}
  }
  function candidate(row,compare){
    if(!row||!['video','podcast','update'].includes(row.kind)||!safeSource(row.url)||!/^[a-f0-9]{18}$/.test(row.id)||
       !Number.isFinite(Date.parse(row.date))||typeof row.source!=='string'||typeof row.title!=='string')return null;
    const {title,source,url,id,kind,date}=row;
    const views=kind==='video'&&validCount(row.views)?row.views:null;
    const history=views!==null&&Array.isArray(row.history)&&row.history.length===12&&row.history.every(validCount)?row.history.slice():[];
    const {mid,normal,status}=compare(views,'',history.join(' '));
    const outlier=status==='Outlier';
    const angle=discoveryAngle(title);
    if(!angle)return null;
    return {id,title,source,url,kind,date,views,history,mid,normal,outlier,angle,short:row.short===true};
  }
  // The performance test uses a full sample. Rank topic matches independently of missing view counts.
  function rank(snapshot,compare,now=Date.now()){
    const seen=new Set(),results=[];
    for(const raw of snapshot?.items||[]){
      const x=candidate(raw,compare);
      if(!x||seen.has(x.id)||Date.parse(x.date)>now+600000||now-Date.parse(x.date)>180*day)continue;
      seen.add(x.id);results.push(x);
    }
    return results.sort((a,b)=>Number(b.outlier)-Number(a.outlier)||
      (a.outlier?b.normal-a.normal:0)||Date.parse(b.date)-Date.parse(a.date));
  }
  function shortlist(items){
    const used=new Set(),topics=new Set(),first=[],rest=[];
    for(const row of items){
      const {topic,question}=row.angle;
      if(used.has(question))continue;
      used.add(question);
      (topics.has(topic)&&!row.outlier?rest:first).push(row);topics.add(topic);
    }
    return first.concat(rest);
  }
  function wins(videos,benchmark,now=Date.now()){
    const found=[];
    for(const v of videos){
      if(!v.title)continue;
      const c=v.campaign||{};
      const best=Object.entries(c.trials||{}).map(([k,t])=>({
        ...benchmark(c.baseline,t.recheck?'':t.views,t.posted,now),opening:t.text||c.hooks?.[k]
      })).filter(x=>x.ratio>=3).sort((a,b)=>b.ratio-a.ratio)[0];
      const totals=[c.total2,c.total1,v.status==='published'?v.metrics?.leads:0];
      const i=totals.findIndex(t=>Number.isSafeInteger(Number(t))&&Number(t)>0);
      if(i<0&&!best)continue;
      const reason=[best?(globalThis.HeraldPerformance?.ratioLabel(best.ratio)||best.ratio.toFixed(2)+'×')+' your 20-trial median at 72 hours':'',i<0?'':(['Meetings booked','Qualified conversations','Leads recorded'][i]+' · '+Number(totals[i]))].filter(Boolean).join(' · ');
      const angle=discoveryAngle(v.title)||{topic:'Follow-up',audience:c.audience||'',
        question:'What’s the next decision after “'+v.title.slice(0,200)+'”?',
        why:'The earlier piece drew a response. Look for the next unanswered question.',
        add:'Include the follow-up question you heard most often, without client details.',
        change:'Use a new, clearly labelled hypothetical example.',pushback:'When would the original approach be a poor fit?'};
      found.push({id:'vault:'+v.id,kind:'own',source:'Your Vault',title:v.title,date:v.publishedDay||'',reason,angle,
        opening:best?.opening,lesson:best?.result,history:[],url:'',views:null});
    }
    return found.reverse();
  }
  function briefData(x,checked){
    const a=x.angle;
    return {title:a.question,topic:a.topic,creator:x.source,source:x.url||'',views:x.views==null?'':String(x.views),
      history:x.history.join(' '),discoveryId:x.id,discoveryTitle:x.title,discoveryScan:checked||'',
      audience:a.audience,why:a.why,add:a.add,change:a.change,pushback:a.pushback,evidence:''};
  }
  const api={discoveryAngle,rank,shortlist,wins,briefData};
  if(typeof document==='undefined'){globalThis.HeraldDiscovery=api;return;}
  const feed='https://raw.githubusercontent.com/Qchamby204/my-dashboards/herald-discovery-data/ideas.json';
  const fallback='shared/herald-ideas.json?v=0bbb9197295a';
  let data=null,busy=false,offline=false,active='picks',topic='',source='',limit=5,ui,visible=[],lastTry=0;
  const format=d=>new Date(d).toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'America/Winnipeg'});
  const pins=()=>Array.isArray(S.heraldIdeas)?S.heraldIdeas:[];
  const hidden=()=>Array.isArray(S.heraldHidden)?S.heraldHidden:[];
  const lookup=x=>S.videos.find(v=>v.campaign?.discoveryId===x.id);
  const btn=(key,label,index='',style='',attrs='')=>'<button type="button" data-idea="'+key+'" data-at="'+index+'" class="hc-btn '+style+'" '+attrs+'>'+esc(label)+'</button>';
  async function read(url){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500);
    try{
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!response.ok)throw Error();
      const scan=await response.json();
      if(scan?.schema!==1||!Number.isFinite(Date.parse(scan.checked))||!Array.isArray(scan.feeds)||!scan.feeds.length||
        !Array.isArray(scan.items)||!scan.items.length||scan.items.length>1200||!scan.items.every(x=>x&&safeSource(x.url)))throw Error();
      return scan;
    }finally{clearTimeout(timer);}
  }
  function reset(){
    active='picks';source='';topic='';limit=5;
  }
  function preview(compare){
    ui={...ui,compare};
    if(!busy&&(!lastTry||Date.now()-lastTry>15*60000))queueMicrotask(refresh);
    if(!data)return '<strong>Find ideas</strong><small>Browse new sources and your past wins</small>';
    const picks=shortlist(rank(data,compare).filter(x=>!hidden().includes(x.id)));
    const pick=picks[0];
    const badge=pick?.outlier?pick.normal.toFixed(2)+'× median':picks.length+' ideas';
    return '<strong>Find ideas</strong><span>'+esc(badge)+(offline?' · Backup':'')+'</span><small>'+
      esc(pick?.angle.question||'Browse saved ideas and your past wins')+'</small>';
  }
  async function refresh(){
    if(busy)return;
    busy=true;lastTry=Date.now();redraw();
    try{
      const fresh=await read(feed);
      if(!data||Date.parse(fresh.checked)>=Date.parse(data.checked))data=fresh;
      offline=false;
    }catch{
      offline=true;
      if(!data)try{data=await read(fallback);}catch{/* Saved ideas and local results still work. */}
     }finally{
      busy=false;redraw();
      const link=document.querySelector('.hd-link');
      if(link)link.innerHTML=preview(ui.compare);
    }
  }


  function card(x,i){
    const {disclosure,note,link,actions}=ui,a=x.angle;
    const saved=pins().some(p=>p.id===x.id),muted=hidden().includes(x.id),existing=lookup(x);
    const meta=x.kind==='own'?x.reason:[kinds[x.kind],x.source,format(x.date)].join(' · ');
    const original=active==='all'||active==='hidden'?note(a.why):x.kind==='own'?note(x.title)+(x.opening?note('Opening · '+x.opening):'')+(x.lesson?note(x.lesson):''):
      link(x.url,x.title);
    const proof=x.kind!=='video'?'':x.normal!=null?
      note(shown(x.views)+' views ÷ '+shown(x.mid)+' median views. The previous 12 '+(x.short?'Shorts':'videos')+' on this channel, newest first, had '+x.history.map(shown).join(' · ')+ ' views.'):
      note((x.views==null?'Views unavailable.':shown(x.views)+' views.')+' No complete comparison yet. Add counts in the brief if you have them.');
    const explanation='<div class="hd-source">'+original+proof+(x.checked?note('Saved from the '+format(x.checked)+' scan.'):'')+'</div>'+
      '<dl>'+[['Audience',a.audience],['Add',a.add],['Change',a.change],['Push back',a.pushback]].filter(([,v])=>v).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+
      (x.kind==='own'?'':actions(btn(muted?'restore':'hide',muted?'Show again':'Hide this source item',i)));
    const label=x.outlier?'Outlier · '+x.normal.toFixed(2)+'× median':x.normal!=null?(x.normal>=9.995?'Under 10':x.normal.toFixed(2))+'× median':x.kind==='video'?'Topic match':kinds[x.kind];
    return '<article class="hc-box'+(x.outlier?' hd-top':'')+'">'+
      '<div class="hd-meta"><strong>'+esc(a.topic)+'</strong><span>'+esc(label)+'</span></div>'+
      (existing?'<div class="hd-stage">In Campaigns · '+esc(existing.status)+'</div>':'')+
      '<h2>'+esc(a.question)+'</h2><div class="hd-credit">'+esc(meta)+'</div>'+
      (active==='all'||active==='hidden'?link(x.url,x.title):note(a.why))+disclosure(x.kind==='own'?'Review the result':'Source and angle',explanation)+
      actions(btn('build',existing?'Open campaign':'Start campaign',i,'hc-primary'),x.kind==='own'||muted?'':btn(saved?'remove':'save',saved?'Unsave':'Save',i))+'</article>';
  }
  function panel(){
    const {disclosure,note}=ui;
    const all=rank(data,ui.compare),matches=all.filter(x=>!hidden().includes(x.id));
    const own=wins(S.videos,ui.benchmark);
    const saved=pins().filter(x=>x?.angle&&safeSource(x.url));
    const choices={picks:shortlist(matches),outliers:matches.filter(x=>x.outlier),own,saved,all:matches,hidden:all.filter(x=>hidden().includes(x.id))};
    const options=[['picks','Picks'],['outliers','Outliers'],['own','Your wins'],['saved','Saved']];
    const nav='<nav class="hc-nav" aria-label="Idea lists">'+options.map(([k,t])=>btn(k,t,'','','aria-pressed="'+(active===k)+'"')).join('')+'</nav>';
    const current=choices[active];
    const sources=[...new Set(current.map(x=>x.source))].sort();
    if(!sources.includes(source))source='';
    const within=current.filter(x=>!source||x.source===source);
    const topics=[...new Set(within.map(x=>x.angle.topic))].sort();
    if(!topics.includes(topic))topic='';
    const filtered=within.filter(x=>!topic||x.angle.topic===topic);
    visible=filtered.slice(0,limit);
    const live=data?.feeds.filter(f=>f.status==='ok').length||0;
    const age=data&&Date.now()-Date.parse(data.checked)>5*day;
    const stamp=busy?'Checking sources…':data?format(data.checked)+' · '+live+'/'+data.feeds.length+' feeds':'Scan unavailable';
    const top='<div class="hd-tools"><div role="status">'+esc(stamp)+'</div>'+btn('refresh','Refresh','','',busy?'disabled':'')+'</div>';
    const sourceList=data?'<div class="hd-feeds">'+data.feeds.map(f=>'<div><span>'+esc(f.name)+'</span><strong>'+esc(f.count?f.count+' links':'Unavailable')+'</strong></div>').join('')+'</div>':'';
    const help=disclosure('How Herald finds ideas',
      note('Public feeds run on Mondays and Thursdays. Refresh checks for a newer scan. The shortlist matches titles from the past 180 days to client questions and groups similar ideas. Outliers come first, followed by a mix of planning topics.')+
      note('An outlier needs 10× the median views of the same channel’s 12 previous uploads in the same format. Counts are a snapshot and videos can be different ages. Add followers in the brief for the separate 5× test.')+
      note('Treat each angle as a writing prompt. Read the original and verify any claims before recording.')+
      (data?note(data.items.length+' public links scanned. '+matches.length+' visible matches. '+all.filter(x=>x.normal!=null).length+' matched videos have a full comparison.'): '')+
      sourceList);
    const select=(name,label,values,current)=>'<label class="hc-field"><select id="hd-'+name+'" aria-label="Filter by '+name+'">'+['',...values].map(k=>'<option value="'+esc(k)+'"'+(k===current?' selected':'')+'>'+esc(k||label)+'</option>').join('')+'</select></label>';
    const count=({picks:'Picks',outliers:'Outliers',own:'Your wins',saved:'Saved',all:'All matches',hidden:'Hidden'})[active]+' · '+filtered.length;
    const optionsBar=active==='picks'||active==='all'||active==='hidden';
    const tools='<div class="hd-options">'+
      (active==='all'?select('source','All sources',sources,source):'')+
      (current.length?select('topic','All topics',topics,topic):'')+
      (optionsBar&&active!=='all'?btn('all','All matches ('+matches.length+')','','hd-text'):'')+
      (optionsBar&&active!=='hidden'&&choices.hidden.length?btn('hidden','Hidden ('+choices.hidden.length+')','','hd-text'):'')+
      (active!=='picks'?'<span>'+esc(count)+'</span>':'')+'</div>';
    const empty={picks:'No recent matches. You can still start a blank brief in Campaigns.',all:'No recent matches.',hidden:'No hidden matches from this scan.',outliers:'No matches reached 10× with a full comparison. Check Picks for client questions.',own:'Herald will bring back trials at 3× your normal after 72 hours, plus content with recorded leads, qualified conversations or meetings.',saved:'Use Save on any public idea to keep it here across scans.'};
    return nav+top+(age&&!busy?note('This scan is more than five days old. Check dates before using it.'): '')+
      (offline&&!busy?note(data?'Live feed unavailable. Showing a backup.':'Live feed unavailable. Saved ideas and results still work.'):'')+
      tools+'<div id="hd-list">'+(visible.map(card).join('')||ui.box('No ideas here yet',note(busy&&!data&&active!=='saved'&&active!=='own'?'Checking public feeds…':empty[active])))+'</div>'+
      (filtered.length>limit?ui.actions(btn('more','Show more')):'')+help;
  }
  function redraw(){
    const container=document.getElementById('hd-panel');
    if(!container)return;
    const expanded=new Set([...container.querySelectorAll('article')].flatMap((el,i)=>el.querySelector('details[open]')?[visible[i]?.id]:[]));
    const showHelp=container.querySelector(':scope > details[open]');
    container.innerHTML=panel();
    container.querySelectorAll('article').forEach((el,i)=>{if(expanded.has(visible[i]?.id))el.querySelector('details').open=true;});
    if(showHelp)container.querySelector(':scope > details').open=true;
  }
  function view(context){
    ui=context;
    if(!busy&&(!lastTry||Date.now()-lastTry>15*60000))queueMicrotask(refresh);
    return '<div id="hc">'+ui.head('Discovery','Find ideas','',ui.button('all','Campaigns','hc-inverse'))+
      '<div id="hd-panel">'+panel()+'</div></div>';
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='hd-source'){source=e.target.value;topic='';}
    else if(e.target.id==='hd-topic')topic=e.target.value;
    else return;
    limit=5;redraw();document.getElementById(e.target.id)?.focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{
    const control=e.target.closest?.('#hd-panel [data-idea]');
    if(!control)return;
    const key=control.dataset.idea,x=visible[Number(control.dataset.at)];
    if(key==='refresh')return refresh();
    if(key==='more'){limit+=5;return redraw();}
    if(['picks','own','outliers','all','hidden','saved'].includes(key)){
      reset();active=key;redraw();
      document.querySelector('#hd-panel nav')?.scrollIntoView({block:'nearest'});
      document.querySelector('#hd-panel nav [aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    }
    if(!x)return;
    if(key==='build'){
      const v=lookup(x);
      if(v)return ui.visit(v);
      return ui.make(briefData(x,x.kind==='own'?'':x.checked||data?.checked));
    }
    if(x.kind==='own')return;
    let msg;
    switch(key){
      case 'save':S.heraldIdeas=[{...x,checked:data.checked},...pins().filter(a=>a.id!==x.id)];msg='Idea saved.';break;
      case 'remove':S.heraldIdeas=pins().filter(a=>a.id!==x.id);msg='Removed from saved ideas.';break;
      case 'hide':S.heraldHidden=[...new Set([...hidden(),x.id])].slice(-500);msg='Hidden from picks.';break;
      case 'restore':S.heraldHidden=hidden().filter(id=>id!==x.id);msg='Restored to matches.';break;
      default:return;
    }
    if(save())toast(msg);
    redraw();
  });
  window.HeraldDiscovery=Object.freeze({...api,view,preview,reset});
})();

