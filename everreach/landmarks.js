// Small, walkable discoveries. Props are built behind and beside the marker,
// then flattened to one draw per site. The approach is open toward +Z.
import {lightShader} from './light.js'
import * as T from './three.js';
import {makeHero} from './models.js';

const woods=['#723e30','#844935','#925336','#aa663a','#b67b48'];
const colours=[
  ['#b0363e','#ffb93a','#92ecff'], ['#b44726','#ffbd74','#ffb132'],
  ['#3763a0','#a9e5ff','#8dfcff'], ['#733cab','#f4b5ff','#fa75ff'],
  ['#bd571e','#ffd45b','#ffe477'], ['#28735a','#ffe688','#69ffa1'],
  ['#69273e','#ef7740','#ff5a24'], ['#2968ac','#ffcf6e','#a3ffff']
];
const ink='#2a2031', metal='#3c4859',wood=woods[0], cedar=woods[3],
      cream='#ffedc3', twine='#cd9558', slate='#525673', pale='#8092a8';
const edges=[-1,1],pi=Math.PI,tau=2*pi;
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
material.onBeforeCompile=shader=>lightShader(shader,'step(.85,max(vColor.r,max(vColor.g,vColor.b)))*.7');
material.userData.shared=true;
const templates={};
function primitive(name,factory){
  if(!templates[name]){
    const src=factory(),g=src.index?src.toNonIndexed():src;
    templates[name]=g.attributes.position;
    if(g!==src)g.dispose();src.dispose();
  }
  return templates[name];
}
const block=primitive('block',()=>new T.BoxGeometry()),
      stone=primitive('stone',()=>new T.IcosahedronGeometry(1,0)),
      crystal=primitive('crystal',()=>new T.OctahedronGeometry(1,0)),
      shaft=primitive('shaft',()=>new T.CylinderGeometry(1,1,1,8)),
      taper=primitive('taper',()=>new T.ConeGeometry(1,1,7)),
      hoop=primitive('hoop',()=>new T.TorusGeometry(1,.091,5,14));
const v=(...a)=>new T.Vector3(...a);
const yAxis=v(0,1,0);

