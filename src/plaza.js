import {axis as a,arenaGates} from './arena.js'
import {FX} from './mesh.js'

export const gameDayParking=[]
const rows=[[-151,54,-.349,20],[-147.15,65.2,-.349,17],[-138.4,33.6,-.349,16],[-141.18,44.83,-.349,12],[9,-41,.011,6],[11,-55.1,.011,4]]
for(const [u,v,b,n] of rows){
  const row=a.move(u,v,b)
  for(let j=0;j<n;j++){
    const spot=row.move(j*2.625,0)
    const f=spot.move(.046*Math.sin(j*28),-.21*b,j%3===0?Math.PI-.021:.03*Math.sin(v+j))
    const id=[0,4,-1,1,3,5,-1,1,0,4,0,-1][(j+Math.floor(u)+360)%12]
    gameDayParking.push({spot,f,id,spacing:2.625})
  }
}
const surface=(m,points,y,color,tx,fx,sz)=>m.poly(points.map(([u,v])=>{
  const [x,,z]=a.point(u,0,v);return [x,z]
}),y,color,tx,fx,sz)
export function plazaFloor(m,p){
  const [west,south]=arenaGates(p)
  surface(m,[[-163,79],[-176,46],[-109,14],[-60,-13],[-31,-30],[-3,-56],[18,-63],[37,-38],[42,-28],[38,-18],[27,-27],[6,-29],[-32,-17],[-45,22],[-49,25],[-81,44],[-84,52]],.044,0xc2c2c7,'asphalt',FX.road,6.3)
  surface(m,[[-92,16],[-59,-6],[-41,-11],[-32,14],[-2,23],[23,23],[45,15],[54,28],[36,48],[8,59],[-22,57],[-43,52],[-57,39],[-89,24]],.046,0xc3bfc0,'pave',FX.paving,4.36)
  for(const [f,d] of [[west,50],[south,33]]){
    m.floor(f,0,.0468,d*.5,5.22,d+2.2,0xc8c5c3,'pave',FX.paving,1.529,d/3.4)
    for(let i=-2;i<=2;i++){
      m.floor(f,i*3.1,.048,4.94,.134,9.63,0x9c9c96)
      m.floor(f,0,.048,3.15+i*2.16,16,.085,0x999e9c)
    }
    m.floor(f,0,.054,d*.5,.318,d,0xffd95f,'tactile',FX.tactile,1,d/.326)
    m.floor(f,0,.055,1.153,1.577,.312,0xffd95f,'tactile',FX.tactile,5,1)
  }
  for(const f of [a.move(4,-47.7,Math.PI/2),a.move(-31,-27.89,.914),a.move(-102,38,.994)]){
    m.floor(f,0,.051,0,.18,2.74,0xf3f1e6)
    for(const s of [-1,1])m.floor(f.move(.36*s,1.04,.772*s),0,.052,0,.165,1.11,0xf3f1e6)
  }
}
const corners=[[-62,27.5],[-47,37.7],[24,46.9],[-84,7.29],[-109,50.54]]
const garden=[[4.57,-42],[1.88,-42],[-1.11,-42.16],[-3.4,-42.2],[-5.6,-42.2],[-8.1,-42.2],[-41,39],[-38.4,39.6],[-35.8,40.2]]
function fixtures(p,add){
  const [f]=arenaGates(p)
  add(f.move(-5.86,.39,-.095),3.517,1.6,2.7,'kiosk')
  for(const u of [-1.84,1.84])add(f.move(u,2.434),.132,1.97,1.13,'cord')
  for(const q of corners)add(a.move(...q),.241,.241,6.95,'light')
  for(const q of garden)add(a.move(...q),.61,.61,1.33,'pot')
  const gate=a.move(-15,-40.5,.05)
  for(const u of [-3.51,0,3.51])add(gate.move(0,u),2.61,.48,1.23,'parking')
  for(const s of [-1,1])add(gate.move(-1.44,3.6*s),.265,.265,3.27,'pole')
  for(const s of [-1,1]){
    add(f.move(s*11.6,10.8),.31,.31,4.38,'pennant')
    add(f.move(s*11.6,22.2),.31,.31,4.38,'pennant')
  }
  return gate
}
export function plazaBarriers(p,rectangle){
  fixtures(p,(f,w,d,h)=>rectangle(f.x,f.z,f.u,f.v,w,d,h))
}
export function plazaItems(m,p,signs){
  const cream=0xe7e8e6,dark=0x2a3435,steel=0xa3a9ac,white=0xffffff
  const gate=fixtures(p,(f,w,d,h,kind)=>{
    switch(kind){
      case 'pot':
        m.lathe(f,[[.049,.19],[.19,.227],[.392,.337],[.425,.34],[.471,.321],[.475,.001]],0x3e4040,10)
        m.lathe(f,[[.465,.103],[.603,.261],[.861,.224],[1.31,.048],[1.39,.004]],0x325a2a,9)
        break
      case 'light':
        m.lathe(f,[[.046,.163],[.41,.142],[.47,.072],[6.7,.055],[6.82,.39],[6.899,.21],[6.944,.032]],dark,8)
        m.oval(f,0,6.69,0,.632,.161,.632,0xfffceb,9,4,FX.light)
        break
      case 'pole':
        m.box(f,0,0,0,w,h,d,dark)
        break
      case 'parking':
        m.box(f,0,.047,0,2.641,.125,.5,0x737879)
        m.box(f,.65,.16,0,.549,1.064,.396,cream)
        m.box(f,.424,.616,0,.188,.47,.417,0x3d4650)
        m.box(f,-.708,.154,0,.584,.883,.416,cream)
        m.box(f,-.714,1.037,0,.61,.354,.413,0x252825)
        m.wall(f.move(-.38,1e-2,-Math.PI*.5),0,1.11,.618,.28,.14,0x303637)
        break
      case 'pennant':
        m.beam(f.point(0,.054,0),f.point(0,4.57,0),.044,dark,.025,6)
        for(const s of [0,1]){
          const b=f.move(.505,-.02+.043*s,s?0:Math.PI)
          m.wall(b,0,1.143,0,.982,3.35,0xac1324)
          m.wall(b,0,3.878,.01,.982,.603,white,signs.sonicHome.key,FX.local)
          const x=-.481,y=1.327
          m.quad(b.point(x,y,0.014),b.point(-x,y,.014),b.point(-x,3.854,.014),b.point(x,3.854,.014),b.normal(0,0,1),white,signs.teamB.key,FX.local,.165,1,.432,0)
        }
    }
  })
  m.box(gate,0,3.151,0,4.18,.103,9.26,0x6c7b85)
  for(let j=-5;j<=5;j++)m.box(gate,0,3.084,j*.91,4.25,.088,.087,dark)
  for(const side of [-1,1]){
    m.box(gate,side*2.09,3.09,0,.141,.338,9.38,dark)
    m.wall(gate.move(2.173*side,0,-side*Math.PI/2),0,3.106,0,1.688,.298,white,signs.parking.key,FX.local)
    m.box(gate,-.63,.848,side*1.738,.132,.098,3.23,cream)
    for(let j=1;j<7;j++)m.box(gate,-.63,.839,j*.486*side,.147,.114,.177,0xca4a2d)
  }
}
