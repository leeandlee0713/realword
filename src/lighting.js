import {spans} from './overpass.js'
import * as T from 'three'

// R is warm street light, G is light from windows and bus shelters and B
// is occlusion under a tree or at a building's foot. One texture lookup
// per fragment replaces thousands of overlapping point light calculations.
export function lightField(map){
  const width=2048,height=1024,bytes=new Uint8Array(width*height*4)
  const [left,top,right,bottom]=map.extent
  const sx=width/(right-left),sz=height/(bottom-top)
  function pool(x,z,radius,amount,channel=0){
    const u=(x-left)*sx-.5,v=(z-top)*sz-.5
    const rx=radius*sx,rz=radius*sz
    const x0=Math.max(0,Math.ceil(u-rx)),x1=Math.min(width-1,Math.floor(u+rx))
    const z0=Math.max(0,Math.ceil(v-rz)),z1=Math.min(height-1,Math.floor(v+rz))
    for(let j=z0;j<=z1;j++){
      const row=(j*width)*4+channel,dy=(j-v)/rz
      for(let i=x0;i<=x1;i++){
        const dx=(i-u)/rx,s=1-dx*dx-dy*dy
        if(s>0){
          const k=row+i*4,a=Math.round(255*amount*s*s*s)
          bytes[k]=Math.min(255,Math.max(bytes[k],a)+Math.min(bytes[k],a)*.16)
        }
      }
    }
  }
  for(const [t,x,z,u,v] of map.objects){
    if(t===1){
      pool(x+v*3.6,z-u*3.6,11.6,.68)
      pool(x-v*1.8,z+u*1.8,8.39,1)
    }else pool(x,z,t===3?1.7:3.78,t===3?.68:.96,2)
  }
  if(map.elevated?.length)for(const {at,last,mid,width} of spans){
    for(let z=-last+1;z<last;z+=2)for(let x=1-width;x<width;x+=2)pool(...at(x+mid(z),z),5,1,2)
  }
  // Low wall-mounted lamps near Geumgok-ro.
  pool(209.3,16.43,6.21,.609)
  pool(218.9,12.4,6.56,.55)
  pool(230.8,7.9,6.22,.64)
  pool(211,6.2,7.17,.52)
  for(const [p,type] of map.buildings){
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[a,b]=p[(i+1)%p.length]
      const length=Math.hypot(a-x,b-z),n=Math.ceil(length/2.9)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,px=x+t*(a-x),pz=z+t*(b-z)
        pool(px,pz,4.18,.89,2)
        if(type==='shop'||type==='mart'){
          pool(px-(b-z)/length*.91,pz+(a-x)/length*.91,6.08,.61+.21*Math.sin(i*61+k*1.53),1)
        }
      }
    }
  }
  for(const [x,z] of map.bus)pool(x,z,6.2,1,1)
  const tex=new T.DataTexture(bytes,width,height)
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return {tex,uv:new T.Vector4(-left,-top,1/(right-left),1/(bottom-top))}
}