export function landmark(type,region=0,empty=false){
  region=Math.min(7,Math.max(0,region|0));
  const root=new T.Group(),positions=[],colors=[];
  root.name=type;
  const [dye,gold,accent]=colours[region];
  const light=new T.Color(accent).multiplyScalar(1.92);
  const matrix=new T.Matrix4(),q=new T.Quaternion(),temp=v();
  function put(mesh,c,transform,paint){
    const tint=new T.Color(c);
    for(let i=0;i<mesh.count;i++){
      temp.fromBufferAttribute(mesh,i).applyMatrix4(transform);
      positions.push(temp.x,temp.y,temp.z);
      if(paint)tint.fromBufferAttribute(paint,i);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  function obj(mesh,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    put(mesh,c,matrix.compose(v(x,y,z),q,v(w,h,d)));
  }
  function beam(c,r,a,b,mesh=shaft,d=r){
    const A=v(...a),B=v(...b),delta=B.clone().sub(A),len=delta.length();
    q.setFromUnitVectors(yAxis,delta.normalize());
    put(mesh,c,matrix.compose(A.lerp(B,.5),q,v(r,len,d)));
  }
  const box=(...args)=>obj(block,...args);
  const gem=(...args)=>obj(crystal,...args);
  function face(c,a,b,d,e){
    const col=new T.Color(c);
    for(const p of e?[a,b,d,a,d,e]:[a,b,d]){
      positions.push(...p);colors.push(col.r,col.g,col.b);
    }
  }
  function pennant(x,y,z,s){
    beam(wood,.051,[x,y-1.04*s,z],[x,y+.064*s,z]);
    gem(gold,x,y+.095*s,z,.074*s,.155*s,.074*s);
    const point=(x1,y1,z1)=>[x+x1*s,y+y1*s,z+z1*s];
    face(dye,point(0,0,0),point(.5,-.023,.085),point(.5,-.432,.088),point(0,-.471,0));
    for(let i=0;i<2;i++){
      const g=-.022-.409*i;
      face(dye,point(.5,g,.085),point(1.12,g-.065,-.042),point(.736,-.248,.036),point(.5,-.232,.085));
    }
    face(gold,point(.114,-.227,.038),point(.263,-.08,.063),point(.422,-.227,.101),point(.263,-.379,.063));
    beam(gold,.02,point(0,-.044,.007),point(.48,-.053,.095));
  }
  function barrel(x,y,z,r=.29){
    const h=r*2.51;
    obj(shaft,cedar,x,y+.5*h,z,r,h,r);
    for(const edge of [.113,.806])obj(shaft,metal,x,y+h*edge,z,r*1.061,.081,r*1.061);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      beam(wood,.016,[x+r*Math.sin(a),y,z+r*Math.cos(a)],[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]);
    }
  }
  function crate(x,y,z,w){
    box(cedar,x,y+w*.5,z,w,w,w);
    for(const i of edges){
      box(wood,x,y+w*(.5+.411*i),z,w*1.042,w*.133,w*1.048);
      box(wood,x+.41*w*i,y+w*.5,z,w*.14,w,w*1.06);
      beam(twine,w*.113,[x-i*w*.4,y+w*.1,z+w*.523],[x+i*w*.4,y+w*.9,z+w*.523],block,.037);
    }
  }

  if(type==='camp'){
    // Waxed canvas tent. The entrance is picked out with two tied-back curtains.
    const x=-1.25,z=-1.236,h=2.38,w=1.52,E=z-2.17;
    face(ink,[x-w,-.26,z-.08],[x,h,z-.08],[x+w,-.26,z-.08]);
    face(dye,[x-w,-.26,E],[x,h,E],[x+w,-.26,E]);
    for(const i of edges){
      const low=x+w*i,pole=x+(w+.14)*i;
      face(cream,[x,h,z],[x,h,E],[low,-.264,E],[low,-.264,z]);
      for(let j=0;j<3;j++){
        const a=z-j*1.085;
        beam(wood,.053,[low,-.287,a],[x,h+.066,a]);
        beam(twine,.023,[x+.632*i,h-1.026,a],[pole+.51*i,.001,a+.084]);
        beam(wood,.047,[pole+.51*i,-.28,a+.084],[pole+.51*i,.19,a+.084]);
      }
      face(dye,[x,h,z+.026],[low,-.085,z+.039],[x+i*.81,.022,z+.055],[x+i*.657,.983,z+.047]);
      face(gold,[x,h,z+.081],[x+i*.65,.977,z+.056],[x+i*.79,.931,z+.068]);
      beam(gold,.049,[x+.567*i,.957,z+.073],[x+i*.813,.94,z+.078]);
      beam(wood,.061,[pole,-.182,z+.044],[x-.112*i,h+.277,z+.039]);
      beam(twine,.038,[low,-.016,z],[low,-.016,E]);
    }
    beam(cedar,.072,[x,h+.029,z+.282],[x,h+.029,E-.136]);
    pennant(x,h+1.004,z+.087,.979);
    // Warm lantern under the tent ridge.
    beam(wood,.027,[x,h-.058,z+.113],[x,h-.467,z+.113]);
    box('#ffd664',x,h-.617,z+.113,.223,.352,.196);
    for(const s of edges){
      box(wood,x,h-.617+s*.182,z+.113,.259,.045,.272);
      box(wood,x+s*.106,h-.617,z+.217,.022,.359,.028);
    }
    barrel(-2.672,-.065,-.67,.327);
    crate(-3.023,-.055,.183,.653);
    // A stacked campfire with embers and cut wood.
    const fx=1.655,fz=-.646;
    obj(shaft,ink,fx,.009,fz,.773,.124,.773);
    for(let i=0;i<11;i++){
      const a=tau*i/11;
      obj(stone,i%2?slate:pale,fx+.74*Math.sin(a),.103,fz+.74*Math.cos(a),.243,.206+i%3*.028,.264,0,a);
    }
    for(let i=0;i<7;i++){
      const a=tau*i/7,X=fx+.547*Math.sin(a),Z=fz+.547*Math.cos(a);
      beam(wood,.104,[X,.146,Z],[fx,.713,fz]);
      obj(taper,new T.Color('#ff5315').multiplyScalar(1.6),fx+.261*Math.sin(a),.733,fz+.261*Math.cos(a),.19,.897+.18*(i%3),.223,.27*Math.cos(a),0,-.237*Math.sin(a));
      gem('#fff087',fx+.402*Math.sin(a),.639,fz+.402*Math.cos(a),.076,.393,.087);
      gem('#ffbc37',fx+.281*Math.cos(a),1.454+i*.124,fz+.33*Math.sin(a),.038,.083,.021);
    }
    obj(taper,'#ffb121',fx,.889,fz,.36,1.53,.359,0,0,-.164);
    obj(taper,'#fff4ae',fx+.097,.782,fz+.278,.182,1.071,.133,.112,0,.28);
    for(let i=0;i<3;i++){
      const X=2.931+(i===2?.149:i*.343),Y=i===2?.471:.15;
      beam(wood,.18,[X,Y,-1.728],[X,Y,.068]);
      beam(twine,.157,[X,Y,.054],[X,Y,.075]);
      beam(cedar,.087,[X,Y,.075],[X,Y,.083]);
    }
  }
  if(type==='scout'){
    const x=-.43,z=-2.27,h=2.709;
    for(const i of edges)for(const j of edges){
      const X=x+1.072*i,Z=z+.721*j;
      beam(wood,.106,[x+1.326*i,-.54,z+.968*j],[X,h+.843,Z]);
      beam(twine,.134,[X,h-.02,Z],[X,h+.137,Z]);
      gem(gold,X,h+.871,Z,.122,.23,.122);
      beam(wood,.137,[x+1.135*i,h-.141,z+.79*j],[x-1.277*i,.26,z+.921*j],block,.115);
      beam(cedar,.098,[x+1.135*i,h-.147,z+.79*j],[x+1.247*i,.749,z-.885*j],block,.119);
    }
    for(let i=0;i<11;i++)box(woods[1+i%4],x+(i-5)*.243,h,z,.239,.125,1.98);
    for(const i of edges){
      box(wood,x,h-.123,z+i*.769,2.783,.223,.207);
      box(cedar,x+i*1.08,h+.683,z,.101,.122,1.491);
    }
    box(wood,x,h+.672,z-.725,2.24,.11,.105);
    // Painted lookout badge on the front rail.
    box(dye,x-.559,h+.124,z+.886,.693,1.009,.076);
    for(const s of edges){
      box(gold,x-.559,h+.124+.455*s,z+.929,.689,.059,.031);
      beam(gold,.03,[x-.559,h-.125,z+.966],[x-.559+s*.22,h+.135,z+.966]);
      beam(gold,.03,[x-.559,h+.395,z+.966],[x-.559+s*.22,h+.135,z+.966]);
    }
    gem(light,x-.559,h+.135,z+.963,.083,.127,.038);
    box(cedar,x-.57,h+.681,z+.721,1.02,.104,.083);
    for(const i of edges){
      const X=x+.554+i*.305;
      beam(wood,.058,[X,-.413,z+1.59],[X,h+.119,z+.876]);
    }
    for(let i=0;i<9;i++){
      const y=.222+i*.284,Z=z+1.486-(y/.284)*.064;
      beam(twine,.049,[x+.184,y,Z],[x+.919,y,Z]);
    }
    beam(wood,.058,[x-1.07,h+.686,z-.67],[x-1.07,h+2.044,z-.67]);
    pennant(x-1.07,h+1.943,z-.67,1.27);
    // Three-legged brass telescope angled up the road.
    const at=(s)=>[x-.176+s*.857,h+.917+s*.31,z+.094+s*.497];
    for(let i=0;i<3;i++)beam(wood,.045,[x-.176+.427*Math.sin(i*tau/3),h,z+.094+.427*Math.cos(i*tau/3)],at(0));
    beam(metal,.096,at(-.594),at(.367));beam(cedar,.151,at(-.218),at(.697));
    for(const j of [-.57,-.221,.15,.65])beam(gold,j<-.3?.138:.182,at(j),at(j+.102));
    beam(light,.151,at(.737),at(.766));
    barrel(-1.93,-.02,-1.09);
  }
  if(type==='rescue'){
    // The rear axle has snapped. One wheel and the courier's boxes lie in
    // the grass just beyond hand's reach.
    const x=-.944,z=-2.17;
    const bed=(u,h,d)=>[x+u,.732-.219*u+h,z+d];
    for(let i=-3;i<=3;i++)box(woods[Math.abs(i)%3],...bed(0,0,i*.211),3.27,.131,.205,0,0,-.217);
    for(const i of edges){
      for(let j=0;j<3;j++){
        const length=i===1&&j>0?2.46-j*.234:3.16;
        box(woods[3-j],...bed((length-3.16)*.5,.163+.21*j,i*.723),length,.198,.102,0,0,-.217);
      }
      for(const k of [-1.45,-.489,.533,1.42]){
        if(i===1&&k>1)continue;
        box(wood,...bed(k,.31,i*.801),.094,.992,.092,0,0,-.217);
        gem(gold,...bed(k,.598,i*.845),.063,.063,.041);
      }
      box(wood,...bed(0,-.124,i*.571),3.39,.221,.157,0,0,-.217);
      beam(cedar,.068,bed(1.416,.031,i*.561),[x+3.47,.094,z+i*.671]);
      beam(wood,.147,bed(i*1.012,-.157,-1.01),bed(i*1.012,-.157,i===1?.527:1.009));
    }
    function wheel(X,Y,Z,r,angle=0){
      const point=(a,d,dep)=>[X+d*Math.sin(a),Y+d*Math.cos(a)*Math.cos(angle)-dep*Math.sin(angle),Z+d*Math.cos(a)*Math.sin(angle)+dep*Math.cos(angle)];
      obj(hoop,wood,X,Y,Z,r,r,r*1.8,angle);
      obj(hoop,metal,X,Y,Z,r*1.064,r*1.064,r,angle);
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        beam(cedar,.042,point(0,0,0),point(a,r,0));
        gem(gold,...point(a,r,.108),.034,.034,.034);
      }
      beam(wood,.151,point(0,0,-.168),point(0,0,.157));
      beam(gold,.087,point(0,0,.155),point(0,0,.188));
    }
    wheel(...bed(-1.014,-.224,.965),.665);
    wheel(...bed(-1.014,-.224,-.965),.665);
    wheel(2.521,.23,-.52,.648,1.355);
    // Three bent canvas ribs, the last with the roof torn free.
    const arc=(u,a)=>bed(u,.383+.967*Math.sin(a),.777*Math.cos(a));
    for(let j=0;j<8;j++){
      const a=j*pi/8,b=(j+1)*pi/8;
      const fray=j<4?.58-.166*(j%2):.806;
      face(j%2?cream:'#e4b574',arc(-1.49,a),arc(-1.49,b),arc(-.201,b),arc(-.201,a));
      face(cream,arc(-.201,a),arc(-.201,b),arc(fray,b),arc(fray,a));
      for(const u of [-1.521,-.187,1.137]){
        if(u>1&&j<3)continue;
        beam(wood,.042,arc(u,a),arc(u,b));
      }
    }
    beam(wood,.058,bed(-1.49,.602,0),bed(-1.367,2.41,.03));
    pennant(...bed(-1.367,2.41,.03),.737);
    crate(-2.959,-.117,-.881,.672);
    crate(-.87,-.057,-.771,.489);
    barrel(2.724,-.156,-1.688);
    // The travelling witness is posed once and merged into the same mesh.
    if(!empty){
    const traveller=makeHero({race:[0,1,0,8,4,7,2,6][region],cls:2,simple:true});
    traveller.position.set(1.431,.036,-.403);
    traveller.rotation.y=-.383;
    traveller.scale.setScalar(.942);
    traveller.updateMatrixWorld(true);
    traveller.traverse(o=>{
      if(o.isMesh){
        // Triangles are written out one by one here, so unshare the corners first.
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=g.attributes;
        put(a.position,cream,o.matrixWorld,a.color);
        o.geometry.dispose();g.dispose();
      }
    });
    gem(gold,1.427,2.503,-.396,.086,.088,.086);
    gem('#fff996',1.427,2.795,-.396,.099,.227,.099);
    }
  }
  if(type==='vault'){
    // A deep, faceted ring surrounded by eight inlaid points. Several thin
    // planes of dark blue give the aperture depth without alpha overdraw.
    const z=-2.213,y=1.803;
    const point=(a,r,d)=>[r*Math.sin(a),y+r*Math.cos(a),z+d];
    const core=new T.Color(dye).multiplyScalar(.188);
    for(const i of edges){
      const X=i*1.963;
      for(let j=0;j<4;j++){
        box(j%2?slate:metal,X,.313+j*.795,z,.67-.057*j,.859,.851-.05*j);
        box(j%2?pale:gold,X,.66+j*.795,z,.742-.057*j,.081,.942-.05*j);
      }
      box(metal,X,1.523,z+.407,.229,2.52,.157);
      box(accent,X,1.457,z+.501,.043,2.126,.043);
      for(let j=0;j<3;j++)gem(gold,X,.57+j*.89,z+.551,.113,.157,.065);
      gem(gold,X,3.511,z,.421,.43,.421);
      gem(light,X,3.918,z,.213,.611,.213);
      obj(stone,slate,2.541*i,.167,z+.18,.877,.949,.694,.134,.16*i);
      obj(stone,pale,2.947*i,.05,z+.504,.739,.593,.456,0,.476*i);
      for(let j=0;j<3;j++){
        const s=j*.481;
        const u=i*(2.054+.123*j);
        obj(crystal,j===1?light:accent,u,.636+.084*j,-1.356+s,.132,.582-.107*j,.185,-.104,0,-i*(.15+.1*j));
      }
    }
    box(metal,0,1.137,z-.173,3.481,2.698,.278);
    for(let i=0;i<3;i++){
      const r=1.474-.176*i;
      obj(shaft,i===1?core:ink,0,y,z-.12+.052*i,r,.081,r,pi/2);
      obj(hoop,i===1?accent:metal,0,y,z+.023,r,r,i===1?.716:1.13);
    }
    for(let i=0;i<16;i++){
      const a=tau*i/16,b=tau*(i+1)/16,f=.5*(a+b);
      beam(i%2?slate:pale,.366,point(a,1.552,0),point(b,1.552,0),block,.609);
      beam(gold,.049,point(a,1.489,.317),point(b,1.489,.317),block,.057);
      beam(metal,.071,point(a,1.695,.321),point(b,1.695,.321),block,.083);
      if(i%2===0){
        box(metal,...point(a,1.594,.332),.321,.35,.079,0,0,-a+pi/4);
        gem(light,...point(a,1.594,.394),.112,.138,.089,0,0,-a);
        beam(accent,.024,point(a,.624,.144),point(a,.914,.144));
        gem(light,...point(a,.938,.139),.063,.094,.05,0,0,-a);
      }
      beam(light,.016,point(a,.714,.15),point(b,.714,.15));
      gem(gold,...point(f,1.553,.331),.036,.037,.037);
    }
    for(const i of edges){
      face(gold,[0,y+.811,z+.142],[.529*i,y,z+.142],[0,y-.811,z+.142]);
      face(core,[0,y+.682,z+.146],[.432*i,y,z+.146],[0,y-.682,z+.146]);
      face(accent,[0,y+1.007,z+.123],[.115*i,y,z+.123],[0,y-1.007,z+.123]);
    }
    gem(light,0,y,z+.213,.277,.481,.176);
    gem(slate,0,3.604,z,.692,.827,.512);
    gem(gold,0,3.638,z+.277,.466,.662,.311);
    gem(dye,0,3.637,z+.497,.312,.477,.166);
    gem(light,0,3.682,z+.599,.172,.309,.123);
    for(let i=0;i<3;i++){
      box(i%2?slate:metal,0,.091+.105*i,-1.229-.305*i,3.03-.17*i,.207+.075*i,.503);
      box(gold,0,.147+.14*i,-1.488-.305*i,2.734-.17*i,.035,.033);
    }
  }
  if(positions.length){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
