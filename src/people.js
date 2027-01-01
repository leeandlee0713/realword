import {origin as f,shade,FX} from './mesh.js'
import {Instances} from './instances.js'
import {TAU} from './space.js'
import {head,skinFor} from './head.js'

const navy=0x253246,sole=0xefeada
const profiles=[
  [0xf39028,0x304456,0x193f47,0xe86536,0x362726,0xf3bb93],
  [0x875445,0x363748,0x202936,0xeac9a2,0x37231f,0xf2b794],
  [0x224962,0x343737,0xac6e3a,0x233a41,0x352a20,0xd69a76],
  [0xf7e7d6,0x486276,0xb36456,0x964937,0x5b3824,0xf5c3a4],
  [0xc7ab87,0x254357,0x4a382f,0xede9cd,0x26242a,0xeab68b],
  [0x607b64,0xdfcdb6,0x374853,0x2b5148,0x2d2425,0xe1ac83],
  [0x334056,0x3e4041,0x293042,0x6e828f,0x2b2520,0xe8af91],
  [0xce6447,0x474f59,0x754c34,0xe6b764,0x382724,0xf2c5a5],
  [0x7496af,0x2d3642,0x233e40,0xe9d9c6,0x282423,0xd79576],
  [0xe1bf3e,0x374656,0x464a51,0x782c2b,0x493832,0xe1af88],
  [0x62737c,0x575554,0x334653,0xb6decb,0x706969,0xd1a785],
  [0xd8a0a1,0x684638,0x483a32,0xebcfaf,0x42302d,0xf3bc98],
  [0xf1e9d8,0x454346,0x215b49,0x1b533d,0x422c22,0xf2b993],
  [0xf2eadf,0x443e33,0x873d2e,0x863d29,0x34231d,0xe8ab82],
  [0x9ab6c7,0x27343d,0x243e5d,0x214155,0x312424,0xf4c8a2],
  [0xf7e9cd,0x46434e,0x655047,0x675144,0x403229,0xe8af8a],
]
// A slim handset in the left palm. Vertices marked 11 share the wrist
// pivot, with visibility controlled by the animated gesture in the shader.
function handset(m){
  m.part=11
  const first=m.p.length/3
  const x=-.246,y=.629,z=.042
  m.box(f,x,y-.078,z,.092,.156,.011,0x35383f,0x727884)
  m.wall(f,x,y-.073,z+.0057,.084,.146,0x46647a,null,FX.light)
  m.wall(f,x,y-.073,z+.006,.084,.017,0x202e3d,null,FX.light)
  for(let i=0;i<4;i++){
    const dx=i%2?-.009:.011
    m.wall(f,x+dx,y-.047+i*.024,z+.006,.049,.017,i%2?0xb0bfca:0x69dab7,null,FX.light)
    m.wall(f,x+dx,y-.042+i*.024,z+.0062,.031,.004,0x627589,null,FX.light)
  }
  m.box(f,x+.023,y-.073,z-.006,.034,.034,.007,0x20232a)
  for(const dx of [.016,.03])m.oval(f,x+dx,y-.057,z-.011,.012,.012,.006,0x515a72,7,4)
  const c=Math.cos(.27),s=Math.sin(.27)
  for(let j=first*3;j<m.p.length;j+=3){
    const py=m.p[j+1]-y,pz=m.p[j+2]-z,ny=m.n[j+1],nz=m.n[j+2]
    m.p[j+1]=y+py*c+pz*s;m.p[j+2]=z+pz*c-py*s
    m.n[j+1]=Math.round(ny*c+nz*s);m.n[j+2]=Math.round(nz*c-ny*s)
  }
}
// Joint identifiers pair the right and left sides. All parts follow one continuous gait.
export function person(m,index,hatColor=0,detail=true){
  const [coat,pants,bag,cap,hair]=profiles[index],skin=skinFor(index)
  const start=m.p.length/3
  const hero=index===0,hat=[0,2,5,8,9,13].includes(index),long=[1,3,4,7,11,12,15].includes(index)
  const cuff=shade(coat,.74),stitch=shade(coat,1.14),buckle=0xca985e
  const N=detail?18:8
  const tube=(a,b,r,color,r2=r)=>m.beam(a,b,r,color,r2,detail?8:5)
  const oval=(x,y,z,w,h,d,c,n=N,s=detail?8:5)=>m.oval(f,x,y,z,w,h,d,c,n,s,c===skin?FX.skin:0)
  const shape=(rows,c,n=N)=>m.lathe(f,rows,c,n,null,FX.fabric)
  const block=(x,y,z,w,h,d,c)=>m.box(f,x,y,z,w,h,d,c)
  for(let s of [1,-1]){
    const i=s>0?1:2,x=.107*s
    m.part=i
    shape([[.42,.078,.08,x,.015],[.52,.094,.095,x,.014],[.71,.103,.127,x,0],[.877,.111,.125,x,0],[.96,.102,.099,x,0]],pants)
    m.part=i+2
    shape([[.107,.061,.06,x,0],[.173,.079,.077,x,-.014],[.201,.086,.08,x,0],[.234,.074,.071,x,0],[.365,.086,.086,x,-.012],[.48,.089,.088,x,.012],[.532,.073,.08,x,.019]],pants)
    if(hero)shape([[.137,.076,.073,x,0],[.168,.079,.074,x,-.003],[.19,.077,.073,x,-.004]],0x465d70)
    shape([[.004,.001,.001,x,.058],[.005,.078,.148,x,.058],[.039,.081,.154,x,.058],[.051,.079,.148,x,.058]],sole,12)
    shape([[.05,.078,.147,x,.059],[.09,.076,.143,x,.055],[.112,.072,.125,x,.038],[.155,.066,.076,x,0],[.165,.01,.005,x,0]],hero?0x975231:index%2?0xeae6df:navy,12)
    if(hero){
      block(x,.054,-.088,.086,.053,.013,0x482d29)
      for(let j=0;j<3;j++)tube([x-.043,.109+.009*j,.135-j*.02],[x+.043,.109+.009*j,.135-j*.02],.006,sole)
      tube([x+s*.075,.065,-.06],[x+s*.076,.081,.079],.009,sole)
    }
    const a=.208*s,b=.259*s
    m.part=i+4
    shape([[1.014,.072,.073,b,0],[1.073,.089,.085,b,0],[1.253,.095,.102,.248*s,0],[1.36,.093,.105,a,0],[1.413,.077,.081,a,0],[1.44,.012,.018,a,.01]],coat)
    m.part=i+6
    shape([[.792,.06,.053,b,.002],[.845,.079,.078,b,.002],[.961,.086,.089,b,0],[1.06,.087,.092,b,0],[1.108,.073,.071,b,0]],coat)
    tube([b,.764,.001],[b,.837,0],.06,cuff,.073)
    oval(b,.713,.005,.095,detail?.123:.176,.105,skin,detail?11:7,5)
    oval(b-.038*s,.713,.051,.044,.088,.042,skin,detail?8:5,4)
    if(hero){
      tube([b,.789,0],[b,.8,0],.071,sole)
      tube([b,1.04,0],[b,1.051,0],.09,cuff)
      if(s===-1)block(-.33,.934,-.035,.021,.104,.079,bag)
    }
  }
  m.part=0
  oval(0,.91,0,.415,.233,.25,pants)
  shape([[.852,.18,.128],[.896,.232,.148],[.944,.217,.154],[1.084,.199,.145],[1.24,.222,.16],[1.365,.244,.14],[1.41,.211,.127],[1.463,.112,.11],[1.465,.012,.013]],coat)
  shape([[.847,.201,.133],[.881,.228,.149],[.91,.223,.151]],cuff)
  if(detail)coatDetails(m,index,coat,cuff,stitch,skin,tube,block,oval)
  m.part=0
  m.lathe(f,[[1.414,.082,.081,0,.002],[1.448,.068,.065,0,.012],[1.497,.06,.061,0,0],[1.536,.061,.061,0,-.007],[1.561,.048,.062,0,-.009]],shade(skin,.901),detail?17:9,null,FX.skin)
  if(index>=12||index%3===1&&!hero){
    shape([[1.419,.126,.115],[1.446,.114,.106],[1.466,.106,.087],[1.474,.088,.074],[1.468,.054,.048]],stitch)
    shape([[1.45,.115,.107],[1.461,.112,.101]],cuff)
  }
  if(index<12&&index%3!==1||hero){
    oval(0,1.374,-.117,.398,.159,.25,cuff)
    oval(0,1.418,-.109,.433,.165,.279,coat)
    shape([[1.402,.129,.132],[1.461,.149,.121],[1.488,.151,.121],[1.49,.112,.102]],hero?0xffb340:cuff)
  }
  m.part=9
  head(m,index,hair,hat,long,detail)
  if(hat){
    const hc=hero?(hatColor||0xe96435):cap
    shape([[1.668,.102,.123,0,.003],[1.684,.112,.134,0,0],[1.752,.106,.121,0,.003],[1.788,.073,.082,0,.004],[1.805,.004,.004,0,.003]],hc)
    shape([[1.667,.107,.13],[1.679,.114,.138],[1.695,.114,.135]],shade(hc,.79))
    oval(0,1.694,.133,.201,.023,.159,hc,detail?21:12,5)
    if(detail){
      for(let s of [-1,1]){
        tube([0,1.807,0],[.059*s,1.781,.072],.003,shade(hc,.869))
        tube([.059*s,1.781,.072],[.076*s,1.707,.093],.003,shade(hc,.863))
      }
    }
    if(hero){
      oval(0,1.806,.002,.032,.014,.035,0xe4b999)
      block(0,1.67,-.133,.096,.02,.008,0xd4ac74)
      block(0,1.709,.126,.035,.029,.008,sole)
    }
  }
  m.part=10
  if(index>=12){
    // Shop uniform with a waist tie, shoulder straps, apron and badge.
    shape([[.773,.225,.168],[.951,.227,.16],[1.004,.217,.163]],bag)
    shape([[.992,.221,.167],[1.026,.222,.168]],shade(bag,.8))
    const bib=(u,t)=>{
      const x=u*(.194-.049*t),z=.175-.064*u*u+.012*Math.sin(t*2.45)
      return [x,.996+.353*t,z]
    }
    for(let j=0;j<8;j++)for(let i=0;i<4;i++){
      const u=j/4-1,t=i/4
      m.quad(bib(u,t),bib(u+.25,t),bib(u+.25,t+.25),bib(u,t+.25),null,bag,null,FX.fabric)
    }
    for(const side of [-1,1]){
      tube([side*.111,1.332,.144],[side*.127,1.452,.058],.019,bag)
      tube([side*.127,1.452,.058],[side*.157,1.366,-.13],.019,bag)
      tube([side*.157,1.366,-.13],[side*.104,.997,-.159],.016,bag)
    }
    block(0,1.092,.181,.236,.126,.021,bag)
    block(0,1.205,.194,.226,.009,.008,shade(bag,1.46))
    block(-.067,1.247,.177,.106,.05,.014,sole)
    block(-.067,1.276,.19,.076,.009,.008,bag)
  }
  if(hero||index===2||index===5||index===8){
    for(let s of [-1,1]){
      tube([s*.169,1.341,-.23],[s*.164,1.421,0],.039,bag)
      tube([s*.164,1.421,0],[s*.154,1.27,.123],.035,bag)
      tube([s*.154,1.27,.123],[s*.194,1.063,.045],.025,bag)
      tube([s*.194,1.063,.045],[s*.159,.978,-.188],.028,bag)
    }
    shape([[.886,.116,.052,0,-.224],[.909,.178,.085,0,-.237],[.98,.196,.101,0,-.24],[1.288,.182,.092,0,-.232],[1.36,.151,.075,0,-.223],[1.396,.083,.054,0,-.223],[1.401,.01,.01,0,-.223]],bag)
    if(hero){
      shape([[.907,.15,.076,0,-.237],[.935,.197,.099,0,-.24],[.97,.2,.099,0,-.24]],0xbd7946)
      for(let s of [-1,1]){
        tube([s*.116,1.019,-.324],[s*.128,1.294,-.301],.013,0x0e222b)
        tube([s*.091,1.311,-.304],[s*.113,1.048,-.33],.011,0xd4ae7a)
        block(s*.1,1.132,-.345,.041,.053,.022,buckle)
      }
      tube([-.081,1.352,-.248],[0,1.398,-.247],.018,0x1b2e37)
      tube([0,1.398,-.247],[.081,1.352,-.248],.018,0x1b2e37)
      oval(0,1.26,-.302,.349,.166,.089,0x266362,16,6)
      oval(0,1.04,-.323,.307,.174,.101,0x285652,14,6)
      block(0,1.051,-.378,.206,.012,.023,0xd49755)
      const face=f.move(0,0,Math.PI)
      m.wall(face,0,1.221,.35,.138,.066,0xffffff,'pack',FX.sign)
      tube([-.181,1,-.26],[-.18,1.193,-.26],.038,0x86a2ab)
      tube([-.181,1.167,-.26],[-.18,1.211,-.26],.034,0xb24e29)
    }else block(0,.993,-.339,.26,.118,.032,shade(bag,1.23))
  }
  if(index===3||index===10){
    m.part=7
    for(let s of [-1,1])tube([.26,.71,.006],[.29,.604,s*.109],.009,0xab8159)
    block(.292,.315,0,.147,.29,.266,0xe3b983)
  }
  if(!hero&&detail)handset(m)
  // The head has its own measurements. Taper jackets and vary shoulder
  // and hip width across the rest of the cast.
  const width=long?.801:index===6?.963:index===10?.907:hero?.843:.864
  for(let i=start;i<m.p.length/3;i++){
    const part=m.parts[i]
    if(part===9)continue
    const k=i*3
    m.p[k]*=width
    m.p[k+2]*=(part>0&&part<5)?.943:.912
    if((part>=5&&part<=8)||part===11)m.p[k]+=Math.sign(m.p[k])*.011
  }
}

