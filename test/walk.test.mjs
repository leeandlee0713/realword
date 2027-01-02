import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import map from '../data/geumgok.json' with {type:'json'}
import {Walker,places} from '../src/motion.js'
import {placePins} from '../src/map.js'
import {alignMirror,shoreCells,waterLevel,waterView} from '../src/water.js'
import {shoreline,makeShore} from '../src/shore.js'
import {Barriers,random} from '../src/space.js'
import {Society,conversation,citizen,gesture} from '../src/society.js'
import {Navigation} from '../src/navigation.js'
import {Physics,vehicleHit,kickOff} from '../src/physics.js'
import {Instances} from '../src/instances.js'
import {CatWalk} from '../src/catWalk.js'
import {Cadence} from '../src/cadence.js'
import {bikeObstacles,parked} from '../src/bikes.js'
import {outdoorFurniture,railing} from '../src/furniture.js'

// Browser-only texture imports have no bearing on geometry or simulation tests.
registerHooks({load(url,context,next){
  return url.endsWith('.webp')?{format:'module',source:'export default ""',shortCircuit:true}:next(url,context)
}})
const {lightField}=await import('../src/lighting.js')
const {traffic}=await import('../src/traffic.js')
const {doorsFor,entrance,vicinity,types,goods}=await import('../src/places.js')
const {room}=await import('../src/rooms.js')
const {Notebook}=await import('../src/notebook.js')
const {Interaction}=await import('../src/interact.js')
const {recess,slidingDoors}=await import('../src/storefront.js')
const {Frame,MeshData}=await import('../src/mesh.js')
const barriers=new Barriers(map)
bikeObstacles(barriers)
outdoorFurniture(barriers,map)
const doors=doorsFor(map,barriers),near=vicinity(doors,map)
const empty={extent:[-100,-100,100,100],buildings:[],objects:[],banks:[],forest:[],bus:[]}
function fixture(){
  const root=new T.Scene(),mat=new T.MeshBasicMaterial()
  let parent=root
  const world={scene:root,inside:new T.Group(),group(g){parent=g||root},add(o){parent.add(o);return o},
    mesh(m){if(m.indices.length)return this.add(new T.Mesh(m.geometry(),mat))},materials:{base:mat,shade:mat,person:mat}}
  const p=new Walker(new Barriers(empty)),notices=[]
  p.go(0,0,0)
  const ph=new Physics(world,p,()=>notices.push('impact'),m=>notices.push(m))
  return {ph,world,p,notices}
}
function grid(w=128,h=128){
  const nav=Object.create(Navigation.prototype)
  Object.assign(nav,{l:-w/2,t:-h/2,w,h,grid:new Uint8Array(w*h).fill(8)})
  return nav
}
test('all map destinations and doors are clear and inside the play area',()=>{
  assert.equal(places.length,9)
  for(const [name,x,z] of places)assert.ok(!barriers.check(x,z,.355),name)
  assert.ok(new Set(doors.map(d=>d.building)).size>=610)
  assert.equal(new Set(doors.map(d=>d.id)).size,doors.length)
  for(const d of doors)assert.ok(!barriers.check(d.x,d.z,.41),d.name)
  assert.ok(near(places[0][1],places[0][2],5.65).some(o=>o.task==='enter'))
})

test('all new street fixtures, civic elevations and parking rows build complete meshes',async()=>{
  const {boulevardStreet,carParks}=await import('../src/boulevard.js')
  const {directory}=await import('../src/directory.js')
  const {districtBuilding}=await import('../src/civic.js')
  const {hypermarket}=await import('../src/hypermarket.js')
  const plans=directory(map)
  const mesh=new MeshData()
  boulevardStreet(mesh,plans.street)
  assert.ok(mesh.indices.length>6000)
  for(const [index,plan] of plans.buildings.entries()){
    if(!plan.civic)continue
    const row=map.buildings[index]
    const before=mesh.indices.length
    ;(row[1]==='mart'?hypermarket:districtBuilding)(mesh,row,plan,plans.street)
    assert.ok(mesh.indices.length>before+150,row[5])
    for(const [k,u,side] of plan.civic){
      const {w,f}=plan.faces[k]
      const [x,,z]=f.point(u*w,0,side)
      assert.ok(doors.some(d=>d.building===index&&Math.hypot(d.x-x,d.z-z)<.02),row[5]+' entrance '+k)
    }
  }
  assert.ok(mesh.indices.every(i=>i>=0&&i<mesh.p.length/3))
  for(const attribute of ['p','n','uv','c'])assert.ok(mesh[attribute].every(Number.isFinite),attribute)
  const parked=carParks.filter(a=>a.id>=0)
  assert.ok(parked.length>=20)
  for(const {f} of parked)assert.ok(barriers.check(f.x,f.z,.21,1.14))
})

test('map pins remain distinct from the player and lead to the original location on mobile',()=>{
  const [l,t,r,b]=map.extent
  for(const [w,h] of [[272,225],[314,275],[340,377],[375,246],[472,267],[720,521]]){
    const scale=Math.min((w-31)/(r-l),(h-31)/(b-t))
    const points=places.map(([,x,z],i)=>({a:w/2+(x-(r+l)/2)*scale,b:h/2+(z-(t+b)/2)*scale,i}))
    for(const player of points){
      const pins=placePins(points,player,w,h)
      assert.equal(pins.length,places.length,JSON.stringify({w,h,player:player.i,pins}))
      for(const p of pins){
        assert.equal(p.x,points[p.i].a);assert.equal(p.y,points[p.i].b)
        assert.ok(Math.hypot(p.a-player.a,p.b-player.b)>=33)
        for(const q of pins)if(q!==p)assert.ok(Math.hypot(p.a-q.a,p.b-q.b)>=32)
      }
    }
  }
})

test('only deliberate greetings select an NPC, with sight line ahead of proximity',()=>{
  const {p}=fixture()
  const clerk=citizen(2,.06,-3.56,12,random(71),'점원')
  const other=citizen(4,.58,-.74,5,random(17))
  const behind=citizen(5,0,.67,7,random(9))
  let met,notice
  const c=Object.assign(Object.create(Interaction.prototype),{ph:{},player:p,life:{active:[other,behind,clerk]},
    choices:{talk(a){met=a}},toast(s){notice=s}})
  assert.equal(c.greet(),true);assert.equal(met,clerk)
  met=null;c.life.active=[behind];assert.equal(c.greet(),false)
  assert.equal(met,null);assert.match(notice,/바라보세요/)
  c.life.active=[clerk]
  p.barriers.polygon([[-1,-1],[1,-1],[1,-1.2],[-1,-1.2]],2)
  assert.equal(c.greet(),false);assert.equal(met,null)
})

test('one shopkeeper works behind glass, no dialogue starts, visitors stay identifiable inside',()=>{
  const {world,p}=fixture()
  const wall=new MeshData(),glass=new MeshData()
  const loc=new Frame()
  const d={id:'d0_0',name:'소담화원',building:0,shop:4,kind:'flower',angle:0,x:entrance(7,4),z:1.45,side:1.45}
  recess(wall,glass,loc,7,4,[[-4,0],[4,0],[4,-7],[-4,-7]],false,false)
  assert.ok(wall.indices.length>500&&glass.indices.length>8)
  const life=new Society({...empty,walks:[]},p.barriers,()=>[d],grid())
  life.rng=random(933)
  const guest=citizen(99,d.x,d.z,7,random(454))
  guest.target=d;guest.enterAt=.2;guest.returnAt=34;guest.decide=35
  guest.mode='browse'
  life.residents=[guest]
  const animate=slidingDoors(world,[d])
  p.go(d.x,3.1,0)
  const frame=t=>{
    const figures=[],local=life.update(p,.08,t,0)
    const crossing=animate(p,.08,local,life,figures)
    return {figures,crossing}
  }
  const first=frame(.34)
  assert.equal(first.figures.length,2)
  assert.equal(first.crossing,undefined)
  assert.equal(guest.cellar,1)
  assert.equal(guest.said,'')
  assert.ok(first.figures[0].z<0)
  const service=life.workers.get(d.id)
  assert.equal(service.k,12)
  assert.ok(!life.active.includes(service))
  for(let i=0;i<30;i++)frame(.4+i*.08)
  p.go(d.x,.37,0);p.vz=-1.8
  assert.equal(frame(3.2).crossing,d)
  const scene=room(world,d)
  p.barriers=scene.collision;p.go(0,2.9,0)
  life.enter(scene)
  assert.equal(life.active[0],service)
  const inner=life.active.find(q=>q.id===guest.id)
  assert.equal(inner.name,guest.name)
  assert.equal(inner.cellar,0)
  assert.match(conversation(service,life),/프리지어/)
  const worked=new Set()
  for(let i=0;i<230;i++){
    life.update(p,.06,4+i*.06,0)
    worked.add(service.x.toFixed(1))
    assert.equal(service.said,'')
    assert.equal(service.lookAt!==p,true)
    assert.equal(scene.collision.check(service.x,service.z,.19),false)
  }
  assert.ok(worked.size>1)
  inner.gift='프리지어';inner.visits=1
  life.leave()
  assert.equal(guest.gift,'프리지어')
  assert.equal(guest.visits,1)
  assert.equal(guest.x,d.x)
  assert.equal(guest.z,d.z)
  scene.dispose()
})

test('all interior occupants start out of furniture, including the florist and bakery',()=>{
  const {world}=fixture()
  for(const kind of [...types,'arena','center','school','apt','house','public','mart']){
    const d=doors.find(d=>d.kind===kind)
    const model=room(world,d)
    for(const [x,z,k,role] of model.staff){
      assert.equal(model.collision.check(x,z,.24),false,kind+' '+role)
      assert.ok(k>=1&&k<=15)
    }
    model.dispose()
  }
})
test('a café customer takes a free chair, keeps it on re-entry and vacates it without prompting the player',()=>{
  const {world,p}=fixture()
  const model=room(world,doors.find(d=>d.kind==='cafe'))
  p.barriers=model.collision;p.go(...model.spawn,0)
  const l=new Society({...empty,walks:[]},p.barriers,()=>[],grid());l.rng=random(420)
  l.enter(model)
  const customer=l.active.find(a=>a.sitting)
  assert.ok(customer);assert.equal(customer.pose,2)
  const seat=customer.sitting
  const c=Object.assign(Object.create(Interaction.prototype),{player:p,ph:{loose:[]},room:model,life:l})
  p.go(seat.x+.92,seat.z,0)
  assert.equal(c.pick().some(o=>o.id===seat.id),false)
  l.leave();l.enter(model)
  assert.equal(customer.sitting,seat)
  l.seat=model.actions.find(o=>o.task==='sit'&&o.x>0)
  p.go(0,6.91,0)
  const seen=new Set()
  for(let i=1;i<1080;i++){
    l.update(p,.08,i*.08,0)
    for(const a of l.active){
      assert.equal(a.said,'')
      assert.notEqual(a.sitting,l.seat)
      if(a.role==='손님'&&!a.sitting)assert.equal(model.collision.check(a.x,a.z,.18),false)
    }
    const occupants=l.active.filter(a=>a.sitting).map(a=>a.sitting.id)
    assert.equal(new Set(occupants).size,occupants.length)
    seen.add(customer.pose)
  }
  assert.ok(seen.has(2)&&seen.has(0))
  l.leave();model.dispose()
})

