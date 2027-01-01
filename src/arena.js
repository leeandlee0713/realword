import {Frame,FX} from './mesh.js'
import {Track} from './space.js'

const white=0xffffff,ink=0x222632,chrome=0xb9c2c7,red=0xb32435
export const axis=new Frame(-147.3,-256.2,.901,.434)
// Clockwise distances along the forty surveyed sides of the irregular oval.
// The north is a service drive. Visitors can use either of the two plazas.
export function arenaGates(p){
  const tr=new Track([...p,p[0]])
  return [89.1,143.4].map(q=>new Frame(...tr.at(q,.17)))
}
export function chilboArena(m,[p,,,,height],signs,detail){
  const tr=new Track([...p,p[0]])
  const [main,south]=arenaGates(p)
  const at=q=>tr.at((q+tr.length)%tr.length)
  const sill=q=>{
    // The zinc skin unrolls into two inclining ribbons at the rear.
    if(q<16)return 14.74-.406*q
    if(q<34)return 8.244-(q-16)*.276
    if(q<100)return 3.276
    if(q<143)return 3.276+(q-100)*.247
    if(q<188)return 13.897+(q-143)*.144
    if(q<211)return 20.377-(q-188)*.609
    if(q<238)return 6.37
    return 6.37+(q-238)*8.37/(tr.length-238)
  }
  const edge=q=>q<1?14.7:q<34?Math.max(3.33,sill(q)):q<100?3.33:0
  // A shared ring avoids visible cracks at the corners. The outward
  // normals are bisectors of adjacent sides, also used for raised type.
  function sample(q){
    const [x,z]=at(q),[a,b]=at(q-4.13),[c,d]=at(q+4.13)
    const r=Math.hypot(c-a,d-b)
    return {x,z,u:(c-a)/r,v:(d-b)/r,q}
  }
  const profile=[0,16,30,34,38,60,80,100,111,115,143,188,211,238,tr.length]
  for(let q=0;q<tr.length;q+=2.37)profile.push(q)
  const cuts=[...new Set([...profile,...tr.s])].sort((a,b)=>a-b)
  const slot=(fn,q)=>typeof fn==='function'?fn(q):fn
  function wrap(l,r,base,cap,depth,color,tex,fx,uv='plain'){
    const samples=[l,...cuts.filter(x=>x>l+.001&&x<r-.001),r].map(sample)
    for(const {x,z,u,v,q} of samples){
      for(let j=0;j<2;j++){
        const y=slot(j===0?base:cap,q),k=slot(depth,q)+y*.0367
        let s=(q-l)/(r-l),t=1-j
        if(uv==='zinc'){s=(q+y)*.557;t=(q-y)*1.24}
        if(uv==='glass'){s=q*.661;t=(22-y)*.332}
        if(uv==='band'){s=q*.69;t=(y-22)*-.716}
        m.vert([x-v*k,y,z+u*k],[-v,-.03,u],color,s,t,tex,fx)
      }
      if(q!==l){
        const n=m.p.length/3
        m.indices.push(n-4,n-2,n-1,n-4,n-1,n-3)
      }
    }
  }
  const full=(...args)=>wrap(0,tr.length,...args)
  // Warm grey aluminium diagonal tiles and reflective green glazing.
  full(-.14,22.48,0,0x889e9c,'street',FX.ribbon,'glass')
  full(0,.19,.1,0x85888b)
  full(21.84,26.75,.221,0xb7bec2,null,FX.zinc,'zinc')
  full(26.63,26.93,.265,0xaeb9c2)
  full(26.81,27.04,.223,0xe5e9ea)
  full(21.76,21.9,.16,ink)
  wrap(0,109,0,q=>Math.max(.86,edge(q)-6.68),.068,0xafb3b6,null,FX.zinc,'zinc')
  wrap(0,34,q=>Math.max(.75,sill(q)-6.7),sill,.153,0xb9bfc5,null,FX.zinc,'zinc')
  wrap(34,100,0,3.405,.178,0x888f92,null,FX.zinc,'zinc')
  wrap(100,143,q=>(q-100)*.173,sill,.168,0xb4bbc1,null,FX.zinc,'zinc')
  wrap(143,188,sill,21.65,.183,0xc6cccf,null,FX.zinc,'zinc')
  wrap(188,211,sill,21.68,.186,0xc6cbd1,null,FX.zinc,'zinc')
  wrap(211,tr.length,q=>Math.max(0,sill(q)-6.7),sill,.151,0xbac3c9,null,FX.zinc,'zinc')
  wrap(211,tr.length,14.7,21.76,.164,0xb6bfc8,null,FX.zinc,'zinc')
  wrap(0,20,q=>14.7+q*.351,21.82,.164,0xb6bfc8,null,FX.zinc,'zinc')
  wrap(32,129,15.07,21.76,.24,0xabb6bc,null,FX.zinc,'zinc')
  wrap(129,143,q=>15.07-(q-129)*.086,21.84,.18,0xc4cacf,null,FX.zinc,'zinc')
  wrap(30,118,9.5,15.134,.16,ink)
  wrap(30.1,56.9,9.532,15.1,.212,white,signs.teamB.key,FX.local)
  wrap(56.9,83.7,9.532,15.1,.212,white,signs.teamA.key,FX.local)
  wrap(83.7,105.2,9.532,15.1,.212,white,signs.sonicHome.key,FX.local)
  wrap(105.2,117.92,9.532,15.1,.212,white,signs.sonic.key,FX.local)
  const name=(q,y,w,h,k,dep)=>{
    // Cast the shadow of each individual raised letter, with no rectangle.
    for(const [off,col] of [[.006,ink],[.059,0x55585c],[.135,white]]){
      wrap(q-w/2,q+w/2,y+off*.83,y+h+off*.83,dep+off,col,k.key,FX.letter)
    }
  }
  name(80.7,18.068,20.34,2.71,signs.arenaType,.294)
  name(80.7,16.117,10.76,1.739,signs.arenaHall,.293)
  name(143.4,6.871,16.65,2.219,signs.arenaType,.27)
  name(143.4,5.307,8.943,1.32,signs.arenaHall,.27)
  // Flat closing plate under a shallow, ribbed roof. Use the register's
  // recorded height at the apex rather than estimating it from storeys.
  const outline=cuts.map(sample).map(({x,z,u,v})=>[x-1.42*v,z+1.42*u])
  m.poly(outline,26.95,0x9dabad)
  m.lathe(axis,[[26.94,42,32],[27.6,39,29],[height-.48,28,21],[height,6.1,4.1],[height,.01,.01]],0xbfcacc,56)
  if(detail){
    for(let i=0;i<166;i++){
      const q=tr.length*i/166
      const {x,z,u,v}=sample(q),f=new Frame(x,z,u,v)
      const low=(q>38&&q<100)?3.41:0
      const high=q>=30&&q<118?9.48:q>=143&&q<211?sill(q):21.51
      const post=(a,b,w,d)=>m.beam(f.point(0,a,w),f.point(0,b,d),.029,chrome,.029,4)
      post(low,high,.044+low*.0367,.044+high*.0367)
    }
    for(const y of [1.94,3.97,6.24,8.92,11.01,14.16,17.19])full(y,y+.051,.044,0x595f62)
  }
  forecourt(m,main,signs,true,detail)
  forecourt(m,south,signs,false,detail)
}

