import {Frame,FX,shade} from './mesh.js'
import {Track,TAU,random,rad} from './space.js'
import {cx,cz,ringPoint} from './lgRoutes.js'
import {elevation,lgBank} from './terrain.js'
const ring=new Frame(cx,cz)
const chalk=0xf1eee7,steel=0x4d5453,iron=0x303a3c,orange=0xf6b732,curb=0xc2c2be
const mall=new Frame(lgBank.x,lgBank.z,lgBank.u,lgBank.v)
// Eight steps climb the planted bank from the pavement beside the bus
// shelter to the car park. The crest of the bank runs along the front and
// turns in towards the arcade north-west of the steps, as the road does.
const flight={x:-.5,width:3.6,risers:8}
const crest=a=>lgBank.top-Math.max(0,a-3)*.2331
const towardSchool=new Track([[-1047,35],[-1050,53.5],[-1073,150.4],[-1076.3,184.5],[-1069.9,228.2],[-1064.3,249.2],[-1030.6,382.1]])
const station=d=>new Frame(...towardSchool.at(d))

export function lgFurniture(add,parking){
  // The bed is maintained as an open annulus. Its kerb is low enough to
  // step onto, and the hedge and trunk both block the camera and people.
  add('trunk',ring,.627,.627,7.8)
  for(let i=0;i<28;i++){
    const a=TAU*i/28,dx=Math.cos(a),dz=Math.sin(a)
    add('roundHedge',new Frame(cx+3.824*dx,cz+3.824*dz,-dz,dx),.913,1.438,.854)
  }
  for(const side of [-1,1]){
    for(const [start,end] of [[16,27.2],[35.4,56],[71,84],[92,110.8],[119,133.6],[147,156],[165,191],[202,213],[231,260]]){
      if(side<0&&start>136)continue
      const f=station((start+end)*.5)
      add('schoolRail',f.move(0,side*10.55),end-start,.076,1.058)
    }
  }
  for(const [a,b] of [[14,25],[36,58.5],[64,112.6],[116,172],[181,225],[237,260],[270,324]]){
    for(let i=a;i<b-.166;i+=7.05){
      const w=Math.min(b-i,7.05)
      add('gardenRail',station(i+w*.5),w,2.32,1.17,i)
    }
    for(let t=a+4.11;t<b-1;t+=19.375)add('avenueTree',station(t),.335,.335,6.17,t)
  }
  for(const s of [-1,1]){
    add('schoolLimit',station(45.4).move(0,s*10.835,s>0?-Math.PI/2:Math.PI/2),.101,.101,4.45)
  }
  // Shrubs cover the bank from behind its crest down to the pavement, and
  // go round its south-east corner. The steps and cheek walls stay clear.
  const open=flight.width*.5+.32
  for(const [from,to] of [[-18.5,flight.x-open],[flight.x+open,21]]){
    const count=Math.ceil((to-from)/1.9),size=(to-from)/count
    for(let i=0;i<count;i++){
      const a=from+(i+.5)*size,turned=a>3
      const back=crest(a)-1.25,front=crest(a)+(turned?1.64:lgBank.run)+.3
      add('bankShrub',mall.move(a,(back+front)*.5,turned?-.229:0),size+.06,front-back,1.35,i)
    }
  }
  for(let i=0;i<3;i++){
    const t=(i+.5)*2.13,depth=lgBank.run+1.55
    add('bankShrub',mall.move(-18.4-.64*t-.768*.725,lgBank.top-.768*t+.64*.725,.876),2.19,depth,1.35,i+40)
  }
  for(const side of [-1,1])add('cheek',mall.move(flight.x+side*(flight.width*.5+.13),lgBank.top+lgBank.run*.5,Math.PI/2),lgBank.run+.5,.26,.48)
  add('stairRail',mall.move(flight.x,lgBank.top+lgBank.run*.5,Math.PI/2),lgBank.run+.3,0,.92)
  // Keep the staircase axis and the centre entrance open.
  for(const [i,id] of [4,1,-1,0,3,0,-1,-1,-1,2,4,-1,0,3].entries()){
    const spot=mall.move((i-6.88)*2.616,15.281)
    const f=spot.move(-.042*Math.cos(i),.114*Math.sin(i),i%3===1?.027:Math.PI+.022*Math.cos(i))
    parking.push({spot,f,id,spacing:2.616,lg:true})
  }
  const bank=new Frame(-1068.9,80.14,-.231,.97295)
  for(const q of [-1,1])add('churchFence',bank.move(q*9.09,.5),12.56,.235,1.597)
  const reg=new Frame(-1083.85,-19.84,.932,.3624)
  for(let i=-2;i<=2;i++)add('bollard',reg.move(i*2.158,1.225),.215,.215,.849)
  for(const [x,z,a] of [[-1032.42,9.37,26],[-1067.9,-7.95,107],[-1033.19,-29.949,239]])add('circlePost',new Frame(x,z).move(0,0,a*rad),.124,.124,3.84)
}
function tuft(m,p,size,c,rot=.1){
  const [x,y,z]=p
  const f=new Frame(x,z,Math.cos(rot),Math.sin(rot))
  for(let t=0;t<3;t++){
    const a=f.move(0,.011,t*Math.PI/3)
    const r=size*.5,h=size*(t===0?.18:.213)
    m.quad(a.point(-r,y-h,.088),a.point(r,y-h,.088),a.point(r,y+h,-r*.488),a.point(-r,y+h,-r*.488),a.normal(0,.798,.602),c,'foliage',FX.leaf)
  }
  m.floor(f,0,y+.041,0,size,size*.818,c,'foliage',FX.leaf)
}
function pine(m){
  const rng=random(2824),brown=0x98735d
  const span=(a,b,h,k=h*.729)=>m.beam(a,b,h,brown,k,7,'bark',FX.bark)
  let last=ring.point(0,.224,0)
  for(const [x,y,z,r,t] of [[.126,1.93,.255,.326,.277],[-.322,3.827,-.06,.279,.226],[-.447,5.29,-.227,.225,.211],[.35,7.79,-.136,.214,.131],[1.038,9.507,-.081,.136,.065],[1.691,10.345,-.441,.068,.037]]){
    const b=ring.point(x,y,z)
    span(last,b,r,t);last=b
  }
  // Uneven, tiered, windswept crown, with forks below each pad.
  for(let k=0;k<11;k++){
    const a=k*2.38-.667,f=ring.move(0,0,a)
    const y=3.514+k*.523,w=2.214+1.714*Math.sin(k*.388)
    const start=ring.point(y<6?-.328:y*.391-2.633,y,-.112)
    const elbow=f.point(w*.39,y+.512+rng(),.209)
    const next=f.point(w*.737,y+1.534,-.207)
    span(start,elbow,k<7?.121:.071,.073)
    span(elbow,next,.086,.047)
    for(const s of [-1,0,1]){
      const tip=f.point(w*(s===1?.813:1),y+1.894+rng()*.656,s*(.81+rng()*.48))
      span(next,tip,.047,.015)
      tuft(m,tip,1.783+rng()*.867,s===0?0x36713f:0x306939,a+rng())
      const p=[tip[0]+.387,tip[1]+.362,tip[2]+.091]
      tuft(m,p,.872+.55*rng(),0x547b4a,rng()*2)
    }
  }
  tuft(m,last,2.568,0x3e7246)
}
function island(m){
  const loop=r=>Array.from({length:65},(_,i)=>ringPoint(r,i*360/64))
  m.poly(loop(18.21).slice(0,-1),.079,0xd0d0d7,'asphalt',FX.road,7)
  m.ribbon(loop(10.286),0,.167,.112,orange)
  m.ribbon(loop(9.158),0,2.116,.106,0xa8aaa5,'pave',FX.paving,2.328)
  m.lathe(ring,[[.094,8.14],[.284,8.14],[.301,7.886]],curb,64)
  m.poly(loop(7.902).slice(0,-1),.291,0xccdf9a,'lawn',FX.ground,4.515)
  for(let j=0;j<48;j++){
    const a=j*TAU/48
    m.box(ring.move(0,0,a),0,.147,8.153,.102,.086,.045,j%3?0xd4ccc4:orange)
  }
  for(const [x,z,w,h] of [[2.71,5,.8,.68],[3.581,5.11,.72,.41],[-5.2,2.4,.79,.39],[-.81,5.29,.89,.46]]){
    m.oval(ring,x,.238,z,w,h,.614,0x86807b,7,4,FX.rock)
  }
  for(let i=0;i<25;i++){
    const a=i/25*TAU
    m.floor(ring.move(0,0,a),0,.094,13.877,1.68,.151,chalk)
  }
  // Low, planted splitter islands on each of the two wide approaches.
  for(const p of [
    [[-1050.78,12.18],[-1045.33,12.493],[-1045.464,30.98],[-1047.818,33.11],[-1048.64,30.89]],
    [[-1030.36,-16.09],[-1022.68,-19.353],[-1010.34,-19.592],[-1012.51,-17.76],[-1028.68,-14.49]]]){
    m.poly(p,.156,0xcfe29c,'lawn',FX.ground,3.59)
    m.ribbon([...p,p[0]],0,.229,.18,curb)
    for(let i=0;i<p.length;i++){
      const [ax,az]=p[i],[bx,bz]=p[(i+1)%p.length]
      const d=Math.hypot(ax-bx,az-bz)
      m.box(new Frame((ax+bx)*.5,(az+bz)*.5,(bx-ax)/d,(bz-az)/d),0,.068,0,d,.105,.173,curb)
    }
  }
  pine(m)
}

