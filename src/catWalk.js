// The street cat belongs to the same world as the player. Its camera is
// temporary and never moves the player or changes their chosen perspective.
import * as T from 'three'
import {random,angleDiff,clamp,lerp} from './space.js'
import {origin,MeshData,FX} from './mesh.js'
import {tabby} from './tabby.js'

const a=Math.atan2(-22.9,54.5),u=Math.cos(a),v=Math.sin(a)
const streetAxis=Math.atan2(-u,-v)
const ground=.051
// Shape of the silhouette over the gait, in metres. A fixed envelope avoids
// zooming in and out as the paws move or the tip of the tail flicks.
const envelope=[
  [-.106,.47,.302],[.106,.47,.302],[-.121,.34,.342],[.121,.34,.342],
  [0,.305,.387],[0,.442,.357],[0,.24,.378],
  [-.09,0,.329],[.09,0,.329],[-.09,0,-.304],[.09,0,-.304],
  [-.118,.31,-.206],[.118,.31,-.206],
  [-.28,.474,-.445],[-.066,.474,-.445],[-.275,.239,-.45],[-.062,.239,-.45]
]
function ramp(d){
  const x=clamp(d,0,1)
  return x*x*(3-2*x)
}
// Give the street trees, sign posts and parked bikes space. Both the
// orientation and the stride follow the same curved path.
function lateral(d){
  return 1.982+.061*Math.sin(.51*d)+1.52*ramp((21.3-d)/8.8)+1.67*ramp((d-24.5)/6.84)
}

