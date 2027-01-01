import * as T from 'three'
import {elevation} from './terrain.js'

// Keep a single draw per building, including all near shop fittings.
// Index ranges are regrouped only as the set of visible bays changes.
export function beginBay(m,f,w,low,high,reach){
  const start=m.indices.length
  const x=Math.abs(f.u)*w*.5+Math.abs(f.v)*reach+.52
  const z=Math.abs(f.v)*w*.5+Math.abs(f.u)*reach+.52
  const y=elevation(f.x,f.z),extra=.5+w*.021
  const box=new T.Box3(new T.Vector3(f.x-x,y+low-extra,f.z-z),new T.Vector3(f.x+x,y+high+extra,f.z+z))
  return ()=>{
    if(m.indices.length===start)return
    const segments=m.segments??=[]
    segments.push({start,end:m.indices.length,f,box,show:true})
  }
}

export function cullBays(mesh,bays,queues){
  if(!bays?.length||!queues)return
  const geo=mesh.geometry,attr=geo.index
  const full=attr.array.slice()
  attr.setUsage(T.DynamicDrawUsage)
  const control={mesh,submit(frustum,camera,layer){
    if(!mesh.visible||!camera)return
    let dirty=false
    for(const b of bays){
      const {f}=b
      const front=(camera.position.z-f.z)*f.u-(camera.position.x-f.x)*f.v
      const show=(layer!==0||front>-1.9)&&frustum.intersectsBox(b.box)
      if(show!==b.show){b.show=show;dirty=true}
    }
    if(!dirty)return
    let n=0,since=0
    const append=end=>{
      if(end<=since)return
      attr.array.set(full.subarray(since,end),n)
      n+=end-since
    }
    for(const b of bays){
      if(b.show)continue
      append(b.start)
      since=b.end
    }
    append(full.length)
    geo.setDrawRange(0,n)
    if(n){
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,n)
      attr.needsUpdate=true
    }
  }}
  queues.push(control)
  geo.addEventListener('dispose',()=>{
    const i=queues.indexOf(control)
    if(i>=0)queues.splice(i,1)
  })
  return control
}
