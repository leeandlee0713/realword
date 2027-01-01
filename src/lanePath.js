import {Track,clamp} from './space.js'

// Offset the line segments first, then join them at their intersections.
// Offsetting the moving object after sampling a polyline caused a sudden
// lateral displacement of as much as a whole lane at a road vertex.
export function lanePath(centre,offset){
  return smoothLane(lanePoints(centre,offset))
}
export function lanePoints(centre,offset){
  const p=centre.p
  const vec=p.slice(1).map(([x,z],i)=>{
    const l=centre.s[i+1]-centre.s[i]||.0001
    return [(x-p[i][0])/l,(z-p[i][1])/l]
  })
  const loc=p.map(([x,z],i)=>{
    const [u,v]=vec[i-1]||vec[i]
    const [dx,dz]=vec[i]||vec[i-1]
    const scale=offset/Math.max(.58,1+u*dx+v*dz)
    return [x-(v+dz)*scale,z+(u+dx)*scale]
  })
  return loc
}
export function smoothLane(loc){
  const p=loc
  const points=[loc[0]]
  for(let i=1;i+1<p.length;i++){
    const [x,z]=loc[i],a=loc[i-1],b=loc[i+1]
    const u=x-a[0],v=z-a[1],r=b[0]-x,s=b[1]-z
    const l=Math.hypot(u,v),m=Math.hypot(r,s)
    if(Math.min(l,m)<.026)continue
    const d=Math.min(8.75,l*.425,m*.425)
    const samples=Math.min(12,Math.max(2,Math.ceil(21*Math.acos(clamp((u*r+v*s)/l/m,-1,1)))))
    for(let j=0;j<=samples;j++){
      const t=j/samples,h=-((1-t)**2)*d/l,k=t*t*d/m
      points.push([x+u*h+r*k,z+v*h+s*k])
    }
  }
  points.push(loc.at(-1))
  const track=new Track(points)
  track.project=(x,z)=>{
    let best=Infinity,value=0
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b
      const len=track.s[i]-track.s[i-1]
      if(!len)continue
      const t=clamp(((x-a)*dx+(z-b)*dz)/len/len,0,1)
      const d=(x-a-t*dx)**2+(z-b-t*dz)**2
      if(d<best){best=d;value=track.s[i-1]+t*len}
    }
    return value
  }
  // The track is a long sequence of short pieces. Use a binary search
  // instead of walking the whole list for every car in every frame.
  track.at=d=>{
    let a=0,b=points.length-1
    while(b-a>1){
      const i=(a+b)>>1
      if(d>track.s[i])a=i
      else b=i
    }
    const t=track.s[b]-track.s[a]||.00001
    const [x,z]=points[a],u=(points[b][0]-x)/t,v=(points[b][1]-z)/t
    const h=clamp(d-track.s[a],0,t)
    return [x+u*h,z+v*h,u,v]
  }
  return track
}

