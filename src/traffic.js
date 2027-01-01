import {origin as f,shade,FX} from './mesh.js'
import {Instances} from './instances.js'
import {carDetails} from './carArt.js'
import {Track,random,wrap,clamp} from './space.js'
const colors=[0xebeae8,0x293744,0x7f9caf,0xabaeae,0xeef4f5,0xc94a31,0xe6e6dd,0xeeeeed]
const glass=0x3c4f5e,trim=0x222836,tyre=0x25272b,mirror=0xaeb6b9
function vehicle(m,id,detail=false){
  const body=colors[id],bus=id===7,suv=id===1||id===4
  const l=bus?5.25:suv?2.3:2.23,w=bus?1.24:suv?.972:.906,h=bus?3.14:suv?1.75:1.469
  if(detail&&!bus){carDetails(m,id,body);return}
  const box=(x,y,z,a,b,c,d)=>m.box(f,x,y,z,a,b,c,d)
  const frame=(y,front,back,width)=>{
    const a=width*.76,b=width*.969
    return [[-a,y,front],[a,y,front],[width,y,front*.894],[width,y,back*.87],[b,y,back*.944],[a,y,back],[-a,y,back],[-b,y,back*.944],[-width,y,back*.87],[-width,y,front*.894]]
  }
  const loft=(A,B,col,fx=0)=>{
    for(let j=0;j<A.length;j++){const k=(j+1)%A.length;m.quad(A[j],A[k],B[k],B[j],null,col,null,fx)}
  }
  if(bus){
    box(0,.354,0,w*2,2.72,l*2,0xe2e7e6)
    box(0,.345,0,w*2+.043,.72,l*2+.05,0x168a7e)
    box(0,1.433,0,w*2+.05,1.46,l*2+.042,0x253646)
    box(0,3.061,0,1.83,.289,4.83,0x9dacaf)
    m.wall(f,0,2.396,l+.029,2.37,.496,0xffffff,'busLine',FX.sign)
    for(let s of [-1,1]){
      const side=f.move(0,0,s*Math.PI*.5)
      for(let j=0;j<8;j++){
        const x=(j-3.5)*1.29
        m.wall(side,x,1.53,w+.031,1.21,1.244,0x92afba,'fac5',FX.glass,.19,.23)
      }
      m.wall(side,0,.486,w+.032,3.996,.669,0xffffff,'busLabel',FX.sign)
      for(let x of [-3.786,1.85])if(s<0){
        m.wall(side,x,.464,w+.042,1.27,2.41,0x1f3340)
        for(let t of [-1,1])m.wall(side,x+t*.301,.582,w+.046,.552,2.17,0x445a61,null,FX.glass)
      }
    }
  }else{
    const base=frame(.248,l*.968,-l*.956,w*.939),sill=frame(.449,l,-l,w),belt=frame(.841,l*.976,-l*.998,w)
    const hood=frame(.921,1.236,-(suv?2.112:1.763),w*.94),roof=frame(h-.068,.503,-(suv?1.735:1.244),w*.819)
    loft(base,sill,shade(body,.69));loft(sill,belt,body)
    loft(belt,hood,shade(body,1.012));loft(hood,roof,glass,FX.glass)
    const top=frame(h,.454,-(suv?1.68:1.158),w*.78);loft(roof,top,body)
    m.poly(top.map(p=>[p[0],p[2]]),h,body)
    for(let s of [-1,1]){
      m.beam([s*w*.933,.903,-.32],[s*w*.828,h-.04,-.32],.059,trim)
      m.beam([s*w*.923,.911,1.14],[s*w*.827,h-.051,.414],.042,body)
      m.beam([s*w*.91,.91,suv?-1.98:-1.688],[s*w*.826,h-.06,suv?-1.622:-1.18],.065,body)
      box(s*(w+.04),.916,.814,.222,.114,.173,body)
      for(let j of [.075,-1.07])box(s*w,.743,j,.036,.031,.193,mirror)
      box(s*w,.36,0,.02,.087,2.075,shade(body,.58))
    }
    if(id===6){
      box(0,h,0,.627,.191,.286,0xef9c2a)
      for(const s of [-1,1])box(s*w,.539,0,.02,.163,2.5,0xef9c2a)
    }
  }
  if(detail){carDetails(m,id,body,true);return}
  const radius=bus?.454:.326
  for(let s of [-1,1]){
    for(let t of [-1,1]){
      const z=t*(bus?3.18:suv?1.555:1.43)
      m.beam([(w-.209)*s,radius,z],[(w+.021)*s,radius,z],radius,tyre,radius,14)
      m.beam([(w+.021)*s,radius,z],[(w+.022)*s,radius,z],radius,tyre,0,14)
      m.beam([(w+.023)*s,radius,z],[(w+.036)*s,radius,z],radius*.656,mirror,0,12)
      m.beam([(w+.036)*s,radius,z],[(w+.047)*s,radius,z],radius*.322,trim,0,8)
    }
    m.wall(f,s*w*.635,.596,l+.031,.433,.147,0xffedc2,null,FX.light)
    m.wall(f.move(0,0,Math.PI),s*w*.657,.608,l+.03,.474,.142,0xc92823,null,FX.tail)
  }
  box(0,.479,l+.024,.803,.208,.072,trim)
  for(const s of [-1,1])box(0,.44,s*(l+.065),.48,.13,.035,0xe5e6dc)
}
export function traffic(world,map){
  const pools=colors.map((_,i)=>new Instances(world,m=>vehicle(m,i),21))
  const close=colors.map((_,i)=>new Instances(world,m=>vehicle(m,i,true),15,world.materials.drive,true,true))
  const lights=new Instances(world,m=>{
    for(const s of [-1,1]){
      m.floor(f,s*.774,.0,4.133,2.74,8.12,0xffefcf,null,FX.beams)
      m.wall(f,s*.572,.318,.045,.74,.74,0xb8d7ff,'glow',FX.glow)
    }
  },74,world.materials.halo,false)
  const shadow=new Instances(world,m=>m.floor(f,0,0,0,2.92,5.62,0xffffff,'shadow',FX.shade),125,world.materials.shade,false)
  const lanes=[],rng=random(903)
  const sets=[...pools,...close,lights,shadow]
  for(const [name,w,,p] of map.roads){
    if(w<11.9)continue
    const track=new Track(p)
    if(track.length<120)continue
    for(const s of [-1,1])for(let lane=0;lane<(w>18?3:2);lane++){
      const cars=[],n=Math.max(1,Math.floor(track.length/(49+lane*12)))
      for(let k=0;k<n;k++)cars.push({d:(k+.66*rng())/n*track.length,speed:8,id:lane===2&&k%6===1?7:Math.floor(rng()*7)})
      const stops=[]
      for(const [x,z,u,v,ww] of map.cross){
        if(w!==ww)continue
        let nearest=Infinity,at=0
        for(let i=1;i<p.length;i++){
          const [x0,z0]=p[i-1],dx=p[i][0]-x0,dz=p[i][1]-z0,l=Math.hypot(dx,dz)
          const q=clamp(((x-x0)*dx+(z-z0)*dz)/(l*l),0,1),d=Math.hypot(x-x0-dx*q,z-z0-dz*q)
          if(d<nearest && (dx*u+dz*v)*s<0){nearest=d;at=track.s[i-1]+l*q}
        }
        if(nearest<1)stops.push(s>0?at:track.length-at)
      }
      lanes.push({track,cars,s,stops,speed:11.4-lane*1.16,off:(lane+.5)*w/(w>18?6:4)})
    }
  }
  return function update(player,dt,time,persons=[]){
    const vehicles=[]
    for(const q of sets)q.reset()
    for(const {track,cars,s,stops,speed,off} of lanes){
      for(let i=0;i<cars.length;i++){
        const car=cars[i],L=track.length,next=cars[(i+1)%cars.length]
        const [x,z,dx,dz]=track.at(s>0?car.d:L-car.d,off*s)
        const yaw=Math.atan2(dx*s,dz*s),rx=player.x-x,rz=player.z-z
        let gap=(next===car?90:wrap(next.d-car.d,L))-(next.id===7?7.1:3.85)
        if(time%22>=12)for(const stop of stops)if(stop>=car.d)gap=Math.min(gap,stop-car.d-3)
        if(Math.abs(rx*dz-rz*dx)<1.59){
          const advance=(rx*dx+rz*dz)*s
          if(advance>0)gap=Math.min(gap,advance-(player.vulnerable===false?3.2:1.14))
        }
        gap-=car.id===7?5.44:2.35
        if(rx*rx+rz*rz<90*90)for(const q of persons){
          const ax=q.x-x,az=q.z-z
          if(q.cellar||Math.abs(ax)>25||Math.abs(az)>25)continue
          const ahead=(ax*dx+az*dz)*s
          if(ahead>0&&Math.abs(ax*dz-az*dx)<1.28)gap=Math.min(gap,ahead-.85)
        }
        const wish=clamp(gap*.97,0,speed)
        const decelerating=car.speed>wish+.32
        car.speed=clamp(wish,Math.max(0,car.speed-dt*7.86),Math.min(speed,car.speed+dt*2.83))
        if(gap<.08 && next!==car && wrap(next.d-car.d,L)<(car.id===7?8:5))car.speed=0
        if(car.brake>0){car.brake-=dt;car.speed=0}
        if(rx*rx+rz*rz<70**2)vehicles.push({x,z,dx:dx*s,dz:dz*s,speed:car.speed,half:car.id===7?5.25:2.26,width:car.id===7?1.27:.94,car})
        car.d=wrap(car.d+car.speed*dt,L)
        if(rx*rx+rz*rz>215**2)continue
        const coach=car.id===7,suv=car.id===1||car.id===4
        const near=rx*rx+rz*rz<(world.uniforms?.quality?.value===0?17:40)**2
        if(near){
          const radius=coach?.454:.326,axle=coach?3.18:suv?1.555:1.43
          close[car.id].place(x,z,yaw,1,.076,1,1,[car.d/radius,Number(decelerating||car.speed<.287),axle,radius])
        }else pools[car.id].place(x,z,yaw)
        if(rx*rx+rz*rz<86**2&&(world.uniforms?.night?.value||0)>.09){
          const front=coach?5.35:suv?2.35:2.28
          lights.place(x+dx*s*front,z+dz*s*front,yaw,1,.093,coach?1.615:1,1)
        }
        shadow.place(x,z,yaw,1,.105,car.id===7?1.39:1,car.id===7?2.24:1.12)
      }
    }
    for(const q of sets)q.update()
    return vehicles
  }
}

