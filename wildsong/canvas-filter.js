'use strict';
// Safari has no colour filters on a canvas. Drawings that ask for one were
// simply left in their original colours on an iPhone. This gives the few
// effects the game uses (hue, saturation, brightness, blur) back to it.
(()=>{
 if(typeof CanvasRenderingContext2D==='undefined')return;
 const P=CanvasRenderingContext2D.prototype;if('filter' in P)return;
 const asked=new WeakMap(),stacks=new WeakMap(),made=new WeakMap(),draw=P.drawImage,save=P.save,restore=P.restore;
 Object.defineProperty(P,'filter',{configurable:true,get(){return asked.get(this)||'none'},set(v){v=String(v||'none').trim();v==='none'?asked.delete(this):asked.set(this,v)}});
 P.save=function(){let s=stacks.get(this);if(!s)stacks.set(this,s=[]);s.push(asked.get(this));return save.call(this)};
 P.restore=function(){const s=stacks.get(this);if(s?.length){const v=s.pop();v?asked.set(this,v):asked.delete(this)}return restore.call(this)};
 const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let k=0;k<3;k++)o.push(a[r*3]*b[k]+a[r*3+1]*b[3+k]+a[r*3+2]*b[6+k]);return o};
 function plan(text){
  let m=[1,0,0,0,1,0,0,0,1],blur=0,colour=false;
  for(const [,name,raw] of text.matchAll(/([\w-]+)\(([-\d.]+)/g)){
   const n=+raw,l=[.213,.715,.072];
   if(name==='blur'){blur=n;continue}
   colour=true;
   if(name==='brightness')m=mul([n,0,0,0,n,0,0,0,n],m);
   if(name==='saturate')m=mul([0,1,2].flatMap(r=>[0,1,2].map(k=>l[k]*(1-n)+(r===k?n:0))),m);
   if(name==='hue-rotate'){
    const a=n*Math.PI/180,c=Math.cos(a),s=Math.sin(a),turn=[-.213,-.715,.928,.143,.14,-.283,-.787,.715,.072];
    m=mul([0,1,2].flatMap(r=>[0,1,2].map(k=>l[k]+c*((r===k?1:0)-l[k])+s*turn[r*3+k])),m)
   }
  }
  return {m,blur,colour}
 }
 function version(im,text){
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return null;
  let shelf=made.get(im);if(!shelf)made.set(im,shelf=new Map());
  if(shelf.has(text))return shelf.get(text);
  let out=null;
  try{
   const k=Math.min(1,1400/Math.max(w,h)),{m,blur,colour}=plan(text);
   let el=document.createElement('canvas');el.width=Math.max(1,Math.round(w*k));el.height=Math.max(1,Math.round(h*k));
   const z=el.getContext('2d',{willReadFrequently:true});draw.call(z,im,0,0,el.width,el.height);
   if(colour){
    const px=z.getImageData(0,0,el.width,el.height),d=px.data;
    for(let i=0;i<d.length;i+=4){
     if(!d[i+3])continue;const r=d[i],g=d[i+1],b=d[i+2];
     d[i]=m[0]*r+m[1]*g+m[2]*b;d[i+1]=m[3]*r+m[4]*g+m[5]*b;d[i+2]=m[6]*r+m[7]*g+m[8]*b
    }
    z.putImageData(px,0,0)
   }
   if(blur>.3){
    const f=1/(1+blur),s=document.createElement('canvas');s.width=Math.max(1,Math.ceil(el.width*f));s.height=Math.max(1,Math.ceil(el.height*f));
    const q=s.getContext('2d');q.imageSmoothingQuality='high';draw.call(q,el,0,0,s.width,s.height);
    z.clearRect(0,0,el.width,el.height);z.imageSmoothingQuality='high';draw.call(z,s,0,0,el.width,el.height)
   }
   out={el,k}
  }catch{}
  if(shelf.size>8)shelf.delete(shelf.keys().next().value);
  shelf.set(text,out);return out
 }
 P.drawImage=function(im,...a){
  const text=asked.get(this);
  if(!text||im instanceof HTMLVideoElement)return draw.call(this,im,...a);
  // Boards that are still being repainted would go stale on the shelf.
  const v=version(im,text);if(!v)return draw.call(this,im,...a);
  if(a.length===2)a=[...a,im.naturalWidth||im.width,im.naturalHeight||im.height];
  if(a.length===8)for(let n=0;n<4;n++)a[n]*=v.k;
  return draw.call(this,v.el,...a)
 }
})();