test('each type of indoor scene has a safe floor, staff, interactions and an exit',()=>{
  const {world}=fixture()
  for(const kind of [...types,'arena','center','school','apt','house','public','mart']){
    const d=doors.find(d=>d.kind===kind)
    assert.ok(d,kind)
    const r=room(world,d)
    assert.equal(r.collision.check(...r.spawn),false,kind)
    assert.ok(r.staff.length>0,kind)
    assert.ok(r.actions.some(a=>a.task==='exit'))
    assert.ok(r.actions.some(a=>!['exit','sit'].includes(a.task)))
    if(goods[kind])assert.ok(r.actions.some(a=>a.task==='order'))
    for(const o of world.inside.children)assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
    r.dispose()
    assert.equal(world.inside.children.length,0)
  }
})
test('player walks, slides against walls, reacts to camera direction and uses first person',()=>{
  const {p}=fixture()
  p.barriers.polygon([[-1,-2],[1,-2],[1,-3],[-1,-3]])
  for(let i=0;i<120;i++)p.stepInput(.016,0,1,0,true)
  assert.ok(p.z>-1.67&&p.z<-1.5)
  p.stepInput(.05,1,0,0,false)
  assert.ok(p.x>.01)
  p.look(Math.PI/2,0);p.toggle()
  const camera=new T.PerspectiveCamera()
  assert.ok(p.camera(camera,.016))
  assert.ok(Math.abs(camera.position.y-1.7)<.05)
  for(let i=0;i<60;i++)p.stepInput(.016,0,1,0,false)
  assert.ok(p.x>2)
  p.toggle();p.go(0,0,180);p.camera(camera,0)
  assert.ok(p.camDist<2)
})
test('pathfinding goes around a blocked wall and cannot cut a sealed corner',()=>{
  const n=grid(32,32)
  for(let z=-4;z<5;z++)n.grid[n.index(0,z)]=0
  const path=n.route(-5,0,5,0)
  assert.ok(path.some(([x,z])=>Math.abs(z)>=5))
  assert.deepEqual(path.at(-1),[5,0])
  n.grid.fill(0);n.grid[n.index(0,0)]=n.grid[n.index(1,1)]=8
  assert.deepEqual(n.route(0,0,1,1),[])
})
test('autonomous residents choose a range of goals and keep their identity across shops',()=>{
  const {world,p}=fixture()
  const l=new Society({...empty,walks:[]},p.barriers,()=>[ {x:3,z:0,task:'enter',name:'가게',shop:1,angle:0}, {x:6,z:3,task:'sit',angle:0},{x:8,z:0,task:'bus',angle:0}],grid())
  l.rng=random(85);l.residents=[]
  for(let i=1;i<=14;i++)l.residents.push(citizen(i,i%5*1.4,Math.floor(i/5)*1.5,2,l.rng))
  const modes=new Set()
  for(let i=0;i<420;i++){
    for(const a of l.update(p,.08,i*.08,i>200?3:0))modes.add(a.mode)
  }
  assert.ok(modes.size>=5,[...modes].join(','))
  const friend=l.residents[0],{x,z,name}=friend
  friend.visits=2;friend.gift='소금빵'
  assert.match(conversation(friend,l),/소금빵/)
  l.follow(friend)
  const r=room(world,doors[0])
  l.enter(r)
  assert.ok(l.active.includes(friend))
  l.leave();assert.equal(friend.name,name)
  assert.equal(friend.x,x);assert.equal(friend.z,z)
  l.enter(r);l.follow(null);l.leave()
  assert.equal(friend.name,name);assert.equal(friend.x,x)
  r.dispose()
})
test('a quiet passerby does not address the player until physical contact',()=>{
  const {p}=fixture()
  const l=new Society({...empty,walks:[]},p.barriers,()=>[],grid())
  const a=citizen(11,0,-2.1,4,random(36))
  l.residents=[a];a.decide=300;a.mode='browse'
  for(let i=0;i<460;i++)l.update(p,.07,i*.07,0)
  assert.equal(a.said,'')
  assert.notEqual(a.lookAt,p)
  p.vz=-1.6;p.z=-1.78
  l.update(p,.035,33,0)
  assert.ok(a.said);assert.ok(a.speakUntil>33)
  assert.ok(Math.hypot(p.x-a.x,p.z-a.z)>.53)
  const until=a.speakUntil
  p.z=a.z+.4;l.update(p,.04,33.04,0)
  assert.equal(a.speakUntil,until)
})
test('wallet, hats and conversations survive a fresh session, with no overdraft',()=>{
  let saved=''
  const storage={getItem(){return saved},setItem(k,v){saved=v}}
  const b=new Notebook(storage),a=citizen(12,0,0,2)
  assert.equal(b.buy('프리지어'),'')
  assert.equal(b.cash,27900)
  assert.ok(b.take('프리지어'));assert.ok(!b.take('프리지어'))
  b.buy('남색 모자');b.hat=1
  a.visits=3;a.gift='프리지어';b.remember(a)
  const next=new Notebook(storage),fresh=citizen(12,0,0,2)
  next.recall(fresh)
  assert.equal(next.hat,1);assert.equal(fresh.gift,a.gift)
  assert.equal(fresh.visits,3)
  next.cash=0
  assert.ok(next.buy('아메리카노'))
  assert.equal(next.cash,0)
  assert.ok(next.stamp(3,1500));assert.ok(!next.stamp(3,1500))
  assert.equal(next.cash,1500)
})
test('a dropped parcel settles, basketball bounces, nearby people deflect a ball',()=>{
  const {p,ph}=fixture(),q=ph.spawn('box',2,0,1.6)
  for(let i=0;i<120;i++)ph.update(1/60,[])
  assert.ok(Math.abs(q.b.position.y-.323)<.025)
  ph.ball();ph.release(1)
  const ball=ph.loose.find(a=>a.kind==='ball')
  let rebound=false
  for(let i=0;i<90;i++){
    ph.update(1/60,[])
    if(i>34&&ball.b.velocity.y>1)rebound=true
  }
  assert.ok(rebound)
  ball.b.position.set(0,1,-1.8);ball.b.velocity.set(0,0,-4)
  const person={x:0,z:-2.1,move:0}
  ph.update(1/60,[],[person])
  assert.ok(person.touched);assert.ok(ball.b.velocity.z>0)
  ph.reset()
  assert.equal(ph.loose.length,0);assert.equal(p.pose,0)
})
test('basketball scores only when the ball passes down through the hoop',()=>{
  const {ph,p,world,notices}=fixture()
  const r=room(world,doors.find(d=>d.kind==='arena'))
  p.barriers=r.collision;ph.reset(r)
  p.go(0,-7.2,0);ph.ball();ph.release()
  for(let i=0;i<210;i++)ph.update(1/60,[])
  assert.equal(ph.score,1);assert.match(notices[0],/골인/)
  ph.reset();r.dispose()
})
test('moving impact launches a 10-body ragdoll, then releases all constraints and restores control',()=>{
  const {ph,p,notices}=fixture()
  const car={x:0,z:2.38,dx:0,dz:-1,speed:10,width:1,half:2.26,car:{speed:10}}
  assert.ok(vehicleHit(car,0,0).front)
  assert.equal(vehicleHit(car,2,0),undefined)
  assert.ok(kickOff(9,.5).forward>kickOff(5,.5).forward)
  ph.update(1/60,[car])
  assert.equal(ph.parts.length,10);assert.equal(ph.links.length,9)
  assert.equal(car.car.speed,0);assert.equal(notices[0],'impact')
  let apex=0
  for(let i=0;i<184;i++){
    ph.update(1/60,[{...car,speed:0}])
    if(ph.ragdoll)apex=Math.max(apex,ph.ragdoll.y)
  }
  assert.ok(apex>1.7&&apex<4,'impact apex '+apex+' end '+p.x+','+p.z)
  assert.ok(p.z<-3)
  assert.equal(ph.ragdoll,null);assert.equal(ph.sim.constraints.length,0)
  assert.ok(p.stepInput(.1,1,0,0,false)>0)
  ph.reset()
  assert.equal(ph.sim.bodies.length,1)
})
test('traffic moves, slows down for people, and supports vehicle shapes without exceeding draw limits',()=>{
  const {world,p}=fixture()
  const cars=traffic(world,{roads:[['금곡로',20,4,[[-96,0],[96,0]]]],cross:[]})
  const first=cars(p,.03,0)
  assert.ok(first.length>=4)
  const chosen=first.find(v=>v.dx>0&&v.x<-6)
  p.go(chosen.x+14,chosen.z,0)
  for(let i=0;i<105;i++)cars(p,.03,i*.03)
  assert.ok(chosen.car.speed<1)
})
test('separate shadow and camera passes cull instances without losing animation data',()=>{
  const {world}=fixture()
  world.queues=[]
  const pool=new Instances(world,m=>m.oval({point:(x,y,z)=>[x,y,z],normal:(x,y,z)=>[x,y,z]},0,0,0,1,1,1,0xffffff),4,world.materials.person,true,true)
  pool.reset();pool.place(0,8,0,1,0,1,1,[0,0,0,0]);pool.place(0,-8,0,1,0,1,1,[2,0,0,0])
  const camera=new T.PerspectiveCamera(60,1,.1,100)
  pool.submit(new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix))
  assert.equal(pool.mesh.count,1);assert.equal(pool.anim.getX(0),2)
  pool.submit();assert.equal(pool.mesh.count,2)
})

test('a walking cat turns, pauses and blinks without moving the player or taking a companion',()=>{
  const {world}=fixture()
  world.outside=new T.Group();world.uniforms={}
  const cat=new CatWalk(world),p=new Walker(barriers),initial=[p.x,p.z,p.yaw]
  const camera=new T.PerspectiveCamera(56,1.55,.1,880)
  const life=new Society({...map,walks:[]},barriers,near,grid())
  const pal=life.residents[0]
  life.residents=[pal]
  life.follow(pal);life.rng=random(6)
  const origin=[pal.x,pal.z]
  for(const mesh of [cat.rig.base,cat.rig.coat]){
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
    const rig=mesh.geometry.attributes.rig
    for(let i=0;i<rig.count;i++){
      if(rig.getX(i)<0||rig.getY(i)>23||rig.getZ(i)<0||rig.getZ(i)>1)assert.fail('invalid bone weights')
    }
  }
  let stopped=false,turned=false,blinked=false,lifted=false
  cat.set(true)
  for(let step=0;step<60*115;step++){
    const prev=cat.group.position.clone()
    const q=cat.step(1/60,p)
    if(step<240)life.update(q,1/60,step/60,4,[])
    assert.ok(cat.group.position.distanceTo(prev)<.013)
    if(step%12===0){
      assert.ok(!barriers.check(q.x,q.z,.118))
      cat.camera(camera)
      assert.ok(camera.position.y>.13&&camera.position.y<.41)
      for(const m of cat.rig.bones)assert.ok(m.elements.every(Number.isFinite))
      assert.ok([4,7,10,13].some(i=>cat.rig.bones[i].elements[13]<.004))
    }
    turned||=cat.sign>0
    stopped||=cat.speed<.01
    blinked||=cat.rig.uniforms.blink.value<.13
    lifted||=cat.rig.bones[4].elements[13]>.048
  }
  assert.ok(stopped&&turned&&blinked&&lifted)
  cat.set(false)
  assert.deepEqual(initial,[p.x,p.z,p.yaw])
  assert.deepEqual(origin,[pal.x,pal.z])
})