// Seams and hardware catch the shop light from either side. Shoulder seams
// are bound to the upper arms and cuff ribbing to the forearms.
function coatDetails(m,index,coat,cuff,stitch,skin,tube,block,oval){
  const dark=shade(cuff,.61),lined=[0,2,6,8,9,10,14].includes(index)
  m.part=0
  if(lined){
    const zipper=[[0,.879,.15],[0,.949,.159],[0,1.083,.148],[0,1.24,.163],[0,1.362,.143],[0,1.439,.12]]
    for(let i=1;i<zipper.length;i++){
      const a=zipper[i-1],b=zipper[i]
      tube(a,b,.008,dark)
      tube([a[0],a[1],a[2]+.004],[b[0],b[1],b[2]+.004],.0033,0xaca79a)
    }
    block(.001,1.325,.154,.013,.049,.011,0x97816a)
    for(let s of [-1,1]){
      tube([s*.16,1.057,.097],[s*.103,.948,.14],.005,dark)
      tube([s*.172,1.067,.088],[s*.116,.951,.137],.004,stitch)
      tube([s*.147,1.364,.12],[s*.171,1.363,.11],.009,cuff)
      tube([s*.107,1.425,.108],[s*.14,1.337,.153],.004,0xeae7dc)
    }
  }else{
    for(const h of [1.215,1.255,1.296]){
      const satin=shade(coat,.92)
      m.lathe(f,[[h,.223,.161],[h+.004,.224,.161]],satin,17,null,FX.fabric)
    }
  }
  for(const s of [-1,1]){
    const i=s>0?1:2,x=.258*s
    m.part=i+4
    tube([.211*s,1.419,.047],[.276*s,1.363,.074],.0039,cuff)
    tube([.304*s,1.303,-.062],[.329*s,1.135,-.038],.0037,cuff)
    m.part=i+6
    for(let j=0;j<4;j++)tube([x,.778+j*.012,0],[x,.783+j*.012,0],.063+j*.0025,shade(cuff,.849+j*.032))
    if(s===-1&&index%4===0){
      tube([x,.746,.002],[x,.765,.002],.053,0x443f3a)
      oval(x-.052,.759,.004,.015,.05,.05,0x8f9c9c,11,5)
      oval(x-.062,.759,.004,.008,.037,.037,0x253446,11,4)
    }
    for(let j=0;j<4;j++){
      const z=.032-j*.021
      const reach=.621+.012*Math.abs(j-1)+.012*(j===3)
      const a=[x,.695,z],b=[x-s*.009,reach,z+.008],c=[x-s*.019,reach-.011,z+.025]
      tube(a,b,.013,skin,.0112)
      tube(b,c,.0115,skin,.0079)
    }
    m.part=i
    const seam=shade(0x45505a,.92)
    tube([s*.203,.808,.041],[s*.176,.551,.069],.0036,seam)
    m.part=i+2
    for(let j=0;j<4;j++){
      tube([s*.106-.041,.106+j*.009,.135-j*.018],[s*.106+.041,.111+j*.009,.135-j*.018],.0039,sole)
    }
    tube([s*.18,.079,-.019],[s*.179,.071,.115],.007,index%2?0x767c85:0xa39e91)
  }
}

