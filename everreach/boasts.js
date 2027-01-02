// Boasts: bets a hero lays on how they will win a fight. Up to two at a time, with gold on each.
//   p.boasted = {won, lost}      p.crowd = what the next town has to say about the last one
import {gate,opensAt} from './opens.js'
export const boastLevel=gate.boast,most=2
export const boasts={
 dry:{n:'Not a drop',say:'Win without drinking a potion.',lost:'You drank. The bet is off.',pays:1,cheer:'They say you did it stone cold sober.'},
 high:{n:'Barely a scratch',say:'Never fall below half health.',lost:'Below half health. The bet is off.',pays:1.5,cheer:'Not a scratch on you. We checked.'},
 fast:{n:'Back for supper',say:'Win before the time runs out.',lost:'Too slow. Supper is cold.',pays:1,cheer:'Back already? The soup is still warm!'},
 shirt:{n:'In my shirt',say:'Fight without armour. Your weapon is all you bring.',lost:'',pays:2.5,cheer:'Is it true you did it in your underwear?'}}
export const boastIds=Object.keys(boasts)
export const stake=p=>20+p.level*6
// Minutes allowed in each kind of place. A later land has a longer dungeon.
export const limit=(mode,i=0)=>60*({Vault:2.5,Dungeon:6+i*.4,Heroic:9,Tower:9,Raid:9,Battleground:8}[mode]||8)
export const offered=mode=>mode==='Battleground'?['dry','shirt']:boastIds
export function pick(list,id,mode){
 const now=list.filter(k=>offered(mode).includes(k))
 return now.includes(id)?now.filter(k=>k!==id):[...now,id].slice(-most)
}
// Lays the bets and takes the gold. Only what the hero can pay for is laid.
export function lay(p,list,mode,i){
 if(p.level<opensAt(p,'boast'))return null
 const cost=stake(p),ids=list.filter(k=>offered(mode).includes(k)).slice(0,Math.min(most,Math.floor((p.gold||0)/cost)))
 if(!ids.length)return null
 p.gold-=cost*ids.length
 return {ids,cost,i,left:limit(mode,i),out:[]}
}
export const alive=(b,id)=>!!b&&b.ids.includes(id)&&!b.out.includes(id)
export const shirted=run=>!!run?.boast?.ids.includes('shirt')
// Breaks one bet. Returns what to tell the player, once.
export function breakBet(b,id){if(!alive(b,id))return '';b.out.push(id);return boasts[id].lost}
export function clock(b,dt){if(!b||b.won)return '';b.left-=dt;return b.left<=0?breakBet(b,'fast'):''}
export const clockText=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
export const betText=b=>!b||b.won?'':b.ids.filter(k=>alive(b,k)).map(k=>boasts[k].n+(k==='fast'?' '+clockText(b.left):'')).join(' · ')
// The place is beaten. Every bet still standing pays its stake back and its winnings.
export function settle(p,b){
 if(!b||b.won)return null
 b.won=true;const kept=b.ids.filter(k=>!b.out.includes(k)),gold=kept.reduce((n,k)=>n+Math.round(b.cost*(1+boasts[k].pays)),0),log=p.boasted??={won:0,lost:0}
 log.won+=kept.length;log.lost+=b.ids.length-kept.length;p.gold+=gold
 p.crowd=kept.length?boasts[kept.at(-1)].cheer:'So. About that boast of yours.'
 return {gold,kept,text:kept.length?' You kept your word: '+kept.map(k=>boasts[k].n).join(' and ')+'. '+gold+' gold.':' The boast did not hold, and your gold stays on the table.'}
}
// A lost fight loses every bet.
export function forfeit(p,b){if(!b||b.won)return;b.won=true;(p.boasted??={won:0,lost:0}).lost+=b.ids.length;p.crowd='So. About that boast of yours.'}
export function boastTile(p,mode,i,list,btn){
 if(p.level<opensAt(p,'boast'))return ''
 const cost=stake(p),can=p.gold>=cost
 return '<div class="tile boasts"><b>Care to boast first?</b><p>'+(can?'Pick up to two. Each puts '+cost+' gold on the table. Lose, and it stays there.':'Each boast costs '+cost+' gold. Come back when your purse is heavier.')+'</p><div class="boastRow">'+offered(mode).map(k=>{const on=list.includes(k),b=boasts[k];return btn('boast-'+k,'<b>'+b.n+'</b><small>'+(k==='fast'?'Win within '+clockText(limit(mode,i))+'.':b.say)+'</small><i>Pays '+Math.round(cost*(1+b.pays))+' gold</i>','edge'+(on?' active':''),'aria-pressed="'+on+'"'+(can?'':' disabled'))}).join('')+'</div></div>'
}
