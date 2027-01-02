import * as T from './three.js'

// Sun direction matches the outdoor directional light. In projection space
// "along" points away from the sun, "across" spans the width of its shadow.
const L=Math.hypot(.53,.52),X=.53/L,Z=.52/L,reach=L/.88
const material=new T.MeshBasicMaterial({
  color:0x1b203b,transparent:true,opacity:.173,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide
})
material.userData.shared=true
material.forceSinglePass=true

// Keep only the extremal vertices, never a copy of any geometry.
// The cached vertices belong to the actual animated limbs, gear and cloth.
function profile(mesh) {
  // Read through the attribute, never its raw array: sculpted pieces are packed as whole numbers with gaps between,
  // and taken at face value they threw a shadow kilometres wide across the screen.
  const from=mesh.geometry.attributes.position,all=new Float32Array(from.count*3),indices=[]
  for(let i=0;i<from.count;i++){all[i*3]=from.getX(i);all[i*3+1]=from.getY(i);all[i*3+2]=from.getZ(i)}
  for(let j=0;j<26;j++){
    const y=1-(j+.5)/13,r=Math.sqrt(1-y*y),x=r*Math.cos(j*2.399963),z=r*Math.sin(j*2.399963)
    let v=-Infinity,k=0
    for(let i=0;i<all.length;i+=3){
      const d=all[i]*x+all[i+1]*y+all[i+2]*z
      if(d>v){v=d;k=i}
    }
    if(!indices.includes(k))indices.push(k)
  }
  // Only the outermost points are kept, so the copy can go.
  return {mesh,src:Float32Array.from(indices.flatMap(k=>[all[k],all[k+1],all[k+2]])),indices:indices.map((_,k)=>k*3)}
}