test('the cat answers an intentional tap or a nearby call and makes room for a runner',()=>{
  const {world,p}=fixture()
  world.outside=new T.Group();world.uniforms={}
  const cat=new CatWalk(world),camera=new T.PerspectiveCamera(52,1.6,.1,880)
  assert.equal(cat.signal(p),false)
  cat.set(true);cat.camera(camera,barriers);camera.updateMatrixWorld()
  const cheek=new T.Vector3(0,.343,.264).applyMatrix4(cat.rig.bones[1])
  cat.group.updateMatrixWorld()
  cheek.applyMatrix4(cat.group.matrixWorld).project(camera)
  assert.ok(cat.tapped(camera,cheek.x,cheek.y))
  assert.ok(!cat.tapped(camera,-.97,.95))
  assert.ok(cat.signal(p));assert.ok(!cat.signal(p))
  for(let i=0;i<92;i++)cat.step(1/60,p)
  assert.ok(cat.engaged>.98&&cat.speed<.01&&cat.rig.uniforms.blink.value<.12)
  cat.set(false)
  for(let i=0;i<226;i++)cat.step(1/60,p)
  const spot=cat.meeting(barriers)
  assert.ok(spot&&!barriers.check(spot[1],spot[2],.55))
  p.barriers=barriers
  assert.ok(p.go(...spot.slice(1)))
  assert.ok(cat.signal(p))
  for(let i=0;i<50;i++)cat.step(1/60,p)
  assert.ok(cat.attention<-.38)
  p.vx=6*Math.sin(p.yaw);p.vz=-6*Math.cos(p.yaw)
  p.x+=p.vx*.161;p.z+=p.vz*.161
  for(let i=0;i<38;i++)cat.step(1/60,p)
  assert.ok(cat.dashUntil>cat.t&&Math.abs(cat.avoid)>.49)
  assert.ok(!barriers.check(cat.center.x,cat.center.z,.14))
  assert.equal(cat.signal(p),false)
})

test('the cat stays beside the third-person avatar at each meeting point',()=>{
  const {world}=fixture()
  world.outside=new T.Group();world.uniforms={}
  const cat=new CatWalk(world),player=new Walker(barriers),camera=new T.PerspectiveCamera(55,1.55,.14,880)
  for(const sign of [-1,1])for(let d=7.8;d<46;d+=1.41){
    cat.d=d;cat.sign=sign;cat.step(0,player)
    const spot=cat.meeting(barriers)
    assert.ok(spot&&player.go(...spot.slice(1)))
    cat.frameMeeting(player)
    for(const aspect of [.426,1,1.5,1.81]){
      camera.aspect=aspect
      player.camera(camera,0,true);camera.updateMatrixWorld()
      const middle=new T.Vector3(cat.center.x,.32,cat.center.z).project(camera)
      const shoulder=new T.Vector3(player.x+.314*Math.cos(player.yaw),1.32,player.z+.314*Math.sin(player.yaw)).project(camera)
      assert.ok(Math.abs(middle.x)>Math.abs(shoulder.x)+.03&&Math.abs(middle.x)<.96&&Math.abs(middle.y)<.79,
        JSON.stringify({d,aspect,sign,middle,shoulder}))
    }
  }
})

test('orbit framing keeps the walking cat in frame in portrait, square and landscape views',()=>{
  const {world,p}=fixture()
  world.outside=new T.Group();world.uniforms={}
  const cat=new CatWalk(world),camera=new T.PerspectiveCamera(56,1.55,.1,880)
  const q=new T.Vector3(),alt=new T.Vector3(),clip=new T.Vector3()
  const {position,rig}=cat.rig.base.geometry.attributes,bones=cat.rig.bones
  cat.set(true)
  const danger=[]
  for(const d of [7.9,11.6,18.4,25.25,31.85,39.1,41.6,44.7]){
    cat.d=d
    for(let i=0;i<34;i++)cat.step(1/60,p)
    assert.ok(!barriers.check(cat.center.x,cat.center.z,.25))
    cat.group.updateMatrixWorld()
    // Apply the two bone weights exactly as the coat shader does, and
    // sample the animated surface rather than the bind-pose bounding box.
    const samples=[]
    for(let j=0;j<position.count;j+=17){
      q.fromBufferAttribute(position,j)
      alt.copy(q).applyMatrix4(bones[rig.getY(j)])
      q.applyMatrix4(bones[rig.getX(j)]).lerp(alt,rig.getZ(j)).applyMatrix4(cat.group.matrixWorld)
      samples.push(q.clone())
    }
    for(const aspect of [360/844,390/844,1,16/9]){
      camera.aspect=aspect
      for(const elevation of [0,.78])for(let orbit=0;orbit<16;orbit++){
        cat.orbit=orbit*Math.PI/8;cat.elevation=elevation
        cat.camera(camera,barriers);camera.updateMatrixWorld()
        let x=0,y=0
        for(const sample of samples){
          clip.copy(sample).project(camera)
          x=Math.max(x,Math.abs(clip.x));y=Math.max(y,Math.abs(clip.y))
        }
        if(x>=1||y>=1)danger.push({d,aspect,elevation,orbit,x,y})
      }
    }
  }
  assert.equal(danger.length,0,JSON.stringify(danger.sort((a,b)=>Math.max(b.x,b.y)-Math.max(a.x,a.y)).slice(0,3)))
})

test('shore rocks and reeds keep a clear space around footbridges and disappear far inland',()=>{
  const {world}=fixture()
  const sites=shoreline(map)
  assert.ok(sites.some(p=>p.vegetation===2))
  const distance=(a,b,p)=>{
    const x=b[0]-a[0],z=b[1]-a[1],dx=p.x-a[0],dz=p.z-a[1]
    const k=Math.min(1,Math.max(0,(dx*x+dz*z)/(x*x+z*z||1)))
    return Math.hypot(dx-k*x,dz-k*z)
  }
  for(const p of sites)for(const q of map.bridges){
    for(let i=1;i<q.length;i++)assert.ok(distance(q[i-1],q[i],p)>=3.05-1e-7)
  }
  const stream=makeShore(world,map)
  stream(237,176,false)
  const batches=world.scene.children.filter(o=>o.isInstancedMesh)
  assert.ok(batches.some(o=>o.count>0))
  for(const b of batches){
    assert.ok(b.count<=b.instanceMatrix.count)
    assert.ok(b.geometry.attributes.position.array.every(Number.isFinite))
  }
  stream(212,6,false)
  assert.ok(batches.every(o=>o.count===0))
})

test('water reflections line up with the bank, omit the water plane and rest away from the shore',()=>{
  const view=new T.PerspectiveCamera(55,1.6,.14,880),mirror=new T.PerspectiveCamera()
  view.position.set(240,1.63,176)
  view.lookAt(263,.45,186)
  view.updateMatrixWorld()
  alignMirror(view,mirror)
  const p=new T.Vector3(263,4,186)
  const a=p.clone().project(mirror),b=p.clone().setY(2*waterLevel-p.y).project(view)
  const ratio=Math.tan(view.fov*Math.PI/360)/Math.tan(mirror.fov*Math.PI/360)
  assert.ok(Math.abs(a.x-b.x*ratio)<.00001&&Math.abs(a.y+b.y*ratio)<.00001)
  const cells=shoreCells(map.water)
  assert.ok(cells.some(q=>q.containsPoint(view.position)))
  const uniforms={},update=waterView(map.water,uniforms,false)
  let passes=0
  const renderer={setRenderTarget(){},render(_,camera){
    assert.equal(uniforms.waterImage.value,null)
    assert.ok(!camera.layers.isEnabled(0)&&camera.layers.isEnabled(1))
    passes++
  }}
  const render=(quality=1,dt=.04)=>update(view,renderer,null,()=>{},quality,dt)
  render();render()
  assert.equal(passes,1);assert.equal(uniforms.waterAmount.value,1)
  render(2,.3)
  assert.equal(passes,2)
  render(0)
  assert.equal(uniforms.waterAmount.value,0)
  view.position.set(212,1.63,6)
  render(2,1.1)
  assert.equal(passes,2)
  assert.equal(uniforms.waterAmount.value,0)
})

test('street lights, occlusion and the curbside bicycle footprints are spatially aligned',()=>{
  const field=lightField(map),{data,width,height}=field.tex.image
  const [l,t,r,b]=map.extent
  const sample=(x,z,ch)=>data[4*(Math.floor((z-t)/(b-t)*height)*width+Math.floor((x-l)/(r-l)*width))+ch]
  assert.ok(sample(209.3,16.43,0)>108)
  assert.ok(sample(213.12,16.13,2)>129)
  const scene=new Barriers(map)
  bikeObstacles(scene)
  for(const [x,z] of parked)assert.ok(scene.check(x,z,.2))
  assert.ok(!scene.check(208.95,16.7,.224))
})

test('display scheduling is single-stepped, recovers after a stall and stops when paused',()=>{
  const clock=new Cadence()
  assert.ok(clock.accept(0,true,true))
  assert.ok(!clock.accept(12,false,true))
  for(let t=16;t<1500;t+=16){
    assert.ok(clock.accept(t,true,true))
    assert.ok(!clock.accept(t+1,false,true))
  }
  assert.ok(!clock.fallback)
  assert.ok(clock.accept(1900,false,true))
  assert.ok(clock.fallback)
  assert.ok(!clock.accept(1910,true,true))
  assert.ok(clock.accept(1926,true,true))
  assert.ok(!clock.fallback)
  assert.ok(!clock.accept(3500,false,false))
  assert.ok(!clock.accept(6000,true,false))
  assert.ok(clock.accept(6010,true,true))
})

test('street and shop texture rectangles stay inside their atlases and never overlap',async()=>{
  const {atlas}=await import('../src/mesh.js')
  const {makeAtlas}=await import('../src/art.js')
  const {makeRetailAtlas}=await import('../src/retailArt.js')
  const {makeDirectoryAtlas}=await import('../src/localArt.js')
  const ctx=new Proxy({getImageData:()=>({data:new Uint8Array(4)})},{get:(t,k)=>k in t?t[k]:()=>ctx})
  const initial={...atlas},globals={document:globalThis.document,Image:globalThis.Image,Path2D:globalThis.Path2D}
  try{
    globalThis.document={createElement:()=>({getContext:()=>ctx})}
    globalThis.Image=class{width=1024;height=1024;async decode(){}}
    globalThis.Path2D=class{}
    for(const [fn,count] of [[()=>makeAtlas(map),120],[makeRetailAtlas,80],[()=>makeDirectoryAtlas(map),690]]){
      const prior=new Set(Object.keys(atlas))
      const bitmap=await fn()
      const rects=Object.entries(atlas).filter(([k])=>!prior.has(k))
      assert.ok(rects.length>count)
      const occupied=[]
      for(const [name,[x,y,w,h]] of rects){
        assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=65535&&y+h<=65535,name)
        for(const [k,a,b,u,v] of occupied){
          assert.ok(a>=x+w||b>=y+h||a+u<=x||b+v<=y,name+' crosses '+k)
        }
        occupied.push([name,x,y,w,h])
      }
      bitmap.dispose()
    }
  }finally{
    for(const [k,v] of Object.entries(globals))if(v===undefined)delete globalThis[k];else globalThis[k]=v
    for(const key of Object.keys(atlas))delete atlas[key]
    Object.assign(atlas,initial)
  }
})

test('the guard rail blocks a walker and low throws at its actual height',()=>{
  const rail=map.objects.map((item,i)=>railing(...item,i)).find(q=>q&&q[0]>216&&q[0]<223&&q[1]<16)
  assert.ok(rail)
  const [x,z,u,v]=rail
  assert.ok(barriers.check(x,z,.17,.5))
  assert.ok(!barriers.check(x,z,.17,1.32))
  const [xx,zz]=barriers.slide(x-v*.934,z+u*.934,v*2,-u*2,.31)
  assert.ok((xx-x)*-v+(zz-z)*u>.306)
})

test('residents lower a phone before waving, without changing their social intent',()=>{
  const a=citizen(72,0,0,3,random(638))
  assert.equal(gesture(a,.08),0)
  a.pose=3
  const start=gesture(a,.04)
  assert.ok(start>3&&start<3.5)
  for(let i=0;i<15;i++)gesture(a,.04)
  assert.equal(gesture(a,.04),3)
  a.pose=1
  assert.ok(gesture(a,.04)>3)
  for(let i=0;i<20;i++)gesture(a,.04)
  assert.equal(gesture(a,.04),1)
  a.pose=2
  assert.equal(gesture(a,.03),2)
  assert.equal(a.said,'')
  assert.equal(a.mode,'walk')
})

