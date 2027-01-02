// How dangerous the world is, chosen in More, under Settings, and changed whenever the hero likes. It moves how hard enemies
// hit and how soon they use their special moves. Experience and gear are the same on all three.
//   p.peril = 0 Gentle, 1 Classic (or nothing), 2 Grim      p.grim = [land, ...] keepers beaten on Grim
export const perils=[
 {n:'Gentle',say:'Enemies hit a third softer and use their special moves less often.',hit:.67,pace:.7,gold:1},
 {n:'Classic',say:'The world as it was made.',hit:1,pace:1,gold:1},
 {n:'Grim',say:'Enemies hit 40% harder and use their special moves more often. They carry half as much gold again. Experience and gear stay the same.',hit:1.4,pace:1.5,gold:1.5}]
export const perilOf=p=>[0,1,2].includes(p?.peril)?p.peril:1
export const peril=p=>perils[perilOf(p)]
export const grimNeed=3
export const isGrim=p=>(p.grim?.length||0)>=grimNeed
// A keeper counts only when the whole fight was Grim: `soft` marks any enemy met on an easier setting.
export function grimWin(p,i){
 if(perilOf(p)!==2||(p.grim??=[]).includes(i))return 0
 p.grim.push(i);return p.grim.length
}
export const perilCard=p=>{const n=perilOf(p),won=p.grim?.length||0;return '<div class="tile peril"><b>How dangerous is the world?</b><div class="pick3" role="group">'+perils.map((q,k)=>'<button class="edge'+(k===n?' active':'')+'" data-act="peril-'+k+'" aria-pressed="'+(k===n)+'">'+q.n+'</button>').join('')+'</div><small>'+perils[n].say+(n===2?' '+(won>=grimNeed?'You have earned the title Grim.':'Beat '+grimNeed+' different keepers on Grim for a title. '+won+' so far.'):'')+'</small></div>'}
