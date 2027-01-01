import * as T from 'three'
import {MeshData} from './mesh.js'
const matrix=new T.Matrix4(),bounds=new T.Sphere()
const plane={x:0,z:0}
export class Instances{
  constructor(world,make,count,material=world.materials.base,shadow=true,rig=false){
    if(material===world.materials.base&&world.materials.prop)material=world.materials.prop
    const m=new MeshData(rig)
    make(m)
    const geo=m.geometry()
    if(rig){
      this.anim=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
      this.anim.setUsage(T.DynamicDrawUsage)
      geo.setAttribute('gait',this.anim)
    }
    this.height=world.height
    this.upright=rig&&material===world.materials.person
    const obj=this.mesh=new T.InstancedMesh(geo,material,count)
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.frustumCulled=false;obj.count=0
    world.add(obj,shadow)
    this.cap=count
    // Retain a compact master list. The view and the light see different subsets.
    this.sources=new Float32Array(16*count)
    this.poses=rig?new Float32Array(count*4):null
    this.bounds=geo.boundingSphere
    this.live=!!world.queues
    if(this.live)world.queues.push(this)
  }
  reset(){this.total=0}
  place(x,z,yaw=0,size=1,y=.079,width=1,depth=1,gait){
    const i=this.total||0
    if(i>=this.cap)return
    const c=Math.cos(yaw)*size,s=Math.sin(yaw)*size
    if(this.height){
      y+=this.height(x,z,plane)
      const dx=this.upright?0:plane.x,dz=this.upright?0:plane.z
      matrix.set(c*width,0,s*depth,x,(c*dx-s*dz)*width,size,(s*dx+c*dz)*depth,y,-s*width,0,c*depth,z,0,0,0,1)
    }else matrix.set(c*width,0,s*depth,x,0,size,0,y,-s*width,0,c*depth,z,0,0,0,1)
    matrix.toArray(this.sources,i*16)
    this.total=i+1
    if(this.poses)this.poses.set(gait,i*4)
  }
  update(){
    if(!this.live)this.submit()
  }
  submit(frustum){
    const mesh=this.mesh,attr=mesh.instanceMatrix,a=this.sources,b=this.bounds
    let shown=0
    for(let i=0;i<this.total;i++){
      const k=i*16
      if(frustum){
        bounds.center.set(a[k+12],a[k+13]+a[k+5]*b.center.y,a[k+14])
        bounds.radius=b.radius*Math.max(a[k+5],Math.hypot(a[k],a[k+2]),Math.hypot(a[k+8],a[k+10]))+Math.abs(b.center.x)+Math.abs(b.center.z)+.28
        if(!frustum.intersectsSphere(bounds))continue
      }
      for(let j=0;j<16;j++)attr.array[shown*16+j]=a[k+j]
      if(this.poses)for(let j=0;j<4;j++)this.anim.array[shown*4+j]=this.poses[i*4+j]
      shown++
    }
    mesh.visible=shown>0
    mesh.count=shown
    if(!shown)return
    attr.clearUpdateRanges();attr.addUpdateRange(0,shown*16)
    attr.needsUpdate=true
    if(this.anim){this.anim.clearUpdateRanges();this.anim.addUpdateRange(0,shown*4);this.anim.needsUpdate=true}
  }
}

