import {lanePath} from './lanePath.js'
import {villageRoutes,speedOnBend,cx,cz} from './lgRoutes.js'
import {isBranch,scramble,stopForLight} from './signals.js'
import {origin as f,shade,FX} from './mesh.js'
import {directory} from './directory.js'
import {carParks} from './boulevard.js'
import {Instances} from './instances.js'
import {carDetails,farBody} from './carArt.js'
import {Track,random,wrap,clamp} from './space.js'
const colors=[0xebeae8,0x293744,0x7f9caf,0xabaeae,0xeef4f5,0xc94a31,0xe6e6dd,0xeeeeed,0xf2f1ed,0xf2f1ed,0xeeeeed,0xebebe5,0xebebe5]
const trim=0x222836,tyre=0x25272b,mirror=0xaeb6b9
function vehicle(m,id,detail=false,signs){
  const body=colors[id],bus=id>=7,suv=id===1||id===4
  const red=id===8||id===9
  const l=bus?5.25:suv?2.3:2.23,w=bus?1.24:suv?.972:.906
  if(detail&&!bus){carDetails(m,id,body);return}
  const box=(x,y,z,a,b,c,d)=>m.box(f,x,y,z,a,b,c,d)
  if(bus){
    box(0,.354,0,w*2,2.72,l*2,red?0xe8e9e3:0xe2e7e6)
    box(0,.345,0,w*2+.043,.775,l*2+.05,red?0xc6233c:0x168a7e)
    box(0,1.392,0,w*2+.05,1.583,l*2+.042,0x222f3b)
    box(0,3.061,0,1.83,.289,4.83,0x9dacaf)
    const board=id===11?signs.route13:id===12?signs.routeEnd:id===8?signs.coach:id===9?signs.coachBack:id===10?signs.greenBack:null
    const back=f.move(0,0,Math.PI)
    m.wall(back,0,2.604,l+.051,1.917,.359,0xffffff,board?.key||'busLine',board?FX.local:FX.sign)
    m.wall(back,0,1.381,l+.034,2.324,1.192,0x314656,'street',FX.carWindow)
    m.wall(back,0,1.138,l+.044,1.084,.194,0xffffff,id>10?signs.routeSide.key:red?signs.coachLogo.key:'busLabel',red||id>10?FX.local:FX.sign)
    if(detail){
      m.box(back,0,.331,l+.017,2.405,.127,.105,0x373940)
      m.wall(back,0,.744,l+.047,1.579,.306,0x919896,'extractor',FX.vent)
      for(let j=1;j<=5;j++)m.wall(back,0,1.477+.178*j,l+.056,2.19,.009,0x484d51)
      for(const a of [-1,1]){
        m.box(back,1.151*a,.582,l+.013,.035,.661,.045,0xbbc1c0)
        m.box(back,.754*a,.434,l+.044,.155,.058,.025,0xc0b495)
        m.wall(back,.99*a,1.091,l+.058,.161,.052,0xff9d33)
        m.box(f,a*1.193,.316,-3.891,.073,.213,.89,0x232b2e)
      }
    }
    m.wall(f,0,2.396,l+.044,2.37,.496,0xffffff,board?.key||'busLine',board?FX.local:FX.sign)
    if(red)box(0,.798,l+.026,2.47,.296,.021,0xcc1d39)
    for(let s of [-1,1]){
      const side=f.move(0,0,s*Math.PI*.5)
      for(let j=0;j<8;j++){
        const x=(j-3.5)*1.29
        m.wall(side,x,1.53,w+.031,1.21,1.244,red?0x455d6b:0x738a91,'street',FX.carWindow,1,1)
      }
      if(red){
        m.wall(side,0,1.056,w+.034,10.41,.339,0xe7e9e5)
        m.wall(side,0,.488,w+.038,3.61,.53,0xffffff,signs.coachSide.key,FX.local)
        m.wall(side,1.88*s,1.641,w+.049,1.641,.335,0xffffff,signs.coachLogo.key,FX.local)
        for(let k=-4;k<=4;k++)m.wall(side,k*1.138,.363,w+.048,.011,.947,0x693037)
        m.wall(side,-2.8*s,1.734,w+.051,1.135,.341,0xffffff,board.key,FX.local)
      }else m.wall(side,0,.486,w+.032,3.996,.669,0xffffff,id>10?signs.routeSide.key:'busLabel',id>10?FX.local:FX.sign)
      for(let x of [-3.786,1.85])if(s<0){
        m.wall(side,x,.464,w+.042,1.27,2.41,0x1f3340)
        for(let t of [-1,1])m.wall(side,x+t*.301,.582,w+.046,.552,2.17,0x445a61,null,FX.glass)
      }
    }
  }else{
    farBody(m,id,body)
  }
  if(detail){carDetails(m,7,body,true);return}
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
  const signs=directory(map.buildings?map:{buildings:[]}).street
  const pools=colors.map((_,i)=>new Instances(world,m=>vehicle(m,i,false,signs),42))
  const close=colors.map((_,i)=>new Instances(world,m=>vehicle(m,i,true,signs),28,world.materials.drive,true,true))
  const lights=new Instances(world,m=>{
    for(const s of [-1,1]){
      m.floor(f,s*.774,.0,4.133,2.74,8.12,0xffefcf,null,FX.beams)
      m.wall(f,s*.572,.318,.045,.74,.74,0xb8d7ff,'glow',FX.glow)
    }
  },74,world.materials.halo,false)
  const shadow=new Instances(world,m=>m.floor(f,0,0,0,2.92,5.62,0xffffff,'shadow',FX.shade),125,world.materials.shade,false)
  const lanes=[],rng=random(903)
  const sets=[...pools,...close,lights,shadow]
  const village=villageRoutes(map.roads)
  for(const road of map.roads){
    const [name,w,,poly]=road
    if(w<11.9||village?.south===road)continue
    const route=new Track(poly)
    if(route.length<120)continue
    for(const s of [-1,1])for(let lane=0;lane<(w>18?3:2);lane++){
      const offset=(lane+.5)*w/(w>18?6:4)
      const link=village?.east===road?village.link(s,lane):null
      const track=link?link.track:lanePath(route,offset*s)
      const p=link?link.p:poly
      const localBus=link&&s<0&&link.outer
      // Keep the two curbside bus lines frequent. Leave a longer headway on
      // through lanes so rush-hour queues can disperse during one green.
      const spacing=lane===2?73:76+lane*11
      const cars=[],n=Math.max(1,Math.floor(track.length/spacing))
      for(let k=0;k<n;k++){
        const red=k%12===7&&name==='금곡로'
        const line=name==='서수원로'?s>0?11:12:red?s>0?8:9:s>0?7:10
        const pace=.92+rng()*.138
        cars.push({pace,d:(k+.736*rng())/n*track.length,speed:8,id:(lane===2&&k%6===1||localBus&&k%13===5)?line:Math.floor(rng()*7)})
      }
      const stops=[],shelters=[]
      // Project each curbside stop only onto its own direction of travel.
      if(lane===2||localBus)for(const [x,z,u,v,name] of map.bus||[]){
        if(link&&Math.abs(x-cx)<32&&Math.abs(z-cz)<32){
          if(localBus&&name.startsWith('LG빌리지3차'))shelters.push(track.length-track.project(x,z)-1.8)
          continue
        }
        if(localBus&&x>-950)continue
        if(link?.branch&&x<-950&&z>1)continue
        let best=Infinity
        for(let j=1;j<p.length;j++){
          const [a,b]=p[j-1],dx=p[j][0]-a,dz=p[j][1]-b
          if((dx*u+dz*v)*s<=0)continue
          const l=Math.hypot(dx,dz),t=clamp(((x-a)*dx+(z-b)*dz)/(l*l),0,1)
          const r=Math.hypot(x-a-t*dx,z-b-t*dz)
          if(r<best)best=r
        }
        if(best<w*.5+3.22&&best>w*.35){
          const at=track.project(x,z)
          shelters.push((s>0?at:track.length-at)-1.8)
        }
      }
      for(const [x,z,u,v,ww] of map.cross){
        if(w!==ww)continue
        let nearest=Infinity
        for(let i=1;i<p.length;i++){
          const [x0,z0]=p[i-1],dx=p[i][0]-x0,dz=p[i][1]-z0,l=Math.hypot(dx,dz)
          const q=clamp(((x-x0)*dx+(z-z0)*dz)/(l*l),0,1),d=Math.hypot(x-x0-dx*q,z-z0-dz*q)
          if(d<nearest && (dx*u+dz*v)*s<0)nearest=d
        }
        if(nearest<1){
          const at=track.project(x,z)
          stops.push([s>0?at:track.length-at,isBranch(u,v),scramble(x,z)])
        }
      }
      lanes.push({track,cars,s,stops,shelters,link,speed:11.4-lane*1.16})
    }
  }
  return function update(player,dt,time,persons=[]){
    const vehicles=[]
    for(const q of sets)q.reset()
    // The branch crosses both lanes. Give circulating traffic priority
    // until the rear bumper clears. Once a driver commits, hold the other
    // stream out even if the first vehicle brakes for a pedestrian.
    let entering=false,circulating=false,priority=false
    if(village)for(const lane of lanes){
      const gate=lane.link?.merge
      if(!gate)continue
      for(const car of lane.cars){
        const d=car.d-gate.at,half=car.id>=7?5.4:2.38
        if(d-half>15.6||d+half< -26)continue
        if(!gate.entering)priority=true
        if(d+half< -10.42)continue
        if(gate.entering)entering=true
        else circulating=true
      }
    }
    for(const lane of lanes){
      const {track,cars,s,stops,shelters,speed,link}=lane
      for(let i=0;i<cars.length;i++){
        const car=cars[i],L=track.length,next=cars[(i+1)%cars.length]
        const [x,z,dx,dz]=track.at(s>0?car.d:L-car.d)
        const yaw=Math.atan2(dx*s,dz*s),rx=player.x-x,rz=player.z-z
        const spacing=next===car?90:wrap(next.d-car.d,L)
        const bumper=(car.id>=7?5.28:2.36)+(next.id>=7?5.28:2.36)
        let gap=spacing-(next.id>=7?8.84:5.31)
        for(const [stop,side,walk] of stops){
          const ahead=stop-car.d
          if(ahead<0||ahead>39)continue
          const clearance=ahead-(car.id>=7?5.44:2.35)-3
          if(clearance>=-.24&&stopForLight(time,side,clearance,car.speed,walk))gap=Math.min(gap,ahead-3)
        }
        if(!(player.rise>1)&&Math.abs(rx*dz-rz*dx)<1.59){
          const advance=(rx*dx+rz*dz)*s
          if(advance>0)gap=Math.min(gap,advance-(player.vulnerable===false?3.2:1.14))
        }
        gap-=car.id>=7?5.44:2.35
        if(car.id>=7){
          if(car.departAt>time)gap=0
          else for(const stop of shelters){
            const ahead=stop-car.d
            if(ahead<0||ahead>23||car.stop===stop&&time<car.departAt+6)continue
            if(ahead<.38){
              car.departAt=time+(car.id===8||car.id===9?3.9:5.2);car.stop=stop;gap=0
            }else gap=Math.min(gap,ahead*1.42)
          }
        }
        if(rx*rx+rz*rz<90*90)for(const q of persons){
          const ax=q.x-x,az=q.z-z
          if(q.cellar||q.rise>1||Math.abs(ax)>25||Math.abs(az)>25)continue
          const ahead=(ax*dx+az*dz)*s
          if(ahead>0&&Math.abs(ax*dz-az*dx)<1.28)gap=Math.min(gap,ahead-.85)
        }
        const gate=link?.merge
        if(gate&&(gate.entering?!entering&&(priority||circulating):entering)){
          const wait=gate.at-11.43-(car.id>=7?5.4:2.38)-car.d
          if(wait>-.731&&wait<28)gap=Math.min(gap,Math.max(0,wait)*1.84)
        }
        const limit=speedOnBend(link,car.d,s,speed)*car.pace,wish=clamp(gap*.91,0,limit)
        const decelerating=car.speed>wish+.32
        car.speed=clamp(wish,Math.max(0,car.speed-dt*7.86),car.speed+dt*2.83)
        if(next!==car&&dt>0)car.speed=Math.min(car.speed,Math.max(0,(spacing-bumper-1.117)/dt))
        if(car.brake>0){car.brake-=dt;car.speed=0}
        if(rx*rx+rz*rz<70**2)vehicles.push({x,z,dx:dx*s,dz:dz*s,speed:car.speed,half:car.id>=7?5.25:2.26,width:car.id>=7?1.27:.94,car})
        car.d=wrap(car.d+car.speed*dt,L)
        if(rx*rx+rz*rz>215**2)continue
        const coach=car.id>=7,suv=car.id===1||car.id===4
        const near=rx*rx+rz*rz<(world.lite?19:40)**2
        if(near){
          const radius=coach?.454:.326,axle=coach?3.18:suv?1.555:1.43
          close[car.id].place(x,z,yaw,1,.076,1,1,[car.d/radius,Number(decelerating||car.speed<.287),axle,radius])
        }else pools[car.id].place(x,z,yaw)
        if(rx*rx+rz*rz<86**2&&(world.uniforms?.night?.value||0)>.09){
          const front=coach?5.35:suv?2.35:2.28
          lights.place(x+dx*s*front,z+dz*s*front,yaw,1,.093,coach?1.615:1,1)
        }
        shadow.place(x,z,yaw,1,.105,car.id>=7?1.39:1,car.id>=7?2.24:1.12)
      }
    }
    if(map.buildings?.length)for(const {f,id} of carParks){
      if(id<0)continue
      const dd=(f.x-player.x)**2+(f.z-player.z)**2
      if(dd>152**2)continue
      const yaw=-Math.atan2(f.v,f.u)
      if(dd<(world.lite?18:36)**2){
        close[id].place(f.x,f.z,yaw,1,.074,1,1,[0,0,id===1||id===4?1.555:1.43,.326])
      }else pools[id].place(f.x,f.z,yaw)
      shadow.place(f.x,f.z,yaw,1,.088,1,1.082)
    }
    for(const q of sets)q.update()
    return vehicles
  }
}

