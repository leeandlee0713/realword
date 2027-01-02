import {plazaStanding} from './plazaDrive.js'
// World coordinates are in metres. Heading is measured clockwise from north.
export const TAU=Math.PI*2, rad=Math.PI/180, clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const wrap=(n,m=TAU)=>((n%m)+m)%m
export const lerp=(a,b,p)=>a+(b-a)*p
export const angleDiff=(a,b)=>wrap(b-a+Math.PI)-Math.PI
export function random(seed){
  return ()=>{ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
}
export const distance=(x,z,xx,zz)=>Math.hypot(xx-x,zz-z)
export function pointIn(x,z,p){
  let inside=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[i], b=p[j]
    if((a[1]>z)!=(b[1]>z) && x<((b[0]-a[0])*(z-a[1]))/(b[1]-a[1])+a[0])inside=!inside
  }
  return inside
}
export function project(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const f=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1)
  return [a[0]+f*dx,a[1]+f*dz]
}
export function nearLine(x,z,p){
  let best=Infinity
  for(let i=1;i<p.length;i++){
    const a=project(x,z,p[i-1],p[i])
    best=Math.min(best,distance(x,z,...a))
  }
  return best
}
export class Track{
  constructor(p){
    this.p=p
    this.s=[0]
    this.length=0
    for(let i=1;i<p.length;i++){
      this.length+=distance(...p[i-1],...p[i]); this.s.push(this.length)
    }
  }
  at(d,offset=0){
    const {p,s}=this
    let i=1
    while(i<p.length-1 && d>s[i])i++
    const a=p[i-1],b=p[i],l=s[i]-s[i-1]||.001
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,t=clamp(d-s[i-1],0,l)
    return [a[0]+u*t-v*offset,a[1]+v*t+u*offset,u,v]
  }
}
// A spatial index shared by walking, teleport validation and the retractable camera.
export class Barriers{
  cells=new Map()
  constructor(map){
    this.bounds=map.extent
    for(const [p,kind,,,height,address] of map.buildings){
      if(kind==='center'&&address==='금곡로196번길 20'){
        // The front of the municipal hall is raised above an open portico.
        const [a,b]=p,n=Math.hypot(b[0]-a[0],b[1]-a[1])
        const dx=(b[1]-a[1])/n,dz=(a[0]-b[0])/n
        this.polygon(p.map(([x,z],i)=>i>1?[x,z]:[x+dx*4.91,z+dz*4.91]))
      }else if(address==='금곡로197번길 78'){
        // Cars drive in under the east side of 세인트폴프라자.
        for(const [outline,h] of plazaStanding(p))this.polygon(outline,h)
      }else this.polygon(p)
    }
    for(const p of map.banks)this.polygon(p,0)
    for(const [t,x,z] of map.objects)this.disc(x,z,[.2,.12,.19,.48][t])
    for(const [x,z] of map.forest)this.disc(x,z,.21)
    for(const [x,z,dx,dz] of map.bus){
      this.disc(x-dx*2.8,z-dz*2.8,.14);this.disc(x+dx*2.8,z+dz*2.8,.14)
    }
  }
  add(o,x,z,u,v){
    for(let i=Math.floor((x-1)/18);i<=Math.floor((u+1)/18);i++){
      for(let j=Math.floor((z-1)/18);j<=Math.floor((v+1)/18);j++){
        const k=i*1000+j
        if(!this.cells.has(k))this.cells.set(k,[])
        this.cells.get(k).push(o)
      }
    }
  }
  polygon(p,h=100){
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1])
    this.add({p,h},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs))
  }
  disc(x,z,r,h=4){this.add({x,z,r,h},x-r,z-r,x+r,z+r)}
  nearby(x,z){return this.cells.get(Math.floor(x/18)*1000+Math.floor(z/18))||[]}
  check(x,z,r=.35,y=-1,solidOnly=false){
    const [l,t,u,b]=this.bounds
    if(!solidOnly && (x<l || z<t || x>u || z>b))return true
    for(const o of this.nearby(x,z)){
      if(o.h<y)continue
      if(!o.p){ if(!solidOnly && (x-o.x)**2+(z-o.z)**2<(r+o.r)**2)return true;continue }
      if(pointIn(x,z,o.p))return true
      for(let i=0,j=o.p.length-1;i<o.p.length;j=i++){
        const pt=project(x,z,o.p[j],o.p[i])
        if((pt[0]-x)**2+(pt[1]-z)**2<r*r)return true
      }
    }
    return false
  }
  safe(x,z,r=.5){
    const [l,t,u,b]=this.bounds
    x=clamp(x,l+1,u-1);z=clamp(z,t+1,b-1)
    if(!this.check(x,z,r))return [x,z]
    for(let k=1;k<160;k++){
      for(let i=0;i<36;i++){
        const a=TAU*i/36,xx=x+Math.cos(a)*k*.62,zz=z+Math.sin(a)*k*.62
        if(!this.check(xx,zz,r))return [xx,zz]
      }
    }
    return null
  }
  slide(x,z,dx,dz,r=.36){
    const [l,t,u,b]=this.bounds
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2))
    for(let k=0;k<steps;k++){
      const oldX=x,oldZ=z
      x=clamp(x+dx/steps,l,u); z=clamp(z+dz/steps,t,b)
      for(let it=0;it<2;it++){
        for(const o of this.nearby(x,z)){
          let q=o.r||0,ax=o.x,az=o.z
          if(o.p){
            let best=Infinity
            for(let i=0,j=o.p.length-1;i<o.p.length;j=i++){
              const [a,c]=project(x,z,o.p[i],o.p[j]),dd=(x-a)**2+(z-c)**2
              if(dd<best){best=dd; ax=a;az=c}
            }
          }
          const d=Math.hypot(x-ax,z-az)
          if(d<r+q && d>.00001){
            x=ax+(x-ax)*(r+q+.001)/d;z=az+(z-az)*(r+q+.001)/d
          }
        }
      }
      if(this.check(x,z,r-.02)){x=oldX;z=oldZ}
    }
    return [x,z]
  }
}

