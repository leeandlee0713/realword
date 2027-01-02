import {FX,shade,named} from './mesh.js'
import {plazaTone} from './survey.js'
import {TAU,random} from './space.js'
import {FACE,DRIVE,PILOTI,plazaYard} from './plazaDrive.js'

// 세인트폴프라자, 금곡로197번길 78: eight floors of grey granite on the corner
// west of the park, rebuilt wall by wall from the road view of September
// 2026. Lengths are metres measured on those views and hold to about a third
// of a metre; what could only be guessed is said where it is drawn.
const tone=Object.fromEntries(Object.entries(plazaTone).map(([k,v])=>[k,parseInt(v,16)]))
const white=0xffffff,ink=0x1c1e20
const beige=0xd9cfb9,sage=0x7b8477,frieze=0x414c46,timber=0x3b2a21,steel=0x2c3033
// The blue-grey tile of the plinth under 갈비꽃, the paint of the east wall,
// the sheet cladding over the stair hall and the unlet unit, and the brown
// slats of the blinds.
const slate=0x74858a,render=0xb8b8b3,sheet=0xb7bbbc,blind=0x93603f
// Levels: where the stone of the upper floors starts, the floors from the
// first to the seventh above the ground, the roof slab, the parapet and the
// top of the plant room.
export const PLAZA={base:4.56,floors:[4.76,9.19,13.62,18.05,22.47,26.9,31.33],slab:35.76,parapet:36.9,top:39.5}
// The stone stands FACE out from the outline of the building, in one plane
// from the piers between the shops to the parapet. Then the sill of a
// window over its floor, the height of the glass and how far it stands back.
const SILL=1.32,GLASS=2.71,REVEAL=.09
// The frame round the glass of each shop, and the stripe across the glass.
export const plazaShops={김바비네:{trim:0x1d2022,stripe:0xf4d21f},KUDOS:{trim:0x6b3529},카페진:{trim:0x1c1e20},
  세인트폴프라자:{trim:0x2a2d30},갈비꽃:{trim:0x3b2a21},카페더온:{trim:0x2b2d2f}}

// Past the reach of the detailed mesh two faces a few centimetres apart
// flicker into each other, so a print then stands further from what carries
// it. Every way into this file sets it.
let lift=0
const tri=(m,a,b,c,n,col)=>m.quad(a,b,c,c,n,col)
// A drawing from the fine page of boards: by its key, and by the name it was
// drawn under.
function show(m,f,key,x,y,z,w,h,fx=FX.board,tint=white){
  if(key)m.wall(f,x,y,z+lift,w,h,tint,key,fx)
}
const hang=(m,f,name,x,y,z,w,h,fx,tint)=>show(m,f,named.get(name),x,y,z,w,h,fx,tint)
// A lit box sign whose face stands z out from the wall. Its body stays 3 cm
// behind the print (see signBand).
function lightbox(m,f,name,x,y,z,w,h,body=0x2b2f33){
  const d=z-.03
  m.box(f,x,y-.03,d/2,w+.06,h+.06,d,body,shade(body,1.3))
  hang(m,f,name,x,y,z,w,h)
}
const stone=(m,f,x,y,z,w,h,c=tone.granite,a=.9,b=.6)=>m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.max(1,Math.round(w/a)),Math.max(1,Math.round(h/b)))
const panes=(m,f,x,y,z,w,h,n,c=0x5a7687,rows=1)=>m.wall(f,x,y,z,w,h,c,'street',FX.ribbon,n,rows)
// The four sides of an opening from l to r and y to k that is set back from
// z to 'back'.
function reveals(m,f,l,r,y,k,z,back,col,sill=shade(col,1.35)){
  m.quad(f.point(l,y,back),f.point(r,y,back),f.point(r,y,z),f.point(l,y,z),[0,1,0],sill)
  m.quad(f.point(l,k,z),f.point(r,k,z),f.point(r,k,back),f.point(l,k,back),[0,-1,0],col)
  for(const [s,e] of [[1,l],[-1,r]])m.quad(f.point(e,y,back),f.point(e,y,z),f.point(e,k,z),f.point(e,k,back),f.normal(s,0,0),col)
}
// A round face in the plane of its frame's wall, and a plate with two.
function disc(m,f,x,y,z,r,col,sides=16){
  const at=k=>{const a=k*TAU/sides;return f.point(x+r*Math.cos(a),y+r*Math.sin(a),z)}
  for(let k=0;k<sides;k+=2)m.quad(f.point(x,y,z),at(k),at(k+1),at(k+2),f.normal(0,0,z<0?-1:1),col)
}
function drum(m,f,x,y,r,half,col,sides=16){
  const at=(k,z)=>{const a=k*TAU/sides;return f.point(x+r*Math.cos(a),y+r*Math.sin(a),z)}
  disc(m,f,x,y,half,r,col,sides);disc(m,f,x,y,-half,r,col,sides)
  for(let k=0;k<sides;k++){
    const a=(k+.5)*TAU/sides
    m.quad(at(k,-half),at(k+1,-half),at(k+1,half),at(k,half),f.normal(Math.cos(a),Math.sin(a),0),col)
  }
}
// A round sign held out from the wall on an arm, with a face each way.
// Without a name its faces are plain white.
function roundel(m,f,x,y,r,name){
  const out=FACE+r+.26,g=f.move(x,out,Math.PI/2)
  m.box(f,x,y-.02,out/2,.04,.04,out,steel)
  drum(m,g,0,y,r,.035,0x17181a)
  for(const turn of [0,Math.PI]){
    const side=g.move(0,0,turn)
    if(name)hang(m,side,name,0,y-r*.96,.05,r*1.92,r*1.92,FX.cutout)
    else disc(m,side,0,y,.05+lift,r*.86,0xf2f1ec)
  }
}
// A canvas awning: the slope, the fall at its front and the two cheeks.
function awning(m,f,x,w,top,edge,out,drop,c,z=.3){
  const a=x-w/2,b=x+w/2
  m.quad(f.point(a,edge,out),f.point(b,edge,out),f.point(b,top,z),f.point(a,top,z),null,c)
  m.wall(f,x,edge-drop,out,w,drop,shade(c,.93))
  for(const s of [a,b])tri(m,f.point(s,edge,out),f.point(s,top,z),f.point(s,edge,z),f.normal(s===a?-1:1,0,0),shade(c,.8))
  for(const s of [a+.03,b-.03])m.beam(f.point(s,edge-.02,z),f.point(s,edge-.02,out),.014,steel)
}
// The outdoor unit of an air conditioner, and the tall louvred kind.
function condenser(m,f,x,y,z,w=.82,h=.6,d=.3){
  m.box(f,x,y,z,w,h,d,0xe5e5e0,0xd0d0ca)
  m.wall(f,x-w*.13,y+.05,z+d/2+.015,w*.6,h-.1,white,'extractor',FX.vent)
}
function tower(m,f,x,z,h=1.32){
  m.box(f,x,.06,z,.6,h,.36,0xe7e7e2,0xd2d2cc)
  for(let j=0;j<9;j++)m.wall(f,x,.2+j*(h-.3)/9,z+.195,.5,.03,0xb9bab5)
}
// A low fence of three boards between square posts, along its frame.
function fence(m,g,a,b,z,c){
  const len=b-a
  if(len<.2)return
  for(const y of [.3,.56,.82])m.box(g,(a+b)/2,y,z,len,.15,.03,c)
  const n=Math.max(1,Math.round(len/1.1))
  for(let i=0;i<=n;i++)m.box(g,a+len*i/n,.12,z,.08,.94,.06,shade(c,.82),shade(c,1.1))
}
function table(m,f,x,z,c=0x2b2927){
  m.box(f,x,.82,z,.7,.04,.7,c,shade(c,1.5))
  m.box(f,x,.16,z,.07,.66,.07,c)
  m.box(f,x,.13,z,.44,.03,.44,c)
}
// A banner on a light stand, turned a little from the wall.
function standing(m,f,x,z,turn,name,w=.6,h=1.8,back=0x2a2c2f){
  const g=f.move(x,z,turn)
  m.box(g,0,.06,-.035,w+.04,h+.04,.03,back)
  if(name)hang(m,g,name,0,.08,0,w,h,FX.matte)
  for(const s of [-1,1])m.beam(g.point(s*w*.42,.02,-.42),g.point(s*w*.2,h*.55,-.04),.012,0x8d9194)
}
// A block of stone standing out from the outline as far as the face of the
// building: the front is jointed, the other sides are plain.
function block(m,f,x,y,w,h,c=tone.granite,d=FACE){
  const l=x-w/2,r=x+w/2,k=y+h
  stone(m,f,x,y,d,w,h,c)
  m.quad(f.point(l,y,0),f.point(r,y,0),f.point(r,y,d),f.point(l,y,d),[0,-1,0],shade(c,.78))
  m.quad(f.point(l,k,d),f.point(r,k,d),f.point(r,k,0),f.point(l,k,0),[0,1,0],shade(c,1.04))
  for(const [s,e] of [[-1,l],[1,r]])m.quad(f.point(e,y,0),f.point(e,y,d),f.point(e,k,d),f.point(e,k,0),f.normal(s,0,0),shade(c,.9))
}
// The wall over the glass of a shop, up to where the upper floors begin, and
// a full-height pier of it.
const over=(m,f,x,w,c=tone.granite,y=3.286)=>block(m,f,x,y,w,PLAZA.base-y,c)
const pier=(m,f,x,w,c=tone.granite)=>block(m,f,x,.02,w,PLAZA.base-.02,c)
// Light grey sheets over a glazed front, as far out as the stone beside
// them, with a dry joint between one sheet and the next.
function sheets(m,f,x,w,cols,detail,y=3.286){
  const h=PLAZA.base-y
  m.box(f,x,y,FACE/2-.012,w,h,FACE-.024,detail?shade(sheet,.8):sheet,shade(sheet,1.05))
  if(detail)m.wall(f,x,y,FACE,w,h,sheet,null,FX.panel,cols,1)
}
// The band over the windows of 갈비꽃: a dark frieze with small lamps under a
// cream cornice whose face is a row of blind arches. 'clear' lists the
// stretches [from,to] of the face that a sign covers.
const CORNICE=.36
function cornice(m,f,w,detail,clear=[]){
  const cream=tone.cream
  m.box(f,0,3.18,.15,w,.35,.3,frieze,shade(frieze,1.2))
  m.box(f,0,4.44,.21,w,.12,.42,shade(cream,1.03),shade(cream,1.06))
  if(!detail){
    // From far off the arches read as one shaded course.
    m.box(f,0,3.53,CORNICE/2,w,.29,CORNICE,cream)
    m.box(f,0,3.82,CORNICE/2,w,.43,CORNICE,shade(cream,.9))
    m.box(f,0,4.25,CORNICE/2,w,.19,CORNICE,cream)
    return
  }
  m.box(f,0,3.53,CORNICE/2,w,.91,CORNICE,cream,shade(cream,1.03))
  const z=CORNICE+.015
  m.wall(f,0,4.33,z,w,.03,shade(cream,.8))
  m.wall(f,0,3.75,z,w,.018,shade(cream,.84))
  const n=Math.round(w/.31),pitch=w/n,dim=shade(cream,.8),out=f.normal(0,0,1)
  for(let i=0;i<n;i++){
    const x=-w/2+(i+.5)*pitch
    if(clear.some(([a,b])=>x>a&&x<b))continue
    m.wall(f,x,3.82,z,.19,.33,dim)
    const at=k=>f.point(x+.095*Math.cos(k*Math.PI/4),4.15+.095*Math.sin(k*Math.PI/4),z),mid=f.point(x,4.15,z)
    m.quad(mid,at(0),at(1),at(2),out,dim)
    m.quad(mid,at(2),at(3),at(4),out,dim)
  }
  const lamps=Math.max(1,Math.round(w/.72))
  for(let i=0;i<lamps;i++)m.box(f,-w/2+(i+.5)*w/lamps,3.19,.33,.06,.09,.07,0x151617)
}
// The cream face of 갈비꽃 in its dark timber frame; w and h are the frame's.
function framed(m,f,x,y,z,w,h){
  const t=.09
  m.box(f,x,y,z-.04,w,h,.1,shade(timber,.8))
  hang(m,f,'갈비꽃',x,y+t,z+.04,w-2*t,h-2*t)
  for(const b of [y,y+h-t])m.box(f,x,b,z+.03,w,t,.14,timber,shade(timber,1.3))
  for(const s of [-1,1])m.box(f,x+s*(w-t)/2,y+t,z+.03,t,h-2*t,.14,timber)
}
// A black carriage lamp on a pilaster.
function carriageLamp(m,f,x,y,z){
  m.box(f,x,y+.3,z-.06,.05,.05,.12,0x151617)
  m.box(f,x,y,z,.15,.3,.15,0x1b1c1d,0x101111)
  m.oval(f,x,y+.13,z,.11,.2,.11,0xffe2ad,6,3,FX.light)
}
// How high turf, pavers and warning blocks lie over the ground before a
// front: clear of the pavement and of a lane that runs close by.
const TURF=.078,PAVERS=.076,BLOCKS=.09

