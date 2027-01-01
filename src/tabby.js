// All measurements are in metres. The cat faces local +Z, Y is up.
// Smooth sections keep the silhouette round even at pavement level.
import * as T from 'three'
import {clamp,lerp,TAU} from './space.js'
import {catSurface} from './coat.js'
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const {abs,sin,cos,sqrt,exp}=Math
const flour=[1,.958,.897],cream=[1,.848,.661],apricot=[.96,.611,.301],amber=[.84,.435,.196]
const cinnamon=[.475,.205,.078],ink=[.19,.082,.067],peach=[.93,.51,.428],umber=[.30,.166,.126]
const fade=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
const scale=(a,t)=>a.map(v=>v*t)
const hill=(v,w)=>exp(-v*v/(w*w))
function profile(rows){
  const n=rows.length-1
  return t=>{
    let i=0
    while(i<n-1&&rows[i+1][0]<t)i++
    const a=rows[Math.max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[Math.min(n,i+2)]
    const step=c[0]-b[0],u=clamp((t-b[0])/step,0,1)
    const u2=u*u,u3=u2*u
    const res=[]
    for(let k=1;k<b.length;k++){
      const m=(c[k]-a[k])*step/(c[0]-a[0]),q=(d[k]-b[k])*step/(d[0]-b[0])
      res.push(b[k]+(3*u2-2*u3)*(c[k]-b[k])+(u3-2*u2+u)*m+(u3-u2)*q)
    }
    return res
  }
}

const skull=profile([
  [.268,.004,.007,.266],[.274,.028,.034,.266],[.288,.049,.054,.26],
  [.305,.073,.064,.257],[.327,.084,.073,.254],[.345,.082,.075,.251],
  [.362,.076,.072,.249],[.385,.068,.061,.246],[.4,.052,.044,.245],
  [.41,.033,.029,.245],[.415,.002,.003,.245]
])
function sculpt(x,y){
  const a=abs(x)
  return .021*hill(a-.014,.021)*hill(y-.31,.017)
      +.022*hill(a,.014)*hill(y-.325,.023)
      +.011*hill(a,.032)*hill(y-.284,.013)
      +.006*hill(a-.056,.016)*hill(y-.326,.017)
      -.004*hill(a-.035,.019)*hill(y-.351,.013)
      +.0022*hill(a-.036,.02)*hill(y-.369,.012)
}
function muzzle(x,y){
  const [rx,rz,z]=skull(y)
  const k=sqrt(Math.max(0,1-x*x/(rx*rx)))
  return z+rz*k+sculpt(x,y)*k
}
function mask(x,y,z){
  const a=abs(x),front=fade(.239,.305,z)
  const d=y-.35
  // A cream blaze, broken mackerel stripes, dark cheek lines and chin.
  const blaze=(.011+.050*fade(.355,.308,y)+.0037*sin(270*y)+.0016*sin(931*y))
  const tab=sin((a-.012-.15*d+.00138*sin(y*164))*361)
  const brow=fade(.354,.374,y)*fade(.071,.045,a)*fade(.075,.042,d-a*.53)
  const stripe=Math.max(fade(.23,.94,tab)*.923,fade(.005,0,abs(a-.015+d*.167)))
  const chain=fade(.453,1,sin(z*212-.22*sin(290*y)+2.2*y))
  let c=mix(apricot,amber,fade(.014,.066,a)*.59+.19*(1-front))
  c=mix(c,cinnamon,Math.max(stripe*brow,chain*(1-front)*.73))
  const white=Math.max(front*fade(blaze+.006,blaze-.002,a)*fade(.389,.353,y),fade(.316,.294,y))
  c=mix(c,mix(cream,flour,fade(.357,.311,y)),white)
  const band=(y-.348)-.31*(a-.036)
  const orbit=Math.hypot((a-.035)/.017,band/.0117)
  c=mix(c,cream,front*.97*hill(orbit-1.097,.382))
  c=mix(c,umber,front*.78*fade(1.132,.89,orbit))
  let streak=hill(y-.347-.23*(a-.04),.0031)*fade(.039,.057,a)
  streak+=hill(y-.326-.36*(a-.046),.0032)*fade(.042,.063,a)
  streak+=hill(y-.32-.25*(a-.051),.0026)*fade(.052,.071,a)
  c=mix(c,cinnamon,.87*clamp(streak,0,1)*fade(.247,.3,z))
  return scale(c,.959+.036*cos(a*311+y*247)+.014*sin(z*1360))
}

export function tabby(world,group){
  const {chart,finish,rng}=catSurface(world,group)
  function tube(points,r1,r2,col,bind,kind=4,n=8,sides=5){
    const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
    const fr=curve.computeFrenetFrames(n,false)
    const centers=curve.getPoints(n)
    chart(sides,n,(u,v)=>{
      const i=Math.round(v*n),a=u*TAU
      const normal=fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i],sin(a))
      return {p:centers[i].clone().addScaledVector(normal,lerp(r1,r2,v)),n:normal,c:col,bind}
    },kind)
  }
  function spot(x,y,z,w,h,d,c,bind,kind=4,n=10){
    chart(n,Math.floor(n*.7),(u,v)=>{
      const a=TAU*u,b=(v-.5)*Math.PI
      const s=vec(cos(b)*sin(a),sin(b),cos(b)*cos(a))
      return {p:vec(x+w*s.x,y+h*s.y,z+d*s.z),n:s,c,bind}
    },kind)
  }
  chart(104,74,(u,v)=>{
    const y=lerp(.268,.415,v),[rx,rz,cz]=skull(y)
    const a=(u-.5)*TAU,si=sin(a),co=cos(a)
    const x=rx*si,z=cz+rz*co+Math.max(0,co)*sculpt(x,y)
    return {p:vec(x,y,z),n:vec(si,(y-.342)*17,co),c:mask(x,y,z),bind:1}
  },0,137000,(p,n)=>{
    const out=vec(p.x*29,(p.y-.34)*24-.094,-.52)
    out.w=.0032+.0042*fade(.32,.265,p.z)
    return out
  })
  for(let side of [-1,1]){
    // Outer edge of the eye sits a little higher than the tear duct.
    for(let lid of [true,false]){
      chart(34,16,(u,v)=>{
        const s=u*2-1,t=(v*2-1)*Math.pow(Math.max(0,1-s*s),.664)
        const x=side*(.035+s*(lid?.0179:.0166))
        const y=.351+.178*(abs(x)-.035)+t*(lid?.0119:.0105)*(t>0?.798:1.04)
        const dome=clamp(1-.825*s*s-.728*t*t,0,1)
        const z=muzzle(x,y)+(lid?.0018:.0032)+.0064*dome
        return {p:vec(x,y,z),n:vec(.23*side,.061,1),c:ink,uv:[s*side,t],bind:1}
      },lid?3:2)
    }
    // Ears have an actual concave bowl with a raised, fur-lined lip.
    const ear=profile([[.374,.027,.021,.052,.236],[.39,.035,.022,.054,.238],
      [.416,.025,.016,.065,.237],[.451,.01,.006,.076,.234],[.46,.002,.002,.077,.232]])
    chart(46,33,(u,v)=>{
      const y=.374+.086*v,[rx,rz,cx,cz]=ear(y)
      const a=(u-.5)*TAU,s=sin(a),f=cos(a)
      const q=fade(.143,.327,v)*fade(1,.822,v)*fade(.417,.653,f)
      const z=cz+rz*f-.017*q-rx*s*.288
      const c=mix(mix(amber,cream,.67*fade(.34,.66,f)),mix(peach,umber,.81*(1-v)+.12*s+.119*sin(v*23)),q)
      return {p:vec(side*(cx+rx*s),y,z),n:vec(side*s,.5*v,f),c,bind:[1,side<0?22:23,fade(.38,.438,y)]}
    },0,59000,(p,n)=>{const v=vec(-side,.45,.23);v.w=.006;return v})
    for(let i=0;i<4;i++){
      const x=side*(.018+i*.0049),y=.311-i*.0017
      spot(x,y,muzzle(x,y)+.00063,.00087,.00082,.00061,umber,1,4,6)
    }
    // Tapered, asymmetrical whiskers fan out from both pads.
    for(let i=0;i<10;i++){
      const px=(.021+.013*rng())*side,py=.311-.0013*i
      const pz=muzzle(px,py),dy=.031-i*.0074+rng()*.006
      const len=.111+rng()*.051
      tube([[px,py,pz-.001],[.05*side,py+.33*dy+.004,pz+.008],
        [.093*side,py+.72*dy+.004,.348],[len*side,py+dy-.009,.295+rng()*.056]],
        .00057,.000079,flour,1,5,9,3)
    }
    for(let i=0;i<3;i++){
      const x=side*(.032+i*.005),y=.377-i*.0024,z=muzzle(x,y)
      tube([[x,y,z],[x*1.45,y+.019,z+.009],[x*1.87,y+.033-i*.006,z-.008]],.00048,.00005,cream,1,5,6,3)
    }
    const arc=[[0,.305],[.004,.303],[.009,.302],[.014,.302],[.017,.3018]]
    tube(arc.map(([x,y])=>[x*side,y,muzzle(x,y)+.00072]),.00075,.00019,umber,1)
  }
  // Tapered triangular nose, nostrils and philtrum.
  chart(28,17,(u,v)=>{
    const h=sin(v*Math.PI)**.47,w=.013*(.42+.82*v)*h
    const x=w*sin(u*TAU),y=.314+.013*v,z=muzzle(x,y)+.001+.0044*h*cos(u*TAU)
    return {p:vec(x,y,z),n:vec(x*50,v-.4,cos(u*TAU)),c:mix([.585,.221,.171],[1,.596,.485],v),bind:1}
  },4)
  for(let s of [-1,1])spot(.006*s,.321,muzzle(.006,.321)+.0043,.00265,.0013,.00086,[.347,.112,.088],1)
  tube([[0,.315,muzzle(0,.315)+.001],[0,.311,muzzle(0,.311)+.00087],[0,.305,muzzle(0,.305)+.00072]],.00074,.00067,umber,1,4,4)
  const body=profile([
    [-.23,.004,.009,.254],[-.213,.056,.066,.252],[-.166,.092,.102,.245],
    [-.081,.084,.092,.24],[.031,.085,.101,.238],[.115,.086,.109,.245],
    [.157,.08,.102,.253],[.201,.064,.089,.267],[.233,.052,.065,.286],
    [.273,.039,.050,.299],[.283,.009,.025,.314]
  ])
  chart(55,78,(u,v)=>{
    const z=lerp(-.23,.283,v),a=u*TAU,[rx,ry,cy]=body(z)
    const x=sin(a)*rx,y=cy+cos(a)*ry
    const blaze=fade(.048,.018,abs(x)+.005*sin(y*74)+.004*sin(z*71))
    const white=Math.max(fade(-.052,-.087,y-cy),blaze*fade(.152,.247,z)*fade(.135,.216,y))
    const stripe=sin(98*z-.6*sin(44*y+87*z)-.24*sin(y*131)+.24*sin(a*5)-y*14)
    const mark=fade(.312,.94,stripe)*fade(.161,.304,y)
    const pigment=mix(mix(apricot,amber,.62+.365*fade(.16,.27,y)),cinnamon,mark)
    return {p:vec(x,y,z),n:vec(sin(a),cos(a),(z-.025)*3.6),
      c:mix(pigment,flour,white),bind:[0,1,fade(.184,.27,z)],uv:[u*6,v*4]}
  },0,57000,(p,n)=>{const d=vec(0,-.55,-1);d.w=.0095;return d})
  // Front carpi and hind hocks are at different depths, with short white socks.
  for(let leg=0;leg<4;leg++){
    const s=leg%2?1:-1,hind=leg>1,b=2+leg*3
    const sections=hind?[
      [.003,.020,.03,.041,-.146],[.011,.025,.039,.041,-.14],[.024,.024,.037,.041,-.141],
      [.037,.018,.025,.042,-.152],[.081,.019,.023,.048,-.181],[.115,.023,.026,.052,-.182],
      [.155,.032,.042,.055,-.155],[.192,.039,.055,.055,-.145],[.241,.044,.064,.052,-.151],
      [.288,.034,.046,.048,-.153],[.316,.003,.007,.047,-.154]
    ]:[
      [.003,.02,.031,.041,.154],[.012,.026,.04,.04,.156],[.025,.025,.037,.041,.155],
      [.04,.018,.023,.042,.144],[.061,.017,.019,.043,.142],[.105,.019,.023,.048,.137],
      [.147,.021,.026,.052,.129],[.183,.027,.031,.054,.123],[.213,.034,.037,.053,.128],
      [.244,.038,.047,.049,.129],[.282,.035,.042,.047,.125],[.315,.008,.01,.045,.12]
    ]
    const section=profile(sections)
    chart(23,54,(u,v)=>{
      const angle=u*TAU,y=.003+v*.312,[rx,rz,cx,cz]=section(y)
      const x=s*(cx+rx*sin(angle)),z=cz+rz*cos(angle)
      const stripe=.95*fade(.27,.994,cos(123*y+z*23+sin(angle)*1.7))*fade(-1.1,.44,sin(angle))
      const w=fade(.066+.013*s,.045+.012*s,y+.006*sin(angle*3.5)+.003*sin(z*138))
      const joint=hind?.117:.142
      const bind=y<joint?[b+2,b+1,fade(.037,joint,y)]:[b+1,b,fade(joint,.247,y)]
      const sock=mix(mix(mix(apricot,amber,.399),cinnamon,stripe),flour,Math.max(w,fade(.039,.009,abs(x))))
      return {p:vec(x,y,z),n:vec(s*sin(angle),0,cos(angle)),c:scale(sock,hind?.889:1),bind,uv:[u*1.4,v*2]}
    },0,46000)
    for(let i=-1;i<=1;i++){
      const x=s*(.041+i*.014),z=(hind?-.114:.182)-abs(i)*.005
      spot(x,.014,z,.0104,.012,.0148,scale(flour,.98-abs(i)*.045),b+2,0,10)
    }
  }
  // A tail in partial question-mark posture. Vertices blend over eight joints.
  const tailCurve=new T.CatmullRomCurve3([
    vec(0,.277,-.18),vec(-.02,.271,-.259),vec(-.053,.265,-.328),
    vec(-.107,.287,-.385),vec(-.165,.337,-.406),vec(-.189,.398,-.414),vec(-.17,.436,-.42)
  ])
  const frames=tailCurve.computeFrenetFrames(72,false)
  chart(18,72,(u,v)=>{
    const k=Math.round(72*v),normal=frames.normals[k].clone().multiplyScalar(sin(TAU*u)).addScaledVector(frames.binormals[k],cos(TAU*u))
    const p=tailCurve.getPointAt(v).addScaledVector(normal,(.024-.009*v)*(1-fade(.958,1,v)))
    const a=Math.floor(7*v),b=14+a
    const c=mix(mix(amber,cinnamon,fade(.125,.82,cos(v*46+.26*sin(TAU*u)))),cream,fade(.825,.932,v))
    return {p,n:normal,c,bind:[b,Math.min(21,b+1),v*7-a],uv:[u*1.67,v*3.5]}
  },0,48000,(p,n)=>{const v=vec(-.15,.6,-.5);v.w=.0088;return v})
  const result=finish()
  return Object.assign(result,{pose:catPose(result)})
}

