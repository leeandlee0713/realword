import {FX,origin as f} from './mesh.js'
import {TAU} from './space.js'

const white=0xffffff,ink=0x171f29,red=0xae182b,zinc=0xaaa8a4,concrete=0x515258
const digitCodes=[63,6,91,79,102,109,125,7,127,111]
// Seven-segment digits occupy one contiguous range at the end of the
// shared tint buffer. Updating all faces never reallocates the court.
function ledBoard(m,signs){
  const lights=[],start=m.c.length
  function digits(face,cx,y,z,size,index){
    const layout=[[0,.49,.54,.119],[.27,.261,.118,.384],[.27,-.25,.118,.384],[0,-.483,.54,.119],[-.27,-.25,.118,.384],[-.27,.261,.118,.384],[0,0,.54,.119]]
    for(let j=0;j<2;j++)layout.forEach(([x,v,w,h],k)=>{
      lights.push([m.c.length,index,1-j,1<<k])
      m.wall(face,cx+(x+(j-.5)*.804)*size,y+(v-h*.5)*size,z,w*size,h*size,ink,null,FX.light)
    })
  }
  function face(t,cx,y,z,s){
    digits(t,cx-1.22*s,y,z,s,0)
    digits(t,cx+1.22*s,y,z,s,1)
  }
  for(let j=0;j<4;j++)face(f.move(0,0,j*TAU/4),0,10.96,-3.048,1.258)
  for(const b of [f,f.move(0,0,Math.PI)])face(b,5.965,5.513,-20.216,.92)
  const end=m.c.length
  return (mesh,score,shots)=>{
    const tint=mesh.geometry.getAttribute('tint')
    for(const [k,what,tens,bit] of lights){
      const number=what?shots:score
      const on=digitCodes[Math.floor(number/(tens?10:1))%10]&bit
      const rgb=on?(what?[230,235,223]:[255,87,40]):[43,35,38]
      for(let i=k;i<k+16;i+=4)tint.array.set(rgb,i)
    }
    tint.clearUpdateRanges();tint.addUpdateRange(start,end-start)
    tint.needsUpdate=true
  }
}

function stands(m,signs){
  for(let j=0;j<4;j++){
    const side=j%2,t=f.move(0,0,j*Math.PI*.5)
    const half=side?15.31:10.51,depth=side?10.512:15.31
    const back=depth+14.71
    const cut=j===2
    // Two tiers of white moulded seats interrupted by stairs and entries.
    for(let row=0;row<15;row++){
      const upper=row>=7,step=row-(upper?7:0)
      const z=-depth-row*.846-(upper?1.54:.073)
      const y=upper?6.69+step*.524:.495+step*.454
      const w=half+Math.abs(z)-depth
      const seat=row<2?0x80303a:row<4?0x9b2230:row%5===2?0xc6c6c3:0xe9e7e1
      const cutout=(cut&&row<7)||(j===1&&row<7)
      const gap=cutout?(j===1?3.2:1.81):0
      const base=upper&&step===0?5.102:step===0?0:y-(upper?.528:.458)
      for(const q of [-1,1]){
        const len=w-gap,x=q*(gap+len*.5)
        m.wall(t,x,base,z,len,y-base+.008,concrete)
        m.floor(t,x,y,z-.43,len+1,.864,0x42474f)
        for(let k=0;k<Math.floor((w-.202)*1.714);k++){
          const x=(k+.57)*.583
          if(x<gap+.32)continue
          if(k%12===5||k%12===6){
            m.wall(t,q*x,base+.14,z+.023,.562,.063,0xd4ae43)
            continue
          }
          const col=(row===9&&k%17<4)?0x303538:seat
          m.wall(t,q*x,y+.196,z-.644,.519,.437,col)
          m.floor(t,q*x,y+.234,z-.421,.514,.446,col)
          if(row<6)m.wall(t,q*x,y+.003,z-.484,.101,.193,0x343338)
        }
      }
    }
    for(const level of [0,1]){
      const z=-depth-(level?14.24:6.262),y=level?11.43:3.89
      const w=half+(level?14.38:6.86)
      m.wall(t,0,y-.911,z-.76,w*2.06,1.85,ink)
      m.floor(t,0,y+1.02,z-.433,w*2,1.71,0x494645)
      m.wall(t,0,y,z+.008,w*2,.072,ink)
      m.wall(t,0,y+.971,z-.034,w*2,.063,0xe3ddc8)
      const n=level?4:6
      for(let i=0;i<n;i++){
        const sign=level?([signs.teamA,signs.sonicHome,signs.teamB,signs.sonicHome][i]):i%2?signs.sonic:signs.sportDoor
        const height=level?2.88:1.07,width=w*2/n
        const x=(i+.5)*width-w
        m.wall(t,x,y+.136,z-.068,width-.035,height,white,sign.key,FX.local)
      }
      if(!level){
        for(let i=-Math.floor(w/2.5);i<=w/2.5;i++)m.wall(t,i*2.5,y+1.15,z-.08,.126,1.28,0x989798)
        m.wall(t,0,y+2.35,z-.079,w*2,.063,0xdbd7cb)
      }
    }
    m.wall(t,0,0,-back,2*(half+16),19,0x252630)
    if(!side){
      const z=-20.26
      m.box(t,5.965,4.79,z-.15,4.39,2.249,.268,ink)
      m.wall(t,5.965,6.095,z+.038,4.31,.86,white,signs.shotCount.key,FX.local)
    }
    // Front padding and the access tunnel behind one baseline.
    for(const q of [-1,1]){
      const w=half-(cut?1.44:j===1?3.35:0),x=q*(half-w*.5)
      m.wall(t,x,.074,-depth+.125,w,.643,ink)
      m.wall(t,x,.143,-depth+.129,w*.924,.502,white,signs.sonic.key,FX.local,Math.max(1,Math.round(w/4)),1)
    }
  }
}