// What each shop carries over and before its glass. The frames, the glass
// and the room behind are drawn by the shopfront itself (storefront.js).
const shopfronts={
  // 김바비네: the yellow box and its awning, the round sign on the pier, and a
  // timber deck fenced from the lane with a red cloth on either side of the
  // way in. The gap in the fence is an estimate: it is put before the door.
  김바비네(m,glass,f,w,door,label,detail){
    const c=-.05,gold=0xe6c21c,plank=0x7d5c42
    over(m,f,0,w)
    m.box(f,c,3.24,.29,5.64,1.68,.16,0x2d2a1c,0x4a4424)
    show(m,f,label.key,c,3.27,.4,5.58,1.62)
    awning(m,f,c,5.58,3.25,2.9,1.2,.22,gold)
    roundel(m,f,-w/2+.09,5,.3,'김밥 돌출')
    if(!detail)return
    const a=c-2.8,b=c+2.8,gap=.7,z0=.36,z1=3.62,mid=(z0+z1)/2
    m.floor(f,c,.128,mid,5.6,z1-z0,0xa98a6f,'oak',FX.finish,5,3)
    m.wall(f,c,.02,z1,5.6,.108,shade(plank,.7))
    for(const s of [-1,1])m.wall(f.move(c+s*2.8,mid,-s*Math.PI/2),0,.02,0,z1-z0,.108,shade(plank,.62))
    fence(m,f,a,door-gap,z1,plank);fence(m,f,door+gap,b,z1,plank)
    for(const x of [a,b])fence(m,f.move(x,mid,Math.PI/2),z0+.2-mid,z1-mid,0,plank)
    for(const [name,from,to] of [['김밥분식 현수막',a,door-gap],['김밥분식 연중무휴',door+gap,b]]){
      // The cloth is tied to the outside of the fence; its back is plain.
      const bw=Math.min(2.5,to-from-.12),x=(from+to)/2
      m.wall(f,x,.22,z1+.045,bw,bw*.36,shade(tone.cloth,.8))
      hang(m,f,name,x,.22,z1+.06,bw,bw*.36,FX.matte)
    }
    for(const [x,z] of [[a+.95,1.7],[a+.95,2.85],[b-.95,1.7],[b-.95,2.85]])table(m,f,x,z)
    // The units of the air conditioners against the glass at either end, a
    // white cabinet, a tall plant in a pot and a stool.
    tower(m,f,a+.42,.62);tower(m,f,b-.42,.62)
    m.box(f,a+1.05,.13,.62,.5,.72,.4,0xecebe6,0xd9d8d2)
    m.lathe(f,[[.13,.17,.17,a+1.62,.72],[.5,.2,.2,a+1.62,.72],[.52,.001,.001,a+1.62,.72]],0x3a3f42,10)
    for(let j=0;j<5;j++)m.oval(f,a+1.62+Math.sin(j*2.4)*.16,.85+j*.2,.72+Math.cos(j*2.4)*.13,.5-j*.05,.34,.44-j*.04,j%2?0x4c7a3b:0x3f6a33,7,4)
    m.box(f,b-1.2,.13,.74,.34,.44,.34,0x9a7350,0xb58a62)
    // A blue banner stands by the corner of the deck; its print is too small
    // to read and is left off.
    const flag=f.move(a+.3,z1+.42,-.2)
    m.box(flag,0,.06,0,.58,1.7,.03,0x1f5fb8)
    m.wall(flag,0,1.3,.03,.5,.3,0xe9eef6)
    for(const s of [-1,1])m.beam(flag.point(s*.24,.02,-.4),flag.point(s*.12,.9,-.02),.012,0x8d9194)
  },
  // KUDOS: a cream board, a rust awning with the shop's name on its fall, a
  // timber front, four words on the glass left of the door and a patch of
  // turf either side of a brick path.
  KUDOS(m,glass,f,w,door,label,detail){
    const c=.095,wood=plazaShops.KUDOS.trim
    over(m,f,0,w)
    m.box(f,c,3.47,.29,3.03,1.05,.16,0x3a302a,0x54463c)
    show(m,f,label.key,c,3.5,.4,2.97,.99)
    awning(m,f,c,2.97,3.38,2.99,1.12,.23,tone.rust)
    hang(m,f,'KUDOS 차양',c,2.825,1.135,.94,.1,FX.cutout)
    if(!detail)return
    for(const s of [-1,1]){
      const x=door+s*(w/2+.89)/2,len=w/2-.89-.1
      m.box(f,x,.19,.15,len,.62,.09,wood,shade(wood,1.2))
      m.floor(f,door+s*(.62+(w/2-.62)/2),TURF,2.05,w/2-.62,2.9,0xc4e6b4,'lawn',FX.ground,.6,1.6)
    }
    m.floor(f,door,PAVERS,2.05,1.24,2.9,0xb06a55,'pave',FX.paving,.8,1.8)
    hang(m,f,'KUDOS 창',door-(w/2+.89)/2,1.5,.11,.56,.5,FX.cutout)
    // The board behind the glass right of the door could not be read.
    m.wall(f,door+(w/2+.89)/2,1.02,.066,.5,1.2,0x2b2622)
    m.wall(f,door+(w/2+.89)/2,1.9,.08,.36,.05,0xcfc8ba)
  },
  // 카페진: a pale board, a navy awning with the name written small at the
  // right of its fall, turf before the glass and a white tube sign on it.
  카페진(m,glass,f,w,door,label,detail){
    const c=.03
    over(m,f,0,w)
    m.box(f,c,3.25,.29,4.06,1.19,.16,0x2a2d31,0x3c4046)
    show(m,f,label.key,c,3.28,.4,4,1.13)
    awning(m,f,c,3.2,3.24,2.86,1.1,.36,tone.navy)
    hang(m,f,'카페진 차양',c+.98,2.525,1.115,1,.31,FX.cutout)
    roundel(m,f,-w/2+.02,2.95,.22)
    if(!detail)return
    m.floor(f,0,TURF,2.25,w,3.4,0xc4e6b4,'lawn',FX.ground,.9,1.8)
    // The tube: its print wraps it once and faces the lane.
    const tube=f.move(door+1.45,2.5,Math.PI),key=named.get('카페진 입간판')
    m.lathe(tube,[[.02,.27],[.09,.27],[.09,.225]],0x3a3d40,16)
    if(key)m.lathe(tube,[[.09,.225],[1.59,.225]],white,20,key,FX.matte)
    m.lathe(tube,[[1.59,.225],[1.6,.001]],0xdcdcd7,16)
    // A bare white tree stands as an ornament by the left light.
    const bx=door-1.5,twig=0xf1f0ea
    m.beam(f.point(bx,.1,.42),f.point(bx+.03,1.1,.42),.022,twig,.014)
    for(const [dx,h0,dy,dz] of [[-.3,.6,.55,.05],[.26,.75,.5,-.04],[-.16,1,.5,.1],[.2,1.05,.55,.08],[.02,1.1,.45,0]])
      m.beam(f.point(bx+.02,h0,.42),f.point(bx+dx,h0+dy,.42+dz),.012,twig,.005)
    tower(m,f,door+1.2,.5)
    condenser(m,f,Math.min(w/2-.45,door+1.82),.06,.48,.78,.62)
    m.wall(f,door+1,1.32,.11,.2,.28,0xf3f2ee)
  },
  // The stair hall on the south wall: dark doors under two light grey sheets
  // and no sign. The banner of the beer hall upstairs stands before it.
  세인트폴프라자(m,glass,f,w,door,label,detail){
    sheets(m,f,0,w,2,detail)
    if(!detail)return
    standing(m,f,door+1.02,1.15,-.25,'하비맥주 배너')
    m.lathe(f,[[.02,.24,.24,door-1.05,.75],[.7,.27,.27,door-1.05,.75],[.72,.23,.23,door-1.05,.75],[.73,.001,.001,door-1.05,.75]],0x1d1f21,12)
    // A small round sticker on the glass, too small to read.
    disc(m,f,door-1.15,1.45,.11,.13,0xe9e8e2,12)
    disc(m,f,door-1.15,1.45,.125,.09,0x3a4a5a,12)
  },
  // The door of 갈비꽃 on the cut corner: the framed sign over it, a black
  // plate on the cornice at either hand (which plate hangs on which side was
  // not seen), cream pilasters with lamps and a white poster by the door.
  갈비꽃(m,glass,f,w,door,label,detail){
    cornice(m,f,w,detail,[[-2.86,2.86]])
    framed(m,f,door,3.5,CORNICE+.06,2.5,1.53)
    hang(m,f,'갈비꽃 호매실점',door-2.05,3.88,CORNICE+.03,1.5,.2,FX.matte)
    hang(m,f,'갈비꽃 가맹점',door+2.05,3.88,CORNICE+.03,1.5,.2,FX.matte)
    for(const s of [-1,1]){
      const x=s*(w/2-.18)
      m.box(f,x,.02,.15,.36,3.16,.3,tone.cream,shade(tone.cream,1.03))
      if(detail)carriageLamp(m,f,x,2.1,.4)
    }
    if(!detail)return
    for(const s of [-1,1]){
      const x=door+s*(w/2-.36+.95)/2,len=w/2-.36-.95
      m.box(f,x,.04,.19,len,.72,.12,slate,shade(slate,1.1))
      m.box(f,x,.76,.2,len+.04,.05,.16,tone.cream)
    }
    m.box(f,door+1.5,.93,.19,.7,1.2,.03,0x2a2522)
    m.wall(f,door+1.5,.96,.22,.64,1.14,0xf3f1e9)
  },
  // cafe theonn on the park side: its name on a pale yellow canvas that
  // leans out over the glass, lace behind the lights, and two boards on the
  // pavement whose print was not read.
  카페더온(m,glass,f,w,door,label,detail){
    const a=-w/2,b=w/2,top=4.34,low=3.36,z0=FACE+.03,z1=.64
    over(m,f,0,w,beige)
    m.quad(f.point(a,low,z1),f.point(b,low,z1),f.point(b,top,z0),f.point(a,top,z0),null,white,label.key,FX.matte)
    for(const s of [a,b])tri(m,f.point(s,low,z1),f.point(s,top,z0),f.point(s,low,z0),f.normal(s===a?-1:1,0,0),shade(tone.butter,.85))
    m.quad(f.point(a,low,z0),f.point(b,low,z0),f.point(b,low,z1),f.point(a,low,z1),[0,-1,0],shade(tone.butter,.7))
    if(!detail)return
    for(const s of [-1,1]){
      const x=door+s*(w/2+.89)/2,len=w/2-.89-.16
      m.wall(f,x,1.25,.05,len,2,0xe9e6dc)
      for(let j=1;j<4;j++)m.wall(f,x-len/2+len*j/4,1.25,.065,.02,2,0xd3cfc3)
    }
    const easel=f.move(door-1.3,1.25,.3)
    for(const s of [-1,1])m.quad(easel.point(-.26,.03,s*.22),easel.point(.26,.03,s*.22),easel.point(.26,.85,0),easel.point(-.26,.85,0),null,0xb48a5e)
    const sign=f.move(door+1.25,1.05,-.2)
    for(const s of [-1,1])m.quad(sign.point(-.15,.03,s*.16),sign.point(.15,.03,s*.16),sign.point(.15,.62,0),sign.point(-.15,.62,0),null,0xf1cf2e)
  },
}
export function plazaFront(m,glass,f,w,door,label,detail){
  lift=detail?0:.12
  shopfronts[label.name]?.(m,glass,f,w,door,label,detail)
}