function fence(m,f,w,church){
  const c=church?0xe4ded2:iron
  const height=church?1.631:1.12,base=church?.806:.118
  const posts=Math.ceil(w/(church?1.85:2.65)),size=w/posts
  if(church)m.box(f,0,0,0,w,.831,.279,0x998d84,groutColour)
  for(let i=0;i<=posts;i++){
    const x=-w*.5+size*i
    m.box(f,x,base,0,.089,height-base,.089,c)
    if(!church)m.wall(f,x,.852,.054,.094,.074,0xeeb266)
    if(church&&i){
      for(let j=1;j<=8;j++){
        const u=x-j*size/9
        m.box(f,u,.839,0,.035,.708+.058*Math.cos(j*.867),.035,c)
      }
    }
  }
  for(const y of church?[.94,1.479,1.553]:[.385,.698,1.073])m.box(f,0,y,0,w+.04,.041,.056,c)
}
const groutColour=0xc4b8ad
function speedPost(m,f,limit,signs){
  const h=limit?3.701:3.211
  m.lathe(f,[[0,.082],[.164,.108],[.316,.049],[h,.049]],0x9ea3a1,6)
  m.oval(f,0,h,.046,1.007,1.007,.083,limit?0xb73028:0x1a67b1,14,8)
  m.wall(f,0,h-.338,.086,.678,.678,0xffffff,(limit?signs.school30:signs.round).key,FX.local)
  if(limit){
    m.box(f,0,2.131,.056,1.477,.55,.054,0xdda63b)
    m.wall(f,0,2.153,.085,1.426,.49,0xffffff,signs.parkChild.key,FX.local)
  }
}
export function lgItem(m,f,kind,w,h,n,signs,d){
  if(kind==='bankShrub'){
    // A dark core keeps the bank from showing through; the leaves on top
    // and at the front are loose clumps, so the mass has no flat faces.
    const rand=random(811+n*37),greens=[0x4d7a35,0x5b8638,0x456f33,0x6a913c]
    m.box(f,0,.02,0,w,h-.45,d-.6,0x3c5a2d)
    const deep=Math.round(d/.95)
    for(let j=0;j<deep;j++)for(const i of [-1,1]){
      const x=i*w*.25+(rand()-.5)*.3,z=((j+.5)/deep-.5)*d+(rand()-.5)*.25
      tuft(m,f.point(x,h-.4+rand()*.32,z),1.3+rand()*.5,greens[(j+n+(i>0))%4],rand()*3)
    }
    for(const i of [-1,1])for(const z of [d*.5-.2,-d*.5+.2]){
      tuft(m,f.point(i*w*.25+(rand()-.5)*.3,.5+rand()*.2,z),1.25+rand()*.3,greens[(n+(i>0)+(z>0))%4],rand()*3)
    }
  }
  if(kind==='cheek')m.box(f,0,-.12,0,w,h+.12,.26,0xb4b2a9,0xc8c6bd)
  if(kind==='stairRail'){
    const tube=0xb7bdc0,end=w*.5-.12
    for(const x of [-end,0,end])m.beam(f.point(x,0,0),f.point(x,h,0),.024,tube,.024,6)
    for(const y of [h,h*.55])m.beam(f.point(-end,y,0),f.point(end,y,0),.024,tube,.024,6)
  }
  if(kind==='gardenRail'){
    m.box(f,0,.076,0,w+.014,.176,2.336,curb,0x70716a)
    const count=Math.ceil(w/.954)
    for(let i=0;i<count;i++){
      const x=((i+.5)/count-.5)*w
      m.floor(f,x,.729,.023,w/count+.33,1.916,0x7ca14d,'lawn',FX.ground)
      for(const k of [-1,1]){
        m.wall(f.move(x,.884*k,k>0?0:Math.PI),0,.227,.057,w/count+.513,.635,0x608940,'foliage',FX.leaf)
        m.wall(f.move(x,.314*k,1.411),0,.241,.061,1.395,.71,0x709b43,'foliage',FX.leaf)
      }
    }
    fence(m,f,w,false)
    for(const k of [-1,1])m.floor(f,0,.097,k*1.306,w,.125,orange)
  }
  if(kind==='avenueTree'){
    m.beam(f.point(0,.203,0),f.point(.089,4.352,.036),.162,0xae9783,.096,8,'bark',FX.bark)
    for(let i=0;i<5;i++){
      const a=i*2.399+n,point=f.point(Math.cos(a)*1.171,3.846+i*.424,Math.sin(a)*1.103)
      m.beam(f.point(0,1.957+i*.254,0),point,.08,0x68554b,.038,5)
      tuft(m,point,3.331,0x628b42,a)
    }
    tuft(m,f.point(.061,5.714,.027),3.84,0x67a54d,n)
  }
  if(kind==='schoolLimit'||kind==='circlePost')speedPost(m,f,kind==='schoolLimit',signs)
  if(kind==='roundHedge'){
    const c=0x5d813c
    m.box(f,0,.351,0,.933,.592,1.312,0x56713b)
    for(const s of [-1,1]){
      const x=f.move(0,.652*s,s>0?0:Math.PI)
      m.wall(x,0,.264,.11,1.627,.679,c,'foliage',FX.leaf)
      m.wall(x,0,.311,.042,1.378,.617,shade(c,1.55),'lawn',FX.ground)
    }
    m.floor(f,0,.965,0,1.306,1.327,shade(c,1.682),'lawn',FX.ground)
    m.floor(f,0,.985,0,1.622,1.571,0x7aa247,'foliage',FX.leaf)
  }
  if(kind==='churchFence'||kind==='schoolRail')fence(m,f,w,kind==='churchFence')
}
export function lgPaint(m,signs){
  island(m)
  // Rejoin asphalt across both trumpet mouths, leaving the islands exposed.
  for(const p of [
    [[-1058.84,36.94],[-1057.968,28.62],[-1052.57,22.74],[-1043.04,23.05],[-1036.78,29.53],[-1037.237,36.88]],
    [[-1038.42,-25.977],[-1028.29,-28.821],[-1008.31,-28.98],[-1007.71,-8.363],[-1025.43,-8.646],[-1036.96,-4.848]],
    [[-1060.76,-25.24],[-1053.52,-26.828],[-1048.95,-27.481],[-1038.2,-26.2],[-1035.72,-21.12],[-1051.3,-17.39]],
    [[-1040.51,11.996],[-1036.741,-7.38],[-1028.33,-9.28],[-1030.03,-4.1],[-1035.939,7.873],[-1036.3,19.12]]
  ])m.poly(p,.078,0xd0d0d7,'asphalt',FX.road,7)
  const centre=new Frame(-1084.142,-19.481,.932,.3624)
  for(const s of [-1,1])m.floor(centre,1.689,.109,s*1.224,23.672,.143,orange)
  for(let j=-3;j<6;j++)m.floor(centre.move(j*2.332,0,.647),0,.108,0,3.832,.144,chalk)
  // Blue pull-in marks on the road in front of the bus shelter.
  const stop=new Frame(-1065.22,7.31,.602,.7986)
  for(const q of [-1,1])m.floor(stop,0,.111,-4.425+q*1.575,11.683,.143,0x6aafc6)
  for(const n of [-1,1]){
    for(const x of [61.014,128.46,216.32])for(const u of [3.591,7.838]){
      const p=station(x).move(0,n*u,-n*Math.PI/2)
      m.floor(p,0,.097,0,2.158,4.315,0xffffff,signs.school30.key,FX.local)
    }
    const f=station(30.19).move(0,n*5.68)
    m.floor(f,0,.103,0,3.61,8.526,0xe5d29a)
    for(let j=-6;j<=6;j++){
      const d=j*.836
      const l=Math.max(-4.251,d-1.762),r=Math.min(4.251,d+1.762)
      const pos=z=>f.point(z-d,.109,z)
      const shift=z=>f.point(z-d+.412,.109,z)
      m.quad(pos(l),shift(l),shift(r),pos(r),[0,1,0],j%2?chalk:0xebba49)
    }
  }
}
// The floors in front of the arcade cross the bank's lattice in the terrain.
// They are kept apart from the street furniture so that they are split on
// its lines with the rest of the ground.
export function lgGround(m){
  m.floor(mall,0,.051,15.1,39.2,7.744,0xd4d3ca,'asphalt',FX.road,6.552,1.322)
  m.floor(mall,0,.043,6.63,42.804,11.34,0xe5e3db,'pave',FX.paving,7,2.1)
  // The pavement reaches from the kerb back to the foot of the bank, and a
  // paved landing joins the head of the steps to the car park.
  const {top,run}=lgBank,half=flight.width*.5
  m.floor(mall,-7.5,.046,top+run+2.6,33,5.3,0xf9fafa,'pave',FX.paving,5.9,.95)
  m.floor(mall,flight.x,.047,top-1.85,flight.width,3.7,0xe5e3db,'pave',FX.paving,.6,.62)
  // The ground under the steps slopes and is draped afterwards, so the
  // height of each level tread above it is worked out corner by corner.
  const ground=(a,b)=>{const [x,,z]=mall.point(a,0,b);return elevation(x,z)}
  const at=(a,b,y)=>mall.point(a,y-ground(a,b),b)
  const foot=ground(flight.x,top+run),step=(ground(flight.x,top)-foot)/flight.risers
  const l=flight.x-half,r=flight.x+half
  // Draping leans every upward normal with the slope. Lean these the other
  // way first, so that the treads are lit as the level surfaces they are.
  const lean={},[sx,,sz]=mall.point(flight.x,0,top+run*.5)
  elevation(sx,sz,lean)
  const up=[lean.x,1,lean.z]
  for(let j=0;j<flight.risers;j++){
    const near=top+run-j*run/flight.risers,far=near-run/flight.risers,level=foot+(j+1)*step+.012
    m.quad(at(l,near,level),at(r,near,level),at(r,far,level),at(l,far,level),up,j%2?0xc9c7c0:0xc3c1ba)
    m.quad(at(l,near,level-step),at(r,near,level-step),at(r,near,level),at(l,near,level),mall.normal(0,0,1),0xb4b2aa)
    m.quad(at(l,near-.045,level+.002),at(r,near-.045,level+.002),at(r,near-.006,level+.002),at(l,near-.006,level+.002),up,0x8f8d86)
  }
}