test('all coats, hair, faces and wheel assemblies have finite, closed index ranges',async()=>{
  const {person}=await import('../src/people.js')
  const {carDetails}=await import('../src/carArt.js')
  const check=m=>{
    const n=m.p.length/3
    assert.ok(n>100)
    assert.equal(m.parts.length,n)
    assert.ok(m.indices.every(i=>i>=0&&i<n))
    for(const a of [m.p,m.n,m.c,m.uv])assert.ok(a.every(Number.isFinite))
  }
  for(let id=0;id<16;id++)for(let near of [true,false]){
    const m=new MeshData(true)
    person(m,id,0,near);check(m)
    assert.ok(m.c.some((v,i)=>i%4===3&&v===30))
    assert.equal(m.parts.includes(11),Boolean(id&&near))
  }
  for(let id=0;id<8;id++){
    const m=new MeshData(true)
    carDetails(m,id,0xe9e9ee,id===7);check(m)
    assert.ok(m.parts.includes(1)&&m.parts.includes(2))
  }
})

test('camera culling drops hidden shop bays, restores light-facing surfaces and releases resources',async()=>{
  const {beginBay,cullBays}=await import('../src/facadeVisibility.js')
  const m=new MeshData(),q=[]
  const front=new Frame(0,-4),back=new Frame(0,-7,-1,0),side=new Frame(21,-1)
  const inactive=()=>m.floor(front,0,.1,0,1,1,0xababab)
  inactive()
  for(const face of [back,front,side]){
    const end=beginBay(m,face,2,0,4,.2)
    m.wall(face,0,0,0,2,3,0xededed)
    end()
    inactive()
  }
  const mesh=new T.Mesh(m.geometry(),new T.MeshBasicMaterial())
  const control=cullBays(mesh,m.segments,q)
  const view=new T.PerspectiveCamera(57,1,.1,60)
  const fr=new T.Frustum().setFromProjectionMatrix(view.projectionMatrix)
  control.submit(fr,view,0)
  assert.equal(mesh.geometry.drawRange.count,5*6)
  const master=m.indices
  assert.deepEqual(Array.from(mesh.geometry.index.array.slice(0,30)),
    [...master.slice(0,6),...master.slice(12,30),...master.slice(36)])
  const stable=mesh.geometry.index.version
  control.submit(fr,view,0)
  assert.equal(mesh.geometry.index.version,stable)
  control.submit(new T.Frustum(),view,1)
  assert.equal(mesh.geometry.drawRange.count,7*6)
  assert.deepEqual(Array.from(mesh.geometry.index.array),master)
  mesh.geometry.dispose()
  assert.equal(q.length,0)
})

test('the source flags, registry heights, eastbound stops and estate names survive the bake',async()=>{
  const {heightOf}=await import('../src/directory.js')
  assert.ok(map.buildings.length>=650)
  assert.ok(map.buildings.filter(b=>b[7].endsWith('R')).length>=290)
  assert.ok(map.buildings.filter(b=>b[6]&&b[1]==='apt').length>=210)
  assert.ok(new Set(map.buildings.filter(b=>b[1]==='apt'&&b[6]).map(b=>b[6])).size>=25)
  assert.ok(map.buildings.every(b=>Number.isFinite(heightOf(b))&&heightOf(b)>3&&b[2]>0))
  assert.ok(map.buildings.every(b=>b[1]!=='house'||!b[3]&&!b[5]))
  for(const [no,l,h] of [[201,10,51.125],[236,6,35.12],['196번길 20',4,19.3]]){
    const b=map.buildings.find(row=>row[5]==='금곡로 '+no||row[5]==='금곡로'+no)
    assert.equal(heightOf(b),h)
    assert.equal(b[2],l)
  }
  assert.ok(map.bus.length>=26)
  const stop=map.bus.filter(b=>b[4].startsWith('금곡동행정'))
  assert.equal(stop.length,2)
  assert.ok(stop[0][2]*stop[1][2]<0)
})

test('every named ground-floor sign has its own unobstructed entrance on the same wall',async()=>{
  const {directory}=await import('../src/directory.js')
  let entries=0,addresses=0
  for(const [i,plan] of directory(map).buildings.entries()){
    if(!plan.info)continue
    addresses++
    for(const face of plan.faces){
      for(const bay of face.bays){
        const d=doors.find(d=>d.building===i&&d.face===face.k&&d.sign===bay.sign)
        assert.ok(d,map.buildings[i][5]+' '+bay.sign.name)
        const [x,,z]=face.f.point(bay.x+entrance(bay.w,bay.id),0,d.side)
        assert.ok(Math.hypot(d.x-x,d.z-z)<.001)
        assert.ok(!barriers.check(x,z,.42))
        entries++
      }
    }
  }
  assert.ok(addresses>=65)
  assert.ok(entries>=370)
})

test('street views, address priority, store search and destination heading',async()=>{
  const {directory}=await import('../src/directory.js')
  const {createIndex,viewpoints,facadePosition,roadview}=await import('../src/finder.js')
  const search=createIndex(map,doors,directory(map))
  const p={x:212,z:6.7}
  for(const [s,name] of [['경기도 수원시 권선구 금곡동 금곡로 205','해피라움'],['소방서','호매실119안전센터'],
    ['주민센터','금곡동 행정복지센터'],['금곡로204','세종타운721'],['다비치','다비치안경'],['이디야','이디야커피']]){
    const list=search(s,p)
    assert.equal(list[0].title,name)
    const d=list[0].d
    const [,x,z,angle]=facadePosition(d,barriers)
    assert.ok(!barriers.check(x,z,.401))
    assert.ok(Math.cos(angle*Math.PI/180+d.angle)>.999)
  }
  assert.equal(search('없는가게임을확인합니다',p).length,0)
  assert.ok(search('서희스타힐스',p).length>=5)
  assert.ok(search('02913',p).some(a=>a.d.task==='bus'&&a.sub.includes('02913')))
  for(const [id,way] of [['02836','삼익3차아파트'],['02377','종점'],['02036','홈플러스서수원점'],['02376','금곡동강남아파트']]){
    const r=search(id,p).find(v=>v.d.task==='bus')
    assert.ok(r&&r.sub.includes(way+' 방면'),id)
  }
  assert.equal(roadview({x:0,z:0}),'https://map.kakao.com/link/roadview/37.274000,126.950000')
  for(const [key,[name,x,z,yaw,pitch]] of Object.entries(viewpoints)){
    assert.ok(!barriers.check(x,z,.521),key)
    assert.ok(Number.isFinite(yaw)&&Number.isFinite(pitch))
    assert.ok(pitch<(key==='outlook'?.27:0)&&pitch>-.88)
    assert.ok(name.length>1)
  }
})

test('two simulated bus liveries approach the municipal stop on the proper side, dwell, then leave',()=>{
  const [road]=map.roads.filter(([n,w,s,p])=>n==='금곡로'&&w>18&&p.at(-1)[0]>1000)
  const {world}=fixture()
  const advance=traffic(world,{buildings:[],roads:[road],cross:map.cross,bus:map.bus})
  const sides=new Set(),seen=new Set(),waiting=new Set(),left=new Set()
  // Watch from the westbound shelter. The old observer at (254,0)
  // was standing in the curb lane, causing the driver to wait for them.
  const stop=map.bus.find(([x,z,u,v,n])=>u<0&&n.startsWith('금곡동행정'))
  const p={x:stop[0],z:stop[1],vulnerable:false}
  for(let tick=0;tick<2460;tick++){
    const t=tick*.1
    for(const q of advance(p,.1,t)){
      const car=q.car
      if(car.id<7)continue
      seen.add(car.id)
      assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.speed))
      if(waiting.has(car)&&q.speed>1.4)left.add(car)
      if(car.departAt>t&&q.speed<.03){
        const nearest=map.bus.some(([x,z,u,v,n])=>n.startsWith('금곡동행정')&&Math.hypot(x-q.x,z-q.z)<10&&u*q.dx+v*q.dz>.91)
        assert.ok(nearest)
        waiting.add(car);sides.add(Math.sign(q.dx))
      }
    }
  }
  assert.equal(sides.size,2)
  assert.deepEqual([...seen].sort((a,b)=>a-b),[7,8,9,10])
  assert.ok(left.size>=2)
})

test('adaptive detail ignores pauses and improves stationary clarity without dropping close interaction',async()=>{
  const {AutoDetail}=await import('../src/performance.js')
  const auto=new AutoDetail()
  for(let k=0;k<30;k++)auto.observe(1.1,true)
  assert.equal(auto.level,1)
  for(let k=0;k<40;k++)auto.observe(.118,true)
  assert.ok(auto.lite)
  const busy=auto.scale
  for(let k=0;k<12;k++)auto.observe(.13,false)
  assert.ok(auto.scale>busy)
  assert.ok(auto.shadows>0)
  for(let k=0;k<980;k++)auto.observe(.015,false)
  assert.ok(!auto.lite)
  assert.equal(auto.scale,1)
})

test('vehicles follow continuous lane paths and opposing signals include clearance time',async()=>{
  const {lanePath}=await import('../src/lanePath.js')
  const {Track}=await import('../src/space.js')
  const {period,redAt,offset,stopForLight}=await import('../src/signals.js')
  let clear=0
  for(let t=0;t<period;t+=.1){
    const a=stopForLight(t,0,25,5),b=stopForLight(t,1,25,5)
    assert.ok(a||b)
    if(a&&b)clear++
  }
  assert.ok(clear>30)
  for(let s=0;s<2;s++){
    const amber=offset[s]+redAt[s]-1
    assert.ok(!stopForLight(amber,s,2,9))
    assert.ok(stopForLight(amber,s,18,9))
    assert.ok(stopForLight(amber+1.3,s,.2,9))
  }
  const path=new Track(map.roads.find(([n,,,p])=>n==='금곡로'&&p.at(-1)[0]>1000)[3])
  for(const d of [-8.5,8.5]){
    const lane=lanePath(path,d)
    for(let t=.1;t<lane.length;t+=.1){
      const [x,z,u,v]=lane.at(t),[a,b]=lane.at(t-.1)
      assert.ok(Math.hypot(x-a,z-b)<.10001)
      assert.ok(Math.abs(Math.hypot(u,v)-1)<.0001)
    }
    const [x,z]=lane.at(lane.length*.315)
    assert.ok(Math.abs(lane.project(x,z)-lane.length*.315)<.01)
  }
})

test('the scramble junction has an exclusive crossing phase for waiting pedestrians',async()=>{
  const {pedestrianSignal,diagonals,stopForLight}=await import('../src/signals.js')
  const wait=pedestrianSignal(map)
  for(const [[x,z],[a,b]] of diagonals){
    const n=Math.hypot(a-x,b-z),dx=(a-x)/n,dz=(b-z)/n
    for(const [u,v,f] of [[x,z,1],[a,b,-1]]){
      assert.ok(wait(u-.25*f*dx,v-.25*f*dz,dx*f,dz*f,4))
      assert.ok(!wait(u-.25*f*dx,v-.25*f*dz,dx*f,dz*f,35))
    }
    assert.ok(!wait(.5*(x+a),.5*(z+b),dx,dz,2))
  }
  for(const side of [0,1])assert.ok(stopForLight(38,side,8,4,true))
})

