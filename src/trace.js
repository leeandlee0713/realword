// Letters and marks of a real sign, followed by hand. Every stroke is written
// down in the coordinates of the view the sign was read from, and the four
// corners of the sign in that view carry the strokes onto the flat board, so
// the drawing loses the slant it was seen at. Nothing here uses a typeface.
function solve(A,b){
  const n=b.length
  for(let i=0;i<n;i++){
    let p=i
    for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r
    ;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]]
    for(let r=i+1;r<n;r++){
      const k=A[r][i]/A[i][i]
      for(let c=i;c<n;c++)A[r][c]-=k*A[i][c]
      b[r]-=k*b[i]
    }
  }
  const x=Array(n)
  for(let i=n-1;i>=0;i--){
    let s=b[i]
    for(let c=i+1;c<n;c++)s-=A[i][c]*x[c]
    x[i]=s/A[i][i]
  }
  return x
}
// The projection that takes four points of the view onto four of the board.
export function plane(from,to){
  const A=[],b=[]
  from.forEach(([x,y],i)=>{
    const [u,v]=to[i]
    A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u)
    A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)
  })
  const [a,c,e,d,f,g,p,q]=solve(A,b)
  return (x,y)=>{const k=p*x+q*y+1;return [(a*x+c*y+e)/k,(d*x+f*y+g)/k]}
}
// A path is written like an SVG one, in absolute coordinates: M L H V Q C Z,
// and O cx,cy,rx[,ry] for a ring. ':n' after a point sets the width of the
// pen from there on, so a brush stroke can swell and thin along its way.
export function parse(d,width=1){
  const tokens=d.match(/[MLHVQCZO]|:|-?\d*\.?\d+/g)||[]
  const paths=[]
  let cur,x=0,y=0,w=width,i=0,cmd='M'
  const num=()=>+tokens[i++]
  const more=()=>i<tokens.length&&/^[-.\d]/.test(tokens[i])
  const wide=()=>{if(tokens[i]===':'){i++;w=num()}}
  const add=(a,b)=>{x=a;y=b;cur.push([a,b,w])}
  const bend=(n,at)=>{
    const w0=w
    wide()
    for(let k=1;k<=n;k++){
      const t=k/n,[a,b]=at(t)
      cur.push([a,b,w0+(w-w0)*t])
      x=a;y=b
    }
  }
  while(i<tokens.length){
    if(!more())cmd=tokens[i++]
    if(cmd==='Z'){if(cur)cur.closed=true;continue}
    if(cmd==='M'){const a=num(),b=num();wide();cur=[];paths.push(cur);add(a,b);cmd='L'}
    else if(cmd==='L'){const a=num(),b=num();wide();add(a,b)}
    else if(cmd==='H'){const a=num();wide();add(a,y)}
    else if(cmd==='V'){const b=num();wide();add(x,b)}
    else if(cmd==='Q'){
      const x0=x,y0=y,a=num(),b=num(),c=num(),e=num()
      bend(12,t=>[(1-t)*(1-t)*x0+2*t*(1-t)*a+t*t*c,(1-t)*(1-t)*y0+2*t*(1-t)*b+t*t*e])
    }else if(cmd==='C'){
      const x0=x,y0=y,a=num(),b=num(),c=num(),e=num(),f=num(),g=num()
      bend(16,t=>{
        const s=1-t
        return [s*s*s*x0+3*s*s*t*a+3*s*t*t*c+t*t*t*f,s*s*s*y0+3*s*s*t*b+3*s*t*t*e+t*t*t*g]
      })
    }else if(cmd==='O'){
      const a=num(),b=num(),rx=num(),ry=more()?num():rx
      wide()
      cur=[];cur.closed=true;paths.push(cur)
      for(let k=0;k<36;k++)cur.push([a+rx*Math.cos(k*Math.PI/18),b+ry*Math.sin(k*Math.PI/18),w])
      x=a;y=b
    }else throw Error('Unknown stroke command '+cmd)
  }
  return paths
}
const disc=(x,y,r)=>Array.from({length:14},(_,k)=>[x+r*Math.cos(k*Math.PI/7),y+r*Math.sin(k*Math.PI/7)])
// The outline of one stroke as convex pieces: a strip for every stretch and
// a corner piece where two stretches meet.
export function pieces(path,cap='butt'){
  const out=[],round=cap==='round'
  let pts=path.filter((p,k)=>!k||Math.hypot(p[0]-path[k-1][0],p[1]-path[k-1][1])>1e-6)
  if(path.closed&&pts.length>2){
    const a=pts[0],z=pts.at(-1)
    if(Math.hypot(a[0]-z[0],a[1]-z[1])<1e-6)pts=pts.slice(0,-1)
  }
  const n=pts.length
  if(n<2){
    if(n&&round)out.push(disc(pts[0][0],pts[0][1],pts[0][2]/2))
    return out
  }
  const closed=!!path.closed&&n>2
  if(cap==='square'&&!closed){
    // Carry both ends half a width further.
    pts=pts.map(p=>[...p])
    for(const [a,b] of [[0,1],[n-1,n-2]]){
      const dx=pts[a][0]-pts[b][0],dy=pts[a][1]-pts[b][1],l=Math.hypot(dx,dy)
      pts[a][0]+=dx/l*pts[a][2]/2;pts[a][1]+=dy/l*pts[a][2]/2
    }
  }
  const normal=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return [-dy/l,dx/l]}
  const count=closed?n:n-1
  for(let k=0;k<count;k++){
    const a=pts[k],b=pts[(k+1)%n],[nx,ny]=normal(a,b),ha=a[2]/2,hb=b[2]/2
    out.push([[a[0]+nx*ha,a[1]+ny*ha],[b[0]+nx*hb,b[1]+ny*hb],[b[0]-nx*hb,b[1]-ny*hb],[a[0]-nx*ha,a[1]-ny*ha]])
  }
  for(let k=0;k<n;k++){
    const end=!closed&&(k===0||k===n-1),b=pts[k],h=b[2]/2
    if(round){out.push(disc(b[0],b[1],h));continue}
    if(end)continue
    const [ax,ay]=normal(pts[(k+n-1)%n],b),[cx,cy]=normal(b,pts[(k+1)%n])
    const dot=1+ax*cx+ay*cy
    for(const s of [-1,1]){
      const p=[b[0]+s*ax*h,b[1]+s*ay*h],q=[b[0]+s*cx*h,b[1]+s*cy*h]
      // A sharp corner is carried to its point unless that point runs away.
      if(dot>.22)out.push([[b[0],b[1]],p,[b[0]+s*(ax+cx)*h/dot,b[1]+s*(ay+cy)*h/dot],q])
      else out.push([[b[0],b[1]],p,q])
    }
  }
  return out
}
// A pen and a brush that draw through the projection. 'from' is the four
// corners of a rectangle on the sign as seen (left top, right top, right
// bottom, left bottom); 'to' is that rectangle on the board as [x,y,w,h].
// Without them the coordinates are those of the board itself.
export function tracer(ctx,from,to){
  const map=from?plane(from,to.length===4&&!Array.isArray(to[0])?
    [[to[0],to[1]],[to[0]+to[2],to[1]],[to[0]+to[2],to[1]+to[3]],[to[0],to[1]+to[3]]]:to):(x,y)=>[x,y]
  const trace=(points,turn)=>{
    const pts=points.map(([x,y])=>map(x,y))
    if(turn){
      let area=0
      for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}
      if(area<0)pts.reverse()
    }
    pts.forEach(([u,v],k)=>k?ctx.lineTo(u,v):ctx.moveTo(u,v))
    ctx.closePath()
  }
  return {
    map,
    // Strokes of one colour. Every piece is wound the same way, so the whole
    // stroke is filled once and no seam shows between its pieces.
    pen(ink,width,d,cap='butt'){this.strokes(ink,parse(d,width),cap)},
    // The same for strokes already given as points [x,y,width].
    strokes(ink,paths,cap='butt'){
      ctx.fillStyle=ink;ctx.beginPath()
      for(const path of paths)for(const piece of pieces(path,cap))trace(piece,true)
      ctx.fill('nonzero')
    },
    // A filled outline; an outline drawn inside another cuts a hole in it.
    shape(ink,d){
      ctx.fillStyle=ink;ctx.beginPath()
      for(const path of parse(d))trace(path,false)
      ctx.fill('evenodd')
    },
  }
}
