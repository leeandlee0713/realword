import {origin as f,shade,FX} from './mesh.js'
import {Instances} from './instances.js'
import {TAU} from './space.js'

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
// Joint identifiers pair the right and left sides. All parts follow one continuous gait.
export function person(m,index,hatColor=0){
  const [coat,pants,bag,cap,hair,skin]=profiles[index]
  const hero=index===0,hat=[0,2,5,8,9,13].includes(index),long=[1,3,4,7,11,12,15].includes(index)
  const cuff=shade(coat,.74),stitch=shade(coat,1.14),buckle=0xca985e
  const N=hero?18:9
  const tube=(a,b,r,color,r2=r)=>m.beam(a,b,r,color,r2,hero?9:6)
  const oval=(x,y,z,w,h,d,c,n=N,s=hero?8:5)=>m.oval(f,x,y,z,w,h,d,c,n,s)
  const shape=(rows,c,n=N)=>m.lathe(f,rows,c,n)
  const block=(x,y,z,w,h,d,c)=>m.box(f,x,y,z,w,h,d,c)
  for(let s of [1,-1]){
    const i=s>0?1:2,x=.107*s
    m.part=i
    shape([[.42,.078,.08,x,.015],[.52,.094,.095,x,.014],[.71,.103,.127,x,0],[.877,.111,.125,x,0],[.96,.102,.099,x,0]],pants)
    m.part=i+2
    shape([[.107,.061,.06,x,0],[.173,.079,.077,x,-.014],[.201,.086,.08,x,0],[.234,.074,.071,x,0],[.365,.086,.086,x,-.012],[.48,.089,.088,x,.012],[.532,.073,.08,x,.019]],pants)
    if(hero)shape([[.137,.076,.073,x,0],[.168,.079,.074,x,-.003],[.19,.077,.073,x,-.004]],0x465d70)
    shape([[.012,.001,.001,x,.058],[.014,.078,.148,x,.058],[.048,.081,.154,x,.058],[.055,.079,.148,x,.058]],sole,12)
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
    oval(b,.724,.005,.104,.164,.113,skin,8,5)
    oval(b-.042*s,.745,.052,.049,.081,.043,skin,6,4)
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
  if(hero){
    tube([0,.891,.15],[0,1.34,.15],.009,0x624037)
    for(const s of [-1,1]){
      tube([s*.18,1.06,.096],[s*.095,.937,.154],.009,cuff)
      tube([s*.08,1.439,.122],[s*.054,1.306,.169],.007,sole)
    }
  }
  tube([0,1.413,0],[0,1.585,.008],.091,skin,.072)
  if(index<12&&index%3!==1||hero){
    oval(0,1.388,-.117,.455,.206,.28,cuff)
    oval(0,1.418,-.109,.47,.185,.28,coat)
    shape([[1.398,.134,.149],[1.461,.174,.156],[1.488,.165,.142],[1.501,.101,.089]],hero?0xffb340:cuff)
  }
  m.part=9
  shape([[1.486,.016,.041,0,.028],[1.516,.071,.088,0,.033],[1.595,.113,.11,0,.026],[1.679,.119,.113,0,.018],[1.742,.092,.095,0,.014],[1.76,.017,.031,0,.011]],skin)
  for(let s of [-1,1]){
    oval(.107*s,1.592,.003,.044,.071,.048,skin,6,4)
    oval(.043*s,1.611,.129,.018,.024,.014,0x301e1e,6,4)
    tube([.03*s,1.636,.132],[.065*s,1.639,.119],.006,hair)
  }
  oval(0,1.58,.135,.027,.029,.032,skin,6,4)
  tube([-.024,1.549,.134],[.024,1.548,.134],.004,0x9d5747)
  oval(0,1.688,-.009,.265,.244,.272,hair)
  oval(0,1.615,-.064,.246,.191,.185,hair)
  for(let s of [-1,1])oval(s*.106,1.643,.014,.052,.117,.118,hair,7,4)
  if(long){
    oval(0,1.508,-.096,.268,.325,.163,hair)
    if(index===1||index===7)oval(.061,1.665,-.158,.141,.154,.148,hair)
  }
  if(hat){
    const hc=hero?(hatColor||0xe96435):cap
    shape([[1.666,.129,.14,0,.003],[1.68,.143,.152,0,0],[1.765,.137,.142,0,.003],[1.813,.092,.101,0,.004],[1.832,.01,.01,0,.003]],hc)
    shape([[1.661,.136,.145],[1.684,.147,.157],[1.702,.147,.155]],shade(hc,.86))
    oval(0,1.69,.15,.259,.035,.207,hc,14,4)
    if(hero){
      oval(0,1.832,.002,.04,.02,.039,0xe4b999)
      block(0,1.67,-.155,.113,.022,.013,0xffcf86)
      block(0,1.725,.147,.064,.056,.018,sole)
      for(let j=0;j<12;j++){
        const a=j/12*TAU
        oval(Math.cos(a)*.094,1.594+.017*Math.sin(j),-.048+Math.sin(a)*.069,.066,.114,.069,hair,8,4)
      }
    }
  }
  m.part=10
  if(index>=12){
    // Shop uniform with a waist tie, shoulder straps, apron and badge.
    shape([[.773,.225,.168],[.951,.227,.16],[1.004,.217,.163]],bag)
    shape([[.992,.221,.167],[1.026,.222,.168]],shade(bag,.8))
    m.quad([-.198,.996,.135],[.198,.996,.135],[.137,1.348,.151],[-.137,1.348,.151],null,bag)
    for(const side of [-1,1]){
      tube([side*.111,1.33,.151],[side*.127,1.452,.058],.019,bag)
      tube([side*.127,1.452,.058],[side*.157,1.366,-.13],.019,bag)
      tube([side*.157,1.366,-.13],[side*.104,.997,-.159],.016,bag)
    }
    block(0,1.121,.169,.317,.196,.022,bag)
    block(0,1.208,.181,.303,.012,.012,shade(bag,1.6))
    block(-.082,1.269,.171,.101,.054,.014,sole)
    block(-.082,1.284,.181,.075,.009,.006,bag)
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
}

export function people(world){
  const pools=profiles.map((_,i)=>new Instances(world,m=>person(m,i),i?18:1,world.materials.person,true,true))
  const hats=[pools[0],...([0x17355b,0x166946].map(color=>new Instances(world,m=>person(m,0,color),1,world.materials.person,true,true)))]
  const soft=new Instances(world,m=>m.floor(f,0,0,0,.92,1.12,0xffffff,'shadow',FX.shade),136,world.materials.shade,false)
  const all=[...pools,...hats.slice(1),soft]
  return function draw(player,agents,first,low,interior){
    for(const p of all)p.reset()
    if(!first){
      hats[player.hat||0].place(player.x,player.z,player.face,1,.068+(player.lift||0),1,1,[player.phase,player.step,player.run,player.pose])
      soft.place(player.x,player.z,player.face,1,.103)
    }
    for(const a of agents){
      const d=Math.hypot(a.x-player.x,a.z-player.z)
      if(a.cellar||d>(low?54:88)||(first&&d<.46))continue
      pools[a.k].place(a.x,a.z,a.yaw,a.scale,a.base??.067,1,1,[a.phase,a.move,a.effort,a.pose])
      soft.place(a.x,a.z,a.yaw,a.scale,a.base?a.base+.009:.103)
    }
    for(const p of all)p.update()
  }
}
