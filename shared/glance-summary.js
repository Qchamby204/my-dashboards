(function(root){
'use strict';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const base=['Run / Work Out','Supplements','Meditation','Read','YouTube Strategy','Communication Drill','Chambers Wealth','Prep For Next Day','Household Chore','Money Check-In','No Social Media','Walk Hud','August’s Development'];
const retired=new Set(['LinkedIn Strategy','Board Work','Screen Discipline','Sleep']);
const date=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function parse(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return null;const d=new Date(s+'T00:00:00');return Number.isFinite(+d)&&date(d)===s?d:null}
function read(storage,key){try{const raw=storage.getItem(key);return raw===null?undefined:JSON.parse(raw)}catch{return null}}
function hourglass(storage,now){
 const s=read(storage,'hourglass:v1');if(!object(s))return null;const birth=parse(s.birth);if(!birth||birth>now)return null;
 const end=new Date(birth);end.setFullYear(end.getFullYear()+Math.round(Math.max(1,Number(s.healthyAge)||90)));if(!Number.isFinite(+end))return null;
 return {days:Array.from({length:90},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i);const age=(d-birth)/(365.2425*86400000)+.002;const raw=(d-birth)/(end-birth);return {date:date(d),weeks:Math.round(Math.max(0,(end-d)/604800000)),week:Math.max(1,Math.min(52,Math.floor((age-Math.floor(age))*52)+1)),percent:Number.isFinite(raw)?Math.max(0,Math.min(100,Math.round(raw*100))):0}})};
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
