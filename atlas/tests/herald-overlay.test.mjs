import test from 'node:test';
import assert from 'node:assert/strict';
import '../../shared/herald-overlay.js';
const {presets,normalize,contrast,draw,layout}=globalThis.HeraldOverlay;

// Exercise geometry without depending on the host's installed fonts.
function context(width=1080,height=1920){
  const stack=[],paint=[],text=[];
  const keys=['font','fillStyle','direction','globalAlpha','textAlign','textBaseline','shadowBlur','shadowColor','globalCompositeOperation'];
  return {canvas:{width,height},paint,text,stack,font:'400 12px Arial',globalAlpha:.4,
    save(){stack.push(Object.fromEntries(keys.map(k=>[k,this[k]])));},
    restore(){Object.assign(this,stack.pop());},
    measureText(line){return {width:line.length*.54*parseFloat(this.font.split(' ')[1])};},
    fill(){paint.push({colour:this.fillStyle,alpha:this.globalAlpha});},
    fillText(value,x,y,max){text.push({value,x,y,max});},
    beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},arc(){},clip(){}
  };
}
const separate=(a,b)=>!a||!b||a.x+a.w<=b.x||a.y+a.h<=b.y||b.x+b.w<=a.x||b.y+b.h<=a.y;
function check(ctx,result){
  const {width,height}=ctx.canvas;
  const {caption,brand,face}=result;
  for(const box of [caption,brand].filter(Boolean)){
    assert.ok(box.x>=.09*width-1e-6&&box.x+box.w<=.87*width+1e-6);
    assert.ok(box.y>=.1*height-1e-6&&box.y+box.h<=.83*height+1e-6);
    assert.ok(box.w>0&&box.h>0);
    assert.ok(separate(box,face));
  }
  assert.ok(separate(caption,brand));
}
test('presets have accessible ink and panel colours and no identity by default',()=>{
  assert.deepEqual(Object.keys(presets),['editorial','studio','paper']);
  for(const style of Object.values(presets)){
    assert.ok(contrast(style.ink,style.panel)>7);
    assert.equal(style.name,'');
    assert.equal(style.role,'');
    assert.deepEqual(normalize(style),style);
  }
  assert.equal(contrast('#000000','#FFFFFF'),21);
  assert.equal(contrast('#FEFEFE','#fefefe'),1);
  assert.equal(contrast(undefined,'#FAFAFA'),1);
});
test('settings drop unrelated keys, reject unsafe values, preserve valid colours and clamp their geometry',()=>{
  assert.deepEqual(normalize(null),presets.editorial);
  const s=normalize({
    font:'999px arbitrary',size:400,y:'3',ink:'red',panel:'#222222',accent:'#22222a',unknown:'value',
    name:' <A>\n Test\u202e ',role:'XY'.repeat(40),corner:'right',faceX:120,faceY:0,faceW:48,faceH:26
  });
  assert.equal(s.name,'A Test');assert.equal(s.role.length,48);
  assert.equal(s.ink,presets.editorial.ink);assert.equal(s.font,'Figtree');
  assert.equal(s.panel,'#222222');assert.equal(s.accent,'#22222A');
  assert.ok(!('unknown' in s));
  assert.equal(s.size,130);assert.equal(s.y,15);assert.equal(s.faceX,76);assert.equal(s.faceY,13);
  assert.equal(Array.from(normalize({name:'😀'.repeat(41)}).name).length,38);
});
test('drawing matches preview geometry, preserves both caption lines and restores caller state',()=>{
  const ctx=context(),style={...presets.paper,name:'Sample speaker',role:'Example role'};
  const phrase='What pays the bills while you wait?';
  const before=layout(ctx,style,phrase);
  assert.deepEqual(ctx.paint,[]);
  const result=draw(ctx,style,phrase);
  assert.deepEqual(result,before);
  check(ctx,result);
  assert.deepEqual(result.caption.lines,['What pays the bills','while you wait?']);
  assert.deepEqual(ctx.text.map(entry=>entry.value),[style.name,style.role,...result.caption.lines]);
  assert.ok(ctx.paint.some(entry=>entry.colour===style.accent));
  assert.ok(ctx.paint.every(entry=>entry.alpha===1));
  assert.equal(ctx.font,'400 12px Arial');assert.equal(ctx.globalAlpha,.4);assert.equal(ctx.stack.length,0);
  assert.ok(ctx.text.every(entry=>entry.max>0));
  assert.equal(result.captionAdjusted,false);assert.equal(result.brandAdjusted,false);
});
test('identity is optional and stays visible between spoken captions',()=>{
  const ctx=context();
  const empty=draw(ctx,{role:'No name',protect:true},' ');
  assert.ok(empty.face);assert.equal(ctx.paint.length,0);
  const branded=draw(ctx,{name:'Speaker',corner:'right'},'');
  assert.ok(branded.brand);assert.ok(!branded.caption);
  assert.ok(Math.abs(branded.brand.x+branded.brand.w-ctx.canvas.width*.87)<1e-5);
});
test('a protected face moves labels out of the way and a fully reserved frame suppresses overlays',()=>{
  const ctx=context(180,320);
  const style={protect:true,name:'Test Name',role:'Example role',y:65,faceX:50,faceY:65,faceW:40,faceH:25};
  const result=layout(ctx,style,'This is a sample');
  assert.deepEqual(result.face,{x:54,y:168,w:72,h:80});
  assert.ok(result.captionAdjusted&&result.caption&&result.brand);
  check(ctx,result);
  const blocked=draw(ctx,{...style,faceW:100,faceH:100},'Hello');
  assert.ok(blocked.captionHidden&&blocked.brandHidden);
  assert.equal(ctx.paint.length,0);
});
test('tiny, phone, square, wide and tall frames never draw over protected pixels or truncate cue text',()=>{
  let seed=73;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [width,height] of [[120,200],[320,480],[1080,1920],[1080,1080],[1920,1080],[960,120],[120,960]]){
    const ctx=context(width,height);
    for(let i=0;i<100;i++){
      const content=i%2?'Plan your income for the year ahead.':'$'+'123'.repeat(16);
      const result=layout(ctx,{protect:true,name:'M'.repeat(38),role:'W'.repeat(48),
        corner:i%2?'right':'left',size:random()*50+80,y:random()*65+15,
        faceX:random()*100,faceY:random()*100,faceW:random()*100,faceH:random()*100},content);
      check(ctx,result);
      if(result.caption)assert.equal(result.caption.lines.join(' '),content);
      else assert.equal(result.captionHidden,true);
    }
  }
});