// Dark curtain walling over an empty floor.
function curtain(m,glass,f,x,w,detail,n=Math.max(1,Math.round(w/1.63))){
  if(!detail){m.wall(f,x,.02,.02,w,3.3,0x3a474e);return}
  m.wall(f,x,.02,.02,w,3.3,0x2b3135)
  m.wall(f,x,.02,.05,w,.2,0x3a3d3f)
  m.wall(f,x,.22,.035,w-.1,3.06,0x30393d)
  glass.wall(f,x,.22,.07,w-.1,3.06,white,'street',FX.glaze)
  for(let i=0;i<=n;i++)m.box(f,Math.max(x-w/2+.04,Math.min(x+w/2-.04,x-w/2+i*w/n)),.2,.1,.07,3.1,.12,ink)
  for(const y of [.2,2.5,3.27])m.box(f,x,y,.1,w,.07,.12,ink)
}
// A pair of dark glass doors with a light over them, dw wide.
function doors(m,glass,f,x,dw,detail,posts){
  if(!detail){m.wall(f,x,.02,.02,dw,3.3,0x333d42);return}
  m.wall(f,x,.02,.02,dw,3.3,0x22272a)
  m.wall(f,x,.1,.035,dw-.1,3.16,0x2c3438)
  glass.wall(f,x,.1,.07,dw-.1,3.16,white,'street',FX.glaze)
  for(const a of posts)m.box(f,x+a,.06,.1,.07,3.22,.12,ink)
  for(const y of [.06,2.42,3.24])m.box(f,x,y,.1,dw,.07,.12,ink)
  for(const s of [-1,1])m.beam(f.point(x+s*.13,.9,.2),f.point(x+s*.13,1.5,.2),.016,0xc4c7c6)
}
// The windows of 갈비꽃: dark timber oriels between cream pilasters on a
// rusticated plinth, under the frieze and cornice. On the south wall the
// second framed sign stands over the middle window; 수제갈비전문점 is set on
// the cornice at the end next to the cut corner.
function oriel(m,glass,f,w,detail,west){
  const n=Math.max(1,Math.round(w/2.2)),pitch=w/n,cream=tone.cream
  const rng=random(4177+Math.round(w*100))
  m.wall(f,0,.02,0,w,3.2,0x27221f)
  // The plinth is faced with small blue-grey tiles in running bond, and
  // steps out under every pilaster.
  m.box(f,0,.02,.1,w,.76,.2,detail?shade(slate,.8):slate,shade(slate,1.12))
  if(detail)m.wall(f,0,.02,.215,w,.76,slate,null,FX.brick,w*4.6,8)
  for(let i=0;i<=n;i++){
    const end=i===0||i===n,x=-w/2+i*pitch+(i===0?.1:i===n?-.1:0),pw=end?.2:.36
    m.box(f,x,.02,.17,pw+.08,.76,.34,slate,shade(slate,1.12))
    m.box(f,x,.78,.15,pw,2.4,.3,cream,shade(cream,1.03))
    if(!detail||end)continue
    // Two flutes run up the face of the pilaster; a lamp hangs on it.
    for(const s of [-1,1])m.wall(f,x+s*.075,.98,.315,.028,2,shade(cream,.84))
    carriageLamp(m,f,x,2.12,.4)
  }
  for(let i=0;i<n;i++){
    // Each window is a timber box standing out of the wall, panelled under
    // and over the glass; its brown blind hangs most of the way down.
    const x=-w/2+(i+.5)*pitch,ww=pitch-.76,sill=1.18,head=2.76,drawn=.78+rng()*.3,z=.45+lift
    m.box(f,x,.8,.21,ww+.18,2.31,.42,timber,shade(timber,1.2))
    m.wall(f,x,sill,z,ww,head-sill-drawn,0x20272a)
    m.wall(f,x,head-drawn,z,ww,drawn,blind)
    m.box(f,x,.74,.25,ww+.34,.06,.52,cream,shade(cream,1.04))
    m.box(f,x,3.1,.23,ww+.34,.08,.48,cream)
    if(!detail)continue
    for(let j=1;j<Math.round(drawn/.07);j++)m.wall(f,x,head-j*.07,.465,ww,.012,shade(blind,.72))
    glass.wall(f,x,sill,.485,ww,head-sill,white,'street',FX.glaze)
    m.box(f,x,sill,.48,.06,head-sill,.05,timber)
    for(const [y,h] of [[.88,.22],[2.82,.2]])for(const s of [-1,1])m.wall(f,x+s*ww/4,y,.436,ww/2-.12,h,shade(timber,1.32))
  }
  cornice(m,f,w,detail,west?[]:[[-1.12,1.12]])
  hang(m,f,'수제갈비전문점',west?w/2-.95:-w/2+.95,3.59,CORNICE+.03,1,.133,FX.cutout,0x3a3330)
  if(!west)framed(m,f,0,3.6,CORNICE+.06,2.12,1.3)
}
// The unlet unit on the south wall, right of a granite pier: letting
// notices taped inside the glass, light grey sheets over it.
function letting(m,glass,f,w,detail){
  const pw=.41,x=pw/2,gw=w-pw,l=x-gw/2
  pier(m,f,-w/2+pw/2,pw)
  curtain(m,glass,f,x,gw,detail,4)
  sheets(m,f,x,gw,4,detail)
  if(!detail)return
  hang(m,f,'상가문의 빨강',l+.95,1.5,.052,1.5,.44,FX.matte)
  hang(m,f,'임대문의 빨강',l+3.3,1.1,.052,2.1,.44,FX.matte)
  hang(m,f,'상가문의 파랑',l+5.55,1.52,.052,1.5,.44,FX.matte)
  // Two more sheets, yellow and red; their print was not read.
  m.wall(f,l+2.5,1.8,.052,.3,.42,0xf0d23c)
  m.wall(f,l+2.95,1.78,.052,.3,.42,0xd63a30)
}
// The way in for cars at the east end of the south wall: an opening between
// a narrow pier and the pier that turns the corner of the building. It
// leads under the building to the covered drive along its east side (see
// piloti), so the vacant lot shows through it. No board was seen over it.
function ramp(m,f,w){
  const a=DRIVE.wide,l=w/2-DRIVE.deep,end=w/2+FACE
  pier(m,f,(l-w/2)/2,l+w/2)
  pier(m,f,(l+a+end)/2,end-l-a)
  over(m,f,l+a/2,a,tone.granite,DRIVE.head)
}
// The covered drive: the ground floor along the east side stands open from
// the pier at the south-east corner to a wall some 20 m north of it, on one
// granite column. Cars come in from the south, pass a cream wall with a
// board by the way in and a steel door further on, and go down at the far
// end, which is dark; a low wall guards the open side from the column on.
// Its sizes are in plazaDrive.js, which also keeps a walker out of what
// stands in it.
// A green mesh fence: posts and rails with wires between them, along g.
function wireFence(m,g,len,h=1.2,green=0x2f8f57){
  const n=Math.max(1,Math.round(len/1.55))
  for(let i=0;i<=n;i++)m.beam(g.point(-len/2+len*i/n,.02,0),g.point(-len/2+len*i/n,h+.06,0),.026,green)
  for(const y of [.14,h])m.box(g,0,y,0,len,.03,.03,green)
  for(let j=1;j<7;j++)m.box(g,0,.14+j*(h-.14)/7,0,len,.008,.008,shade(green,.9))
}
// What of it shows from more than one side is drawn once for the whole
// building and is never hidden with a wall: f and w are the frame and
// length of the east wall. The cream wall stands in line with the left jamb
// of the way in.
function piloti(m,f,w,detail){
  const {south,column,door,end,head}=PILOTI,a0=-w/2,cream=0xd9d2bf,g=tone.granite
  const {deep}=DRIVE,inner=-(deep-DRIVE.wide)
  const span=(from,to)=>[a0+(from+to)/2,to-from]
  // A striped guard stands before each jamb of the way in.
  for(const d of [deep+.02,deep-DRIVE.wide-.02]){
    m.box(f,a0-.38,.02,-d,.3,1.1,.3,0xf2c230)
    if(detail)for(let j=0;j<3;j++)m.box(f,a0-.38,.16+j*.32,-d,.33,.14,.33,ink)
  }
  // The floor, darker toward the way down, and the ceiling.
  for(const [from,to,c] of [[-FACE,14,0x8a8c8b],[14,end,0x5e6060]]){
    const [x,len]=span(from,to)
    m.floor(f,x,.03,(FACE-deep)/2,len,deep+FACE,c)
  }
  m.quad(f.point(a0-FACE,head,FACE),f.point(a0+end,head,FACE),f.point(a0+end,head,-deep),f.point(a0-FACE,head,-deep),[0,-1,0],0x5b5e60)
  // The cream wall along the inner side, the dark north end, and the back
  // of the stone over the way in.
  m.wall(f,a0+end/2,.03,-deep,end,head-.03,cream)
  m.quad(f.point(a0+end,.03,FACE),f.point(a0+end,.03,-deep),f.point(a0+end,head,-deep),f.point(a0+end,head,FACE),f.normal(-1,0,0),0x17191a)
  m.quad(f.point(a0,DRIVE.head,-deep),f.point(a0,DRIVE.head,inner),f.point(a0,head,inner),f.point(a0,head,-deep),f.normal(1,0,0),shade(g,.78))
  // The corner pier: its sides toward the drive, and close by its two
  // street sides again just behind their stone (see ramp and eastBase),
  // which is hidden with its wall when that wall is seen from behind.
  const side=shade(g,.9),back=.015
  m.quad(f.point(a0+south,.02,FACE),f.point(a0+south,.02,inner),f.point(a0+south,head,inner),f.point(a0+south,head,FACE),f.normal(1,0,0),side)
  m.quad(f.point(a0+south,.02,inner),f.point(a0-FACE,.02,inner),f.point(a0-FACE,head,inner),f.point(a0+south,head,inner),f.normal(0,0,-1),shade(side,.94))
  if(detail){
    const l=a0-FACE+back,z=FACE-back
    m.quad(f.point(l,.02,z),f.point(a0+south,.02,z),f.point(a0+south,PLAZA.base,z),f.point(l,PLAZA.base,z),f.normal(0,0,1),g)
    m.quad(f.point(l,.02,inner),f.point(l,.02,z),f.point(l,PLAZA.base,z),f.point(l,PLAZA.base,inner),f.normal(-1,0,0),g)
  }
  // The column, clad in the same granite, and the low wall north of it.
  const cx=a0+(column[0]+column[1])/2,cw=column[1]-column[0]
  m.box(f,cx,.02,FACE-cw/2-(detail?back:0),cw,head-.02,cw,shade(g,.93))
  if(detail)stone(m,f,cx,.02,FACE,cw,head-.02)
  m.box(f,a0+(column[1]+end)/2,.02,FACE-.1,end-column[1],1,.2,cream,shade(cream,1.06))
  // The steel door, and the black board by the way in. Its words could not
  // be read: pale lines stand for them.
  const z=-deep+(detail?.012:.12)
  m.wall(f,a0+(door[0]+door[1])/2,.03,z,door[1]-door[0],2.1,0x3d4246)
  m.wall(f,a0+1.9,1.3,z,.78,.5,0x1f2123)
  if(!detail)return
  for(const [y,len] of [[1.66,.62],[1.54,.5],[1.42,.56]])m.wall(f,a0+1.9-(.62-len)/2,y,z+.012,len,.05,0xd5d6d2)
  // Two cabinets of the electricity supply stand before the first bay
  // inside a green mesh fence.
  const {from,to,out}=plazaYard,mid=FACE+1.3
  for(const [at,wide,h,d] of [[2.1,1.7,1.5,.8],[5,1,1.1,.6]]){
    m.box(f,a0+at,.02,mid,wide+.2,.08,d+.2,0x9c9d98)
    m.box(f,a0+at,.1,mid,wide,h,d,0xd7d8d2,0xc3c4be)
    m.wall(f,a0+at,.28,mid+d/2+.012,.02,h-.36,0x9fa19c)
    m.wall(f,a0+at+wide*.22,h*.78,mid+d/2+.012,.16,.12,0xf1d23a)
  }
  wireFence(m,f.move(a0+(from+to)/2,out),to-from)
  for(const at of [from,to])wireFence(m,f.move(a0+at,(out+FACE)/2,Math.PI/2),out-FACE)
}
// The side door on the cut north-west corner: dark glass doors under a pale
// band, a letting cloth down each pier, and what stands on the pavement
// before it.
function corner(m,glass,f,w,detail){
  const dw=2.1,pw=(w-dw)/2
  for(const s of [-1,1]){
    pier(m,f,s*(w-pw)/2,pw)
    hang(m,f,'세인트폴 분양',s*(w-pw)/2,.24,FACE+.03,1.3,3.3,FX.matte)
  }
  doors(m,glass,f,0,dw,detail,[-dw/2+.04,0,dw/2-.04])
  over(m,f,0,dw,0xd9d4c8,3.3)
  if(!detail)return
  // Warning blocks and brick pavers before the door, a planter, a bollard,
  // a leaning board and the crossing sign on its pole at the kerb.
  m.floor(f,0,PAVERS,2.3,w+1.2,3.9,0xb06a55,'pave',FX.paving,4,2.4)
  m.floor(f,0,BLOCKS,.72,2,.32,0xffd95f,'tactile',FX.tactile,6,1)
  m.box(f,-1.95,.05,1.25,1.6,.5,.45,0x4a4d50,0x3a2f25)
  for(let j=0;j<4;j++)m.oval(f,-2.5+j*.37,.72,1.25,.46,.4,.4,j%2?0x4c7a3b:0x3f6a33,7,4)
  m.lathe(f,[[.05,.09,.09,1.1,2.7],[.86,.09,.09,1.1,2.7],[.92,.06,.06,1.1,2.7],[.93,.001,.001,1.1,2.7]],0x1c1e1f,10)
  const lean=f.move(1.95,1.05,.35)
  for(const s of [-1,1])m.quad(lean.point(-.27,.05,s*.2),lean.point(.27,.05,s*.2),lean.point(.27,.9,0),lean.point(-.27,.9,0),null,0x2a2c2e)
  // Which way the sign faces was not seen: it is turned to the lane.
  const post=f.move(2.25,3.6,Math.PI/4)
  m.beam(post.point(0,.03,0),post.point(0,2.95,0),.035,0xa9adb0)
  for(const turn of [0,Math.PI]){
    const s=post.move(0,0,turn),out=s.normal(0,0,1),plate=turn?0x9da1a4:0x1e5bb6
    const p=(a,y)=>s.point(a,y,.045)
    m.quad(p(-.33,2.32),p(.33,2.32),p(.33,2.74),p(-.33,2.74),out,plate)
    tri(m,p(-.33,2.74),p(.33,2.74),p(0,3.05),out,plate)
    if(turn)continue
    // The white field and the walker on it, as on every such sign.
    const q=(a,y)=>s.point(a,y,.06)
    m.quad(q(-.25,2.38),q(.25,2.38),q(.25,2.7),q(-.25,2.7),out,0xf4f5f3)
    tri(m,q(-.25,2.7),q(.25,2.7),q(0,2.94),out,0xf4f5f3)
    const r=(a,y)=>s.point(a,y,.075)
    m.quad(r(-.05,2.52),r(.04,2.52),r(.06,2.72),r(-.03,2.72),out,0x17191b)
    m.quad(r(-.11,2.4),r(-.05,2.4),r(.01,2.54),r(-.05,2.54),out,0x17191b)
    m.quad(r(.05,2.4),r(.11,2.4),r(.04,2.54),r(-.02,2.54),out,0x17191b)
    disc(m,s,.03,2.79,.075,.045,0x17191b,8)
  }
}
// The back way in on the park side: a stone pier with the two red fire
// inlets, dark doors, and the beer hall's banner beside them.
function rear(m,glass,f,w,detail){
  const pw=1.35,dw=w-pw,x=pw/2
  pier(m,f,-w/2+pw/2,pw,beige)
  doors(m,glass,f,x,dw,detail,[-dw/2+.04,-.95,0,.95,dw/2-.04])
  over(m,f,x,dw,beige)
  if(!detail)return
  for(const s of [-1,1]){
    const a=-w/2+pw/2+s*.24
    m.beam(f.point(a,.78,.2),f.point(a,.78,.36),.055,0xc8302a,.055,10)
    m.lathe(f.move(a,.39),[[.72,.001],[.72,.075],[.84,.075],[.84,.001]],0xb8b13a,8)
  }
  standing(m,f,x+1.55,1.1,.22,'하비맥주 배너')
}
// Empty glazed units on the park side; 'end' is the side its stone pier is
// on. The pier of the one at the north-east corner turns that corner.
function glazed(m,glass,f,w,detail,end){
  const pw=end<0?.5:.4,gw=w-pw,x=-end*pw/2,more=end<0?FACE:0
  pier(m,f,end*(w-pw+more)/2,pw+more,beige)
  curtain(m,glass,f,x,gw,detail)
  over(m,f,x,gw,beige)
}
// A wall from a to b along a face of width w, and from y0 to y1, with the
// openings [from,to,bottom,top] left out of it, so that glass and stone
// never lie one over the other. 'piece' draws one stretch of it.
function pierced(w,a,b,y0,y1,holes,piece){
  const inside=holes.filter(h=>h[0]<b&&h[1]>a&&h[2]<y1&&h[3]>y0)
  const ys=[...new Set([y0,y1,...inside.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=y0&&y<=y1).sort((p,q)=>p-q)
  for(let i=0;i+1<ys.length;i++){
    const lo=ys[i],hi=ys[i+1]
    if(hi-lo<1e-4)continue
    let from=a
    for(const [l,r] of inside.filter(h=>h[2]<lo+1e-6&&h[3]>hi-1e-6).sort((p,q)=>p[0]-q[0])){
      const to=Math.min(l,b)
      if(to>from+1e-4)piece((from+to)/2-w/2,lo,to-from,hi-lo)
      from=Math.max(from,r)
    }
    if(b>from+1e-4)piece((from+b)/2-w/2,lo,b-from,hi-lo)
  }
}
// One band of windows in its opening; a and b are measured from the left
// end of the wall. Close by, the glass stands back from the face.
function light(m,f,w,a,b,y,n,detail,c,h,z,reveal){
  const back=z-(detail?REVEAL:0)
  panes(m,f,(a+b)/2-w/2,y,back,b-a,h,n,c)
  if(detail)reveals(m,f,a-w/2,b-w/2,y,y+h,z,back,reveal)
}
// One wall of the building: the openings are gathered first, then the wall
// is laid round them and the glass set in. Lengths along it are measured
// from its left end; c is its colour, z how far it stands from the face and
// a by b the size of its panels.
function facade(m,f,w,detail,c=tone.granite,z=0,a=.9,b=.6){
  const holes=[],lights=[]
  const self={
    // An opening that something else fills.
    leave(x0,x1,y0,y1){holes.push([x0,x1,y0,y1]);return self},
    light(x0,x1,y,n,glassTone=0x5a7687,h=GLASS){holes.push([x0,x1,y,y+h]);lights.push([x0,x1,y,n,glassTone,h]);return self},
    // The same window on every floor from the one numbered 'from'.
    rows(from,x0,x1,n,glassTone){PLAZA.floors.forEach((y,i)=>{if(i>=from)self.light(x0,x1,y+SILL,n,glassTone)});return self},
    build(x0,x1,y0=PLAZA.base,y1=PLAZA.parapet,piece=(x,y,pw,ph)=>stone(m,f,x,y,z,pw,ph,c,a,b)){pierced(w,x0,x1,y0,y1,holes,piece);return self},
    glaze(reveal=shade(c,.62)){for(const [x0,x1,y,n,g,h] of lights)light(m,f,w,x0,x1,y,n,detail,g,h,z,reveal);return self},
  }
  return self
}
// The foot of the east wall: the granite of the south wall turns the corner
// as a pier, the covered drive stands open under the painted wall as far as
// PILOTI.end (see piloti), and north of it the wall is closed. No door was
// seen in that stretch, whose foot stands behind shrubs. The downpipe of
// the wall above steps north round the opening on its way to the ground.
// Along the east wall from its south end: the pair of windows near the
// corner, the sunk field and the window in it, the downpipe and where it
// reaches the ground, and the windows toward the north end.
const EAST={pair:[4.5,6.5],field:[9.3,16.1],window:10.9,pipe:17.4,foot:21,core:[18.4,22.6,24.5]}
function eastBase(m,f,w,detail){
  const {south,end,head}=PILOTI,x0=-w/2,pipe=0xb9bcbd
  stone(m,f,x0+south/2,.02,0,south,PLAZA.base-.02)
  facade(m,f,w,detail,render,0,1.8,.9).leave(south,end,.02,head).build(south,w,.02,PLAZA.base)
  const at=(s,y)=>f.point(x0+s,y,.09)
  m.beam(at(EAST.pipe,PLAZA.base),at(EAST.pipe,4.25),.06,pipe)
  m.beam(at(EAST.pipe,4.25),at(EAST.foot,3.7),.06,pipe)
  m.beam(at(EAST.foot,3.7),at(EAST.foot,.02),.06,pipe)
}
// Kinds of frontage of this building that have nothing to enter: how high
// and how far from the wall the things drawn for each may stand.
export const plazaGaps={oriel:[5.4,1.3],orielW:[5,1.3],letting:[4.7,1.2],ramp:[4.7,1.2],shut:[4.7,1.2],rear:[4.7,2.1],unlet:[4.7,1.2],corner:[4.7,4.7],east:[4.7,1.2]}
export function plazaGap(m,glass,f,w,gap,detail){
  const kind=gap.kind
  lift=detail?0:.12
  if(kind==='oriel'||kind==='orielW')oriel(m,glass,f,w,detail,kind==='orielW')
  else if(kind==='letting')letting(m,glass,f,w,detail)
  else if(kind==='ramp')ramp(m,f,w)
  else if(kind==='corner')corner(m,glass,f,w,detail)
  else if(kind==='rear')rear(m,glass,f,w,detail)
  else if(kind==='east')eastBase(m,f.move(0,FACE),w,detail)
  else glazed(m,glass,f,w,detail,kind==='shut'?-1:1)
}

// The coping along the parapet; 'ends' is how far the wall runs on past
// either end to meet its neighbour.
const coping=(m,f,w,[l,r])=>m.box(f,(r-l)/2,PLAZA.parapet-.02,-.1,w+l+r+.04,.09,.32,shade(tone.granite,.86),shade(tone.granite,.95))
// A recessed stack of balconies behind steel railings, floor over floor.
function loggia(m,f,w,a,b,detail,unit){
  const x=(a+b)/2-w/2,len=b-a,deep=1.1,y0=PLAZA.base,y1=PLAZA.slab
  m.wall(f,x,y0,-deep,len,y1-y0,0x34383b)
  for(const s of [-1,1]){
    const e=x+s*len/2
    m.quad(f.point(e,y0,-deep),f.point(e,y0,0),f.point(e,y1,0),f.point(e,y1,-deep),f.normal(-s,0,0),shade(tone.granite,.74))
  }
  m.quad(f.point(x-len/2,y1,-deep),f.point(x+len/2,y1,-deep),f.point(x+len/2,y1,0),f.point(x-len/2,y1,0),[0,-1,0],0x5c5f60)
  PLAZA.floors.forEach((y,i)=>{
    const foot=Math.max(y0,y-.32)
    m.box(f,x,foot,-deep/2-.015,len,y-foot,deep-.03,0xb4b0a7,0x8f8c85)
    for(const b of [y+.1,y+1.1])m.wall(f,x,b,-.04,len,.05,steel)
    const bars=Math.max(2,Math.round(len/(detail?.13:.5)))
    for(let j=0;j<=bars;j++)m.wall(f,x+len*(j/bars-.5),y+.1,-.04,detail?.022:.05,1,steel)
    panes(m,f,x,y+.12,-deep+.03+lift,len-.7,2.25,2,0x42525c)
    if(unit&&i===0&&detail){
      // The outdoor unit on the lowest balcony and its silver duct.
      condenser(m,f,x+len*.22,y,-.55)
      m.beam(f.point(x+len*.22+.3,y+.5,-.6),f.point(x+len*.22+.3,y+2.6,-.95),.07,0xc9ccce)
    }
  })
}
// A small black lamp that leans out over a sign.
function gooseneck(m,f,x,y){
  m.beam(f.point(x,y,.02),f.point(x,y+.14,.3),.012,0x151617)
  m.beam(f.point(x,y+.14,.3),f.point(x,y+.02,.5),.012,0x151617)
  m.lathe(f,[[y-.06,.07,.07,x,.5],[y+.03,.025,.025,x,.5]],0x151617,8)
}
// The south wall: window bands over 갈비꽃 with the long band of the beer
// hall across them, the balconies over the stair hall, and to the east the
// filmed windows of the PC room under six floors of ribbon windows.
function south(m,f,w,detail,ends){
  const a=7,b=10.1,e0=10.5,e1=21.4,y=PLAZA.floors[0]+SILL,back=detail?-REVEAL:0
  facade(m,f,w,detail).leave(a,b,PLAZA.base,PLAZA.slab).rows(0,.45,6.6,6).rows(1,e0,e1,8).leave(e0,e1,y,y+GLASS)
    .build(-ends[0],w+ends[1]).glaze()
  loggia(m,f,w,a,b,detail,true)
  // First floor, east: the glass is covered with film; the letters stand on
  // the stone over it. The size of the letters is an estimate.
  const film=named.get('대박 필름'),half=(e1-e0)/2
  for(const s of [0,1])m.wall(f,e0+half*(s+.5)-w/2,y,back,half,GLASS,film?white:0x2b3d52,film,film?FX.matte:0)
  const lx=(e0+e1)/2-w/2
  if(detail){
    reveals(m,f,e0-w/2,e1-w/2,y,y+GLASS,0,back,shade(tone.granite,.62))
    for(let j=1;j<8;j++)m.box(f,e0+(e1-e0)*j/8-w/2,y,back+.025,.05,GLASS,.05,0x23282b)
    hang(m,f,'대박 PC',lx-.035,9.0,.02,5,1,FX.cutout,0x4a4538)
  }
  hang(m,f,'대박 PC',lx,9.03,.05,5,1,FX.cutout)
  lightbox(m,f,'하비맥주 남쪽',3.37-w/2,9.42,.22,6.64,.8,0x5a4a1c)
  if(detail)for(let j=0;j<8;j++)gooseneck(m,f,.6+j*.79-w/2,10.3)
  coping(m,f,w,ends)
}
// The west wall: stone bays at either end and between them a dark ribbed
// front in a darker frame, with the first floor glazed dark and the boards
// of 한남동, 그집 across it.
function west(m,f,w,detail,ends){
  const a=5.1,b=16.2,x=(a+b)/2-w/2,len=b-a,rib=0x3a3d40,rim=0x282a2c,y0=10.45,y1=36.3
  facade(m,f,w,detail).rows(0,.9,4.5,3).rows(0,16.9,20.9,4)
    .build(-ends[0],a).build(b,w+ends[1]).build(a,b,y1).glaze()
  // First floor of the middle bay: dark aluminium and tinted glass.
  facade(m,f,w,detail,0x26292b,.03,3.7,2).light(a+.15,b-.15,5.1,8,0x2f3b43,3.85).build(a,b,PLAZA.base,y0).glaze(0x17191b)
  if(detail)for(const y of [6.4,8.95])m.box(f,x,y,-.03,len-.3,.06,.06,0x1c1e20)
  // Ribbed cladding from over the boards to under the parapet, in a frame.
  const ribs=(px,py,pw,ph)=>m.wall(f,px,py,.05,pw,ph,rib,null,FX.panel,Math.max(1,Math.round(pw/.17)),1)
  facade(m,f,w,detail,rib,.05).rows(1,a+.62,b-.62,8,0x5d7688).build(a+.36,b-.36,y0,y1-.36,ribs).glaze(0x1d1f21)
  for(const s of [-1,1])m.box(f,x+s*(len-.36)/2,y0,.055,.36,y1-y0,.11,rim)
  m.box(f,x,y1-.36,.055,len-.72,.36,.11,rim)
  if(detail)PLAZA.floors.forEach((y,i)=>{if(i)m.box(f,x,y+SILL+.86,-.02,len-1.24,.05,.04,0x22262a)})
  // The boards over the first floor: four plaques, the name, four plaques.
  const board=(name,from,to,y,h,body)=>{
    const c=(from+to)/2-w/2,bw=to-from
    m.box(f,c,y-.03,.115,bw+.04,h+.06,.17,body,shade(body,1.2))
    hang(m,f,name,c,y,.23,bw,h,name==='한남동 목판'?FX.matte:FX.board)
  }
  m.box(f,10.89-w/2,9.17,.1,6.72,1.26,.14,0x6b3d33,0x7d4a3f)
  board('한남동 목판',5.38,7.54,9.17,1.26,0x4f2c25)
  board('한남동 그집',7.56,14.22,9.33,.94,0x8f959a)
  board('한남동 목판',14.33,16.56,9.17,1.26,0x4f2c25)
  // The upright white box under them, and the unit beside it on its bracket.
  lightbox(m,f,'밥도 먹는 술집',16.58-w/2,7.7,.24,.8,1.455,0xd9d9d4)
  if(detail){
    m.box(f,15.72-w/2,7.68,.25,.9,.04,.44,0x8d9194)
    condenser(m,f,15.72-w/2,7.72,.27)
    // Camera domes on the stone over the piers of the ground floor.
    for(const at of [5.85,9.3,13.4])m.oval(f,at-w/2,4.86,.1,.17,.15,.17,0xe9e9e5,8,4)
  }
  lightbox(m,f,'하비맥주 서쪽',19.4-w/2,9.42,.22,3.92,.8,0x5a4a1c)
  coping(m,f,w,ends)
}
// The cut south-west corner: the beer hall's band, and higher the white
// letters of 더온 산후조리원 with their small dark plate, white letters by a
// red mark and a yellow board on the parapet, neither of which could be read.
function southWest(m,f,w,detail,ends){
  facade(m,f,w,detail).rows(0,.5,5.2,4).build(-ends[0],w+ends[1]).glaze()
  lightbox(m,f,'하비맥주',0,9.42,.22,5.5,.79,0x5a4a1c)
  m.box(f,1.95,18.4,.025,.68,.27,.05,0x2b2d2f)
  hang(m,f,'더온 산후조리원',0,18.15,.08,4.6,.7,FX.cutout)
  hang(m,f,'미상 6층 간판',0,27.05,.05,3,.6,FX.cutout)
  lightbox(m,f,'미상 옥상 간판',0,35.95,.2,3.6,.6,0x6a5a1c)
  coping(m,f,w,ends)
}
function northWest(m,f,w,detail,ends){
  facade(m,f,w,detail).rows(0,.5,4.9,4).build(-ends[0],w+ends[1]).glaze()
  coping(m,f,w,ends)
}
// The park side. The balconies are taken to stand over the back door, as
// they do over the stair hall on the south.
function north(m,f,w,detail,ends){
  const a=11.5,b=14.9
  facade(m,f,w,detail).leave(a,b,PLAZA.base,PLAZA.slab).rows(0,.8,5.8,4).rows(0,6.4,10,3).rows(0,15.6,21.4,5)
    .build(-ends[0],w+ends[1]).glaze()
  loggia(m,f,w,a,b,detail,false)
  coping(m,f,w,ends)
}
// The east wall: painted concrete, with the granite of the south wall
// turned a little way round the corner and a white downpipe where it stops.
// Near the south end two tall windows on every floor (on the first a white
// hatch takes the place of one), then on every floor a sunk field with a
// window toward its south end, a downpipe, and three more windows a floor
// toward the north end. Two small round vents sit high on each floor by the
// corner. Placed from two slanting views, one from each end of the wall:
// estimates that hold to about half a metre.
function east(m,f,w,detail,ends){
  const c=render,{south}=PILOTI,[a,b]=EAST.field,x0=-w/2,back=detail?-.1:0
  const wall=facade(m,f,w,detail,c,0,1.8,.9),field=y=>[y+.4,y+3.87]
  const tall=(to,at,y)=>to.light(at-.47,at+.47,y+SILL,1,0x6c8fae,1.9)
  PLAZA.floors.forEach((y,i)=>{
    if(i)tall(wall,EAST.pair[0],y)
    tall(wall,EAST.pair[1],y)
    wall.leave(a,b,...field(y))
    for(const at of EAST.core)tall(wall,at,y)
  })
  wall.build(south,w+ends[1]).glaze()
  stone(m,f,x0+(south-ends[0])/2,PLAZA.base,0,south+ends[0],PLAZA.parapet-PLAZA.base)
  for(const y of PLAZA.floors){
    const [y0,y1]=field(y)
    tall(facade(m,f,w,detail,shade(c,.95),back,1.9,3.4),EAST.window,y).build(a,b,y0,y1).glaze()
    if(detail)reveals(m,f,a+x0,b+x0,y0,y1,0,back,shade(c,.74))
  }
  // The hatch, the two downpipes, and the vents.
  m.wall(f,x0+EAST.pair[0],PLAZA.floors[0]+SILL,.03+lift,1.05,1.9,0xe9e9e6)
  m.beam(f.point(x0+south-.05,PLAZA.base-.25,.09),f.point(x0+south-.05,PLAZA.parapet-.5,.09),.055,0xe4e4e0)
  m.beam(f.point(x0+EAST.pipe,PLAZA.base-.05,.09),f.point(x0+EAST.pipe,PLAZA.parapet-.5,.09),.06,0xb9bcbd)
  if(detail){
    m.box(f,x0+south+.2,PLAZA.base-.38,.1,.26,.22,.18,0xc9cac6)
    for(const y of PLAZA.floors)for(const [at,up] of [[1.4,3.75],[3,3.4]]){
      m.beam(f.point(x0+at,y+up,0),f.point(x0+at,y+up,.1),.1,0xc9cac5,.1,10)
      disc(m,f,x0+at,y+up,.102,.1,0xa9aaa5,10)
    }
  }
  coping(m,f,w,ends)
}
const faces=[south,east,north,northWest,west,southWest]
// How far each wall runs on past its left and right end to meet the next
// one: the face stands out from the outline, so at a square corner that is
// the whole of that distance, and at a cut corner less than half of it.
const square=FACE,cut=FACE*Math.tan(Math.PI/8)
const ends=[[cut,square],[square,square],[square,cut],[cut,cut],[cut,cut],[cut,cut]]
// The floors above the ground on wall k of the outline.
export function plazaUpper(m,f,w,k,detail){
  if(!faces[k])return
  lift=detail?0:.12
  const g=f.move(0,FACE),[l,r]=ends[k]
  faces[k](m,g,w,detail,ends[k])
  // The roof slab runs out under the coping to the back of the parapet.
  m.floor(g,(r-l)/2,PLAZA.slab,-FACE/2,w+l+r,FACE,0x8b8f8a)
}
// The roof: the slab inside the parapet, the plant room on its east side
// and planting on the west, as the aerial view shows them. 'sides' are the
// walls of the building in the order of its outline; with them goes what
// shows through the building from more than one side.
export function plazaRoof(m,p,sides,detail){
  const {f,w}=sides[0]
  lift=detail?0:.12
  if(sides[1])piloti(m,sides[1].f,sides[1].w,detail)
  m.poly(p,PLAZA.slab,0x8b8f8a)
  const h=PLAZA.top-PLAZA.slab
  m.box(f,w/2-5.2,PLAZA.slab,-14.7,9,h,25,0xc4c3bd,0xa9aaa5,false)
  m.box(f,-1.3,PLAZA.slab,-25,2.6,2.1,2.6,0xcfcdc6,0xb5b4ae,false)
  if(detail)m.wall(f,-1.3,PLAZA.slab+.3,-23.685,2,1.5,white,'extractor',FX.vent)
  for(const [x,z,a,b] of [[-6.2,-7,6,5],[-6.8,-16,5,6],[-2.2,-11,2.4,9]]){
    m.box(f,x,PLAZA.slab,z,a,.4,b,0x6f6a60,0x557a3f,false)
    if(detail)for(let j=0;j<4;j++)m.oval(f,x+(j%2-.5)*a*.5,PLAZA.slab+.75,z+(j>1?.25:-.25)*b,1.5,.9,1.5,j%2?0x4c7a3b:0x426b35,7,4)
  }
}
