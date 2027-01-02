import {directory} from './directory.js'
import {BED,BOOTH,bedLength} from './frontGaps.js'
import {vacantLots} from './ground.js'

// Collision for fittings that stand on the pavement in front of surveyed
// frontage. The spans are the ones frontGaps.js draws, so a planter can't
// be walked through or drift away from its model.
export function shopFixtures(barriers,map){
  const placed=[]
  // The mesh fences along vacant lots and the covered heaps on them.
  for(const lot of vacantLots){
    for(const [[x,z],[a,b]] of lot.fences){
      const l=Math.hypot(a-x,b-z),u=-(b-z)/l*.12,v=(a-x)/l*.12
      barriers.polygon([[x+u,z+v],[a+u,b+v],[a-u,b-v],[x-u,z-v]],1.5)
    }
    for(const [x,z,long,wide,high,turn] of lot.heaps){
      const u=Math.cos(turn),v=Math.sin(turn),ring=[]
      for(let k=0;k<10;k++){
        const a=Math.cos(k*Math.PI/5)*long*.42,b=Math.sin(k*Math.PI/5)*wide*.42
        ring.push([x+u*a-v*b,z+v*a+u*b])
      }
      barriers.polygon(ring,high)
    }
  }
  directory(map).buildings.forEach((plan,building)=>{
    for(const face of plan.faces){
      for(const gap of face?.gaps||[]){
        if(gap.kind==='booth'){
          const f=face.f.move(gap.x,0),r=BOOTH.size/2
          barriers.polygon([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
            const [x,,z]=f.point(a*r,0,BOOTH.z+b*r)
            return [x,z]
          }),BOOTH.height)
        }
        const len=bedLength(gap.w)
        if(!gap.planter||len<2)continue
        const f=face.f.move(gap.x,0)
        const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
          const [x,,z]=f.point(a*len/2,0,BED.z+b*BED.depth/2)
          return [x,z]
        })
        barriers.polygon(corners,BED.height+.5)
        placed.push({building,face:face.k,corners})
      }
    }
  })
  return placed
}
