import {campusCars,campusSolids} from './campus.js'
import {gameDayParking} from './plaza.js'
import {westFixtures,westItem,westPaint} from './westProps.js'
import {lgFurniture,lgPaint,lgItem} from './lgRoad.js'
import {Frame,FX,shade} from './mesh.js'
import {random,rad} from './space.js'

// The boulevard points 23 degrees north of east here. Coordinates below
// are along that alignment and perpendicular to it, in metres.
export const streetGrid=new Frame(0,0,Math.cos(23*rad),-Math.sin(23*rad))
const stone=0xb2b0a3,steel=0x92999b,rail=0x353b3f,cream=0xf0ede2,yellow=0xe6ab31,orange=0xd85525,red=0xc92f2d
const white=0xffffff
// Dedicated parking spaces copy the same orientation to the renderer,
// pedestrian collision map and the rigid-body contact solver.
export const carParks=[]
function bayRow(x,z,angle,spacing,ids){
  const axis=streetGrid.move(x,z,angle*rad)
  ids.forEach((id,i)=>{
    const spot=axis.move(i*spacing,0)
    const f=spot.move(.071*Math.cos(i*3),.142*Math.sin(i*2),i%5===3?Math.PI+.018:.024*Math.cos(i))
    carParks.push({spot,f,id,spacing})
  })
}
bayRow(106.6,189.73,180,-2.71,[0,1,4,-1,0,3,4,-1,1,0,3,2])
bayRow(106.41,174,0,2.64,[0,1,-1,4,2])
bayRow(132.91,174,0,2.67,[4,0,3,-1,1])
bayRow(106.62,179.29,-90,-2.67,[5,4,0])
bayRow(143.96,179.55,90,2.69,[3,-1,0,4,1])
const districtCars=[]
export function curbside(){
  const elements=[]
  const add=(kind,f,w,d,h,opt=0)=>elements.push({kind,f,w,d,h,opt})
  const place=(kind,u,v,w,d,h,angle=0,opt=0)=>add(kind,streetGrid.move(u,v,angle*rad),w,d,h,opt)
  for(const v of [194.764,203.66,212.55])place('column',142.74,v,1.158,1.174,3.91)
  for(const [x,z,w,a] of [[111.38,170.471,17.567,0],[138.71,170.472,16.592,0],[147.13,180.624,20.422,90],[102.44,181.09,21.566,90]]){
    place('wire',x,z,w,.091,1.483,a)
  }
  for(const [a,b,d,v] of [[113,117,0,169.612],[135.3,138.78,0,169.693],[106,129,0,192.959],[141.92,144.36,0,215.291],[121,130,0,215.58]]){
    place('hedge',(a+b)*.5,v,b-a,1.118,.842,d)
  }
  for(const [u,v] of [[147.47,191.92],[148.13,191.92],[148.79,191.92],[149.45,191.92]])place('pot',u,v,.631,.632,.844)
  place('notice',146.724,196.523,3.711,.517,1.989,-90)
  for(let j=0;j<6;j++)place('bollard',155.123+.014*j,187.11+2.493*j,.211,.21,.827)
  for(let j=0;j<5;j++)place('bollard',155.046+.014*j,169.7+2.454*j,.211,.21,.827)
  // Hedge openings correspond to trees, lamps, cycles and bus doors.
  for(const [from,to,v] of [
    [106.4,111.6,96.20],[117.2,120.7,96.36],[128.4,134.8,96.99],[138,146,97.18],
    [175,178.8,98.17],[180,185.1,98.21],[194.53,195.54,98.19],[204.48,205.47,98.19],
    [212.1,215.6,98.21],[221.32,224,97.98],
    [172.2,173.8,120.75],[177.2,184.1,120.79],[188.01,193.17,120.8],
    [197,205.01,120.85],[207.9,213.89,120.89],[219,223.21,120.93],
    [263.4,266.5,114.19],[269.6,273.01,114.23],[275.7,277.76,114.37],[279.31,287.51,114.58],
    [93,97.4,116.93],[82.96,87.74,115.82],[69.2,71.4,113.17],
  ])place('hedge',(from+to)*.5,v,to-from,1.033,.717)
  for(const [u,v] of [[184.12,94.45],[185.86,94.53],[214.07,94.78],[215.88,94.66],[137.54,95.78],[411.44,121.92]]){
    place('box',u,v,1.46,.786,1.42,180)
  }
  for(const [u,v] of [[170.99,93.48],[289.69,94.17],[176.46,123.33],[315.53,117.09],[417.75,88.25]]){
    place('hydrant',u,v,.44,.37,.992)
  }
  place('scooter',217.72,93.58,1.879,.621,1.23,-24)
  place('scooter',294.77,128.92,1.879,.621,1.23,156)
  place('scooter',118.62,90.4,1.879,.621,1.23,-31)
  for(const s of [-1,1])place('deck',192.85+s*3.685,84.143,4.337,.141,1.026)
  // Temporary subway fencing along the edge of the site. Retain a walkable
  // strip between it and the shopfronts, even beside the stop.
  place('works',245.73,93.635,7.13,.479,1.686,-10.45,1)
  place('works',265.88,91.517,6.142,.447,1.686,2.1,2)
  place('works',277.48,91.958,6.83,.468,1.686,2.1)
  place('works',355.03,85.871,45,.907,2.445,0,3)
  for(let k=0;k<12;k++)place('divider',325+k*2.138,90.182,2.069,.511,.881,-.7,k%2)
  for(let k=0;k<6;k++)place('divider',257.2+k*2.098,115.359,2.069,.511,.881,2.2,k%2)
  for(const [a,b,d,v] of [[132,147,-.02,108.534],[168,189,.11,109.36],[190,218,.11,109.4]]){
    place('median',(a+b)*.5,v,b-a,.14,.882,d)
  }
  for(const [x,z,X,Z] of [[246.4,14.3,277.8,-6.5],[277.8,-6.5,299,-14.6],[299,-14.6,305.63,-17.38]]){
    const d=Math.hypot(X-x,Z-z)
    const f=new Frame(x,z,(X-x)/d,(Z-z)/d)
    for(let k=.893;k<d;k+=2.49)add('bollard',f.move(k,0),.218,.218,.856)
  }
  westFixtures(add)
  districtCars.length=0
  lgFurniture(add,districtCars)
  return elements
}
const list=curbside()
carParks.push(...campusCars,...districtCars,...gameDayParking)
export function blockFixtures(rectangle){
  campusSolids(rectangle)
  for(const {f,id} of carParks)if(id>=0)rectangle(f.x,f.z,f.u,f.v,1.906,4.517,id===1||id===4?1.812:1.539)
  for(const {kind,f,w,d,h} of list){
    if(w*d>0&&h>0){
      rectangle(f.x,f.z,f.u,f.v,w,d,h)
    }
  }
}

