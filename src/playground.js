import {origin,FX,shade} from './mesh.js'
import {garden as g,rack} from './swing.js'

const pi=Math.PI
const white=0xeeeadd,steel=0x9badb3,ink=0x374143,iron=0x483d3e,red=0xe53836,coral=0xff4361,sky=0x2c779c,blue=0x355e81
const street=origin.move(360.8,-194.5,Math.atan2(-94.6,218.8))
const west=origin.move(360.8,-194.5,Math.atan2(-80.2,-34.1))
const rocket=g.move(.25,-.2,.39)
const toys=[g.move(11.14,-2.49,-.077),g.move(12.342,.093,-.072)]
const shelter=g.move(10.1,-16.83,.092)
const mirror=origin.move(376.22,-274.549,.19)
const sign=origin.move(359.52,-209.157,.67)
const pt=(f,x,z)=>[f.x+f.u*x-f.v*z,f.z+f.v*x+f.u*z]
const arc=(f,x,z,w,d,n=32)=>Array.from({length:n},(_,i)=>pt(f,x+w*Math.cos(i*2*pi/n),z+d*Math.sin(i*2*pi/n)))
const path=(list)=>list.map(([x,z])=>pt(g,x,z))
const posts=[],boxes=[]
function set(f,x,z,w,d,h){boxes.push([f.move(x,z),w,d,h])}
function pole(f,x,z,r,h){posts.push([...pt(f,x,z),r,h])}
const hedges=[]
function row(f,a,b,c,d,h=1.36,r=.08){
  const angle=Math.atan2(d-b,c-a),n=Math.ceil(Math.hypot(a-c,b-d)/(h*.864))
  for(let j=0;j<=n;j++){
    const v=j/n,u=h*(1+r*Math.sin(j*74.96))
    hedges.push([...pt(f,a+v*(c-a),b+v*(d-b)),-Math.atan2(f.v,f.u)-angle,u])
  }
}
row(g,-23.8,-37,-23.8,12,1.344)
row(g,-21.58,-38,10.63,-30.18,1.86)
row(g,19.2,-29.58,35.4,-25.44,1.834)
row(g,35.6,-25.44,79,.16,1.82)
row(g,-14.65,18.78,83,21.41,1.531)
row(g,85.3,19.5,85.3,10.76)
row(g,-19.74,11.2,-13.89,5.4,1.25)
row(g,-11,1.99,-11,-4,1.12)
row(g,16.67,9.08,24.4,8.3,.94)
row(g,26.4,11.73,42,14.1,1.24)
row(g,42,-7.06,54,-7.18,1.236)
row(g,48,3.62,65,6.166,1.62)
row(g,52,1.38,70,5.05,1.296)
export function parkHedges(group,x,z){
  if(Math.hypot(g.x-x,g.z-z)>192)return
  for(const [a,b,angle,size] of hedges)if((a-x)**2+(b-z)**2<97**2)
    group.place(a,b,angle,size,.032,1.192,.91)
}
const lanes=[...Array.from({length:19},(_,i)=>10.7+1.79*i),
  ...Array.from({length:9},(_,i)=>104.2+1.98*i)]
