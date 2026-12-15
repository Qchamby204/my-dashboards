/* Optional real-time assembly for trims and clips that need re-encoding.
   Only object URLs, media elements, a canvas and Web Audio enter this pipeline. */
(()=>{
  'use strict';
  const formats=[
    'video/mp4;codecs=avc1.42E028,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9,opus'
  ];
  const audioType=()=>globalThis.AudioContext||globalThis.webkitAudioContext;
  function supported(){
    try{
      return !!(globalThis.HTMLCanvasElement?.prototype.captureStream && audioType() &&
        globalThis.MediaRecorder?.isTypeSupported && formats.some(m=>MediaRecorder.isTypeSupported(m)));
    }catch{return false;}
  }
  const cancelled=()=>new DOMException('Export cancelled.','AbortError');
  function recorderFor(stream){
    for(const mimeType of formats){
      if(!MediaRecorder.isTypeSupported(mimeType))continue;
      try{
        return new MediaRecorder(stream,{mimeType,videoBitsPerSecond:8000000,audioBitsPerSecond:160000});
      }catch{/* Try the next advertised encoder. */}
    }
    throw Error('This browser could not open a video encoder. Try another browser or matching untrimmed clips.');
  }
  function dimensions(canvas,source){
    const w=source.videoWidth,h=source.videoHeight;
    const scale=Math.min(1,1920/Math.max(w,h),1080/Math.min(w,h));
    canvas.width=Math.max(2,2*Math.round(w*scale/2));
    canvas.height=Math.max(2,2*Math.round(h*scale/2));
  }
  function paint(ctx,video){
    const {width:w,height:h}=ctx.canvas;
    const scale=Math.min(w/video.videoWidth,h/video.videoHeight);
    const dw=video.videoWidth*scale,dh=video.videoHeight*scale;
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
    ctx.drawImage(video,(w-dw)/2,(h-dh)/2,dw,dh);
  }
  // Exclusions use the original recording clock. Keep an independent caption
  // offset per interval so we never advance the script through deleted speech.
  function plan({start,end,cuts=[]}){
    const intervals=[];
    let cursor=start,offset=0;
    function retain(until){
      if(until<=cursor)return;
      intervals.push({start:cursor,end:until,offset});
      offset+=until-cursor;
    }
    const invalid=()=>Error('Check the cut times. Cuts must be in order, inside the trim and cannot overlap.');
    if(!Array.isArray(cuts))throw invalid();
    for(const cut of cuts){
      if(!Number.isFinite(cut?.start)||!Number.isFinite(cut.end)||
        cut.start<cursor||cut.end<=cut.start||cut.end>end)throw invalid();
      retain(cut.start);cursor=cut.end;
    }
    retain(end);
    if(!intervals.length)throw Error('Leave some footage in every clip.');
    return {intervals,length:offset};
  }
  async function render(parts,{signal,onProgress,onFrame,canvas}={}){
    if(signal?.aborted)throw cancelled();
    if(!supported())throw Error('This browser cannot render video here. Try matching untrimmed clips.');
    if(!canvas||!Array.isArray(parts)||!parts.length||parts.some(p=>!(p?.file instanceof Blob)||!p.file.size||
      !Number.isFinite(p.start)||!Number.isFinite(p.end)||p.start<0||p.end<=p.start)){
      throw Error('Choose a video and a valid start and end time for every clip.');
    }
    const plans=parts.map(plan);
    const context=canvas.getContext('2d',{alpha:false});
    if(!context)throw Error('The video preview could not be opened.');
    const clips=[],tracks=[],chunks=[];
    let audio,recorder,bus,complete=false,stopping=false,stopped=false;
    const aborter=new AbortController(),job=aborter.signal;
    const fail=error=>{if(!complete&&!job.aborted)aborter.abort(error);};
    const cancel=()=>fail(cancelled());
    const interrupt=()=>fail(Error('Export interrupted. Keep Herald open in the foreground and try again.'));
    const visibility=()=>{if(document.hidden)interrupt();};
    // Every wait has its own deadline, and all pending work shares one stop signal.
    function wait(begin,ms,message){
      return new Promise((resolve,reject)=>{
        if(job.aborted)return reject(job.reason);
        let cleanup;
        const end=(fn,value)=>{
          clearTimeout(timer);job.removeEventListener('abort',onAbort);
          cleanup?.();fn(value);
        };
        const onAbort=()=>end(reject,job.reason);
        const timer=setTimeout(()=>end(reject,Error(message)),ms);
        job.addEventListener('abort',onAbort,{once:true});
        try{cleanup=begin(value=>end(resolve,value),reason=>end(reject,reason));}
        catch(e){end(reject,e);}
      });
    }
    function guarded(promise,ms,message){
      return wait((ok,bad)=>{promise.then(ok,()=>bad(Error(message)));},ms,message);
    }
    function ready(video,timing){
      const loaded=()=>video.readyState>=2&&!video.seeking;
      if(loaded())return Promise.resolve();
      return wait(ok=>{
        const test=()=>{if(loaded())ok();};
        const events=['loadeddata','canplay','seeked','timeupdate'];
        events.forEach(name=>video.addEventListener(name,test));
        return ()=>events.forEach(name=>video.removeEventListener(name,test));
      },18000,timing?'Unable to seek to that trim point. Try a different trim.':'Could not load a clip. Try a different video format.');
    }
    async function seek(video,start){
      if(job.aborted)throw job.reason;
      if(start>=video.duration)throw Error('The selected cut is beyond the end of this recording.');
      if(start!==video.currentTime){
        video.currentTime=start;
        await ready(video,true);
      }
    }
    async function prepare(part,index,start){
      const video=document.createElement('video'),url=URL.createObjectURL(part.file);
      const clip={video,url,index};
      clips.push(clip);
      video.playsInline=true;video.preload='auto';video.disableRemotePlayback=true;
      video.onerror=()=>fail(Error('Clip '+(index+1)+' could not be decoded. Try another video format.'));
      // Route file audio directly to the recorder. Muting the element itself would also mute the recording.
      clip.source=audio.createMediaElementSource(video);
      clip.source.connect(bus);
      video.src=url;video.load();
      await ready(video,false);
      if(!video.videoWidth||!video.videoHeight||part.end>video.duration+.1||part.start>=video.duration){
        throw Error('Check the video and trim times for clip '+(index+1)+'.');
      }
      await seek(video,start);
      return clip;
    }
    function draw(clip,time){
      paint(context,clip.video);
      if(!onFrame)return;
      context.save();
      try{onFrame(context,clip.index,Math.max(0,time));}finally{context.restore();}
    }
    function play(clip,{start,end,offset},elapsed,total){
      const {video}=clip;
      return wait((ok,bad)=>{
        let frame,last=performance.now(),lastTime=start;
        const tick=()=>{
          try{
            if(job.aborted)return;
            const time=video.currentTime;
            if(time>lastTime){last=performance.now();lastTime=time;}
            if(time>=end||video.ended){
              video.pause();
              if(time<end-.15)bad(Error('A video ended too early. Check its trim times.'));
              else ok();
              return;
            }
            if(performance.now()-last>2400)return bad(Error('A clip stopped playing. Keep the screen awake and try again.'));
            const local=Math.max(0,time-start);
            if(video.readyState>=2)draw(clip,offset+local);
            onProgress?.(Math.min(.99,(elapsed+local)/total));
            frame=requestAnimationFrame(tick);
          }catch(err){bad(err);}
        };
        video.play().catch(()=>bad(Error('Playback was blocked. Keep Herald in front and try exporting again.')));
        frame=requestAnimationFrame(tick);
        return ()=>{cancelAnimationFrame(frame);video.pause();};
      },(end-start)*1000+8000,'A clip took too long to play. Try a shorter recording.');
    }
    signal?.addEventListener('abort',cancel,{once:true});
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',interrupt);
    try{
      const Audio=audioType();
      audio=new Audio({latencyHint:'interactive'});
      bus=audio.createMediaStreamDestination();
      tracks.push(...bus.stream.getAudioTracks());
      // Call resume in the user gesture before the first asynchronous boundary.
      const resume=guarded(audio.resume(),6000,'Tap export again to enable audio in this browser.');
      // Alternate two players for a cut take. The idle player seeks ahead
      // during playback, regardless of how many pauses were removed.
      const preparation=plans.map(({intervals},index)=>Promise.all(
        intervals.slice(0,2).map(({start})=>prepare(parts[index],index,start))
      ));
      const [,players]=await Promise.all([resume,Promise.all(preparation)]);
      if(job.aborted)throw job.reason;
      if(audio.state!=='running')throw Error('The audio device is unavailable. Try exporting again.');
      audio.onstatechange=()=>{if(audio.state!=='running')interrupt();};
      dimensions(canvas,(players[1]||players[0])[0].video);
      const stream=canvas.captureStream(30);
      tracks.push(...stream.getVideoTracks());
      if(!stream.getVideoTracks().length||!bus.stream.getAudioTracks().length)throw Error('This browser cannot record both picture and sound.');
      recorder=recorderFor(new MediaStream(tracks));
      recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
      recorder.onerror=()=>fail(Error('The browser could not encode these clips. Try a different browser or a shorter cut.'));
      recorder.onstop=()=>{stopped=true;if(!stopping)interrupt();};
      draw(clips[0],0);
      recorder.start();
      const total=plans.reduce((n,c)=>n+c.length,0);
      let elapsed=0;
      for(const [index,{intervals}] of plans.entries()){
        for(const [i,range] of intervals.entries()){
          if(job.aborted)throw job.reason;
          const clip=players[index][i%2];
          if(clip.pending){
            // A slow seek must not add a freeze frame to the saved video.
            recorder.pause();
            await clip.pending;
            if(job.aborted)throw job.reason;
            recorder.resume();
          }
          draw(clip,range.offset);
          await play(clip,range,elapsed,total);
          elapsed+=range.end-range.start;
          if(intervals[i+2]){
            clip.pending=seek(clip.video,intervals[i+2].start)
              .then(()=>{clip.pending=null;},fail);
          }
        }
      }
      // Flush the final audio block before asking the recorder for its last chunk.
      await wait(ok=>{const t=setTimeout(ok,65);return ()=>clearTimeout(t);},1500,'Audio could not be finalized.');
      stopping=true;
      await wait(ok=>{
        recorder.addEventListener('stop',ok,{once:true});recorder.stop();
        return ()=>recorder.removeEventListener('stop',ok);
      },15000,'The video could not be finalized. Try a shorter cut.');
      if(!stopped||!chunks.length)throw Error('The browser returned an empty video.');
      const mime=(chunks[0].type||recorder.mimeType).split(';')[0];
      const output=new Blob(chunks,{type:mime});
      complete=true;onProgress?.(1);
      return output;
    }finally{
      complete=true;aborter.abort(cancelled());
      signal?.removeEventListener('abort',cancel);
      window.removeEventListener('pagehide',interrupt);
      document.removeEventListener('visibilitychange',visibility);
      if(recorder){
        recorder.onstop=recorder.ondataavailable=recorder.onerror=null;
        if(recorder.state!=='inactive')try{recorder.stop();}catch{}
      }
      for(const {video,url,source} of clips){
        video.onerror=null;video.pause();source?.disconnect();
        video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
      }
      for(const track of tracks)track.stop();
      if(audio){audio.onstatechange=null;audio.close().catch(()=>{});}
    }
  }
  globalThis.HeraldRender=Object.freeze({supported,render});
})();
