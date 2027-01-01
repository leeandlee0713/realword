// An original rigged neighbourhood cat. The underlying surfaces and the fine
// tapered guard hairs use the same blend between neighbouring bones.
import * as T from 'three'
import {random,clamp,TAU} from './space.js'
const vertex=`
attribute vec3 pigment;
attribute vec3 rig;
attribute float typeId;
uniform mat4 bones[24];
uniform float blink;
varying vec3 C,N,P;
varying vec2 coord;
varying float item;
void main(){
  vec3 p=position;
  if(typeId==2. || typeId==3.){
    float level=.351+.151*(abs(p.x)-.035);
    p.y=level+(p.y-level)*blink;
    p.z-=(1.-blink)*.005;
  }
  mat4 bind=bones[int(rig.x)]*(1.-rig.z)+bones[int(rig.y)]*rig.z;
  vec4 v=modelMatrix*bind*vec4(p,1.);
  N=normalize(mat3(modelMatrix)*mat3(bind)*normal);
  P=v.xyz;
  C=pigment;coord=uv;item=typeId;
  float neck=smoothstep(.165,.25,p.z)*(1.-smoothstep(.21,.282,p.y))*smoothstep(.113,.20,p.y);
  float flank=(1.-smoothstep(.015,.045,abs(p.x)))*(1.-smoothstep(.076,.165,p.y));
  C*=1.-neck*.43-flank*.22;
  gl_Position=projectionMatrix*viewMatrix*v;
}`
const frag=`
varying vec3 C,N,P;
varying vec2 coord;
varying float item;
uniform float dusk,night,snow,baseY;
uniform vec3 sunVector,haze;
uniform sampler2D furMap;
void main(){
  vec3 n=normalize(N);
  vec3 eye=normalize(cameraPosition-P);
  float up=clamp(.5+.5*n.y,0.,1.);
  float face=max(dot(n,eye),0.);
  float rim=pow(1.-face,2.8);
  float key=max(0.,dot(n,normalize(vec3(-.34,.732,.557))));
  float sun=max(0.,dot(n,sunVector));
  float contact=.55+.45*smoothstep(.004,.10,P.y-baseY);
  float day=1.-smoothstep(.12,.83,night);
  vec3 light=vec3(.288,.321,.385)*(.64+.57*up)
    +vec3(.945,.68,.413)*(.031+.923*key+.057*face)
    +day*vec3(.37,.38,.335)*(.46+sun)
    +vec3(.06,.074,.132)*max(-n.x*.7-n.y*.14,0.);
  vec3 c=C*light*contact;
  if(item<1.6){
    vec3 tex=texture2D(furMap,coord).rgb;
    c*=.78+.421*tex.r;
    c+=rim*vec3(.146,.112,.09)*(.18+.81*key+.31*up);
    c+=vec3(.055,.042,.021)*tex.b*pow(max(0.,dot(n,normalize(eye+vec3(-.72,.66,.14)))),8.);
    if(item>.5)c*=.88+.28*tex.g;
  }else if(item<2.5){
    // The cornea has two tiny reflected windows, a radial iris and a dark limbus.
    vec2 t=coord;
    vec2 q=vec2(t.x*1.17,(t.y-.106)*.83);
    float r=length(q);
    float angle=atan(q.y,q.x);
    float filaments=.1*sin(71.*angle)+.056*sin(119.*angle)*sin(r*11.);
    float band=smoothstep(.52,1.,r)*(1.-smoothstep(1.02,1.21,r));
    vec3 iris=mix(vec3(.263,.132,.043),vec3(.721,.482,.204),.49-.44*q.y+filaments);
    iris*=.63+.4*band;
    c=mix(iris,vec3(.078,.048,.026),smoothstep(1.,1.16,r));
    float pupil=length(q*vec2(1.23+1.67*day,1.07));
    c=mix(vec3(.026,.014,.009),c,smoothstep(.94,1.,pupil));
    c+=vec3(.11,.14,.17)*smoothstep(.04,.58,q.y)*(.44+.56*cos(t.x*4.));
    vec2 g=q+vec2(.338,-.368);
    c+=vec3(1.,.994,.89)*(1.-smoothstep(.045,.144,length(g)));
    c+=vec3(.48,.54,.62)*(1.-smoothstep(.018,.084,length(g-vec2(.231,.106))));
    c+=.106*exp(-108.*pow(max(0.,1.-r),2.))*max(0.,-q.y);
    c*=1.-.56*smoothstep(.67,1.,q.y);
  }else if(item<3.5)c*=.69;
  else if(item>4.5)c=C*(.329+.33*key);
  float fog=1.-exp(-max(0.,length(cameraPosition-P)-5.)*(.003+.009*dusk));
  gl_FragColor=vec4(mix(c,haze,fog),1.);
}`

