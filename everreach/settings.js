// Device preferences. They sit apart from heroes so a backup never carries them.
const key='er.opts'
const defaults={cam:1,flip:false,hand:0,size:0,calm:false,saver:false,words:false,spread:false,away:false,hushed:[],zoom:6.95,meter:globalThis.document?.documentElement?.dataset?.trial!==undefined,lessons:[],kept:0,safe:{},asked:{}}
export const opts={...defaults}
let store=null
export function loadOptions(where){
 store=where
 try{
  const saved=JSON.parse(store.getItem(key)||'{}')
  for(const k in defaults)if(saved?.[k]!=null&&typeof saved[k]===typeof defaults[k]&&Array.isArray(saved[k])===Array.isArray(defaults[k]))opts[k]=saved[k]
 }catch{}
 opts.cam=Math.min(2,Math.max(0,Math.round(opts.cam)));opts.zoom=Math.min(11,Math.max(4.6,opts.zoom))
}
export function keepOptions(){try{store.setItem(key,JSON.stringify(opts))}catch{}}
const system=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null
export const calm=()=>opts.calm||!!system?.matches
export const cameraSpeed=()=>[.0036,.006,.0092][opts.cam]
export function applyOptions(root){
 root.classList.toggle('lefty',!!opts.hand);root.classList.toggle('large',!!opts.size);root.classList.toggle('calm',calm())
}
const gathers=['wood','mine','fish','herb','hunt']
const rows={
 cam:['Camera speed',()=>['Slow','Normal','Fast'][opts.cam],()=>opts.cam=(opts.cam+1)%3],
 flip:['Camera tilt',()=>opts.flip?'Inverted':'Normal',()=>opts.flip=!opts.flip],
 hand:['Movement stick',()=>opts.hand?'Right side':'Left side',()=>opts.hand=opts.hand?0:1],
 size:['Text and buttons',()=>opts.size?'Large':'Standard',()=>opts.size=opts.size?0:1],
 calm:['Motion',()=>calm()?'Reduced':'Full',()=>opts.calm=!opts.calm],
 saver:['Battery saver',()=>opts.saver?'On · 30 FPS':'Off',()=>opts.saver=!opts.saver],
 words:['On-screen text',()=>opts.words?'Always shown':'Brief',()=>{opts.words=!opts.words;opts.away=false}],
 // The box that counts finds while a skill is at work. Its cross hides it for that skill only.
 gains:['Skill progress box',()=>opts.hushed.length?opts.hushed.length<gathers.length?'Hidden for some':'Hidden':'Shown',()=>opts.hushed=opts.hushed.length?[]:[...gathers]],
 spread:['Skill buttons',()=>opts.spread?'All shown':'When useful',()=>opts.spread=!opts.spread],
 meter:['Speed reading',()=>opts.meter?'Shown':'Hidden',()=>opts.meter=!opts.meter]
}
export function changeOption(name){if(!rows[name])return;rows[name][2]();keepOptions()}
// The device setting for reduced motion always wins, so the row says so.
export const optionButtons=()=>Object.entries(rows).map(([k,[label,value]])=>'<button class="setting" data-act="opt-'+k+'"'+(k==='calm'&&system?.matches?' disabled':'')+'><span>'+label+'</span><b>'+value()+(k==='calm'&&system?.matches?' · Device setting':'')+'</b></button>').join('')