// The returned callback is also available as model.userData.castShadowAt.
// The parent disposes of this child's position buffer with the rest of the rig.
export function attachShadow(model,size=.74,ground){
  if(model.userData.castShadowAt)return model.userData.castShadowAt
  const rig=model.userData.rig?.rig
  if(!rig)return
  const parts=[]
  rig.traverse(o=>{
    // A skinned body moves by its bones, which this does not follow. The plain limbs under it stand in for it.
    if(o.isMesh&&!o.isSkinnedMesh&&!o.isSprite&&!o.material.transparent&&o.geometry?.attributes.position)parts.push(o)
  })
  if(!parts.length)return
  // Measured the first time the shadow is drawn. While the sun casts real ones, that is never.
  let measured=false
  const boss=size>1.47, detailed=rig.userData.detail===2
  const rows=detailed?44:26,slots=4,capacity=rows*slots
  const left=new Float32Array(capacity),right=new Float32Array(capacity),used=new Uint8Array(rows)
  const A=new Float64Array(26),B=new Float64Array(26),hull=new Uint8Array(54)
  const mins=new Float32Array(rows),maxs=new Float32Array(rows)
  const positions=new Float32Array(capacity*2*6*3*(boss?2:1))
  const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attr)
  geo.boundingSphere=new T.Sphere(new T.Vector3(),boss?14:5)
  const shadow=new T.Mesh(geo,material)
  shadow.name='Cast shadow'
  shadow.matrixAutoUpdate=false
  shadow.renderOrder=-5
  shadow.visible=false
  model.add(shadow)
  let x,y,z,du,low,slope,penumbra,stride,write=0,previous=0,last=-Infinity

  // Union before shading, so crossing limbs never stack up to a black patch.
  function insert(row,a,b){
    const offset=row*slots
    let n=used[row],j=0
    while(j<n){
      const k=offset+j
      if(a<=right[k]+penumbra&&b>=left[k]-penumbra){
        a=Math.min(a,left[k]);b=Math.max(b,right[k])
        left[k]=left[offset+n-1];right[k]=right[offset+n-1];n--;j=0
      }else j++
    }
    if(n===slots)return
    left[offset+n]=a;right[offset+n]=b;used[row]=n+1
  }
  // Each articulated part contributes a small convex polygon. Its scanlines
  // are merged with the rest of the figure, retaining gaps and forked tails.
  function raster(part){
    const m=part.mesh.matrixWorld.elements,p=part.src,ids=part.indices,n=ids.length
    for(let j=0;j<n;j++){
      const k=ids[j],u=p[k],v=p[k+1],w=p[k+2]
      const dx=m[0]*u+m[4]*v+m[8]*w+(m[12]-x)
      const dy=m[1]*u+m[5]*v+m[9]*w+(m[13]-y)
      const dz=m[2]*u+m[6]*v+m[10]*w+(m[14]-z)
      const a=dx*Z-dz*X,b=(dx*X+dz*Z+Math.max(0,dy)*slope-low)/du-.5
      let i=j
      while(i>0&&B[i-1]>b){A[i]=A[i-1];B[i]=B[i-1];i--}
      A[i]=a;B[i]=b
    }
    const from=Math.max(0,Math.ceil(B[0])),to=Math.min(rows-1,Math.floor(B[n-1]))
    if(from>to)return
    mins.fill(Infinity,from,to+1);maxs.fill(-Infinity,from,to+1)
    let h=0
    for(let side=0;side<2;side++){
      const base=h
      for(let q=side;q<n;q++){
        const i=side?n-1-q:q
        while(h>base+(side?0:1)){
          const j=hull[h-1],k=hull[h-2]
          if((B[j]-B[k])*(A[i]-A[k])-(A[j]-A[k])*(B[i]-B[k])>0)break
          h--
        }
        hull[h++]=i
      }
    }
    for(let i=1;i<h;i++){
      let j=hull[i-1],k=hull[i]
      if(B[j]>B[k]){let t=j;j=k;k=t}
      const start=Math.max(from,Math.ceil(B[j])),end=Math.min(to,Math.floor(B[k]))
      if(start>end||B[j]===B[k])continue
      const rate=(A[k]-A[j])/(B[k]-B[j])
      for(let r=start;r<=end;r++){
        const a=A[j]+rate*(r-B[j])
        if(a<mins[r])mins[r]=a
        if(a>maxs[r])maxs[r]=a
      }
    }
    for(let r=from;r<=to;r++)if(mins[r]<maxs[r])insert(r,mins[r],maxs[r])
  }

  function neighbour(row,a,b){
    if(row<0||row>=rows)return -1
    let best=-1,d=Infinity
    for(let j=0;j<used[row];j++){
      const k=row*slots+j
      if(a>right[k]+du||b<left[k]-du)continue
      const score=Math.abs(a-left[k])+Math.abs(b-right[k])
      if(score<d){d=score;best=k}
    }
    return best
  }
  function vertex(across,along){
    const dx=across*Z+along*X,dz=along*Z-across*X
    positions[write++]=dx
    positions[write++]=ground(x+dx,z+dz)-y+.066
    positions[write++]=dz
  }
  function quad(a,b,c,d,u,v){
    const i=write
    vertex(a,u);vertex(b,u);vertex(c,v)
    for(let j=0;j<3;j++)positions[write++]=positions[i+j]
    for(let j=6;j<9;j++)positions[write++]=positions[i+j]
    vertex(d,v)
  }
  function emit(){
    write=0
    let spare=positions.length/36
    for(let r=0;r<rows;r++)spare-=used[r]
    for(let row=0;row<rows;row++){
      const u=low+row*du,v=u+du
      for(let j=0;j<used[row];j++){
        const k=row*slots+j,a=left[k],b=right[k]
        const prev=neighbour(row-1,a,b),next=neighbour(row+1,a,b)
        const l0=prev<0?a+(b-a)*.18:Math.max(a-du,(a+left[prev])*.5)
        const r0=prev<0?b-(b-a)*.18:Math.min(b+du,(b+right[prev])*.5)
        const l1=next<0?a+(b-a)*.18:Math.max(a-du,(a+left[next])*.5)
        const r1=next<0?b-(b-a)*.18:Math.min(b+du,(b+right[next])*.5)
        // A broader fringe plus a darker core, both in a single draw.
        const f=penumbra*(.71+.62*row/rows)
        const e=Math.min(f*.38,(r0-l0)*.28,(r1-l1)*.28)
        // Resample across wide areas (especially outstretched wings) to
        // follow the contour of a hill between the silhouette's edges.
        const w0=r0-l0,w1=r1-l1,n=Math.min(1+spare,Math.max(1,Math.ceil(Math.max(w0,w1)/1.25)))
        spare-=n-1
        for(let r=0;r<n;r++){
          const s=r/n,t=(r+1)/n
          const l=l0+w0*s,rgt=l0+w0*t,l2=l1+w1*s,r2=l1+w1*t
          const a=r===0?f:0,b=r===n-1?f:0
          quad(l-a,rgt+b,r2+b,l2-a,u-(prev<0?f:0),v+(next<0?f:0))
          const c=r===0?e:0,d=r===n-1?e:0
          quad(l+c,rgt-d,r2-d,l2+c,u,v)
        }
      }
    }
    if(write<previous)positions.fill(0,write,previous)
    previous=write
    geo.setDrawRange(0,write/3)
    attr.needsUpdate=true
  }
  function update(time,distance=0){
    if(distance>(boss?42:24)){
      shadow.visible=false;return
    }
    if(shadow.visible&&time>=last&&time-last<(distance>13?.094:distance>7?.052:.013))return
    shadow.visible=true;last=time
    if(!measured){measured=true;for(let i=0;i<parts.length;i++)parts[i]=profile(parts[i])}
    model.updateWorldMatrix(true,true)
    const m=model.matrixWorld.elements
    x=m[12];y=m[13];z=m[14]
    // Cancel the parent's orientation and scale while retaining its origin.
    // Shadows keep pointing away from the sun as the actor turns.
    shadow.matrix.copy(model.matrixWorld).invert().setPosition(0,0,0)
    shadow.matrixWorldNeedsUpdate=true
    stride=Math.hypot(m[0],m[1],m[2])*Math.max(rig.scale.x,rig.scale.y)
    const run=Math.max(.4,stride)
    const tilt=(ground(x+X*run,z+Z*run)-ground(x,z))/run
    slope=reach/Math.max(.64,Math.min(1.38,1+reach*tilt))
    du=(model.userData.rig.beast?4.93:4.19)*stride/rows
    low=(model.userData.rig.beast?-1.84:-.97)*stride
    penumbra=.044*stride
    used.fill(0)
    for(let i=0;i<parts.length;i++)raster(parts[i])
    emit()
  }
  model.userData.castShadowAt=update
  return update
}