test('street furniture, western signal heads and crossings build valid geometry',async()=>{
  const {streets}=await import('../src/streets.js')
  const {ground}=await import('../src/ground.js')
  const {world}=fixture()
  let batches=0
  world.queues=[]
  world.tiles=m=>{
    for(let k of ['p','n','uv','c'])assert.ok(m[k].every(Number.isFinite),k)
    assert.ok(m.indices.length>0&&m.indices.every(i=>i>=0&&i<m.p.length/3))
    batches++
  }
  ground(world,map)
  streets(world,map)
  assert.ok(batches>=3)
})

test('residential elevations match both lobby positions, linework and each identified complex',async()=>{
  const {directory,heightOf}=await import('../src/directory.js')
  const {towerBlock,paintScheme}=await import('../src/towers.js')
  const plans=directory(map)
  const styles=new Set()
  let units=0
  for(const [i,row] of map.buildings.entries()){
    if(row[1]!=='apt')continue
    const plan=plans.buildings[i],m=new MeshData()
    towerBlock(m,row,i,plan,i%3===0)
    for(const k of ['p','n','uv','c'])assert.ok(m[k].every(Number.isFinite),i+' '+k)
    assert.ok(m.indices.length>0&&m.indices.every(a=>a>=0&&a<m.p.length/3))
    assert.ok(Math.max(...m.p.filter((_,k)=>k%3===1))>=heightOf(row)-.513)
    styles.add(paintScheme(row[6],row[3]).kind)
    for(const d of doors.filter(d=>d.building===i))assert.ok(plan.entrances.find(a=>a.k===d.face))
    if(row[6])units++
  }
  assert.ok(units>=217&&styles.size>=11)
  const star=map.buildings.find(b=>b[6].includes('서희')&&b[3]==='522')
  assert.equal(star[2],15)
  assert.equal(paintScheme(star[6],'524').green,true)
  assert.equal(paintScheme(star[6],'522').green,false)
})

test('LG main arcade, bell tower and all fascia rectangles are reachable and valid',async()=>{
  const {directory}=await import('../src/directory.js')
  const {signLayout}=await import('../src/localArt.js')
  const {sangchon}=await import('../src/village.js')
  const {addressBlock}=await import('../src/blocks.js')
  const plans=directory(map)
  const i=map.buildings.findIndex(r=>r[5]==='금곡로 63')
  const j=map.buildings.findIndex(r=>r[3]==='LG빌리지 종합상가')
  const tower=new MeshData(),stores=new MeshData()
  const mall=plans.buildings[j]
  assert.equal(mall.main,1)
  assert.equal(map.buildings[j][4],16.8)
  assert.equal(map.buildings[j][5],'금곡로73번길 71')
  assert.ok(doors.filter(d=>d.building===j).length>=18)
  assert.ok(doors.some(d=>d.building===i&&d.face===2))
  sangchon(tower,map.buildings[i],plans.buildings[i],plans.street,true)
  addressBlock(stores,new MeshData(),map.buildings[j],j,mall,true,plans.street)
  for(const m of [tower,stores]){
    for(const k of ['p','n','uv','c'])assert.ok(m[k].every(Number.isFinite),k)
    assert.ok(m.indices.length>500&&m.indices.every(i=>i>=0&&i<m.p.length/3))
  }
  for(const limit of [4096,2048]){
    const {rects,entries,height}=signLayout(plans.panels,limit)
    assert.ok(height<=limit)
    assert.ok(entries.length>=900)
    const last=new Map()
    for(const [x,y,w,h] of rects){
      assert.ok(x+w<=limit&&y+h<=height&&w>16&&h>12)
      assert.ok(x>=(last.get(y)||0))
      last.set(y,x+w)
    }
  }
})

test('six continuous lane paths at the LG roundabout clear kerbs and give way across both exits',async()=>{
  const {villageRoutes,cx,cz}=await import('../src/lgRoutes.js')
  const routes=villageRoutes(map.roads)
  const roads=map.roads.filter(([n])=>n==='금곡로'||n==='금곡로37번길')
  assert.ok(map.bus.some(r=>r[4].startsWith('LG빌리지3차')))
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const {track,entrance,exit}=routes.link(s,i)
    assert.ok(exit-entrance>44)
    let previous=null
    for(let d=entrance-15;d<exit+15;d+=.5){
      const [x,z,u,v]=track.at(s===1?d:track.length-d)
      assert.ok(!barriers.check(x,z,1.31),[x,z].join(' '))
      assert.ok(Math.hypot(x-cx,z-cz)>11.65)
      if(previous)assert.ok(previous[0]*u+previous[1]*v>.989)
      previous=[u,v]
    }
  }
  const {world}=fixture()
  const drive=traffic(world,{roads,buildings:[],bus:map.bus,cross:map.cross})
  const seen=new Set(),through=new Set()
  const observer={x:cx,z:cz,vulnerable:false}
  let dwell=0
  for(let tick=0;tick<1710;tick++){
    const t=tick*.12,vehicles=drive(observer,.12,t)
    for(const a of vehicles){
      const r=Math.hypot(a.x-cx,a.z-cz)
      if(r<21){
        seen.add(a.car)
        if(a.car.departAt>t&&a.speed<.1)dwell++
      }
      if(r>49&&seen.has(a.car))through.add(a.car)
      if(r>38)continue
      for(const b of vehicles){
        if(a===b)break
        const x=a.x-b.x,z=a.z-b.z
        if(Math.hypot(x,z)>11)continue
        const dot=Math.abs(a.dx*b.dx+a.dz*b.dz),side=Math.abs(a.dx*b.dz-a.dz*b.dx)
        const overlap=(p,q)=>Math.abs(x*p.dx+z*p.dz)<p.half+q.half*dot+q.width*side-.15&&
          Math.abs(x*p.dz-z*p.dx)<p.width+q.half*side+q.width*dot-.1
        assert.ok(!overlap(a,b)||!overlap(b,a),'vehicle overlap near the circle at '+t+' s')
      }
    }
  }
  assert.ok(through.size>60)
  assert.ok(dwell>12)
})

test('terrain keeps every marked road, shore, crosswalk and bridge coplanar with the surface below it',async()=>{
  const {elevation,subdivide,drape,profile}=await import('../src/terrain.js')
  const {ground}=await import('../src/ground.js')
  assert.equal(elevation(214,7),0)
  assert.ok(elevation(-1080,7)>elevation(-720,7)+4)
  assert.ok(elevation(-1755,-150)>elevation(-1080,7)+27)
  assert.ok(elevation(800,80)<0)
  for(const [x,z] of map.water[0])assert.ok(Math.abs(elevation(x,z)-8.16)<.003)
  const skyline=new Uint8Array(512*4)
  profile(-760,0,skyline)
  assert.ok(skyline[128*4+1]>skyline[384*4+1]+22)
  let seen=0
  ground({tiles(m){
    subdivide(m)
    const base=m.p.slice()
    drape(m)
    assert.equal(m.datum.length,m.p.length/3)
    for(let j=0;j<m.indices.length;j+=3){
      const a=m.indices[j]*3,b=m.indices[j+1]*3,c=m.indices[j+2]*3
      const x=(base[a]+base[b]+base[c])/3,z=(base[a+2]+base[b+2]+base[c+2])/3
      const y=(base[a+1]+base[b+1]+base[c+1])/3+elevation(x,z)
      assert.ok(Math.abs((m.p[a+1]+m.p[b+1]+m.p[c+1])/3-y)<.0001)
      seen++
    }
  }},map)
  assert.ok(seen>50000)
})

test('a ball rolls downhill, an upright pedestrian stays vertical and indoor props stay level',async()=>{
  const {elevation}=await import('../src/terrain.js')
  const {ph,p,world}=fixture()
  world.height=elevation
  const x=-750,z=18
  p.go(x,z-3,0)
  const item=ph.spawn('ball',x,z,.242)
  for(let j=0;j<120;j++)ph.update(1/60,[])
  assert.ok(item.x>x+.052)
  assert.ok(Math.abs(item.mesh.position.y-item.b.position.y-elevation(item.x,item.z))<.001)
  const later=new Instances(world,m=>m.box(new Frame(),0,0,0,.42,1.6,.41,0xffd1cb),1,world.materials.person,true,true)
  later.place(x,z,.2,1,.05,1,1,[0,0,0,0])
  assert.ok(Math.abs(later.sources[13]-.05-elevation(x,z))<.0001)
  assert.equal(Math.abs(later.sources[1]),0)
  assert.equal(Math.abs(later.sources[9]),0)
  p.go(3,3,0)
  ph.reset({kind:'arena',half:9,len:14,fixed:[]})
  world.height=()=>0
  const indoor=ph.spawn('ball',0,0,.242)
  for(let j=0;j<60;j++)ph.update(1/60,[])
  assert.ok(Math.abs(indoor.mesh.position.y-.242)<.02)
})

test('both arena entrances, raised type and curved banners share the footprint, parking clears the approach',async()=>{
  const {chilboArena,arenaGates}=await import('../src/arena.js')
  const {gameDayParking}=await import('../src/plaza.js')
  const {directory}=await import('../src/directory.js')
  const {createIndex}=await import('../src/finder.js')
  const row=map.buildings.find(b=>b[1]==='arena'),plans=directory(map)
  const m=new MeshData(),p=row[0]
  chilboArena(m,row,plans.street,true)
  assert.ok(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite))
  assert.ok(m.indices.every(i=>i<m.p.length/3))
  assert.ok(m.c.some((v,i)=>i%4===3&&v===57))
  assert.ok(Math.abs(Math.max(...m.p.filter((_,i)=>i%3===1))-29.4)<.001)
  const index=createIndex(map,doors,plans)
  assert.equal(index('소닉붐',{x:217,z:0})[0].d.kind,'arena')
  for(const gate of arenaGates(p)){
    const d=doors.find(q=>q.kind==='arena'&&Math.hypot(q.x-gate.x,q.z-gate.z)<2)
    assert.ok(d)
    for(let r=.25;r<17;r+=.2){
      const [x,,z]=gate.point(0,0,r)
      assert.ok(!barriers.check(x,z,.341))
    }
  }
  for(const [i,{id,f}] of gameDayParking.entries()){
    if(id<0)continue
    for(const {f:b,id:j} of gameDayParking.slice(i+1)){
      if(j<0)continue
      const x=b.x-f.x,z=b.z-f.z
      assert.ok(Math.abs(x*f.u+z*f.v)>2.22||Math.abs(-x*f.v+z*f.u)>4.91)
    }
  }
})

test('practice scoreboard, hoop cords, court seating and snack bar work at long frame times',()=>{
  const {world,p,ph}=fixture()
  const gym=room(world,doors.find(d=>d.kind==='arena'))
  const {position,tint}=world.inside.children[0].geometry.attributes
  assert.ok(gym.actions.some(q=>q.task==='snack'))
  assert.equal(gym.actions.filter(q=>q.task==='sit').length,20)
  const base=position.array.slice(),blank=tint.array.slice()
  p.barriers=gym.collision
  ph.reset(gym)
  for(const s of [-1,1]){
    p.go(0,s*7.2,s<0?0:180)
    ph.ball();ph.release()
    assert.notDeepEqual(tint.array.slice(-2000),blank.slice(-2000))
    let flex=false
    for(let j=0;j<21;j++){
      ph.update(.151,[])
      if(position.version&&position.array.some((q,k)=>Math.abs(q-base[k])>.004))flex=true
    }
    assert.ok(flex)
  }
  assert.equal(ph.score,2)
  assert.equal(ph.shots,2)
  assert.deepEqual(position.array,base)
  ph.reset();gym.dispose()
})

