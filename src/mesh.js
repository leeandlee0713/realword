import * as T from 'three'
import {TAU,clamp} from './space.js'

// Cross sections, wall coordinates and street furniture share the same local frame.
export class Frame{
  constructor(x=0,z=0,u=1,v=0){this.x=x;this.z=z;this.u=u;this.v=v}
  point(a,y,b){return [this.x+this.u*a-this.v*b,y,this.z+this.v*a+this.u*b]}
  move(a,b,turn=0){
    const [x,,z]=this.point(a,0,b),c=Math.cos(turn),s=Math.sin(turn)
    return new Frame(x,z,this.u*c-this.v*s,this.v*c+this.u*s)
  }
  normal(a,y,b){return [this.u*a-this.v*b,y,this.v*a+this.u*b]}
}
export const origin=new Frame()
export const FX={plain:0,glass:1,sign:2,leaf:3,water:4,window:5,light:6,ground:7,tail:8,shade:9,road:10,store:11,signal:12,signal2:13,glow:14,bark:15,
  photo:16,brand:17,glaze:18,street:19,metal:20,finish:21,interior:22,plant:23,tiles:24,plaster:25,curtain:26,vent:27,paving:28,tactile:29,
  face:30,skin:31,hair:32,fabric:33,paint:34,carWindow:35,headlamp:36,beams:37,reed:38,rock:39,local:40,ribbon:41,panel:42,clock:43,amber:44,greenSide:45,redSide:46,amberSide:47,pedRed:48,pedGreen:49,
  balcony:50,rearWindows:51,moaFront:52,moaBack:53,moaGable:54,brick:55,zinc:56,letter:57,hardwood:58,acrylic:59,mesh:60,branch:61,marking:62,signbox:63,board:64,
  // Two more ways of showing a drawing from the fine page of boards: as
  // unlit print on cloth, paper or paint, and as letters alone, cut out of
  // the black they are drawn on.
  matte:65,cutout:66}
