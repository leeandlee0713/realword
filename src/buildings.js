import {recess} from './storefront.js'
import {upperFloors} from './architecture.js'
import {beginBay,cullBays} from './facadeVisibility.js'
import {MeshData,FX,Frame,edges,origin,shade,atlas} from './mesh.js'
import {shops,publicNames} from './art.js'
import {shopId} from './places.js'
import {directory,heightOf} from './directory.js'
import {addressBlock} from './blocks.js'
import {districtBuilding} from './civic.js'
import {hypermarket} from './hypermarket.js'
import {random,clamp} from './space.js'

const white=0xffffff,metal=0x2f383a,cream=0xe1d8c1
const number=(s)=>Number.parseInt(s.slice(1),16)

function entry(m,f,w,kind){
  const color=kind==='school'?0x964330:0x385666
  const len=Math.min(w*.73,6.8)
  m.box(f,0,.08,.23,len,3.22,.55,color)
  m.wall(f,0,.1,.53,len-.24,2.9,0xaccdd4,'fac5',FX.glass,1,.85)
  for(let j=-2;j<=2;j++)m.box(f,j*len*.235,.1,.555,.076,3,.13,0x717575)
  m.box(f,0,3.1,.91,len+.42,.28,1.95,cream)
  m.box(f,0,3.15,1.91,len+.45,.14,.12,color)
  for(const s of [-1,1])m.box(f,s*(len/2-.22),0,1.45,.21,3.1,.23,color)
  if(kind==='center'){
    for(let j=0;j<6;j++)m.box(f,0,j*.071+.061,2.6-j*.32,9,.09,.42,0xb8b7ac)
  }
}
function front(m,f,w,id){
  const [, ,hex,,type]=shops[id],bg=number(hex)
  m.wall(f,0,.09,.052,w-.12,3.25,white,'shop'+type,FX.store)
  m.wall(f,0,3.34,.303,w-.06,1.16,white,'brand'+id,FX.brand)
  m.box(f,0,3.31,.15,w,1.25,.285,bg)
}
function facade(m,p,type,l,name,index,detail,glass,row,plan,street){
  if(type==='mart'&&plan.civic){hypermarket(m,row,plan,street);return}
  if(plan.civic){districtBuilding(m,row,plan,street);return}
  if(type==='shop'&&plan.info){
    addressBlock(m,glass,row,index,plan,detail,street)
    return
  }
  const rng=random(7771+index*178)
  const apt=type==='apt',shopping=type==='shop',school=type==='school',center=type==='center',mart=type==='mart'
  const height=heightOf(row)
  const neutral=[0xeadfcb,0xe2e3df,0xfcecd9,0xccc9bd,0xe8e3dc][Math.floor(rng()*5)]
  const accent=apt?[0xbd7650,0x486c83,0x607971,0x9e7f67][index%4]:center?0x58788b:0x6d7174
  const fac=apt?index%3:shopping?3+index%3:school?6:mart||center?5:7
  const trim=shopping?shade(neutral,.66):accent
  const nt=publicNames.indexOf(name)
  m.poly(p,height,0x849498)
  let longest=0
  edges(p,(f,w)=>longest=Math.max(longest,w))
  edges(p,(f,w,k)=>{
    const bottom=shopping?4.6:apt?2.85:3.3
    const mod=apt?11.8:shopping?12.5:15
    const s=Math.max(.3,Math.round(w/mod*2)*.5)
    const t=Math.max(.5,(l-1)/(fac===7?3:4))
    const end=apt && w>6.4 && w<12.8
    if(shopping&&detail&&w>4.7&&l>1){
      const finish=beginBay(m,f,w,4.4,Math.min(height,22.2),1.73)
      const top=upperFloors(m,f,w,index,k,l)
      finish()
      if(top<height-.06)m.wall(f,0,top,0,w,height-top,white,'fac'+fac,FX.window,s,(height-top)/13.92)
    }else if(!end && w>3.4)m.wall(f,0,bottom,0,w,height-bottom,white,'fac'+fac,FX.window,s,t)
    else m.wall(f,0,bottom,0,w,height-bottom,neutral)
    if(!shopping||w<=4.7||!detail)m.wall(f,0,0,0,w,bottom+.02,shade(neutral,.67))
    m.wall(f,0,height-.035,0,w,.53,trim)
    m.wall(f,0,height+.38,.015,w,.185,0xd3d3cc)
    if(apt){
      m.wall(f,-w/2+Math.min(.56,w/2),1,.018,Math.min(w,1.12),height-.35,accent)
      if(w>7){
        m.wall(f,0,2.59,.023,w,.42,accent)
        m.wall(f,0,height-1.21,.019,w,.69,accent)
        if(end && atlas['no'+name])m.wall(f,0,height*.64,.037,6.3,2.45,white,'no'+name)
        if(!end&&w>15){
          const n=Math.max(2,Math.round(w/7.3))
          for(let i=0;i<n;i++){
            const u=((i+.5)/n-.5)*w
            m.wall(f,u,3.04,.04,.29,height-3.6,0xece7dc)
            if(i%2===1 && w/n>5){
              m.wall(f,u,3.21,.32,w/n-.9,height-4.22,0xf3f5f5,'fac0',FX.window,.5,t)
              for(const sign of [-1,1])m.wall(f.move(sign*(w/n-.9)/2,.16,Math.PI*.5),0,3.04,0,.34,height-3.6,0xc6c6c0)
            }
          }
        }
        if(w>longest-.3)entry(m,f,w,type)
        else m.wall(f,0,.58,.03,w*.71,1.54,0xa1b4bd,'fac5',FX.glass,s,.6)
      }
    }else if(shopping&&w>4.7){
      const n=Math.max(1,Math.round(w/7))
      for(let j=0;j<n;j++){
        const id=shopId(index,k,j)
        const loc=f.move(w*((j+.5)/n-.5),0)
        if(detail){
          const finish=beginBay(m,loc,w/n,0,5.1,4.68)
          recess(m,glass,loc,w/n,id,p,j===0,j===n-1)
          finish()
        }else front(m,loc,w/n,id)
        if(j%2===0||n===1){
          if(detail)m.box(loc,0,4.796,.18,w/n*.795,.889,.149,0x25313c)
          m.wall(loc,0,detail?4.843:5.14,detail?.258:.104,w/n*(detail?.78:.95),detail?.794:1.3,white,'up'+(index+j+k)%16,FX.sign)
        }
        if(l>4&&(j+index)%3===0)m.wall(loc,0,8.312,detail?.252:.109,w/n*.85,1.24,white,'up'+(index+j+5)%16,FX.sign)
      }
    }else{
      if(w>5){
        m.wall(f,0,.67,.058,w*.94,2.51,0xc9e1ee,'fac5',FX.glass,s,.46)
        if(w>=longest-.3||center&&w>=18)entry(m,f,w,type)
        if(nt!==-1 && w>Math.min(14,longest-.5)){
          m.box(f,0,height-3.38,.15,Math.min(w*.92,21.3),2.92,.49,0x294756)
          m.wall(f,0,height-3.26,.416,Math.min(w*.9,21),2.68,white,'pub'+nt,FX.sign)
        }
        if(center||mart){
          for(let j=-w/2+.37;j<=w/2;j+=3.3)m.box(f,j,0,.145,.365,height+.3,.43,cream)
          for(let j=3.2;j<height;j+=3.56)m.box(f,0,j,.28,w,.43,.46,0xb9b6a8)
        }else if(school)m.box(f,0,.03,.04,w,.65,.14,0x99614d)
      }
      if(type==='house' && w<5)m.wall(f,0,0,.05,w,height,white,'brick',0,w/4,height/5)
    }
    if(w>16)m.box(f,0,height,-3.9,Math.min(6.5,w*.29),apt?2.7:1.7,4.77,neutral,trim,false)
  })
}
function arena(m,p){
  const pos=new Frame(-147.3,-256.2,.901,.434)
  m.poly(p,19.8,0xdee0db)
  edges(p,(f,w,i)=>{
    m.wall(f,0,0,0,w,19.8,0xc5d1d4,'fac5',FX.window,Math.max(.5,w/15),1)
    m.box(f,0,6.24,.68,w+.35,1.36,1.56,0xbfc5cc)
    m.box(f,-w*.5,.06,.3,.59,16.4,.69,0xe5e3d9)
    for(let j=0;j<5;j++)m.box(f,0,10.55+j*1.7,.98+j*.29,w+.83,1.3,1.58,j%2?0xe5e7e5:0xdae1e6)
    m.box(f,0,18.7,1.86,w+1.62,1.89,3.95,0xf6f1df)
    if(i%2===0)m.wall(f,0,1.36,.65,Math.min(2.34,w*.86),3.39,white,'ad3',FX.sign)
  })
  m.lathe(pos,[[19.8,42,33],[20.6,39,31],[23,31,25],[25,13,12],[25.26,0,0]],0xdee1da,40)
  m.box(pos,0,.03,34,29,6,4,0x566878)
  m.wall(pos,0,.14,36.02,28.8,5.8,white,'fac5',FX.window,2,.5)
  for(let i=-1;i<=1;i++){
    const f=pos.move(i*4.52,36.17)
    m.box(f,0,.08,0,4.41,3.58,.27,metal)
    for(const side of [-1,1]){
      m.wall(f,side*1.08,.15,.151,2.08,3.18,0xaecee0,'fac5',FX.glass,.25,.51)
      m.box(f,side*.15,.76,.241,.064,1.08,.069,0xf2e3cb)
    }
    m.wall(f,0,2.38,.21,.79,.41,white,'open',FX.sign)
    m.box(f,0,3.57,.41,4.55,.16,1.31,0x284f72)
  }
  m.box(pos,0,5.98,35.6,35,1.21,6,0xf2eddf)
  m.box(pos,0,8.57,34.9,23,3.45,.6,0x2c506d)
  m.wall(pos,0,8.64,35.26,22.5,3.25,white,'pub1',FX.sign)
  for(const s of [-1,1]){
    m.box(pos,s*13,0,38,.88,6,.88,0xbbbec0)
    m.beam(pos.point(s*19,0,48),pos.point(s*19,12,48),.086,0x95a3aa)
    m.wall(pos,s*19+1.34,8,48,2.67,3.87,white,'ad1',FX.sign)
  }
  m.floor(pos,0,.043,48,53,26,white,'pave',FX.ground,10,5)
}
export function buildings(world,map){
  const plans=directory(map)
  // Split by block. Only nearby shopping blocks get full storefront detail.
  const tiles=new Map()
  for(const [i,[p,type,l,name]] of map.buildings.entries()){
    const [x,z]=p[0],shop=type==='shop',id=shop?'s'+i:[Math.floor(x/104),Math.floor(z/104)].join(',')
    if(!tiles.has(id))tiles.set(id,{x,z,shop,list:[],radius:0})
    const tile=tiles.get(id)
    tile.list.push([p,type,l,name,i])
  }
  for(const t of tiles.values()){
    const footprint=t.list.flatMap(row=>row[0])
    const xs=footprint.map(p=>p[0]),zs=footprint.map(p=>p[1])
    t.left=Math.min(...xs);t.right=Math.max(...xs)
    t.front=Math.min(...zs);t.back=Math.max(...zs)
  }
  function make(tile,detail){
    const m=new MeshData(),glass=new MeshData()
    for(const [p,type,l,name,i] of tile.list){
      if(type==='arena')arena(m,p)
      else facade(m,p,type,l,name,i,detail,glass,map.buildings[i],plans.buildings[i],plans.street)
    }
    const mesh=world.mesh(m)
    if(detail)cullBays(mesh,m.segments,world.queues)
    if(glass.indices.length){
      const panes=world.mesh(glass,false,world.materials.glass)
      mesh.add(panes)
    }
    return mesh
  }
  function release(mesh){
    mesh.traverse(q=>q.geometry?.dispose())
    mesh.removeFromParent()
  }
  // Allocate batches on approach only. Distance to the lot rather than the
  // nearest vertex keeps deep blocks and thin strips from popping in early.
  return (x,z,low=false)=>{
    for(const t of tiles.values()){
      const dist=Math.hypot(Math.max(0,t.left-x,x-t.right),Math.max(0,t.front-z,z-t.back))
      const close=t.shop&&dist<(low?43:67)
      if(dist>(low?118:169)&&t.detail){release(t.detail);t.detail=null}
      if(dist>956&&t.base){release(t.base);t.base=null}
      const inRange=dist<(low?431:774)
      if(close&&!t.detail)t.detail=make(t,true)
      if(!close&&inRange&&!t.base)t.base=make(t,false)
      if(t.detail)t.detail.visible=close
      if(t.base)t.base.visible=inRange&&!close
    }
  }
}

