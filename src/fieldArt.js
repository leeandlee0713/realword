import {FX} from './mesh.js'
import {football,practice,baskets,lawn,gateball,shuttle,otherCourts,tennis,hoops,nets,poles,seatRows,fences} from './sports.js'
const white=0xf5f4e4,steel=0x9baca9,iron=0x374744,dark=0x254846,red=0xc34a31,pi=Math.PI
const point=(f,x,z)=>[f.x+f.u*x-f.v*z,f.z+f.v*x+f.u*z]
function curve(f,x,z,r,start=0,end=pi*2){
  const n=Math.ceil(Math.max(9,r*5*Math.abs(start-end)/pi))
  return Array.from({length:n+1},(_,i)=>{
    const a=start+(end-start)*i/n
    return point(f,x+r*Math.cos(a),z+r*Math.sin(a))
  })
}
function painter(m,f){
  const stroke=(x,z,w,d,c=white)=>m.floor(f,x,.089,z,w,d,c,'asphalt',FX.marking,w/4,d/4)
  const frame=(x,z,w,d,r=.079)=>{
    for(const s of [-1,1]){
      stroke(x+s*w/2,z,r,d)
      stroke(x,z+s*d/2,w+r,r)
    }
  }
  const arc=(x,z,r,w=.084,start,end)=>m.ribbon(curve(f,x,z,r,start,end),0,w,.091,white,'asphalt',FX.marking)
  return {stroke,frame,arc}
}
function soccer(m){
  const f=football,{stroke,frame,arc}=painter(m,f)
  m.floor(f,0,.048,0,60.28,86.29,0x86b09b,'lawn',FX.ground,12,17)
  for(let i=0;i<16;i++)m.floor(f,0,.063,-40.09+i*5.344,58.62,5.349,i%2?0x75a8ab:0x7db2b2,'lawn',FX.ground,13.72,1.248)
  frame(0,0,53.73,80.2,.113)
  arc(0,0,8.887,.102)
  stroke(0,0,53.75,.108)
  for(let z of [-29.4,0,29.4])m.poly(curve(f,0,z,.146).slice(1),.094,white)
  for(const s of [-1,1]){
    frame(0,s*32.289,38.94,15.62,.107)
    frame(0,s*37.316,17.972,5.567,.107)
    arc(0,s*29.4,8.916,.11,(s>0?pi:0)+.584,(s>0?2:1)*pi-.584)
    for(const k of [-1,1]){
      const a=s>0?(k>0?pi:1.5*pi):(k>0?.5*pi:0)
      arc(26.862*k,40.098*s,.92,.098,a,a+pi/2)
    }
    m.floor(f,31.64*s,.041,0,4.45,86.1,0xbbc6c1,'pave',FX.paving,.98,18.41)
    m.floor(f,0,.043,s*44.91,60,3.63,0xcecac2,'pave',FX.paving,10.9,.66)
  }
}
function outsideCourt(m,f){
  const {stroke,frame,arc}=painter(m,f)
  m.floor(f,0,.064,0,15.228,26.182,0x67948a,'sand',FX.ground,4.1,7.06)
  for(const s of [-1,1]){
    m.floor(f,0,.068,s*10.129,4.913,5.81,0x5f8984,'sand',FX.ground,1.47,1.74)
    frame(0,s*10.1,4.91,5.75)
    arc(0,s*7.22,1.808)
    if(s>0)arc(0,11.686,6.412,.069,pi,2*pi)
    else arc(0,-11.686,6.412,.069,0,pi)
    for(let k of [-1,1]){
      stroke(k*6.412,s*12.327,.079,1.35)
      for(let j=0;j<4;j++)stroke(k*2.566,s*(8.509+j*.965),.231,.068)
    }
  }
  frame(0,0,15.062,25.956)
  stroke(0,0,15.107,.087)
  arc(0,0,1.806,.092)
}
function racket(m,f,big=false){
  const {stroke,frame}=painter(m,f)
  const w=big?10.97:6.082,d=big?23.77:13.4,s=big?4.113:2.577,half=big?6.405:1.975
  m.floor(f,0,.058,0,w+1.419,d+1.19,big?0x4b7f9b:0x568276,'sand',FX.ground,w*.287,d*.286)
  frame(0,0,w,d,.054)
  frame(0,0,s*2,d,.054)
  for(let a of [-1,1]){
    stroke(0,a*half,w,.046)
    if(!big)stroke(0,a*5.932,w,.052)
    stroke(0,a*(big?half/2:(half+6.69)/2),.048,big?half:6.69-half)
  }
}
export function pitches(m){
  soccer(m)
  m.floor(practice,0,.054,0,39.26,30.289,0xab5246,'sand',FX.ground,8,6)
  m.floor(baskets[2],0,.054,0,16.08,31.14,0xb4634b,'sand',FX.ground,4,7)
  for(const f of baskets)outsideCourt(m,f)
  m.floor(lawn,0,.046,0,49.028,22.36,0x658372,'sand',FX.ground,10,4)
  m.floor(lawn,-8.026,.057,0,1.72,22.76,0xeae3cc,'pave',FX.paving,.443,5.87)
  m.floor(gateball,0,.064,0,15.83,21.804,0x84b29b,'lawn',FX.ground,3,5)
  painter(m,gateball).frame(0,0,13.29,19.458,.064)
  for(const f of [...shuttle,...otherCourts])racket(m,f)
  racket(m,tennis,true)
}
function hoop(m,f){
  const tube=(a,b,r,c,n=7)=>m.beam(f.point(...a),f.point(...b),r,c,r,n)
  const pipe=(x,y,z,w,h,d,c=steel)=>m.box(f,x,y,z,w,h,d,c)
  pipe(0,.041,2.068,.379,.27,.435,0x949e8f)
  pipe(0,.312,2.068,.18,3.293,.19,0x708582)
  pipe(0,.218,2.069,.34,1.947,.36,0x28675f)
  pipe(0,3.501,1.326,.195,.184,1.634,0x677a78)
  tube([0,2.393,2.069],[0,3.534,.633],.05,steel)
  for(let s of [-1,1]){
    tube([0,3.596,1.649],[.651*s,3.937,.501],.044,steel)
    tube([0,3.597,1.649],[.621*s,3.171,.508],.036,steel)
  }
  pipe(0,2.988,.445,1.851,1.158,.094,white)
  for(const k of [-1,1]){
    pipe(k*.897,3.014,.392,.046,1.103,.018,0x343c3b)
    pipe(0,k<0?3.012:4.084,.392,1.8,.046,.018,0x343c3b)
    pipe(.323*k,3.062,.381,.042,.511,.015,red)
    pipe(0,k<0?3.064:3.514,.381,.653,.054,.015,red)
  }
  pipe(0,2.984,.355,.242,.122,.16,red)
  for(let j=0;j<20;j++){
    const a=j*pi/10,b=a+pi/10,rim=(a,r=.305,y=3.05)=>[r*Math.cos(a),y,r*Math.sin(a)]
    tube(rim(a),rim(b),.021,0xf25827)
    for(const s of [-1,1]){
      const u=rim(a+s*.186,.211,2.801)
      tube(rim(a),u,.007,white,4)
      tube(u,rim(a+s*.481,.177,2.582),.006,0xe7e1cc,4)
    }
  }
}
function goal(m,f){
  for(const s of [-1,1]){
    m.beam(f.point(3.66*s,.06,0),f.point(3.66*s,2.515,0),.059,white,.059,10)
    m.beam(f.point(3.66*s,2.474,0),f.point(3.66*s,2.474,1.21),.037,steel)
    m.beam(f.point(3.66*s,2.474,1.21),f.point(3.66*s,.074,1.85),.026,white)
    for(let j=0;j<15;j++){
      const a=j/14
      m.beam(f.point(3.66*s,.073,1.855*a),f.point(3.66*s,2.469,1.21*a),.006,white,.006,3)
    }
  }
  m.beam(f.point(-3.708,2.474,0),f.point(3.708,2.474,0),.061,white,.061,10)
  m.beam(f.point(-3.662,2.474,1.21),f.point(3.662,2.474,1.21),.025,steel)
  for(let i=0;i<=20;i++){
    const y=.071+.1199*i,z=1.856-.0323*i
    m.beam(f.point(-3.66,y,z),f.point(3.66,y,z),.007,white,.007,3)
    for(const s of [-1,1])m.beam(f.point(3.66*s,y,z),f.point(3.66*s,y,0),.007,white,.007,3)
  }
  for(let j=-30;j<=30;j++){
    m.beam(f.point(j*.122,.073,1.85),f.point(j*.122,2.474,1.21),.008,white,.008,3)
    m.beam(f.point(j*.122,2.474,1.21),f.point(j*.122,2.474,0),.008,white,.008,3)
  }
}

