import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import map from '../data/geumgok.json' with {type:'json'}
import {Walker,places} from '../src/motion.js'
import {Barriers,random} from '../src/space.js'
import {Society,conversation,citizen} from '../src/society.js'
import {Navigation} from '../src/navigation.js'
import {Physics,vehicleHit,kickOff} from '../src/physics.js'
import {traffic} from '../src/traffic.js'
import {Instances} from '../src/instances.js'

// Browser-only texture imports have no bearing on geometry or simulation tests.
registerHooks({load(url,context,next){
  return url.endsWith('.webp')?{format:'module',source:'export default ""',shortCircuit:true}:next(url,context)
}})
const {doorsFor,vicinity,types,goods}=await import('../src/places.js')
const {room}=await import('../src/rooms.js')
const {Notebook}=await import('../src/notebook.js')
const barriers=new Barriers(map),doors=doorsFor(map,barriers),near=vicinity(doors,map)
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
  assert.ok(new Set(doors.map(d=>d.building)).size>=380)
  assert.equal(new Set(doors.map(d=>d.id)).size,doors.length)
  for(const d of doors)assert.ok(!barriers.check(d.x,d.z,.41),d.name)
  assert.ok(near(places[0][1],places[0][2],5.65).some(o=>o.task==='enter'))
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

