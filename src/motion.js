import {walkSpan,underDeck} from './overpass.js'
import {angleDiff,clamp,rad,lerp} from './space.js'
import {cycle} from './gait.js'
export const places=[
  ['금곡로 상가거리',212.2,6.7,65,'금곡로'],
  ['금곡동 행정복지센터',179.8,108.5,155,'금곡로196번길'],
  ['금곡천 산책로',237.8,176.4,79,'금곡천'],
  ['어울림공원',556.8,133.4,237,'수변 산책길'],
  ['서수원칠보체육관',-232.42,-273.46,99,'서수원로577번길',-.084],
  ['금곡저수지',-544,-85.9,9,'누림공원'],
  ['칠보마을 상가거리',-731.9,17.8,187,'금곡로102번길'],
  ['LG빌리지 벚꽃길',-1361.1,-211.3,128,'금곡로37번길'],
  ['수변공원',-475.7,294.1,258,'금곡천'],
]
export const START_PITCH=.195
export class Walker{
  constructor(barriers){
    this.barriers=barriers
    this.x=0;this.z=0;this.yaw=0;this.pitch=START_PITCH
    this.phase=0; this.step=0;this.run=0;this.vx=0;this.vz=0;this.face=0
    this.first=false;this.auto=false;this.turnBase=null;this.sinceLook=10
    this.zoom=5.22;this.travel=0;this.lastLimit=-100
    this.go(...places[0].slice(1,4))
  }
  go(x,z,a){
    const p=this.barriers.safe(x,z)
    if(!p)return false
    ;[this.x,this.z]=p
    this.rise=0;this.span=null
    if(a!==undefined)this.yaw=a*rad
    this.pitch=this.first?.038:START_PITCH
    this.vx=this.vz=this.run=this.step=0;this.face=Math.PI-this.yaw;this.turnBase=null
    this.sinceLook=10
    return true
  }
  toggle(){
    this.first=!this.first
    this.pitch=this.first?.037:START_PITCH
    this.face=Math.PI-this.yaw
  }
  look(dx,dy){
    this.yaw+=dx;this.pitch=clamp(this.pitch+dy,this.first?-1.47:-.25,this.first?1.45:1.14)
    this.sinceLook=0;this.turnBase=null
  }
  stepInput(dt,x,fwd,turn,fast,locked=false){
    this.sinceLook+=dt
    if(turn)this.look(turn*dt*1.98,0)
    const magnitude=Math.min(1,Math.hypot(x,fwd))
    let direction=this.yaw+Math.atan2(x,fwd)
    if(this.auto && !this.first && !locked && magnitude>.02 && this.sinceLook>.22 && !turn){
      if(this.turnBase===null)this.turnBase=this.yaw
      direction=this.turnBase+Math.atan2(x,fwd)
      this.yaw+=angleDiff(this.yaw,direction)*(1-Math.exp(-dt*3.45))
    }else this.turnBase=null
    const target=magnitude*(fast?6.08:2.56)*(this.boost||1)*(this.indoor?.76:1)
    const damping=1-Math.exp(-dt*(target>0?12:19))
    this.vx=lerp(this.vx,Math.sin(direction)*target,damping)
    this.vz=lerp(this.vz,-Math.cos(direction)*target,damping)
    const dx=this.vx*dt,dz=this.vz*dt
    const raised=!this.indoor&&this.barriers.spans&&walkSpan(this,dx,dz)
    const [px,pz]=raised||this.barriers.slide(this.x,this.z,dx,dz)
    const d=Math.hypot(px-this.x,pz-this.z)
    const speed=d/Math.max(dt,.001)
    if(target>.01)this.face+=angleDiff(this.face,Math.PI-direction)*(1-Math.exp(-dt*13.6))
    this.x=px;this.z=pz
    this.travel+=d
    this.step=lerp(this.step,Math.min(1,speed*.62),1-Math.exp(-dt*14))
    this.run=lerp(this.run,clamp((speed-2.6)/3.2,0,1),1-Math.exp(-dt*8))
    this.phase+=cycle(d,this.step,this.run)
    return d
  }
  camera(camera,dt,reduceMotion=false){
    const dx=Math.sin(this.yaw),dz=-Math.cos(this.yaw)
    let pitch=this.pitch
    const bob=reduceMotion?0:Math.cos(2*this.phase)*.016*this.step
    if(this.first){
      camera.position.set(this.x,1.707+bob+(this.lift||0)-(this.pose===2?.47:0),this.z)
    }else{
      const narrow=camera.aspect<.82
      let dist=(this.indoor?3.72:this.zoom)*(narrow?1.04:1)
      const up=Math.sin(pitch),flat=Math.cos(pitch)
      if(up<0)dist=Math.min(dist,1.18/-up)
      for(let d=.18;d<=dist+.18;d+=.19){
        const u=this.x-dx*flat*d,v=this.z-dz*flat*d,h=1.55+up*d+(this.rise||0)
        if(!this.span&&this.barriers.check(u,v,.24,h,true)||(!this.indoor&&!this.span&&this.barriers.spans&&underDeck(u,v,h))){
          dist=Math.max(.1,d-.29)
          break
        }
      }
      this.camDist=this.camDist===undefined||dist<this.camDist||!dt?dist:lerp(this.camDist,dist,1-Math.exp(-dt*10))
      camera.position.set(this.x-dx*flat*this.camDist,1.66+up*this.camDist+bob*.32+(this.lift||0)*.63,this.z-dz*flat*this.camDist)
    }
    camera.rotation.set(-pitch,-this.yaw,0,'YXZ')
    camera.fov=(this.first?71:camera.aspect<.82?68:55)+(reduceMotion?0:2.7*this.run)
    camera.updateProjectionMatrix()
    return this.first||this.camDist<.64
  }
}

