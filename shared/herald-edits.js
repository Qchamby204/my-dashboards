/* Herald's local edit suggestions. All inputs use source seconds.
   Only project() produces times relative to the edited take. */
(()=>{
  'use strict';
  const ms=t=>Math.round(t*1000)/1000;
  const range=c=>Number.isFinite(c?.start)&&Number.isFinite(c.end)&&c.end>c.start&&c.start>=0;
  const ordered=(a,b)=>a.start-b.start||a.end-b.end;

  // Measure quiet intervals in 10 ms windows. Require sustained sound on
  // both sides so room tone, a single click or a silent edge cannot qualify.
  function pauses(samples,rate){
    if(!samples?.length||!Number.isFinite(rate)||rate<1000)return [];
    const size=Math.round(rate*.01),count=Math.floor(samples.length/size);
    if(count<85)return [];
    const levels=new Float32Array(count);
    let peak=0;
    for(let i=0;i<count;i++){
      let energy=0;
      for(let j=i*size;j<(i+1)*size;j++)energy+=samples[j]*samples[j];
      levels[i]=Math.sqrt(energy/size);
      peak=Math.max(peak,levels[i]);
    }
    if(!Number.isFinite(peak)||peak<.01)return [];
    const threshold=Math.min(.006,Math.max(.0005,.025*peak));
    function speech(index,direction){
      let loud=0;
      for(let n=0;n<25;n++,index+=direction)if(levels[index]>threshold*2)loud++;
      return loud>=8;
    }
    const found=[];
    for(let i=0;i<count;){
      if(levels[i]>=threshold){i++;continue;}
      const first=i;
      while(i<count&&levels[i]<threshold)i++;
      if((i-first)*size<rate*.85||!speech(first-1,-1)||!speech(i,1))continue;
      // Keep the previous word's tail and some lead-in to the next word.
      found.push({start:ms(first*size/rate+.2),end:ms(i*size/rate-.18)});
    }
    return found;
  }

  // Never interpret a pasted caption as HTML or emit cue separators from it.
  const text=s=>typeof s==='string'?s
    .replace(/<\/?[a-z][^<>\n]{0,256}>|<\d[\d:.]{7,15}>/gi,'')
    .replace(/&amp;/gi,'&').replace(/&lt;/gi,'＜').replace(/&gt;/gi,'＞')
    .replace(/&nbsp;/gi,' ').replace(/&quot;/gi,'"').replace(/&apos;|&#39;/gi,"'")
    .replace(/-->/g,' ').replace(/</g,'＜').replace(/>/g,'＞')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'')
    .replace(/\s+/g,' ').trim():'';
  function seconds(value){
    const t=/^(?:(\d{1,4}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(value);
    return t?Number(t[1]||0)*3600+Number(t[2])*60+Number(t[3])+Number(t[4])/1000:NaN;
  }
  function parse(input){
    if(typeof input!=='string'||input.length>1048576)return [];
    const cues=[];
    const lines=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').map(s=>s.trim());
    if(/^WEBVTT(?:\s|$)/.test(lines[0]))lines.shift();
    const blocks=lines.join('\n').trim().split(/\n{2,}/);
    for(const block of blocks){
      if(/^(?:NOTE|STYLE|REGION)(?:\s|$)/.test(block))continue;
      const lines=block.split('\n');
      if(!lines[0].includes('-->'))lines.shift(); // Cue ID or SRT index.
      if(lines.length<2)continue;
      const timing=/^([\d:.,]+)\s*-->\s*([\d:.,]+)(?:\s+.*)?$/.exec(lines.shift());
      if(!timing||lines.some(x=>x.includes('-->')))continue;
      const cue={start:seconds(timing[1]),end:seconds(timing[2]),text:text(lines.join(' '))};
      if(range(cue)&&cue.text)cues.push(cue);
      if(cues.length>10000)return [];
    }
    return cues.sort(ordered);
  }

  const combine=(left,right)=>left+(!left||/^[,.:;?!%)\]’]|^'(?:s|t|re|ve|ll|d|m)\b/i.test(right)||/[$£€(\[]$/.test(left)?'':' ')+right;
  // Preserve real word timestamps. For multi-word captions only the segment
  // boundaries are known, so estimate equal word intervals inside that cue.
  function tokens(cues){
    if(!Array.isArray(cues)||cues.length>10000)return [];
    const out=[];
    let characters=0;
    for(const cue of cues.filter(range).sort(ordered)){
      if(typeof cue.text!=='string')continue;
      characters+=cue.text.length;
      if(characters>1048576)return [];
      const label=text(cue.text);
      if(!label)continue;
      const parts=label.split(' '),step=(cue.end-cue.start)/parts.length;
      if(out.length+parts.length>30000||parts.some(word=>word.length>190))return [];
      for(let i=0;i<parts.length;i++){
        const start=ms(cue.start+i*step),end=ms(cue.start+(i+1)*step);
        if(end<=start)continue;
        const prior=out.at(-1);
        if(prior&&start>=prior.start&&start-prior.end<.15&&
          (/^(?:[,.:;?!%)\]…]+|['’](?:s|t|re|ve|ll|d|m))$/i.test(parts[i])||/^[$£€(\[]$/.test(prior.text))){
          if(prior.text.length+parts[i].length>190)return [];
          prior.text+=parts[i];prior.end=Math.max(end,prior.end);
        }else{
          out.push({start,end,text:parts[i],segment:parts.length>1?cue:null});
        }
      }
    }
    return out.sort(ordered);
  }
  const words=cues=>tokens(cues).map(({start,end,text})=>({start,end,text}));

  // The first attempt is a review suggestion only. Keep the second attempt
  // intact. Preserve internal decimal points and currency signs in comparisons.
  function restarts(cues){
    const w=words(cues),found=[];
    const keys=w.map(t=>t.text.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'")
      .replace(/^[("“‘]+|[.,;:!?…"”)]+$/g,''));
    const filler=/^(?:uh+|um+|er+|sorry|wait|again|well|ah+)$/;
    for(let i=0;i+5<w.length;i++){
      if(!keys[i])continue;
      for(let j=i+3;j<=i+14&&j+2<w.length;j++){
        if(w[j].start-w[i].start>7)break;
        if(keys[j]!==keys[i]||w[j].start<w[j-1].end-.05||w[j].start-w[j-1].end>2.5)continue;
        let n=0;
        while(i+n<j&&j+n<w.length&&keys[i+n]&&keys[i+n]===keys[j+n])n++;
        if(n<3||j-i-n>2||new Set(keys.slice(i,i+n)).size<2)continue;
        if(!keys.slice(i+n,j).every(k=>filler.test(k)))continue;
        const end=ms(Math.min(w[j].start,Math.max(w[j-1].end,w[j].start-.08)));
        if(end-w[i].start<.25)continue;
        found.push({start:w[i].start,end,text:w.slice(i,j).reduce((s,t)=>combine(s,t.text),'')});
        i=j-1;
        break;
      }
    }
    return found;
  }

  // Merge overlapping cuts without changing the user's list. Build a list
  // of retained source intervals, each with its own offset in the output.
  function kept(take){
    if(!range(take))return [];
    const cuts=Array.isArray(take.cuts)?take.cuts.filter(range).sort(ordered):[];
    const spans=[];
    let from=take.start,offset=0;
    for(const cut of cuts){
      if(cut.end<=from)continue;
      if(cut.start>=take.end)break;
      if(cut.start>from){
        spans.push({from,to:cut.start,offset});
        offset+=cut.start-from;
      }
      from=cut.end;
    }
    if(from<take.end)spans.push({from,to:take.end,offset});
    return spans;
  }
  function project(cues,take){
    const spans=kept(take),out=[];
    if(!spans.length)return out;
    let lastSpan=null,lastSegment=null;
    for(const w of tokens(cues)){
      // Use the word centre so a word straddling a cut cannot appear twice.
      const mid=(w.start+w.end)/2;
      let lo=0,hi=spans.length;
      while(lo<hi){
        const m=(lo+hi)>>1;
        if(spans[m].to<=mid)lo=m+1;
        else hi=m;
      }
      const span=spans[lo];
      if(!span||mid<span.from)continue;
      const prev=out.at(-1);
      const start=Math.max(prev?.end||0,ms(span.offset+Math.max(0,w.start-span.from)));
      const end=ms(span.offset+Math.min(span.to,w.end)-span.from);
      if(end<=start)continue;
      const phrase=combine(prev?.text||'',w.text);
      if(prev&&span===lastSpan&&w.segment===lastSegment&&phrase.length<=32&&
        start-prev.end<=.45&&end-prev.start<=3.2&&!/[.?!]$/.test(prev.text)){
        prev.end=end;prev.text=phrase;
      }else out.push({start,end,text:w.text});
      lastSpan=span;lastSegment=w.segment;
    }
    return out;
  }
  globalThis.HeraldEdits=Object.freeze({pauses,parse,words,restarts,project});
})();
