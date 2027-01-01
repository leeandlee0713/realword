import {directory} from './directory.js'
import {entrance} from './places.js'
import {PLANTER,planterSpans} from './storefront.js'

// Collision for fittings that stand on the pavement in front of a surveyed
// shop bay. The spans are the ones storefront.js draws, so a planter can't
// be walked through or drift away from its model.
export function shopFixtures(barriers,map){
  const placed=[]
  directory(map).buildings.forEach((plan,building)=>{
    for(const face of plan.faces){
      for(const bay of face?.bays||[]){
        if(bay.sign.style!=='galbi')continue
        const f=face.f.move(bay.x,0)
        for(const [c,len] of planterSpans(bay.w,entrance(bay.w,bay.id))){
          const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
            const [x,,z]=f.point(c+a*len/2,0,PLANTER.z+b*PLANTER.depth/2)
            return [x,z]
          })
          barriers.polygon(corners,PLANTER.height+.5)
          placed.push({building,face:face.k,corners})
        }
      }
    }
  })
  return placed
}
