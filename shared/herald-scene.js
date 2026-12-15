/* An illustrated view across the Red River for the style preview only. */
(()=>{
  'use strict';
  function draw(ctx){
    const {width,height}=ctx.canvas;
    if(!width||!height)return;
    const unit=Math.min(height/620,Math.max(height/960,width/540));
    const left=270-width/(2*unit),right=540-left,top=535-.56*height/unit,bottom=top+height/unit;
    ctx.save();
    ctx.translate(-left*unit,-top*unit);ctx.scale(unit,unit);
    let seed=1873;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function gradient(a,b,stops){
      const g=ctx.createLinearGradient(0,a,0,b);
      stops.forEach(([at,col])=>g.addColorStop(at,col));return g;
    }
    const rect=(fill,x,y,w,h)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
    function circle(fill,x,y,r){
      ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    function shape(fill,...points){
      ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
      ctx.closePath();ctx.fill();
    }
    function path(data,fill,stroke,size=1){
      const p=new Path2D(data);
      if(fill){ctx.fillStyle=fill;ctx.fill(p);}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=size;ctx.stroke(p);}
    }
    function line(color,size,x,y,u,v){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke();
    }
    // A high northern sky with backlit ribbons of cloud.
    rect(gradient(0,519,[[0,'#163556'],[.31,'#5887a3'],[.52,'#e4a99b'],[.72,'#ffb66f'],[.87,'#ffcf8f'],[1,'#f68160']]),
      left-1,top-1,right-left+2,530-top);
    const light=ctx.createRadialGradient(306,367,31,306,367,240);
    light.addColorStop(0,'#ffea99');light.addColorStop(.47,'#ffb57388');light.addColorStop(1,'#ff907000');
    rect(light,66,125,480,400);
    circle('#fff6cb',306,371,56);
    const cloud=(x,y,w,h,col)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(w/250,h/36);
      path('M0 32 Q32 28 36 22 Q55 21 73 10 Q112 11 121 0 Q129 5 152 3 L145 8 Q182 10 195 19 L237 22 L180 25 L250 30 L137 29 L175 32 L68 32 L0 36 Z',col);
      ctx.restore();
    };
    for(let x=left-290;x<right+160;x+=165+rand()*145){
      cloud(x,188+rand()*71,116+rand()*255,14+rand()*29,'#fcc5a853');
      cloud(x-125,313+rand()*57,184+rand()*141,9+rand()*13,'#fa986f82');
      cloud(x,403+rand()*22,216+rand()*65,7+rand()*16,'#fa94645c');
    }
    cloud(-78,276,317,26,'#faf0c779');
    cloud(326,366,275,11,'#ffcb84ce');
    for(const [x,y,s] of [[115,266,.7],[153,240,1.1],[184,254,.64],[205,225,.58],[240,237,.38]]){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.12);
      path('M-14 -4 Q-3 -4 0 1 Q5 -4 13 -3 Q5 -2 0 4 Q-6 -2 -14 -4','#2c4151');ctx.restore();
    }
    // Downtown, seen through two layers of evening haze.
    function building(x,y,w,face,side){
      rect(face,x,y,w,522-y);
      rect(side,x+w*.72,y,w*.28,522-y);
      rect('#ffd99b8c',x+w*.72,y,w*.28,1.5);
      for(let row=y+5;row<499;row+=7){
        for(let col=x+3;col<x+w*.73-4;col+=6){
          if(rand()<.48)rect(rand()<.29?'#ffd19bbf':'#f3b49753',col,row,3.6,2);
        }
      }
    }
    for(let x=left-35;x<right;){
      const w=9+rand()*22,y=438+rand()*46;
      rect('#ba716881',x,y,w,523-y);
      rect('#c3756685',x+2,y-4,w*.65,5);x+=w+rand()*3;
    }
    for(let x=left-50;x<right;x+=40+rand()*22){
      if(x<82||x>470)building(x,398+rand()*49,27+rand()*24,'#655774','#ae7774');
    }
    building(11,368,37,'#424665','#ad7268');
    building(15,360,29,'#55506b','#ae7470');
    building(49,398,32,'#655476','#b56966');
    building(77,427,46,'#514e6c','#875f6e');
    building(232,453,37,'#984f5d','#d18368');
    // Canadian Museum for Human Rights. Faceted glass tower and curved sails.
    shape('#4d566f',157,428,171,354,184,346,178,427);
    shape('#ffcb91',178,426,184,346,192,361,186,432);
    shape('#8badb0',163,408,172,355,178,352,171,411);
    for(let i=0;i<11;i++)line('#2c4a6659',.9,169-i,357+i*5,186-i*.53,352+i*5);
    path('M104 469 Q125 418 169 385 Q190 415 223 424 Q203 444 194 477 Z','#835d6e');
    path('M104 470 Q122 411 168 387 Q145 422 164 458 Z','#e9936f');
    path('M112 470 Q129 423 173 409 Q199 422 199 465 Z','#547589');
    path('M154 482 Q151 429 222 412 Q212 442 229 456 L207 484 Z','#274b62');
    path('M158 457 Q171 427 222 412 Q206 421 196 452 Z','#8eabb1');
    path('M155 462 Q176 424 223 412 M121 442 Q138 421 174 409',null,'#fdd8a4',2);
    shape('#d98469',112,445,152,459,151,490,101,480);
    shape('#ab5b55',108,469,139,443,158,465,152,489,91,491);
    shape('#e9945f',176,468,201,440,231,453,247,497,151,499);
    shape('#814e5c',201,440,211,490,177,489,176,468);
    function bank(y,r,color){
      rect(color,left-1,y,right-left+2,527-y);
      for(let x=left-20;x<right+20;x+=r*.62){
        const radius=r*(.45+rand()*.68);
        circle(color,x,y-rand()*r*.8,radius);
      }
    }
    bank(494,13,'#693d50');bank(507,13,'#283e53');
    // Broken bands of dusk reflected on the river.
    rect(gradient(518,900,[[0,'#e18b68'],[.17,'#876072'],[.47,'#3c5469'],[.77,'#1a4059'],[1,'#0c253c']]),
      left-1,518,right-left+2,bottom-516);
    for(let i=0;i<510;i++){
      const x=left+rand()*(right-left),r=rand(),y=523+r*r*(bottom-523);
      rect(rand()>.48?'#1a2e515a':'#ffb18a32',x,y,7+rand()*52,1+rand()*2);
    }
    for(let i=0;i<180;i++){
      const r=rand(),y=521+r*r*363,w=rand()*(52-r*25)+2;
      ctx.globalAlpha=1-r*.94;
      rect(rand()>.5?'#ffd38b':'#ff9d6b',306+(rand()-.5)*(174-r*85)-w/2,y,w,1+rand()*2.5);
    }
    ctx.globalAlpha=1;
    // The Esplanade Riel's tilted pylon, cable fan and lookout pavilion.
    const cream='#fff0c8',shadow='#20364a';
    shape(shadow,354,516,413,289,404,453,390,540);
    shape(cream,351,494,413,289,382,508,380,562,356,565);
    shape('#d5916b',371,512,413,289,382,508,380,561,370,565);
    shape('#455565',382,510,413,289,405,430,396,512);
    for(let i=0;i<12;i++){
      const end=-41+i*30;
      line('#70455a8f',2.3,412-i*2,298+i*6,end,510);
      line(cream,1.5,411-i*2,297+i*6,end,509);
    }
    for(let i=0;i<10;i++)line(cream,1.7,411-i*.4,296+i*6,442+i*26,510);
    for(let x=-332;x<right+440;x+=342){
      shape(shadow,x-15,520,x-9,533,x-7,553,x+7,553,x+10,533,x+15,520);
      shape('#bd7260',x-15,520,x-10,535,x-7,553,x-4,551,x-6,529,x+4,521);
      rect(shadow,x-12,550,25,7);
    }
    shape(shadow,344,510,355,560,353,570,401,570,396,553,404,510);
    shape('#d58967',343,510,366,553,368,568,352,568,354,554);
    rect('#102a42',339,564,70,9);
    rect(shadow,left-1,509,right-left+2,14);
    rect(cream,left-1,507,right-left+2,4);
    line(cream,1,left,500,right,500);
    for(let x=left;x<right;x+=7)line(cream,.85,x,500,x,509);
    for(let x=left+25;x<right;x+=53){
      line('#2d384a',1.8,x,507,x,488);circle('#fff9c0',x,488,2.8);
    }
    shape('#16354a',353,504,363,479,456,479,473,508,454,521,378,521);
    shape('#f9bb77',363,487,459,486,465,504,361,505);
    for(let x=368;x<463;x+=10)line('#614354',2.3,x,486,x+2,505);
    path('M341 487 Q373 473 404 467 Q438 470 484 483 L475 490 L348 491 Z',cream);
    shape('#8b5260',342,487,484,483,475,490,349,491);
    path('M348 512 Q412 522 485 508 L463 520 Q416 533 370 522 Z','#efa56d');
    // Discontinuous reflections of the bridge and its lit windows.
    for(let i=0;i<125;i++){
      const d=rand(),x=352+rand()*56+d*21;
      rect(rand()<.13?'#e59670a9':'#142d478e',x-10,574+d*163,rand()*27,1+rand()*3);
    }
    for(let i=0;i<28;i++)rect('#f8bc7da8',414+rand()*55,524+rand()*64,rand()*14,1.5);
    ctx.restore();
  }
  globalThis.HeraldScene=Object.freeze({draw});
})();