function rafters(m,signs){
  m.floor(f,0,18.73,0,57,64,0x75736c)
  for(let j=-6;j<=6;j++){
    const z=j*4.56
    for(const [y,r] of [[17.57,.154],[16.11,.141]]){
      m.beam([-26,y,z],[26,y,z],r,0xc9c8bf,r,5)
      m.beam([z,y,-31],[z,y,31],r*.72,zinc,r*.72,5)
    }
    for(let i=-8;i<8;i++)m.beam([i*3.19,i%2?17.57:16.11,z],[(i+1)*3.19,i%2?16.11:17.57,z],.08,zinc,.08,4)
    for(let i=-4;i<5;i++)if(Math.abs(i)>1||Math.abs(j)>1){
      m.box(f,i*4.19,15.903,z,2.5,.209,.577,ink)
      m.floor(f,i*4.19,15.895,z,2.48,.533,white,null,FX.light)
    }
  }
  m.box(f,0,9.46,0,6.38,4.39,6.38,ink)
  for(let j=0;j<4;j++){
    const side=f.move(0,0,j*TAU/4)
    m.beam(side.point(-2.72,13.83,2.72),side.point(-3.42,17.51,3.42),.069,concrete)
    m.wall(side,0,9.58,-3.198,6.33,.477,white,signs.sonic.key,FX.local)
    m.wall(side,0,10.071,-3.198,6.29,1.788,0x0b1018)
    m.wall(side,0,11.92,-3.198,6.3,1.211,white,signs.shotCount.key,FX.local)
    m.wall(side,0,13.173,-3.198,6.34,.512,0xba202e,null,FX.light)
  }
}

function baseline(m,signs,obstacle,act,scatter){
  const t=f.move(0,0,Math.PI)
  m.box(t,0,.056,-16.78,3.78,3.07,3.108,ink)
  m.wall(t,0,.098,-15.172,3,2.438,white,'street',FX.street)
  m.wall(t,0,2.54,-15.17,2.972,.529,white,signs.sportDoor.key,FX.local)
  m.wall(t,0,2.18,-15.15,.763,.238,white,'exit',FX.sign)
  for(const x of [-1.456,0,1.456])m.box(t,x,.06,-15.1,.067,2.443,.124,ink)
  for(const side of [-1,1]){
    const k=f.move(side*9.28,0,side*TAU*.25)
    for(let j=-6;j<7;j++){
      if(Math.abs(j)<2)continue
      const x=j*2.136
      m.box(k,x,.072,0,.112,.428,.548,ink)
      m.box(k,x,.47,.081,.578,.079,.475,ink)
      m.box(k,x,.556,.081,.537,.036,.462,red)
      m.box(k,x,.495,-.194,.574,.511,.081,red)
      m.wall(k,x,.761,-.137,.385,.12,white,signs.sonicHome.key,FX.local)
      obstacle(side*9.28,side*x,.553,.571,.99)
      act(side*9.28,side*x,'코트 옆 좌석','sit',1.719,{angle:-side*TAU*.25})
      scatter(side*9.28,side*x,1.33,1.4)
    }
    if(side<0)continue
    // Compact Laon stand set into a break in the stands.
    m.box(k,0,.071,-2.291,6.299,3.46,3.03,0x1b2026)
    m.box(k,0,.09,-.82,6.13,2.82,.287,0x686865)
    m.wall(k,0,2.54,-.572,5.98,.718,white,signs.raon.key,FX.local)
    for(const s of [-1,1]){
      m.wall(k,s*2.1,.037,-.538,1.617,2.356,white,'wall2',FX.photo)
      m.box(k,s*1.14,.066,-.48,.124,2.41,.44,0x353c44)
    }
    m.box(k,0,.079,-.08,2.38,.884,.763,0xffbc34)
    m.box(k,0,.932,-.067,2.51,.081,.811,0x333637)
    m.box(k,.677,1.022,-.081,.34,.22,.157,ink)
    m.wall(k,-.22,1.32,-.648,1.56,.88,white,'menu2',FX.brand)
    obstacle(9.49,0,.992,2.411,1)
    act(8.65,0,'라온매점에서 간식 고르기','snack',2.245)
  }
}

