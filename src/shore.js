import {origin as o,FX,shade} from './mesh.js'
import {Instances} from './instances.js'
import {random,Track,TAU,project} from './space.js'
import {waterLevel} from './water.js'

// Shore plants occupy the water's edge. Respect paths, roads and the gaps
// in the bank that let people cross on foot.
export function shoreline(map){
  const rng=random(57023),spots=[]
  const exclusion=[]
  function protect(line,w){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i]
      exclusion.push({a,b,w,l:Math.min(a[0],b[0])-w,r:Math.max(a[0],b[0])+w,
        t:Math.min(a[1],b[1])-w,u:Math.max(a[1],b[1])+w})
    }
  }
  for(const line of map.bridges)protect(line,3.05)
  for(const line of map.paths)protect(line,2.16)
  for(const [,w,,line] of map.roads)protect(line,w*.5+.74)
  function open(x,z){
    for(const edge of exclusion){
      if(x<edge.l||x>edge.r||z<edge.t||z>edge.u)continue
      const [a,b]=project(x,z,edge.a,edge.b)
      if((a-x)**2+(b-z)**2<edge.w**2)return false
    }
    return true
  }
  for(const [i,poly] of map.water.entries()){
    const sign=Math.sign(poly.reduce((a,[x,z],k)=>{
      const [u,v]=poly[(k+1)%poly.length]
      return a+x*v-z*u
    },0))
    const polyline=new Track([...poly,poly[0]])
    for(let d=.43;d<polyline.length;d+=1.07+rng()*.69){
      const [x,z,dx,dz]=polyline.at(d,(rng()*.24+.112)*sign)
      if(!open(x,z))continue
      const patch=.61*Math.cos(.518*d)+.392*Math.sin(.27*d+.6)
      const thick=i===0?.63:.18
      const plant=patch+rng()*.79+thick
      spots.push({x,z,yaw:-Math.atan2(dz,dx)+rng()*.54-.27,scale:.74+rng()*.53,
        stone:Math.floor(rng()*3),vegetation:plant>1.28?2:plant>.668?1:plant>.23?0:-1,
        color:rng(),sign})
    }
  }
  return spots
}

function rocks(m,n){
  const r=random(527+n*144)
  for(let i=0;i<8;i++){
    const rough=i<4?.176+r()*.21:.061+r()*.101
    const h=rough*(.4+r()*.44)
    const x=i<4?(i-1.5)*.36:r()*1.74-.87,z=i<4?r()*.23-.114:(r()-.5)*1.14
    const count=5+Math.floor(3*r())
    const c=shade([0x91877a,0x6d6d66,0x918f83][n],.72+r()*.42)
    const low=[],high=[]
    for(let j=0;j<count;j++){
      const a=TAU*(j+r()*.36)/count
      const dx=rough*Math.sin(a)*(.78+.28*r()),dz=rough*Math.cos(a)*(.65+r()*.34)
      low.push([x+dx,-.061,z+dz])
      high.push([x+dx*.718,h*(.718+r()*.23),z+dz*.74])
    }
    for(let j=0;j<count;j++){
      const k=(j+1)%count,top=[x+.058,h,z-.018]
      m.quad(low[j],low[k],high[k],high[j],null,shade(c,.83),null,FX.rock)
      m.quad(high[j],high[k],top,top,null,c,null,FX.rock)
    }
  }
}

function reeds(m,n){
  const r=random(83961+n*365)
  const base=[0x647c43,0x9c9749,0x839847][n]
  for(let i=0;i<6+n*3;i++){
    const x=r()*1.43-.715,z=r()*.61-.31,y=.06
    const height=(.161+n*.215)*(.75+.61*r())
    for(let j=0;j<6;j++){
      const phi=TAU*r(),dx=Math.sin(phi),dz=Math.cos(phi)
      const h=height*(.46+.74*r()),bend=(.084+h*.57)*(.36+.82*r())
      const w=.0085+r()*.013,c=shade(base,.739+.413*r())
      const p=(t,s)=>[x+dx*t*t*bend+dz*s*w*(1-.98*t*t),y+h*t-.057-.221*h*t*t,
        z+dz*t*t*bend-dx*s*w*(1-.98*t*t)]
      for(const k of [0,.58]){
        const a=k?1:.58
        m.quad(p(k,-1),p(k,1),p(a,1),p(a,-1),[dx*.84,.54,dz*.84],shade(c,k?1.23:.868),null,FX.reed)
      }
    }
    if(n===2&&r()<.571){
      const top=[x+.048,height+.058,z-.061]
      m.beam([x,0,z],top,.008,0x66682b,.005,4,null,FX.reed)
      m.beam(top,[top[0]+.009,top[1]+.114,top[2]-.011],.017,0x7d5035,.013,5,null,FX.reed)
    }
  }
}

export function makeShore(world,map){
  const sites=shoreline(map)
  const pool=f=>[0,1,2].map(n=>new Instances(world,m=>f(m,n),168))
  const stone=pool(rocks),leaf=pool(reeds)
  const shadePool=new Instances(world,m=>m.floor(o,0,0,0,2.17,1.274,0xffffff,'shadow',FX.shade),365,world.materials.shade,false)
  const all=[...stone,...leaf,shadePool]
  return (x,z,low)=>{
    for(const p of all)p.reset()
    const radius=low?33:73
    for(const a of sites){
      if(Math.abs(a.x-x)>radius||Math.abs(a.z-z)>radius)continue
      const d=Math.hypot(a.x-x,a.z-z)
      if(d>=radius)continue
      const fade=Math.min(1,(radius-d)*.109)
      if(a.vegetation>=0)leaf[a.vegetation].place(a.x,a.z,a.yaw,a.scale*fade,waterLevel,1.1,1)
      if(a.color>.14&&d<radius*.85)stone[a.stone].place(a.x,a.z,a.yaw,a.scale*Math.min(1,(radius*.85-d)*.143),waterLevel)
      if(d<39)shadePool.place(a.x,a.z,a.yaw,a.scale,.035)
    }
    for(const p of all)p.update()
  }
}

