import {origin as f,FX,shade} from './mesh.js'
import {TAU} from './space.js'
const {abs,sign,pow,sin,cos}=Math
const chrome=0xc6cbd2,metal=0x85898f,rubber=0x20252a,dark=0x151e23,glass=0x283a47
const signed=(q,p)=>sign(q)*pow(abs(q),p)
const radians=u=>u*Math.PI
function shell(m,rows,col,fx,steps=40){
  // Smooth superellipse cross sections leave larger radii near pillars and
  // keep the hood and the roof continuous over their entire widths.
  const count=rows.length,base=m.p.length/3
  const pos=(j,i)=>{
    const [y,w,front,rear,z=0,k=.346]=rows[j]
    const a=i*TAU/steps
    return [w*signed(sin(a),k),y,z+(cos(a)<0?rear:front)*signed(cos(a),k)]
  }
  for(let j=0;j<count;j++)for(let i=0;i<=steps;i++){
    const p=pos(j,i),a=pos(j,i-1),b=pos(j,i+1),c=pos(Math.max(0,j-1),i),d=pos(Math.min(count-1,j+1),i)
    const x=b[0]-a[0],z=b[2]-a[2],dy=d[1]-c[1]
    const n=[-z*dy,z*(d[0]-c[0])-x*(d[2]-c[2]),x*dy],l=Math.hypot(...n)||1
    m.vert(p,n.map(t=>t/l),col,i/steps,j/count,'street',fx)
    if(i&&j){
      const q=base+j*(steps+1)+i
      m.indices.push(q-steps-2,q-steps-1,q,q-steps-2,q,q-1)
    }
  }
}
// Distant cars use the same rounded metal silhouette and window reflections
// as the close mesh. Door gaps, wheel spokes and grille inserts fade first.
export function farBody(m,id,body){
  const suv=id===1||id===4
  const w=suv?.972:.906,z=suv?2.3:2.23,h=suv?1.75:1.469,q=suv?.078:0
  const line=[.884+q,w*.958,1.266,suv?2.111:1.688]
  const crown=[h-.079,w*.807,.479,suv?1.688:1.179]
  shell(m,[[.155,w*.837,z*.903,z*.935],[.295,w*.983,z,z*.992]],shade(body,.57),FX.paint,16)
  shell(m,[[.293,w*.983,z,z*.992],[.662+q,w,z*.986,z],[.794+q,w*.985,z*.918,z*.97],line],body,FX.paint,16)
  shell(m,[line,[.95+q,w*.94,1.159,suv?2.056:1.624],crown],glass,FX.carWindow,16)
  shell(m,[crown,[h-.027,w*.701,.345,suv?1.557:1.051],[h,.005,.005,.005,-.48]],body,FX.paint,16)
  for(const s of [-1,1]){
    const a=(u,y,z)=>[u*w*s,y,z]
    const wind=(u,v,k,r=.041,c=body)=>m.beam(a(.962,.89+q,u),a(.815,h-.061,v),r,c,r,k)
    wind(-.231,-.291,4,.052,dark)
    wind(1.103,.418,4,.043)
    wind(suv?-1.895:-1.564,suv?-1.546:-1.048,5,.054)
    m.box(f,w*1.049*s,.968+q,.756,.229,.095,.174,body)
    const side=f.move(s*w*.976,0,s*Math.PI*.5)
    m.wall(side,0,.277,.01,2.147,.066,shade(body,.52))
    for(const j of [-1.074,.051])m.wall(side,j*s,.713+q,.034,.229,.035,chrome)
    const rear=f.move(0,0,Math.PI)
    m.wall(rear,s*.389,.694,z+.018,.776,.044,0x9a171b,null,FX.tail)
  }
  if(id===6){
    m.box(f,0,h-.019,-.05,.617,.143,.26,0xe6b339)
    for(const s of [-1,1])m.box(f,s*w,.54,0,.02,.104,2.41,0xef921a)
  }
}
function wheel(m,s,z,w,r){
  const q=(x,a=0,rr=0)=>[s*x,r+rr*cos(a),z+rr*sin(a)]
  const spindle=(x,y,ra,rb,c,fx=0,n=20)=>m.beam(q(x),q(y),ra,c,rb,n,null,fx)
  spindle(w-.199,w+.014,r*.96,r,rubber)
  spindle(w+.014,w+.03,r,r*.924,0x262a2d)
  spindle(w+.03,w+.028,r*.924,r*.707,0x24272a)
  spindle(w+.028,w+.032,r*.71,r*.646,chrome,FX.metal)
  spindle(w+.032,w+.022,r*.646,0,0x363a3e)
  spindle(w+.033,w+.04,r*.238,0,chrome,FX.metal,10)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    for(const v of [-1,1]){
      m.quad(q(w+.035,a-.28,.18*r),q(w+.035,a+.28,.18*r),
        q(w+.034,a+.119+v*.19,.657*r),q(w+.034,a-.048+v*.19,.657*r),[s,0,0],v<0?metal:chrome,null,FX.metal)
    }
    m.beam(q(w+.04,a,.133*r),q(w+.046,a,.133*r),.008,dark,.002,4)
  }
}
function tailAndHead(m,s,z,w,suv){
  // Curved housings follow the corner of the fender.
  for(const rear of [true,false]){
    const l=rear?-(z*.998):z*.992
    const point=(t,y,offset=0)=>{
      const a=.343+t*.535
      return [w*s*a,(rear?.673:.588)+(suv?.074:0)+y+.058*t,l*pow(1-pow(a,5.75),1/5.75)+(rear?-.023:.033)+(rear?-offset:offset)]
    }
    const strip=(u,v,b,h,g,col,fx,n=5)=>{
      for(let i=0;i<n;i++){
        const t=u+(v-u)*i/n,e=u+(v-u)*(i+1)/n
        m.quad(point(t,b,g),point(e,b,g),point(e,b+h,g),point(t,b+h,g),[s*.13,.08,rear?-1:1],col,null,fx)
      }
    }
    strip(0,1,-.01,.166,0,rear?0x660f13:dark,0)
    strip(.024,.949,.014,.116,.009,rear?0x962626:0x666f75,0)
    strip(.066,.956,.1,.038,.018,rear?0xff3129:0xe6f4ff,rear?FX.tail:FX.headlamp)
    strip(.796,.937,.024,.101,.018,rear?0xce231b:0xeffaff,rear?FX.tail:FX.headlamp,2)
    if(!rear)for(let j=0;j<3;j++)strip(.117+j*.196,.254+j*.196,.027,.052,.024,0xfff0d9,FX.headlamp,2)
    if(rear)strip(.11,.563,.038,.042,.021,0xf2644d,FX.tail)
  }
}
function plate(m,frame,x,y,z,id){
  m.box(frame,x,y-.006,z,.531,.14,.028,0x1a1c20)
  m.wall(frame,x,y,z+.018,.508,.125,0xfffcf1,'plate'+id,FX.sign)
}
export function carDetails(m,id,body,bus=false){
  const suv=id===1||id===4
  const w=bus?1.24:suv?.972:.906,z=bus?5.25:suv?2.3:2.23,h=bus?3.14:suv?1.75:1.469
  const axle=bus?3.18:suv?1.555:1.43,r=bus?.454:.326
  const pipe=(a,b,t,c=chrome,fx=FX.metal)=>m.beam(a,b,t,c,t,5,null,fx)
  const back=f.move(0,0,Math.PI)
  if(!bus){
    const q=suv?.078:0
    const line=[.884+q,w*.958,1.266,suv?2.111:1.688]
    const crown=[h-.079,w*.807,.479,suv?1.688:1.179]
    shell(m,[[.156,w*.839,z*.893,z*.933],[.239,w*.964,z*.987,z*.972],[.311,w*.988,z,z*.994]],shade(body,.59),FX.paint)
    shell(m,[[.286,w*.973,z*.991,z*.992],[.341,w*.993,z*.996,z*.997],
      [.435,w*.999,z*.992,z*.999],[.533,w*.98,z*.988,z*.997],
      [.669+q,w,z*.988,z],[.729+q,w*.997,z*.978,z*.995],
      [.781+q,w*.986,z*.932,z*.98],[.824+q,w*.981,z*.817,z*.96],line],body,FX.paint)
    shell(m,[line,[.94+q,.949*w,1.175,suv?2.058:1.638],
      [h-.151,w*.849,.621,suv?1.81:1.302],crown],glass,FX.carWindow)
    shell(m,[crown,[h-.031,w*.757,.388,suv?1.622:1.111],[h-.011,w*.59,.29,suv?1.475:.992],[h,.015,.015,.015,-.48]],body,FX.paint,32)
    // Trapezoidal grille, radiator fins, splitter and recessed lower vents.
    m.quad([-.491,.261,z+.003],[.491,.261,z+.003],[.376,.711+q,z+.003],[-.376,.711+q,z+.003],[0,0,1],dark)
    for(let i=0;i<8;i++)m.box(f,0,.297+i*.047,z+.012,.896-.026*i,.009,.009,0x65707a)
    for(const s of [-1,1]){
      pipe([.487*s,.27,z+.007],[.373*s,.707+q,z+.007],.012)
      m.box(f,.658*s,.309,z*.972,.201,.086,.054,dark)
      m.box(f,.659*s,.385,z*.981,.187,.016,.029,chrome)
      tailAndHead(m,s,z,w,suv)
      const p=(x,y,d)=>[s*w*x,y,d]
      // B and C pillars, window seal and brightwork.
      m.quad(p(.969,.892+q,-.288),p(.969,.892+q,-.178),p(.827,h-.06,-.219),p(.827,h-.06,-.338),[s,0,0],dark)
      pipe(p(.86,.885+q,1.159),p(.727,h-.052,.415),.044,body,FX.paint)
      pipe(p(.874,.897+q,suv?-1.878:-1.552),p(.712,h-.062,suv?-1.547:-1.044),.068,body,FX.paint)
      pipe(p(.978,.873+q,1.011),p(.978,.873+q,suv?-1.867:-1.456),.012)
      pipe(p(.961,.936+q,.812),p(1.097,.982+q,.774),.032,dark,0)
      m.oval(f,w*1.092*s,1.01+q,.751,.252,.116,.183,body,11,6,FX.paint)
      m.oval(f,w*1.101*s,1.01+q,.692,.191,.089,.061,metal,10,5,FX.metal)
      for(const j of [-1.086,.036]){
        m.box(f,s*w,.718+q,j,.052,.026,.164,chrome)
      }
      for(const j of [-1,1]){
        for(let t=0;t<11;t++){
          const start=radians(t/11),end=radians((t+1)/11)
          const arch=a=>p(.995,r+.373*sin(a),j*axle+.373*cos(a))
          pipe(arch(start),arch(end),suv?.034:.015,suv?rubber:shade(body,.782),suv?0:FX.paint)
        }
      }
      m.box(f,w*.975*s,.245,0,.048,.087,2.136,suv?rubber:shade(body,.797))
      m.box(f,w*.996*s,.326,0,.018,.019,2.116,chrome)
      m.box(f,w*.998*s,.326,-.218,.007,.534,.007,shade(body,.398))
      if(suv)pipe(p(.666,h-.017,-1.524),p(.666,h-.013,.04),.023)
    }
    if(id===6){
      m.box(f,0,h-.012,-.084,.601,.128,.237,0xc5a464)
      for(const side of [f,back])m.wall(side,0,h-.006,side===f?.041:.209,.594,.114,0xfff9f2,'taxi',FX.sign)
      for(const s of [-1,1])m.box(f,s*w,.542,0,.017,.122,2.394,0xd88b25)
    }
    m.wall(back,0,.733,-.011+z+.024,.74,.027,0x982729,null,FX.tail)
    m.box(back,0,.237,z*.985,1.27,.094,.025,dark)
    m.oval(f,0,.673,z+.036,.098,.077,.05,chrome,10,5,FX.metal)
  }else{
    m.wall(f,0,1.078,z+.027,2.337,1.296,glass,'street',FX.carWindow)
    m.wall(back,0,1.383,z+.029,2.36,1.179,glass,'street',FX.carWindow)
    for(const s of [-1,1]){
      m.box(f,1.037*s,.627,z+.047,.287,.296,.054,rubber)
      m.wall(f,1.036*s,.707,z+.078,.218,.143,0xfff1da,null,FX.headlamp)
      m.wall(back,s*.996,.649,z+.045,.203,.444,0xec3019,null,FX.tail)
      pipe([1.07*s,2.41,z],[1.49*s,2.414,z+.165],.038,rubber,0)
      m.box(f,s*1.474,2.012,z+.166,.186,.391,.138,rubber)
      pipe([.013,1.117,z+.061],[s*.92,1.397,z+.061],.015,rubber,0)
    }
  }
  plate(m,f,0,bus?.568:.417,z+.033,id)
  plate(m,back,0,bus?.567:.445,z+.038,id)
  for(const s of [-1,1])for(const j of [-1,1]){
    m.part=j===1?1:2
    wheel(m,s,j*axle,w,r)
  }
  m.part=0
}
