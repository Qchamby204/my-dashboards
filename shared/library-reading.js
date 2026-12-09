/* Pure Library reading calculations. Dates are local calendar dates, not elapsed hours. */
(() => {
'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const validPages=n=>Number.isInteger(n)&&n>0&&n<=100000;
const validProgress=(value,total)=>validPages(total)&&Number.isInteger(value)&&value>=0&&value<=total;
function dayNumber(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const [y,m,d]=value.split('-').map(Number);if(y<1900||y>9999)return null;
 const ms=Date.UTC(y,m-1,d),date=new Date(ms);
 return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?ms/86400000:null;
}
const empty=()=>({pageCounts:{},pagesRead:{},goals:{}});
function normalize(raw,catalog,validScope){
 const out=empty();if(raw===undefined)return out;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid reading goals. Nothing has been replaced.');
 const ids=new Set(catalog.map(b=>b.id));
 for(const field of ['pageCounts','pagesRead','goals']){
  const values=raw[field]??{};
  if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Invalid reading records. Nothing has been replaced.');
  for(const [key,value] of Object.entries(values)){
   if(field==='goals'){
    if(!validScope(key)||dayNumber(value)===null)throw Error('Invalid reading deadline. Nothing has been replaced.');
   }else{
    if(!ids.has(key))continue;
    if(field==='pageCounts'?value!==null&&!validPages(value):!Number.isInteger(value)||value<0||value>100000)throw Error('Invalid page count. Nothing has been replaced.');
   }
   out[field][key]=value;
  }
 }
 // These fields stay optional so an ordinary edit preserves legacy backups.
 if(raw.list!==undefined){
  if(!Array.isArray(raw.list)||raw.list.length>5000||raw.list.some(id=>!ids.has(id))||new Set(raw.list).size!==raw.list.length)
   throw Error('Invalid reading list. Nothing has been replaced.');
  out.list=[...raw.list];
 }
 if(raw.readBy!==undefined){
  if(dayNumber(raw.readBy)===null)throw Error('Invalid reading list deadline. Nothing has been replaced.');
  out.readBy=raw.readBy;
 }
 if(raw.daily!==undefined){
  if(!raw.daily||typeof raw.daily!=='object'||Array.isArray(raw.daily))throw Error('Invalid daily reading log. Nothing has been replaced.');
  out.daily={};
  for(const [date,entries] of Object.entries(raw.daily)){
   if(dayNumber(date)===null||!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Invalid daily reading log. Nothing has been replaced.');
   out.daily[date]={};
   for(const [id,pages] of Object.entries(entries)){
    if(!ids.has(id))continue;
    if(!Number.isInteger(pages)||pages<0||pages>100000)throw Error('Invalid daily page count. Nothing has been replaced.');
    out.daily[date][id]=pages;
   }
  }
 }
 return out;
}
// Credit only newly logged pages. Re-saving a page is idempotent; corrections
// reduce today's credit without rewriting previous days or inventing old history.
function logProgress(reading,id,value,today){
 if(dayNumber(today)===null||!Number.isInteger(value)||value<0||value>100000)throw Error('Invalid reading progress.');
 const previous=reading.pagesRead[id]||0;
 if(value!==previous){
  reading.daily??={};reading.daily[today]??={};
  reading.daily[today][id]=Math.max(0,Math.min(value,(reading.daily[today][id]||0)+value-previous));
 }
 reading.pagesRead[id]=value;
}
function pageInfo(book,reading,references,seedBooks){
 if(own(reading.pageCounts,book.id))return {pages:reading.pageCounts[book.id],confirmed:reading.pageCounts[book.id]!==null,reference:null};
 const original=seedBooks.find(b=>b.id===book.id),ref=references[book.id];
 // Never attach the old title's reference count to a renamed/replaced catalogue record.
 if(original&&book.title===original.title&&book.author===original.author&&ref&&validPages(ref.pages)){
  if(ref.verifiedPdf===true)return {pages:ref.pages,confirmed:true,reference:null};
  return {pages:ref.pages,confirmed:false,reference:ref};
 }
 return {pages:null,confirmed:false,reference:null};
}
function summary(books,progress,reading,references,seedBooks,deadline,today){
 let total=0,read=0,unknown=0,unknownRemaining=0,estimated=0,skipped=0,todayRead=0;
 for(const book of books){
  if(progress[book.id]?.status==='skipped'){skipped++;continue;}
  const info=pageInfo(book,reading,references,seedBooks),done=progress[book.id]?.status==='done';
  if(!info.pages){unknown++;if(!done)unknownRemaining++;continue;}
  total+=info.pages;if(!info.confirmed)estimated++;
  const bookRead=done?info.pages:Math.min(info.pages,reading.pagesRead[book.id]||0);
  read+=bookRead;todayRead+=Math.min(bookRead,reading.daily?.[today]?.[book.id]||0);
 }
 const remaining=total-read,start=dayNumber(today),end=dayNumber(deadline);
 const days=start!==null&&end!==null?end-start+1:null;
 const todayTarget=days!==null&&days>0?Math.ceil((remaining+todayRead)/days):null;
 return {total,read,remaining,unknown,unknownRemaining,estimated,days,skipped,included:books.length-skipped,
  todayRead,todayTarget,todayRemaining:todayTarget===null?null:Math.max(0,todayTarget-todayRead),
  overdue:days!==null&&days<=0&&(remaining>0||unknownRemaining>0),
  complete:books.length-skipped>0&&remaining===0&&unknownRemaining===0,
  daily:days!==null&&days>0?Math.ceil(remaining/days):null};
}
// Allocate whole pages by cumulative progress, so days, calendar weeks,
// calendar months and book boundaries always agree, even across DST.
const dateAt=day=>new Date(day*86400000).toISOString().slice(0,10);
function periodBounds(day,unit){
 const d=new Date(day*86400000),y=d.getUTCFullYear(),m=d.getUTCMonth();
 if(unit==='month')return [Date.UTC(y,m,1)/86400000,Date.UTC(y,m+1,1)/86400000-1];
 if(unit==='week'){const monday=day-(d.getUTCDay()+6)%7;return [monday,monday+6];}
 return [day,day];
}
function plan(books,progress,reading,references,seedBooks,deadline,today){
 const r=summary(books,progress,reading,references,seedBooks,deadline,today);
 const start=dayNumber(today),end=dayNumber(deadline);
 const scheduled=r.days>0&&r.included>0&&!r.unknownRemaining;
 const baseline=r.remaining+r.todayRead;
 const dueBy=day=>day<start?0:Math.max(0,Math.ceil(baseline*(Math.min(end,day)-start+1)/r.days)-r.todayRead);
 const slot=offset=>dateAt(start+Math.floor((r.todayRead+offset)*r.days/baseline));
 let offset=0;
 const rows=books.map(book=>{
  const status=progress[book.id]?.status||'unread',info=pageInfo(book,reading,references,seedBooks);
  const read=status==='done'?info.pages:Math.min(info.pages||100000,reading.pagesRead[book.id]||0);
  const left=status==='skipped'||status==='done'?0:info.pages===null?null:info.pages-read;
  const row={book,status,...info,read,left,offset};
  if(scheduled&&left){row.from=slot(offset);row.to=slot(offset+left-1);}
  offset+=left||0;return row;
 });
 function period(unit,anchor=today){
  if(!scheduled)return null;
  const day=Math.min(end,Math.max(start,dayNumber(anchor)??start));
  const [lo,hi]=periodBounds(day,unit),first=Math.max(lo,start),last=Math.min(hi,end);
  const a=dueBy(first-1),b=dueBy(last),parts=[];
  for(const row of rows){
   if(!row.left)continue;
   const low=Math.max(0,a-row.offset),high=Math.min(row.left,b-row.offset);
   if(high>low)parts.push({book:row.book,from:row.read+low+1,to:row.read+high});
  }
  let logged=0;
  if(first===start){
   // Count numeric logs only. A status change alone never earns pages.
   const credits=new Map();
   for(let i=lo;i<=start;i++){
    const entries=reading.daily?.[dateAt(i)];
    if(entries)for(const [id,n] of Object.entries(entries))credits.set(id,(credits.get(id)||0)+n);
   }
   for(const row of rows)if(row.status!=='skipped'&&row.pages)logged+=Math.min(row.read,credits.get(row.book.id)||0);
  }
  return {from:dateAt(first),to:dateAt(last),prev:first>start?dateAt(first-1):null,next:last<end?dateAt(last+1):null,
   left:b-a,logged,target:logged+b-a,parts};
 }
 return {...r,rows,scheduled,period,average:scheduled?r.remaining/r.days:null};
}
function normalizeOrder(raw,ids){
 if(raw===undefined)return [...ids];
 if(!Array.isArray(raw)||raw.length!==ids.length||new Set(raw).size!==ids.length||raw.some(id=>!ids.includes(id)))throw Error('Invalid section priorities. Nothing has been replaced.');
 return [...raw];
}
function movePriority(order,id,rank){
 if(!order.includes(id)||!Number.isInteger(rank)||rank<1||rank>order.length)throw Error('Choose a valid priority.');
 const next=order.filter(value=>value!==id);next.splice(rank-1,0,id);return next;
}
window.LibraryReading=Object.freeze({plan,dateAt,normalizeOrder,movePriority,validPages,validProgress,dayNumber,empty,normalize,logProgress,pageInfo,summary});
})();
