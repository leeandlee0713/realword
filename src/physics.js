import {gameBodies,aimAtRim,madeShot,venue} from './sports.js'
import {spanBodies} from './overpass.js'
import * as C from 'cannon-es'
import * as T from 'three'
import {MeshData,origin,FX} from './mesh.js'
import {person} from './people.js'
import {clamp,project,TAU,angleDiff} from './space.js'
const v=(...args)=>new C.Vec3(...args)
const bodyBox=(w,h,d)=>new C.Box(v(w/2,h/2,d/2))
const zero=new C.Vec3()
export function vehicleHit(car,x,z){
  const a=x-car.x,b=z-car.z
  const side=a*car.dz-b*car.dx,along=a*car.dx+b*car.dz
  if(Math.abs(side)>car.width+.29 || Math.abs(along)>car.half+.31)return
  return {side,along,front:along>car.half-.45}
}
export function kickOff(speed,side){
  // Scale the lateral deflection with contact location. Upward velocity is capped.
  const launch=Math.min(13.6,Math.max(0,speed))
  return {forward:launch*.79,up:Math.min(5.25,1.05+.35*launch),across:side*launch*.16}
}
export class Physics{
  constructor(world,player,impact,notify){
    this.world=world;this.player=player;this.impact=impact;this.notify=notify
    this.slope={x:0,z:0}
    this.sim=new C.World({gravity:v(0,-9.81,0),allowSleep:true})
    this.sim.broadphase=new C.SAPBroadphase(this.sim)
    this.sim.solver.iterations=13
    this.sim.defaultContactMaterial.friction=.55
    this.sim.defaultContactMaterial.restitution=.12
    const groundMat=this.stone=new C.Material('pavement')
    this.ballMat=new C.Material('rubber')
    this.sim.addContactMaterial(new C.ContactMaterial(groundMat,this.ballMat,{friction:.46,restitution:.73,contactEquationStiffness:1e7}))
    const ground=new C.Body({mass:0,shape:new C.Plane(),position:v(0,.071,0),material:groundMat})
    ground.quaternion.setFromEuler(-Math.PI/2,0,0)
    this.sim.addBody(ground)
    this.parts=[];this.links=[];this.obstacles=[];this.loose=[];this.ragdoll=null;this.held=null;this.spare=0
    this.anchor={x:-8000,z:0};this.cooldown=0;this.vy=0;this.score=0;this.shots=0
    // Evaluate every fixed physics step even when drawing slowly. Interpolate
    // the exact crossing instead of counting a basket from its end position.
    this.sim.addEventListener('postStep',()=>{
      if(this.room&&!this.room.ball)return
      for(const q of this.loose){
        if(q===this.held||q.kind!=='ball'||q.made)continue
        if(!this.room){
          if(!madeShot(q))continue
          q.made=true
          if(q.football){
            this.goals=(this.goals||0)+1
            this.notify('골!  ·  '+this.goals+'골     B로 공 다시 받기')
          }else{
            this.score++
            this.notify('야외 코트 골인!  ·  '+this.score+'골')
          }
          continue
        }
        const a=q.b.previousPosition,b=q.b.position
        if(a.y<3.05||b.y>=3.05)continue
        const t=(a.y-3.05)/(a.y-b.y),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
        if(Math.hypot(x,Math.abs(z)-11.74)>.271)continue
        q.made=true
        this.score++
        this.room.net?.(0,Math.sign(z));this.room.scoreboard?.(this.score,this.shots)
        this.notify('골인!  ·  '+this.score+'골')
      }
    })
    this.neighbors=new Map();this.room=null;this.inAir=false
    player.lift=0;player.hat=0;player.pose=0
  }
  fixed(x,y,z,w,h,d,yaw=0,pitch=0,roll=0){
    const b=new C.Body({mass:0,shape:bodyBox(w,h,d),position:v(x,y,z),material:this.stone})
    b.quaternion.setFromEuler(pitch,yaw,roll,'YXZ')
    this.sim.addBody(b);this.obstacles.push(b)
  }
  clearWalls(){
    for(const b of this.obstacles)this.sim.removeBody(b)
    this.obstacles.length=0
  }
  walls(force=false){
    const p=this.player
    if(!force&&Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z)<12)return
    this.clearWalls()
    this.anchor={x:p.x,z:p.z}
    if(this.room){
      for(const {x,z,w,d,h} of this.room.fixed)this.fixed(x,h/2,z,w,h,d)
      this.fixed(0,this.room.ball?18.72:4.38,0,this.room.half*2.1,.24,this.room.len*2.1)
      if(this.room.ball){
        for(let s of [-1,1]){
          this.fixed(0,3.6,s*12.22,2.29,1.54,.13)
          for(let k=0;k<14;k++){
            const a=k*TAU/14
            this.fixed(.341*Math.cos(a),3.05,11.74*s+.341*Math.sin(a),.07,.063,.16,-a)
          }
        }
      }
      return
    }
    if(p.barriers.spans)spanBodies(this,p.x,p.z)
    if(p.barriers.spans)gameBodies(this,p.x,p.z)
    const used=new Set()
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      for(const o of p.barriers.nearby(p.x+i*18,p.z+j*18)){
        if(used.has(o))continue
        used.add(o)
        if(o.p){
          for(let i=0;i<o.p.length;i++){
            const a=o.p[i],b=o.p[(i+1)%o.p.length]
            const [x,z]=project(p.x,p.z,a,b)
            if(Math.hypot(x-p.x,z-p.z)>38)continue
            const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
            const height=o.h?Math.min(8,o.h):.42
            if(l>.01)this.fixed((a[0]+b[0])/2,height/2,(a[1]+b[1])/2,l+.023,height,.129,-Math.atan2(dz,dx))
          }
        }else if(Math.hypot(o.x-p.x,o.z-p.z)<36)this.fixed(o.x,o.h/2,o.z,o.r*2,o.h,o.r*2)
      }
    }
  }
  reset(room=null){
    this.recover(false)
    this.moveCars([])
    this.room=room
    this.clearItems()
    this.clearWalls()
    this.anchor.x=Infinity
    this.vy=0;this.player.lift=0;this.inAir=false
    this.player.pose=0;this.cooldown=1.35;this.score=0;this.shots=0
    this.goals=0;this.player.kicking=0
    room?.scoreboard?.(0,0)
    if(room?.ball){this.spawn('ball',...room.ball);this.walls(true)}
  }
  jump(){
    if(this.ragdoll||this.inAir||this.player.pose===2)return
    this.inAir=true;this.vy=4.04
    this.takeoff=(this.world.height?.(this.player.x,this.player.z)||0)+(this.player.rise||0)
  }
  clearItems(){
    for(const q of this.loose){
      this.sim.removeBody(q.b)
      for(const mesh of [q.mesh,q.shadow]){mesh.removeFromParent();mesh.geometry.dispose()}
    }
    this.held=null;this.loose.length=0
  }
  spawn(kind,x,z,y=.69,soccer=false){
    const ball=kind==='ball'
    const m=new MeshData(),s=new MeshData()
    if(soccer){
      m.oval(origin,0,0,0,.225,.225,.225,0xf3f0de,18,12)
      for(const k of [-1,1]){
        m.oval(origin,0,.109*k,0,.092,.019,.092,0x213648,6,4)
        for(let i=0;i<5;i++){
          const a=i*TAU/5+(k>0?0:Math.PI/5)
          m.oval(origin,Math.cos(a)*.092,.047*k,Math.sin(a)*.092,.057,.058,.058,0x1e3849,6,4)
        }
      }
    }else if(ball){
      m.oval(origin,0,0,0,.342,.342,.342,0xe87227,18,12)
      for(let i=0;i<26;i++){
        const a=i*TAU/26,k=(i+1)*TAU/26
        for(let j=0;j<3;j++){
          const ring=t=>[.17*Math.sin(t),.17*Math.cos(t),0].map((_,index,src)=>src[(index+j)%3])
          m.beam(ring(a),ring(k),.0057,0x492e24,.0057,3)
        }
      }
    }else{
      m.box(origin,0,-.252,0,.516,.503,.492,0xc3955d,0xdbb079)
      m.box(origin,0,-.255,0,.09,.512,.496,0x946044)
      m.wall(origin,.119,-.1,.25,.161,.126,0xf4f0db)
      for(const side of [-1,1])m.box(origin,.119,-.07,.255,.012,.067,.012,0x323334)
    }
    const b=new C.Body({mass:soccer?.433:ball?.611:3.74,shape:ball?new C.Sphere(soccer?.113:.171):bodyBox(.516,.504,.492),position:v(x,y,z),material:ball?this.ballMat:this.stone,angularDamping:soccer?.67:.31,linearDamping:soccer?.138:.071})
    const mesh=this.world.mesh(m,true)
    s.floor(origin,0,0,0,ball?.66:.85,ball?.66:.82,0xffffff,'shadow',FX.shade)
    const shadow=this.world.mesh(s,false,this.world.materials.shade)
    const item={id:'item'+this.loose.length,b,mesh,shadow,kind,x,z,name:ball?'농구공':'택배 상자',radius:1.94,task:'carry'}
    if(soccer)Object.assign(item,{football:true,name:'축구공 차기',task:'kick',radius:1.69})
    this.sim.addBody(b);this.loose.push(item)
    return item
  }
  hand(q){
    if(!q||this.held||this.ragdoll)return
    this.held=q
    this.sim.removeBody(q.b)
    this.player.pose=3
    q.b.velocity.setZero();q.b.angularVelocity.setZero()
    q.shadow.visible=false
  }
  kick(q){
    const p=this.player
    if(!q.football||this.inAir||this.ragdoll||this.held||p.kicking>0)return
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
    const run=Math.hypot(p.vx,p.vz)
    const a=clamp(.224-.64*p.pitch,.045,.729),speed=16.4+run*.479
    // Keep the actual contact point. Changing the aim must never pull a
    // rolling ball through the player or through the side of a goal.
    q.b.wakeUp()
    q.b.velocity.set(dx*speed*Math.cos(a),speed*Math.sin(a),dz*speed*Math.cos(a))
    q.b.angularVelocity.set(dz*11,-.24,-dx*11)
    q.made=false
    p.kicking=.45;p.face=Math.PI-p.yaw
  }
  ball(){
    if(this.held||this.ragdoll||this.player.pose===2)return
    const p=this.player
    if(!this.room&&p.barriers.spans&&venue(p.x,p.z)==='칠보인조잔디구장'){
      let q=this.loose.find(o=>o.football)
      if(q&&!q.made&&Math.hypot(p.x-q.x,p.z-q.z)<1.69&&q.b.position.y<.77){this.kick(q);return}
      const x=p.x+Math.sin(p.yaw)*.744+Math.cos(p.yaw)*.251
      const z=p.z-Math.cos(p.yaw)*.744+Math.sin(p.yaw)*.251
      if(p.barriers.check(x,z,.132)){this.notify('빈 공간 쪽으로 돌아서세요.');return}
      if(!q)q=this.spawn('ball',x,z,.184,true)
      q.x=x;q.z=z;q.b.position.set(x,.184,z)
      q.b.previousPosition.copy(q.b.position);q.b.interpolatedPosition.copy(q.b.position)
      q.b.aabbNeedsUpdate=true;q.b.sleep();q.made=false
      this.notify('W로 드리블  ·  E로 차기  ·  B로 공 회수')
      return
    }
    let q=this.loose.find(o=>o.kind==='ball'&&!o.football)
    if(!q)q=this.spawn('ball',p.x,p.z)
    this.hand(q)
  }
  release(power=1){
    const q=this.held
    if(!q)return
    const p=this.player,dir=power===0?p.face:Math.PI-p.yaw
    const dx=Math.sin(dir),dz=Math.cos(dir)
    q.made=false
    q.b.position.set(p.x+dx*.64,1.26+p.lift+(p.rise||0),p.z+dz*.64)
    q.b.quaternion.setFromEuler(0,p.face,0)
    const v0=q.kind==='ball'?8.81:4.11
    const angle=clamp(.46-p.pitch,-.48,1.38)
    let vX=dx*v0*Math.cos(angle)*power,vY=v0*Math.sin(angle)*power,vZ=dz*v0*Math.cos(angle)*power
    // A stationary release toward the rim uses a gravity arc. The rim and board remain physical.
    if(power&&q.kind==='ball'&&this.room?.ball){
      this.shots++;this.room.scoreboard?.(this.score,this.shots)
      const rx=-q.b.position.x,rz=(dz<0?-11.74:11.74)-q.b.position.z
      const l=Math.hypot(rx,rz)
      if(l<15&&l>1.18&&(dx*rx+dz*rz)/l>.912){
        const t=.97+l*.037
        vX=rx/t*1.052;vZ=rz/t*1.052;vY=(3.05-q.b.position.y+4.905*t*t)/t+.182
      }
    }else if(power&&q.kind==='ball'&&!this.room&&p.barriers.spans){
      const start=q.b.position,to=aimAtRim(start,dx,dz)
      if(to){
        const rx=to.x-start.x,rz=to.z-start.z,l=Math.hypot(rx,rz)
        const t=.918+.053*l,lambda=-Math.log(1-q.b.linearDamping)
        const f=(1-Math.exp(-lambda*t))/lambda
        const delta=(this.world.height?.(to.x,to.z)||0)-(this.world.height?.(start.x,start.z)||0)
        vX=rx/f;vZ=rz/f
        vY=(3.11+delta-start.y+9.81*(t-f)/lambda)/f
        this.shots++
      }
    }
    q.b.velocity.set(vX+p.vx*.71,vY,vZ+p.vz*.71)
    q.b.angularVelocity.set(-dz*6*power,power*2,dx*6*power)
    this.sim.addBody(q.b)
    q.b.wakeUp()
    q.shadow.visible=true;this.held=null;p.pose=0
  }
  hit(car,side){
    const p=this.player
    if(this.ragdoll||this.cooldown>0||this.room)return false
    // The frame may have advanced a few decimetres past first contact.
    // Separate the torso from the bumper before applying the launch impulse so
    // contact friction cannot siphon off the upward part of that impulse.
    if(Number.isFinite(car.x)&&Number.isFinite(car.half)){
      const along=(p.x-car.x)*car.dx+(p.z-car.z)*car.dz
      const push=clamp(car.half+.315-along,0,1.33)
      ;[p.x,p.z]=p.barriers.slide(p.x,p.z,push*car.dx,push*car.dz)
    }
    this.release(0)
    this.walls(true)
    const dv=kickOff(car.speed,side),heading=p.face,y0=p.lift+.11
    const whole=new MeshData(true)
    person(whole,0,[0,0x17355b,0x166946][p.hat])
    const rig=whole.geometry()
    const rotation=new C.Quaternion()
    rotation.setFromEuler(0,heading,0)
    const start=v(p.x,y0,p.z)
    const base=rotation.vmult(v(0,1.13,0)).vadd(start)
    const groups=[
      [[0,10],0,1.14,0,.436,.604,.392,30],
      [[9],0,1.655,0,.256,.324,.279,5.6],
      [[1],.106,.694,0,.176,.438,.21,7.6],[[2],-.106,.694,0,.176,.438,.21,7.6],
      [[3],.106,.261,.017,.151,.458,.189,4.4],[[4],-.106,.261,.017,.151,.458,.189,4.4],
      [[5],.24,1.237,0,.153,.344,.172,2.25],[[6],-.24,1.237,0,.153,.344,.172,2.25],
      [[7],.26,.876,.01,.131,.379,.156,1.64],[[8],-.26,.876,.01,.131,.379,.156,1.64]
    ]
    for(const [ids,x,y,z,w,h,d,mass] of groups){
      const local=v(x,y,z)
      const pos=rotation.vmult(local).vadd(start)
      const body=new C.Body({position:pos,mass,shape:bodyBox(w,h,d),quaternion:rotation.clone(),angularDamping:.53,linearDamping:.182,collisionFilterGroup:2,collisionFilterMask:1})
      this.sim.addBody(body)
      const geo=rig.clone()
      const indices=whole.indices.filter(i=>ids.includes(whole.parts[i]))
      geo.setIndex(indices)
      geo.translate(-x,-y,-z)
      const mesh=this.world.add(new T.Mesh(geo,this.world.materials.base))
      mesh.frustumCulled=false
      const pushing=y<.9?1.18:.94
      body.velocity.set((dv.forward*car.dx+car.dz*dv.across)*pushing,dv.up+(y-.9)*.41,(dv.forward*car.dz-car.dx*dv.across)*pushing)
      body.angularVelocity.set(car.dz*2.8,side*1.47,-car.dx*2.8)
      this.parts.push({body,mesh,local})
    }
    rig.dispose()
    const connect=(i,j,x,y,z,limit)=>{
      const a=this.parts[i],b=this.parts[j],pivot=v(x,y,z)
      const params={pivotA:pivot.vsub(a.local),pivotB:pivot.vsub(b.local),axisA:v(0,1,0),axisB:v(0,1,0),angle:limit,twistAngle:.46,collideConnected:false,maxForce:46000}
      const link=new C.ConeTwistConstraint(a.body,b.body,params)
      this.sim.addConstraint(link);this.links.push(link)
    }
    connect(0,1,0,1.463,0,.52)
    for(let s=0;s<2;s++){
      const side=s===0?1:-1
      connect(0,2+s,.107*side,.893,0,1.03)
      connect(2+s,4+s,.107*side,.485,0,1.22)
      connect(0,6+s,.209*side,1.396,0,1.46)
      connect(6+s,8+s,.258*side,1.065,0,1.3)
    }
    const headingCar=Math.atan2(car.dx,-car.dz)
    const sideView=headingCar+(angleDiff(headingCar,p.yaw)>0?1:-1)*1.36
    this.ragdoll={time:0,x:p.x,z:p.z,y:base.y,dir:sideView,dx:car.dx,dz:car.dz}
    p.vulnerable=false;this.impact(p.x,p.z,car.speed)
    if(car.car){car.car.speed=0;car.car.brake=3.7}
    return true
  }
  recover(reposition=true){
    if(!this.ragdoll)return
    const p=this.player
    for(const c of this.links)this.sim.removeConstraint(c)
    for(const a of this.parts){
      this.sim.removeBody(a.body);a.mesh.removeFromParent();a.mesh.geometry.dispose()
    }
    this.parts.length=this.links.length=0
    if(reposition)p.go(p.x,p.z)
    p.vulnerable=true;p.pose=0;p.lift=0;this.inAir=false;this.vy=0
    this.ragdoll=null;this.cooldown=3.74
  }
  moveCars(vehicles){
    // Dynamic objects collide with the same oriented footprints used by traffic.
    const p=this.player,active=new Set()
    for(const car of vehicles){
      if(Math.abs(car.x-p.x)>19||Math.abs(car.z-p.z)>19)continue
      const id=car.car||car
      active.add(id)
      let b=this.neighbors.get(id)
      if(!b){
        const bus=car.half>4,h=bus?2.91:1.27
        b=new C.Body({mass:0,type:C.Body.KINEMATIC,shape:bodyBox(car.width*1.97,h,car.half*1.985),material:this.stone})
        b.position.y=.24+h*.5
        this.sim.addBody(b);this.neighbors.set(id,b)
      }
      const s=car.car?.speed??car.speed
      b.position.x=car.x;b.position.z=car.z
      b.quaternion.setFromEuler(0,Math.atan2(car.dx,car.dz),0)
      b.velocity.set(car.dx*s,0,car.dz*s)
      b.aabbNeedsUpdate=true
    }
    for(const [id,b] of this.neighbors)if(!active.has(id)){this.sim.removeBody(b);this.neighbors.delete(id)}
  }
  update(dt,vehicles,people=[]){
    const p=this.player
    this.cooldown-=dt
    if(!this.ragdoll){
      if(this.inAir){
        this.vy-=9.81*dt
        const base=(this.world.height?.(p.x,p.z)||0)+(p.rise||0)
        p.lift=Math.max(0,p.lift+this.vy*dt+this.takeoff-base)
        this.takeoff=base
        if(p.lift===0)this.inAir=false
      }
      if(!(p.rise>.84))for(const c of vehicles){
        const hit=vehicleHit(c,p.x,p.z)
        if(!hit)continue
        if(this.cooldown<=0&&hit.front&&c.speed>2.66&&p.lift<.88){this.hit(c,hit.side);break}
        if(p.lift<.88){
          const front=c.half+.325-Math.abs(hit.along),side=c.width+.32-Math.abs(hit.side)
          const [xx,zz]=front<side?[Math.sign(hit.along)*c.dx*front,Math.sign(hit.along)*c.dz*front]:[Math.sign(hit.side)*c.dz*side,-Math.sign(hit.side)*c.dx*side]
          ;[p.x,p.z]=p.barriers.slide(p.x,p.z,xx,zz)
        }
      }
    }
    if(!this.ragdoll&&!this.loose.length){
      if(this.neighbors.size)this.moveCars([])
      return
    }
    this.walls()
    const moving=this.ragdoll||this.loose.some(q=>q!==this.held&&(q.b.sleepState!==C.Body.SLEEPING||Math.hypot(q.x-p.x,q.z-p.z)<1.75))
    this.moveCars(moving?vehicles:[])
    for(const q of this.loose){
      const {b}=q
      if(q===this.held)continue
      // Cannon runs in metres above local grade. Resolve gravity down the
      // tangent when a round prop is in contact and its world-space drop
      // when airborne. The indoor basketball court stays exactly level.
      if(this.world.height&&!this.room){
        const {x,y,z}=b.position
        q.base=this.world.height(x,z,this.slope)
        q.airborne=y>(q.football?.22:q.kind==='ball'?.258:.34)
        if(!q.airborne&&q.kind==='ball'&&b.sleepState!==C.Body.SLEEPING){
          const {x:a,z:c}=this.slope
          const rolling=q.football&&Math.hypot(a,c)<.029?0:1
          const dv=rolling*9.81*dt/(1+a*a+c*c)
          b.velocity.x-=dv*a;b.velocity.z-=dv*c
        }
      }
      const dx=b.position.x-p.x,dz=b.position.z-p.z,d=Math.hypot(dx,dz)
      if(d<.551&&d>.01&&Math.abs(b.position.y-(p.rise||0))<1.6&&p.lift<.32&&!this.ragdoll){
        const contact=(p.vx*dx+p.vz*dz)/d
        if(contact>.05){
          const s=q.football?1.17:q.kind==='ball'?1.35:.75
          b.wakeUp()
          b.velocity.set(dx/d*contact*s,q.football?.226*contact:q.kind==='ball'?.65*contact:0,dz/d*contact*s)
          b.angularVelocity.set(dz*3,1,-dx*3)
        }
      }
      for(const a of people){
        if(a.cellar||Math.abs(b.position.y-(a.rise||0))>1.74||Math.abs(a.x-b.position.x)>1||Math.abs(a.z-b.position.z)>1)continue
        const x=b.position.x-a.x,z=b.position.z-a.z,l=Math.hypot(x,z)
        if(l>.494||l<.01)continue
        const nx=x/l,nz=z/l,s=b.velocity.x*nx+b.velocity.z*nz
        if(s<-.34){
          b.velocity.x-=1.54*s*nx;b.velocity.z-=1.54*s*nz
          b.velocity.y=Math.max(b.velocity.y,-s*.21)
          b.wakeUp()
          a.touched={strength:-s,kind:q.kind}
        }else if(a.move>.24&&l<.438){
          b.wakeUp();b.velocity.set(nx*a.move*1.9,.57,nz*a.move*1.9)
        }
      }
    }
    if(p.kicking>0)p.kicking=Math.max(0,p.kicking-dt)
    this.sim.step(1/90,Math.max(dt,.00001),16)
    this.room?.net?.(dt)
    for(const q of this.loose){
      const {mesh,b,shadow}=q
      if(q===this.held){
        const angle=p.first?Math.PI-p.yaw:p.face
        const reach=p.first?.76*Math.cos(p.pitch)-.31*Math.sin(p.pitch):.437
        const aside=p.first?.26:0
        const y=p.first?1.69-.313*Math.cos(p.pitch)-.76*Math.sin(p.pitch):1.162
        mesh.position.set(p.x+Math.sin(angle)*reach-Math.cos(angle)*aside,y+p.lift+(p.rise||0)+(this.world.height?.(p.x,p.z)||0),p.z+Math.cos(angle)*reach+Math.sin(angle)*aside)
        mesh.rotation.set(0,angle,0)
        mesh.visible=true
        continue
      }
      mesh.visible=true
      const {x,z}=b.position
      const lift=this.world.height?.(x,z)||0
      if(q.airborne&&!this.room)b.position.y+=q.base-lift
      const y=b.position.y
      q.x=x;q.z=z
      mesh.position.set(x,y+lift,z);mesh.quaternion.copy(b.quaternion)
      shadow.position.set(x,.111+lift,z);shadow.visible=y<3.1
    }
    if(this.ragdoll){
      this.ragdoll.time+=dt
      for(const {body,mesh} of this.parts){
        mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion)
        mesh.position.y+=this.world.height?.(body.position.x,body.position.z)||0
      }
      const torso=this.parts[0].body.position
      p.x=torso.x;p.z=torso.z;this.ragdoll.y=clamp(torso.y,.88,4)
      if(this.ragdoll.time>2.88)this.recover()
    }
  }
  camera(c){
    const hit=this.ragdoll
    if(!hit)return
    const p=this.player
    let x=Math.sin(hit.dir),z=-Math.cos(hit.dir),r=5.36
    for(let i=.7;i<=r;i+=.33)if(p.barriers.check(p.x-x*i,p.z-z*i,.28,hit.y+i*.8,true)){r=Math.max(1.1,i-.38);break}
    c.position.set(p.x-x*r,hit.y+4.43,p.z-z*r)
    c.lookAt(p.x+.27*hit.dx,hit.y-.32,p.z+.27*hit.dz)
  }
}

