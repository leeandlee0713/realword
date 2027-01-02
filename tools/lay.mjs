// Run from the project directory: node tools/lay.mjs [file]
// Builds a small script for the developer's own browser. Pasted into the page
// a sign is being read from, it rules a measuring grid over the view and lays
// a board that is being drawn over the real one, so that every stroke can be
// checked against the sign. It only draws on top of the page that is open;
// nothing of that page is read, saved or sent anywhere.
import {build} from 'esbuild'
import {writeFile} from 'node:fs/promises'
const entry=`import {tracer,plane} from './src/trace.js'
import {write} from './src/lettering.js'
const sheet=(id,z)=>{
  const d=devicePixelRatio,W=innerWidth,H=innerHeight
  let c=document.getElementById(id)
  if(c&&(c.width!==Math.round(W*d)||c.height!==Math.round(H*d))){c.remove();c=null}
  if(!c){
    c=document.createElement('canvas');c.id=id;c.width=Math.round(W*d);c.height=Math.round(H*d)
    c.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;z-index:'+z+';pointer-events:none'
    document.body.appendChild(c)
  }
  return c
}
window.__rw={
  // Lines every 10 px, stronger every 50 and 100, numbered in hundreds.
  grid(on=true){
    const c=sheet('rwgrid',2147483647),g=c.getContext('2d'),d=devicePixelRatio,W=innerWidth,H=innerHeight,t=1/d
    c.style.display=on?'':'none'
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H)
    const tone=v=>v%100?v%50?'rgba(255,43,214,.45)':'rgba(25,230,255,.85)':'rgba(255,242,0,.95)'
    for(let x=0;x<W;x+=10){g.fillStyle=tone(x);g.fillRect(x,0,t,H)}
    for(let y=0;y<H;y+=10){g.fillStyle=tone(y);g.fillRect(0,y,W,t)}
    g.font='7px Arial'
    for(let x=0;x<W;x+=100)for(let y=0;y<H;y+=100){
      const s=x/100+','+y/100
      g.fillStyle='rgba(0,0,0,.8)';g.fillRect(x+1,y+1,g.measureText(s).width+2,8)
      g.fillStyle='#fff200';g.fillText(s,x+2,y+7.5)
    }
    return on
  },
  show(on=true){const c=document.getElementById('rwink');if(c)c.style.display=on?'':'none';return on},
  // Magnifies the picture of the page and these two sheets k times about a
  // point of the view, for looking closely; k of 1 puts them back.
  loupe(x,y,k){
    for(const el of [document.querySelector('canvas[id^=renderview]'),document.getElementById('rwgrid'),document.getElementById('rwink')]){
      if(!el)continue
      el.style.transform=''
      const r=el.getBoundingClientRect()
      el.style.transformOrigin=(x-r.left)+'px '+(y-r.top)+'px'
      el.style.transform=k===1?'':'scale('+k+')'
    }
    return k
  },
  // Where points of the view fall on a board with those four corners, in the
  // units of the board.
  at([w,h],quad,...points){
    const map=plane(quad,[[0,0],[w,0],[w,h],[0,h]])
    return points.map(p=>map(...p).map(v=>Math.round(v*10)/10).join(' ')).join(' | ')
  },
  // Rules the board's own units over it: a line every step, yellow every 50.
  ruler(size,quad,step=10){
    return this.board(size,quad,({ctx,w,h})=>{
      for(let u=0;u<=w;u+=step){ctx.fillStyle=u%50?'#00e5ff':'#ffee00';ctx.fillRect(u-.25,0,.5,h)}
      for(let v=0;v<=h;v+=step){ctx.fillStyle=v%50?'#ff40ff':'#ffee00';ctx.fillRect(0,v-.25,w,.5)}
      ctx.fillStyle='#ffee00';ctx.font='bold 7px sans-serif'
      for(let u=0;u<=w;u+=50)ctx.fillText(u,u+1,8)
    },{alpha:1,edge:false})
  },
  // Runs the drawing of a board w by h and lays it on the four corners the
  // real board has in the view. With ink set only the strokes show, in that
  // colour, without the ground of the board.
  board([w,h],quad,draw,{alpha=.5,ink='',cells=14,scale=4,edge=true}={}){
    const off=document.createElement('canvas');off.width=Math.ceil(w*scale);off.height=Math.ceil(h*scale)
    const g=off.getContext('2d');g.scale(scale,scale)
    const fill=(color,u,v,a,b)=>{if(ink&&u<=0&&v<=0&&u+a>=w&&v+b>=h)return;g.fillStyle=color;g.fillRect(u,v,a,b)}
    const text=(s,u,v,size,color='#000',max=w-40,font='sans-serif',weight=900)=>{
      g.font=weight+' '+size+'px '+font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(s,u,v,max)
    }
    const trace=(from,to=[0,0,w,h])=>{const t=tracer(g,from,to);t.write=(...rest)=>write(t,...rest);return t}
    draw({ctx:g,fill,text,w,h,trace})
    if(ink){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,off.width,off.height)}
    const c=sheet('rwink',2147483646),x=c.getContext('2d'),d=devicePixelRatio
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);c.style.opacity=alpha;c.style.display=''
    const map=plane([[0,0],[w,0],[w,h],[0,h]],quad),nx=Math.min(160,cells*Math.max(1,Math.round(w/h))),ny=cells
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const u0=w*i/nx,u1=w*(i+1)/nx,v0=h*j/ny,v1=h*(j+1)/ny
      for(const [p,q,r] of [[[u0,v0],[u1,v0],[u0,v1]],[[u1,v1],[u0,v1],[u1,v0]]]){
        const P=map(...p),Q=map(...q),R=map(...r),du=q[0]-p[0],dv=r[1]-p[1]
        const a=(Q[0]-P[0])/du,b=(Q[1]-P[1])/du,e=(R[0]-P[0])/dv,f=(R[1]-P[1])/dv
        const mx=(P[0]+Q[0]+R[0])/3,my=(P[1]+Q[1]+R[1])/3
        x.save();x.setTransform(d,0,0,d,0,0);x.beginPath()
        ;[P,Q,R].forEach((V,k)=>{
          const l=Math.hypot(V[0]-mx,V[1]-my)||1,X=V[0]+(V[0]-mx)/l*.7,Y=V[1]+(V[1]-my)/l*.7
          k?x.lineTo(X,Y):x.moveTo(X,Y)
        })
        x.closePath();x.clip()
        x.transform(a,b,e,f,P[0]-a*p[0]-e*p[1],P[1]-b*p[0]-f*p[1])
        x.drawImage(off,0,0,w,h)
        x.restore()
      }
    }
    if(edge){
      x.setTransform(d,0,0,d,0,0);x.strokeStyle='#ff2bd6';x.lineWidth=1/d;x.beginPath()
      quad.forEach(([X,Y],k)=>k?x.lineTo(X,Y):x.moveTo(X,Y));x.closePath();x.stroke()
    }
    return [w,h].join('x')
  }
}`
const out=await build({stdin:{contents:entry,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,minify:true,format:'iife',target:'es2020'})
const code=out.outputFiles[0].text.trim()
// Kept for the tab, so that after moving to another view one short line
// brings the tools back: (0,eval)(sessionStorage.getItem('rwlay'))
const paste=`(()=>{const s=${JSON.stringify(code)};try{sessionStorage.setItem('rwlay',s)}catch(e){}(0,eval)(s);return Object.keys(__rw).join()})()`
if(process.argv[2])await writeFile(process.argv[2],paste)
else console.log(paste)
