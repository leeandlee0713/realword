import {FX,shade} from './mesh.js'
import {spans,steps,soffit,stairY} from './overpass.js'
import {random} from './space.js'

const steel=0xd8dfdc,stone=0xb8aaa0,pale=0xe3e6dd
const beam=(m,a,b,w,col)=>m.beam(a,b,w,col,w,4)

function parapet(m,s,v,q,side,j){
  const {f,stone,mid,height,width:w}=s
  const cen=(q+v)*.5,gap=!stone&&side>0&&Math.abs(Math.abs(cen)-steps.center)<steps.half+.04
  if(gap)return
  const p=(z,y,out=0)=>f.point(mid(z)+side*(w-.099+out),height(z)+y,z)
  const post=z=>m.box(f,mid(z)+side*(w-.099),height(z)+.054,z,.121,1.264,.13,steel)
  post(v)
  if(q===s.last||(!stone&&side>0&&(q===-20||q===17)))post(q)
  for(const h of [.21,.424,.741,1.03,1.288]){
    const cap=h>1.2
    beam(m,p(v,h),p(q,h),cap?.077:.031,cap&&stone?0x443227:cap?0xeff3ee:0x8f9c99)
  }
  if(!stone){
    const sign=(t,y)=>p(t,y,.041)
    for(const z of [v+.21,q-.19])beam(m,sign(z,.22),sign(z,1.085),.021,steel)
    if(j%2===0&&q-v>1.5){
      const circ=a=>sign(cen+Math.cos(a)*.284,.704+Math.sin(a)*.284)
      for(let i=0;i<12;i++)beam(m,circ(i*Math.PI/6),circ((i+1)*Math.PI/6),.034,0xadaba4)
      m.oval(f,mid(cen)+side*(w-.057),height(cen)+.704,cen,.129,.396,.396,0xd4c4a5,8,4)
      m.oval(f,mid(cen)+side*(w+.003),height(cen)+.704,cen,.04,.282,.282,0xffeee1,8,4)
    }
  }
}