export const palette={}
export function color(c){
  if(Array.isArray(c))return c
  return palette[c]??= [c>>16&255,c>>8&255,c&255]
}
export function shade(c,k){return color(c).map(v=>clamp(Math.round(v*k),0,255))}
const unit=v=>{const d=Math.hypot(...v)||1;return [v[0]/d,v[1]/d,v[2]/d]}
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-a[1]*b[0]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const atlas={}
// Signs that live on the fine page of surveyed boards: key -> width/height.
export const boards=new Map()
// The same boards by the name they were drawn under, for a building that
// hangs its own: name -> key.
export const named=new Map()
export const signFx=(key,fx=FX.signbox)=>boards.has(key)?FX.board:fx
const untextured=[0,0,0,0]
export class MeshData{
  p=[];n=[];c=[];uv=[];rect=[];indices=[];part=0
  constructor(rig=false){if(rig)this.parts=[]}
  vert(p,n,c,u,v,t,fx){
    const rgb=color(c)
    this.p.push(...p)
    this.n.push(Math.round(n[0]*127),Math.round(n[1]*127),Math.round(n[2]*127))
    this.c.push(rgb[0],rgb[1],rgb[2],fx||0)
    this.uv.push(u,v)
    this.rect.push(...(t?atlas[t]||untextured:untextured))
    if(this.parts)this.parts.push(this.part)
  }
  quad(a,b,c,d,n,col,t,fx=0,s=1,h=1,x=0,y=0){
    const i=this.p.length/3
    n=n||unit(cross(minus(b,a),minus(d,a)))
    this.vert(a,n,col,x,y+h,t,fx)
    this.vert(b,n,col,x+s,y+h,t,fx)
    this.vert(c,n,col,x+s,y,t,fx)
    this.vert(d,n,col,x,y,t,fx)
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  wall(f,x,y,z,w,h,col,t,fx=0,s=1,r=1){
    this.quad(f.point(x-w/2,y,z),f.point(x+w/2,y,z),f.point(x+w/2,y+h,z),f.point(x-w/2,y+h,z),f.normal(0,0,1),col,t,fx,s,r)
  }
  floor(f,x,y,z,w,d,col,t,fx=0,s=1,r=1){
    this.quad(f.point(x-w/2,y,z+d/2),f.point(x+w/2,y,z+d/2),f.point(x+w/2,y,z-d/2),f.point(x-w/2,y,z-d/2),[0,1,0],col,t,fx,s,r)
  }
  box(f,x,y,z,w,h,d,col,top=col,bottom=true){
    const a=x-w*.5,b=x+w*.5,l=z-d*.5,r=z+d*.5,k=y+h
    const p=f.point(a,y,r),q=f.point(b,y,r),o=f.point(b,y,l),m=f.point(a,y,l)
    const P=f.point(a,k,r),Q=f.point(b,k,r),O=f.point(b,k,l),M=f.point(a,k,l)
    this.quad(p,q,Q,P,f.normal(0,0,1),col)
    this.quad(q,o,O,Q,f.normal(1,0,0),col)
    this.quad(o,m,M,O,f.normal(0,0,-1),col)
    this.quad(m,p,P,M,f.normal(-1,0,0),col)
    this.quad(P,Q,O,M,[0,1,0],top)
    if(bottom)this.quad(m,o,q,p,[0,-1,0],col)
  }
  // Indexed surface of revolution. Each ring is [y, radiusX, radiusZ, centerX, centerZ].
  lathe(f,rows,col,sides=12,tex,fx=0){
    const count=sides+1
    for(let k=0;k<rows.length;k++){
      const [y,rx,rz=rx,x=0,z=0]=rows[k],next=rows[Math.min(k+1,rows.length-1)],prev=rows[Math.max(0,k-1)]
      const ny=(prev[1]-next[1])/Math.max(.0001,next[0]-prev[0])
      for(let j=0;j<=sides;j++){
        const a=j*TAU/sides,cs=Math.sin(a),sn=Math.cos(a)
        const i=this.p.length/3
        this.vert(f.point(x+rx*cs,y,z+rz*sn),unit(f.normal(cs,ny,sn*rx/Math.max(.0001,rz))),col,j/sides,1-k/(rows.length-1),tex,fx)
        if(k&&j)this.indices.push(i-count-1,i-count,i,i-count-1,i,i-1)
      }
    }
  }
  oval(f,x,y,z,w,h,d,col,sides=10,rings=6,fx=0){
    const rows=[]
    for(let i=0;i<=rings;i++){
      const angle=(i/rings-.5)*Math.PI
      rows.push([y+h*.5*Math.sin(angle),w*.5*Math.cos(angle),d*.5*Math.cos(angle),x,z])
    }
    this.lathe(f,rows,col,sides,null,fx)
  }
  beam(a,b,r,col,r2=r,sides=6,tex,fx=0){
    const axis=unit(minus(b,a))
    const u=unit(cross(axis,Math.abs(axis[1])<.93?[0,1,0]:[1,0,0])),v=cross(axis,u)
    for(let j=0;j<=sides;j++){
      const t=j*TAU/sides,normal=u.map((d,k)=>d*Math.cos(t)+v[k]*Math.sin(t)),i=this.p.length/3
      this.vert(a.map((d,k)=>d+normal[k]*r),normal,col,j/sides,1,tex,fx)
      this.vert(b.map((d,k)=>d+normal[k]*r2),normal,col,j/sides,0,tex,fx)
      if(j)this.indices.push(i-2,i,i+1,i-2,i+1,i-1)
    }
  }
  poly(p,y,col,t,fx=0,size=6){
    if(p.length<3)return
    const i=this.p.length/3
    for(const [x,z] of p)this.vert([x,y,z],[0,1,0],col,x/size,z/size,t,fx)
    if(p.length===4 && convex(p))this.indices.push(i,i+1,i+2,i,i+2,i+3)
    else for(const tri of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))this.indices.push(i+tri[0],i+tri[1],i+tri[2])
  }
  ribbon(p,offset,w,y,col,tex,fx=0,size=5,tileAcross=false){
    let last,dist=0
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],a=p[j-1]||p[j],b=p[j+1]||p[j]
      const l=Math.hypot(x-a[0],z-a[1]),r=Math.hypot(b[0]-x,b[1]-z)
      const n1=[-(z-a[1])/(l||1),(x-a[0])/(l||1)],n2=[-(b[1]-z)/(r||1),(b[0]-x)/(r||1)]
      const factor=1/Math.max(.6,1+n1[0]*n2[0]+n1[1]*n2[1])
      const nx=(n1[0]+n2[0])*factor,nz=(n1[1]+n2[1])*factor
      const k=this.p.length/3
      dist+=l
      for(const sign of [-1,1]){
        const d=offset+w*.5*sign
        this.vert([x+nx*d,y,z+nz*d],[0,1,0],col,(sign+1)*.5*(tileAcross?1:w/size),dist/size,tex,fx)
      }
      if(last!==undefined)this.indices.push(last,last+1,k+1,last,k+1,k)
      last=k
    }
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('normal',new T.Int8BufferAttribute(this.n,3,true))
    g.setAttribute('tint',new T.Uint8BufferAttribute(this.c,4,true))
    g.setAttribute('txRect',new T.Uint16BufferAttribute(this.rect,4,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('datum',new T.Int16BufferAttribute(this.datum||this.p.length/3,1))
    if(this.parts)g.setAttribute('part',new T.Uint8BufferAttribute(this.parts,1))
    g.setIndex(this.indices)
    g.computeBoundingSphere()
    return g
  }
}
function convex(p){
  let sign=0
  for(let i=0;i<4;i++){
    const a=p[i],b=p[(i+1)%4],c=p[(i+2)%4]
    const d=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])
    if(d*sign<0)return false
    sign=d
  }
  return true
}
export function edges(p,callback){
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length],w=Math.hypot(a-x,b-z)
    if(w>.02)callback(new Frame((x+a)/2,(z+b)/2,(a-x)/w,(b-z)/w),w,i)
  }
}

