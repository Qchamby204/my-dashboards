'use strict';
// Weight on contact, and creatures drawn at the size their form deserves.
const heft=(()=>{
 const rect=typeof Element!=='undefined'?Element.prototype.getBoundingClientRect:null;
 const titans=new Set([49,50,51,52,53,54,123,132,141]);
 // Hatchling, middle form, final form, single form, legend.
 function stature(id){
  if(id>=276||titans.has(id))return 1.14;
  const line=ancestry(id);
  if(ev[id])return line[0]===id?.8:.92;
  return line.length>1?1.05:.97
 }
 // On the trail each partner walks at one of three sizes, judged by the animal
 // rather than its picture, since every portrait fills its frame. The largest
 // still stands below the traveller's height, so it never hides the way ahead.
 const small=new Set([1,4,7,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,55,56,58,61,62,64,67,70,73,76,79,82,83,85,88,91,94,97,100,103,106,109,113,115,117,119,121,124,126,128,130,133,135,137,139,142,143,146,147,150,151,154,158,162,166,170,174,178,182,186,190,194,195,198,202,203,206,207,210,214,218,222,223,225,228,229,231,234,237,240,243,246,249,250,252,253,255,258,261,264,267,270,273]);
 const large=new Set([3,6,9,11,15,17,19,21,23,25,37,41,44,45,48,49,50,51,52,53,54,66,69,78,93,99,102,105,108,112,114,116,118,120,122,123,125,129,131,132,138,140,141,156,157,161,165,168,169,173,176,177,180,181,200,201,217,220,221,224,233,239,242,245,248,257,260,262,263,266,272,275,276,277,278,279,280,281,282]);
 const build=id=>small.has(id)?.74:large.has(id)?1.42:1;
 // Sizes are relative, so two hatchlings still fill the stage while a
 // hatchling facing a final form has to look up at it.
 function size(own,foe){
  if(!rect||!$('friend')?.style?.setProperty||!$('enemy')?.style?.setProperty)return;
  const a=stature(own),b=stature(foe),top=Math.min(1.12,Math.max(1,a,b)),k=top/Math.max(a,b);
  set($('friend'),a*k);set($('enemy'),b*k)
 }
 function set(el,k){
  if(el.setRect)return; // The 3D set measures its own figures.
  if(el.dataset.stature===k.toFixed(3))return;
  el.dataset.stature=k.toFixed(3);el.style.setProperty('--stature',k);
  // Projectiles, claws and damage all aim from this box. Shrink it with the art.
  el.getBoundingClientRect=function(){
   const r=rect.call(this),w=r.width*k,h=r.height*k;
   return new DOMRect(r.left+(r.width-w)/2,r.bottom-h-r.height*.04*(1-k),w,h)
  }
 }
 function hold(ms){
  const plane=$('duelPlane');if(!plane?.getAnimations)return;
  const moving=plane.getAnimations({subtree:true}).filter(a=>a.constructor.name==='Animation'&&a.playState==='running');
  moving.forEach(a=>a.pause());
  setTimeout(()=>moving.forEach(a=>{try{if(a.playState==='paused')a.play()}catch{}}),ms)
 }
 function strike(type,heavy,blocked){
  const field=$('field');
  if(motionLow||quick||!field?.animate||typeof setpiece!=='undefined'&&setpiece.live)return;
  const x=blocked?-3:heavy?7:3.4,s=blocked?1.006:heavy?1.038:1.013;
  hold(blocked?34:heavy?88:46);
  field.animate([
   {transform:'none'},{transform:'scale('+s+') translate('+x+'px,'+-x*.6+'px) rotate('+(heavy?.35:0)+'deg)',offset:.12},
   {transform:'scale('+(1+(s-1)*.7)+') translate('+-x*.7+'px,'+x*.45+'px)',offset:.34},
   {transform:'scale('+(1+(s-1)*.3)+') translate('+x*.3+'px,0)',offset:.6},{transform:'none'}
  ],{duration:heavy?330:200,easing:'ease-out'});
  if(heavy&&!blocked){
   field.insertAdjacentHTML?.('beforeend','<i class="heftFlash" style="--ink:'+(accents[type]||'#fff')+'"></i>');
   const el=field.lastElementChild;if(el?.className==='heftFlash')setTimeout(()=>el.remove(),300)
  }
 }
 function fall(){
  // The last knockout drains the arena of colour for a breath.
  const field=$('field');
  if(motionLow||quick||!field?.classList?.add)return;
  field.classList.add('heftFall');setTimeout(()=>field.classList.remove('heftFall'),620)
 }
 const impact=battleSfx.impact,down=battleCoda.down,refresh=updateBattle;
 battleSfx.impact=(t,heavy,blocked)=>{
  impact(t,heavy,blocked);
  try{strike(t,!!heavy,!!blocked)}catch(err){console.warn('Wildfront impact skipped',err)}
 };
 battleCoda.down=(...a)=>{const out=down(...a);fall();return out};
 updateBattle=function(){refresh();if(B)api.size(ally().id,opponent().id)};
 const api={stature,build,size,strike};
 return api
})();
