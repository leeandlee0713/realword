import * as T from 'three'
import {elevation} from './terrain.js'

export const waterLevel=.031

// The mirror sees buildings, vegetation, vehicles and sky, but never its
// own surface. Hold the matching view matrix with the last reflection so
// the ripples stay anchored as the player turns between updates.
export function alignMirror(view,mirror,level=waterLevel){
  mirror.position.copy(view.position)
  mirror.position.y=level*2-view.position.y
  const {x,y,z,w}=view.quaternion
  mirror.quaternion.set(-x,y,-z,w)
  mirror.fov=view.fov*1.153
  mirror.aspect=view.aspect
  mirror.near=.06
  mirror.far=Math.min(324,view.far)
  mirror.updateProjectionMatrix()
  mirror.updateMatrixWorld()
}

export function shoreCells(water){
  const cells=[]
  for(const p of water)for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length]
    const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/20))
    for(let j=0;j<n;j++){
      const f=(j+.5)/n
      const u=x+(a-x)*f,v=z+(b-z)*f
      cells.push(new T.Sphere(new T.Vector3(u,waterLevel+elevation(u,v),v),14))
    }
  }
  return cells
}

export function waterView(water,uniforms,small){
  const cells=shoreCells(water)
  const mirror=new T.PerspectiveCamera()
  mirror.layers.set(1);mirror.layers.enable(2);mirror.layers.enable(3)
  const clip=new T.Frustum(),viewProjection=new T.Matrix4()
  const buffer=new T.WebGLRenderTarget(small?352:576,small?220:324,{depthBuffer:true})
  const matrix=uniforms.waterMatrix={value:new T.Matrix4()}
  const image=uniforms.waterImage={value:null}
  const mix=uniforms.waterAmount={value:0}
  const probe=new T.Vector3(Infinity,Infinity,Infinity)
  let nearby=[],age=Infinity,valid=false
  return (view,renderer,scene,submit,quality,dt)=>{
    age+=dt
    if(quality<1){mix.value=0;valid=false;return}
    if(probe.distanceToSquared(view.position)>6*6){
      probe.copy(view.position)
      nearby=cells.filter(q=>q.center.distanceToSquared(probe)<86*86)
    }
    if(!nearby.length){mix.value=0;valid=false;return}
    view.updateMatrixWorld()
    viewProjection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
    clip.setFromProjectionMatrix(viewProjection)
    if(!nearby.some(s=>clip.intersectsSphere(s))){mix.value=0;valid=false;return}
    const interval=quality===2?.089:small?.28:.185
    if(valid&&age<interval&&Math.abs(mirror.aspect-view.aspect)<.03&&Math.abs(mirror.fov-view.fov*1.153)<3.6)return
    alignMirror(view,mirror,waterLevel+elevation(view.position.x,view.position.z))
    matrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    image.value=null;mix.value=0
    submit(mirror,0)
    renderer.setRenderTarget(buffer)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    image.value=buffer.texture;mix.value=1
    age=0;valid=true
  }
}

