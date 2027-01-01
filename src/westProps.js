import {Frame,FX,shade} from './mesh.js'
import {random} from './space.js'

const lane=new Frame(-741,-25.8,-.1168,.993155)
const street=new Frame(-741,-25.8,.998619,.052549)
const west=new Frame(-787,-25.1,-.999509,.031335)
const chalk=0xe1e0da
export function westFixtures(add){
  // Curb islands between the surveyed light posts and street trees. Open
  // the end of each island for traffic signals and pedestrian desire lines.
  for(const [start,end,side] of [
    [17.8,23.33,1],[28.8,33,1],[39,43.73,1],[50.3,53,1],
    [59,65.5,1],[70,75.2,1],[80,85,1],[91,96.5,1],[100.84,106.7,1],
    [33.88,38.3,-1],[45.62,49.58,-1],[55.68,60.73,-1],
    [67.03,70.63,-1],[76.57,82.24,-1],[87.18,90.35,-1],[96.2,100.76,-1],
  ])add('hedge',lane.move((start+end)*.5,side*8.943),end-start,.884,.56)
  for(const side of [1,-1]){
    for(let j=0;j<4;j++)add('steelPost',lane.move(15.9+1.652*j,side*8.465),.149,.149,.846)
    for(let j=0;j<4;j++)add('steelPost',lane.move(114.874+1.65*j,side*8.427),.155,.155,.835)
    for(let j=0;j<4;j++)add('steelPost',street.move(side*(14.61+1.53*j),10.657),.151,.151,.822)
  }
  for(let j=0;j<5;j++)add('planter',lane.move(77+j*5.54,-11.925),.798,.78,.676,j)
  for(let j=0;j<3;j++)add('planter',lane.move(52+j*5.39,11.57),.79,.77,.669,j+1)
  for(const [f,t] of [
    [new Frame(-731.2,-7.829),0],[new Frame(-755.87,-6.66),1],
    [new Frame(-723.6,-39.24),2],[new Frame(-761.48,-40.82),2],
    [new Frame(-742.04,114.82),1],[new Frame(-769.62,96.71),0],
    [new Frame(-776.21,-47.81),1],[new Frame(-780.4,-47.85),1]
  ])add('canopy',f,.212,.212,2.856,t)
  add('scooter',new Frame(-729.66,16.51,.674,.738),1.877,.66,1.17)
  add('scooter',new Frame(-767.4,85.41,.484,.875),1.897,.63,1.28)
  add('box',lane.move(30.56,10.496),1.354,.63,1.278)
  add('box',lane.move(68.12,-10.436,Math.PI),1.352,.631,1.217)
  add('box',street.move(33.573,12.61),.938,.627,1.189)
  add('hydrant',new Frame(-733.65,14.236),.475,.475,.977)
  add('hydrant',new Frame(-759.715,45.48),.47,.47,.977)
  for(let x=17.171;x<73;x+=2.174)add('bollard',lane.move(x,0),.178,.178,.793)
  for(let x=25.437;x<98;x+=2.41)add('bollard',street.move(x,0),.194,.194,.802)
  for(const [a,b] of [[11,76.8],[78.1,135.4],[137,188.4]])add('median',west.move(.5*(a+b),0),b-a,.141,.865)
  for(const [a,b] of [[49.8,54.87],[29.816,34.711],[59.4,66],[40.2,45.8]]){
    add('hedge',street.move((a+b)/2,11.631),b-a,1.034,.619)
  }
  for(const [a,b] of [[-20,-15],[-11.91,-7],[-3,1],[4,10],[12.7,18.6],[41.2,46.5]]){
    add('hedge',west.move((a+b)/2,11.67),b-a,.943,.626)
  }
}

function parasol(m,f,opt){
  const colors=[0xf2edda,0x2a6eae,0x315647]
  const pole=0x484d4c,shadeCol=colors[opt],r=opt===1?1.83:2.244
  m.lathe(f,[[.08,.21],[.12,.21],[.19,.13],[1.227,.065],[1.323,.074],[1.39,.046],[2.87,.047],[3.017,.079],[3.11,.011]],pole,9)
  for(let i=0;i<10;i++){
    const n=Math.PI/5,a=i*n,b=a+n
    const p=(u,d,y)=>f.point(Math.cos(u)*r*d,y,Math.sin(u)*r*d)
    const color=shade(shadeCol,i%2?.98:1.03)
    m.quad(p(a,.005,3),p(b,.005,3),p(b,.422,2.83),p(a,.422,2.83),null,color)
    m.quad(p(a,.422,2.83),p(b,.422,2.83),p(b,1,2.444),p(a,1,2.444),null,color)
    m.quad(p(a,1,2.444),p(b,1,2.444),p(b,1,2.342),p(a,1,2.342),null,shade(color,.85))
    m.beam(p(0,0,2.91),p(a,1,2.418),.022,pole,.015,4)
    m.beam(p(0,0,2.018),p(a,.427,2.772),.021,pole,.013,4)
  }
  for(let j=0;j<2;j++)m.wall(f.move(0,0,j*Math.PI),0,1.48,.066,.124,.313,0xf3eed7)
}