export function people(world){
  const pools=profiles.map((_,i)=>new Instances(world,m=>person(m,i),i?18:1,world.materials.person,true,true))
  const distant=profiles.map((_,i)=>i?new Instances(world,m=>person(m,i,0,false),18,world.materials.person,true,true):null)
  const hats=[pools[0],...([0x17355b,0x166946].map(color=>new Instances(world,m=>person(m,0,color),1,world.materials.person,true,true)))]
  const soft=new Instances(world,m=>m.floor(f,0,0,0,.92,1.12,0xffffff,'shadow',FX.shade),136,world.materials.shade,false)
  const all=[...pools,...distant.slice(1),...hats.slice(1),soft]
  return function draw(player,agents,first,low,interior){
    for(const p of all)p.reset()
    if(!first){
      hats[player.hat||0].place(player.x,player.z,player.face,1,(interior?.065:.048)+(player.lift||0)+(player.rise||0),1,1,player.kicking>0?[1-player.kicking/.45,0,0,8]:player.swing===undefined?[player.phase,player.step,player.run,player.pose]:[player.swing,0,0,7])
      soft.place(player.x,player.z,player.face,1,interior?.092:.079+(player.swing===undefined?player.rise||0:0))
    }
    for(const a of agents){
      const d=Math.hypot(a.x-player.x,a.z-player.z,(a.rise||0)-(player.rise||0))
      if(a.cellar||d>(low?54:88)||(first&&d<.46))continue
      const pool=interior||d<(low?5:12)?pools[a.k]:(distant[a.k]||pools[0])
      pool.place(a.x,a.z,a.yaw,a.scale,a.base??(interior?.065:.048+(a.rise||0)),1,1,[a.phase,a.move,a.effort,a.renderPose??a.pose])
      soft.place(a.x,a.z,a.yaw,a.scale,a.base?a.base+.009:interior?.092:.079+(a.rise||0))
    }
    for(const p of all)p.update()
  }
}
