/* Shared preview and export geometry. Units are source pixels inside the
   renderer. Saved preferences and the optional exclusion area use percentages. */
(()=>{
  'use strict';
  const defaults=Object.freeze({
    font:'Figtree',size:100,y:71,ink:'#FFFFFF',panel:'#11252D',accent:'#EBC186',
    name:'',role:'',corner:'left',protect:false,faceX:50,faceY:37,faceW:38,faceH:32
  });
  const presets=Object.freeze({
    editorial:defaults,
    studio:Object.freeze({...defaults,font:'Arial',ink:'#FAFCFF',panel:'#181D35',accent:'#77E2CC'}),
    paper:Object.freeze({...defaults,font:'Georgia',ink:'#16262F',panel:'#FFF7E9',accent:'#995024'})
  });
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const validHex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
  const plain=s=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ')
    .replace(/\s+/g,' ').trim():'';
  const label=(s,n)=>Array.from(plain(s).replace(/[<>]/g,'')).slice(0,n).join('').trim();
  function normalize(value){
    const v=value&&typeof value==='object'?value:{};
    const colour=k=>validHex(v[k])?v[k].toUpperCase():defaults[k];
    function number(k,lo,hi){
      const raw=v[k],n=typeof raw==='string'&&raw.trim()!==''?Number(raw):raw;
      return clamp(Number.isFinite(n)?n:defaults[k],lo,hi);
    }
    const faceW=number('faceW',1,100),faceH=number('faceH',1,100);
    return {
      font:['Figtree','Georgia','Arial'].includes(v.font)?v.font:defaults.font,
      size:number('size',80,130),y:number('y',15,80),ink:colour('ink'),panel:colour('panel'),accent:colour('accent'),
      name:label(v.name,38),role:label(v.role,48),corner:v.corner==='right'?'right':'left',
      protect:v.protect===true,faceX:number('faceX',faceW/2,100-faceW/2),
      faceY:number('faceY',faceH/2,100-faceH/2),faceW,faceH
    };
  }
  function luminance(hex){
    const [r,g,b]=[1,3,5].map(i=>{
      const n=parseInt(hex.slice(i,i+2),16)/255;
      return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;
    });
    return .2126*r+.7152*g+.0722*b;
  }
  function contrast(a,b){
    if(!validHex(a)||!validHex(b))return 1;
    const x=luminance(a),y=luminance(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  const font=(family,px,weight=700)=>weight+' '+px.toFixed(3)+'px "'+family+'", '+(family==='Georgia'?'serif':'sans-serif');
  // Prefer whole phrases. A single unbroken long token still reaches fillText
  // in full, with a width limit. This preserves amounts and proper names.
  function wrap(ctx,text,available){
    const width=s=>ctx.measureText(s).width;
    const total=width(text);
    if(total<=available||!text.includes(' '))return {lines:[text],width:total};
    let best=Infinity,result;
    const mid=text.length/2;
    for(let i=text.indexOf(' ');i>=0;i=text.indexOf(' ',i+1)){
      if(text.length>120&&Math.abs(i-mid)>24)continue;
      const a=text.slice(0,i),b=text.slice(i+1),left=width(a),right=width(b);
      const widest=Math.max(left,right);
      const cost=Math.abs(left-right)+Math.max(0,widest-available)*4+(/[,.!?]$/.test(a)?0:total*.07);
      if(cost<best){best=cost;result={lines:[a,b],width:widest};}
    }
    return result||{lines:[text],width:total};
  }
  // The nearest feasible rectangle has one edge at a boundary, a preferred
  // coordinate or an obstacle. Search those candidates instead of nudging
  // the panel repeatedly. Omit a panel when no safe space exists.
  function place(box,x,y,safe,avoid,gap){
    if(box.w>safe.w||box.h>safe.h)return null;
    const xs=[x],ys=[y];
    for(const r of avoid){
      xs.push(r.x-box.w-gap,r.x+r.w+gap);
      ys.push(r.y-box.h-gap,r.y+r.h+gap);
    }
    let answer=null,best=Infinity;
    for(const dx of xs)for(const dy of ys){
      const a=clamp(dx,safe.x,safe.x+safe.w-box.w);
      const b=clamp(dy,safe.y,safe.y+safe.h-box.h);
      if(avoid.some(r=>a<r.x+r.w+gap-.0001&&a+box.w>r.x-gap+.0001&&
        b<r.y+r.h+gap-.0001&&b+box.h>r.y-gap+.0001))continue;
      const cost=(a-x)**2+(b-y)**2;
      if(cost<best){
        best=cost;answer={...box,x:a,y:b,adjusted:cost>.0001};
        if(!cost)return answer;
      }
    }
    return answer;
  }
  function compute(ctx,s,text){
    const {width:w,height:h}=ctx.canvas;
    const safe={x:w*.09,y:h*.1,w:w*.78,h:h*.73};
    const face=s.protect?{x:(s.faceX-s.faceW/2)*w/100,y:(s.faceY-s.faceH/2)*h/100,
      w:w*s.faceW/100,h:h*s.faceH/100}:null;
    const avoid=face?[face]:[],gap=Math.max(1,Math.min(w,h)*.018);
    const base=Math.min(w*.055,h*.066);
    function nameplate(){
      if(!s.name||!base)return null;
      for(const scale of [1,.84]){
        const em=base*scale;
        const title=font(s.font,em*.68),role=font('Figtree',em*.5,600);
        ctx.font=title;
        let width=ctx.measureText(s.name).width;
        ctx.font=role;
        if(s.role)width=Math.max(width,ctx.measureText(s.role).width);
        const box={em,title,role,w:Math.min(safe.w,width+em*2.25),h:em*(s.role?1.87:1.48)};
        const x=safe.x+(s.corner==='right'?safe.w-box.w:0);
        const pos=place(box,x,safe.y,safe,avoid,gap);
        if(pos){pos.adjusted ||= scale<1;return pos;}
      }
      return null;
    }
    function subtitle(obstacles){
      if(!text||!base)return null;
      for(const scale of [1,.86,.72]){
        const em=base*s.size/100*scale;
        ctx.font=font(s.font,em);
        const fitted=wrap(ctx,text,safe.w-1.24*em);
        const box={em,lines:fitted.lines,font:ctx.font,w:Math.min(safe.w,fitted.width+1.24*em),
          h:(fitted.lines.length===1?1.68:2.88)*em};
        const pos=place(box,safe.x+(safe.w-box.w)/2,h*s.y/100-box.h/2,safe,obstacles,gap);
        if(pos){pos.adjusted ||= scale<1;return pos;}
      }
      return null;
    }
    let brand=nameplate(),caption=subtitle(brand?[...avoid,brand]:avoid);
    if(brand&&text&&!caption){
      caption=subtitle(avoid);
      if(caption)brand=null;
    }
    return {caption,brand,face,captionAdjusted:!!caption?.adjusted,brandAdjusted:!!brand?.adjusted,
      captionHidden:!!text&&!caption,brandHidden:!!s.name&&!brand};
  }
  // Quadratic corners also work on canvases without roundRect.
  function panel(ctx,x,y,w,h,r,colour){
    ctx.fillStyle=colour;
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.closePath();ctx.fill();
  }
  function paint(ctx,s,box,brand){
    const {x,y,w,h,em}=box;
    ctx.save();
    try{
      panel(ctx,x,y,w,h,em*.32,s.panel);
      ctx.clip(); // Keep glyphs, even unusually tall ones, within their panel.
      const cy=y+h/2;
      if(brand){
        const cx=x+em*.87;
        // A rising sun and two fine horizon rules.
        ctx.fillStyle=s.accent;
        ctx.beginPath();ctx.arc(cx,cy+.03*em,em*.335,Math.PI,2*Math.PI);
        ctx.closePath();ctx.fill();
        panel(ctx,cx-.5*em,cy+.115*em,em,.072*em,.036*em,s.accent);
        panel(ctx,cx-.27*em,cy+.265*em,.54*em,.061*em,.03*em,s.accent);
        ctx.textAlign='left';ctx.fillStyle=s.ink;ctx.font=box.title;
        const tx=x+1.76*em,max=w-2.22*em;
        ctx.fillText(s.name,tx,cy-(s.role?.33:0)*em,max);
        if(s.role){
          ctx.font=box.role;
          ctx.fillText(s.role,tx,cy+.38*em,max);
        }
      }else{
        panel(ctx,x+.24*em,y+.33*em,.076*em,h-.66*em,.038*em,s.accent);
        ctx.fillStyle=s.ink;ctx.font=box.font;ctx.textAlign='center';
        box.lines.forEach((line,i)=>{
          const dy=(i-(box.lines.length-1)/2)*em*1.2;
          ctx.fillText(line,x+w/2+.105*em,cy+dy,w-em*1.2);
        });
      }
    }finally{ctx.restore();}
  }
  function run(ctx,value,text,draw){
    const style=normalize(value);
    ctx.save();
    try{
      ctx.textBaseline='middle';
      ctx.direction='ltr';
      const result=compute(ctx,style,plain(text));
      if(draw){
        ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
        ctx.shadowColor='transparent';ctx.shadowBlur=0;
        if('filter' in ctx)ctx.filter='none';
        if(result.brand)paint(ctx,style,result.brand,true);
        if(result.caption)paint(ctx,style,result.caption,false);
      }
      return result;
    }finally{ctx.restore();}
  }
  const layout=(ctx,style,text)=>run(ctx,style,text,false);
  const draw=(ctx,style,text)=>run(ctx,style,text,true);
  globalThis.HeraldOverlay=Object.freeze({presets,normalize,draw,layout,contrast});
})();
