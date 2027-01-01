// The street cat belongs to the same world as the player. Its camera is
// temporary and never moves the player or changes their chosen perspective.
import * as T from 'three'
import {random,angleDiff,clamp,lerp} from './space.js'
import {origin,MeshData,FX} from './mesh.js'
import {tabby} from './tabby.js'

const a=Math.atan2(-22.9,54.5),u=Math.cos(a),v=Math.sin(a)
const streetAxis=Math.atan2(-u,-v)
const ground=.051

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
    this.center={x:0,z:0,vulnerable:false,observer:true,yaw:0}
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
  step(dt,player){
    const t=this.t+=dt,r=this.rng
    if(this.d<7.7&&this.sign<0 || this.d>46&&this.sign>0){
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
    const moving=t>=this.resumeAt,pace=moving?.457+.037*Math.sin(t*1.97)+.085*Math.sin(t*.48):0
    const desired=this.sign<0?streetAxis:streetAxis+Math.PI
    const diff=angleDiff(this.angle,desired)
    this.angle+=clamp(diff,-dt*1.97,dt*1.97)
    this.speed=lerp(this.speed,pace,1-Math.exp(-dt*5.5))
    this.d-=Math.cos(this.angle-streetAxis)*this.speed*dt
    this.phase+=this.speed*dt/.42
    if(this.turnTime>t)this.phase+=dt*.811
    const step=clamp(this.speed/.37+(this.turnTime>t?.31:0),0,1)
    this.sniff=lerp(this.sniff,this.lower,1-Math.exp(-dt*2.54))
    this.interest=lerp(this.interest,this.target,1-Math.exp(-dt*2.99))
    const offset=1.982+.061*Math.sin(.51*this.d)+.053*Math.sin(t*.51)
    const x=187+u*this.d+v*offset,z=28.1+v*this.d-u*offset
    this.group.position.set(x,ground,z)
    this.group.rotation.y=this.angle+.019*Math.sin(t*1.29)
    this.center.x=x;this.center.z=z;this.center.yaw=this.angle
    const range=this.active?0:Math.hypot(player.x-x,player.z-z)
    this.group.visible=range<32
    this.rig.coat.visible=range<4.8
    if(this.group.visible){
      this.rig.pose(t,this.phase,step,this.interest,this.sniff)
      this.paws.forEach((m,i)=>{
        const a=this.rig.bones[4+3*i].elements
        m.position.set((i%2?.041:-.041)+a[12],0,(i>1?-.143:.156)+a[14])
        m.scale.setScalar(1+a[13]*3)
        m.visible=a[13]<.042
      })
    }
    return this.center
  }
  camera(camera){
    const {x,z}=this.center
    const yaw=this.angle+this.orbit+.247
    const dx=Math.sin(yaw),dz=Math.cos(yaw),r=this.zoom*Math.cos(this.elevation)
    const h=.19+this.zoom*Math.sin(this.elevation)
    const portrait=camera.aspect<.82
    const bias=portrait?.011:clamp(camera.aspect*.098-.024,.046,.135)
    camera.position.set(x+dx*r,ground+Math.max(.065,h),z+dz*r)
    camera.lookAt(x+dz*bias,ground+.318-this.sniff*.011,z-dx*bias)
    camera.fov=portrait?51:43.2
    camera.near=.032
    camera.updateProjectionMatrix()
  }
}
