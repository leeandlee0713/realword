import {FX,shade,boards} from './mesh.js'
import {random} from './space.js'
import {signBand} from './storefront.js'
import {plazaGap,plazaGaps} from './saintPaul.js'

const white=0xffffff,ink=0x1d2123
// Raised timber bed that stands clear of the wall and leaves a path to the
// doors at either end. shopFixtures.js reads the same numbers for collision.
export const BED={z:3.7,depth:2.3,height:.52,path:1.3}
export const bedLength=w=>Math.max(0,w-BED.path*2)

// Frontage between surveyed shops that has nothing to enter.
export function gapFront(m,glass,f,w,gap,detail,street){
  if(plazaGaps[gap.kind])plazaGap(m,glass,f,w,gap,detail)
  else if(gap.kind==='drive')drive(m,f,w,detail,street,gap.sign)
  else if(gap.kind==='terra')terra(m,glass,f,w,detail)
  else if(gap.kind==='booth'){vacant(m,glass,f,w,detail,true);booth(m,f,gap.sign)}
  else if(gap.kind==='blinds'){vacant(m,glass,f,w,detail,true);blinds(m,f,w,gap.sign)}
  else vacant(m,glass,f,w,detail)
  if(gap.planter)bed(m,f,w,detail)
}

// An unlet unit: dark curtain walling over an empty floor, a blank fascia
// and a letting notice taped inside one light.
function vacant(m,glass,f,w,detail,plain=false){
  m.wall(f,0,.02,0,w,4.6,0x2b3032)
  m.wall(f,0,.02,.03,w,.2,0x3a3d3e)
  m.wall(f,0,3.36,.03,w,1.2,0x3d4346)
  if(!detail){
    m.wall(f,0,.22,.02,w-.1,3.1,0x42545b)
    return
  }
  m.wall(f,0,.22,.02,w-.1,3.1,0x333d41)
  glass.wall(f,0,.22,.06,w-.1,3.1,white,'street',FX.glaze)
  const n=Math.max(1,Math.round(w/1.7)),bay=w/n
  for(let i=0;i<=n;i++){
    const x=Math.max(-w/2+.05,Math.min(w/2-.05,-w/2+i*bay))
    m.box(f,x,.2,.09,.07,3.14,.12,ink)
  }
  for(const y of [.2,2.5,3.3])m.box(f,0,y,.09,w,.07,.12,ink)
  if(plain)return
  const x=-w/2+bay*(Math.floor(n/2)+.5)
  m.wall(f,x,1.32,.075,.52,.68,0xf1efe8)
  m.wall(f,x,1.78,.078,.44,.14,0xb7302c)
}

// The parking attendant's cabin that stands on the pavement before the
// glass. shopFixtures.js reads the same numbers for collision.
export const BOOTH={z:2.2,size:1.5,height:2.5}
function booth(m,f,sign){
  const {z,size,height}=BOOTH,body=0xe9e7e2,pane=0x2b3338
  m.box(f,0,.02,z,size,height-.44,size,body,0xcfcdc8)
  m.box(f,0,height-.42,z,size+.12,.42,size+.12,0xd685b4,0xc9c6c0)
  m.box(f,0,1.15,z+size/2,1.1,.8,.06,pane)
  for(const s of [-1,1])m.box(f,s*size/2,1.15,z,.06,.8,1.1,pane)
  if(!sign)return
  const bw=size-.1
  m.wall(f,0,height-.4,z+size/2+.09,bw,bw/boards.get(sign.key),white,sign.key,FX.board)
}

// Drawn blinds with letters on the glass, where a shop's window carries on
// round the corner from its door.
function blinds(m,f,w,sign){
  if(!sign)return
  const bw=2.5,n=Math.max(1,Math.floor((w-.4)/2.7))
  for(let i=0;i<n;i++)m.wall(f,(w-.4)*((i+.5)/n-.5),.78,.19,bw,bw/boards.get(sign.key),white,sign.key,FX.board)
}