function hedge(m,f,w,d,h,seed){
  const amount=Math.ceil(w/.718)
  const color=[0x779238,0x517934,0x668732,0x92a63f][seed%4]
  m.box(f,0,.05,0,w,.127,d,0xbabbb8,0x4b4331)
  for(const a of [-1,1])m.wall(f.move(0,0,a<0?Math.PI:0),0,.174,d*.407,w-.06,h-.227,shade(color,1.28),'lawn',FX.ground,w/.69,1)
  m.floor(f,0,h-.112,0,w-.1,d*.789,shade(color,1.95),'lawn',FX.ground,w/.792,1)
  const rand=random(17*seed+378)
  for(let i=0;i<amount;i++){
    const x=w*((i+.5)/amount-.5),top=h+.022+rand()*.081
    const c=shade(color,.98+.25*rand())
    for(const a of [-1,1]){
      const u=f.move(x,a*.415,a<0?Math.PI:0)
      m.wall(u,0,.137,.016,.968,top-.084,c,'foliage',FX.leaf)
    }
    m.floor(f,x,top-.063,.007,.937,.99,c,'foliage',FX.leaf)
    const frame=f.move(x,0,1.57+rand()*.16)
    m.wall(frame,0,.162,0,.968,top-.022,c,'foliage',FX.leaf)
  }
}
function cabinet(m,f,w,d,h,seed){
  const c=seed%3===0?0xc7cebf:0xe8e6dc
  m.box(f,0,.067,0,w+.121,.172,d+.117,0xb2b3ac)
  m.box(f,0,.239,0,w,h-.216,d,c)
  m.box(f,0,h-.028,0,w+.074,.056,d+.079,0xb9bdb8,c)
  for(const s of [-1,1]){
    const a=f.move(0,0,s<0?Math.PI:0)
    for(const q of [-1,1]){
      const x=q*w*.248
      m.box(a,x,.361,d*.5,w*.475,h-.445,.023,0x898c89)
      m.wall(a,x,.374,d*.5+.014,w*.47-.017,h-.473,c)
      m.box(a,q*.064,.698,d*.5+.026,.026,.159,.036,rail)
      for(let k=0;k<6;k++)m.wall(a,x,.456+.027*k,d*.5+.018,.496,.014,0x919690)
    }
    m.wall(a,-.348,1.014,d*.5+.023,.201,.116,0xe9bb5f)
    m.wall(a,.257,1.122,d*.5+.021,.268,.068,0x2b655e)
    for(let k=0;k<2;k++)m.wall(a,.256,1.144-.014*k,d*.5+.025,.153,.008,cream)
  }
}
function hydrant(m,f){
  m.lathe(f,[[.065,.195],[.136,.198],[.15,.114],[.284,.118],[.308,.154],[.357,.154],[.359,.111],[.792,.12],[.798,.159],[.844,.156],[.976,.068],[.987,.001]],red,12)
  m.beam(f.point(-.254,.609,0),f.point(.254,.609,0),.084,red,.084,10)
  for(const s of [-1,1])m.beam(f.point(.191*s,.609,0),f.point(.267*s,.609,0),.104,0xa98954,.095,8)
  m.lathe(f,[[.419,.114],[.483,.114]],cream,12)
}
function median(m,f,w){
  const n=Math.round(w/2.27)
  for(let i=0;i<=n;i++){
    const a=w*(i/n-.5)
    m.box(f,a,.079,0,.094,.82,.118,rail)
    m.box(f,a,.727,0,.105,.071,.124,yellow)
    m.box(f,a,.871,0,.097,.057,.121,0xe4c478)
  }
  for(const y of [.248,.661])m.box(f,0,y,0,w,.037,.061,rail)
}
function works(m,f,w,h,opt,signs){
  const n=Math.round(w/1.45),d=w/n
  const concrete=opt===3?0x87999c:0x839084
  m.box(f,0,.068,0,w,.268,.443,0x626763)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*d
    m.box(f,x,.266,0,d-.021,h-.296,.097,shade(concrete,i%3===0?1:.933))
    m.box(f,x-d*.5,.23,0,.064,h-.224,.146,0xbac0b8)
    for(const s of [-1,1]){
      const a=f.move(x,0,s===1?0:Math.PI)
      for(let j=0;j<4;j++){
        const u=d*(-.45+j*.258)
        m.quad(a.point(u-.055,.093,.226),a.point(u+.12,.093,.226),a.point(u+.24,.301,.226),a.point(u+.065,.301,.226),null,yellow)
      }
      m.wall(a,0,.445,.054,d-.158,.092,0xf2f0e4)
      m.wall(a,0,h-.238,.054,d-.09,.149,opt===3?0x3a8db1:0x455455)
    }
  }
  m.box(f,0,h-.078,0,w+.069,.09,.197,0xb5c5bc)
  if(opt)for(const s of [-1,1]){
    const side=f.move(0,0,s===1?0:Math.PI)
    m.wall(side,0,h*.396,.082,opt===3?4.296:2.087,opt===3?.909:.637,0xffffff,opt===2?signs.work.key:signs.train.key,FX.local)
  }
}

