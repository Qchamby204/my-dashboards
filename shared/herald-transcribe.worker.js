/* English speech is decoded on this device. This worker starts only on request.
   Engine: https://github.com/huggingface/transformers.js/tree/3.7.2
   Weights: https://huggingface.co/Xenova/whisper-tiny.en (quantized ONNX) */
'use strict';
const dist='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/';
const model='Xenova/whisper-tiny.en',revision='79fb389fc764e7c395bd330e9531d9d32ada7049';
const hz=16000;
const report=message=>self.postMessage({status:'progress',message});
const fail=message=>self.postMessage({status:'error',message});
let active=false,recognizer;

// Only allow asset downloads from the pinned engine and model locations.
// No microphone, remote inference, local storage of speech, or analytics.
const get=self.fetch.bind(self);
self.fetch=(resource,options={})=>{
  const request=new Request(resource,options);
  const url=new URL(request.url);
  const modelRoot='https://huggingface.co/'+model+'/resolve/'+revision+'/';
  if(request.method!=='GET'||url.search||url.hash||
    !(url.href.startsWith(modelRoot)||url.href.startsWith(dist))){
    return Promise.reject(new Error('Only pinned model and engine downloads are supported.'));
  }
  return get(request,{credentials:'omit',referrerPolicy:'no-referrer'});
};
async function loadModel(){
  report('Loading the English speech model…');
  const {pipeline,env}=await import(dist+'transformers.min.js');
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  env.backends.onnx.wasm.proxy=false;
  env.backends.onnx.wasm.wasmPaths=dist;
  const bytes=new Map();
  let last=0;
  return pipeline('automatic-speech-recognition',model,{
    revision,device:'wasm',dtype:'q8',
    progress_callback:info=>{
      if(info.status!=='progress'||!Number.isFinite(info.loaded))return;
      bytes.set(info.file,info.loaded);
      const mb=Math.floor(Array.from(bytes.values()).reduce((a,b)=>a+b,0)/1e6);
      if(mb>last){last=mb;report('Loading speech model · '+mb+' MB read');}
    }
  });
}
function timings(chunks,seconds){
  const words=[];
  for(let i=0;i<chunks.length;i++){
    const text=String(chunks[i].text||'').trim();
    const [from,to]=chunks[i].timestamp||[];
    if(!text||!Number.isFinite(from))continue;
    const start=Math.max(0,from,words.at(-1)?.end||0);
    const next=chunks[i+1]?.timestamp?.[0];
    const stop=Number.isFinite(to)&&to>start?to:Number.isFinite(next)&&next>start?next:start+.12;
    const end=Math.min(seconds,stop);
    if(end>start)words.push({text,start,end});
  }
  return words;
}
self.onmessage=async ({data})=>{
  if(active)return fail('One clip is already being transcribed.');
  const samples=data?.samples;
  if(!(samples instanceof Float32Array)||samples.length<hz*.2||samples.length>hz*180){
    return fail('Use a clip between 0.2 seconds and 3 minutes.');
  }
  let voiced=false;
  for(let i=0;i<samples.length;i++){
    if(!Number.isFinite(samples[i]))return fail('This recording could not be decoded.');
    if(Math.abs(samples[i])>.001)voiced=true;
  }
  if(!voiced)return fail('The recording is too quiet. Check the sound or import captions.');
  active=true;
  try{
    if(!recognizer)recognizer=await loadModel();
    report('Transcribing English speech on this device…');
    const result=await recognizer(samples,{return_timestamps:'word',chunk_length_s:30,stride_length_s:5});
    const words=timings(result?.chunks||[],samples.length/hz);
    if(!words.length)return fail('No timed speech found. Check the sound or import captions.');
    self.postMessage({status:'ready',words});
  }catch{
    fail(recognizer?'Speech recognition stopped. Try a shorter clip or import captions.':
      'The speech model could not load. Check your connection or import captions.');
  }finally{active=false;}
};
