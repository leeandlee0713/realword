import {northGround,northProps,northGate,gangnamEntry} from './northStreet.js'
import {FX,Frame,shade} from './mesh.js'
import {Track,random} from './space.js'

const chalk=0xf0eee0,gold=0xf2bb22,iron=0x383939,metal=0x9fa99c,light=0xe3e3db
const marker=(m,f,x,y,z,w,h,q)=>m.wall(f,x,y,z,w,h,0xffffff,q.key,FX.local)
const make=(x,z,angle)=>new Frame(x,z,Math.cos(angle),Math.sin(angle))
const frontage=(x,z,u,v)=>make((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
const items=[],rows=[]
export const campusTrees=[],campusCars=[],borders=[]
const add=(kind,f,w,d,h,extra=0)=>items.push({kind,f,w,d,h,extra})
const portal=(kind,f,name)=>{
  const cell=f.move(-5,0)
  add('post',cell,kind===2?2.179:1.347,1.381,kind===2?2.87:2.09)
  add('post',f.move(5,0),2.759,1.514,4.886)
  add('gate',f,0,0,0,{kind,name})
}
function line(kind,x,z,u,v,d,h,extra=0){
  const f=frontage(x,z,u,v),w=Math.hypot(x-u,z-v)
  add(kind,f,w,d,h,extra)
  if(kind!=='hedge')borders.push([[x,z],[u,v]])
}
function planting(x,z,u,v,gap,seed){
  const n=Math.ceil(Math.hypot(u-x,v-z)/gap),r=random(seed)
  for(let j=0;j<n;j++){
    const k=(j+.2+r()*.6)/n,a=x+(u-x)*k+(r()-.5)*.82,b=z+(v-z)*k+(r()-.5)*.84
    const scale=.9+r()*.46
    if(campusCars.some(({id,f})=>id!==-1&&Math.abs((a-f.x)*f.u+(b-f.z)*f.v)<1.627&&Math.abs(-(a-f.x)*f.v+(b-f.z)*f.u)<2.938))continue
    campusTrees.push([4,a,b,1,0,scale])
  }
}
function row(x,z,angle,pattern){
  const f=make(x,z,angle),spacing=2.648
  rows.push([f.move((pattern.length-1)*spacing*.5,0),pattern.length*spacing])
  for(const [i,id] of pattern.entries()){
    const spot=f.move(i*spacing,0)
    campusCars.push({spot,spacing,f:spot.move(.08*Math.sin(i),.12*Math.sin(i*.7),i%4===3?3.165:.017),id})
  }
}
const middleGate=make(-513.93,13.49,Math.PI+.076)
const juniorGate=make(-410.79,154.02,-1.452)
const highGate=make(-376.25,-150.34,-1.469)
const cross=make(-398.1,155.7,.11908)
portal(0,middleGate,'칠보중학교')
portal(1,juniorGate,'수원중촌초등학교')
portal(2,highGate,'수원칠보고등학교')
// Seosuwon-ro 617beon-gil bends twice on its way up from the west.
portal(3,northGate,'수원금곡초등학교')
line('net',193.38,-585.63,185.62,-581.03,.108,1.86)
line('net',185.62,-581.03,162.91,-542.82,.113,1.87)
line('net',203.53,-591.53,236.11,-610.58,.109,1.832)
line('net',236.11,-610.58,303.88,-624.38,.109,2.147)
line('net',303.88,-624.38,350.27,-647.39,.124,3.14)
line('fence',197.7,-572.68,238.68,-596.36,.115,1.394,2)
line('fence',238.68,-596.36,280.52,-604.71,.115,1.394,2)
line('rail',173.85,-538.13,193.53,-573.61,.073,1.121,3)
line('rail',193.53,-573.61,205.19,-580.28,.073,1.121,3)
line('rail',214.59,-585.79,240.11,-600.22,.073,1.119,3)
line('rail',167.04,-542.44,187.88,-579.56,.073,1.119,3)
line('rail',211.54,-593.76,236.94,-608.26,.073,1.117,3)
line('fence',403.07,-547.19,427.87,-482.11,.14,2.953,2)
add('stencil',make(211.88,-594.02,1.051),.163,.163,4.92)
add('stencil',make(192.17,-570.43,-2.634),.171,.171,4.92)
add('guard',gangnamEntry,6.436,3.526,3.363)
add('stop',gangnamEntry.move(-6.44,2.107),5.7,1.012,2.619)
for(const s of [-1,1]){
  add('stub',northGate.move(2.975*s,1.91),.16,.16,.984)
  add('stub',northGate.move(1.725*s,2.02),.16,.16,.984)
}
row(179.43,-590.42,-.506,[0,-1,1,3,0])
row(263.36,-587,.022,[4,-1,3,2,0,6,0,5,1,4,3])
row(365.55,-557,-.016,[0,2,1,-1,6,4,3,1,-1,-1,0])
planting(166.66,-553.49,182.61,-581.92,4.193,37)
planting(205.84,-595.53,240.12,-615.44,7.425,94)
planting(240.14,-613.48,289.29,-623.536,5.981,17)
planting(198.511,-569.451,208.27,-576.246,4.18,8)
planting(215.11,-580.73,241.014,-594.02,5.375,58)
planting(240.23,-590.78,271.32,-600.697,6.039,44)
planting(281.79,-633.51,272.86,-652.646,5.24,96)
planting(398.11,-547.622,419.875,-493.33,5.716,61)
planting(394.326,-542.61,400.62,-519.81,7.15,77)
planting(431.942,-562.45,460.471,-490.17,6.42,18)
line('acoustic',-404.19,16.284,-508.9,10.49,.312,6.588)
line('fence',-520.32,13.362,-521.74,117.58,.107,1.628)
line('fence',-404.19,16.28,-400.14,27.76,.167,3.574)
line('net',-400.14,27.76,-404.96,88.79,.137,5.6)
line('net',-404.96,101.42,-408.84,148.46,.128,4.41)
line('fence',-410.6,159.1,-418.84,239.18,.152,1.563,1)
line('fence',-418.84,239.18,-540.06,225.62,.135,1.43)
line('fence',-540.06,225.62,-533.32,132.78,.128,1.87)
line('fence',-473.12,-166.55,-379.76,-161.6,.142,1.623)
line('net',-377.21,-143.51,-388.443,-31.78,.152,5.832)
line('net',-388.443,-31.78,-484.3,-42.59,.128,5.34)
line('fence',-484.3,-42.59,-472.66,-164.4,.137,1.562)
line('fence',-378.9,20.87,-387.24,147.1,.139,1.66)
const protect=(x,z,u,v)=>line('rail',x,z,u,v,.073,.99)
protect(-390.91,21.61,-403.96,143.36)
protect(-405.58,166.2,-416.86,253.11)
protect(-392.59,167.61,-403.76,253.11)
protect(-387.36,143.13,-380.86,82.98)
protect(-519.1,-.707,-457.97,4.901)
protect(-439.86,6.483,-398.32,10.216)
protect(-562.4,-5.336,-530.273,-1.944)
protect(-558.62,-26.421,-495.71,-20.816)
protect(-482.91,-19.41,-453.184,-16.541)
protect(-433.25,-14.831,-392.178,-10.918)
for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
  const pos=cross.move(a*8.811,b*7.35)
  add('shade',pos,.183,.183,3.02)
  for(const i of [-1,1])add('stub',pos.move(i*1.44,-b*.73),.192,.192,.963)
}
add('shade',make(-393.84,14.83,.084),.145,.145,3.05,1)
add('shade',make(-368.08,14.68,.089),.145,.145,3.05,1)
add('stencil',make(-413.86,-12.783,Math.PI/2+.096),.183,.183,5.12)
add('stencil',make(-519.67,2.529,-Math.PI/2+.089),.183,.183,5.12)
add('stencil',make(-399.64,105.36,.1),.183,.183,5.12)
add('stencil',make(-384.337,57.226,Math.PI+.13),.183,.183,5.12)
add('stencil',make(-385.04,-87.01,.094),.17,.17,4.7)
add('stencil',make(-117.7,67.98,-Math.PI/2+.145),.193,.193,5.09)
for(const side of [-1,1])add('panel',cross.move(side*8.384,side*11.92,side===-1?0:Math.PI),.126,.145,4.62)
for(let i=0;i<10;i++)add('cone',cross.move(12.372+i*2.94,-.17),.416,.416,.797)
add('booth',cross.move(36.41,-2.49,-Math.PI/2),2.398,3.202,2.699)
line('estate',-384.335,141.88,-373.12,136.71,.716,1.992)
row(-419.65,144.075,-1.431,[2,1,0,-1,3,0])
row(-430.13,143.924,-1.45,[-1,4,0,1,2,-1])
row(-420.84,166.67,1.67,[2,4,-1,2,1,0,6,0,1,4])
row(-401.19,-153.361,.113,[1,-1,0,4,5,2,0])
row(-492.34,112.1,.094,[1,-1,0,4,5,2,-1,3,1,5])
planting(-475,-35.278,-394.76,-25.628,5.2,4)
planting(-476.829,-29.514,-399.632,-22.461,10.8,18)
planting(-395.04,-33.336,-383.33,-137.84,6.77,19)
planting(-381.49,33.881,-392.469,145.117,6.5,20)
planting(-401.399,58.853,-407.842,117.27,8.6,33)
planting(-415.036,160.445,-422.396,232.319,5.29,21)
planting(-412.936,101.106,-417.812,143.042,6.01,31)
planting(-551.593,-58.74,-548.714,-25.625,6.72,29)
planting(-559.852,5.18,-558.153,60.238,6.753,35)
planting(-489.228,9.46,-447.8,12.775,9.741,27)
planting(-524.454,107.081,-525.33,132.23,7.992,43)
planting(-122.412,81.773,-87.611,85.41,5.551,75)
planting(-123.613,31.177,-83.211,35.961,6.035,14)
planting(-112.468,89.758,-83.804,101.889,6.5,17)
planting(-48.897,82.502,-35.634,87.71,4.12,80)
planting(-43.1,33.173,-34.962,26.376,5.34,22)

const fields=[
  [make(-455.226,74.681,.0659),86.46,56.06],
  [make(-412.211,-81.576,-1.469),75.12,43.24],
  [make(-479.777,211.07,.0938),95.31,31.527],
  [make(301.739,-657.52,.989),54.52,30.137]
]
for(const [f,w] of fields)for(const side of [-1,1])for(const end of [-1,1]){
  add('goal',f.move(side*w*.426,end*2.949),.111,.108,2.123)
}
export function campusSolids(rect){
  for(const {f,w,h,d} of items)if(w)rect(f.x,f.z,f.u,f.v,w,d,h)
  for(const [,x,z] of campusTrees)rect(x,z,1,0,.359,.359,4.22)
}
export function campusFloor(m,signs,map){
  northGround(m,signs)
  for(const [f,w] of rows)m.floor(f,0,.047,0,w+3.4,7.091,0x96938f,'asphalt',FX.road,w/7,1)
  m.floor(juniorGate,0,.043,-10.63,30.45,21.317,0xbfbcc0,'pave',FX.paving,5,4)
  m.floor(juniorGate,0,.051,-7.916,9.972,18.816,0xe7c2b8,'pave',FX.paving,2,4)
  m.floor(middleGate,0,.049,-1.843,12.409,17.82,0xded2bf,'pave',FX.paving,3.2,3)
  for(const [f,w,d] of fields){
    m.floor(f,0,.031,0,w,d,0xe7c6a1,'sand',FX.ground,w/5,d/5)
    m.floor(f,0,.036,0,.089,d*.832,chalk)
    for(let s of [-1,1]){
      m.floor(f,s*w*.426,.037,0,.087,d*.843,chalk)
      m.floor(f,0,.037,s*d*.42,w*.852,.077,chalk)
      m.floor(f,s*(w*.426-8.53),.037,0,.079,17.231,chalk)
      for(let j of [-1,1])m.floor(f,s*(w*.426-4.265),.037,8.611*j,8.53,.079,chalk)
    }
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18
      m.floor(f.move(5.31*Math.sin(a),5.31*Math.cos(a),-a),0,.039,0,.947,.082,chalk)
    }
  }
  // Keep the pedestrian scramble clear of the continuous lane paint.
  m.floor(cross,0,.096,0,21.46,18.44,0xd0d0d7,'asphalt',FX.road,3.07,2.64)
  for(let s of [-1,1]){
    const p=cross.move(-3.1*s,s*29.4,s===1?0:Math.PI)
    m.floor(p,0,.077,0,5.896,27.422,0xdf766b,'asphalt',FX.road,1.179,5.48)
    for(const n of [-1,1]){
      markerFloor(m,p,n*1.46,-8.32,1.825,3.04,signs.school30)
      markerFloor(m,p,n*1.46,.497,2.397,8.266,signs.parkChild)
    }
    for(let i=-1;i<=1;i++)m.floor(p,2.913*i,.113,0,.105,27.122,i?gold:chalk)
    m.floor(cross,0,.11,s*5.56,15.902,.095,gold)
    m.floor(cross,6.2*s,.11,0,.102,14.68,gold)
    const gate=cross.move(8.59*s,0)
    m.floor(gate,0,.102,0,5.382,9.847,0xbeaba4,'asphalt',FX.road)
    m.floor(gate,0,.109,0,4.091,.137,gold)
    for(let b of [-1,1])m.floor(gate,0,.109,b*4.79,4.091,.126,gold)
  }
  for(const x of [-407.01,-355.04]){
    const a=make(x,.091*(x+382.2)+.8,.091)
    const f=a.move(0,x<-380?-5.09:5.09,x<-380?-Math.PI*.5:Math.PI*.5)
    for(let k=-1;k<=1;k++){
      markerFloor(m,f,3.347*k,0,2.182,3.778,signs.school30)
      markerFloor(m,f,3.347*k,9.81,2.433,8.21,signs.parkChild)
    }
  }
  for(const [x,z,u,v,name] of map.bus||[]){
    if(!name.startsWith('칠보고교'))continue
    const f=new Frame(x,z,u,v).move(0,-2.562)
    for(const side of [-1,1])m.floor(f,0,.092,side*1.426,19.191,.13,0x7db1c9)
    for(const side of [-1,1])m.floor(f,side*9.55,.092,0,.116,2.884,0x7db1c9)
  }
}
function markerFloor(m,f,x,z,w,d,sign){m.floor(f,x,.103,z,w,d,0xffffff,sign.key,FX.letter)}
function gate(m,f,extra,b){
  const {kind,name}=extra,col=kind===0?0x488bb9:kind===1?0xffc925:0xeee7d8
  const p=b.get(name)
  const leftHeight=kind===2?2.87:2.09
  for(const [x,h,w] of [[-5,leftHeight,kind===2?2.179:1.347],[5,4.886,2.759]]){
    m.box(f,x,0,0,w,h,1.523,0xddd7cc)
    m.box(f,x,.01,0,w+.005,.789,1.559,0x514e48)
    m.wall(f,x,.847,.777,w,h-.909,0xe2d9ca,null,FX.panel,2,h-.8)
    m.box(f,x,h-.084,0,w+.053,.107,1.58,0xbeb7ac)
    if(x>0&&p){
      m.wall(f,x,3.5,.799,w*.918,.659,0xffffff,p.schoolBadge.key,FX.local)
      if(p.plate)marker(m,f,x-.074,1.528,.786,.681,.32,p.plate)
      for(const a of [-1,1])m.box(f,x+a*(w*.5-.068),.881,.784,.063,h-.998,.06,col)
    }else if(p)marker(m,f,x,1.337,.787,1.124,.312,p.plate)
  }
  if(kind===0){
    m.box(f,-5,.03,.077,1.56,4.201,1.499,col)
    m.box(f,-.25,4.023,.064,10.423,.258,1.314,col)
    for(const j of [-1,1])m.box(f,-.55,4.106,.555*j,9.862,.08,.19,0x95c4db)
    m.box(f,3.614,3.833,.52,3.55,.535,.671,0x4574a2)
    if(p)marker(m,f,3.614,3.899,.87,3.113,.416,p.schoolBadge)
  }else if(kind===3){
    m.box(f,5,4.667,0,3.008,.368,1.679,0xf4e4d1)
    m.box(f,5,5.036,0,2.816,1.622,1.552,0xe3c596)
    m.box(f,5,6.619,0,3.138,.124,1.877,0xe4dcca)
    m.wall(f,5,5.103,.804,1.409,1.409,chalk,null,FX.clock)
    m.box(f,-5,.233,.01,1.472,3.344,1.606,0xb45d47)
    m.box(f,-5,3.571,.013,1.689,.151,1.721,0xe8dfcd)
    if(p)marker(m,f,-5,1.692,.842,1.297,.345,p.plate)
    for(let j=0;j<14;j++){
      const x=-4.53+j*.592
      const y=3.76+1.033*Math.sin(j*Math.PI/14)
      m.beam(f.point(x,y,.432),f.point(x+.602,3.76+1.033*Math.sin((j+1)*Math.PI/14),.432),.118,0x5b847b,.118,6)
      m.box(f,x,y+.087,.432,.051,.288,.05,metal)
    }
    m.box(f,-.78,3.797,.483,4.316,.584,.116,0xe2d1a4)
    if(p)marker(m,f,-.78,3.825,.548,4.171,.516,p.schoolBadge)
  }else if(kind===2){
    for(let i=0;i<6;i++){
      const a=4.686-.347*i,c=3.747+i*.654
      m.box(f,5,a,-c,.867,.377,.833,0xe3ded6)
    }
  }else{
    m.box(f,5,4.476,0,2.892,.241,1.619,0xe8be45)
    m.box(f,-5,1.843,.744,.966,.228,.228,iron)
  }
  // A folded stainless-steel concertina leaves a usable gap in the middle.
  for(const side of [-1,1])for(let j=0;j<8;j++){
    const x=side*(3.531-j*.131)
    m.beam(f.point(x,.121,-.159),f.point(x,1.421,-.159),.032,metal)
    m.beam(f.point(x,.121,.139),f.point(x,1.421,.139),.032,metal)
    m.box(f,x,1.398,-.036,.045,.048,.414,0xd3d5c8)
    m.beam(f.point(x,.251,.131),f.point(x+side*.45,1.066,.131),.018,metal)
    m.beam(f.point(x,1.066,.124),f.point(x+side*.45,.251,.124),.018,metal)
  }
}
function schoolFence(m,f,w,h,mode,extra,signs){
  const acoustic=mode==='acoustic',net=mode==='net',rail=mode==='rail',metallic=rail||acoustic
  const count=Math.ceil(w/(net?4.96:acoustic?3.23:rail?2.86:3.47)),width=w/count
  const c=extra===3?0x292831:acoustic?0xc8ab77:rail?0xa3adae:0x3d594c
  for(let i=0;i<=count;i++){
    const x=width*i-w*.5
    m.box(f,x,.052,0,acoustic?.144:.067,h,acoustic?.22:.073,c)
    if(!i)continue
    const q=x-width*.5
    if(rail){
      if(extra!==3&&i%2===0){
        for(const side of [-1,1])marker(m,side===1?f:f.move(0,0,Math.PI),q*side,.446,.055,1.198,.318,i%4?signs.safeSchool:signs.safeEnglish)
      }
      m.wall(f,x,.727,.043,.063,.118,0xfacf36)
    }else if(acoustic){
      const z=width-.066
      m.wall(f,q,.116,.057,z,.982,0xffffff,signs.mural.key,FX.local)
      m.wall(f,q,1.096,.007,z,3.13,0x3b3936,null,FX.mesh,z/.088,0)
      m.box(f,q,4.179,0,width,.087,.114,c)
      m.box(f,q,5.343,0,width,.079,.107,c)
      m.wall(f,q,4.22,.016,z,2.302,i%5?0xb09e75:0xa49a79,'street',FX.ribbon,1,2)
      if(i%4===2)for(let side of [-1,1]){
        m.beam(f.point(q+width*.35*side,2.54,.042),f.point(q,3.65,.042),.039,0x756548)
        m.beam(f.point(q+width*.35*side,2.54,.042),f.point(q,1.44,.042),.039,0x756548)
      }
    }else if(extra===2){
      m.wall(f,q,.012,.026,width,1.092,0xb49688,null,FX.brick,width/.237,14)
      m.box(f,x,.029,0,.184,h,.231,0x898884)
      m.box(f,q,.979,0,width,.079,.209,0xbcaea2)
    }else if(i%4===1&&!net){
      const sign=extra?i%3?signs.caution:signs.safeEnglish:signs.gateLane
      for(const side of [-1,1])marker(m,side===1?f:f.move(0,0,Math.PI),q*side,.561,.103,2.17,.641,sign)
    }
  }
  if(!metallic)for(const side of [-1,1]){
    m.wall(side>0?f:f.move(0,0,Math.PI),0,.14,.022,w,h-.19,net?0x386d50:0x48745f,null,FX.mesh,w/(net?.179:.114),net?(h-.19)/.179:0)
  }
  const girders=rail?[.249,.582,.921]:acoustic?[1.079,4.182,h-.074]:net?[.198,1.368,...h>3.51?[3.202]:[],h-.046]:[.293,1.163,h-.034]
  for(const a of girders)m.box(f,0,a,0,w+.018,.046,a===girders.at(-1)?.093:.064,c)
  if(acoustic)m.box(f,0,.045,0,w,1.045,.082,0x828583)
}
function umbrella(m,f,col){
  m.beam(f.point(0,.04,0),f.point(0,3.197,0),.069,0x9d8140,.047,7)
  m.lathe(f,[[2.57,2.031],[2.67,2.06],[2.879,1.193],[3.149,.154],[3.201,.04]],col,12)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    m.beam(f.point(0,2.13,0),f.point(1.952*Math.sin(a),2.607,1.952*Math.cos(a)),.023,0xcab467,.02,4)
  }
}
function post(m,f,h,signs,small){
  m.beam(f.point(0,0,0),f.point(0,h,0),.09,small?metal:0xffbb06,.078)
  const g=small?f.move(0,0,Math.PI/2):f.move(.573,0)
  const [w,a]=small?[1.397,.688]:[2.43,1.78]
  m.box(g,0,h-a-.095,0,w,a,.069,0xa69f91)
  for(const d of [-.22,.22])m.box(g,0,h-a*.5-.095+d, -.056,w*.89,.052,.045,metal)
  m.box(g,small?0:-.573,h-a-.13,-.089,.105,a+.085,.091,metal)
  marker(m,g,0,h-a-.091,.042,w-.013,a-.028,small?signs.caution:signs.schoolSign)
}
export function campusArt(m,signs,map,plans){
  northProps(m,signs)
  const byName=new Map(map.buildings.map((row,i)=>[row[3],plans.buildings[i]]))
  for(const {kind,f,w,h,extra} of items){
    if(kind==='gate')gate(m,f,extra,byName)
    if(['fence','net','acoustic','rail'].includes(kind))schoolFence(m,f,w,h,kind,extra,signs)
    if(kind==='shade')umbrella(m,f,extra?0xe3cc91:0xf8da3b)
    if(kind==='stencil'||kind==='panel')post(m,f,h,signs,kind==='panel')
    if(kind==='stub')m.lathe(f,[[.047,.097],[.66,.083],[.824,.083],[.867,.039]],iron,7)
    if(kind==='cone'){
      m.box(f,0,.084,0,.426,.058,.426,0xa24732)
      m.lathe(f,[[.133,.179],[.758,.034]],0xe56b35,9)
      m.lathe(f,[[.462,.109],[.621,.073]],0xe8e8df,9)
    }
    if(kind==='booth'){
      m.box(f,0,0,0,2.398,2.681,3.202,0xb59378)
      for(let i=0;i<4;i++){
        const g=f.move(0,0,Math.PI*.5*i)
        m.wall(g,0,.9,i%2?1.209:1.611,i%2?2.712:1.97,1.376,0x88bfd5,'street',FX.ribbon,3,1)
      }
      m.box(f,0,2.463,0,2.727,.317,3.479,0xe6d7c9)
    }
    if(kind==='estate'){
      m.box(f,0,.01,0,w,1.884,.62,0x9b7061)
      m.wall(f,0,.211,.324,w,1.562,0xb69886,null,FX.brick,w/.244,18)
      m.box(f,0,1.87,0,w+.219,.107,.744,light)
      marker(m,f,0,.662,.373,5.263,1.01,signs.chilbo8)
    }
  }
  for(const [f,w] of fields)for(const sign of [-1,1]){
    const g=f.move(w*.426*sign,0,sign>0?-Math.PI/2:Math.PI/2)
    for(const side of [-1,1]){
      m.box(g,2.949*side,.044,0,.106,2.147,.107,chalk)
      m.beam(g.point(2.949*side,.079,1.98),g.point(2.949*side,2.112,.39),.034,metal)
    }
    m.box(g,0,2.109,0,6.021,.116,.12,chalk)
    m.wall(g,0,.08,1.519,5.927,1.87,0xd8d8cd,null,FX.mesh,29,9)
  }
}

