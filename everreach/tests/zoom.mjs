// The page never zooms by accident, and a zoomed page can always be brought back.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {holdZoom,zoomed} from '../zoom.js'
for(const f of readdirSync('.').filter(f=>/\.(css|js)$/.test(f)&&f!=='zoom.js'))assert.ok(!/touch-action:\s*manipulation/.test(readFileSync(f,'utf8')),f+' has a button that allows a pinch')
const on={},classes=new Set(),timers=[],meta={content:'width=device-width'},view={scale:1,addEventListener:(k,f)=>on['view '+k]=f}
holdZoom({documentElement:{classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}},querySelector:()=>meta,addEventListener:(k,f,o)=>{assert.equal(o.passive,false);on[k]=f}},{visualViewport:view,setTimeout:f=>timers.push(f),clearTimeout(){timers.length=0}})
const fire=(k,n=1)=>{let hit=false;on[k]({touches:Array(n),preventDefault:()=>hit=true});return hit}
assert.ok(fire('gesturestart')&&fire('gesturechange')&&fire('touchmove',2)&&fire('dblclick'));assert.ok(!fire('touchmove',1),'one finger must still scroll')
view.scale=2;on['view resize']();assert.ok(zoomed(view)&&classes.has('zoomed'));assert.ok(!fire('gesturestart')&&!fire('touchmove',2),'a zoomed page must let go')
timers.shift()();assert.ok(meta.content.includes('maximum-scale=1.001'));timers.shift()();assert.equal(meta.content,'width=device-width')
view.scale=1;on['view resize']();assert.ok(!classes.has('zoomed')&&fire('gesturestart'))
holdZoom({},{});console.log('No pinch zooms the page, and a zoomed page comes back')
