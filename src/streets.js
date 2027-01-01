import {parkHedges} from './playground.js'
import {campusArt,campusTrees} from './campus.js'
import {plazaItems} from './plaza.js'
import {isBranch,scramble,jungchon,yellowZebra} from './signals.js'
import {origin as o,MeshData,FX,Frame,shade} from './mesh.js'
import {directory} from './directory.js'
import {boulevardStreet} from './boulevard.js'
import {lgGround} from './lgRoad.js'
import {Instances} from './instances.js'
import {random,TAU,nearLine} from './space.js'
import {roads} from './art.js'
import {bikesAtStreet} from './bikes.js'
import {directions,railing} from './furniture.js'
import {makeShore} from './shore.js'

const iron=0x37474b,steel=0x929a9b,white=0xffffff
function spray(m,x,y,z,r,h,col,a,tilt=0,kind=2){
  const dx=Math.cos(a)*r*.5,dz=Math.sin(a)*r*.5,dy=h*.5
  const tx=-Math.sin(a)*tilt,tz=Math.cos(a)*tilt
  const n=Math.hypot(.55,tilt+.52)
  const part=[0,1,-1,3,0,2][kind]
  const args=part<0?['foliage',FX.leaf]:[null,FX.branch,.486,.486,(part%2)*.5+.007,Math.floor(part/2)*.5+.007]
  m.quad([x-dx-tx,y-dy,z-dz-tz],[x+dx-tx,y-dy,z+dz-tz],[x+dx+tx,y+dy,z+dz+tz],[x-dx+tx,y+dy,z-dz+tz],[-.55*Math.sin(a)/n,(tilt+.52)/n,.55*Math.cos(a)/n],col,...args)
}
function tree(m,index,near){
  const rng=random(index*1678+4421)
  const blossom=index===2
  const pine=index===5
  const col=[0xe9f4ea,0xc2d5c4,0xffc5cc,0xe6f0ea,0xc8d8c8,0xdfecdb][index]
  const h=blossom?4.7:pine?5.461:5.843+index*.192
  if(near){
    const sway=blossom?-.18:.127-.041*index
    m.lathe(o,[[-.038,.278,.251],[.094,.231,.225],[.42,.191,.197,.013,.019],
      [1.2,.164,.172,sway*.74,.048],[2.16,.17,.161,sway,.034],[2.74,.162,.174,.021,0],
      [h*.61,.132,.13,.019,.036],[h*.79,.081,.104,.04,.041]],0xede4d8,14,'bark',FX.bark)
    for(let j=0;j<6;j++){
      const a=j*1.05+index*.41,x=Math.cos(a),z=Math.sin(a)
      m.beam([.244*x,.045,.244*z],[.124*x,.405,.124*z],.064,0xc5bdaf,.035,4,'bark',FX.bark)
    }
  }else m.beam([0,-.09,0],[.054,h*.79,0],.184,0xe2dac8,.085,5,'bark',FX.bark)
  if(!near){
    const limit=pine?5:3
    for(let i=0;i<limit;i++){
      const y=pine?h-.711+i*.357:h+.108
      spray(m,0,y,0,(pine?7.35-i*.638:6.57),pine?4.46:5.719,shade(col,1.012),i*1.043,i*.129,index)
    }
    return
  }
  for(let i=0;i<9;i++){
    const a=i*2.4+index*.04,x=Math.cos(a),z=Math.sin(a),s=pine?2.427-i*.157:1+rng()*1.21,midY=h*.47+i*.166,top=h*.684+i*.241
    const p=[x*.77,midY+.64,z*.77],q=[x*s,top,z*s]
    m.beam([.038,midY,0],p,.099,0x978885,.068,5,'bark',FX.bark)
    m.beam(p,q,.068,0xaa9c8c,.023,4,'bark',FX.bark)
    for(let k=0;k<3;k++){
      const b=a+(k-1)*1.31
      const end=[q[0]+Math.cos(b)*.52,top+.63+rng()*.68,q[2]+Math.sin(b)*.52]
      m.beam(q,end,.03,0x615246,.009,3)
      spray(m,end[0],end[1],end[2],(pine?2.96:2.347)+rng()*.89,(pine?1.376:2.245)+rng()*.91,shade(col,.745+i*.036+rng()*.178),b,.946*rng()-.235,index)
    }
  }
  for(let i=0;i<7;i++)spray(m,rng()-.5,h+1.2+rng(),rng()-.5,pine?2.648:3.622,pine?1.65:2.961,shade(col,1.19),i*.87,rng()*.74,index)
}
function lamp(m){
  m.beam([0,.01,0],[0,7.23,0],.113,iron,.067,8)
  m.beam([0,0,0],[0,.49,0],.195,iron,.156,8)
  m.beam([0,.36,0],[0,.51,0],.164,steel,.164,8)
  m.beam([0,6.4,0],[0,7.59,-1.28],.093,iron,.051,6)
  m.beam([0,7.2,0],[0,7.65,-2],.087,iron,.067,6)
  m.box(o,0,7.55,-2.24,.456,.166,1.18,iron)
  m.oval(o,0,7.543,-2.24,.41,.17,1.047,0xffe7b1,6,3,FX.light)
  m.beam([0,4.94,0],[0,5.41,.97],.069,iron,.042,6)
  m.box(o,0,5.34,1.19,.363,.169,.83,iron)
  m.oval(o,0,5.318,1.19,.348,.102,.75,0xffeabc,6,3,FX.light)
  m.box(o,0,2.76,.056,.124,.266,.098,0x165b93)
}
function bench(m){
  for(let i=0;i<5;i++)m.box(o,0,.418,(i-2)*.098,1.74,.067,.085,0xa5663b)
  for(let i=0;i<3;i++)m.box(o,0,.58+i*.13,.23,1.74,.108,.061,0xa86941)
  for(let s of [-1,1]){
    m.box(o,s*.63,0,0,.098,.421,.406,iron)
    m.box(o,s*.63,.39,.27,.077,.54,.07,iron)
  }
}
function bush(m,type){
  for(let i=0;i<8;i++){
    const a=i*2.395
    spray(m,.41*Math.cos(a),.51,.29*Math.sin(a),1.45,1.09,[0x79a845,0x649239,0x91b342][i%3],a,.274)
  }
  if(type)for(let j=0;j<14;j++){
    const x=.672*Math.cos(j*2.48),y=.801+.137*Math.sin(j),z=Math.sin(j*2.48)*.353
    m.oval(o,x,y,z,.087,.073,.09,j%3?0xd07670:0xffd790,5,3)
  }
}
function guards(m){
  for(const x of [-1,1])m.box(o,x*1.36,.012,0,.078,.941,.074,iron)
  for(const y of [.23,.78,.94])m.box(o,0,y,0,2.76,.048,.057,steel)
  for(let i=0;i<11;i++)m.box(o,-1.22+i*.244,.26,0,.025,.52,.029,steel)
}
function routeSign(m,x,z,u,v,id,dir=1){
  const f=new Frame(x,z,-v,u)
  const c=dir*1.39
  m.beam(f.point(0,0,0),f.point(0,5.69,0),.084,steel,.07,9)
  m.beam(f.point(0,0,0),f.point(0,.35,0),.157,iron,.111,8)
  for(let y of [4.37,5.27])m.box(f,c,y,0,3.16,.067,.144,steel)
  m.box(f,c,4.14,.086,3.28,1.45,.112,0x334f67)
  m.wall(f,c,4.15,.151,3.25,1.43,white,'road'+id,FX.sign)
  m.wall(f.move(0,0,Math.PI),-c,4.15,.023,3.25,1.43,white,'road'+id,FX.sign)
  m.box(f,0,2.821,.069,.934,.934,.063,steel)
  m.wall(f,0,2.825,.103,.93,.93,white,'road30')
}
function busStop(m,b,index,signs){
  const [x,z,u,v,name]=b,f=new Frame(x,z,-u,-v)
  const central=name.startsWith('금곡동행정복지센터')
  const stopId=u<0?signs.westbound:signs.eastbound
  for(let sign of [-1,1]){
    m.box(f,sign*2.77,0,-.66,.129,2.91,.142,iron)
    m.box(f,sign*2.77,0,.7,.084,2.91,.084,iron)
    m.box(f,sign*2.74,.25,-.834,.084,2.62,.125,iron)
    m.box(f,sign*1.63,0,-.87,.082,2.65,.086,steel)
  }
  m.box(f,0,2.775,0,6.27,.186,2.51,iron)
  m.box(f,0,2.963,0,6.37,.078,2.58,central?0x232e37:0x468c8b)
  m.box(f,0,2.562,1.09,6.21,.32,.16,0x29455b)
  for(const sign of [1,-1]){
    const face=sign===1?f:f.move(0,0,Math.PI)
    if(central){
      m.wall(face,-2.22,2.57,1.193,1.144,.435,white,stopId.key,FX.local)
      m.wall(face,0,2.19,1.19,2.311,.316,white,signs.busList.key,FX.local)
      m.box(face,0,2.501,1.181,6.11,.045,.054,0x98b6ae)
    }else if(name==='금곡동강남아파트'||name==='삼익3차아파트')m.wall(face,0,2.143,1.19,2.843,.398,white,signs.northBus.key,FX.local)
    else m.wall(face,0,2.23,1.19,2.21,.31,white,'busLine',FX.sign)
    if(name==='금곡동강남아파트')m.wall(face,0,2.478,1.191,5.34,.658,white,(v>0?signs.southStop:signs.northStop).key,FX.local)
    else if(name==='삼익3차아파트')m.wall(face,0,2.478,1.191,5.34,.658,white,(v>0?signs.samikSouth:signs.samikNorth).key,FX.local)
    else if(name.startsWith('칠보고교'))m.wall(face,0,2.52,1.191,4.92,.492,white,signs.busSchool.key,FX.local)
    else m.wall(face,0,2.54,1.19,3.19,.51,white,'stop'+index,FX.sign)
    m.wall(face,2.2*sign,.4,-.75*sign,1.02,1.77,white,'ad'+index%6,FX.sign)
  }
  m.box(f,0,.43,-.42,3.21,.113,.51,0xbd8757)
  for(let j=0;j<5;j++)m.box(f,j*.668-1.33,.47,-.42,.053,.235,.46,steel)
  for(const j of [-1,0,1])m.box(f,j*1.4,.047,-.42,.083,.36,.374,iron)
  m.box(f,-2.17,.125,-.82,.95,2.34,.095,0xe9ece6)
  if(central){
    const pole=f.move(3.53,.311)
    m.beam(pole.point(0,0,0),pole.point(0,2.617,0),.093,iron,.078,8)
    m.box(pole,0,1.15,0,.741,1.533,.161,iron)
    for(const a of [0,Math.PI]){
      const face=pole.move(0,0,a)
      m.wall(face,0,2.247,.092,.709,.367,white,stopId.key,FX.local)
      m.wall(face,0,1.264,.094,.686,.971,white,signs.busList.key,FX.local)
    }
  }
  m.wall(f,-2.17,.21,-.747,.85,2.19,white,'ad1')
}
export function streets(world,map){
  const shore=makeShore(world,map)
  const m=new MeshData()
  const bikeShade=new MeshData()
  bikesAtStreet(m,bikeShade)
  world.mesh(bikeShade,false,world.materials.shade)
  for(const a of directions)routeSign(m,...a)
  const signs=directory(map).street
  boulevardStreet(m,signs)
  campusArt(m,signs,map,directory(map))
  const arena=map.buildings.find(row=>row[1]==='arena')
  if(arena)plazaItems(m,arena[0],signs)
  map.bus.forEach((b,i)=>busStop(m,b,i,signs))
  // Korean horizontal traffic lights, signal arms and corner guide signs.
  for(const [x,z,u,v,w] of map.cross){
    if(w<11&&!jungchon(x,z))continue
    const school=yellowZebra(x,z),post=school?0xf7ae15:steel
    const west=x<-550&&x>-1010&&z>-55&&z<190||school
    const toSide=west?.771:.493
    const f=new Frame(x,z,u,v).move(2.21,-w*.5-1.14)
    m.beam(f.point(0,0,0),f.point(0,6.15,0),.132,post,.108,7)
    m.box(f,0,5.96,w*.5*(toSide-.055),.16,.16,w*toSide,post)
    m.beam(f.point(0,5.16,0),f.point(0,6,2.6),.068,post)
    const lamps=isBranch(u,v)?[FX.redSide,FX.amberSide,0,FX.greenSide]:[FX.signal2,FX.amber,0,FX.signal]
    const head=t=>{
      m.box(t,0,5.305,0,1.76,.53,.466,school?0xebaa2e:0x242928)
      for(let i=0;i<4;i++){
        m.oval(t,.645-.43*i,5.566,.249,.316,.317,.063,0x292b2b,west?8:6,west?4:3,lamps[i])
        if(west)m.box(t,.645-.43*i,5.738,.297,.358,.056,.335,0x191e1c)
      }
    }
    const face=f.move(0,w*.369,-Math.PI/2)
    head(face)
    if(west){
      if(w>=11)head(f.move(0,w*.703,-Math.PI/2))
      const g=f.move(0,w*.542,-Math.PI/2)
      if(w>=11){
        m.box(g,0,5.215,.12,1.151,1.151,.097,steel)
        for(let side of [-1,1])m.box(g,0,5.75+side*.319,.065,1.042,.05,.038,iron)
        if(school)m.wall(g,0,5.219,.176,1.143,1.143,white,signs.limit30.key,FX.local)
        else m.wall(g,0,5.219,.176,1.143,1.143,white,'road50')
      }
      m.box(f,0,5.938,w*.58,.093,.107,w*.543,0x262c2b)
      if(scramble(x,z)){
        for(const s of [1,-1]){
          const pole=f.move(0,s===1?0:w+2.28,s===1?0:Math.PI)
          m.beam(pole.point(0,0,0),pole.point(0,3.178,0),.079,school?0xe7991e:iron,.078,7)
          m.box(pole,0,2.05,.122,.493,1.043,.269,school?0xe6920c:0x20272a)
          for(const [ix,bulb] of [FX.pedRed,FX.pedGreen].entries()){
            const y=2.686-ix*.472
            m.oval(pole,0,y+.204,.278,.116,.112,.053,white,6,3,bulb)
            m.wall(pole,0,y+.026,.288,.093,.14,white,null,bulb)
            for(const side of [-1,1]){
              m.box(pole,side*(ix?.068:.036),y-.121,.285,.051,.141,.033,white)
              m.wall(pole,side*(ix?.068:.036),y-.121,.304,.051,.14,white,null,bulb)
              m.wall(pole,side*.075,y+.038,.281,.03,.096,white,null,bulb)
            }
          }
        }
      }
    }
    const road=map.roads.find(([name,w,s,p])=>name&&w>10&&nearLine(x,z,p)<2)
    const id=road?roads.findIndex(a=>a[0]===road[0]):-1
    if(id>=0)m.wall(face,west?-2.48:2.27,5.03,.086,2.5,1.18,white,'road'+id,FX.sign)
  }
  world.tiles(m)
  const level=new MeshData()
  lgGround(level)
  world.tiles(level,false)
  const pools=[],make=(fn,cap,material,shadow)=>{
    const inst=new Instances(world,fn,cap,material,shadow)
    pools.push(inst);return inst
  }
  const nearTrees=[],farTrees=[]
  for(let i=0;i<6;i++){
    nearTrees.push(make(m=>tree(m,i,true),110))
    farTrees.push(make(m=>tree(m,i,false),490))
  }
  const light=make(lamp,197),seats=make(bench,100),hedge=make(m=>bush(m,false),675),flowers=make(m=>bush(m,true),130)
  const fence=make(guards,164),shadow=make(m=>m.floor(o,0,0,0,2.58,2.85,white,'shadow',FX.shade),760,world.materials.shade,false)
  const bed=make(m=>{
    m.floor(o,0,.016,0,1.69,1.52,0x726960,'bark')
    for(let s of [-1,1]){
      m.floor(o,0,.052,s*.531,1.732,.496,0x939ea4,'grate',0,3,1)
      m.floor(o,s*.591,.052,0,.539,.563,0x939ea4,'grate')
      m.box(o,s*.856,.006,0,.064,.058,1.616,iron,0x748087)
      m.box(o,0,.006,s*.764,1.696,.057,.064,iron,0x737e85)
      m.box(o,0,.006,s*.294,.638,.056,.042,iron,0x545960)
      m.box(o,s*.308,.006,0,.041,.056,.606,iron,0x545960)
    }
  },291)
  const glow=make(m=>{for(let i=0;i<2;i++)m.wall(o.move(0,0,i*Math.PI/2),0,-1.79,0,3.58,3.58,white,'glow',FX.glow)},365,world.materials.halo,false)
  const rand=random(93448)
  // Six models stand for every tree, so each one also gets its own crown
  // proportions. A separate sequence leaves the planted species as they were.
  const vary=random(51977)
  const items=[...map.objects,...map.forest.map(([x,z])=>[4,x,z,1,0 ]),...campusTrees].map(([t,x,z,dx,dz,growth],i)=>({
    t,x,z,dx,dz,i,yaw:-Math.atan2(dz,dx),a:rand()*TAU,wide:.82+vary()*.36,deep:.82+vary()*.36,tall:.93+vary()*.16,
    rail:railing(t,x,z,dx,dz,i),
    type:t===2?2:t===4&&x>334&&x<475&&z<-205&&z> -280&&i%5<2?5:t===4&&i%5===0?5:[0,1,3,4,0,3][Math.floor(rand()*6)],
    scale:growth||(t===4?.75+rand()*.84:.86+rand()*.29)
  }))
  return (px,pz,low=false)=>{
    shore(px,pz,low)
    for(const p of pools)p.reset()
    parkHedges(hedge,px,pz)
    for(const {t,x,z,dx,dz,yaw,type,scale,a,i,rail,wide,deep,tall} of items){
      const d2=(x-px)**2+(z-pz)**2
      if(d2>(low?240:390)**2)continue
      if(t===1){
        if(d2<205**2)light.place(x,z,yaw)
        if(d2<118**2){
          glow.place(x+dz*2.03,z-dx*2.03,yaw,1,7.57)
          glow.place(x-dz*1.16,z+dx*1.16,yaw,.7,5.37)
        }
      }else if(t===3){
        if(d2<106**2)seats.place(x,z,yaw)
      }else{
        const close=d2<(low?38:77)**2
        ;(close?nearTrees:farTrees)[type].place(x,z,a,scale*tall,.04,wide/tall,deep/tall)
        if(d2>111**2)continue
        if(t!==4)bed.place(x,z,yaw,1,.052)
        if(d2<79**2){
          shadow.place(x,z,yaw,scale*1.67,.081)
          if(rail)fence.place(rail[0],rail[1],yaw)
          if(t===4){
            hedge.place(x+1.3,z,a,scale*1.33)
          }else if(x>180&&x<241&&z<28&&z>4){
            // A clear walking strip beside the tree grates on Geumgok-ro.
          }else if(i%4!==0){
            for(let j=0;j<3;j++){
              const dist=1.29+j*1.19
              ;(i%4===1?flowers:hedge).place(x+dx*dist,z+dz*dist,yaw,.78,.059)
            }
          }
        }
      }
    }
    for(const p of pools)p.update()
  }
}