export function court({m,sm,signs,obstacle,act,scatter}){
  const navy=0x133350,nets=[]
  m.floor(f,0,.065,0,21.5,31.2,navy)
  m.floor(f,0,.067,0,15,27.1,0xf8ddac,'parquet',FX.hardwood,4.6,9.5)
  stands(m,signs)
  rafters(m,signs)
  baseline(m,signs,obstacle,act,scatter)
  for(const s of [-1,1]){
    const start=s<0?0:Math.PI
    const t=f.move(0,s*13.12,start)
    m.box(t,0,.068,0,.654,2.257,.537,navy)
    m.box(t,0,2.313,0,.222,1.479,.25,zinc)
    m.box(t,0,3.468,.422,.246,.173,.98,ink)
    m.wall(t,0,.408,.28,.588,1.66,0x1e374f)
    m.wall(t,0,.799,.282,.523,.536,0x991b2f)
    m.wall(t,0,.933,.29,.513,.214,white,signs.sonicHome.key,FX.local)
    m.wall(t,0,1.712,.288,.598,.074,white)
    for(const u of [-1,1]){
      m.beam(t.point(0,2.53,0),t.point(.64*u,3.614,.824),.054,ink)
      m.box(t,u*1.123,2.849,.909,.077,1.517,.107,ink)
      m.box(t,u*.426,3.025,.971,.046,.621,.066,white)
    }
    sm.wall(t,0,2.892,.908,2.206,1.373,0xa6c3c7,null,FX.acrylic)
    for(const y of [2.849,4.319])m.box(t,0,y,.926,2.302,.062,.093,ink)
    for(const y of [3.04,3.64])m.box(t,0,y,.973,.89,.053,.071,white)
    m.box(t,0,2.991,1.051,.214,.085,.177,0xc12e13)
    const hoop=(a,y,r)=>t.point(Math.sin(a)*r,y,1.38+Math.cos(a)*r)
    for(let j=0;j<24;j++){
      const a=j*TAU/24,b=(j+1)*TAU/24
      m.beam(hoop(a,3.05,.341),hoop(b,3.05,.341),.024,0xfe5920,.024,6)
      const from=m.p.length
      if(!(j%2))for(const q of [-1,1]){
        m.beam(hoop(a,3.05,.331),hoop(a+q*.805,2.817,.22),.007,white,.006,4)
        m.beam(hoop(a+q*.805,2.817,.22),hoop(a+q*1.42,2.591,.194),.006,white,.006,4)
      }
      if(from<m.p.length)nets.push({s,from,to:m.p.length})
    }
    obstacle(0,s*13.12,.66,.54,3.59)
    scatter(0,s*13.12,2.66,2.853)
  }
  m.floor(f,0,.083,0,3.023,.762,white,signs.sonicHome.key,FX.local)
  act(-2.29,2.23,'자유투 연습','hoops',3.29)
  // The world bounds keep actors and balls on the hardwood, independent
  // of the much larger visual envelope for seating and roof trusses.
  for(const s of [-1,1]){
    obstacle(10.03*s,0,.22,30,18)
    obstacle(0,s*15.15,20,.24,18)
  }
  const board=ledBoard(m,signs)
  const resting=m.p.slice(nets[0].from,nets.at(-1).to),first=nets[0].from
  let side=0,age=0
  // The cords are fixed at the rim and displace progressively farther
  // down the net. Only these vertices are streamed for the settling time.
  function net(mesh,dt,hit=0){
    if(hit){side=hit;age=0}
    if(!side)return
    age+=dt
    const attr=mesh.geometry.getAttribute('position')
    const fade=age<1?Math.exp(-age*4.381):0
    let low=Infinity,high=0
    for(const q of nets)if(q.s===side){
      low=Math.min(low,q.from);high=Math.max(high,q.to)
      for(let k=q.from;k<q.to;k+=3){
        const i=k-first,x=resting[i],y=resting[i+1],z=resting[i+2]
        const w=fade*Math.max(0,3.05-y)
        const expand=w*.63*Math.sin(age*23)
        attr.array[k]=x*(1+expand)+.097*w*Math.sin(age*19)
        attr.array[k+1]=y-.52*w*Math.sin(age*24)
        attr.array[k+2]=z+side*.529*w*Math.sin(age*17)+(z-side*11.74)*expand
      }
    }
    attr.clearUpdateRanges();attr.addUpdateRange(low,high-low)
    attr.needsUpdate=true
    if(!fade)side=0
  }
  return {board,net}
}
