// A simulated two-phase junction. Amber and the all-red clearance are
// identical in the driver model and the GL lamps. The longer cycle belongs
// to Geumgok-ro. Orthogonal approaches do not get green at the same time.
export const period=34
export const redAt=[18,12]
export const offset=[0,19]
export const amber=2.3
export const isBranch=(u,v)=>Number(Math.abs(v)>Math.abs(u))
// At the scramble junction there is also an exclusive pedestrian interval.
export const allWalk=58
export const scramble=(x,z)=>Math.abs(x+756.5)<17&&Math.abs(z-106)<11||jungchon(x,z)
export const jungchon=(x,z)=>Math.abs(x+398.1)<12&&Math.abs(z-155.7)<11
export const yellowZebra=(x,z)=>jungchon(x,z)||Math.abs(x+382.2)<16&&Math.abs(z)<22
export function stopForLight(t,side,distance,speed,walk=false){
  const cycle=walk?allWalk:period,sec=(t+cycle-offset[side])%cycle
  if(sec>=redAt[side])return true
  if(sec<redAt[side]-amber)return false
  return distance>speed*.38+speed*speed/9.54
}
const ff=n=>n.toFixed(1)
export const bulbColour=`
  if(fx==12.||fx==13.||(fx>=44.&&fx<=47.)){
    bool side=fx>=45.;
    bool crossing=abs(vWorld.x+756.5)<23.&&abs(vWorld.z-106.)<14.||abs(vWorld.x+398.1)<16.&&abs(vWorld.z-155.7)<14.;
    float cycle=crossing?${ff(allWalk)}:${ff(period)};
    float phase=mod(clockTime+cycle-(side?${ff(offset[1])}:${ff(offset[0])}),cycle);
    float stopAt=side?${ff(redAt[1])}:${ff(redAt[0])};
    float yellowAt=stopAt-${ff(amber)};
    lit=vec3(.125,.147,.148);
    if(fx==12.||fx==45.){if(phase<yellowAt)lit=vec3(.13,1.,.55);}
    else if(fx==13.||fx==46.){if(phase>=stopAt)lit=vec3(1.,.166,.082);}
    else if(phase>=yellowAt&&phase<stopAt)lit=vec3(1.,.68,.07);
  }
  if(fx==48.||fx==49.){
    float phase=mod(clockTime,${ff(allWalk)});
    bool walk=phase>=32.&&phase<56.;
    bool blink=phase>=50.&&mod(clockTime,1.)>.63;
    lit=fx==48.?(!walk?vec3(1.,.17,.13):vec3(.15)):(walk&&!blink?vec3(.19,1.,.56):vec3(.15));
  }`

// Endpoints of the two diagonal zebras in the local metre grid.
export const diagonals=[
  [[-765.52,97.19],[-747.52,114.73]],
  [[-766.87,113.07],[-746.17,98.86]],
  [[-404.19,149.25],[-392.01,162.15]],
  [[-405.54,160.53],[-390.66,150.87]],
]
export function pedestrianSignal(map){
  const lanes=new Map()
  const bucket=(x,z)=>Math.floor(x/32)*1000+Math.floor(z/32)
  function insert(x,z,dx,dz,len,side,walk){
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const key=bucket(x+32*a,z+32*b)
      const list=lanes.get(key)||[]
      if(!lanes.has(key))lanes.set(key,list)
      list.push({x,z,dx,dz,len,side,walk})
    }
  }
  for(const [x,z,u,v,w] of map.cross||[]){
    const walk=scramble(x,z)
    if(!walk&&w<11)continue
    insert(x,z,-v,u,w*.5,isBranch(u,v),walk)
  }
  for(const [[x,z],[a,b]] of diagonals){
    const d=Math.hypot(a-x,b-z)
    insert((x+a)/2,(z+b)/2,(a-x)/d,(b-z)/d,d/2,0,true)
  }
  return (x,z,dx,dz,time)=>{
    const fields=lanes.get(bucket(x,z))
    if(!fields)return false
    for(const q of fields){
      const u=x-q.x,v=z-q.z
      if(Math.abs(u*q.dz-v*q.dx)>2.84)continue
      const r=u*q.dx+v*q.dz
      const distance=Math.abs(r)-q.len
      // Never stop a person already in the lane. Restrict only the
      // decision to step off the kerb towards the other side.
      if(distance<-.05||distance>1.18||(q.dx*dx+q.dz*dz)*Math.sign(r)>-.519)continue
      if(q.walk){
        const phase=time%allWalk
        if(phase<32||phase>=48)return true
      }else{
        const sec=(time+period-offset[q.side])%period
        if(sec<redAt[q.side]+.56||sec>=period-4.6)return true
      }
    }
    return false
  }
}