function divider(m,f,w,opt){
  const c=opt===1?0xe35a37:0xeeeadb
  m.box(f,0,.078,0,w,.189,.522,c)
  m.box(f,0,.268,0,w,.611,.203,c)
  for(const s of [-1,1]){
    const a=f.move(0,0,s===1?0:Math.PI)
    m.quad(a.point(-w/2,.267,.26),a.point(w/2,.267,.26),a.point(w/2,.48,.103),a.point(-w/2,.48,.103),null,c)
    m.wall(a,0,.634,.106,w-.56,.143,opt?cream:orange)
    for(const u of [-.638,0,.638])m.box(a,u,.089,.149,.174,.481,.192,c)
  }
}
function scooter(m,f){
  const tire=0x1b1a1b,black=0x292b2e,silver=0xa9acb2,chrome=0x747883
  for(const x of [-.633,.652]){
    m.beam(f.point(x,.335,-.074),f.point(x,.335,.074),.265,tire,.265,22)
    for(const s of [-1,1]){
      m.beam(f.point(x,.335,.073*s),f.point(x,.335,.083*s),.176,silver,.176,16)
      m.beam(f.point(x,.335,.084*s),f.point(x,.335,.089*s),.139,black,.136,14)
      for(let i=0;i<5;i++)m.beam(f.point(x,.335,.094*s),f.point(x+.143*Math.sin(i*1.2566),.335+.143*Math.cos(i*1.2566),.093*s),.008,chrome)
    }
  }
  m.box(f,0,.324,0,.937,.083,.416,black)
  m.oval(f,-.421,.544,0,.864,.385,.526,black,12,6,FX.metal)
  m.oval(f,-.358,.778,0,.862,.154,.455,tire,12,6)
  m.oval(f,.539,.631,0,.318,.751,.43,black,12,6)
  for(const q of [-1,1]){
    m.beam(f.point(.654,.316,q*.104),f.point(.421,1.036,q*.104),.036,silver)
    m.beam(f.point(.431,1.011,q*.048),f.point(.32,1.032,q*.369),.027,black)
    m.beam(f.point(.38,1.039,q*.251),f.point(.355,1.249,q*.331),.011,chrome)
    m.oval(f,.353,1.267,q*.342,.062,.108,.152,black,8,4)
    m.beam(f.point(-.656,.319,q*.164),f.point(-.289,.629,q*.168),.042,chrome)
  }
  m.beam(f.point(-.127,.354,.025),f.point(-.286,.066,.157),.018,chrome)
  m.oval(f,.482,1.022,0,.204,.168,.401,black,10,5)
  m.oval(f,.554,1.031,0,.098,.119,.291,0xdfe3dc,8,4)
  m.box(f,-.722,.872,0,.507,.344,.479,black)
  m.box(f,-.722,1.196,0,.523,.061,.482,0x262429)
  m.box(f,-.986,1.065,0,.024,.062,.396,0xd7402a)
}
function asphaltDetails(m){
  const seed=random(236184)
  const white=0xe7e5dc
  // Patch seams, lane arrows and repair collars are drawn on the roadway
  // inside the paint, without displacing the crossing and signal geometry.
  for(const [a,b] of [[168,217],[321,391],[497,557]]){
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const off=(j+.5)*3.4*s,u=s>0?b-5:a+5,v=a===168?109.37:a===321?103.04:108.45
        const f=streetGrid.move(u,v+off,s<0?Math.PI:0)
        m.floor(f,-.77,.088,0,3.548,.212,white)
        const point=(u,v)=>f.point(u,.089,v)
        m.quad(point(.78,-.63),point(2.267,-.056),point(2.267,.056),point(.78,.63),null,white)
        if(j===2||j===0){
          const k=j===2?1:-1
          m.floor(f,-.53,.088,k*.355,.222,.736,white)
          m.quad(point(-.943,k*.644),point(-.59,k*1.189),point(-.483,k*1.189),point(-.122,k*.644),null,white)
        }
        for(let k=0;k<2;k++){
          const c=streetGrid.move(a+seed()*(b-a),v+off+(k%2?.88:-.88))
          m.floor(c,0,.075,0,1.366+seed()*6,.58+seed()*.424,0xa1a2a2,'asphalt',FX.road,1,.25)
        }
      }
    }
  }
  for(const [u,v,r] of [[195.7,104.23,.327],[218.22,107.5,.411],[169.87,90.48,.338],[198.42,89.83,.379],[208.3,94.68,.424],[224.67,92.19,.305],[237.6,90.2,.313],[247.86,123.91,.411],[124.83,103.36,.4]]){
    const f=streetGrid.move(u,v)
    const y=v<99||v>120?.069:.094
    m.lathe(f,[[y,r+.076],[y+.004,r+.046],[y+.008,.001]],0x454948,22)
    m.lathe(f,[[y+.009,r],[y+.012,.001]],0x606259,24)
    for(let j=-5;j<=5;j++){
      const x=j*r/6
      m.floor(f,0,y+.014,x,2*Math.sqrt(r*r-x*x),.012,rail)
      m.floor(f,x,y+.016,0,.011,2*Math.sqrt(r*r-x*x),rail)
    }
  }
}
function hallSquare(m,signs){
  const base=streetGrid.move(124.728,181.738)
  m.floor(base,0,.052,0,45.148,22.55,0xcec9bd,'asphalt',FX.road,7,4)
  for(const {spot,spacing} of carParks){
    for(const s of [-1,1]){
      m.floor(spot,spacing*.5*s,.064,0,.086,5.074,cream)
      m.box(spot,s*.733,.066,-1.754,.704,.107,.134,rail)
      m.wall(spot,s*.733,.097,-1.681,.333,.056,yellow)
    }
    m.floor(spot,0,.064,-2.501,spacing+.052,.083,cream)
  }
  const view=base.move(-5.368,-11.33,Math.PI)
  m.wall(view,0,.57,.057,1.553,.69,0xffffff,signs.visitors.key,FX.local)
  const board=base.move(13.39,-11.372,Math.PI)
  m.wall(board,0,.588,.076,3.463,.64,0xffffff,signs.visitors.key,FX.local)
  m.floor(streetGrid,146.981,.061,203.662,7.622,19.625,0xdcdad8,'pave',FX.paving,2.07,5.8)
  m.floor(streetGrid,146.936,.076,203.659,3.596,3.128,0x819469,'lawn',FX.ground,1.89,1.8)
  m.floor(streetGrid,146.959,.081,199.436,9.52,.319,white,'tactile',FX.tactile,30,1)
  // School zone and the striped speed table between the two crossings.
  const f=streetGrid.move(155.105,183.41,-.0056)
  for(const q of [-1,1]){
    m.floor(f,q*3.141,.086,5.21,.151,49.701,0xf4b835)
    const z=q===-1?13.14:-10.57
    const g=f.move(q*1.649,z,q===-1?0:Math.PI)
    m.floor(g,0,.094,1.544,2.219,5.426,white,signs.parkChild.key,FX.local)
    m.floor(g,0,.095,-3.389,1.852,2.537,white,'road30')
  }
  m.floor(f,0,.091,0,5.94,3.038,0xf6f3de)
  for(let i=0;i<8;i++){
    const x=-2.921+i*.659
    const pt=(a,z)=>f.point(a,.098,z)
    m.quad(pt(x,.0+1.513),pt(x+.345,1.513),pt(x+1.224,-1.513),pt(x+.869,-1.513),null,0xf2b825)
  }
  for(let i=0;i<7;i++)m.floor(f,i*.918-2.756,.096,-17.201,.453,3.408,0xedbc52)
}
function hallItems(m,f,kind,w,d,h,signs){
  const green=0x4c8161
  if(kind==='wire'){
    const cnt=Math.ceil(w/2.54)
    for(let j=0;j<=cnt;j++)m.box(f,w*(j/cnt-.5),.036,0,.071,h,.067,green)
    for(let j=0;j<9;j++)m.wall(f,0,.198+j*.154,0,w,.013,green)
    for(let j=0;j<w/.109;j++)m.wall(f,j*.109-w/2,.168,0,.012,h-.182,green)
    m.box(f,0,h-.068,0,w,.044,.048,green)
  }
  if(kind==='notice'){
    m.box(f,0,.787,0,w,1.291,d*.5,0x4c5752)
    m.box(f,0,h,.03,w+.226,.107,d,0x394e43)
    for(const q of [-1,1])m.box(f,q*(w*.5-.051),.039,0,.094,1.952,.165,0x546459)
    for(let i=0;i<5;i++)m.wall(f,(i-2)*.694,.943,d*.269,.661,1.006,white,'ad'+i,FX.sign)
    m.wall(f,0,1.978,d*.57,1.36,.195,white,signs.center.key,FX.local)
  }
  if(kind==='pot'){
    m.lathe(f,[[.067,.176],[.46,.277],[.41,.259],[.423,.007]],0x975d39,10)
    m.oval(f,0,.66,0,.597,.529,.551,0x668548,6,4)
    for(let j=0;j<4;j++)m.wall(f.move(0,0,j*.869),0,.391,0,.699,.561,0x80a748,'foliage',FX.leaf)
  }
}
export function boulevardStreet(m,signs){
  for(const [i,{f,w,d,h,kind,opt}] of list.entries()){
    if(kind==='wire'||kind==='notice'||kind==='pot')hallItems(m,f,kind,w,d,h,signs)
    westItem(m,f,kind,opt)
    lgItem(m,f,kind,w,h,opt,signs,d)
    if(kind==='hedge')hedge(m,f,w,d,h,i)
    if(kind==='hydrant')hydrant(m,f)
    if(kind==='median')median(m,f,w)
    if(kind==='scooter')scooter(m,f)
    if(kind==='box')cabinet(m,f,w,d,h,i)
    if(kind==='works')works(m,f,w,h,opt,signs)
    if(kind==='divider')divider(m,f,w,opt)
    if(kind==='bollard'){
      m.lathe(f,[[.078,.159],[.126,.149],[.16,.079],[.815,.063],[.842,.041],[.843,.001]],orange,8)
      for(const y of [.398,.572,.738])m.lathe(f,[[y,.078],[y+.053,.076]],cream,8)
    }
  }
  hallSquare(m,signs)
  asphaltDetails(m)
  westPaint(m)
  lgPaint(m,signs)
}

