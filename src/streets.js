import {origin as o,MeshData,FX,Frame,shade} from './mesh.js'
import {Instances} from './instances.js'
import {random,TAU,nearLine} from './space.js'
import {roads} from './art.js'

const iron=0x37474b,steel=0x929a9b,white=0xffffff
function spray(m,x,y,z,r,h,col,a,tilt=0){
  const dx=Math.cos(a)*r*.5,dz=Math.sin(a)*r*.5,dy=h*.5
  const tx=-Math.sin(a)*tilt,tz=Math.cos(a)*tilt
  const n=Math.hypot(.55,tilt+.52)
  m.quad([x-dx-tx,y-dy,z-dz-tz],[x+dx-tx,y-dy,z+dz-tz],[x+dx+tx,y+dy,z+dz+tz],[x-dx+tx,y+dy,z-dz+tz],[-.55*Math.sin(a)/n,(tilt+.52)/n,.55*Math.cos(a)/n],col,'foliage',FX.leaf)
}
function tree(m,index,near){
  const rng=random(index*1678+4421)
  const blossom=index===2
  const col=[0x83b64a,0xa7bf43,0xffc5cc,0x519364,0x6ca23c][index],h=blossom?4.7:5.7+index*.24
  const trunk=m=>m.beam([0,-.09,0],[.054,h*.79,0],.177,0xb5b1a7,.085,near?8:4,'bark',FX.bark)
  trunk(m)
  if(!near){
    for(let i=0;i<3;i++)spray(m,0,h,0,6.44,5.89,shade(col,1.07),i*1.04,i*.12)
    return
  }
  for(let i=0;i<9;i++){
    const a=i*2.4+index*.04,x=Math.cos(a),z=Math.sin(a),s=1+rng()*1.21,midY=h*.47+i*.166,top=h*.71+i*.25
    const p=[x*.77,midY+.64,z*.77],q=[x*s,top,z*s]
    m.beam([.038,midY,0],p,.099,0x978885,.068,5,'bark',FX.bark)
    m.beam(p,q,.068,0xaa9c8c,.023,4,'bark',FX.bark)
    for(let k=0;k<3;k++){
      const b=a+(k-1)*1.31
      const end=[q[0]+Math.cos(b)*.52,top+.63+rng()*.68,q[2]+Math.sin(b)*.52]
      m.beam(q,end,.03,0x615246,.009,3)
      spray(m,end[0],end[1],end[2],2.54+rng()*.93,2.13+rng()*.96,shade(col,.87+i*.037+rng()*.21),b,.95*rng()-.24)
    }
  }
  for(let i=0;i<7;i++)spray(m,rng()-.5,h+1.2+rng(),rng()-.5,4.2,3.02,shade(col,1.19),i*.87,rng()*.74)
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
  if(type)for(let j=0;j<11;j++)m.oval(o,.69*Math.cos(j*2.48),.79+.12*Math.sin(j),Math.sin(j*2.48)*.36,.24,.17,.21,j%3?0xed6b72:0xffe185,5,2)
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
  m.wall(f,0,2.825,.103,.93,.93,white,'road30')
}
function busStop(m,b,index){
  const [x,z,u,v]=b,f=new Frame(x,z,-u,-v)
  for(let sign of [-1,1]){
    m.box(f,sign*2.77,0,-.66,.129,2.91,.142,iron)
    m.box(f,sign*2.77,0,.7,.084,2.91,.084,iron)
    m.box(f,sign*2.74,.25,-.834,.084,2.62,.125,iron)
    m.box(f,sign*1.63,0,-.87,.082,2.65,.086,steel)
  }
  m.box(f,0,2.775,0,6.27,.186,2.51,iron)
  m.box(f,0,2.963,0,6.37,.078,2.58,0x468c8b)
  m.box(f,0,2.562,1.09,6.21,.32,.16,0x29455b)
  for(const sign of [1,-1]){
    const face=sign===1?f:f.move(0,0,Math.PI)
    m.wall(face,0,2.54,1.19,3.19,.51,white,'stop'+index,FX.sign)
    m.wall(face,0,2.23,1.19,2.21,.31,white,'busLine',FX.sign)
    m.wall(face,2.2*sign,.4,-.75*sign,1.02,1.77,white,'ad'+index%6,FX.sign)
  }
  m.box(f,0,.43,-.42,3.21,.113,.51,0xbd8757)
  for(let j=0;j<5;j++)m.box(f,j*.668-1.33,.47,-.42,.053,.235,.46,steel)
  for(const j of [-1,0,1])m.box(f,j*1.4,.047,-.42,.083,.36,.374,iron)
  m.box(f,-2.17,.125,-.82,.95,2.34,.095,0xe9ece6)
  m.wall(f,-2.17,.21,-.747,.85,2.19,white,'ad1')
}
export function streets(world,map){
  const m=new MeshData()
  routeSign(m,227.9,10.04,.922,-.388,0,-1)
  routeSign(m,215,67,.391,.92,1,1)
  routeSign(m,-684,-6.6,-.998,-.052,0,1)
  routeSign(m,-757,24,.118,-.99,4,1)
  routeSign(m,-1330,-181,.83,.56,5,1)
  routeSign(m,-487,-19,.996,.089,0,-1)
  map.bus.forEach((b,i)=>busStop(m,b,i))
  // Korean horizontal traffic lights, signal arms and corner guide signs.
  for(const [x,z,u,v,w] of map.cross){
    if(w<11)continue
    const f=new Frame(x,z,u,v).move(2.21,-w*.5-1.14)
    m.beam(f.point(0,0,0),f.point(0,6.15,0),.132,steel,.108,7)
    m.box(f,0,5.96,w*.219,.16,.16,w*.493,steel)
    m.beam(f.point(0,5.16,0),f.point(0,6,2.6),.068,steel)
    const face=f.move(0,w*.369,-Math.PI/2)
    m.box(face,0,5.305,0,1.76,.53,.466,0x272e30)
    for(let i=0;i<4;i++)m.oval(face,.645-.43*i,5.566,.249,.318,.324,.061,i===3?0x27865d:0x332e2e,9,4,i===3?FX.signal:i===0?FX.signal2:0)
    const road=map.roads.find(([name,w,s,p])=>name&&w>10&&nearLine(x,z,p)<2)
    const id=road?roads.findIndex(a=>a[0]===road[0]):-1
    if(id>=0)m.wall(face,2.27,5.03,.086,2.5,1.18,white,'road'+id,FX.sign)
  }
  world.tiles(m)
  const pools=[],make=(fn,cap,material,shadow)=>{
    const inst=new Instances(world,fn,cap,material,shadow)
    pools.push(inst);return inst
  }
  const nearTrees=[],farTrees=[]
  for(let i=0;i<5;i++){
    nearTrees.push(make(m=>tree(m,i,true),110))
    farTrees.push(make(m=>tree(m,i,false),490))
  }
  const light=make(lamp,197),seats=make(bench,100),hedge=make(m=>bush(m,false),390),flowers=make(m=>bush(m,true),130)
  const fence=make(guards,164),shadow=make(m=>m.floor(o,0,0,0,2.58,2.85,white,'shadow',FX.shade),760,world.materials.shade,false)
  const bed=make(m=>{
    m.floor(o,0,.024,0,1.66,1.46,0x674e3e,'bark')
    for(let s of [-1,1]){
      m.box(o,s*.871,.006,0,.106,.094,1.61,0x9e998c)
      m.box(o,0,.006,s*.759,1.69,.096,.112,0x9e998c)
    }
  },291)
  const glow=make(m=>{for(let i=0;i<2;i++)m.wall(o.move(0,0,i*Math.PI/2),0,-1.79,0,3.58,3.58,white,'glow',FX.glow)},365,world.materials.halo,false)
  const rand=random(93448)
  const items=[...map.objects,...map.forest.map(([x,z])=>[4,x,z,1,0])].map(([t,x,z,dx,dz],i)=>({
    t,x,z,dx,dz,i,yaw:-Math.atan2(dz,dx),a:rand()*TAU,
    type:t===2?2:[0,1,3,4,0,4][Math.floor(rand()*6)],
    scale:(t===4?.75+rand()*.84:.86+rand()*.29)
  }))
  return (px,pz,low=false)=>{
    for(const p of pools)p.reset()
    for(const {t,x,z,dx,dz,yaw,type,scale,a,i} of items){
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
        ;(close?nearTrees:farTrees)[type].place(x,z,a,scale,.04)
        if(d2>111**2)continue
        if(t!==4)bed.place(x,z,yaw,1,.052)
        if(d2<79**2){
          shadow.place(x,z,yaw,scale*1.54,.121)
          if(t===4){
            hedge.place(x+1.3,z,a,scale*1.33)
          }else if(i%4!==0){
            for(let j=0;j<3;j++){
              const dist=1.29+j*1.19
              ;(i%4===1?flowers:hedge).place(x+dx*dist,z+dz*dist,yaw,.78,.059)
            }
            if(i%3===1)fence.place(x+2.9*dx+dz*.59,z+2.9*dz-dx*.59,yaw)
          }
        }
      }
    }
    for(const p of pools)p.update()
  }
}

