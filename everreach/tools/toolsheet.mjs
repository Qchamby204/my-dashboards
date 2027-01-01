// Photographs the forty tools in tools.js into tooltiers.webp, for the Skills screen. Run from everreach/
// with Playwright at hand: node tools/toolsheet.mjs && node tools/stamp.mjs
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const {chromium}=createRequire(import.meta.url)('playwright')
const page=`<body style="margin:0"><script type="module">
import * as T from '/three.js'
import {toolModel} from '/tools.js'
const C=160,cv=document.createElement('canvas');document.body.append(cv)
const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(C*8,C*5);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;r.setClearColor(0,0);r.setScissorTest(true)
// A small studio: soft boxes around a dark room, so that metal has something to mirror.
const room=new T.Scene();room.background=new T.Color('#26303f');for(const [x,y,z,w,h,c,k] of [[0,6,2,7,3,'#ffffff',5],[-6,1,3,2,6,'#bcd8ff',4],[6,0,3,1.5,6,'#ffe2b8',3.4],[0,-5,0,8,8,'#1a2230',.6]]){const b=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));b.position.set(x,y,z);b.lookAt(0,0,0);room.add(b)}
const env=new T.PMREMGenerator(r).fromScene(room,.03).texture
const s=new T.Scene();s.environment=env;s.environmentIntensity=.9;const sun=new T.DirectionalLight('#fff4e0',2.4);sun.position.set(-2,3,4);s.add(sun);const rim=new T.DirectionalLight('#8fc0ff',1.6);rim.position.set(3,1,-3);s.add(rim)
const cam=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,10);cam.position.set(0,0,4)
;['wood','mine','fish','herb','hunt'].forEach((k,row)=>{for(let g=0;g<8;g++){
 const m=toolModel(k,g),p=new T.Group(),t=new T.Group();t.add(m);p.add(t);s.add(p);m.rotation.y=k==='fish'?-.9:.42;t.rotation.z=k==='fish'?-.72:k==='mine'?-.5:-.62
 if(k==='fish'){m.scale.set(1.5,1,1.5)}
 p.updateMatrixWorld(true);const b=new T.Box3().setFromObject(p,true),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),f=Math.max(z.x,z.y)*.535;p.position.set(-c.x,-c.y,0);cam.left=cam.bottom=-f;cam.right=cam.top=f;cam.updateProjectionMatrix()
 const y=(4-row)*C;r.setViewport(g*C,y,C,C);r.setScissor(g*C,y,C,C);r.render(s,cam);s.remove(p)
}})
window.sheet=cv.toDataURL('image/webp',.86)
</script>`
const srv=createServer((q,r)=>{const f='.'+q.url.split('?')[0];if(q.url==='/'){r.setHeader('content-type','text/html');return r.end(page)}if(!/^\.\/[\w-]+\.js$/.test(f)||!existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type','text/javascript');r.end(readFileSync(f))}).listen(0)
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage()
pg.on('pageerror',e=>console.error(e.stack))
await pg.goto('http://localhost:'+srv.address().port);await pg.waitForFunction(()=>window.sheet,null,{timeout:60000})
writeFileSync('tooltiers.webp',Buffer.from((await pg.evaluate(()=>window.sheet)).split(',')[1],'base64'));await b.close();srv.close();console.log('tooltiers.webp written')