// Brick-red rendered corner unit with drawn curtains behind tall windows.
function terra(m,glass,f,w,detail){
  const clay=0xa4553d,trim=0x3a2a24
  m.wall(f,0,.02,0,w,4.6,clay)
  m.wall(f,0,.02,.03,w,.25,shade(clay,.7))
  m.wall(f,0,3.55,.03,w,.06,shade(clay,.8))
  const n=Math.max(1,Math.round(w/4.2)),bay=w/n
  for(let i=0;i<n;i++){
    const x=bay*(i-(n-1)/2),a=Math.min(2.6,bay-1.2)
    m.wall(f,x,.5,.03,a,2.7,0xe6e0d4)
    if(!detail)continue
    for(let j=0;j<6;j++)m.wall(f,x-a/2+a*(j+.5)/6,.53,.04,.03,2.62,0xcfc8ba)
    glass.wall(f,x,.53,.06,a,2.64,white,'street',FX.glaze)
    for(const s of [-1,0,1])m.box(f,x+s*a/2,.5,.07,.06,2.7,.1,trim)
    for(const y of [.5,3.17])m.box(f,x,y,.07,a+.06,.06,.1,trim)
  }
}

// Way in to the car park through the building: a dark throat between
// striped guards, a lifting barrier and the sign over the opening.
function drive(m,f,w,detail,street,sign){
  const a=Math.min(w-1.1,4.6)
  m.wall(f,0,.02,0,w,4.6,0xb9b2a4)
  m.wall(f,0,.02,.02,a,3,0x121516)
  m.wall(f,0,.02,.025,a,.42,0x1d2021)
  if(sign){
    // The board seen over this particular drive, and the small boards of
    // the shops reached through it on the pier beside.
    const bw=Math.min(a-.3,4.2)
    signBand(m,f,0,3.12,.13,bw,bw/4.4,sign.key)
    const pier=sign.parts?.[0],x=Math.min(w/2-.36,a/2+.5)
    if(pier){
      m.box(f,x,1.18,.04,.66,2.04,.06,0x77736c)
      m.wall(f,x,1.2,.1,.6,1.98,white,pier.key,FX.board)
    }
  }else if(street?.parking)signBand(m,f,0,3.14,.05,Math.min(a,3.6),.6,street.parking.key)
  for(const s of [-1,1]){
    const x=s*(a/2+.17)
    m.box(f,x,.02,.16,.3,1.1,.3,0xf2c230)
    if(detail)for(let j=0;j<3;j++)m.box(f,x,.16+j*.32,.16,.31,.14,.31,ink)
  }
  if(!detail)return
  const arm=a-1.3
  m.box(f,-a/2+.5,.02,.6,.3,1,.3,0xe9e6df)
  m.box(f,-a/2+.65+arm/2,.86,.6,arm,.08,.05,0xe9e6df)
  for(let j=0;j<4;j++)m.box(f,-a/2+.95+j*(arm-.6)/3,.858,.603,.26,.084,.056,0xc6302b)
}

function bed(m,f,w,detail){
  const len=bedLength(w)
  if(len<2)return
  const {z,depth,height}=BED,timber=0x9c866b
  const rng=random(9021+Math.round(f.x*7+f.z*3))
  m.box(f,0,.02,z,len,height,depth,timber,shade(timber,.82))
  m.floor(f,0,.02+height+.004,z,len-.16,depth-.16,0x35291f)
  if(!detail){
    m.box(f,0,height,z,len-.5,.55,depth-.5,0x46663a)
    return
  }
  for(const y of [.2,.37])m.wall(f,0,y,z+depth/2+.004,len,.012,shade(timber,.62))
  const shrubs=Math.max(2,Math.round(len/.8))
  for(let j=0;j<shrubs;j++){
    const x=(len-.8)*((j+.5)/shrubs-.5),r=.62+rng()*.4
    m.oval(f,x,height+r*.4,z+(rng()-.5)*depth*.4,r*1.5,r,r*1.3,rng()<.35?0x587a3c:0x3f5f33,7,4)
  }
  const trees=Math.floor(len/5.5)
  for(let j=0;j<trees;j++){
    const x=len*((j+.5)/trees-.5)+(rng()-.5),top=3.1+rng()*.9
    m.beam(f.point(x,height,z),f.point(x+.08,top,z),.06,0x5b4838)
    for(let k=0;k<4;k++){
      const r=1.3+rng()*.7
      m.oval(f,x+(rng()-.5)*1.1,top+.1+rng()*.9,z+(rng()-.5)*1.1,r*1.25,r,r*1.25,k%2?0x4f7a3c:0x426b35,7,4)
    }
  }
}