function apron(m,s){
  const {f,mid,stone:isStone,last,width:w,height}=s
  const pt=(x,y,z)=>f.point(x+mid(z),y,z)
  const base=(z)=>isStone?soffit(z):Math.max(.02,height(z)-.681)
  const stops=[]
  for(let z=-last;z<=last;z+=2)stops.push(z)
  if(!isStone)stops.push(-17,17)
  stops.sort((a,b)=>a-b)
  const rng=random(9871)
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j],n=b-a,y=height(a),h=height(b)
    const m1=base(a),m2=base(b)
    // The stone link has a wide canopy above a shallower barrel vault.
    function strip(l,r,up,color,tex,fx,size=5){
      m.quad(pt(l,h+up,b),pt(r,h+up,b),pt(r,y+up,a),pt(l,y+up,a),null,color,tex,fx,(r-l)/size,n/size,l/size,a/size)
    }
    strip(-w,w,.031,isStone?0xc9c2ae:0xded6c8,'pave',FX.paving,4.3)
    if(isStone){
      strip(-2.41,2.41,.042,0xc7a690,'sand',FX.ground)
      for(const side of [-1,1]){
        strip(2.48*side-.088,2.48*side+.088,.043,0x644a33)
        strip(5.02*side-.073,5.02*side+.073,.045,0x8f8775)
      }
    }else{
      strip(-.173,.173,.046,0xe8b646,'tactile',FX.tactile,.346)
      for(const side of [-1,1])strip(1.76*side-.066,1.76*side+.066,.042,0x8c8074)
    }
    if(m1>.04||m2>.04)m.quad(pt(-w,m1,a),pt(w,m1,a),pt(w,m2,b),pt(-w,m2,b),null,isStone?0x827f76:0x827f73,'pave',FX.ground,w*.27,n*.27)
    for(const side of [-1,1]){
      const face=(x,u,v,k,t,col,fx=0,xn=1,yn=1)=>{
        const l=pt(x*side,u,a),r=pt(x*side,v,b),q=pt(x*side,k,b),p=pt(x*side,t,a)
        if(side>0)m.quad(r,l,p,q,null,col,null,fx,xn,yn)
        else m.quad(l,r,q,p,null,col,null,fx,xn,yn)
      }
      if(isStone){
        const depth=(y+h-m1-m2)/2
        face(w,m1,m2,h+.041,y+.041,shade(stone,.94+rng()*.114),FX.panel,2,Math.max(1,Math.round(depth/.66)))
        if(Math.abs(a)<21.2){
          face(w+.021,m1,m2,m2+.268,m1+.268,0x897e6e,FX.panel,4)
          if(j%3===1)face(w+.028,m1+.433,m2+.433,m2+.804,m1+.804,0x9a8878,FX.brick,4,3)
        }
        if(Math.abs(b)<=20&&j%2===0)beam(m,pt(-w,m2-.042,b),pt(w,m2-.042,b),.042,0x5f6064)
      }else{
        face(w,m1,m2,h+.055,y+.055,0xc2c4ba,FX.panel,1,1)
        face(w+.045,y-.22,h-.22,h+.105,y+.105,0xe6e5dd)
        face(w+.048,y-.291,h-.291,h-.214,y-.214,0x747b74)
        beam(m,pt(1.36*side,m1-.09,a),pt(1.36*side,m2-.09,b),.162,0x74766e)
        if(Math.abs(a)>31.5&&Math.abs(b)>31.5)face(w-.006,-.105,-.105,m2,m1,0xa4a18e,FX.panel,2,3)
      }
      parapet(m,s,a,b,side,j)
    }
  }
}
function stairs(m,s,sign){
  const {f,width:w,top:y}=s
  const {run,half:d,count,center}=steps
  const c=center*sign,depth=run/count
  for(let i=0;i<count;i++){
    const x=w+i*depth,h=stairY(x)
    m.box(f,x+depth*.5,h-.316,c,depth+.005,.367,2*d,0x84837d,0xc0bfb5)
    m.floor(f,x+depth-.037,h+.058,c,.05,d*2-.073,i%10===9?0xead34c:0x6d7073)
    if(i>=23)m.box(f,x+depth*.5,-.03,c,depth+.003,h+.016,2*d-.128,0xa19c93)
  }
  const point=(x,h,z)=>f.point(x,stairY(x)+h,z)
  for(let side of [-1,1]){
    const z=c+side*(d-.065)
    for(let i=0;i<=count;i++){
      const x=w+i*depth
      if(i%5===0)m.box(f,x,stairY(x)-.12,z,.122,1.33,.123,steel)
      else m.box(f,x,stairY(x)+.172,z,.041,.862,.045,0xb9c2be)
    }
    for(const h of [-.312,.12,.966,1.205])beam(m,point(w,h,z),point(w+run,h,z),h<0?.191:h>1?.059:.031,h<0?0xd4d2c6:steel)
  }
  for(const side of [-1,1]){
    const z=16.36*sign,x=1.18*side
    m.box(f,x,-.085,z,1.24,.55,1.42,0xb6b2ac)
    m.box(f,x,.42,z,.879,y-.813,.974,0xaaa69e)
    m.box(f,x,y-1.272,z,1.17,.693,1.276,0x938e84)
  }
  m.box(f,0,y-1.07,sign*16.36,4.09,.434,1.49,0xb3afa5)
}
// The viaduct visible through the arch has a taller segmented acoustic
// screen with a pale ochre band above the east-west boulevard.
export function outerScreens(m){
  const beamPath=[[-27.2,73.4,-.1051,.99446,-1],[-15.1,75.9,-.1086,.9941,1]]
  for(const [x,z,dx,dz,side] of beamPath){
    const {f}=spans[1],t=f.move(0,0,Math.atan2(dz,dx)-Math.atan2(f.v,f.u))
    t.x=x;t.z=z
    for(let j=-33;j<=34;j++){
      const v=-side*5.81,u=2.46*j
      m.box(t,u,8.33,v,2.51,3.91,.161,0xb9c3cd)
      const facing=t.move(u,v+(side<0?.101:-.101),side<0?0:Math.PI)
      m.wall(facing,0,8.585,0,2.465,3.58,0xb2beca,null,FX.panel,1,9)
      m.wall(facing,0,10.18,.018,2.463,.77,j%10>4?0xd4b867:0xddc382,null,FX.panel,1,2)
      m.box(t,u-1.227,8.37,v,.119,3.964,.264,0x79848e)
    }
  }
}
export function footbridges(m){
  for(const s of spans){
    apron(m,s)
    if(!s.stone)for(const sign of [-1,1])stairs(m,s,sign)
  }
  outerScreens(m)
}
