import {sportWalls} from './sports.js'
import {parkWalls} from './playground.js'
import {scramble,jungchon} from './signals.js'
import {spanWalls} from './overpass.js'
import {blockFixtures} from './boulevard.js'
import {plazaBarriers} from './plaza.js'
// Shared transforms keep visible outdoor furniture and physics in agreement.
export const directions=[
  [227.9,10.04,.922,-.388,0,-1],[215,67,.391,.92,1,1],[-684,-6.6,-.998,-.052,0,1],
  [-757,24,.118,-.99,4,1],[-1330,-181,.83,.56,5,1],[-487,-19,.996,.089,0,-1]
]

export function railing(t,x,z,u,v,i){
  if(t!==0&&t!==2)return
  const main=x>180&&x<241&&z<28&&z>4
  if(!main&&(i%4===0||i%3!==1))return
  const d=main?2.69:2.9,offset=main?.685:.59
  return [x+u*d+v*offset,z+v*d-u*offset,u,v]
}

export function outdoorFurniture(barriers,map){
  const rectangle=(x,z,u,v,w,d,h)=>{
    const corners=[]
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      corners.push([x+(a*w*u-b*d*v)*.5,z+(a*w*v+b*d*u)*.5])
    }
    barriers.polygon(corners,h)
  }
  blockFixtures(rectangle)
  if(map.elevated?.length){barriers.spans=true;spanWalls(rectangle);parkWalls(rectangle,barriers);sportWalls(rectangle,barriers)}
  const arena=map.buildings?.find(row=>row[1]==='arena')
  if(arena)plazaBarriers(arena[0],rectangle)
  for(const [i,obj] of map.objects.entries()){
    const rail=railing(...obj,i)
    if(rail)rectangle(...rail,2.78,.075,1.006)
  }
  for(const [x,z] of directions)barriers.disc(x,z,.136,5.613)
  for(const [x,z,u,v,w] of map.cross||[]){
    if(w<11&&!jungchon(x,z))continue
    barriers.disc(x+u*2.21+v*(w*.5+1.14),z+v*2.21-u*(w*.5+1.14),.138,6.18)
    if(scramble(x,z))barriers.disc(x+u*2.21-v*(w*.5+1.14),z+v*2.21+u*(w*.5+1.14),.094,3.18)
  }
  for(const [x,z,u,v,name] of map.bus){
    if(name?.startsWith('금곡동행정복지센터'))rectangle(x-3.53*u+.311*v,z-3.53*v-.311*u,u,v,.724,.172,2.694)
    rectangle(x-.42*v,z+.42*u,u,v,3.2,.516,.592)
    for(const a of [-2.77,2.77])for(const b of [-.66,.7]){
      barriers.disc(x-a*u+b*v,z-a*v-b*u,.094,2.91)
    }
    rectangle(x+2.17*u-.82*v,z+2.17*v+.82*u,u,v,.942,.136,2.46)
  }
}
