// The market of each town. The smith and the trader share one stall: nine pieces to buy, a place to sell the
// bag, the last things sold to buy back, and supplies of the land. New stock comes each day and each level.
// main.js opens it from the townsfolk, the Menu, the bag and the map.
import {slots,roll,price,treasured,gain,spares,sell,shelf,cell,details,heading,leanText,gold,pane,button} from './gear.js'
import {standing,townPrice,ranks} from './standing.js'
import {goods,add,have} from './skills.js'
import {lump,uses} from './workshop.js'
import {hydrate} from './itemart.js'
import {land} from './lore.js'

const {floor,round,random,max}=Math
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const off=[1,.97,.94,.9,.85]
// The pedlar's prices, which the whole realm uses. Better rank in a town makes them lower.
const base=p=>6*(2+p.level)
export const cost=(p,i,item)=>round(base(p)*(item.hard||1)*off[standing(p,i).rank-1])
const shuffled=a=>{const b=[...a],out=[];while(b.length)out.push(b.splice(floor(random()*b.length),1)[0]);return out}
export const today=p=>floor((p.played||0)/1440)+'/'+p.level+(p.level===60?'/'+p.maxTier:'')
// One piece for every slot: an epic, three rares and the rest uncommon. At 60 the rares and epics keep up with the tiers.
export function wares(p,i){
 const m=p.market=dict(p.market),key=today(p);if(m.key!==key){m.key=key;m.lands={}}
 m.lands=dict(m.lands);if(Array.isArray(m.lands[i])&&m.lands[i].length)return m.lands[i]
 const order=shuffled(slots),peak=p.level===60
 return m.lands[i]=order.map((slot,k)=>{
  const rarity=k===0?p.level<10?2:3:k<4?2:1,item=roll({...p,collection:{}},{slot,rarity,level:p.level})
  if(peak&&rarity>1)item.ilvl=(rarity===3?70:60)+p.maxTier*10
  item.hard=rarity===3?peak?120:30:rarity===2?peak?28:7:1.2;return item
 }).sort((a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot))
}
export function buy(p,i,k){
 const item=wares(p,i)[k];if(!item||item.gone)return null
 const n=cost(p,i,item);if(p.gold<n)return null
 p.gold-=n;item.gone=true;const {hard,gone,...mine}=item;mine.fresh=true
 p.inventory.push(mine);p.collection[mine.slot+'-'+mine.rarity+'-'+mine.tier]={...mine,fresh:undefined};return mine
}
export function buyBack(p,k){
 const i=p.sold?.[k];if(!i||p.gold<price(i))return null
 p.gold-=price(i);p.sold.splice(k,1);p.inventory.push(i);return i
}
// What grows, swims and is cooked in this land.
const sorts={wood:1,ore:1,herbs:1,hides:1,fish:1.2,meal:2.5,dose:3}
export const supplyPrice=(p,i,kind)=>max(1,round(townPrice(p,i)*(1+.6*i)*sorts[kind]))
export function stockUp(p,i,kind,n){
 const c=sorts[kind]?supplyPrice(p,i,kind)*n:0;if(!c||p.gold<c)return 0
 p.gold-=c;add(p,kind,i,n);return n
}
export const inTown=(p,[x,z])=>Math.hypot(p.x-x,p.z-z)<36
// host: p, pane, i, town (the hero is there), line, who, save, changed, wear(item), travel
export function marketPanel(h){
 const {p,pane:el,i}=h,root=document.createElement('div');root.className='gear g-market';el.replaceChildren(root)
 let tab=h.tab||'buy',sel=-1,good='wood',said=h.line?'<b>'+h.who+'</b> “'+h.line+'”':'',bought=null,confirm=false
 const tell=html=>{said=html}
 const tabs=()=>'<div class="g-tools">'+[['buy','Buy'],['sell','Sell'],['back','Buy back'],['stock','Supplies']].map(([k,n])=>button('tab:'+k,n,tab===k?'active':'')).join('')+gold(p.gold)+'</div>'+(said?'<p class="g-say" role="status">'+said+'</p>':'')
 const away='<p>You are out in the wild. Go to town to trade.</p><div class="g-actions">'+button('travel','Travel to '+land[i],'primary')+'</div>'
 const pays=(id,name,n)=>button(id,name+' '+gold(n),'primary',p.gold<n)
 function draw(top){
  const scroll=[...root.children].map(e=>e.scrollTop);let a=tabs(),b=''
  if(tab==='buy'){
   const list=wares(p,i);if(sel<0||!list[sel])sel=Math.max(0,list.map((o,k)=>({k,d:o.gone?-999:gain(p,o)-(cost(p,i,o)>p.gold?500:0)})).sort((x,y)=>y.d-x.d)[0].k)
   a+='<div class="g-grid g-wares">'+list.map((o,k)=>cell(p,o,'ware:'+k,{active:k===sel,dim:!!o.gone,foot:o.gone?'Sold':cost(p,i,o)+' g'})).join('')+'</div>'
   const o=list[sel],n=o&&cost(p,i,o)
   if(bought&&p.inventory.includes(bought))b=heading(p,bought)+'<div class="g-actions">'+button('wear','Wear it now','primary')+button('on','Keep looking')+'</div>'+details(p,bought)
   else if(o)b=heading(p,o)+(h.town?o.gone?'<p>This one is yours. New stock comes tomorrow and at your next level.</p>':'<div class="g-actions">'+pays('buy','Buy for',n)+'</div>'+(p.gold<n?'<p>You need '+(n-p.gold)+' more gold.</p>':''):away)+'<p>'+(p.gear[o.slot]?'You wear '+p.gear[o.slot].name+', item level '+p.gear[o.slot].ilvl+'.':'You wear nothing there.')+'</p>'+details(p,o)
   const r=standing(p,i).rank;b+='<p>'+(r>1?ranks[r-1]+' of '+land[i]+': '+Math.round(100-off[r-1]*100)+'% off. ':'')+(r<5?'Earn trust in '+land[i]+' for lower prices. ':'')+'New stock every day and at every level.</p>'
  }else if(tab==='sell'){
   const list=p.inventory.map((o,j)=>({o,j})).filter(({o})=>!treasured(o)&&!o.kept).sort((x,y)=>gain(p,x.o)-gain(p,y.o)||x.o.rarity-y.o.rarity),extra=spares(p)
   if(!list.some(q=>q.j===sel))sel=list[0]?.j??-1
   a+=list.length?'<div class="g-grid g-wares">'+list.map(({o,j})=>cell(p,o,'ware:'+j,{active:j===sel,foot:price(o)+' g'})).join('')+'</div>':'<p>Nothing in your bag to sell. Locked pieces are kept out of sight here.</p>'
   const o=p.inventory[sel];if(o)b=heading(p,o)+(h.town?'<div class="g-actions">'+button('sell',(confirm?'Sell it, sure? ':'Sell for ')+gold(price(o)),'primary')+(extra.length>1?button('spares','Sell '+extra.length+' spares '+gold(extra.reduce((s,q)=>s+price(q),0))):'')+'</div>':away)+details(p,o)+'<p>Sold something by mistake? Buy it back for the same price.</p>'
  }else if(tab==='back'){
   const list=p.sold||[];if(!list[sel])sel=0
   a+=list.length?'<div class="g-grid g-wares">'+list.map((o,k)=>cell(p,o,'ware:'+k,{active:k===sel,foot:price(o)+' g'})).join('')+'</div>':'<p>The last '+shelf+' things you sell wait here, for the price you got.</p>'
   const o=list[sel];if(o)b=heading(p,o)+(h.town?'<div class="g-actions">'+pays('back','Buy back for',price(o))+'</div>':away)+details(p,o)
  }else{
   a+=Object.keys(sorts).map(k=>button('good:'+k,lump(k,i,26)+'<span class="g-txt"><strong>'+goods[k][i]+'</strong><small>You have '+have(p,k,i)+'</small></span>'+gold(supplyPrice(p,i,k)),'g-row'+(k===good?' active':''))).join('')
   const n=supplyPrice(p,i,good);b='<div class="g-row g-detail">'+lump(good,i,40)+'<span class="g-txt"><strong>'+goods[good][i]+'</strong><small>You have '+have(p,good,i)+'</small></span></div>'+(h.town?'<div class="g-actions">'+pays('stock:1','Buy 1',n)+pays('stock:10','Buy 10',n*10)+'</div>':away)+'<p>'+uses[good]+'</p>'
  }
  root.innerHTML=pane(a,b);[...root.children].forEach((e,k)=>{if(!top)e.scrollTop=scroll[k]||0});hydrate(root)
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-gear-action]');if(!b||b.disabled)return
  const [cmd,arg]=b.dataset.gearAction.split(':');let sure=false
  if(cmd==='tab'){tab=arg;sel=-1;bought=null;tell('');draw(true);return}
  if(cmd==='travel')return h.travel()
  if(cmd==='ware'){sel=+arg;bought=null}
  else if(cmd==='good')good=arg
  else if(cmd==='on')bought=null
  else if(h.town){
   if(cmd==='buy'){bought=buy(p,i,sel);if(bought){tell('<b>'+bought.name+'</b> is in your bag.');h.changed('buy')}}
   else if(cmd==='wear'){const o=bought;bought=null;h.wear(o);tell('<b>'+o.name+'</b> equipped.')}
   else if(cmd==='sell'){const o=p.inventory[sel];if(o.rarity>1&&!confirm)sure=true;else{const n=sell(p,o);if(n){tell('Sold for '+n+' gold.');sel=-1;h.changed('sell')}}}
   else if(cmd==='spares'){const list=spares(p),n=list.reduce((s,o)=>s+sell(p,o),0);tell('Sold '+list.length+' spares for '+n+' gold.');sel=-1;h.changed('sell')}
   else if(cmd==='back'){const o=buyBack(p,sel);if(o){tell('<b>'+o.name+'</b> is back in your bag.');sel=0;h.changed('buy')}}
   else if(cmd==='stock'&&stockUp(p,i,good,+arg)){tell('+'+arg+' '+goods[good][i]);h.changed('buy')}
  }
  confirm=sure;draw()
 }
 draw(true);return ()=>{}
}