export class CatWalk{
  constructor(world){
    const group=this.group=new T.Group()
    this.rng=random(57248)
    this.rig=tabby(world,group)
    this.rig.uniforms.baseY.value=ground
    const shade=(w,h,y)=>{
      const m=new MeshData()
      m.floor(origin,0,y,0,w,h,0xffffff,'shadow',FX.shade)
      const mesh=new T.Mesh(m.geometry(),world.materials.shade)
      group.add(mesh);return mesh
    }
    shade(.48,1.01,.002)
    shade(.278,.694,.0025)
    this.paws=Array.from({length:4},()=>shade(.116,.169,.003))
    world.outside.add(group)
    this.d=25.25;this.sign=-1;this.angle=streetAxis
    this.phase=.17;this.active=false
    this.t=0;this.stopAt=7.31;this.resumeAt=0;this.speed=.452
    this.interest=0;this.target=0;this.sniff=0;this.lower=0;this.turnTime=0
    this.center={x:0,z:0,vulnerable:false,observer:true,yaw:0,
      task:'cat',name:'길고양이',id:'cat',radius:3.45}
    this.called=-30;this.attendUntil=0;this.engaged=0;this.attention=0
    this.dashUntil=0;this.avoid=0;this.dodge=0;this.fleeAt=-30
    this.ray=new T.Raycaster();this.hit=new T.Sphere()
    this.orbit=0;this.elevation=0;this.zoom=1.245
    this.step(0,this.center)
  }
  set(enabled){
    this.active=enabled
    this.orbit=0;this.elevation=0;this.zoom=1.245
  }
  turn(dx,dy){
    this.orbit-=dx
    this.elevation=clamp(this.elevation+dy,-.117,1.14)
  }
  meeting(barriers){
    const {x,z}=this.center
    const heading=streetAxis+(this.sign<0?0:Math.PI)
    for(const a of [1.08,.79,1.42,.51,1.956,.24,0]){
      const yaw=heading+this.sign*a,dx=Math.sin(yaw),dz=Math.cos(yaw)
      const px=x+dx*2.51,pz=z+dz*2.51
      if(barriers.check(px,pz,.57)||barriers.check(x+dx*1.27,z+dz*1.27,.22))continue
      return ['금곡로 · 길고양이',px,pz,-yaw*180/Math.PI]
    }
    return null
  }
  frameMeeting(player){
    // Stand beside the path. Leave the forward path clear and frame the cat
    // next to the avatar, including in a narrow portrait viewport.
    if(player.first)player.pitch=.51
    else {player.yaw+=this.sign*.426;player.pitch=.362}
    this.lower=.27
    this.resumeAt=Math.max(this.resumeAt,this.t+3.9)
    this.stopAt=Math.max(this.stopAt,this.resumeAt+4.15)
  }
  // A direct call or a tap on the animal. No automatic greeting or modal.
  signal(player){
    if(this.t-this.called<2.25||this.t<this.dashUntil)return false
    if(!this.active&&(player.indoor||Math.hypot(player.x-this.center.x,player.z-this.center.z)>this.center.radius))return false
    this.called=this.t
    this.attendUntil=this.t+2.73+this.rng()*1.27
    this.stopAt=this.attendUntil+4.44+this.rng()*4.91
    this.resumeAt=this.attendUntil+.17
    this.lower=0
    return true
  }
  tapped(camera,x,y){
    this.ray.setFromCamera({x,y},camera)
    const {center}=this.hit
    this.group.updateMatrixWorld()
    for(const [bone,a,b,c,r] of [[1,0,.343,.264,.123],[0,0,.218,.094,.125],[0,0,.23,-.055,.126],
      [0,0,.25,-.167,.115],[4,-.04,.044,.155,.078],[7,.04,.044,.155,.078],
      [10,-.04,.049,-.136,.078],[13,.04,.049,-.136,.078]]){
      center.set(a,b,c).applyMatrix4(this.rig.bones[bone]).applyMatrix4(this.group.matrixWorld)
      this.hit.radius=r
      if(this.ray.ray.intersectsSphere(this.hit))return true
    }
    return false
  }
  // Keep a comfortable distance from fast approaches. The escape direction
  // stays inside the walking strip, never stepping out into traffic.
  yieldTo(player,t){
    if(this.active||player.observer||player.indoor||t-this.fleeAt<3)return
    const x=this.center.x-player.x,z=this.center.z-player.z,d=Math.hypot(x,z)
    if(d>2.37)return
    const closing=(x*(player.vx||0)+z*(player.vz||0))/Math.max(d,.05)
    if(d>.64&&closing<3.41)return
    this.fleeAt=t;this.attendUntil=0
    this.dashUntil=t+1.11;this.resumeAt=0;this.stopAt=t+2.33
    this.dodge=(x*v-z*u>-.11?1:-1)*.803
    if(this.d>15.4&&this.d<28.2)this.dodge=.727
    this.lower=0
  }
  step(dt,player){
    const t=this.t+=dt,r=this.rng
    this.yieldTo(player,t)
    if(!this.active&&t<this.attendUntil&&Math.hypot(player.x-this.center.x,player.z-this.center.z)>5.31)this.attendUntil=t
    const listening=t<this.attendUntil,dash=t<this.dashUntil
    const blend=1-Math.exp(-dt*5.39)
    this.engaged=lerp(this.engaged,listening?1:0,blend)
    this.avoid=lerp(this.avoid,dash?this.dodge:0,1-Math.exp(-dt*(dash?4.8:1.48)))
    const look=this.active?angleDiff(0,this.orbit+.247):angleDiff(this.angle,Math.atan2(player.x-this.center.x,player.z-this.center.z))
    this.attention=lerp(this.attention,listening?(this.active?.046-this.elevation*.584:-.55):0,blend)
    if(listening){
      this.target=clamp(look,-.84,.84)
      this.lower=0
    }else if(this.d<7.7&&this.sign<0 || this.d>46&&this.sign>0){
      this.sign*=-1
      this.resumeAt=t+2.33;this.stopAt=t+7+r()*7
      this.target=this.sign*.45;this.lower=.15;this.turnTime=t+1.84
    }else if(t>this.stopAt){
      this.resumeAt=t+1.55+2.84*r()
      this.stopAt=this.resumeAt+5+r()*12
      this.lower=r()<.47?.23:.91
      this.target=(r()<.5?-1:1)*(.19+.35*r())
    }else if(t>this.resumeAt){
      this.target=.045*Math.sin(t*1.85)+.097*Math.sin(t*.478)
      this.lower=0
    }
    const moving=t>=this.resumeAt,pace=moving?(dash?1.254:.457+.037*Math.sin(t*1.97)+.085*Math.sin(t*.48)):0
    const slope=(lateral(this.d+.05)-lateral(this.d-.05))*10
    const path=streetAxis+(this.sign<0?0:Math.PI)+Math.atan(slope)
    const desired=listening&&!this.active?this.angle+look:path
    const diff=angleDiff(this.angle,desired)
    this.angle+=clamp(diff,-dt*1.97,dt*1.97)
    this.speed=lerp(this.speed,pace,1-Math.exp(-dt*5.5))
    this.d-=Math.cos(this.angle-streetAxis)*this.speed*dt*Math.max(0,Math.cos(this.angle-path))
    this.phase+=this.speed*dt/.42
    const turn=this.turnTime>t||Math.abs(diff)>.23
    if(turn)this.phase+=dt*.811
    const step=clamp(this.speed/.37+(turn?.31:0),0,1)
    this.sniff=lerp(this.sniff,this.lower,1-Math.exp(-dt*2.54))
    this.interest=lerp(this.interest,this.target,1-Math.exp(-dt*2.99))
    const offset=lateral(this.d)+this.avoid
    const x=187+u*this.d+v*offset,z=28.1+v*this.d-u*offset
    this.group.position.set(x,ground,z)
    this.group.rotation.y=this.angle+.019*Math.sin(t*1.29)
    this.center.x=x;this.center.z=z;this.center.yaw=this.angle
    const range=this.active?0:Math.hypot(player.x-x,player.z-z)
    this.group.visible=range<32
    this.rig.coat.visible=range<4.8
    if(this.group.visible){
      this.rig.pose(t,this.phase,step,this.interest,this.sniff,this.engaged,this.attention,t-this.called)
      this.paws.forEach((m,i)=>{
        const a=this.rig.bones[4+3*i].elements
        m.position.set((i%2?.041:-.041)+a[12],0,(i>1?-.143:.156)+a[14])
        m.scale.setScalar(1+a[13]*3)
        m.visible=a[13]<.042
      })
    }
    return this.center
  }
  camera(camera,barriers){
    const {x,z}=this.center
    const yaw=this.angle+this.orbit+.247
    const dx=Math.sin(yaw),dz=Math.cos(yaw),r=1.245*Math.cos(this.elevation)
    const h=.19+1.245*Math.sin(this.elevation)
    const narrow=clamp((.975-camera.aspect)*2.49,0,1),side=Math.sin(this.orbit+.247)
    const bias=lerp(clamp(camera.aspect*.098-.024,.046,.135),.029*side,narrow)
    const fov=43.2+narrow*(7.8+6.28*side*side)
    const aim=ground+.318-this.sniff*.011-.04*narrow
    camera.position.set(x+dx*r,ground+Math.max(.065,h),z+dz*r)
    camera.lookAt(x+dz*bias,aim,z-dx*bias)
    camera.updateMatrix()
    const e=camera.matrix.elements,pos=camera.position
    const sa=Math.sin(this.angle),ca=Math.cos(this.angle)
    const half=Math.tan(fov*Math.PI/360)
    let back=0
    // Project the extremities onto the unmodified camera basis, then
    // back up just enough for a full-body view on narrow screens.
    for(const [a,b,c] of envelope){
      const q=x+ca*a+sa*c-pos.x,g=ground+b-pos.y,k=z-sa*a+ca*c-pos.z
      const sx=Math.abs(e[0]*q+e[1]*g+e[2]*k)/camera.aspect
      const sy=Math.abs(e[4]*q+e[5]*g+e[6]*k)
      const depth=-(e[8]*q+e[9]*g+e[10]*k)
      back=Math.max(back,Math.max(sx,sy)/(.922*half)-depth)
    }
    back+=this.zoom-1.245
    pos.x+=e[8]*back;pos.z+=e[10]*back
    pos.y=Math.max(ground+.061,pos.y+e[9]*back)
    camera.fov=fov
    if(barriers){
      const vx=pos.x-x,vy=pos.y-aim,vz=pos.z-z
      const distance=Math.hypot(vx,vy,vz)
      for(let d=.45;d<distance+.1;d+=.108){
        const k=d/distance
        if(!barriers.check(x+vx*k,z+vz*k,.134,aim+vy*k))continue
        const q=clamp((d-.14)/distance,.32,1)
        pos.set(x+vx*q,aim+vy*q,z+vz*q)
        camera.fov=Math.min(85,Math.atan(half/q)*360/Math.PI)
        break
      }
    }
    camera.lookAt(x+dz*bias,aim,z-dx*bias)
    camera.near=.032
    camera.updateProjectionMatrix()
  }
}