test('both Geumgok-ro bridges can be crossed from either bank or climbed by the two separate stairs',async()=>{
  const {spans,walkSpan,steps,schoolSpan}=await import('../src/overpass.js')
  const {footbridges}=await import('../src/overpassArt.js')
  const m=new MeshData()
  footbridges(m)
  assert.ok(m.indices.length>9000&&m.p.every(Number.isFinite)&&m.c.every(Number.isFinite))
  for(const s of spans){
    assert.equal(walkSpan({x:s.f.x,z:s.f.z},.1,0),null)
    for(const sign of [-1,1]){
      const [x,z]=s.at(s.mid(sign*s.last),sign*s.last)
      assert.ok(!barriers.check(x,z,.403))
      const a={x,z}
      for(let i=0;i<=s.last*20;i++){
        const v=(s.last-i*.1)*sign,[px,pz]=s.at(s.mid(v),v)
        const r=walkSpan(a,px-a.x,pz-a.z)
        assert.ok(r)
        ;[a.x,a.z]=r
        assert.ok(Math.abs(a.rise-s.height(v))<.0001)
      }
      assert.equal(a.span,null)
      assert.ok(!barriers.check(a.x,a.z,.403))
    }
  }
  for(const side of [-1,1]){
    const start=schoolSpan.width+steps.run
    const [x,z]=schoolSpan.at(start+.21,steps.center*side)
    assert.ok(!barriers.check(x,z,.314))
    const a={x,z}
    for(let k=0;k<=steps.count;k++){
      const [u,v]=schoolSpan.at(start-k*steps.run/steps.count,steps.center*side)
      const pos=walkSpan(a,u-a.x,v-a.z)
      assert.ok(pos)
      ;[a.x,a.z]=pos
    }
    assert.equal(a.span,schoolSpan)
    assert.ok(Math.abs(a.rise-schoolSpan.top)<.001)
  }
})

test('a dropped ball stays on the bridge, traffic passes under residents and the observer',async()=>{
  const {spans,landOnSpan}=await import('../src/overpass.js')
  for(const s of spans){
    const {p,ph,notices}=fixture()
    p.barriers=barriers
    p.go(s.f.x,s.f.z,0)
    assert.ok(landOnSpan(p))
    ph.ball()
    ph.release(0)
    const car={x:p.x,z:p.z,speed:13,dx:1,dz:0,width:1,half:2,car:{}}
    for(let i=0;i<90;i++)ph.update(1/30,[car])
    assert.deepEqual(notices,[])
    assert.ok(Math.abs(ph.loose[0].b.position.y-p.rise-.242)<.075)
    const sim=new Society({...map,walks:[]},barriers,near,{walkable(){return true},route(){return []}})
    const group=sim.residents.filter(a=>a.span===s)
    assert.equal(group.length,2)
    const targets=group.map(a=>Math.sign(s.local(a.x,a.z)[1]))
    const crossing=new Set()
    for(let i=0;i<960;i++){
      sim.update(p,.1,i/10,0,[car])
      group.forEach((a,j)=>{
        const [u,v]=s.local(a.x,a.z)
        if(a.span===s&&v*targets[j]<-2.5)crossing.add(j)
      })
    }
    assert.equal(crossing.size,2)
  }
})

test('school grounds keep planted trees, entrances and parked vehicles clear of each other',async()=>{
  const {campusCars,campusTrees}=await import('../src/campus.js')
  const {northGate}=await import('../src/northStreet.js')
  const bare=new Barriers(map)
  for(const [,x,z] of campusTrees){
    assert.equal(bare.check(x,z,.377),false)
    assert.ok(!campusCars.some(({f,id})=>id!==-1&&Math.abs((x-f.x)*f.u+(z-f.z)*f.v)<1.34&&Math.abs(-(x-f.x)*f.v+(z-f.z)*f.u)<2.65))
  }
  for(const {f,id} of campusCars){
    if(id===-1)continue
    for(const i of [-.89,.89])for(const j of [-2.132,2.132]){
      const [x,,z]=f.point(i,0,j)
      assert.equal(bare.check(x,z,.164),false)
    }
  }
  for(let j=-4;j<3;j+=.32){
    const [x,,z]=northGate.point(0,0,j)
    assert.equal(barriers.check(x,z,.416),false)
  }
  const north=map.buildings.filter(b=>b[6]==='강남아파트')
  assert.equal(north.length,8)
  assert.equal(north.filter(b=>b[7].endsWith('R')).length,8)
  assert.equal(north.find(b=>b[3]==='102')[0].length,6)
  assert.equal(map.bus.filter(b=>b[4]==='금곡동강남아파트').length,2)
  for(const name of ['강남분식','세븐일레븐 수원금곡점','꽃간','CU 호매실점','GS25 금곡점']){
    const d=doors.find(e=>e.name===name)
    assert.ok(d&&!barriers.check(d.x,d.z,.42),name)
  }
})

test('distant shadows project north-west without filling a courtyard or shadowing the sunny facade',()=>{
  const p=[[1,1],[19,1],[19,21],[15,21],[15,6],[5,6],[5,21],[1,21]]
  const {data,width,height}=lightField({...empty,extent:[-50,-30,50,30],buildings:[[p,'shop',6,'',16.8]]}).tex.image
  const shadow=(x,z)=>data[4*(Math.floor((z+30)*height/60)*width+Math.floor((x+50)*width/100))+3]
  assert.equal(shadow(-3,-8),255)
  assert.equal(shadow(18,22),0)
  assert.equal(shadow(9,17),0)
  assert.equal(shadow(2,17),255)
})

test('pre-rendered atlases preserve UV bounds and include the current fonts, window and shop keys', async()=>{
  const {fresh,files}=await import('../tools/atlasInputs.mjs')
  if(!await fresh())return // a modified map is drawn live by the build
  const {default:manifest}=await import('../data/atlas.json',{with:{type:'json'}})
  assert.deepEqual(Object.keys(manifest.digests),files)
  for(const [name,[x,y,w,h]] of Object.entries(manifest.rects)){
    assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=65535&&y+h<=65535,name)
  }
  for(const key of ['asphalt','pave','street','bark','stop0','road0','exit','s0'])
    assert.ok(manifest.rects[key],key)
  const {directory}=await import('../src/directory.js')
  for(const {key} of directory(map).panels)assert.ok(manifest.rects[key],key)
})

test('Ujuseon park paths and benches remain walkable, with two independent, damped swings',async()=>{
  const {swings,animateSwings,pump}=await import('../src/swing.js')
  const {createIndex}=await import('../src/finder.js')
  const {directory}=await import('../src/directory.js')
  const search=createIndex(map,doors,directory(map))
  const {world,p,ph}=fixture()
  p.barriers=barriers
  const c=Object.assign(Object.create(Interaction.prototype),{world,player:p,life:{active:[]},ph,near,toast(){}})
  const {d,code}=search('그네',p)[0]
  assert.equal(code,'swing')
  assert.ok(p.go(d.x,d.z,d.yaw))
  assert.equal(c.pick()[0],swings[0])
  const benches=near(398,-247,48).filter(o=>o.kind==='bench')
  assert.ok(benches.length>=6)
  const step=animateSwings(world)
  const back=[p.x,p.z]
  c.sit(swings[0])
  let high=0
  for(let j=0;j<460;j++){
    step(1/53,Math.cos(j/53*1.99),c)
    high=Math.max(high,p.rise)
    const {x,z}=swings[0]
    assert.ok(Math.abs(Math.hypot(x-p.x,z-p.z,2.369-p.rise)-2.369)<1e-5)
    assert.ok(p.rise<1.04&&!barriers.check(p.x,p.z,.28))
  }
  assert.ok(high>.39)
  const seats=world.scene.children.slice(-2)
  assert.equal(seats[1].rotation.x,0)
  c.stand()
  assert.equal(p.swing,undefined)
  assert.equal(p.rise,0)
  assert.deepEqual([p.x,p.z],back)
  step(.036,0,c)
  assert.ok(Math.abs(seats[0].rotation.x)>.001)
  for(let i=0;i<400;i++)step(.11,0,c)
  assert.equal(Math.abs(seats[0].rotation.x),0)
  const a={angle:.5,speed:.21},b={...a}
  for(let i=0;i<120;i++)pump(a,1/60,0,true)
  for(let i=0;i<20;i++)pump(b,.1,0,true)
  assert.ok(Math.abs(a.speed-b.speed)<.000001)
})

test('outdoor free kicks and baskets work across a range of frame rates at the actual pitch locations',async()=>{
  const {outsidePoints,fences,venue}=await import('../src/sports.js')
  const {elevation}=await import('../src/terrain.js')
  for(const [,name,f] of outsidePoints){
    assert.ok(venue(f.x,f.z),name)
    assert.ok(!barriers.check(f.x,f.z,.53),name)
  }
  for(const {f} of fences)assert.ok(barriers.check(f.x,f.z,.18))
  for(const dt of [1/90,1/45,1/18,.108]){
    for(const [id,,f] of outsidePoints.slice(0,2)){
      const {p,ph,world,notices}=fixture()
      world.height=elevation
      p.barriers=barriers
      assert.ok(p.go(f.x,f.z,Math.atan2(f.v,f.u)*180/Math.PI))
      p.pitch=id==='turf'?-.019:-.171
      ph.reset();ph.ball()
      const q=ph.loose[0]
      if(id==='turf'){
        assert.ok(q.football&&q.task==='kick'&&!ph.held)
        ph.ball()
      }else{
        assert.equal(ph.held,q)
        ph.release()
      }
      for(let t=0;t<2.9;t+=dt)ph.update(dt,[],[])
      assert.ok(q.made)
      assert.equal(ph.score,+(id==='streetball'))
      assert.equal(ph.goals,+(id==='turf'))
      assert.equal(notices.filter(s=>s.includes('1골')).length,1)
      ph.reset()
    }
  }
})

test('shots cannot score from the side, through the crossbar, from behind or through the bottom of a rim',async()=>{
  const {madeShot,hoops,nets}=await import('../src/sports.js')
  const pos=(f,p)=>new T.Vector3(...f.point(...p))
  const through=(f,a,b,football)=>madeShot({football,b:{position:pos(f,b),previousPosition:pos(f,a)}})
  for(const f of hoops){
    assert.ok(through(f,[0,3.9,0],[0,2.99,0]))
    assert.ok(!through(f,[0,2.87,0],[0,3.15,0]))
    assert.ok(!through(f,[.35,3.9,0],[.35,2.9,0]))
  }
  for(const f of nets){
    assert.ok(through(f,[0,2.28,-.11],[0,2.24,.19],true))
    assert.ok(!through(f,[0,2.55,-.11],[0,2.47,.29],true))
    assert.ok(!through(f,[3.77,.38,-.11],[3.74,.34,.26],true))
    assert.ok(!through(f,[0,.45,1.11],[0,.39,-.28],true))
  }
})

test('a free kick waits at the placement spot, and the touch prompt retrieves or strikes the right ball',async()=>{
  const {outsidePoints}=await import('../src/sports.js')
  const {world,p,ph}=fixture()
  const c=Object.assign(Object.create(Interaction.prototype),{world,player:p,life:{active:[]},ph,near,toast(){}})
  world.height=(x,z,s)=>{if(s){s.x=.038;s.z=-.018}return .038*x-.018*z}
  p.barriers=barriers
  const f=outsidePoints[0][2]
  p.go(f.x,f.z,7.14)
  assert.equal(c.pick()[0].task,'serve')
  ph.ball()
  const ball=ph.loose[0],pos=ball.b.position.clone()
  for(let i=0;i<120;i++)ph.update(.077,[],[])
  assert.ok(ball.b.position.distanceTo(pos)<.003)
  assert.equal(c.pick()[0].task,'kick')
  ph.kick(ball);ph.update(.05,[],[])
  assert.ok(ball.b.velocity.length()>9)
  for(let i=0;i<35;i++)ph.update(.055,[],[])
  assert.equal(c.pick()[0].name,'축구공 회수하기')
  ph.ball();assert.equal(ph.loose.length,1);assert.ok(ball.b.position.distanceTo(pos)<.003)
  ph.reset()
})

