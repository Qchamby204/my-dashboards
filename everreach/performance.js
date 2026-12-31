// Give the phone time to settle after a load, rotation or pause. Move down
// promptly when frames are late and require several good windows to move up.
export class FrameBudget{
 constructor(){this.reset()}
 reset(){
  this.level=0;this.window=0;this.count=0;this.slow=0
  this.warm=14;this.good=0;this.fps=0
 }
 sample(ms){
  if(ms<=0||ms>350){this.warm=5;return false}
  if(this.warm>0){this.warm--;return false}
  this.count++;this.window+=ms
  if(ms>27)this.slow++
  if(this.window<1300)return false
  const rate=this.count*1000/this.window,ratio=this.slow/this.count
  this.window=this.count=this.slow=0
  this.fps=Math.round(rate)
  const prior=this.level
  if(rate<31||(rate<45&&ratio>.27)){
   this.level=Math.min(3,this.level+(rate<22?2:1));this.good=0
  }else if(rate>53&&ratio<.075){
   if(++this.good>=4){this.level=Math.max(0,this.level-1);this.good=0}
  }else this.good=0
  if(prior===this.level)return false
  this.warm=8;return true
 }
 detail(preset){return Math.max(0,preset-Math.floor((this.level+1)/2))}
 resolution(w,h,dpr,preset,cpu){
  const top=[.94,1.62,2.16][preset],maxPixels=[920000,1910000,3350000][preset]
  const scale=Math.min(dpr,top,Math.sqrt(maxPixels/(w*h)))
  const cpuLimit=Math.min(scale,Math.sqrt([242000,490000,626000][preset]/(w*h)))
  const base=cpu?cpuLimit:scale
  return base*[1,.875,.765,.665][this.level]
 }
}
