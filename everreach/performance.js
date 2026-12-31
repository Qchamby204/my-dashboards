// Give the phone time to settle after a load, rotation or pause. Move down
// promptly when frames are late and require several good windows to move up.
// Some limits are not ours to fix: a phone in low power mode holds 30 frames a
// second at any resolution. When the lowest level brings no gain, stop paying
// for it and return to the sharp picture.
export class FrameBudget{
 constructor(){this.target=60;this.reset()}
 reset(){
  this.level=0;this.window=0;this.count=0;this.slow=0
  this.warm=14;this.good=0;this.fps=0;this.first=0;this.idle=0;this.held=0;this.tried=false
  this.patience=4;this.since=0
 }
 sample(ms){
  if(ms<=0||ms>350){this.warm=5;return false}
  if(this.warm>0){this.warm--;return false}
  const half=this.target===30
  this.count++;this.window+=ms
  if(ms>(half?42:27))this.slow++
  if(this.window<1300)return false
  const rate=this.count*1000/this.window,ratio=this.slow/this.count
  this.window=this.count=this.slow=0
  this.fps=Math.round(rate)
  const prior=this.level;this.since++
  if(this.held){
   // The full picture costs nothing here, unless the rate then falls.
   if(rate<this.held*.88){this.held=0;this.tried=true}
   else{if(rate>this.held*1.25)this.held=0;return false}
  }
  if(rate<(half?24:31)||(rate<(half?27:45)&&ratio>.27)){
   if(!prior)this.first=rate
   // It stepped up and could not keep it. Each change is itself a hitch, so wait far longer before trying again.
   if(this.raised&&this.since<12)this.patience=Math.min(64,this.patience*4)
   this.raised=false
   this.level=Math.min(3,this.level+(rate<22?2:1));this.good=0
   if(prior===3&&!this.tried){
    this.idle=rate<this.first*1.08&&rate>25?this.idle+1:0
    if(this.idle>=4){this.held=rate;this.idle=0;this.level=0}
   }
  }else if(rate>(half?28:53)&&ratio<.075){
   this.idle=0
   if(++this.good>=this.patience&&this.level){this.level--;this.good=0;this.raised=true;this.since=0}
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
// Skip frames a fast display offers but the game does not need. A 90 Hz panel
// plays at 90. Panels at 120 Hz and above play every second frame.
export const frameGap=saver=>saver?30:10

// How fast to walk for how far the thumb has moved, as a share of the ring. Small slips are ignored
// and a full run comes well before the rim.
export const stickPush=d=>d<.13?0:Math.min(1,.35+.65*(d-.13)/.42)
