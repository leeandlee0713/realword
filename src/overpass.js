// Two walking links cross Geumgok-ro on a second level. Heights here are
// relative to the local terrain, just like the collision solver.
import {Frame} from './mesh.js'
import {clamp} from './space.js'

function span(x,z,angle,stone){
  const f=new Frame(x,z,Math.cos(angle),Math.sin(angle))
  const width=stone?7.33:2.26
  const last=stone?52:46
  const ridge=stone?8.43:6.91,shoulder=stone?21:20
  const top=stone?6.467:6.22
  function mid(z){
    // The approach bends towards the reservoir path beyond the north stairs.
    if(stone)return -.019*z
    return z< -20?.0134*(z+20)**2:z>20?.0053*(z-20)**2:0
  }
  function height(z){
    const t=Math.abs(z)
    if(t<=shoulder)return ridge-(ridge-top)*Math.min(1,(t/(stone?21:17))**2)
    return Math.max(0,top*(last-t)/(last-shoulder))
  }
  function local(x,z){
    return [(x-f.x)*f.u+(z-f.z)*f.v,(z-f.z)*f.u-(x-f.x)*f.v]
  }
  function at(u,z){
    return [f.x+f.u*u-f.v*z,f.z+f.v*u+f.u*z]
  }
  return {f,width,last,ridge,shoulder,top,stone,mid,height,local,at}
}
export const schoolSpan=span(-542.07,-13.92,.076,false)
export const archSpan=span(-64.83,59.49,.0706,true)
export const spans=[schoolSpan,archSpan]
export const steps={center:18.5,half:1.426,run:12.6,count:40}
export const stairY=u=>schoolSpan.top*clamp(1-(u-schoolSpan.width)/steps.run,0,1)
const maxU=schoolSpan.width+steps.run
const near=(x,z)=>z<125&&z> -80&&(x> -558&&x< -514||x> -82&&x< -47)

function deck(a,s,x,z,h){
  a.span=s;a.rise=h
  return [x,z]
}
export function landOnSpan(a){
  for(const s of spans){
    const [u,z]=s.local(a.x,a.z)
    if(Math.abs(z)<s.last&&Math.abs(u-s.mid(z))<s.width-.23){
      deck(a,s,a.x,a.z,s.height(z));return true
    }
  }
  return false
}

// Crossing underneath must never snap the walker onto the deck. Enter only
// at the flush ends of the ramps or the lowest of forty granite treads.
// End stops and the continuous rail constrain lateral motion on the deck.
export function walkSpan(a,dx,dz,r=.322){
  const x=a.x+dx,z=a.z+dz
  if(!a.span&&!near(x,z))return null
  for(const s of a.span?[a.span]:spans){
    const [u,v]=s.local(x,z),av=Math.abs(v),side=Math.sign(v)
    const d=u-s.mid(v),lim=s.width-r,lane=steps.half-r
    if(!a.span){
      if(av>=s.last-1.32&&av<=s.last+.000001&&Math.abs(d)<lim)
        return deck(a,s,x,z,s.height(v))
      if(!s.stone&&Math.abs(av-steps.center)<lane&&u>=maxU-.88&&u<=maxU+.000001)
        return deck(a,s,x,z,stairY(u))
      continue
    }
    const [ou,ov]=s.local(a.x,a.z)
    const gap=Math.abs(av-steps.center)
    if(!s.stone&&u>lim&&Math.abs(Math.abs(ov)-steps.center)<steps.half+1&&(ou>s.width-r+.001||gap<lane||ou>lim-.3&&Math.abs(Math.abs(ov)-steps.center)<lane)){
      const q=side*clamp(av,steps.center-lane,steps.center+lane)
      if(u>=maxU)return deck(a,null,...s.at(u,q),0)
      return deck(a,s,...s.at(u,q),stairY(u))
    }
    const p=s.mid(v)+clamp(d,-lim,lim)
    if(av>=s.last-.00001)return deck(a,null,...s.at(p,v),0)
    return deck(a,s,...s.at(p,v),s.height(v))
  }
  return null
}
// A walker can join the ramp at either end, an elevated resident continues
// towards the exit they chose even if they paused to talk or take a photo.
export function spanTrip(a,rng,nearOnly=false){
  for(const s of a.span?[a.span]:spans){
    const [u,z]=s.local(a.x,a.z)
    const nearSide=Math.sign(z)||1
    if(!a.span&&(Math.abs(Math.abs(z)-s.last)>6.25||Math.abs(u-s.mid(z))>4.5||Math.abs(z)<s.last-1))continue
    if(nearOnly&&rng()>.34)return false
    const toward=a.span?(a.toward||-nearSide):-nearSide
    const line=t=>s.at(s.mid(t)+(s.stone?2.76:1.15)*(rng()*.56-.28)-toward*.56,t)
    const path=[]
    if(!a.span)path.push(line(-toward*(s.last+.61)))
    else if(!s.stone&&u>s.width&&Math.abs(Math.abs(z)-steps.center)<1.5)path.push(s.at(.28,nearSide*steps.center))
    for(let i=-s.last+1;i<s.last;i+=5){
      if(a.span&&i<=toward*z+1)continue
      path.push(line(i*toward))
    }
    path.push(line(toward*s.last),line(toward*(s.last+1.41)))
    a.path=path;a.toward=toward
    return true
  }
  return false
}