function barrier(m,{f,w,h,mesh}){
  const n=Math.ceil(w/(mesh===1?3.65:2.79))
  const c=mesh===1?0x376d58:0x344c4a
  for(let j=0;j<=n;j++){
    const x=-w*.5+j*w/n
    m.box(f,x,.038,0,.081,h+.084,.083,c)
    m.box(f,x,.03,0,.174,.178,.17,0x807f73)
    if(!j)continue
    const t=x-w/n/2
    m.wall(f,t,.155,0,w/n,h-.176,mesh===1?0x4c8476:0x566a6a,null,FX.mesh,w/n*8.2,h*8.2)
    for(const y of [h,.122,1.811])m.box(f,t,y,0,w/n,.043,.057,c)
  }
}
export function sportArt(m,sign){
  for(const q of fences)barrier(m,q)
  for(const f of nets)goal(m,f)
  for(const f of hoops)hoop(m,f)
  for(const f of [...shuttle,...otherCourts,tennis]){
    const d=f===tennis?11.53:6.296,h=f===tennis?1.021:1.593
    for(const k of [-1,1]){
      m.beam(f.point(k*d/2,.03,0),f.point(k*d/2,h+.067,0),.039,0x347361)
      m.box(f,k*d/2,.067,0,.186,.15,.46,0x2a5b49)
    }
    const net=f===tennis?.966:.741
    m.wall(f,0,h-net,0,d,net,0x2f3942,null,FX.mesh,d*14,net*14)
    m.box(f,0,h-.039,0,d,.057,.019,white)
    m.box(f,0,h-net,0,d,.018,.017,0x91a095)
  }
  for(const [a,b,k] of [[-3.88,-6.48,0],[3.93,-1.95,pi/2],[-2.9,5.01,pi/2]]){
    const f=gateball.move(a,b,k)
    for(const s of [-1,1])m.box(f,s*.118,.054,0,.014,.219,.014,white)
    m.box(f,0,.268,0,.245,.016,.014,white)
  }
  m.box(gateball,0,.063,0,.026,.393,.026,red,white)
  for(const [i,f] of poles.entries()){
    const h=i%4<2?11.74:7.481
    m.lathe(f,[[.041,.162,.162],[.542,.145,.145],[.685,.098,.098],[h,.067,.067]],steel,9)
    m.box(f,0,h-.172,0,1.755,.079,.081,iron)
    for(const x of [-.703,-.232,.232,.703]){
      m.box(f,x,h-.376,0,.43,.529,.269,iron)
      m.wall(f,x,h-.351,.144,.37,.448,0xc8d5d3,null,FX.light)
      m.floor(f,x,h-.38,0,.341,.21,0xe6e8e6,null,FX.light)
    }
  }
  for(const f of seatRows){
    for(const x of [-2.456,0,2.456]){
      m.box(f,x,.061,.344,.06,2.193,.06,steel)
      m.box(f,x,2.222,-.36,.066,.058,1.461,iron)
    }
    m.wall(f,0,.189,.389,4.92,2.04,0x315f70)
    m.box(f,0,2.23,-.31,5.021,.087,1.655,0x27809b)
    m.box(f,0,.092,0,4.869,.388,.448,iron)
    for(let i=-4;i<=4;i++){
      const col=i%2?0x2c7395:0x4a98b0
      m.box(f,i*.536,.479,0,.511,.056,.51,col)
      m.box(f,i*.536,.535,.225,.486,.387,.067,col)
    }
  }
  for(const [f,x,y,z,w,h,q] of [[football,-23.67,3.18,-42.722,8.31,1.266,sign.turf],
      [practice,-4.912,2.187,-14.9,5.223,.621,sign.outdoor],[lawn,5.323,1.386,-10.872,5.438,.633,sign.badminton],
      [lawn,-16.71,1.386,-10.872,4.553,.633,sign.gates]]){
    m.box(f,x,y,z,w,h,.049,0x465a55)
    m.wall(f,x,y,z+.027,w,h,0xffffff,q.key,FX.local)
  }
}