test('LOFT 153 faces the park with the frontage seen on the road view',async()=>{
  const {directory}=await import('../src/directory.js')
  const {addressBlock}=await import('../src/blocks.js')
  const {shopFixtures}=await import('../src/shopFixtures.js')
  const {forSale}=await import('../src/specialties.js')
  const index=map.buildings.findIndex(row=>row[5]==='금곡로197번길 18-73')
  const plans=directory(map),plan=plans.buildings[index],park=plan.faces[3]
  // The park side is the long wall whose outward normal points at the playground.
  const [ox,,oz]=park.f.point(0,0,30)
  assert.ok(Math.hypot(ox-398.16,oz+246.36)<Math.hypot(park.f.x-398.16,park.f.z+246.36))
  assert.deepEqual(park.bays.map(b=>b.sign.name),['화춘연가'])
  // From the east: a brick-red corner, a long glazed stretch, the
  // restaurant west of the middle, and one more glazed unit.
  assert.deepEqual(park.gaps.map(g=>g.kind),['terra','vacant','vacant'])
  assert.ok(park.gaps.every(g=>g.planter))
  const covered=park.bays[0].w+park.gaps.reduce((s,g)=>s+g.w,0)
  assert.ok(Math.abs(covered-park.w)<1e-6)
  assert.ok(park.bays[0].w>=11.5&&park.bays[0].w<=13.5)
  assert.ok(Math.abs(park.bays[0].x-12.6)<.5)
  assert.ok(park.gaps[0].x<park.gaps[1].x&&park.gaps[1].x<park.bays[0].x&&park.bays[0].x<park.gaps[2].x)
  assert.equal(park.bays[0].sign.fg,'#ffffff')
  assert.deepEqual(plan.faces[1].bays.map(b=>b.sign.name),['밀가든','LOFT 153'])
  const entries=doors.filter(d=>d.building===index&&d.face===3)
  assert.equal(entries.length,1)
  const d=entries[0]
  assert.equal(d.name,'화춘연가')
  assert.equal(d.kind,'diner')
  assert.deepEqual(forSale(d,goods).map(item=>item[0]),['왕갈비탕','제육정식','돼지양념구이'])
  // Timber beds front the three unlet stretches and stop a walker. The
  // restaurant forecourt between them stays open right up to the door.
  const local=new Barriers(map)
  const placed=shopFixtures(local,map).filter(p=>p.building===index)
  assert.equal(placed.length,3)
  for(const {corners} of placed){
    const cx=corners.reduce((s,c)=>s+c[0],0)/4,cz=corners.reduce((s,c)=>s+c[1],0)/4
    assert.ok(local.check(cx,cz,.1))
    assert.ok(!barriers.check(cx,cz,.1))
    assert.ok(Math.hypot(cx-d.x,cz-d.z)>6)
  }
  assert.ok(!local.check(d.x,d.z,.42))
  for(let step=1;step<=6;step++){
    const [x,,z]=park.f.point(park.bays[0].x,0,step)
    assert.ok(!local.check(x,z,.42))
  }
  for(const detail of [true,false]){
    const m=new MeshData(),glass=new MeshData()
    addressBlock(m,glass,map.buildings[index],index,plan,detail,plans.street)
    assert.ok(m.indices.length>(detail?9000:1500))
    assert.ok(m.p.every(Number.isFinite))
    assert.equal(glass.indices.length>0,detail)
  }
})

test('the lanes behind 금곡로 keep the shop order and car park entries seen on the road view',async()=>{
  const {directory}=await import('../src/directory.js')
  const {addressBlock}=await import('../src/blocks.js')
  const plans=directory(map)
  const at=address=>{
    const index=map.buildings.findIndex(row=>row[5]==='금곡로197번길 '+address)
    return {index,plan:plans.buildings[index]}
  }
  const names=face=>face.bays.map(b=>b.sign.name)
  // Left to right from the street. A gap takes its place in the same run.
  const run=face=>[...face.bays.map(b=>[b.x,b.sign.name]),...face.gaps.map(g=>[g.x,'('+g.kind+')'])].sort((a,b)=>a[0]-b[0]).map(r=>r[1])
  const paul=at('78'),happy=at('18-23'),avenue=at('18-24')
  // 세인트폴프라자 has six walls: south, east, north, the cut north-west
  // corner, west and the cut south-west corner where 갈비꽃 has its door.
  assert.deepEqual(paul.plan.faces.map(run),[
    ['(oriel)','세인트폴프라자','(letting)','(ramp)'],
    ['(east)'],
    ['(shut)','카페더온','(rear)','(unlet)'],
    ['(corner)'],
    ['김바비네','KUDOS','카페진','(orielW)'],
    ['갈비꽃']])
  // The signs upstairs hang on the wall they were seen on.
  assert.deepEqual(paul.plan.bands.map(b=>[b.sign.name,b.floor,b.face]),
    [['하비맥주',2,5],['한남동 그집',2,4],['대박 PC',2,0],['더온 산후조리원',4,5]])
  assert.equal(paul.plan.form,'plaza')
  assert.ok(paul.plan.hung.length>=20&&paul.plan.hung.every(p=>p.hd))
  assert.deepEqual(names(happy.plan.faces[0]).slice(-3),['보영만두','해피라움블루','깡우동'])
  assert.deepEqual(run(avenue.plan.faces[2]),['해물포차','호매실 애비뉴 8번가','YUM','세븐일레븐','(drive)'])
  for(const {index,plan} of [paul,happy,avenue]){
    for(const face of plan.faces){
      const covered=[...face.bays,...face.gaps].reduce((s,b)=>s+b.w,0)
      if(covered)assert.ok(Math.abs(covered-face.w)<1e-6)
      // A door stands at every shop and never in unlet frontage or a ramp.
      const here=doors.filter(d=>d.building===index&&d.face===face.k)
      assert.equal(here.length,face.bays.length)
    }
    for(const detail of [true,false]){
      const m=new MeshData(),glass=new MeshData()
      addressBlock(m,glass,map.buildings[index],index,plan,detail,plans.street)
      assert.ok(m.p.every(Number.isFinite))
      assert.ok(glass.p.every(Number.isFinite))
    }
  }
  // Every shop the register lists at these addresses can still be entered.
  for(const name of ['김바비네','홍천맛소','동네포차주민','숯불집','호매실스포마트','명품수제어묵고로케','쏘삼208'])
    assert.ok(doors.some(d=>d.name===name),name)
  // Cars drive in under the east side of 세인트폴프라자, and a walker can
  // follow them: in by the south wall, past the corner pier and the column,
  // as far as the wall that closes the drive. What stands in it, the yard
  // of the cabinets and the rest of the ground floor stay shut.
  {
    const {DRIVE,PILOTI,plazaYard}=await import('../src/plazaDrive.js')
    const {shopFixtures}=await import('../src/shopFixtures.js')
    const east=paul.plan.faces[1],a0=-east.w/2,mid=DRIVE.deep-DRIVE.wide/2
    const at=(s,d)=>{const [x,,z]=east.f.point(a0+s,0,-d);return [x,z]}
    const fitted=new Barriers(map)
    shopFixtures(fitted,map)
    for(const s of [-1.5,0,1,5,10,15,PILOTI.end-.6])assert.ok(!fitted.check(...at(s,mid),.36),'drive at '+s)
    assert.ok(fitted.check(...at(PILOTI.end+.5,mid),.36))
    assert.ok(fitted.check(...at(5,DRIVE.deep+.5),.36))
    assert.ok(fitted.check(...at(.2,DRIVE.deep+.2),.1))
    assert.ok(fitted.check(...at(PILOTI.south/2,.2),.1))
    assert.ok(fitted.check(...at((PILOTI.column[0]+PILOTI.column[1])/2,.2),.1))
    assert.ok(fitted.check(...at((plazaYard.from+plazaYard.to)/2,-plazaYard.out/2),.1))
    assert.ok(fitted.check(...at(15,-.1),.1))
    // The open side: between the yard and the column, and from there out
    // to the lot, whose fences and heaps stop a walker in turn.
    assert.ok(!fitted.check(...at((plazaYard.to+PILOTI.column[0])/2,-1),.3))
    assert.ok(!fitted.check(...at(15,-1.5),.36))
    const {vacantLots}=await import('../src/ground.js')
    for(const lot of vacantLots){
      for(const [[x,z],[a,b]] of lot.fences)assert.ok(fitted.check((x+a)/2,(z+b)/2,.1)&&!barriers.check((x+a)/2,(z+b)/2,.1))
      for(const [x,z] of lot.heaps)assert.ok(fitted.check(x,z,.1)&&!barriers.check(x,z,.1))
    }
    // The way in is as wide as it is drawn: the jambs of the south wall
    // stand where the drive's walls do.
    const ramp=paul.plan.faces[0].gaps.find(g=>g.kind==='ramp')
    assert.ok(ramp.w>DRIVE.deep&&ramp.w-DRIVE.deep<.6)
    assert.ok(Math.abs(ramp.x+ramp.w/2-paul.plan.faces[0].w/2)<1e-6)
  }
})

