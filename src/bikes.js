import {TAU} from './space.js'
import {FX,Frame} from './mesh.js'

// A step-through commuter bicycle. The frame is built around real wheel
// hubs so that steering and wheel rotation have well-defined origins.
export function bicycle(m,f,paint=0x4f9690){
  const rubber=0x18212a,alloy=0x9ea5a7,black=0x263239,leather=0x532e27
  const p=(x,y,z=0)=>f.point(x,y,z)
  const pipe=(a,b,r,c=alloy,n=5)=>m.beam(p(...a),p(...b),r,c,r,n)
  function ring(x,y,z,r,t,c,from=0,to=TAU,n=32){
    let prev
    for(let i=0;i<=n;i++){
      const a=from+(to-from)*i/n
      const q=[x+Math.cos(a)*r,y+Math.sin(a)*r,z]
      if(prev)pipe(prev,q,t,c,5)
      prev=q
    }
  }
  const rear=-.524,front=.545
  for(const x of [rear,front]){
    ring(x,.399,0,.322,.025,rubber)
    ring(x,.399,0,.295,.0122,alloy)
    ring(x,.399,0,.369,.018,paint,x>0?.98:-.147,3.427,14)
    pipe([x,.399,-.073],[x,.399,.073],.032,alloy)
    for(let j=0;j<18;j++){
      const a=j*TAU/18
      pipe([x,.399,j%2?.025:-.025],[x+.294*Math.cos(a),.399+.294*Math.sin(a),0],.0032,alloy,3)
    }
    m.box(f,x+.16,.577,0,.047,.034,.027,0xf1aa54)
  }
  for(let s of [-1,1]){
    pipe([rear,.399,.052*s],[-.104,.819,0],.012,paint)
    pipe([rear,.399,.052*s],[-.034,.354,.035*s],.015,paint)
    pipe([front,.399,.056*s],[.414,.746,.036*s],.016,paint)
    pipe([rear,.399,.063*s],[rear-.09,.817,.057*s],.01,black)
    pipe([rear-.245,.818,.074*s],[rear+.155,.818,.074*s],.012,black)
    pipe([.319,1.111,0],[.286,1.172,s*.221],.012,alloy)
    pipe([.286,1.172,.221*s],[.215,1.173,.31*s],.024,rubber)
    pipe([-.032,.352,.074*s],[.092*s-.032,.352-.074*s,s*.091],.013,alloy)
    m.box(f,.092*s-.032,.271+(1-s)*.074,s*.142,.081,.021,.101,black)
  }
  pipe([-.036,.353],[-.126,.918],.026,paint,8)
  pipe([-.102,.79],[-.134,1.004],.018,alloy)
  pipe([.403,.76],[.319,1.114],.023,alloy)
  pipe([.427,.709],[.369,.957],.032,paint)
  pipe([-.03,.359],[.405,.78],.033,paint,8)
  pipe([-.093,.627],[.38,.91],.019,paint)
  pipe([-.113,.811],[rear+.14,.818],.012,black)
  pipe([rear,.399,.068],[-.031,.463,.068],.008,black)
  pipe([rear,.367,.068],[-.031,.254,.068],.008,black)
  pipe([-.107,.349,.06],[-.241,.057,.242],.011,black)
  ring(-.032,.352,.065,.105,.017,black,0,TAU,17)
  m.oval(f,-.107,1.01,0,.274,.081,.185,leather,12,5)
  m.box(f,rear-.228,.773,0,.037,.051,.084,0xc63619)
  m.box(f,.453,.823,0,.115,.074,.093,black)
  m.oval(f,.517,.858,0,.024,.062,.075,0xffde99,8,4,FX.metal)
  // Wire front basket with a folded lock.
  for(const y of [.851,.996,1.104]){
    for(let s of [-1,1]){
      pipe([.46,y,.183*s],[.766,y,.183*s],.008,black)
      const x=.613+.153*s
      pipe([x,y,-.183],[x,y,.183],.008,black)
    }
  }
  for(let j=0;j<8;j++)for(let s of [-1,1]){
    pipe([.46+.0437*j,.851,s*.183],[.46+.0437*j,1.104,s*.183],.005,black,3)
    pipe([.613+.153*s,.851,-.183+.0523*j],[.613+.153*s,1.104,-.183+.0523*j],.005,black,3)
  }
  m.box(f,.613,.851,0,.306,.014,.366,black)
  ring(.589,.934,-.064,.085,.016,0xb3482c,0,TAU,12)
}

export const parked=[
  [215.86,14.41,-.852,.523,0x4b8681],[224.86,10.83,-.948,.318,0x84432c],
  [197.21,22.48,.83,-.558,0xb9bec1],[218.36,129.42,-.391,-.920,0xd59526]
]
export function bikesAtStreet(m,shade){
  for(const [x,z,u,v,c] of parked){
    const f=new Frame(x,z,u,v)
    bicycle(m,f,c)
    shade.floor(f,0,.088,0,2.72,.786,0xffffff,'shadow',FX.shade)
  }
}
export function bikeObstacles(barriers){
  for(const [x,z,u,v] of parked)for(const t of [-.63,-.21,.21,.63]){
    barriers.disc(x+t*u,z+t*v,.189,1.17)
  }
}