set(street,65.4,-5.105,109.8,.091,.999)
set(rocket,0,.18,3.675,2.08,3.01)
set(rocket,0,2.528,1.427,2.816,.754)
set(rocket,-2.774,-1.121,2.631,3.024,1.361)
set(rocket,-1.228,1.617,.948,1.293,.836)
set(rocket,2.811,-.265,1.751,1.27,1.069)
set(sign,0,0,2.388,.22,2.09)
for(const i of [-1,1]){
  for(const j of [-1,1]){
    pole(rack,2.53*i,1.364*j,.138,2.21)
    pole(shelter,i*2.37,1.698*j,.131,2.673)
  }
}
for(const f of toys)set(f,0,0,2.963,.41,.56)
for(const a of lanes)pole(street,a,1.57,.083,.773)
for(const x of [14.16,61.4,109])pole(street,x,-7.163,.082,3.5)
pole(mirror,0,0,.098,2.959)
export function parkWalls(rect,barriers){
  for(const [f,w,d,h] of boxes)rect(f.x,f.z,f.u,f.v,w,d,h)
  for(const a of posts)barriers.disc(...a)
}
export function parkFloor(m){
  // Layer the aggregate, precast edging and sand in the same frame as
  // the climbing structure. Wind the outer boundary in one continuous loop.
  const play=[]
  for(let j=0;j<=22;j++){
    const a=pi/2+pi*j/22
    play.push([10.183*Math.cos(a),10.183*Math.sin(a)])
  }
  play.push([7.72,-8.7],[13.81,-8.99],[20.65,-9.32])
  for(let j=0;j<=22;j++){
    const a=-pi/2+pi*j/22
    play.push([22.37+7.81*Math.cos(a),-1.581+7.81*Math.sin(a)])
  }
  play.push([16.72,6.424],[10.34,6.896],[5.1,8.91])
  const outer=path(play)
  m.poly(path([[-27.12,21.441],[-24.43,15.31],[-12.1,3.57],[-10.4,-6.7],[1.64,-12.19],[15,-11.6],[27.12,-11.43],[39.5,-6.1],[49.4,-6.8],[70.61,-1.52],[81.67,-.12],[93,.75],[93,8.247],[83,8.12],[74,13.92],[66,14.48],[46.6,10.68],[31,7],[6.93,9.63],[-7.56,11.134],[-17.8,19.7],[-21.6,23.54]]),.048,0xe1e7e5,'pave',FX.paving,4.63)
  m.poly(arc(g,35.3,.452,9.18,9.199),.049,0xacaeaa,'pave',FX.paving,4.7)
  m.poly(arc(g,35.3,.452,7.68,7.68),.052,0xc0c8c8,'sand',FX.ground,3.11)
  const island=arc(g.move(60,4.473,.18),0,0,15.12,4.008)
  m.poly(island,.061,0x868c69,'lawn',FX.ground,4.45)
  m.ribbon([...island,island[0]],0,.29,.075,0xa8a8a0)
  m.poly(outer,.064,0xffdea6,'sand',FX.ground,4.68)
  m.ribbon([...outer,outer[0]],0,.419,.069,0xcdbb9c,'pave',FX.paving,3)
  m.ribbon([...outer,outer[0]],-.216,.044,.071,0x947655)
  for(const [a,b,c,d] of [[-6,4.6,-27.24,23.6],[16,-36.06,11.37,-20.27],[12.03,-20.97,3.21,-10.14],[74.67,6.57,91.81,4.18]]){
    const line=path([[a,b],[c,d]])
    m.ribbon(line,0,a===-6?7.78:3.45,.055,0xd4d2c8,'pave',FX.paving,4.712)
    for(const k of [-1,1])m.ribbon(line,k*(a===-6?3.89:1.72),.122,.069,0x9f9c8f)
  }
  for(const x of [-2.786,2.786])m.floor(rack,x,.077,0,.121,6.357,0xa48964)
  for(const z of [-3.162,3.162])m.floor(rack,0,.077,z,5.644,.111,0x9f7956)
  // Painted lane bias, tactile edge, right-turn arrows, speed table and covers.
  for(const [z,c] of [[1.57,0xf4b834],[4.5,0xecbd45],[-4.48,0xe1b547]])m.floor(street,65.45,.086,z,109.39,.108,c,'asphalt',FX.marking)
  m.floor(street,65,.068,-7.117,112.7,.311,0xece7cb,'tactile',FX.tactile,363,1)
  for(let x=13;x<118;x+=6.9)m.floor(street,x,.085,-1.56,3.7,.116,white,'asphalt',FX.marking)
  for(const x of [20.1,105.76]){
    for(const z of [-3.15,-.123]){
      m.floor(street,x,.089,z,2.399,.184,white,'asphalt',FX.marking)
      for(const side of [-1,1])m.floor(street.move(x-.711,z+side*.266,side*.518),0,.089,0,1.14,.17,white,'asphalt',FX.marking)
    }
  }
  for(let i=0;i<22;i++)m.floor(street,88.427,.101,(i-10.5)*.426,3.877,.423,i%2?0xebb622:0xede9d8,'asphalt',FX.marking)
  for(const x of [23.4,53.6,79.7,112.41]){
    m.poly(arc(street,x,-2.404,.356,.356,16),.095,0x2c3132)
    m.floor(street,x,.102,-2.404,.542,.54,0x8c8985,'grate')
  }
  for(const z of [-3.24,3.26])m.floor(west,45,.085,z,67.56,.109,0xecd061,'asphalt',FX.marking)
  for(const x of [25,65])for(const z of [-1.63,1.63])for(const a of [-1,1])for(const b of [-1,1])
    m.floor(west.move(x+a*.752,z+b*.373,a*b*.46),0,.088,0,1.767,.146,0xf3efe7,'asphalt',FX.marking)
}

