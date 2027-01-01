// All heights in the game are relative to a common datum near Geumgok-ro.
// Terrain is triangulated once. The CPU, rolling props and the camera use
// precisely the same two planes as each rendered cell.
import grid from '../data/elevation.json' with {type:'json'}

const N=grid.size,R=N>>1,S=grid.step,H=new Int16Array(grid.cm)
export const seaDatum=grid.datum

// The LG arcade's car park is level and stands 1.24 m above the pavement at
// the roundabout; eight steps beside the bus shelter join the two. The
// survey grid cannot hold a bank that narrow, so a finer lattice is laid
// over it here. It is square to the arcade front: a runs along the front,
// b out towards the road. The rows are close together across the bank.
const unit=t=>Math.max(0,Math.min(1,t))
export const lgBank={x:-1091.15,z:19.7,u:-.63513,v:-.7724,top:22.6,run:2.4,rise:1.24}
const ringX=-1049.82,ringZ=-5.98,firstColumn=-66,columnStep=4,columns=30
const rows=[]
for(let b=-34;b<=18;b+=4)rows.push(b)
rows.push(19.4,20.2,21,21.8,lgBank.top,23.2,23.8,24.4,lgBank.top+lgBank.run,26.5)
for(let b=30;b<=106;b+=4)rows.push(b)
function bankLevel(a,b){
  const x=lgBank.x+a*lgBank.u-b*lgBank.v,z=lgBank.z+a*lgBank.v+b*lgBank.u
  const half=lgBank.rise*.5
  // The car park is tipped up to level, and the roundabout sinks into a
  // shallow bowl. Both fade out over a distance. Only the bank is steep.
  const lot=half*unit((b+30)/52.6)*unit((38-a)/16.5)
  const bowl=half*unit((56-Math.hypot(x-ringX,z-ringZ))/28)
  const below=unit(Math.max(
    (b-lgBank.top)/lgBank.run,
    (.227*a+.974*b-22.69)/1.6,
    (-.768*a+.64*b-28.6)/lgBank.run,
    (-22.5-a)/8,
    (a-40)/6))
  return lot*(1-below)-bowl*below
}
const W=columns+1,lattice=new Float32Array(W*rows.length)
for(let j=1;j<rows.length-1;j++)for(let i=1;i<columns;i++)lattice[i+j*W]=bankLevel(firstColumn+i*columnStep,rows[j])
const along=(x,z)=>(x-lgBank.x)*lgBank.u+(z-lgBank.z)*lgBank.v
const across=(x,z)=>(z-lgBank.z)*lgBank.u-(x-lgBank.x)*lgBank.v
function rowOf(b){
  let low=0,high=rows.length-2
  while(low<high){
    const mid=low+high+1>>1
    if(rows[mid]<=b)low=mid
    else high=mid-1
  }
  return low
}
function bank(x,z,slope){
  const a=along(x,z),b=across(x,z)
  if(a<=firstColumn||a>=firstColumn+columns*columnStep||b<=rows[0]||b>=rows[rows.length-1])return 0
  const i=Math.min(columns-1,(a-firstColumn)/columnStep|0),j=rowOf(b),depth=rows[j+1]-rows[j]
  const s=(a-firstColumn)/columnStep-i,t=(b-rows[j])/depth,k=i+j*W
  const p=lattice[k+1],q=lattice[k+W]
  let da,db,h
  if(s+t<=1){
    const o=lattice[k]
    da=p-o;db=q-o
    h=o+s*da+t*db
  }else{
    const o=lattice[k+1+W]
    da=o-q;db=o-p
    h=o+(s-1)*da+(t-1)*db
  }
  if(slope){
    da/=columnStep;db/=depth
    slope.x+=da*lgBank.u-db*lgBank.v
    slope.z+=da*lgBank.v+db*lgBank.u
  }
  return h
}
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
  return h*.01+bank(x,z,slope)
}

// Split planar strips on all three grid lines before draping them.
// Otherwise long crosswalks, creek banks and paint sink under the asphalt.
// Inside the lattice at the LG arcade they are split on its lines as well.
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
  function cut(poly,at,mid){
    const A=[],B=[]
    let a=poly[poly.length-1],da=at(a)-mid
    for(const b of poly){
      const db=at(b)-mid
      if(da>eps&&db< -eps||db>eps&&da< -eps){
        const dot=point(a,b,da/(da-db))
        A.push(dot);B.push(dot)
      }
      if(db<=eps)A.push(b)
      if(db>=-eps)B.push(b)
      a=b;da=db
    }
    return [A,B]
  }
  function span(poly,at){
    let low=Infinity,high=-Infinity
    for(const i of poly){
      const q=at(i)
      if(q<low)low=q
      if(q>high)high=q
    }
    return [low,high]
  }
  const fan=poly=>{for(let j=2;j<poly.length;j++)out.push(poly[0],poly[j-1],poly[j])}
  const column=i=>(along(p[i*3],p[i*3+2])-firstColumn)/columnStep
  const row=i=>across(p[i*3],p[i*3+2])
  function fine(poly,d){
    if(d===0){
      const [low,high]=span(poly,column)
      if(high<=eps||low>=columns-eps)return fan(poly)
      const left=Math.max(0,Math.floor(low+eps)+1),right=Math.min(columns,Math.ceil(high-eps)-1)
      if(left<=right){
        for(const half of cut(poly,column,left+right>>1))if(half.length>=3)fine(half,0)
        return
      }
    }
    const [low,high]=span(poly,row)
    if(high<=rows[0]+eps||low>=rows[rows.length-1]-eps)return fan(poly)
    let first=0,last=rows.length-1
    while(first<rows.length&&rows[first]<=low+eps)first++
    while(last>=0&&rows[last]>=high-eps)last--
    if(first<=last){
      for(const half of cut(poly,row,rows[first+last>>1]))if(half.length>=3)fine(half,1)
      return
    }
    // What is left lies in one cell. Part it along the diagonal the heights use.
    let s=0,b=0
    for(const i of poly){s+=column(i);b+=row(i)}
    const i=Math.max(0,Math.min(columns-1,Math.floor(s/poly.length))),j=rowOf(b/poly.length)
    for(const half of cut(poly,k=>column(k)-i+(row(k)-rows[j])/(rows[j+1]-rows[j]),1))if(half.length>=3)fan(half)
  }
  function clip(poly,d){
    for(;d<3;d++){
      const [low,high]=span(poly,i=>coord(i,d))
      const left=Math.floor((low+eps)/S)+1,right=Math.ceil((high-eps)/S)-1
      if(left>right)continue
      for(const half of cut(poly,i=>coord(i,d),Math.floor((left+right)/2)*S))if(half.length>=3)clip(half,d)
      return
    }
    fine(poly,0)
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
