// All heights in the game are relative to a common datum near Geumgok-ro.
// Terrain is triangulated once. The CPU, rolling props and the camera use
// precisely the same two planes as each rendered cell.
import grid from '../data/elevation.json' with {type:'json'}

const N=grid.size,R=N>>1,S=grid.step,H=new Int16Array(grid.cm)
export const seaDatum=grid.datum
export function elevation(x,z,slope){
  const a=Math.max(0,Math.min(N-1,x/S+R)),b=Math.max(0,Math.min(N-1,z/S+R))
  const i=Math.min(N-2,a|0),j=Math.min(N-2,b|0),u=a-i,v=b-j,k=i+j*N
  const p=H[k+1],q=H[k+N]
  let dx,dz,h
  if(u+v<=1){
    const o=H[k]
    dx=p-o;dz=q-o
    h=o+u*dx+v*dz
  }else{
    const o=H[k+1+N]
    dx=o-q;dz=o-p
    h=o+(u-1)*dx+(v-1)*dz
  }
  if(slope){slope.x=dx/(S*100);slope.z=dz/(S*100)}
  return h*.01
}

// Split planar strips on all three grid lines before draping them.
// Otherwise long crosswalks, creek banks and paint sink under the asphalt.
export function subdivide(m){
  const {indices,p,n,c,uv,rect}=m,out=[]
  function point(a,b,t){
    const i=p.length/3,s=1-t
    for(let k=0;k<3;k++){
      p.push(p[a*3+k]*s+p[b*3+k]*t)
      n.push(Math.round(n[a*3+k]*s+n[b*3+k]*t))
    }
    for(let k=0;k<2;k++)uv.push(uv[a*2+k]*s+uv[b*2+k]*t)
    for(let k=0;k<4;k++){
      rect.push(rect[a*4+k])
      c.push(c[a*4+k])
    }
    return i
  }
  function coord(i,d){
    return d===0?p[i*3]:d===1?p[i*3+2]:p[i*3]+p[i*3+2]
  }
  const eps=1e-6
  function clip(poly,d){
    for(;d<3;d++){
      let low=Infinity,high=-Infinity
      for(const i of poly){
        const q=coord(i,d)
        if(q<low)low=q
        if(q>high)high=q
      }
      const left=Math.floor((low+eps)/S)+1,right=Math.ceil((high-eps)/S)-1
      if(left>right)continue
      const mid=Math.floor((left+right)/2)*S,A=[],B=[]
      let a=poly[poly.length-1],da=coord(a,d)-mid
      for(const b of poly){
        const db=coord(b,d)-mid
        if(da>eps&&db< -eps||db>eps&&da< -eps){
          const dot=point(a,b,da/(da-db))
          A.push(dot);B.push(dot)
        }
        if(db<=eps)A.push(b)
        if(db>=-eps)B.push(b)
        a=b;da=db
      }
      if(A.length>=3)clip(A,d)
      if(B.length>=3)clip(B,d)
      return
    }
    for(let j=2;j<poly.length;j++)out.push(poly[0],poly[j-1],poly[j])
  }
  for(let j=0;j<indices.length;j+=3)clip([indices[j],indices[j+1],indices[j+2]],0)
  m.indices=out
}

// A footprint gets a common roof line. The foundation and threshold adapt
// to the ground while the upper floors remain horizontal.
export function drape(m,from=0,polygon=null){
  const {p,n}=m
  if(from===p.length)return
  let ref=0
  if(polygon){
    for(const [x,z] of polygon)ref+=elevation(x,z)
    ref/=polygon.length
  }
  const datum=m.datum??=[],slope={}
  for(let k=from;k<p.length;k+=3){
    const y=p[k+1],t=polygon?Math.min(1,Math.max(0,(y-.15)/3.25)):0
    const h=t===1?ref:elevation(p[k],p[k+2],slope)*(1-t)+ref*t
    datum.push(Math.round(h*100))
    p[k+1]=y+h
    if(n[k+1]!==0&&t<1){
      n[k]=Math.round(Math.min(127,Math.max(-127,n[k]-n[k+1]*slope.x*(1-t))))
      n[k+2]=Math.round(Math.min(127,Math.max(-127,n[k+2]-n[k+1]*slope.z*(1-t))))
    }
  }
  m.datum=datum
}

// Trace the apparent skyline from the observer. R and G are separate
// distant and middle ridges. B stores proximity for the aerial perspective.
export function profile(x,z,rgba){
  const count=rgba.length>>2,y=elevation(x,z)+1.65
  for(let i=0;i<count;i++){
    const a=2*Math.PI*((i+.5)/count-.5),dx=Math.sin(a),dz=Math.cos(a)
    let far=0,near=0,distance=2500
    for(let r=264;r<=5500;r+=r<1500?33:68){
      const u=x+dx*r,v=z+dz*r
      if(Math.abs(u)>R*S||Math.abs(v)>R*S)break
      const t=(elevation(u,v)+3.3-y)/r
      if(r>1430)far=Math.max(far,t)
      if(r<2450&&t>near){distance=r;near=t}
    }
    rgba[i*4]=Math.round(Math.min(255,far*1400))
    rgba[i*4+1]=Math.round(Math.min(255,near*640))
    rgba[i*4+2]=Math.round(255*(1-distance/2500))
    rgba[i*4+3]=255
  }
}