function hairTexture(r){
  const w=256,h=256,bytes=new Uint8Array(w*h*4)
  const lane=Float32Array.from({length:w},()=>r())
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4
    const v=lane[i]=lane[i]*.926+r()*.074
    bytes[k]=clamp(123+(v-.5)*566+88*(r()-.5),0,255)
    bytes[k+1]=r()*255;bytes[k+2]=r()*255;bytes[k+3]=255
  }
  const tex=new T.DataTexture(bytes,w,h)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}
export function catSurface(world,group){
  const rng=random(3884),hair=new HairBatch(),skin=new HairBatch()
  const bones=Array.from({length:24},()=>new T.Matrix4())
  const furMap=hairTexture(random(93217))
  const uniforms={...world.uniforms,bones:{value:bones},furMap:{value:furMap},blink:{value:1},baseY:{value:.063}}
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,uniforms,side:T.DoubleSide})
  // Sample a smooth local chart. Optional fibre density is measured per m².
  function chart(w,h,fn,kind=0,fibres=0,flow){
    const start=skin.pos.length/3
    const size=w+1
    const tmp=new Array(size*(h+1))
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const u=i/w,v=j/h
      const a=fn(u,v)
      a.uv=a.uv||[u*4,v*1.7]
      tmp[j*size+i]=a
    }
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const k=j*size+i,a=tmp[k],pt=a.p
      const du=tmp[i<w?k+1:k].p.clone().sub(tmp[i?k-1:k].p)
      const dv=tmp[j<h?k+size:k].p.clone().sub(tmp[j?k-size:k].p)
      let n=du.cross(dv).normalize()
      if(a.n&&n.dot(a.n)<0)n.negate()
      if(n.lengthSq()<.5)n=a.n?.clone().normalize()||new T.Vector3(0,1,0)
      a.normal=n
      skin.push(pt,n,a.c,a.uv,a.bind,kind)
      if(i&&j){
        const f=start+k
        skin.tris.push(f-size-1,f-size,f,f-size-1,f,f-1)
        if(fibres){
          const q=tmp[k-size-1],b=tmp[k-size],d=tmp[k-1]
          const U=b.p.clone().sub(q.p),V=d.p.clone().sub(q.p)
          const area=U.clone().cross(V).length()
          const count=Math.floor(fibres*area+rng())
          for(let t=0;t<count;t++){
            const ix=rng(),iy=rng()
            const root=q.p.clone().lerp(b.p,ix).lerp(d.p.clone().lerp(pt,ix),iy)
            const normal=q.normal.clone().lerp(b.normal,ix).lerp(d.normal.clone().lerp(n,ix),iy).normalize()
            const dir=flow?flow(root,normal):new T.Vector3(0,-.9,-.28)
            const scale=dir.w||.006
            const across=new T.Vector3().crossVectors(normal,dir)
            if(across.lengthSq()<.0001)across.set(1,0,0)
            across.normalize()
            const length=scale*(.39+.74*rng())
            dir.addScaledVector(normal,-dir.dot(normal)).normalize()
            dir.addScaledVector(normal,.28+rng()*.43).addScaledVector(across,(rng()-.5)*.33)
            const tip=root.clone().addScaledVector(dir,length)
            root.addScaledVector(normal,-.00027)
            const brightness=.732+.458*rng()
            const color=q.c.map((c,i)=>((c*(1-ix)+b.c[i]*ix)*(1-iy)+(d.c[i]*(1-ix)+a.c[i]*ix)*iy)*brightness)
            const u=rng(),v=rng(),base=hair.pos.length/3
            const half=.000185+rng()*.000346
            hair.push(root.clone().addScaledVector(across,-half),normal,color,[u,v],a.bind,1)
            hair.push(root.clone().addScaledVector(across,half),normal,color,[u+.006,v],a.bind,1)
            hair.push(tip,normal,color.map(c=>c*1.079),[u+.003,v+.02],a.bind,1)
            hair.tris.push(base,base+1,base+2)
          }
        }
      }
    }
  }
  function finish(){
    const base=skin.build(material),coat=hair.build(material)
    group.add(base,coat)
    return {base,coat,bones,uniforms}
  }
  return {chart,finish,rng}
}

class HairBatch{
  pos=[];n=[];color=[];uv=[];rig=[];kind=[];tris=[]
  push(p,n,color,uv,bind,kind){
    this.pos.push(p.x,p.y,p.z)
    this.n.push(n.x,n.y,n.z)
    this.color.push(...color)
    this.uv.push(...uv)
    if(Array.isArray(bind))this.rig.push(...bind)
    else this.rig.push(bind||0,bind||0,0)
    this.kind.push(kind)
  }
  build(material){
    const geo=new T.BufferGeometry()
    for(const [name,arr,n] of [['position',this.pos,3],['normal',this.n,3],['pigment',this.color,3],['uv',this.uv,2],['rig',this.rig,3],['typeId',this.kind,1]]){
      geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
    }
    geo.setIndex(this.tris)
    geo.boundingSphere=new T.Sphere(new T.Vector3(0,.242,-.069),.92)
    return new T.Mesh(geo,material)
  }
}