function catPose({bones,uniforms}){
  const pivot=vec(),target=vec(),offset=vec()
  const angles=new T.Euler()
  function rotate(i,p,delta,rx,ry,rz){
    const m=bones[i].makeRotationFromEuler(angles.set(rx,ry,rz,'YXZ'))
    offset.copy(p).applyMatrix4(m)
    m.setPosition(target.copy(p).add(delta).sub(offset))
  }
  const rise=vec(),neck=vec(),fore=[0,.5,.157,.657]
  const skullScale=new T.Matrix4().makeScale(.897,.923,.973)
  skullScale.setPosition(0,.343*(1-.923),.246*(1-.973))
  const stance=.607
  return function pose(t,phase,stride,interest=0,sniff=0,attention=0,raise=0,sinceCall=20){
    const phi=TAU*phase,bodyBob=-.0057*cos(phi*2)*stride+.0013*sin(t*2.93)
    const side=.009*sin(phi+.87)*stride+.0014*cos(t*1.44)
    rise.set(side,bodyBob,.002*sin(phi*2)*stride)
    rotate(0,pivot.set(0,.23,0),rise,sin(phi*2)*stride*.019+.29*sniff,side*2.49,-side*2.47)
    const look=.072*sin(.82*t)+.024*sin(1.32*t)+interest
    neck.set(side*1.23,bodyBob*.73-.055*sniff+.009*attention,-.005*sniff+.012*attention)
    rotate(1,pivot.set(0,.311,.235),neck,.125+raise+.014*sin(phi*2)*stride+sniff*.72+.038*sin(1.8*t),look,-side*.86+.025*sin(.91*t)-interest*.124+.156*attention*Math.sin(sinceCall*2.38))
    bones[1].multiply(skullScale)
    for(let j=0;j<2;j++){
      const t0=(t+.229*j)%5.132,flap=.15*hill(t0-.62,.093)*sin(27*t0)
      const flick=attention*(.124+.154*hill(sinceCall-.49-.14*j,.123))
      rotate(22+j,pivot.set(j?.055:-.055,.393,.236),rise.set(0,0,0),flap-flick,(j?1:-1)*flick*.47,(j?1:-1)*(flap*1.62+flick*.65))
      bones[22+j].premultiply(bones[1])
    }
    for(let i=0;i<4;i++){
      const a=(phase+fore[i])%1
      const q=clamp((a-stance)/(1-stance),0,1),lift=sin(Math.PI*q)**1.32*stride
      const sweep=.42*(a<stance?stance*.5-a:stance*(fade(0,1,q)-.5))*stride
      const sign=i%2?1:-1,hind=i>1,b=i*3+2
      bones[b].makeTranslation(side*(hind?-.44:1.15),bodyBob-.014*sniff,sweep*.19)
      bones[b+1].makeTranslation(side*.46+sign*.01*lift,.56*bodyBob+.046*lift,sweep*.59+lift*(hind?.025:-.028))
      bones[b+2].makeTranslation(sign*.004*lift,.062*lift,sweep)
    }
    for(let i=0;i<=7;i++){
      const q=i/7
      bones[i+14].makeTranslation(-side*.19+(sin(t*2.05-q*1.73)*(.055+.03*attention)+.023*stride*sin(phi-q)) *q,
        bodyBob*(1-q)+q*(.027*cos(t*1.61+q*1.81)-.076*sniff+.042*attention),q*.019*sin(t*1.18+q))
    }
    const blink=t%5.09
    const slow=1-.951*attention*hill(sinceCall-1.53,.319)
    uniforms.blink.value=Math.min(slow,Math.max(.012,1-.991*hill(blink-2.83,.082)-.91*hill(t%13.2-4.63,.068)))
  }
}
