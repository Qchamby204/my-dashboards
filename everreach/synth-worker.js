// Renders sounds away from the game loop. Each request is a list of ids.
import {render} from './synth.js'
self.onmessage=({data})=>{
 for(const id of data){
  let samples
  try{samples=render(id)}catch{samples=new Float32Array(1)}
  self.postMessage({id,samples},[samples.buffer])
 }
}
