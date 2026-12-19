'use strict';
// The first eight paintings follow island order. Dusk, the underground
// dynamo, the league and the eclipse are alternate venues.
function islandArena(i){return 'arena/'+i+'.webp'}

// The gallery passes a venue explicitly so the effects can run before a
// save exists. Battles instead use the same choice as the field background.
// Offsets are percentages measured on the full 2:1 paintings, before crop.
function arenaScenery(i){
 if(i===undefined){
  // A squall can pass mid-turn. Keep the dry canopy layer ready behind
  // the rain scene so that the sun returns without resetting the actors.
  const file=B?.squall?islandArena(3):duelStage();
  const key=/^arena\/(\d+)\.webp$/.exec(file);
  i=key?Number(key[1]):-1
 }
 const mount=(name,x,y,w,delay=0,child='')=>
  '<div class="av'+name+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;--avDelay:-'+delay+'s">'+child+'</div>';
 const glow=(x,y,w,delay=0)=>mount('Glow',x,y,w,delay);
 const stars=(...points)=>points.map(([x,y,w=1.8],k)=>mount('Star',x,y,w,k*1.43)).join('');
 const stream=(name,positions)=>positions.map(p=>mount(name,...p)).join('');
 const fall=(x,y,w)=>mount('Fall',x,y,w,0,'<div></div>');
 const bird='<svg viewBox="0 0 48 24"><path d="M0 2Q16 3 24 17L24 21Q16 10 0 2Z"/><path d="M48 4Q31 4 23 17L23 21Q33 12 48 4Z"/></svg>';
 const flock=()=>[[8,18,2,9],[4,20,1.5,9.1],[0,17,1,9.4]].map(p=>mount('Gull',...p,bird)).join('');
 let scene='';
 switch(i){
  case 0:
   scene=glow(40,14.8,11)+stars([40,14.8],[84,50],[79,51.7,1.2],[91,53],[41,6,.9])+flock();
   break;
  case 1:
   scene=fall(55.9,29.2,2.8)+fall(35,36,1.2)+glow(50.5,24,16)+
    stars([50.5,23,3.3],[54,10],[29,52.8],[39.8,56,2.4],[63,55,1.4],[67,51.3])+flock();
   break;
  case 2:
   scene=glow(35.9,32.5,27)+glow(43,55.5,25,2)+glow(8,54,19,3)+
    fall(39.2,33,2.4)+fall(31,34.7,1.5)+fall(46,35.5,1.5)+
    stream('Plume',[[30,52,.55,3],[35,49,.6,2],[39,55,.5,5],[43,51,.45,1.3],[45,54,.6,2.7],[52,51,.4,1]]);
   break;
  case 3:
   scene=glow(43,24,23)+glow(87,7,35,2)+fall(79,34,2)+
    stream('Seed',[[54,18,.9,2.9],[63,10,.75,6.6],[50,0,.6,4.1],[47,8,1.15,3],[68,12,.8,1.2]]);
   break;
  case 4:
   scene=glow(37,11.5,16)+glow(71,29,28,1)+mount('Arc',37,11.5,23,0,
    '<svg viewBox="0 0 230 75"><path d="M0 75L48 40 60 41 76 25 94 19 107 0M48 40L78 32 125 42 149 38 175 47 186 45 228 56M149 38L162 24 183 16 204 2"/></svg>')+
    stars([37,11.5,4],[46.5,35.3],[52.8,40],[60.5,54,1.2]);
   break;
  case 5:
   scene=glow(52.8,18,16)+mount('Veil',30,13,46)+mount('Comet',69,1,11,1)+
    stars([52.8,17.5,3.6],[15.6,3],[48.6,10],[31,57],[54,65,2.4],[35,78],[75,10]);
   break;
  case 6:
   scene=glow(61,14,24)+glow(44,40,13,3)+
    stream('Lantern',[[31,49,.7,4],[39,38,.75,8.5],[47,46,1.15,2.3],[53,51,.85,7.4],[67,43,.8,3.5],[58,41,.55,11]]);
   break;
  case 7:
   scene=glow(25,8,31)+glow(36,30,22,2)+mount('Halo',25,8,17)+
    stars([25,8,5.5],[38.8,26,2.8],[47,8],[57,30,2.4],[42,52],[24,75,3.1]);
   break;
  case 8:
   scene=glow(42.9,13.4,18)+glow(89,47,21,2)+mount('Beacon',42.9,13.4,59)+
    stars([42.9,13.4,3.5],[86,53],[89,50.4],[91,52],[35,41,1.1]);
   break;
  case 9:
   scene=glow(46,41,17)+glow(7.9,23,26,1)+glow(68,47,21,2)+
    stream('Ripple',[[5,63,9,2],[46,60,8,3.3],[88,59,7,1.5],[96,69,6,1]])+
    stars([49,38],[37,53],[63,50],[32,90],[82,78]);
   break;
  case 10:
   scene=glow(50,16.5,16)+mount('Halo',50,16.5,13)+
    stars([50,16.5,4],[27,24,2.3],[72,24,2.3],[21,69],[50,73,3],[75,69]);
   break;
  case 11:
   scene=mount('Halo',35.7,18.7,15.7)+glow(41.3,12,12)+glow(38,50.6,15,2)+
    mount('Comet',72,0,16,5.6)+mount('Comet',85,12,9,5)+
    stars([43,17,4],[66,28],[75,23],[51,51,2.4],[29,44],[40,69,3]);
   break
 }
 return '<div class="arenaDepth" data-venue="'+i+'" aria-hidden="true">'+
  (typeof wildfrontVisual!=='undefined'?wildfrontVisual.battleLayers(i):'')+
  (scene?'<div class="arenaLens">'+scene+'</div>':'')+'<div class="arenaHaze"></div></div>'
}
