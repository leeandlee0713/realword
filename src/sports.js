import {origin} from './mesh.js'

// Surveyed court axes, in map metres. Each game, its markings, collision
// volumes, waypoints and scoring planes use the same local coordinates.
const site=(x,z,r)=>origin.move(x,z,r)
export const football=site(-61.5,-179.675,.1245591)
export const practice=site(-160,-156.2,.6256002)
export const lawn=site(-315.8,-202.575,-.1051436)
export const shuttle=[-3.97,5.36,14.7].map(x=>lawn.move(x,0))
export const gateball=lawn.move(-15.71,.12)
export const baskets=[practice.move(-9.61,0),practice.move(9.61,0),site(-1278.15,-344.65,-.8911963)]
export const hoops=baskets.flatMap(f=>[f.move(0,11.719),f.move(0,-11.719,Math.PI)])
export const nets=[football.move(0,40.1),football.move(0,-40.1,Math.PI)]
export const otherCourts=[
  site(-943.2,657.875,-.2245),site(-321.15,458.4,.737052),
  ...[-2,-1,0,1,2].map(n=>site(-730.9,329.425,-.43398).move(n*7.33,0))]
export const tennis=site(929.25,695.2,-.5951)
export function uv(f,x,z){
  const a=x-f.x,b=z-f.z
  return [f.u*a+f.v*b,f.u*b-f.v*a]
}
export function venue(x,z){
  if(Math.abs(x-football.x)<38&&Math.abs(z-football.z)<48){
    const [a,b]=uv(football,x,z)
    if(Math.abs(a)<30.52&&Math.abs(b)<43.37)return '칠보인조잔디구장'
  }
  if(Math.abs(x-practice.x)<26&&Math.abs(z-practice.z)<26){
    const [a,b]=uv(practice,x,z)
    if(Math.abs(a)<19.66&&Math.abs(b)<15.19)return '칠보체육관 야외농구장'
  }
  if(Math.abs(x-lawn.x)<27&&Math.abs(z-lawn.z)<16){
    const [a,b]=uv(lawn,x,z)
    if(Math.abs(a)<24.6&&Math.abs(b)<11.41)return a< -7?'게이트볼장':'야외 배드민턴장'
  }
}
export const outsidePoints=[
  ['turf','칠보인조잔디구장',football.move(0,-26.6),'축구장 축구공 프리킥 남문 잔디'],
  ['streetball','칠보체육관 야외농구장',baskets[0].move(0,-7.26),'길거리 농구 자유투 야외코트'],
  ['shuttle','서수원칠보체육관 배드민턴장',shuttle[1].move(1.86,6.14),'야외 배드민턴'],
  ['gateball','칠보체육관 게이트볼장',gateball.move(-5.8,7.38),'야외 게이트볼']
]

const rails=[]
const border=(f,x,z,w,a,h,mesh=0)=>rails.push({f:f.move(x,z,a),w,h,mesh})
function boundary(f,w,d,h,mesh,gaps=true){
  for(const s of [-1,1]){
    border(f,0,s*d,2*w,s<0?0:Math.PI,h,mesh)
    if(!gaps)border(f,w*s,0,2*d,s*Math.PI/2,h,mesh)
    else{
      const n=(d-1.746)/2
      for(const k of [-1,1])border(f,w*s,k*(n+1.746),2*n,s*Math.PI/2,h,mesh)
    }
  }
}
boundary(football,29.21,42.79,5.54,1)
boundary(practice,19.47,14.98,2.78,2)
boundary(lawn,24.35,10.93,2.13,3)
export const fences=rails
export const poles=[],seatRows=[]
for(let k of [-1,1]){
  for(let j of [-1,1])poles.push(football.move(k*30.407,j*38.71,k*Math.PI/2))
  for(let z of [-6.2,6.2])seatRows.push(football.move(-30.84,z,Math.PI/2))
  for(let z of [-13.7,13.7])poles.push(practice.move(18.34*k,z,Math.atan2(k*18.34,z)))
}
export function sportWalls(rect,barriers){
  for(const {f,w,h} of rails)rect(f.x,f.z,f.u,f.v,w,.102,h)
  for(const f of poles)barriers.disc(f.x,f.z,.179,9.6)
  for(const f of hoops){
    const b=f.move(0,2.069)
    rect(b.x,b.z,b.u,b.v,.359,.394,2.53)
  }
  for(const f of nets){
    const b=f.move(0,1.86)
    rect(b.x,b.z,b.u,b.v,7.36,.086,2.47)
    for(const k of [-1,1]){
      const c=f.move(k*3.659,.932)
      rect(c.x,c.z,c.v,-c.u,1.872,.108,2.44)
    }
  }
  for(const f of seatRows)rect(f.x,f.z,f.u,f.v,4.932,.642,1.071)
  for(const f of [...shuttle,...otherCourts,tennis])rect(f.x,f.z,f.u,f.v,f===tennis?11.52:6.182,.056,f===tennis?1.02:1.53)
}
export function gameBodies(ph,x,z){
  for(const f of hoops){
    if(Math.hypot(f.x-x,f.z-z)>36)continue
    const yaw=-Math.atan2(f.v,f.u)
    ph.fixed(...f.point(0,3.561,.452),1.85,1.18,.092,yaw)
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8
      ph.fixed(...f.point(.305*Math.cos(a),3.05,.305*Math.sin(a)),.044,.048,.123,yaw-a)
    }
  }
  for(const f of nets){
    if(Math.hypot(f.x-x,f.z-z)>38)continue
    ph.fixed(f.x,2.482,f.z,7.49,.106,.112,-Math.atan2(f.v,f.u))
  }
}
export function madeShot(q){
  const a=q.b.previousPosition,b=q.b.position
  if(q.football){
    const [x1,z1]=uv(football,a.x,a.z),[x2,z2]=uv(football,b.x,b.z)
    const side=Math.sign(z2)
    if(z1*side>=40.23||z2*side<40.23)return false
    const t=(side*40.23-z1)/(z2-z1)
    return Math.abs(x1+t*(x2-x1))<3.54&&a.y+t*(b.y-a.y)<2.34
  }
  if(a.y<3.05||b.y>=3.05)return false
  const t=(a.y-3.05)/(a.y-b.y),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  return hoops.some(f=>(f.x-x)**2+(f.z-z)**2<.238**2)
}
export function aimAtRim(p,dx,dz){
  let target,best=13.41
  for(const f of hoops){
    const x=f.x-p.x,z=f.z-p.z,n=Math.hypot(x,z)
    if(n>1.38&&n<best&&dx*x+dz*z>.938*n){
      best=n;target=f
    }
  }
  return target
}

