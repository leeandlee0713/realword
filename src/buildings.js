import {schoolBuilding} from './school.js'
import {drape} from './terrain.js'
import {chilboArena} from './arena.js'
import {towerBlock} from './towers.js'
import {sangchon} from './village.js'
import {recess} from './storefront.js'
import {upperFloors} from './architecture.js'
import {beginBay,cullBays} from './facadeVisibility.js'
import {MeshData,FX,edges,shade} from './mesh.js'
import {shops,publicNames} from './art.js'
import {shopId} from './places.js'
import {directory,heightOf} from './directory.js'
import {addressBlock} from './blocks.js'
import {districtBuilding} from './civic.js'
import {hypermarket} from './hypermarket.js'
import {random,clamp} from './space.js'

const white=0xffffff,cream=0xe1d8c1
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
  if(type==='apt'){towerBlock(m,row,index,plan,detail);return}
  if(type==='school'){schoolBuilding(m,row,plan,street,detail);return}
  if(row[5]==='금곡로 63'){sangchon(m,row,plan,street,detail);return}
  if(type==='mart'&&plan.civic){hypermarket(m,row,plan,street);return}
  if(plan.civic){districtBuilding(m,row,plan,street);return}
  if(type==='shop'&&plan.info){
    addressBlock(m,glass,row,index,plan,detail,street)
    return
  }
  const rng=random(7771+index*178)
  const shopping=type==='shop',school=type==='school',center=type==='center',mart=type==='mart'
  const height=heightOf(row)
  const neutral=[0xeadfcb,0xe2e3df,0xfcecd9,0xccc9bd,0xe8e3dc][Math.floor(rng()*5)]
  const accent=center?0x58788b:0x6d7174
  const fac=shopping?3+index%3:school?6:mart||center?5:7
  const trim=shopping?shade(neutral,.66):accent
  const nt=publicNames.indexOf(name)
  m.poly(p,height,0x849498)
  let longest=0
  edges(p,(f,w)=>longest=Math.max(longest,w))
  edges(p,(f,w,k)=>{
    const bottom=shopping?4.6:3.3
    const mod=shopping?12.5:15
    const s=Math.max(.3,Math.round(w/mod*2)*.5)
    const t=Math.max(.5,(l-1)/(fac===7?3:4))
    if(shopping&&detail&&w>4.7&&l>1){
      const finish=beginBay(m,f,w,4.4,Math.min(height,22.2),1.73)
      const top=upperFloors(m,f,w,index,k,l)
      finish()
      if(top<height-.06)m.wall(f,0,top,0,w,height-top,white,'fac'+fac,FX.window,s,(height-top)/13.92)
    }else if(w>3.4)m.wall(f,0,bottom,0,w,height-bottom,white,'fac'+fac,FX.window,s,t)
    else m.wall(f,0,bottom,0,w,height-bottom,neutral)
    if(!shopping||w<=4.7||!detail)m.wall(f,0,0,0,w,bottom+.02,shade(neutral,.67))
    m.wall(f,0,height-.035,0,w,.53,trim)
    m.wall(f,0,height+.38,.015,w,.185,0xd3d3cc)
    if(shopping&&w>4.7){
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
    if(w>16)m.box(f,0,height,-3.9,Math.min(6.5,w*.29),1.7,4.77,neutral,trim,false)
  })
}
export function buildings(world,map){
  const plans=directory(map)
  // Split by block. Only nearby shopping blocks get full storefront detail.
  const tiles=new Map()
  for(const [i,[p,type,l,name]] of map.buildings.entries()){
    const [x,z]=p[0],shop=type==='shop',apt=type==='apt'
    const id=shop||type==='school'||type==='arena'?'s'+i:apt?'a'+Math.floor(x/73)+','+Math.floor(z/73):[Math.floor(x/104),Math.floor(z/104)].join(',')
    if(!tiles.has(id))tiles.set(id,{x,z,shop,apt,school:type==='school',list:[],radius:0})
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
      const start=m.p.length,windowStart=glass.p.length
      if(type==='arena')chilboArena(m,map.buildings[i],plans.street,detail)
      else facade(m,p,type,l,name,i,detail,glass,map.buildings[i],plans.buildings[i],plans.street)
      drape(m,start,p)
      drape(glass,windowStart,p)
    }
    const mesh=world.mesh(m)
    if(detail&&tile.shop)cullBays(mesh,m.segments,world.queues)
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
      const close=t.school||t.list[0][1]==='arena'?dist<(low?66:107):t.shop?dist<(low?43:67):t.apt&&dist<(low?27:57)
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

