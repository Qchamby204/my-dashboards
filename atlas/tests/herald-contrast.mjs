// Read the real pixels behind every line of text in view, so a sky or a glass panel that hides the words fails.
export async function faint(p){
  // A colour still fading from the last theme is not the colour people read.
  if(!await p.evaluate(()=>!!window.__still))await p.addStyleTag({content:'*,*::before,*::after{transition:none!important}'}).then(()=>p.evaluate(()=>{window.__still=true;}));
  const lines=await p.evaluate(()=>{
    const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for(let n;n=w.nextNode();){
      if(!n.data.trim())continue;const e=n.parentElement;if(!e.checkVisibility({contentVisibilityAuto:true})||e.closest('details:not([open])')&&!e.closest('summary')||e.closest('.out,.sr,.toast,:disabled,option,script,style,noscript,[inert]'))continue;
      const r=document.createRange();r.selectNodeContents(n);const b=r.getClientRects()[0];if(!b||b.width<4||b.height<6||b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth)continue;
      const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(!hit||!(hit===e||e.contains(hit)||hit.contains(e)))continue;
      const s=getComputedStyle(e),size=parseFloat(s.fontSize);out.push({text:n.data.trim().slice(0,40),color:s.color,big:size>=24||size>=18.66&&+s.fontWeight>=700,box:[b.left,b.top,b.width,b.height]});
    }
    return out;
  });
  const hide=await p.addStyleTag({content:'*{color:transparent!important;transition:none!important}::placeholder{color:transparent!important}.toast{display:none!important}'});
  const shot=(await p.screenshot({scale:'css'})).toString('base64');await hide.evaluate(e=>e.remove());
  return p.evaluate(async([lines,shot])=>{
    const i=new Image();i.src='data:image/png;base64,'+shot;await i.decode();
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);
    const one=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=v=>{one.clearRect(0,0,1,1);one.fillStyle=v;one.fillRect(0,0,1,1);return [...one.getImageData(0,0,1,1).data];};
    const lum=a=>{const [r,g,b]=a.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
    return lines.flatMap(l=>{
      const [x,y,w,h]=l.box.map(Math.round),d=g.getImageData(x,y,Math.max(1,w),Math.max(1,h)).data,px=[];for(let k=0;k<d.length;k+=4)px.push([d[k],d[k+1],d[k+2]]);
      px.sort((a,b)=>lum(a)-lum(b));const back=px[px.length>>1],ink=rgb(l.color),a=lum(ink.slice(0,3)),b=lum(back),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      return ratio<(l.big?3:4.5)?[l.text+' '+ratio.toFixed(2)]:[];
    });
  },[lines,shot]);
}
