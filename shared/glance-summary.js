(function(root){
'use strict';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const base=['Run / Work Out','Supplements','Meditation','Read','YouTube Strategy','Communication Drill','Chambers Wealth','Prep For Next Day','Household Chore','Money Check-In','No Social Media','Walk Hud','August’s Development'];
const retired=new Set(['LinkedIn Strategy','Board Work','Screen Discipline','Sleep','No Social Media','Chambers Wealth','YouTube Strategy']);
const date=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function parse(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return null;const d=new Date(s+'T00:00:00');return Number.isFinite(+d)&&date(d)===s?d:null}
function read(storage,key){try{const raw=storage.getItem(key);return raw===null?undefined:JSON.parse(raw)}catch{return null}}
// The same saved horizon, dates and monthly compound-growth math as The Hourglass.
function horizonMarks(s,birth,end,now){
 const today=date(now),last=date(end),marks=[];
 const clean=v=>Array.from(String(v||'Milestone').replace(/[\x00-\x1f\x7f]/g,' ').trim()||'Milestone').slice(0,42).join('');
 function add(d,label,kind){const key=date(d);if(Number.isFinite(+d)&&key>=today&&key<=last)marks.push({date:key,label:clean(label),kind});}
 for(const m of Array.isArray(s.milestones)?s.milestones:[]){
  if(!object(m))continue;const d=parse(m.date);if(!d)continue;
  add(d,m.label,'milestone');
 }
 const retire=new Date(birth),retireAge=Math.max(0,Number(s.retireAge)||50);retire.setFullYear(retire.getFullYear()+Math.round(retireAge));add(retire,'Retire at '+retireAge,'retire');
 const F=object(s.fin)?s.fin:{},cur=Number(F.currentAUM)||0,target=Number(F.target)||0,pace=Number(F.pace)||0,growth=Number(F.growthPct)||0;
 const monthly=F.paceUnit==='week'?pace*52.1775/12:pace,g=Math.pow(1+growth/100,1/12)-1;
 if([cur,target,monthly,g].every(Number.isFinite)&&target>cur&&(cur>0||monthly>0)){
  let aum=cur,months=0;while(aum<target&&months<1200){aum=aum*(1+g)+monthly;months++}
  if(aum>=target&&Number.isFinite(aum)){
   const d=new Date(now);d.setMonth(d.getMonth()+months);const amount=target>=1e6?'$'+(target/1e6).toFixed(target>=1e7?0:1)+'M':target>=1e3?'$'+Math.round(target/1e3)+'K':'$'+Math.round(target);add(d,'Book '+amount+' (est.)','book');
  }
 }
 // Two nearest personal dates plus dedicated book/retirement anchors; no current AUM, growth rate, pace or birth date.
 const personal=marks.filter(m=>m.kind==='milestone').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,2);
 return [...personal,...marks.filter(m=>m.kind!=='milestone')].sort((a,b)=>a.date.localeCompare(b.date));
}
// Display-only business projections, using the same saved settings and grid cutoff as The Climb.
function businessPlan(s,birth,end,now){
 const F=object(s.fin)?s.fin:null;if(!F)return null;
 const finite=(v,def)=>v===''||v==null||!Number.isFinite(+v)?def:+v;
 const money=v=>Number.isFinite(v)&&v>=0&&v<=1e12?Math.round(v):null;
 const cur=finite(F.currentAUM,0),pace=finite(F.pace,0),target=finite(F.target,0),growth=finite(F.growthPct,0);
 const monthly=F.paceUnit==='week'?pace*52.1775/12:pace,g=Math.pow(1+growth/100,1/12)-1;
 const monthlyAum=F.pace===''||F.pace==null?null:money(monthly);
 const fee=finite(F.feePct,1)/100,brk=finite(F.gridBreak,650000),rate=finite(F.gridHigh,45),lo=finite(F.gridLow,35);
 const configured=(cur>0||monthly>0)&&[cur,monthly,g].every(Number.isFinite)&&cur>=0&&monthly>=0;
 const threshold=fee>0?money(brk/fee):null;
 function at(m){return date(new Date(now.getFullYear(),now.getMonth()+m,now.getDate()))}
 function cross(level,cap,thresholdTest){
  if(!configured)return {status:'unconfigured',date:null};
  let aum=cur;
  for(let m=0;m<=cap;m++){
   if(thresholdTest(aum))return {status:m?'projected':'reached',date:m?at(m):null};
   aum=aum*(1+g)+monthly;if(!Number.isFinite(aum))break;
  }
  return {status:'not-projected',date:null};
 }
 let book=null,grid=null;
 if(target>0&&money(target)!==null){const b=cross(target,1200,a=>a>=target);if(b.date&&b.date>date(end)){b.status='not-projected';b.date=null}book={target:money(target),...b}}
 if(rate>lo&&rate<=100&&threshold!==null&&brk>0){
  // climbPath uses a bounded timeline based on retirement, target date and planning horizon.
  let tm=null,aum=cur;
  if(configured&&target>cur)for(let k=1;k<=600;k++){aum=aum*(1+g)+monthly;if(aum>=target){tm=k;break}}
  const retire=new Date(birth);retire.setFullYear(retire.getFullYear()+Math.round(Math.max(0,Number(s.retireAge)||50)));
  const toRetire=Math.round((retire-now)/(365.2425*86400000)*12);
  const age=(now-birth)/(365.2425*86400000);
  const cap=Math.min(Math.max(60,toRetire+12,tm!==null?tm+24:0),Math.max(12,Math.round((Math.max(1,Number(s.healthyAge)||90)-age)*12)),600);
  grid={rate:Math.round(rate*10)/10,threshold,mode:F.gridMode==='marginal'?'marginal':'whole',...cross(threshold,cap,a=>a*fee>=brk)};
 }
 return {monthlyAum,grid,book};
}
function hourglass(storage,now){
 const s=read(storage,'hourglass:v1');if(!object(s))return null;const birth=parse(s.birth);if(!birth||birth>now)return null;
 const end=new Date(birth);end.setFullYear(end.getFullYear()+Math.round(Math.max(1,Number(s.healthyAge)||90)));if(!Number.isFinite(+end))return null;
 return {business:businessPlan(s,birth,end,now),marks:horizonMarks(s,birth,end,now),days:Array.from({length:90},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i);const age=(d-birth)/(365.2425*86400000)+.002;const raw=(d-birth)/(end-birth);return {date:date(d),weeks:Math.round(Math.max(0,(end-d)/604800000)),week:Math.max(1,Math.min(52,Math.floor((age-Math.floor(age))*52)+1)),percent:Number.isFinite(raw)?Math.max(0,Math.min(100,Math.round(raw*100))):0}})};
}
function ledger(storage,now){
 const days=read(storage,'lifeledger:v2'),m=read(storage,'lifeledger:model:v1');
 if(days!==undefined&&!Array.isArray(days)||m!==undefined&&!object(m)||m&&(m.hidden!==undefined&&!object(m.hidden)||m.added!==undefined&&!Array.isArray(m.added)))return null;
 if(days===undefined&&m===undefined)return null;
 const hidden=Object.assign(Object.create(null),m?.hidden||{});if(Object.hasOwn(hidden,'Post Content'))hidden['YouTube Strategy']=hidden['Post Content'];
 const keys=[...new Set([...base,...(m?.added||[]).filter(a=>object(a)&&typeof a.key==='string'&&a.key).map(a=>a.key)])].filter(h=>!retired.has(h)&&!hidden[h]);
 const record=days?.find(d=>object(d)&&d.date===date(now)),units=object(record?.units)?record.units:{};
 return {done:keys.filter(h=>h==='YouTube Strategy'&&Object.hasOwn(units,'Post Content')?(Number(units[h])||0)+(Number(units['Post Content'])||0)>0:Number(units[h])>0).length,total:keys.length};
}
function forge(storage,now){
 const s=read(storage,'forge:sessions:v2');if(!Array.isArray(s))return null;
 const monday=new Date(now);monday.setDate(now.getDate()-(now.getDay()+6)%7);const today=date(now),start=date(monday);
 const dates=s.filter(x=>object(x)&&parse(x.date)&&x.date<=today).map(x=>x.date).sort();
 return {count:dates.filter(x=>x>=start).length,days:Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(d.getDate()+i);return dates.includes(date(d))}),weekStart:start,last:dates.at(-1)||null};
}
function snapshot(kind,storage,now=new Date()){const fn={hourglass,ledger,forge}[kind];if(!fn)return null;const data=fn(storage,now);return data===null?null:{v:1,date:date(now),updatedAt:now.toISOString(),data};}
root.GlanceSummary={snapshot};
})(typeof globalThis!=='undefined'?globalThis:this);
