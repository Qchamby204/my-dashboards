/* Fast path for untrimmed, compatible camera clips. Rebuild a flat MP4 using only
   referenced A/V chunks. No source movie metadata, side tracks or external URLs.
   Unsupported layouts must fall back to the rendered export. */
(()=>{
  'use strict';
  const MAX_SAMPLES=80000, MAX_CHUNKS=40000;
  const ensure=(ok,why='Unsupported video layout')=>{if(!ok)throw Error(why);};
  const bytes=(...n)=>Uint8Array.of(...n);
  const str=s=>new TextEncoder().encode(s);
  const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
  const uint=(b,pos)=>view(b).getUint32(pos);
  const ushort=(b,pos)=>view(b).getUint16(pos);
  const large=(b,p)=>{
    const n=uint(b,p)*4294967296+uint(b,p+4);
    ensure(Number.isSafeInteger(n));return n;
  };
  const type=(b,i)=>String.fromCharCode(...b.subarray(i,i+4));
  const concat=(...parts)=>{
    const out=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));
    let p=0;
    for(const x of parts){out.set(x,p);p+=x.length;}
    return out;
  };
  const words=arr=>{
    const b=new Uint8Array(arr.length*4),d=view(b);
    arr.forEach((n,i)=>{ensure(Number.isInteger(n)&&n>=-2147483648&&n<=4294967295);d.setUint32(i*4,n);});return b;
  };
  const u32=(...a)=>words(a);
  const box=(name,...parts)=>concat(u32(8+parts.reduce((n,b)=>n+b.length,0)),str(name),...parts);
  const full=(name,flags,...parts)=>box(name,u32(flags),...parts);
  const identity=u32(65536,0,0,0,65536,0,0,0,0x40000000);
  function header(b,p,end){
    const n=uint(b,p),head=n===1?16:8;
    const stop=n===0?end:p+(n===1?large(b,p+8):n);
    ensure(stop>=p+head&&stop<=end);return {tag:type(b,p+4),start:p+head,stop};
  }
  function list(b,p=0){
    const out=[];
    while(p<b.length){
      ensure(out.length<256);
      const {tag,start,stop}=header(b,p,b.length);
      out.push({tag,b:b.subarray(start,stop)});p=stop;
    }
    return out;
  }
  function one(boxes,name,required=true){
    const matches=boxes.filter(x=>x.tag===name);
    ensure(matches.length===1||(!required&&!matches.length));return matches[0]?.b;
  }
  const child=(boxes,name)=>list(one(boxes,name));
  const equal=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
  function descriptor(buf,at,tag){
    ensure(buf[at++]===tag);
    let n=0;
    for(let i=0;i<4;i++){
      ensure(at<buf.length);
      const b=buf[at++];n=n*128+(b&127);
      if(!(b&128)){ensure(at+n<=buf.length);return buf.subarray(at,at+n);}
    }
    ensure(false);
  }
  function description(sd,video,scale){
    ensure(uint(sd,4)===1);
    const entries=list(sd,8);
    ensure(entries.length===1);
    const {tag,b}=entries[0];
    ensure(ushort(b,6)===1);
    if(video){
      ensure(['avc1','hvc1','hev1'].includes(tag),'Requires AVC or HEVC video');
      const extras=list(b,78),codec=tag==='avc1'?'avcC':'hvcC',config=one(extras,codec);
      ensure(config.length>=7&&config.length<65536&&config[0]===1);
      ensure(!extras.some(x=>['dvcC','dvvC','sinf'].includes(x.tag)));
      // Normalise vendor strings and bit rate fields across takes.
      const raw=b.slice(0,78);
      raw.fill(0,8,24);raw.fill(0,42,74);
      ensure(ushort(raw,24)>0&&ushort(raw,26)>0);
      const fields=[raw,box(codec,config)];
      for(const key of ['pasp','colr','clap','fiel','mdcv','clli']){
        const payload=one(extras,key,false);
        if(payload){
          ensure(payload.length<=64);
          if(key==='colr')ensure(['nclx','nclc'].includes(type(payload,0)));
          fields.push(box(key,payload));
        }
      }
      return box(tag,...fields);
    }
    ensure(tag==='mp4a'&&ushort(b,8)<=1,'Requires AAC audio');
    const extras=list(b,ushort(b,8)===1?44:28);
    const wave=one(extras,'wave',false);
    const es=descriptor(one(wave?list(wave):extras,'esds'),4,3);
    ensure(!(es[2]&224));
    const dec=descriptor(es,3,4);
    ensure(dec[0]===64);
    const asc=descriptor(dec,13,5);
    ensure(asc.length>=2&&asc.length<=32&&(asc[0]>>3)===2,'Requires AAC-LC');
    const frequency=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000][((asc[0]&7)<<1)|(asc[1]>>7)];
    const channels=(asc[1]>>3)&15;
    ensure(scale===frequency&&scale<=65535&&(channels===1||channels===2)&&!(asc[1]&4));
    const desc=(n,...fields)=>{const payload=concat(...fields);return concat(bytes(n,payload.length),payload);};
    const stream=desc(3,bytes(0,2,0),desc(4,bytes(64,21,0,0,0),u32(0,0),desc(5,asc)),desc(6,bytes(2)));
    return box('mp4a',u32(0,1,0,0,channels*65536+16,0,scale*65536),full('esds',0,stream));
  }
  function times(b,count,signed){
    const out=new Int32Array(count),n=uint(b,4);
    ensure(n<=count&&b.length===8+n*8&&b[0]<=(signed?1:0));
    let i=0;
    for(let j=8;j<b.length;j+=8){
      const size=uint(b,j),value=b[0]===1?view(b).getInt32(j+4):uint(b,j+4);
      ensure(size>0&&i+size<=count&&value<2147483648&&(signed||value>0));
      out.fill(value,i,i+size);i+=size;
    }
    ensure(i===count);return out;
  }
  function samples(st,mdat){
    const size=one(st,'stsz'),fixed=uint(size,4),n=uint(size,8);
    ensure(n>0&&n<=MAX_SAMPLES&&size.length===12+(fixed?0:4*n));
    const sizes=Array.from({length:n},(_,i)=>fixed||uint(size,12+4*i));
    ensure(sizes.every(x=>x>0));
    const small=one(st,'stco',false),offsets=small||one(st,'co64'),count=uint(offsets,4);
    ensure(count>0&&count<=MAX_CHUNKS&&offsets.length===8+count*(small?4:8));
    const sc=one(st,'stsc'),runs=uint(sc,4);
    ensure(runs>0&&runs<=count&&sc.length===8+runs*12&&uint(sc,8)===1);
    const chunks=[];
    let j=8,index=0;
    for(let i=1;i<=count;i++){
      if(j+12<sc.length&&uint(sc,j+12)===i)j+=12;
      const num=uint(sc,j+4);
      ensure(num>0&&uint(sc,j+8)===1&&index+num<=n);
      const start=small?uint(offsets,4+i*4):large(offsets,i*8);
      let stop=start;
      for(let k=index;k<index+num;k++)stop+=sizes[k];
      ensure(mdat.some(m=>start>=m.start&&stop<=m.stop));
      chunks.push({index,start,stop,num});index+=num;
    }
    ensure(index===n&&j+12===sc.length);
    return {chunks,sizes};
  }
  function scaleOf(b){
    ensure(b[0]<=1);
    const scale=uint(b,b[0]===1?20:12);ensure(scale>0&&scale<=10000000);return scale;
  }
  function readTrack(trak,movie,mdat,soundOnly){
    const mdia=child(trak,'mdia'),kind=type(one(mdia,'hdlr'),8);
    if(kind!=='soun'&&(soundOnly||kind!=='vide'))return null;
    const video=kind==='vide',scale=scaleOf(one(mdia,'mdhd'));
    const tk=one(trak,'tkhd'),base=tk[0]===1?52:40;
    ensure(tk[0]<=1&&tk.length>=base+44&&(tk[3]&1));
    const geometry=tk.slice(base,base+44);
    const st=child(child(mdia,'minf'),'stbl');
    ensure(!one(st,'senc',false)&&!one(st,'saiz',false));
    const entry=description(one(st,'stsd'),video,scale);
    const {chunks,sizes}=samples(st,mdat),count=sizes.length;
    const delta=times(one(st,'stts'),count,false),ct=one(st,'ctts',false);
    ensure(video||!ct);
    const offsets=ct?times(ct,count,true):new Int32Array(count);
    const ticks=delta.reduce((n,d)=>n+d,0);
    ensure(ticks/scale<=1800&&ticks<4294967296);
    let skip=0,span=ticks;
    const edits=one(trak,'edts',false);
    if(edits){
      const elst=one(list(edits),'elst'),wide=elst[0]===1;
      ensure(elst[0]<=1&&uint(elst,4)===1&&uint(elst,wide?24:16)===65536,'Unsupported source edits');
      span=(wide?large(elst,8):uint(elst,8))*scale/movie;
      skip=wide?large(elst,16):uint(elst,12);
    }
    ensure(span>0&&skip<Math.min(ticks,scale));
    let sync=[];
    if(video){
      const index=one(st,'stss',false);
      if(index){
        const size=uint(index,4);
        ensure(size>0&&size<=count&&index.length===8+size*4);
        sync=Array.from({length:size},(_,i)=>uint(index,8+4*i));
        ensure(sync[0]===1&&sync.every((s,i)=>s<=count&&(i===0||s>sync[i-1])));
      }else sync=sizes.map((_,i)=>i+1);
      let pts=Infinity,at=0;
      offsets.forEach((c,i)=>{ensure(Math.abs(c)<=scale);pts=Math.min(pts,at+c);at+=delta[i];});
      ensure(pts===skip&&Math.abs(span-ticks)<=Math.ceil(scale/movie)+1,'Unsupported video edit');
    }else{
      ensure(skip<=4096&&Math.abs(span+skip-ticks)<=1100,'Unsupported audio edit');
      ensure(delta.every((d,i)=>d===1024||(i===count-1&&d<=1024)));
    }
    return {video,geometry,scale,entry,skip,chunks,sizes,delta,offsets,sync,ticks,span};
  }
  async function parse(file,soundOnly=false){
    let movie,p=0,n=0;
    const mdat=[];
    while(p<file.size){
      ensure(++n<=256);
      const bytes=new Uint8Array(await file.slice(p,p+16).arrayBuffer());
      const h=header(bytes,0,file.size-p);h.start+=p;h.stop+=p;
      ensure(h.tag!=='moof','Fragmented movie');
      if(h.tag==='moov'){
        ensure(!movie&&h.stop-h.start<=8*1024*1024);
        movie=list(new Uint8Array(await file.slice(h.start,h.stop).arrayBuffer()));
      }else if(h.tag==='mdat')mdat.push(h);
      p=h.stop;
    }
    ensure(movie&&mdat.length&&mdat.length<32&&!one(movie,'mvex',false));
    const scale=scaleOf(one(movie,'mvhd')),tracks={};
    for(const tr of movie.filter(x=>x.tag==='trak')){
      const t=readTrack(list(tr.b),scale,mdat,soundOnly);if(!t)continue;
      const key=t.video?'video':'audio';ensure(!tracks[key]);tracks[key]=t;
    }
    const {video,audio}=tracks;
    if(soundOnly){
      ensure(audio,'No AAC audio track');
      return tracks;
    }
    ensure(video&&audio,'A video and audio track are required');
    ensure(Math.abs(video.ticks/video.scale-audio.span/audio.scale)<.05,'Different picture and audio lengths');
    return tracks;
  }
  const state=t=>({video:t.video,geometry:t.geometry,scale:t.scale,entry:t.entry,skip:t.skip,
    sizes:[],sync:[],delta:[],offsets:[],chunks:[],ticks:0});
  function append(track,src,from,until,parts){
    ensure(track.scale===src.scale&&equal(track.entry,src.entry)&&equal(track.geometry,src.geometry),'Different camera settings');
    ensure(from<until&&until<=src.sizes.length);
    if(track.video){
      for(const keyframe of src.sync)track.sync.push(track.sizes.length+keyframe);
    }
    for(let i=from;i<until;i++){
      const d=track.video?src.delta[i]:1024;
      track.sizes.push(src.sizes[i]);track.delta.push(d);track.ticks+=d;
      if(track.video)track.offsets.push(src.offsets[i]+track.skip-src.skip);
    }
    for(const chunk of src.chunks){
      const lo=Math.max(from,chunk.index),hi=Math.min(until,chunk.index+chunk.num);
      if(hi<=lo)continue;
      let {start,stop}=chunk;
      for(let i=chunk.index;i<lo;i++)start+=src.sizes[i];
      for(let i=hi;i<chunk.index+chunk.num;i++)stop-=src.sizes[i];
      const part={start,stop,num:hi-lo};
      parts.push(part);track.chunks.push(part);
    }
  }
  function compress(name,array){
    const rows=[];
    for(let i=0;i<array.length;){
      let j=i+1;
      while(j<array.length&&array[j]===array[i])j++;
      rows.push(j-i,array[i]);i=j;
    }
    return full(name,array.some(x=>x<0)?0x01000000:0,u32(rows.length/2),words(rows));
  }
  function trackBox(t,duration,start){
    const {video,scale,sizes,geometry,delta,sync,offsets,chunks,skip}=t;
    const id=video?1:2;
    const tk=full('tkhd',7,u32(0,0,id,0,duration,0,0,0,video?0:0x01000000),geometry);
    const edit=box('edts',full('elst',0,u32(1,duration,skip,65536)));
    const md=full('mdhd',0,u32(0,0,scale,t.ticks,0x55c40000));
    const hd=full('hdlr',0,u32(0),str(video?'vide':'soun'),u32(0,0,0),str(video?'Video':'Audio'),bytes(0));
    const info=video?full('vmhd',1,u32(0,0)):full('smhd',0,u32(0));
    const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
    const sc=[],co=[];
    chunks.forEach((c,i)=>{
      if(!i||chunks[i-1].num!==c.num)sc.push(i+1,c.num,1);
      co.push(start+c.offset);
    });
    const tables=[full('stsd',0,u32(1),t.entry),compress('stts',delta)];
    if(video){
      tables.push(full('stss',0,u32(sync.length),words(sync)));
      if(offsets.some(x=>x))tables.push(compress('ctts',offsets));
    }
    tables.push(full('stsc',0,u32(sc.length/3),words(sc)),full('stsz',0,u32(0,sizes.length),words(sizes)),full('stco',0,u32(chunks.length),words(co)));
    return box('trak',tk,edit,box('mdia',md,hd,box('minf',info,dinf,box('stbl',...tables))));
  }
  async function join(files){
    ensure(Array.isArray(files)&&files.length>=2&&files.length<=4);
    ensure(files.every(f=>f instanceof Blob&&f.size>32)&&files.reduce((n,f)=>n+f.size,0)<2**31);
    const media=[];
    let video,audio,length=0;
    for(const file of files){
      const input=await parse(file),parts=[];
      if(!video){video=state(input.video);audio=state(input.audio);}
      append(video,input.video,0,input.video.sizes.length,parts);
      // Retain only the initial AAC encoder lead-in. Align every subsequent
      // boundary to the cumulative video clock, to within one AAC packet.
      const a=input.audio,first=audio.sizes.length===0;
      const skip=first?0:Math.floor(a.skip/1024);
      const target=Math.round(video.ticks/video.scale*audio.scale)+audio.skip;
      const until=Math.min(a.sizes.length,skip+Math.ceil(target/1024)-audio.sizes.length);
      append(audio,a,skip,until,parts);
      ensure(Math.abs(audio.ticks-target)<1024,'Incompatible audio padding');
      let last=0;
      for(const part of parts.sort((x,y)=>x.start-y.start)){
        ensure(part.start>=last);last=part.stop;
        part.offset=length;length+=part.stop-part.start;
        const prev=media[media.length-1];
        if(prev&&prev.file===file&&prev.stop===part.start)prev.stop=part.stop;
        else media.push({file,start:part.start,stop:part.stop});
      }
    }
    const end=Math.round(video.ticks/video.scale*audio.scale)+audio.skip;
    if(end<audio.ticks){audio.delta[audio.delta.length-1]-=audio.ticks-end;audio.ticks=end;}
    const duration=Math.round(video.ticks/video.scale*1000);
    const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2mp41'));
    const mvhd=full('mvhd',0,u32(0,0,1000,duration,65536,0x01000000,0,0),identity,u32(0,0,0,0,0,0,3));
    const movie=at=>box('moov',mvhd,trackBox(video,duration,at),trackBox(audio,duration,at));
    const start=ftyp.length+movie(0).length+8;
    const data=media.map(m=>m.file.slice(m.start,m.stop));
    return new Blob([ftyp,movie(start),u32(length+8),str('mdat'),...data],{type:'video/mp4'});
  }
  // Build a small Web Audio input without decoding the picture or allocating a
  // buffer for the original movie. Keep the encoder delay and final short
  // packet exactly as stored so pauses stay aligned with the clip timeline.
  async function audioOnly(file){
    ensure(file instanceof Blob&&file.size>32,'Expected an MP4 or MOV clip');
    const {audio}=await parse(file,true);
    let length=0,previous=0;
    for(const chunk of audio.chunks){
      ensure(chunk.start>=previous,'Unsupported audio chunk order');
      previous=chunk.stop;
      chunk.offset=length;length+=chunk.stop-chunk.start;
    }
    ensure(length<=128*1024*1024,'Audio too large to analyze');
    const duration=Math.round(audio.span);
    ensure(duration>0,'Empty audio');
    audio.geometry=concat(identity,u32(0,0));
    const ftyp=box('ftyp',str('M4A '),u32(512),str('M4A isomiso2mp41'));
    const mvhd=full('mvhd',0,u32(0,0,audio.scale,duration,65536,0x01000000,0,0),identity,u32(0,0,0,0,0,0,3));
    const movie=at=>box('moov',mvhd,trackBox(audio,duration,at));
    const start=ftyp.length+movie(0).length+8;
    const data=audio.chunks.map(c=>file.slice(c.start,c.stop));
    return new Blob([ftyp,movie(start),u32(length+8),str('mdat'),...data],{type:'audio/mp4'});
  }
  globalThis.HeraldJoin=Object.freeze({join,audioOnly});
})();