test('surveyed boards keep their own shape on a fine page and 18-37 follows the road view',async()=>{
  const {directory}=await import('../src/directory.js')
  const {addressBlock}=await import('../src/blocks.js')
  const {boardLayout,signLayout}=await import('../src/localArt.js')
  const {boardShape,attached}=await import('../src/survey.js')
  const {boards,FX}=await import('../src/mesh.js')
  const {signBand,signTrim}=await import('../src/storefront.js')
  const plans=directory(map)
  const fine=plans.panels.filter(p=>p.hd)
  // Every drawn board is hung somewhere, and none is left in the coarse atlas.
  for(const name of Object.keys(boardShape))assert.ok(fine.some(p=>p.name===name),name)
  for(const p of fine)assert.equal(boards.get(p.key),p.hd[0]/p.hd[1])
  const {rects,entries,width,height}=boardLayout(plans.panels)
  assert.equal(entries.length,fine.length)
  assert.ok(height<=4096&&width<=4096)
  rects.forEach(([x,y,w,h],i)=>{
    assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height)
    // At least twice the linear detail of a large tile in the shared atlas.
    // The print inside its 4 px edge keeps the drawn shape to within 1 %.
    const shape=entries[i].hd[0]/entries[i].hd[1]
    assert.ok(h>=2*entries[i].hd[1]&&Math.abs((w-8)/(h-8)/shape-1)<.01)
    for(let j=0;j<i;j++){
      const [a,b,c,d]=rects[j]
      assert.ok(x>=a+c||a>=x+w||y>=b+d||b>=y+h,'boards overlap')
    }
  })
  // A board print is as long as its own drawing, not the usual five to one.
  const wide=fine.find(p=>p.name==='배부장찌개'),band=new MeshData()
  signBand(band,new Frame(0,0,1,0),0,0,0,30,1,wide.key)
  const xs=[]
  for(let i=0;i<12;i+=3)xs.push(band.p[i])
  assert.ok(Math.abs(Math.max(...xs)-Math.min(...xs)-7.6)<1e-6)
  assert.ok(signTrim>0)
  const index=map.buildings.findIndex(row=>row[5]==='금곡로197번길 18-37'),plan=plans.buildings[index]
  const face=plan.faces[0]
  const run=[...face.bays.map(b=>[b.x,b.sign.name]),...face.gaps.map(g=>[g.x,'('+g.kind+')'])].sort((a,b)=>a[0]-b[0]).map(r=>r[1])
  assert.deepEqual(run,['상록회관','미소부동산','굿프라임','배부장찌개','(drive)'])
  assert.equal(face.gaps[0].sign.name,'굿프라임 주차장')
  const owners=plans.buildings.flatMap(b=>b.faces).flatMap(side=>[...side.bays,...side.gaps]).map(b=>b.sign).filter(Boolean)
  for(const [name,parts] of Object.entries(attached)){
    const owner=owners.find(sign=>sign.name===name)
    assert.deepEqual(owner.parts.map(p=>p.name),parts)
    assert.ok(owner.parts.every(p=>p.hd))
  }
  // The next building east, also in road-view order, with the small boards
  // of the shops that were not seen on the street on its corner pier.
  const next=map.buildings.findIndex(row=>row[5]==='금곡로197번길 18-39'),east=plans.buildings[next].faces[0]
  assert.deepEqual([...east.bays.map(b=>[b.x,b.sign.name]),...east.gaps.map(g=>[g.x,'('+g.kind+')'])].sort((a,b)=>a[0]-b[0]).map(r=>r[1]),
    ['MS메디컬스퀘어','샤브당','쉼','타코의정석','무인치즈실내복','(drive)'])
  for(const name of ['샤브당','쉼','타코의정석','무인치즈실내복'])assert.ok(east.bays.find(b=>b.sign.name===name).sign.hd,name)
  for(const name of ['가보칼국수','초밥본연','라라약국','샤브당','타코의정석'])assert.ok(doors.some(d=>d.name===name),name)
  {
    const m=new MeshData(),glass=new MeshData()
    addressBlock(m,glass,map.buildings[next],next,plans.buildings[next],true,plans.street)
    assert.ok(m.p.every(Number.isFinite)&&glass.p.every(Number.isFinite))
    let fineQuads=0
    for(let i=3;i<m.c.length;i+=4)if(m.c[i]===FX.board)fineQuads++
    assert.ok(fineQuads>=20,'fine prints '+fineQuads)
  }
  // 세인트마리 빌딩: the road face in road-view order, the pharmacy blinds
  // round the corner, and a parking cabin that cannot be walked through.
  const mary=map.buildings.findIndex(row=>row[5]==='금곡로197번길 70'),hospital=plans.buildings[mary],road=hospital.faces[1]
  assert.deepEqual([...road.bays.map(b=>[b.x,b.sign.name]),...road.gaps.map(g=>[g.x,'('+g.kind+')'])].sort((a,b)=>a[0]-b[0]).map(r=>r[1]),
    ['(drive)','(booth)','세인트마리 여성병원','새봄약국'])
  assert.deepEqual(hospital.faces[2].gaps.map(g=>g.kind),['blinds','vacant'])
  assert.equal(hospital.faces[2].gaps[0].sign,road.bays[1].sign.parts[0])
  for(const name of ['세인트마리 여성병원','새봄약국','카페왈츠'])assert.ok(doors.some(d=>d.name===name),name)
  for(const detail of [true,false]){
    const m=new MeshData(),glass=new MeshData()
    addressBlock(m,glass,map.buildings[mary],mary,hospital,detail,plans.street)
    assert.ok(m.p.every(Number.isFinite)&&glass.p.every(Number.isFinite))
    assert.ok(m.indices.every(i=>i>=0&&i<m.p.length/3))
    let fineQuads=0
    for(let i=3;i<m.c.length;i+=4)if(m.c[i]===FX.board)fineQuads++
    assert.ok(fineQuads>=24,'fine prints '+fineQuads)
  }
  {
    const {shopFixtures}=await import('../src/shopFixtures.js')
    const {BOOTH}=await import('../src/frontGaps.js')
    const cabin=road.gaps.find(g=>g.kind==='booth'),at=road.f.move(cabin.x,0)
    const [bx,,bz]=at.point(0,0,BOOTH.z),[px,,pz]=at.point(0,0,BOOTH.z+BOOTH.size/2+1.2)
    const open=new Barriers(map),fitted=new Barriers(map)
    shopFixtures(fitted,map)
    assert.ok(!open.check(px,pz,.3)&&!fitted.check(px,pz,.3))
    assert.ok(fitted.check(bx,bz,.3))
  }
  assert.ok(Math.abs([...face.bays,...face.gaps].reduce((s,b)=>s+b.w,0)-face.w)<1e-6)
  assert.equal(doors.filter(d=>d.building===index&&d.face===0).length,face.bays.length)
  for(const name of ['한신우동','해태식육점','배부장찌개','상록회관'])assert.ok(doors.some(d=>d.name===name),name)
  for(const detail of [true,false]){
    const m=new MeshData(),glass=new MeshData()
    addressBlock(m,glass,map.buildings[index],index,plan,detail,plans.street)
    assert.ok(m.p.every(Number.isFinite)&&glass.p.every(Number.isFinite))
    assert.ok(m.indices.every(i=>i>=0&&i<m.p.length/3))
    // The front carries prints from the fine page.
    let fineQuads=0
    for(let i=3;i<m.c.length;i+=4)if(m.c[i]===FX.board)fineQuads++
    assert.ok(fineQuads>=(detail?36:12),'fine prints '+fineQuads)
  }
  assert.ok(signLayout(plans.panels.filter(p=>!p.hd)).entries.every(e=>!e.hd))
})

test('a planted foot stays where it lands at every walking pace and height',async()=>{
  const {SWING,RUN_SWING,LEG,footfall,cycle}=await import('../src/gait.js')
  const {readFile}=await import('node:fs/promises')
  // The pacing only holds while the figure shader swings the same leg.
  const shader=await readFile(new URL('../src/shaders.js',import.meta.url),'utf8')
  const glsl=v=>String(v).replace(/^0\./,'.')
  assert.ok(shader.includes(`float swing=${glsl(SWING)}+${glsl(RUN_SWING)}*run;`))
  assert.ok(shader.includes('rotateLimb(p,n,vec2(.89,0.),leg);')&&shader.includes('vec2(.097,0.)'))
  assert.ok(Math.abs(LEG-(.89-.097))<1e-9)
  const sole=(phase,stride,run,scale)=>LEG*scale*Math.sin(Math.sin(phase)*stride*(SWING+RUN_SWING*run))
  for(const scale of [.88,.95,1.017])for(const [rate,run] of [[1.04,0],[1.35,0],[1.65,0],[2.94,1]]){
    const stride=Math.min(1,rate*.69),dt=1/60
    let phase=Math.PI/2,body=0,seconds=0
    const start=sole(phase,stride,run,scale)
    // One stance: the leg on this side carries the weight for half a cycle.
    while(phase<Math.PI*1.5){
      const moved=rate*dt
      phase+=cycle(moved,stride,run,scale);body+=moved;seconds+=dt
    }
    const foot=start-sole(phase,stride,run,scale)
    assert.ok(Math.abs(body-foot)<.04*foot,`slides ${body-foot} at ${rate} m/s`)
    assert.ok(Math.abs(body-footfall(stride,run,scale))<rate*dt+1e-9)
    // Walkers keep a strolling cadence and a jogger a running one.
    const cadence=1/seconds
    assert.ok(run?cadence>2.4&&cadence<3.4:cadence>1.5&&cadence<2.5,`${cadence} steps a second at ${rate} m/s`)
  }
  // A walker easing to a halt never divides by a vanishing stride.
  assert.ok(Number.isFinite(cycle(.01,0,0,1))&&cycle(.01,0,0,1)<.2)
})

test('a long fascia keeps its lettering at the drawn proportions',async()=>{
  const {signBand,signWidth}=await import('../src/storefront.js')
  assert.equal(signWidth(6,1.2),6)
  assert.ok(Math.abs(signWidth(27,1.2)-7.8)<1e-9)
  const f=new Frame(0,0,1,0)
  const short=new MeshData(),long=new MeshData()
  signBand(short,f,0,3,0,6,1.2,'none')
  signBand(long,f,0,3,0,27,1.2,'none')
  // The face comes first: one quad for the print, and two more where the
  // board is longer than the print. The aluminium box behind follows.
  const box=new MeshData()
  box.box(f,0,0,0,1,1,1,0)
  const trim=box.indices.length
  assert.ok(trim>=24)
  assert.equal(short.indices.length,6+trim)
  assert.equal(long.indices.length,18+trim)
  const xs=[]
  for(let i=0;i<36;i+=3)xs.push(long.p[i])
  assert.ok(Math.abs(Math.min(...xs)+13.5)<1e-9&&Math.abs(Math.max(...xs)-13.5)<1e-9)
  // The print spans its natural width. The extensions sample a thin strip
  // of background, so no letter is stretched across them.
  assert.deepEqual(xs.slice(0,4).map(x=>+x.toFixed(3)),[-3.9,3.9,3.9,-3.9])
  for(let i=8;i<24;i+=2)assert.ok(long.uv[i]>=.006&&long.uv[i]<=.0091)
  // The box shows as a narrow trim round the whole board. It stays at
  // least 2 cm behind the face, so the two planes never flicker together.
  const {signTrim}=await import('../src/storefront.js')
  const all=[],depth=[]
  for(let i=36;i<long.p.length;i+=3){all.push(long.p[i]);depth.push(long.p[i+2])}
  assert.ok(Math.abs(Math.min(...all)+13.5+signTrim)<1e-9&&Math.abs(Math.max(...all)-13.5-signTrim)<1e-9)
  assert.ok(signTrim>.015&&signTrim<.05)
  assert.ok(Math.max(...depth)<=-.02&&Math.min(...depth)>-.15)
})

test('the steps behind the LG arcade bus stop climb a real bank',async()=>{
  const {elevation,lgBank}=await import('../src/terrain.js')
  const at=(a,b)=>elevation(lgBank.x+a*lgBank.u-b*lgBank.v,lgBank.z+a*lgBank.v+b*lgBank.u)
  // Eight risers were counted on the road view: about 1.2 to 1.4 m.
  const head=at(-.5,lgBank.top),foot=at(-.5,lgBank.top+lgBank.run)
  assert.ok(head-foot>1.15&&head-foot<1.45)
  // The car park above is close to level, and so is the pavement below.
  assert.ok(Math.abs(at(-.5,2)-at(-.5,18))<.25)
  assert.ok(Math.abs(at(-.5,lgBank.top+lgBank.run+.5)-at(-.5,lgBank.top+lgBank.run+4))<.2)
  // The bank falls steadily, without a ledge or a pit.
  let last=head
  for(let i=1;i<=24;i++){
    const h=at(-.5,lgBank.top+lgBank.run*i/24)
    assert.ok(h<=last+1e-6&&last-h<.12)
    last=h
  }
  // The shelter stands on the pavement between the bank and the kerb.
  const stop=map.bus.find(b=>b[4].startsWith('LG빌리지3차'))
  const a=(stop[0]-lgBank.x)*lgBank.u+(stop[1]-lgBank.z)*lgBank.v
  const b=(stop[1]-lgBank.z)*lgBank.u-(stop[0]-lgBank.x)*lgBank.v
  assert.ok(b>lgBank.top+lgBank.run+1&&b<30)
  assert.ok(a<-2.5&&a>-14)
  // A walker can go up the flight, and is stopped by the planted bank.
  for(let i=0;i<=10;i++){
    const t=lgBank.top-1+i*(lgBank.run+2)/10
    const x=lgBank.x-.5*lgBank.u-t*lgBank.v,z=lgBank.z-.5*lgBank.v+t*lgBank.u
    assert.ok(!barriers.check(x,z,.38))
  }
  const sx=lgBank.x+8*lgBank.u-(lgBank.top+1.2)*lgBank.v,sz=lgBank.z+8*lgBank.v+(lgBank.top+1.2)*lgBank.u
  assert.ok(barriers.check(sx,sz,.38))
})

