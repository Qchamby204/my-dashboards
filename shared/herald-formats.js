/* YouTube metrics belong to a published Vault video. Campaign totals and
   spoken-opening trials have separate audiences and measurement windows. */
(()=>{
  'use strict';
  function metric(value){
    if(typeof value==='string'&&/^(?:\d+\.?\d*|\.\d+)$/.test(value.trim()))value=Number(value);
    return Number.isFinite(value)&&value>=0&&value<=Number.MAX_SAFE_INTEGER?value:null;
  }
  function median(values){
    if(!values.length)return null;
    values.sort((a,b)=>a-b);
    const mid=Math.floor(values.length/2);
    return values.length%2?values[mid]:(values[mid-1]+values[mid])/2;
  }
  function summarize(videos=[]){
    return [['long','YouTube episodes'],['short','YouTube Shorts']].map(([key,label])=>{
      const retention=[],ctr=[];
      let published=0,leads=0,leadsN=0,top=null;
      for(const v of videos){
        if(v?.status!=='published'||v.fmt!==key)continue;
        published++;
        const r=metric(v.metrics?.ret),c=metric(v.metrics?.ctr),n=metric(v.metrics?.leads);
        // Replays can take average view percentage above 100%.
        if(r!=null){
          retention.push(r);
          if(!top||r>top.retention)top={id:v.id,title:v.title,retention:r};
        }
        if(c!=null&&c<=100)ctr.push(c);
        if(Number.isSafeInteger(n)){leads+=n;leadsN++;}
      }
      return {key,label,published,retention:median(retention),retentionN:retention.length,
        ctr:median(ctr),ctrN:ctr.length,leads:leadsN?leads:null,leadsN,top};
    });
  }
  globalThis.HeraldFormats=Object.freeze({summarize});
})();