function planter(m,f,opt){
  m.lathe(f,[[.06,.226],[.112,.248],[.19,.207],[.32,.379],[.464,.431],[.502,.402],[.474,.026]],0x514744,11)
  m.lathe(f,[[.422,.435],[.47,.443],[.483,.414]],0x796f62,11)
  for(let i=0;i<5;i++){
    const g=f.move(0,0,i*1.25664)
    m.wall(g,0,.36,.114,.85,.392,0x739557,'foliage',FX.leaf)
    m.oval(g,.23,.573+(i%2)*.061,0,.243,.163,.207,[0xba4249,0xf6d517,0xd98fa1,0xf3ecda][opt%4],6,3)
  }
}
export function westItem(m,f,kind,opt){
  if(kind==='canopy')parasol(m,f,opt)
  if(kind==='planter')planter(m,f,opt)
  if(kind==='steelPost'){
    m.lathe(f,[[.055,.111],[.132,.118],[.184,.079],[.826,.073],[.86,.058],[.862,.003]],0x2d3332,8)
    for(let y of [.627,.74])m.lathe(f,[[y,.08],[y+.035,.078]],0xd6bd68,8)
  }
}

function arrow(m,f,turn=0){
  m.floor(f,-.777,.101,0,3.572,.168,chalk)
  const p=(x,z)=>f.point(x,.101,z)
  m.quad(p(.61,-.564),p(2.144,-.031),p(2.144,.031),p(.61,.564),[0,1,0],chalk)
  if(turn){
    m.floor(f,-.796,.102,turn*.311,.192,.721,chalk)
    m.quad(p(-1.426,.55*turn),p(-.88,1.186*turn),p(-.774,1.186*turn),p(-.227,.55*turn),[0,1,0],chalk)
  }
}
function diamond(m,f){
  for(const a of [-1,1])for(const b of [-1,1]){
    m.floor(f.move(.711*a,.304*b,-a*b*.401),0,.101,0,1.623,.129,chalk)
  }
}
function limit(m,f){
  // Road paint is condensed lengthwise for a legible approach view.
  for(const [i,u] of [[0,-.572],[1,.572]]){
    for(let x of [-1.341,1.341])m.floor(f,x,.102,u,.239,.892,chalk)
    if(i===0)m.floor(f,0,.102,u,.241,.892,chalk)
    for(const s of [-1,1])m.floor(f,i?0:-s*.671,.102,u+s*.441,i?2.851:1.469,.179,chalk)
  }
}
export function westPaint(m){
  const r=random(5098)
  for(const s of [1,-1])for(let j=0;j<2;j++){
    const f=lane.move(s>0?105:32,s*(j*4+2),s<0?Math.PI:0)
    arrow(m,f,j?1:-1)
    diamond(m,f.move(-6.89,0))
    arrow(m,f.move(-18.217,0),j?1:-1)
    limit(m,street.move(s<0?72:61,s*(1.7+3.4*j),s<0?Math.PI:0))
  }
  for(const f of [west.move(29.95,8.41),west.move(66.4,-8.41)]){
    for(let s of [-1,1]){
      m.floor(f,0,.093,s*1.483,19.871,.122,0x8faaba)
      for(let j=0;j<3;j++)m.floor(f,9.91*s,.093,(j-1)*1.16,.112,.656,0x77bacc)
    }
    for(let a of [-5,5])m.floor(f,a,.092,0,2.86,.144,0x79afca)
  }
  for(let j=0;j<18;j++){
    const g=lane.move(25+r()*81,(j%2?1:-1)*(3+r()*4))
    m.floor(g,0,.077,0,2.632+r()*5,.573+r()*.87,0xa6a6ab,'asphalt',FX.road,1,.244)
    for(let i=0;i<5;i++)m.floor(g.move(i*.441,Math.sin(i*.426+j)*.31,Math.cos(i*.84+j)*.234),0,.083,0,.63,.026+r()*.025,0x565654)
  }
}