// Trough cross-sections follow the same centre line through straight and
// curved sections. The rolled rims sit above the polished inside surface.
function chute(m,f,line,width,col){
  const section=[[-1.17,.2],[-1.175,-.048],[-1.,-.098],[1.,-.098],[1.175,-.048],[1.17,.2],[.991,.206],[.878,.047],[.72,.0],[0,-.011],[-.72,.0],[-.878,.047],[-.991,.206]]
  let last
  for(let i=0;i<line.length;i++){
    const [x,y,z]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
    const k=width*.5/Math.hypot(b[2]-a[2],b[0]-a[0])
    const pts=section.map(([u,v])=>f.point(x+(b[2]-a[2])*u*k,y+v,z-(b[0]-a[0])*u*k))
    if(last){
      for(let j=0;j<pts.length;j++){
        const n=(j+1)%pts.length,c=j===5||j===12?1.121:j===1||j===2?.733:j===8||j===9?1.07:.92
        m.quad(last[n],pts[n],pts[j],last[j],null,shade(col,c))
      }
    }
    last=pts
  }
}
function playTower(m,f){
  const rod=(x,y,z,a,b,c,r,col,end=r)=>m.beam(f.point(x,y,z),f.point(a,b,c),r,col,end,9)
  m.box(f,0,1.46,0,3.72,.168,1.618,0x464349,0x817066)
  for(let x of [-1.872,-.657,.659,1.874]){
    for(const z of [-.794,.794]){
      rod(x,.079,z,x,3.568,z,.056,ink)
      for(const y of [.1,1.408,2.4,3.29])rod(x,y,z,x,y+.148,z,.075,y<1?red:sky)
    }
  }
  for(const s of [-1,1]){
    const center=f.move(s*1.268,0)
    for(let j=0;j<3;j++){
      const radius=.966-.249*j
      m.lathe(center,[[3.235+.315*j,radius,radius],[3.301+.315*j,radius,radius],[3.621+.315*j,radius-.296,radius-.296]],j===2?0xbbc7c7:j?white:0xa3b7c5,12)
      m.lathe(center,[[3.216+.315*j,radius+.019,radius+.019],[3.267+.315*j,radius+.019,radius+.019]],j===1?red:blue,12)
    }
    m.lathe(center,[[4.19,.244,.244],[4.575,.026,.026]],red,12)
    m.oval(center,0,4.555,0,.125,.169,.125,0xfcb43b,8,4)
    for(const z of [-.821,.821]){
      if(s===-1&&z<0)continue
      m.box(center,0,1.681,z,1.067,.897,.069,z<0?0x86a4bb:0xe6dee1)
      m.box(center,0,1.734,z+.056,.71,.614,.047,s<0?blue:0xde6d87)
      m.box(center,0,1.822,z+.088,.58,.437,.026,0xddedf0)
      m.oval(center,0,2.069,z+.117,.267,.267,.034,s<0?0x155788:0xbf556f,12,6)
      for(const a of [-.424,.424])m.box(center,a,1.739,z+.068,.094,.628,.064,s<0?0xd32e41:sky)
    }
    rod(s*.665,2.543,.769,s*.665,1.549,1.361,.052,red)
    rod(s*.652,1.571,1.368,s*.602,.77,3.088,.052,red)
  }
  rod(-.698,2.63,-.791,.691,2.63,-.791,.041,0xe2a835)
  for(let i=-3;i<=3;i++)rod(i*.167,1.676,-.796,i*.167,2.641,-.796,.026,sky)
  // Side stair with perforated anti-slip nosings.
  for(const z of [-.548,.548]){
    rod(1.926,1.49,z,4.134,.169,z,.054,ink)
    rod(1.88,2.33,z,4.088,.866,z,.044,0xe0ae55)
    for(let i=0;i<=5;i++)rod(1.917+.427*i,1.493-.262*i,z,1.917+.427*i,2.321-.286*i,z,.029,ink)
  }
  for(let j=0;j<8;j++){
    const y=1.371-j*.167
    m.box(f,2+j*.282,y-.064,0,.304,.072,1.133,iron,0x90705a)
    m.box(f,2.136+j*.282,y-.019,0,.039,.039,1.1,0xdab84e)
  }
  const slide=[[0,1.618,.724],[0,1.637,1.035],[0,1.572,1.316],[0,1.399,1.666],[0,.583,3.094],[0,.402,3.535],[0,.366,4.074],[0,.344,4.308]]
  chute(m,f,slide,.974,coral)
  for(const z of [2.986,3.601])for(const x of [-.393,.393])rod(x,0,z,x,z<3?.607:.34,z,.028,ink)
  // A curled red chute at the side, visible from Geumgok-ro 197beon-gil.
  const coil=[[-1.277,1.646,-.784],[-1.35,1.613,-1.156]]
  for(let i=0;i<=26;i++){
    const a=i*pi*1.31/26
    coil.push([-2.57+1.19*Math.cos(a),1.555-.0428*i,-1.222-1.19*Math.sin(a)])
  }
  coil.push([-2.564,.387,.175],[-2.145,.372,.403])
  chute(m,f,coil,.693,0xe33335)
  rod(-2.514,.061,-1.244,-2.514,2.7,-1.244,.074,ink)
  m.oval(f,-2.514,2.731,-1.244,.183,.182,.185,0xf4bb49,8,4)
  for(let i=0;i<24;i+=7){
    const [x,y,z]=coil[i+2]
    rod(-2.514,y-.139,-1.244,x,y-.138,z,.037,ink)
  }
  // Climbing web and grip ladder on the west wall.
  for(let i=0;i<=5;i++){
    const x=-1.717+i*.177,z=.832+.284*i
    rod(x,1.55,.832,x,.08,2.253,.017,blue)
    rod(-1.75,1.55-.294*i,z,-.789,1.55-.294*i,z,.026,0xe39c33)
  }
}
function frame(m){
  const strut=(a,b,r,c)=>m.beam(rack.point(...a),rack.point(...b),r,c,r,9)
  strut([-2.549,2.856,0],[2.549,2.856,0],.077,0x2d605e)
  for(const s of [-1,1]){
    strut([s*2.483,.934,-.932],[s*2.483,.934,.932],.031,sky)
    for(const k of [-1,1]){
      strut([s*2.54,.057,k*1.36],[s*2.422,2.863,0],.071,0x36827f)
      strut([s*2.54,.056,k*1.36],[s*2.522,.466,k*1.155],.082,0x1f534d)
    }
    m.oval(rack,2.491*s,2.849,0,.245,.24,.247,0xeaa043,10,6)
    for(const x of [.761,1.229])m.box(rack,x*s,2.743,0,.112,.18,.176,0xe5a743)
  }
}
function canopy(m){
  const f=shelter
  for(const x of [-2.37,2.37])for(const z of [-1.698,1.698]){
    m.box(f,x,.032,z,.291,.32,.291,0x888582)
    m.box(f,x,.352,z,.196,2.38,.196,0x645248)
    m.box(f,x,2.34,z,.271,.165,.271,0x895238)
    m.beam(f.point(x,1.97,z),f.point(x*.66,2.584,z),.079,0x7a5946)
  }
  for(const z of [-1.643,1.643])m.box(f,0,2.495,z,5.69,.25,.182,0x473e32)
  for(let i=-11;i<=11;i++){
    m.box(f,i*.245,2.759,0,.123,.168,4.849,0x684f43,0xaa8164)
    m.box(f,i*.245,2.923,0,.155,.044,4.83,0x887265)
  }
}