export function spanWalls(rect){
  for(const s of spans){
    const {f,at,stone,width:w,last,mid}=s
    const box=(x,z,w,d,h)=>rect(...at(x,z),f.u,f.v,w,d,h)
    for(const sign of [-1,1]){
      // Keep ground-level foot traffic clear of abutments. The gap at the
      // low end is the only way into the higher walking layer.
      const toe=last-2.32,base=stone?20.6:31.8
      const n=Math.ceil((toe-base)/3)
      for(let i=0;i<n;i++){
        const a=sign*(base+(toe-base)*i/n),b=sign*(base+(toe-base)*(i+1)/n)
        const dx=mid(b)-mid(a),dz=b-a,len=Math.hypot(dx,dz)
        rect(...at((mid(a)+mid(b))/2,(a+b)/2),(dz*f.u+dx*f.v)/len,
          (dz*f.v-dx*f.u)/len,2*w-.22,len+.145,s.height(a)+.584)
      }
      if(!stone){
        for(const j of [-1,1])box(j*1.18,sign*16.36,.87,.98,5.94)
        box(maxU-4.1,sign*steps.center,5.23,steps.half*2-.092,3.42)
      }
    }
  }
}

// Tilt short contact slabs to match the visible path and bevel beneath
// the crown. Cannon uses a local y coordinate above the terrain.
export function spanBodies(physics,x,z){
  for(const s of spans){
    const {f,stone,width:w,last,mid,height,at}=s
    if(Math.abs(x-f.x)>60||Math.abs(z-f.z)>last+50)continue
    const angle=-Math.atan2(f.v,f.u)
    for(let i=-last;i<last;i+=2){
      const k=i+2,a=height(i),b=height(k),c=(a+b)*.5
      const t=(mid(i)+mid(k))*.5,pitch=-Math.atan2(b-a,2)
      const append=(u,y,width,h,d)=>{const [X,Z]=at(u,i+1);physics.fixed(X,y,Z,width,h,d,angle,pitch)}
      const depth=stone?Math.max(.51,c-soffit(i+1)):.45
      append(t,c+.05-depth*.5,2*w,depth,Math.hypot(b-a,2)+.027)
      for(const side of [-1,1]){
        if(!stone&&side===1&&Math.abs(Math.abs(i+1)-steps.center)<1.9)continue
        append(t+side*(w-.09),c+.53,.12,1.16,2.11)
      }
    }
    if(!stone)for(const sign of [-1,1]){
      const u=w+steps.run*.5,pitch=-Math.atan2(s.top,steps.run)
      for(const side of [0,1,-1]){
        const [X,Z]=at(u,sign*steps.center+side*steps.half)
        physics.fixed(X,s.top*.5+(side?.59:-.153),Z,Math.hypot(steps.run,s.top),side?1.16:.444,side?.11:steps.half*2,angle,0,pitch)
      }
    }
  }
}
export function soffit(z){return Math.max(.03,7.22-.01255*z*z-.0000105*z**4)}
export function underDeck(x,z,y){
  if(!near(x,z))return false
  for(const s of spans){
    const [u,v]=s.local(x,z)
    if(Math.abs(v)>=s.last||Math.abs(u-s.mid(v))>=s.width)continue
    if(y>=s.height(v)-.06)return false
    return y>(s.stone?soffit(v):s.height(v)-.69)-.13
  }
  return false
}
