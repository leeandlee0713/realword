// Seosuwon-ro 617beon-gil. Local frames follow the turn between the
// elementary school and the old high-rise estate, with north at -z.
import {FX,Frame,signFx} from './mesh.js'
export const northGate=new Frame(198.462,-588.822,.86725,-.49786)
export const gangnamEntry=new Frame(400.513,-551.709,-.356,-.93448)
const road=new Frame(417.89,-556.88,.356,.93448)
const speed=new Frame(191.092,-577.1,.723,-.6908)
const pass=new Frame(399.317,-562.022,.9998,-.01915)
const course=new Frame(301.739,-657.52,Math.cos(.989),Math.sin(.989))
const chalk=0xe9e7da,canary=0xf6bf3d,steel=0x8a8e86,wall=0xa5634a
const route=[[165.1,-524.9],[170.5,-540.3],[191.1,-577.1],[238.5,-604.3],[306.1,-617.7],[330.041,-629.869]]
const tactile=[[171.44,-541.978],[190.83,-577.15],[238.47,-604.25],[306.315,-617.63]]
const label=(m,f,x,y,z,w,h,sign)=>m.wall(f,x,y,z,w,h,0xffffff,sign.key,signFx(sign.key))
function hump(m,f,w,d,y){
  m.floor(f,0,y,0,d,w,0xf3eddf)
  const n=Math.max(7,Math.round(w/.62)),h=w/n
  for(let j=0;j<n;j++){
    const v=(j+.5)*h-w/2
    m.floor(f.move(0,v,-.37),0,y+.004,0,d*1.052,h*.543,canary)
  }
}
export function northGround(m,signs){
  m.floor(northGate,0,.044,-9.115,19.53,21.11,0xb3afa1,'pave',FX.paving,4,4)
  m.floor(northGate,0,.057,-4.264,7.841,14.89,0xc4bcb2,'pave',FX.paving,2,3)
  m.ribbon(route,0,6.793,.089,0xdf6e61,'asphalt',FX.road,5.32)
  for(const s of [-1,1]){
    for(const d of [2.973,3.193])m.ribbon(route,s*d,.093,.098,canary)
    m.ribbon(tactile,s*5.565,.278,.071,0xe2cf86,'tactile',FX.tactile,.278,true)
  }
  for(const [x,z,ang] of [[220.89,-594.198,1.051],[179.72,-556.783,-2.63],[270.39,-610.615,-1.764]]){
    const f=new Frame(x,z,Math.cos(ang),Math.sin(ang))
    m.floor(f,0,.106,0,2.685,4.106,0xffffff,signs.school30.key,FX.letter)
    m.floor(f,0,.107,9.293,2.934,8.115,0xffffff,signs.parkChild.key,FX.letter)
  }
  hump(m,speed,6.332,2.761,.109)
  // A rust-red perimeter with rounded ends around the sand court.
  for(let i=0;i<3;i++){
    const r=15.627+i*.883
    for(const s of [-1,1]){
      const f=course.move(13.412*s,0,s===1?0:Math.PI)
      for(let j=0;j<22;j++){
        const a=(j+.5)*Math.PI/22,g=f.move(Math.sin(a)*r,Math.cos(a)*r,-a)
        m.floor(g,0,.034,0,2*r*Math.tan(Math.PI/44)+.09,.926,0xb76853)
        m.floor(g,0,.041,.438,2*r*Math.tan(Math.PI/44)+.074,.049,chalk)
      }
      m.floor(f,-13.412,.034,r,26.824,.91,0xb76853)
      m.floor(f,-13.412,.041,r+.437,26.824,.05,chalk)
    }
  }
  // Driveway, striped speed table and red cycle crossing in front of 102.
  m.floor(pass,-56,.044,0,111.69,9.41,0xd1cbc8,'asphalt',FX.road,18.04,1.536)
  m.floor(pass,-10,.055,0,31.368,14.226,0xcac1b9,'pave',FX.paving,6,3)
  m.floor(pass,-23.62,.061,0,59.59,8.739,0xcfcbcb,'asphalt',FX.road,10,1.52)
  m.floor(pass,-23.62,.075,0,57.882,.127,canary)
  hump(m,pass.move(2.696,0),10.044,4.537,.102)
  for(const s of [-1,1])m.floor(pass,2.86,.113,s*4.39,4.486,.162,0xfdfaf1)
  m.floor(road,-3.847,.086,0,2.562,23.316,0xc7615a,'asphalt',FX.road,.544,4.539)
  for(const s of [-1,1])m.floor(road,-3.847+s*1.318,.088,0,.09,23.361,chalk)
}
function guardRoom(m,f,signs){
  m.box(f,0,.05,0,6.391,3.153,3.48,wall)
  m.box(f,0,3.183,0,6.909,.131,3.955,0xd6d0c8)
  for(let i=0;i<4;i++){
    const face=f.move(0,0,i*Math.PI*.5)
    const w=i%2?3.48:6.391,d=i%2?3.213:1.762
    m.wall(face,0,.068,d,w,3.11,wall,null,FX.brick,w/.232,36)
    m.wall(face,0,.051,d+.009,w,.345,0x767776)
    m.wall(face,0,.992,d+.034,w*.818,1.484,0x548485,'street',FX.ribbon,i%2?2:4,1)
    for(let j=-1;j<=1;j++)m.box(face,j*w*.394,.957,d+.069,.053,1.541,.044,0xb3b6ad)
    m.box(face,0,.939,d+.067,w*.823,.084,.168,0xdedccc)
    m.box(face,0,2.48,d+.053,w*.823,.061,.061,0xdedccc)
    if(i===0)label(m,face,.21,2.605,d+.072,2.573,.388,signs.guard)
    if(i%2)continue
    const g=face.move(0,-1.691)
    m.quad(g.point(-3.464,3.299,3.671),g.point(3.464,3.299,3.671),g.point(3.464,4.017,1.691),g.point(-3.464,4.017,1.691),null,0xb36754,null,FX.panel,26,2)
    m.box(g,0,3.231,3.675,6.96,.124,.151,0xdbddda)
  }
  m.box(f,0,3.935,0,6.99,.126,.21,0x874638)
  const back=f.move(0,-1.62)
  m.box(back,0,3.282,0,2.731,2.363,.891,0x787970)
  label(m,back,0,4.086,.459,2.471,.566,signs.gangnam)
  const awning=f.move(-6.44,1.072)
  m.box(awning,0,.071,.751,5.674,1.938,.062,0x466561)
  for(let a=0;a<12;a++)m.box(awning,0,.162+.069*a,.824,5.684,.04,.045,0xa6b1a7)
  for(let j=-2;j<=2;j++){
    m.box(awning,j*1.396,.058,.865,.073,2.156,.074,steel)
    m.box(awning,j*1.396,.041,1.282,.047,.377,.058,steel)
    if(j!==0)m.box(awning,Math.sign(j)*(Math.abs(j)-.5)*1.392,.391,1.296,1.246,.117,.316,0x855746)
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12
    const A=x=>awning.point(x,2.052+.709*Math.sin(a),.835+.837*Math.cos(a))
    const B=x=>awning.point(x,2.052+.709*Math.sin(b),.835+.837*Math.cos(b))
    m.quad(A(-2.937),A(2.937),B(2.937),B(-2.937),null,0x539092)
    for(let j=-2;j<=2;j++)m.beam(A(j*1.427),B(j*1.427),.029,0xdde1d8,.029,4)
  }
  label(m,awning,0,2.039,1.709,2.565,.291,signs.gangnam)
}
export function northProps(m,signs){
  guardRoom(m,gangnamEntry,signs)
  for(let i=0;i<19;i++){
    const g=road.move(6.3+i*2.774,0)
    m.lathe(g,[[.073,.104],[.151,.085],[.77,.052],[.818,.043]],0xda4f31,7)
    m.lathe(g,[[.388,.078],[.477,.072],[.584,.065]],0xdacbc1,7)
  }
  const f=road.move(2.182,12.423)
  m.box(f,0,0,0,.132,4.03,.132,0x3f4847)
  m.box(f,0,3.491,.022,2.343,.532,.107,0x5b6562)
  label(m,f.move(0,0,Math.PI),0,3.5,.049,2.317,.513,signs.access)
  for(let j=0;j<11;j++){
    const a=road.move(8.953+j*5.4,-14.025)
    m.box(a,0,.082,0,5.42,.798,.819,0x3f612e)
    m.oval(a,0,.82,0,5.65,.581,.81,0x50733a,7,4)
  }
}

