import * as T from './three.js';

const {sin,cos,PI,pow,sqrt}=Math;
const TAU=2*PI;
const gems=[0x68c5ff,0xf89041,0xa9f2ff,0xc57aff,0xffce4f,0x3df3bd,0xff5a2b,0xffec99];
const rock=[0x505e60,0x804a40,0x597891,0x554a77,0x886552,0x406765,0x593d52,0x7b7883];
const tint=(c,f)=>new T.Color(c).multiplyScalar(f);
const mix=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f);

// Static ornament batches, a cut-stone floor and small moving light sources.
// No solid geometry enters the follow camera's orbit (25 m from centre).
export function buildArena(scene,region=0,mode='Dungeon',tier=1){
  let seed=397*region+3918*tier+PY(mode);
  function PY(s){return [...s].reduce((v,c)=>v*7+c.charCodeAt(0),0)}
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
    range=(lo,hi)=>lo+random()*(hi-lo);
  const heroic=mode==='Heroic',outdoor=mode==='Battleground',
    raid=mode==='Raid',sky=mode==='Tower',cave=!sky&&!outdoor&&!raid;
  let jewel=gems[region],order=gems[tier-1],stone=rock[region],
    brass=raid?0xffc961:heroic?0xc37334:0xd8a568,
    wall=outdoor?0x9b8d89:raid?0x5d5774:sky?0x483e6a:mix(stone,0x242435,.39),
    dark=outdoor?0x44353a:0x272139,
    mist=outdoor?0xffedc3:raid?0x554365:sky?0x38235c:heroic?0x632332:mix(stone,0x21182d,.79),
    flame=sky?order:heroic?0xff491f:raid?jewel:0xffb046;
  scene.fog=new T.FogExp2(mist,outdoor?.013:.024);
  scene.background=new T.Color(mist);
  const hemi=new T.HemisphereLight(outdoor?0xfff7e6:0xdceaff,heroic?0xef6047:0xb19ac8,outdoor?2.25:1.86),
    key=new T.DirectionalLight(outdoor?0xffdf9e:raid?0xffe2bb:0xffead8,2.16),
    rim=new T.DirectionalLight(flame,.83);
  key.position.set(-7,13,4);rim.position.set(3,5,-9);
  scene.add(hemi,key,rim);
  const grad=new T.Mesh(new T.SphereGeometry(117,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{haze:{value:new T.Color(mist)},top:{value:new T.Color(outdoor?0x3885c1:sky?0x140c38:0x131528)}},
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 haze;uniform vec3 top;varying vec3 dir;
    void main(){vec3 d=normalize(dir);vec3 c=mix(haze,top,smoothstep(-.1,.60,d.y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }));
  grad.renderOrder=-99;scene.add(grad);

  const flat=new T.MeshLambertMaterial({flatShading:true}),lit=new T.MeshBasicMaterial(),
    batches=new Map(),matrix=new T.Matrix4(),rot=new T.Euler(),v=new T.Vector3();
  const forms={
    block:new T.BoxGeometry(),spire:new T.ConeGeometry(1,1,8),column:new T.CylinderGeometry(1,1,1,8),
    base:new T.CylinderGeometry(.73,1,1,8),stone:new T.IcosahedronGeometry(1,0),gem:new T.OctahedronGeometry(1),
    orb:new T.DodecahedronGeometry(1,0)
  };
  function part(shape,x,y,z,w,h,d,c,ry=0,rz=0,rx=0,light=false){
    let id=shape+(light?'L':'');
    if(!batches.has(id))batches.set(id,{g:forms[shape],m:light?lit:flat,items:[]});
    let transform=new T.Matrix4().makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z);
    batches.get(id).items.push([transform,new T.Color(c)]);
  }
  function polar(shape,a,r,y,w,h,d,c,spin=0,rx=0,light=false){
    part(shape,r*sin(a),y,-r*cos(a),w,h,d,c,-a,spin,rx,light);
  }
  function ring(r,w,y,c,glow=true,vertical=false){
    const hoop=new T.Mesh(new T.RingGeometry(r-w,r+w,96),new T.MeshBasicMaterial({
      color:c,side:T.DoubleSide,blending:glow?T.AdditiveBlending:T.NormalBlending,
      transparent:glow,opacity:glow?.8:1,depthWrite:!glow
    }));
    if(!vertical)hoop.rotation.x=-PI/2;
    hoop.position.y=y;scene.add(hoop);return hoop;
  }

  // True tessellated circular tiles with recessed grout and eight brass inlays.
  const floorPositions=[],floorColours=[];
  function wedge(r0,r1,a,b,y,color){
    const c=new T.Color(color);
    for(let [angle,r] of [[a,r0],[b,r1],[a,r1],[a,r0],[b,r0],[b,r1]]){
      floorPositions.push(r*sin(angle),y,-r*cos(angle));
      floorColours.push(c.r,c.g,c.b);
    }
  }
  let paving=outdoor?0xc69862:raid?0x86819b:sky?0x60618b:mix(0x706577,stone,.37);
  const radius=outdoor?28:17.86;
  for(let band=0;band<Math.ceil(radius/1.33);band++){
    let count=8*(1+Math.floor(band/2)),turn=TAU/count;
    let inside=band*1.33+.027,outside=Math.min(inside+1.28,radius);
    for(let j=0;j<count;j++){
      let a=turn*(j+.5*(band%2));
      let c=tint(paving,range(.83,1.08));
      if((j+band)%7===0)c.lerp(new T.Color(jewel),.037);
      if(band===3||band===10)c.lerp(new T.Color(wall),.45);
      if(inside>16.8)c.multiplyScalar(.68);
      wedge(inside,outside,a+.018/outside,a+turn-.018/outside,0,c);
    }
  }
  const tiles=new T.BufferGeometry();
  tiles.setAttribute('position',new T.Float32BufferAttribute(floorPositions,3));
  tiles.setAttribute('color',new T.Float32BufferAttribute(floorColours,3));
  tiles.computeVertexNormals();
  scene.add(new T.Mesh(tiles,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
  part('column',0,-1.22,0,radius*1.095,2.405,radius*1.095,dark);
  for(let r of [3.96,5.32,13.3,14.63,17.18])ring(r,.046,.012,brass,false);
  const edge=ring(17,.064,.033,flame), seal=ring(3.68,.035,.021,jewel);
  for(let i=0;i<32;i++){
    let a=i*TAU/32;
    polar('block',a,13.94,.017,.82,.009,.82,brass,0,0,true);
    polar('block',a,13.94,.028,.63,.009,.63,dark,0,0,true);
    if(i%2===0)polar('gem',a,13.94,.043,.17,.017,.31,order,0,0,true);
    if(i%4===0){
      polar('gem',a,3.38,.025,1.13,.025,3.28,brass,0,0,true);
      polar('gem',a,3.31,.062,.84,.023,2.48,dark,0,0,true);
      polar('gem',a,3.69,.086,.38,.018,1.35,jewel,0,0,true);
      polar('gem',a,11.84,.021,.65,.021,1.51,brass,0,0,true);
      polar('gem',a,11.84,.051,.39,.015,1.09,dark,0,0,true);
      polar('block',a,8.36,.016,.065,.015,4.51,brass,0,0,true);
    }
  }
  if(!outdoor){
    const lake=new T.Mesh(new T.CircleGeometry(60,64),new T.MeshBasicMaterial({color:sky?0x28134e:heroic?0xb82f1d:raid?0x251942:0x263044}));
    lake.rotation.x=-PI/2;lake.position.y=-2.4;scene.add(lake);
    for(let i=0;i<72;i++){
      let a=i*TAU/72;
      polar('block',a,17.88,-.67,1.49,1.31,.55,i%3===0?brass:wall);
      polar('block',a,20.78,-2.36,.86,.025,range(.6,2.94),i%2!==0?flame:order,.01,0,true);
    }
  }
  function banner(a,r,h,c){
    polar('block',a,r,h,2.87,6.45,.13,c);
    polar('block',a,r,h+3.22,3.37,.23,.36,brass);
    polar('block',a,r,h-3.18,2.9,.16,.18,brass);
    for(let side of [-1,1])polar('block',a+side*1.29/r,r-.1,h,.11,6.39,.15,brass);
    polar('block',a,r-.14,h+.09,1.26,1.26,.16,0xffdf95,PI/4);
    polar('gem',a,r-.23,h+.09,.71,1.43,.19,dark);
    polar('gem',a,r-.36,h+.09,.52,.91,.21,order,0,0,true);
  }
  function column(a,r,h){
    polar('column',a,r,h*.49-1,1.54,h+2,1.54,wall);
    for(let y of [1.16,2.08,h-2.63,h-.53]){
      polar('column',a,r,y,1.86,.43,1.86,y===2.08||y===h-.53?brass:dark);
    }
    polar('base',a,r,-.21,2.54,3.49,2.54,dark);
    polar('column',a,r,h+.38,2.11,1.29,2.11,wall);
    polar('gem',a,r-1.6,h*.47,.74,h*.21,.32,brass);
    polar('gem',a,r-1.91,h*.47,.44,h*.142,.12,order,0,0,true);
  }
  const bowls=[];
  function brazier(a,r,h,c){
    polar('base',a,r,h*.5-.71,.93,h+1.17,.93,wall);
    polar('base',a,r,h,1.22,.78,1.22,brass,PI);
    polar('column',a,r,h+.36,1.4,.27,1.4,dark);
    bowls.push({x:r*sin(a),y:h+.69,z:-r*cos(a),c});
  }
  function stained(a,r,h,c,w=1.94){
    polar('block',a,r,h,2*w,8.6,.45,dark);
    polar('block',a,r-.26,h,w*1.78,8.22,.18,c,0,0,true);
    polar('block',a,r-.27,h+4.28,w*1.23,w*1.23,.18,c,PI/4,0,true);
    polar('block',a,r-.42,h+.51,.21,9.16,.17,dark);
    for(let j=-1;j<=1;j++)polar('block',a,r-.4,h+j*2.63,w*1.88,.27,.19,dark);
    polar('gem',a,r-.76,h,.73,1.85,.22,brass);
  }
  const suspended=[];
  if(cave){
    for(let i=0;i<44;i++){
      let a=i*TAU/44,r=range(33,37),h=range(15,29);
      polar('stone',a,r,h*.45-2,range(5.8,9.38),h*.74,range(4.39,6.71),tint(wall,range(.64,1.12)),range(-.24,.24));
      polar('spire',a,r-1,h*.77,range(2.08,3.18),range(9.6,19),range(2.19,4.6),dark,PI+range(-.19,.23));
      if(i%3!==0)polar('gem',a,r-5,1,1.87,range(4,11),1.55,i%2===0?jewel:flame,range(-.39,.39));
      if(i%4===0){
        polar('block',a,33,8.2,1.56,23,1.32,heroic?0xfc5a1a:tint(jewel,.63),0,0,true);
        for(let j=0;j<3;j++)polar('stone',a+j*.058,32.6,range(2,9),2.4,3.21,2.7,wall);
      }
    }
    part('column',0,27,0,40,14,40,dark);
    for(let i=0;i<12;i++){
      let a=i*TAU/12;
      let angle=a+PI/12;
      if(heroic){
        column(angle,29,16);
        polar('spire',angle,29,20,2.51,9,2.51,brass);
        for(let j=0;j<4;j++)
          polar('block',angle,27.42,4.1+j*2.35,1.29,.37,.48,flame,.33,0,true);
      }else{
        polar('block',angle,28,7,1.21,19,1.26,0x553633);
        for(let side of [-1,1])
          polar('block',angle+side*.095,28,12,1.41,8.5,1.25,0x753f2b,side*.82);
        polar('block',a,27.14,15.32,14.69,1.72,1.7,0x674330);
      }
      brazier(angle,26.72,3.5,flame);
    }
    // Deep vault doors above the northern dais.
    for(let side of [-1,1]){
      part('block',side*2.22,3,-27.46,4.26,13,.94,dark);
      part('block',side*4.86,4,-27.42,1.21,13.2,1.56,wall);
      for(let k=0;k<3;k++)part('block',side*2.22,k*3.2,-26.87,4.29,.29,.27,brass);
    }
    part('block',0,9.66,-27.82,11.38,1.42,1.63,brass);
  }else if(raid){
    // Two galleries of coloured lancets frame long ivory pennants.
    for(let i=0;i<20;i++){
      let a=i*TAU/20,b=a+PI/20;
      polar('block',a,34.1,13.2,11.08,35,1.4,dark);
      column(b,29.83,22.2);
      for(let n of [0,1]){
        let h=7.55+n*12.12;
        for(let d of [-1,1]){
          stained(a+d*.065,32.15,h,(d===1)!==(n===1)?order:jewel,1.8);
          polar('block',a+d*.064,30.1,h+4.41,.84,7.42,1.6,brass,d*.793);
        }
        polar('block',a,31.12,h-5.8,10.12,.79,2.82,wall);
      }
      polar('block',b,21.6,25,1.46,2.23,18.51,wall,0,.46);
      if(i%2===0)banner(b,27.66,9.66,tint(jewel,.38));
      brazier(b,26.35,4.5,flame);
    }
    part('spire',0,29,0,19,10,19,dark);
    part('gem',0,22,0,2.32,5.13,2.32,order,0,0,0,true);
  }else if(sky){
    for(let i=0;i<16;i++){
      let a=(i+.5)*TAU/16,h=11+cos(a*4)*3;
      column(a,30,h);
      polar('spire',a,30,-6,3.94,11.3,3.94,dark,PI);
      polar('gem',a,30,h+3.6,1.39,2.72,1.39,i%2===0?order:jewel,0,0,true);
      if(i%2===0)brazier(a,26.72,3.3,flame);
      for(let j=0;j<3;j++){
        const r=range(42,69),b=a+range(-.17,.17),y=range(-6,29),w=range(2.8,7.3);
        polar('spire',b,r,y,w,w*2.8,w,wall,PI);
        polar('column',b,r,y+w*1.34,w,1.53,w,tint(brass,.43));
        polar('gem',b,r,y+w*1.72,w*.64,w*1.44,w*.64,jewel);
      }
    }
    for(let i=0;i<3;i++){
      let wheel=ring(25+i*3,.09,19+i*2.3,i%2===0?order:jewel);
      suspended.push(wheel);
    }
    for(let i=0;i<145;i++){
      let a=random()*TAU,r=range(40,85),h=range(1,57);
      polar('gem',a,r,h,.11,.46,.12,i%2===0?0xffe3b1:order,0,0,true);
    }
  }else{
    // Sunlit jousting ground. Rival colours mark each side of the stands.
    for(let i=0;i<36;i++){
      let a=i*TAU/36,b=a+PI/36;
      let cloth=cos(a)>=0?0xa2212e:0x216aae;
      polar('block',a,30,2.55,5.58,6.59,3.51,wall);
      for(let j=0;j<5;j++){
        polar('block',a,30+j*1.64,5.48+j*.98,5.44+j*.28,.75,2.11,0x704639);
        for(let n=0;n<4;n++)polar('orb',a+(n-1.5)*.041,30+j*1.64,6.26+j*.98,
          .39,.62,.41,random()<.32?cloth:random()<.4?brass:0x624c52);
      }
      polar('block',b,27.81,3.55,.8,9.1,.81,dark);
      if(i%3===0){
        column(a,29,13.2);banner(a,26.99,8.1,cloth);
        polar('spire',a,29,17.59,3.71,8,3.71,cloth);
        polar('column',a,29,21.3,.11,4.7,.11,brass);
        polar('block',a+.052,29,22.43,3.36,1.66,.1,cloth);
      }
      let h=range(16,36);
      polar('spire',b,66,h*.48-2,range(8,17),h,12.91,0x516878);
      polar('orb',a,45,11,6.1,range(3.56,7.5),6.4,mix(0x668630,0x23684e,random()));
    }
  }
  // The north seal grows another crystal for each of the eight armour orders.
  const relic=new T.Group();
  const ringMat=new T.MeshBasicMaterial({color:brass,side:T.DoubleSide});
  let badge=new T.Mesh(new T.RingGeometry(3.58,3.86,40),ringMat);
  relic.add(badge);
  const inner=new T.Mesh(new T.RingGeometry(2.68,2.79,40),new T.MeshBasicMaterial({color:jewel,side:T.DoubleSide}));
  relic.add(inner);
  const marks=new T.InstancedMesh(forms.gem,lit,8);
  for(let i=0;i<8;i++){
    let a=TAU*i/8;
    marks.setMatrixAt(i,matrix.makeRotationZ(-a).scale(v.set(.48,1.24,.38)).setPosition(sin(a)*3.8,cos(a)*3.8,.24));
    marks.setColorAt(i,new T.Color(i<tier?order:0x46354d));
  }
  relic.add(marks);
  const crystal=new T.Mesh(forms.gem,new T.MeshLambertMaterial({color:order,emissive:tint(order,.34),flatShading:true}));
  crystal.scale.set(1.52,2.91,1.56);
  relic.add(crystal);scene.add(relic);
  const relicY=outdoor?14.84:cave?10.7:11.8;
  relic.position.set(0,relicY,-26.18);
  for(let {g,m,items} of batches.values()){
    let merged=new T.InstancedMesh(g,m,items.length);
    items.forEach(([transform,c],i)=>{merged.setMatrixAt(i,transform);merged.setColorAt(i,c)});
    merged.userData.staticPaint=true;scene.add(merged);
  }
  batches.clear();

  const fire=bowls.length?new T.InstancedMesh(forms.gem,lit,bowls.length*3):null;
  const halos=bowls.length?new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{flameColor:{value:new T.Color(flame)}},
    vertexShader:`varying vec2 spot;
    void main(){spot=uv-.5;
      vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      centre.xy+=position.xy*7.;
      gl_Position=projectionMatrix*centre;}`,
    fragmentShader:`varying vec2 spot;uniform vec3 flameColor;
      void main(){
        float r=max(0.,1.-length(spot)*2.);
        gl_FragColor=vec4(flameColor,r*r*.71);
        #include <colorspace_fragment>
      }`
  }),bowls.length):null;
  if(fire){
    scene.add(fire,halos);
    fire.frustumCulled=false;
    for(let i=0;i<bowls.length;i++){
      const b=bowls[i];
      halos.setMatrixAt(i,matrix.makeTranslation(b.x,b.y+.58,b.z));
      for(let j=0;j<3;j++)fire.setColorAt(i*3+j,mix(flame,0xffffbd,j*.37));
    }
  }
  const dust=new T.BufferGeometry(),a=new Float32Array(3*170);
  for(let i=0;i<a.length;i+=3){
    let angle=TAU*random(),r=range(17.6,28);
    a[i]=sin(angle)*r;a[i+1]=range(-2,17);a[i+2]=cos(angle)*r;
  }
  dust.setAttribute('position',new T.BufferAttribute(a,3));
  const spark=new T.Points(dust,new T.PointsMaterial({color:flame,size:outdoor?.08:.16,opacity:.88,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(spark);
  function update(time,camera){
    if(camera)grad.position.copy(camera.position);
    edge.material.opacity=.76+.19*sin(time*2.1);
    seal.material.opacity=.59+.23*sin(time*1.67);
    relic.position.y=relicY+.39*sin(time*1.64);
    crystal.rotation.y=time*.67;
    marks.rotation.z=time*.083;
    spark.rotation.y=time*.067;spark.position.y=.91*sin(time*.91);
    rim.intensity=.88+.19*cos(time*4.73);
    for(let j=0;j<suspended.length;j++){
      suspended[j].rotation.z=(j%2?1:-1)*time*.23;
      suspended[j].rotation.y=.21*cos(time*.42+j);
      suspended[j].rotation.x=-PI/2+.15*sin(time*.53+j);
    }
    if(fire){
      for(let i=0;i<bowls.length;i++){
        const {x,y,z}=bowls[i];
        for(let j=0;j<3;j++){
          let a=time*6.31+i*4.52-j*.97,r=.71-.173*j,h=(1.31-.28*j)*(1+.31*cos(a));
          fire.setMatrixAt(i*3+j,matrix.makeRotationZ(.25*sin(a*1.52)).scale(v.set(r,h,r)).setPosition(
            x+j*.226*sin(a),y+h*.61,z+j*.21*cos(a)
          ));
        }
      }
      fire.instanceMatrix.needsUpdate=true;
    }
  }
  update(0);
  return update;
}