function forecourt(m,f,signs,main,detail){
  const w=main?7.99:17.55,depth=main?2.56:3.13
  const panel=(x,y,z,w,h,sign)=>m.wall(f,x,y,z,w,h,white,sign.key,FX.local)
  m.box(f,0,.08,.021,w,3.321,.225,ink)
  m.wall(f,0,.102,.145,w-.13,3.02,0x6d8491,'street',FX.ribbon,w/1.65,1.043)
  m.wall(f,0,.06,.17,1.78,2.437,0x191b20)
  m.wall(f,0,2.379,.185,w,.118,chrome)
  m.box(f,0,3.2,depth*.46,w+4.92,.095,depth,0x9ca9ab,0xc6d1d1)
  m.box(f,0,3.154,depth*.967,w+4.93,.18,.126,0xe3e1d7)
  panel(0,2.57,.216,2.482,.49,signs.sportDoor)
  for(const s of [-1,1]){
    const x=s*(w*.25+.428),width=w*.5-.897
    panel(x,1.048,.213,width,1.31,s<0?signs.teamA:signs.teamB)
    m.wall(f,x,.97,.217,width,.078,red)
    m.wall(f,x,2.299,.218,width,.078,red)
    for(let a=.867;a<w*.5+.01;a+=1.36){
      m.box(f,s*a,.095,.174,.087,3.078,.083,0x909392,white)
      m.wall(f,s*a-.014,.114,.227,.02,3.014,white)
    }
  }
  const count=main?9:16
  for(let j=0;j<=count;j++){
    const x=(j/count-.5)*(w+4.77)
    m.box(f,x,3.04,depth*.48,.119,.18,depth,0xd2d6d6)
    if(detail){
      m.beam(f.point(x,2.724,.12),f.point(x,3.082,depth*.74),.053,0xdfe1d7,.046,5)
      m.oval(f,x,3.012,depth*.74,.192,.113,.192,0xfffadd,6,3,FX.light)
    }
  }
  if(!detail)return
  for(let j=0;j<7;j++)m.box(f,0,3.171,(j+1)*depth/8,w+4.63,.058,.052,0xf7f5e9)
  if(!main)return
  const k=f.move(-5.86,.39,-.095)
  m.box(k,0,.065,0,3.515,2.71,1.17,0x27222b)
  m.wall(k,0,2.159,.601,3.457,.582,white,signs.kiosk.key,FX.local)
  for(const x of [-1.085,0,1.085]){
    m.box(k,x,.063,.618,.916,2.083,.22,0x15181c,0x333333)
    m.wall(k,x,1.34,.733,.77,.595,0xcdedef)
    m.wall(k,x,1.748,.735,.73,.153,white,signs.sonicHome.key,FX.local)
    m.wall(k,x,1.404,.735,.52,.128,red)
    m.box(k,x,1.067,.77,.816,.169,.179,0xa1a6a5)
    m.wall(k,x,.816,.732,.58,.082,0x6e7372)
    m.wall(k,x,.21,.74,.67,.46,0x661a24)
  }
  for(const dx of [-1.84,1.84]){
    for(const d of [1.46,3.41]){
      const post=f.move(dx,d)
      m.lathe(post,[[.056,.18],[.116,.165],[.155,.039],[1.014,.042],[1.027,.063],[1.16,.066],[1.17,.003]],chrome,9,null,FX.metal)
    }
    m.box(f,dx,1.05,2.434,.035,.081,1.98,red)
  }
}