function approach(m,q){
  const txt=(f,x,y,z,w,h,s)=>m.wall(f,x,y,z,w,h,0xffffff,s.key,FX.local)
  for(const x of [-1.1,1.1])m.box(sign,x,.054,0,.119,2.024,.128,iron)
  m.box(sign,0,.653,0,2.12,1.426,.133,iron)
  txt(sign,0,1.608,.078,2.034,.426,q.space)
  m.wall(sign,0,.723,.075,2.04,.852,0xe3dfd4)
  m.wall(sign,-.442,.758,.08,1.031,.778,0xb0c7a2)
  for(let j=0;j<7;j++)m.wall(sign,.49+(j%3)*.045,.871+.072*j,.081,.728-.081*(j%3),.018,0x4d5e59)
  for(const x of [-.69,-.158])m.oval(sign,x,1.126,.09,.416,.312,.012,0xf0d099,10,4)
  m.box(sign,0,2.074,0,2.437,.112,.457,0x4d4239)
  for(const x of lanes){
    const f=street.move(x,1.567)
    m.lathe(f,[[.076,.132,.132],[.117,.132,.132],[.13,.066,.066],[.22,.042,.042],[.793,.041,.041]],0xf76e22,7)
    for(const y of [.54,.63,.72])m.lathe(f,[[y,.042,.042],[y+.036,.042,.042]],white,7)
  }
  for(let j=0;j<=44;j++){
    const x=10.52+j*2.49
    m.box(street,x,.04,-5.104,.07,1.025,.073,0x747e7e)
    m.box(street,x,.996,-5.104,.094,.097,.094,steel)
    if(j>0)for(const y of [.326,.726,.971])m.box(street,x-1.245,y,-5.104,2.49,.04,.037,0x9a9c96)
  }
  for(const x of [14.16,61.4,109]){
    const f=street.move(x,-7.163,-1.54)
    m.beam(f.point(0,.03,0),f.point(0,3.722,0),.065,steel,.05)
    m.box(f,0,2.74,0,.633,.812,.046,0xd39e2e)
    txt(f,0,2.883,.038,.616,.537,q.camera)
    m.beam(f.point(0,3.729,0),f.point(0,3.729,.539),.061,iron)
    m.box(f,0,3.503,.517,.238,.187,.407,white)
    m.oval(f,0,3.467,.581,.211,.236,.242,0x273135,8,6)
  }
  const warning=g.move(-18.92,19.93,.633)
  m.box(warning,0,.048,0,1.791,.22,.432,red)
  m.box(warning,0,.239,0,1.744,.554,.279,0xef5e2a)
  for(const x of [-.49,0,.49])m.box(warning,x,.487,.149,.332,.093,.025,white)
  m.beam(mirror.point(0,.082,0),mirror.point(0,3.16,0),.056,0xe55a21)
  m.oval(mirror,0,2.87,0,.863,.837,.125,0xeb651c,20,8)
  m.oval(mirror,0,2.87,.073,.78,.78,.224,0xc5d2d9,20,10,FX.glass)
}
export function playground(m,signs){
  playTower(m,rocket)
  frame(m)
  canopy(m)
  approach(m,signs)
  for(const [i,f] of toys.entries()){
    const col=i?coral:sky
    for(const z of [-.172,.172])m.beam(f.point(0,.078,z),f.point(0,.648,z),.072,ink)
    m.box(f,0,.565,0,2.951,.119,.158,0xdda21a)
    for(const s of [-1,1]){
      m.oval(f,s*1.25,.701,0,.452,.133,.338,col,10,6)
      m.beam(f.point(s*.934,.632,0),f.point(s*.934,1.024,0),.033,0x3c5b53)
      m.beam(f.point(s*.934,1.024,-.182),f.point(s*.934,1.024,.182),.04,col)
      m.oval(f,s*1.35,.144,0,.325,.192,.283,0x262b2b,8,4)
    }
  }
}

