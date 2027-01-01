import {venue} from './sports.js'
import {swingExit} from './swing.js'
import * as T from 'three'
import {angleDiff,rad,clamp} from './space.js'
import {doorsFor,vicinity} from './places.js'
import {room} from './rooms.js'
import {Physics} from './physics.js'
import {Society,speak} from './society.js'
import {Notebook} from './notebook.js'
import {Choices} from './choices.js'
const $=id=>document.getElementById(id)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const nameFor=o=>({
  enter:o.name+' 들어가기',talk:o.name+'에게 말 걸기',carry:o.name+' 들기',
  cat:'길고양이 부르기',
  sit:o.name+'에 앉기',bus:'버스 타기',tree:o.name+' 흔들기',throw:o.name+' 던지기',drop:'내려놓기'
})[o.task]||o.name
const node=()=>document.createElement('span')
const standing={task:'stand',name:'일어나기',id:'stand'}
const floor={task:'drop',name:'내려놓기',id:'drop'}
const here=(x,z,name)=>({x,z,name})

// Only nearby things with a clear line of sight can be selected. Looking
// toward a candidate raises its priority without requiring precise aiming.
function clear(p,q){
  const high=q.b?.position.y??q.rise??0
  if(Math.abs((p.rise||0)-high)>2.25)return false
  const len=dist(p,q),n=Math.ceil(len/.4)
  for(let j=1;j<n;j++){
    const u=j/n
    if(p.barriers.check(p.x+(q.x-p.x)*u,p.z+(q.z-p.z)*u,.014,1.54+(p.rise||0),true))return false
  }
  return true
}

export class Interaction{
  constructor(api){
    Object.assign(this,api)
    const {map,world,barriers,player,toast}=this
    this.doors=doorsFor(map,barriers)
    this.near=vicinity(this.doors,map)
    this.life=new Society(map,barriers,this.near)
    let storage
    try{storage=window.localStorage}catch{}
    this.note=new Notebook(storage)
    for(const a of this.life.residents)this.note.recall(a)

    this.ph=new Physics(world,player,(x,z,speed)=>{
      this.life.react(x,z);this.selected=null
      toast('차량과 충돌했어요. 잠시 뒤 다시 일어납니다.',2600)
    },message=>{
      toast(message)
      this.note.baskets++;this.note.save()
      for(const a of this.life.active)if(a.role==='체육관 코치'){a.pose=1;speak(a,this.ph.score===1?'좋아요! 첫 골이에요.':'이번에도 성공이네요!',this.life.now)}
    })
    player.hat=this.note.hat
    this.choices=new Choices(this)
    this.room=null;this.stool=null;this.goal=null;this.boostEnd=0;this.goalUntil=0
    this.candidates=[];this.selected=null;this.vehicles=[];this.pending=null
    this.boxes()
    $('bag').onclick=()=>this.bag()
    $('talk').onclick=()=>this.greet()
    $('out').onclick=()=>this.leave()
    $('jump').onclick=()=>this.jump()
    $('use').onclick=()=>this.use()
    $('switch').onclick=()=>this.cycle()
    $('cancelGoal').onclick=()=>this.guide(null)
    $('target').onclick=()=>this.toGoal()
    this.bubbles=Array.from({length:2},()=>{const el=node();$('talkBubbles').append(el);el.hidden=true;return el})
    this.marker=new T.Vector3()
  }
  boxes(){
    const p=this.player
    for(const [x,z] of [[217.17,2.81],[202.43,5.04],[-731,21.87],[182,107]]){
      if(Math.hypot(x-p.x,z-p.z)<74&&!p.barriers.check(x,z,.35))this.ph.spawn('box',x,z,.33)
    }
  }
  enter(d){
    if(this.ph.ragdoll||this.room)return
    this.close()
    this.stand()
    const p=this.player
    this.back={x:p.x,z:p.z,yaw:p.yaw}
    // Give the player a clear landing at the pavement when they walked all the way through.
    if((d.shop>=0||d.kind==='arena')&&(p.x-d.x)*Math.sin(d.angle)+(p.z-d.z)*Math.cos(d.angle)<-.69){
      this.back={x:d.x,z:d.z,yaw:Math.PI-d.angle}
    }
    this.room=room(this.world,d)
    this.world.interior(true,d.kind)
    this.life.enter(this.room)
    for(const a of this.life.active)if(a.role)this.note.recall(a)
    p.barriers=this.room.collision;p.indoor=true
    p.go(...this.room.spawn,0)
    this.ph.reset(this.room)
    if(d.kind==='apt'||d.kind==='house'||d.kind==='mart')this.ph.spawn('box',2.82,3.53,.34)
    if(this.goal===d)this.guide(null)
    this.changed()
    this.toast(d.name+(this.room.ball?'  ·  B로 공 꺼내기':'  ·  안쪽으로 걸어가 보세요'))
  }
  leave(silent=false){
    if(!this.room)return
    this.close()
    this.stool=null;this.life.seat=null
    const p=this.player
    p.barriers=this.barriers;p.indoor=false;p.hat=this.note.hat
    this.life.leave()
    this.room.dispose();this.room=null
    this.world.interior(false)
    this.unlockDoor=this.life.now+1.03
    p.go(this.back.x,this.back.z,this.back.yaw/rad)
    this.ph.reset();this.boxes()
    this.changed()
    if(silent!==true)this.toast('다시 금곡동 거리로 나왔어요')
  }
  beforeTravel(){
    this.stand()
    this.leave(true)
    this.ph.reset();this.life.follow(null)
    this.unlockDoor=0
    this.life.last=-10;this.life.active=[]
    this.changed()
  }
  changed(){
    this.vehicles=[]
    this.selected=null;this.candidates=[]
    this.player.camDist=undefined
    this.player.pose=0
    $('out').hidden=!this.room
    $('mini').hidden=!!this.room
    $('context').hidden=true
    $('hud').classList.toggle('inside',!!this.room)
    for(const b of this.bubbles)b.hidden=true
    this.redraw()
  }
  guide(o){
    if(o)this.close()
    this.goal=o;this.player.goal=o
    $('goal').hidden=!o
    if(!o)return
    if(this.room)this.leave(true)
    this.goalUntil=0
    this.updateGoal()
    this.toast('화살표를 따라가세요. 목적지를 누르면 바로 이동해요.',2700)
  }
  toGoal(){
    const o=this.goal
    if(!o)return
    if(o.task==='cat'){
      const place=this.cat.meeting(this.barriers)
      if(!place){this.toast('고양이가 자리를 옮기면 다시 눌러 보세요.');return}
      this.travel(place)
      this.cat.frameMeeting(this.player)
      this.selected=o.id;this.guide(null)
      return
    }
    const yaw=o.task==='enter'?-o.angle/rad:o.yaw??0
    this.travel([o.name,o.x,o.z,yaw])
    this.selected=o.id
    this.guide(null)
  }
  updateGoal(){
    const o=this.goal
    $('goal').hidden=!!this.room||!o
    if(!o||this.room)return
    const d=dist(this.player,o)
    const b=$('target')
    if(!b.firstElementChild)b.append(node(),node())
    b.firstElementChild.textContent='↑'
    b.firstElementChild.style.transform='rotate('+angleDiff(this.player.yaw,angle(this.player,o))+'rad)'
    b.lastElementChild.textContent=o.name+'  ·  '+(d<3?'도착':Math.ceil(d)+'m')
    if(d<3){
      if(!this.goalUntil){this.goalUntil=this.life.now+3;this.selected=o.id}
      if(this.life.now>this.goalUntil)this.guide(null)
    }else this.goalUntil=0
  }
  pick(){
    const p=this.player,ph=this.ph
    if(ph.ragdoll)return []
    if(this.stool)return [this.stool.swing?swingExit:standing]
    if(ph.held)return [{id:'throw',task:'throw',name:ph.held.name},floor]
    const outer=this.room?this.room.actions:this.near(p.x,p.z,8)
    const candidates=[...outer,...ph.loose]
    if(!this.room&&this.cat&&this.cat.t>=this.cat.dashUntil&&this.cat.t-this.cat.called>=2.25)candidates.push(this.cat.center)
    const possible=[]
    for(const o of candidates){
      if(o.cellar||Math.abs(o.b?.position.y-(p.rise||0))>2.35)continue
      if(o.task==='kick'&&(o.b.position.y>.814||p.kicking>0))continue
      const d=dist(p,o)
      if(d>o.radius||!clear(p,o))continue
      if(o.task==='sit'&&this.life.active.some(a=>a.pose===2&&dist(a,o)<.6))continue
      const off=Math.abs(angleDiff(p.yaw,angle(p,o)))
      if(p.first&&off>1.58&&o.task==='enter'&&Math.cos(p.yaw+o.angle)<.02)continue
      const score=d+off*(p.first?1.43:1.02)+(o.task==='talk'?.24:o.task==='carry'?-.83:0)
      possible.push({o,score})
    }
    if(!this.room&&!possible.length&&!ph.inAir){
      const v=venue(p.x,p.z)
      const soccer=v==='칠보인조잔디구장'
      if(soccer||v==='칠보체육관 야외농구장'){
        const existing=ph.loose.find(o=>o.kind==='ball'&&Boolean(o.football)===soccer)
        if(!existing||existing.made||dist(p,existing)>2.42){
          return [{id:'sport-ball',task:'serve',name:(soccer?'축구공':'농구공')+(existing?' 회수하기':' 꺼내기')}]
        }
      }
    }
    return possible.sort((a,b)=>a.score-b.score).map(v=>v.o)
  }
  greet(x,z){
    if(this.ph.ragdoll)return false
    const p=this.player,v=this.marker,manual=x===undefined
    let best,weight=Infinity
    for(const a of this.life.active){
      const d=dist(p,a)
      if(a.cellar||d>5.3||!clear(p,a))continue
      const off=Math.abs(angleDiff(p.yaw,angle(p,a)))
      if(manual){
        // The view axis decides who is addressed. A closer passer-by to one
        // side should not steal a conversation with the person at the till.
        if(off>(d<1.15?.85:.58))continue
        const s=Math.max(0,off-Math.min(.104,.13/d))*10+d*.36
        if(s<weight){weight=s;best=a}
      }else{
        const h=(a.pose===2?1.4:1.82)*a.scale
        const project=y=>{
          v.set(a.x,y+(a.rise||0)+(this.world.height?.(a.x,a.z)||0),a.z).project(this.world.camera)
          return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2,v.z]
        }
        const [u,y,depth]=project(h),[,bottom]=project(.08)
        const r=Math.max(14,(bottom-y)*.195)
        if(depth>1||depth<0||Math.abs(x-u)>r||z<y-6||z>bottom+4)continue
        if(d<weight){best=a;weight=d}
      }
    }
    if(best){this.choices.talk(best);return true}
    if(manual)this.toast('말을 걸고 싶은 사람을 가까이에서 바라보세요.')
    return false
  }
  updatePrompt(){
    this.candidates=this.pick()
    if(!this.candidates.some(o=>o.id===this.selected))this.selected=null
    const o=this.current()
    $('context').hidden=!o
    if(!o)return
    const action=nameFor(o)
    if($('action').textContent!==action)$('action').textContent=action
    $('switch').hidden=this.candidates.length<2
    $('jump').setAttribute('aria-label',this.ph.held?'내려놓기':this.stool?'일어나기':'점프')
  }
  current(){return this.candidates.find(o=>o.id===this.selected)||this.candidates[0]}
  cycle(){
    const o=this.current()
    if(!o)return
    const i=this.candidates.indexOf(o)
    this.selected=this.candidates[(i+1)%this.candidates.length].id
    this.updatePrompt()
  }
  use(){
    const ph=this.ph
    if(ph.ragdoll)return
    this.updatePrompt()
    const o=this.current()
    if(!o){this.toast('상점 입구나 이웃에게 조금 더 다가가세요.');return}
    this.selected=null
    switch(o.task){
      case 'enter': this.enter(o);break
      case 'exit': this.leave();break
      case 'swing': case 'sit': this.sit(o);break
      case 'stand': this.stand();break
      case 'serve': ph.ball();break
      case 'kick': ph.kick(o);break
      case 'carry': ph.hand(o);break
      case 'throw': ph.release(1);break
      case 'drop': ph.release(0);break
      case 'tree': this.shake(o);break
      case 'cat': this.cat.signal(this.player);break

      case 'order': case 'browse': this.choices.shop();break
      case 'bus': this.choices.bus(o);break
      case 'mail': this.choices.mail();break
      case 'borrow': this.choices.library();break
      case 'info': this.choices.info();break
      case 'hoops': this.choices.basket();break
      case 'snack': this.choices.shop();break
    }
    this.updatePrompt()
  }
  jump(){
    if(this.stool)this.stand()
    else if(this.ph.held)this.ph.release(0)
    else this.ph.jump()
    this.selected=null
  }
  ball(){
    if(this.ph.ragdoll)return
    if(this.stool)this.stand()
    if(this.ph.held)this.ph.release()
    else this.ph.ball()
    this.selected=null
  }
  bag(){if(!this.ph.ragdoll)this.choices.bag()}
  sit(o){
    const p=this.player
    if(this.ph.inAir)return
    this.stool={x:p.x,z:p.z}
    if(o.task==='swing'){this.stool.swing=o;p.swing=0}
    p.x=o.x;p.z=o.z;p.vx=p.vz=p.run=p.step=0
    p.pose=2;p.face=o.angle;p.yaw=Math.PI-o.angle
    p.pitch=p.first?.02:.15;p.camDist=undefined
    this.life.seat=o
    if(this.stool.swing)this.toast('앞뒤로 밀어 보세요. W와 S로 힘을 주고 E로 내려요.',3500)
    else this.toast('앉아서 잠깐 쉬어요. 움직이면 일어납니다.')
  }
  stand(){
    if(!this.stool)return
    const p=this.player
    p.go(this.stool.x,this.stool.z);p.pose=0;delete p.swing
    this.stool=null;this.life.seat=null
  }
  shake(o){
    this.clearLeaves()
    const snow=this.life.time===3
    const mat=new T.MeshBasicMaterial({color:snow?0xffffff:o.name==='벚나무'?0xffbfd3:0x9ec747,side:T.DoubleSide})
    const geo=new T.CircleGeometry(snow?.034:.052,5)
    const petals=new T.InstancedMesh(geo,mat,68)
    const state=Array.from({length:68},()=>[Math.random()*6.28,Math.random()*1.48,2.58+Math.random()*2.64,.73+Math.random()*.62])
    petals.position.set(o.x,this.world.height?.(o.x,o.z)||0,o.z);petals.frustumCulled=false
    this.world.outside.add(petals)
    this.leaves={petals,state,t:0,tmp:new T.Object3D()}
    const a=this.life.active.find(a=>dist(o,a)<1.5&&!a.cellar)
    if(a&&this.life.now>(a.treeUntil||0)){
      a.treeUntil=this.life.now+17;a.lookAt=o
      speak(a,snow?'어깨에 눈이 다 떨어졌네.':o.name==='벚나무'?'꽃잎이 눈처럼 내려요.':'머리에 잎사귀가 붙었네.',this.life.now)
    }
  }
  clearLeaves(){
    if(!this.leaves)return
    const m=this.leaves.petals
    m.removeFromParent();m.geometry.dispose();m.material.dispose();m.dispose()
    this.leaves=null
  }
  update(dt,elapsed,time,cars){
    const p=this.player
    p.boost=this.boostEnd>elapsed?1.28:1
    const local=this.life.update(p,dt,elapsed,time,this.vehicles)
    this.vehicles=this.room?[]:cars(p,dt,elapsed,local)
    this.ph.update(dt,this.vehicles,local)
    if(this.leaves){
      const {petals,state,tmp}=this.leaves,t=this.leaves.t+=dt
      for(const [i,[a,r,y,s]] of state.entries()){
        const h=Math.max(.127,y-t*s)
        tmp.position.set(Math.sin(a)*r+Math.min(t,3.3)*.36+.3*Math.sin(a+t*2),h,Math.cos(a)*r+.27*Math.cos(a+t*3.2))
        tmp.rotation.set(h<=.13?Math.PI/2:a+t*2.9,h<=.13?0:a+t*2,t+a)
        tmp.scale.set(1,1.6,1)
        tmp.updateMatrix();petals.setMatrixAt(i,tmp.matrix)
      }
      petals.instanceMatrix.needsUpdate=true
      if(t>5.48)this.clearLeaves()
    }
    return local
  }
  hud(){
    this.updatePrompt();this.updateGoal()
    const v=this.marker,now=this.life.now
    let i=0,other=null
    for(const a of this.life.active){
      if(i>=this.bubbles.length)break
      if(!a.said||a.speakUntil<now||a.cellar||dist(this.player,a)>10||!clear(this.player,a))continue
      v.set(a.x,(a.pose===2?1.66:2.09)*a.scale+(a.rise||0)+(this.world.height?.(a.x,a.z)||0),a.z).project(this.world.camera)
      if(v.z>1||v.z<0||Math.abs(v.x)>.79||v.y>.67||v.y<-.52)continue
      const x=clamp((1+v.x)*innerWidth/2,106,innerWidth-106),y=(1-v.y)*innerHeight/2
      if(other&&Math.abs(other.x-x)<210&&Math.abs(other.y-y)<58)continue
      const el=this.bubbles[i++]
      if(el.textContent!==a.said)el.textContent=a.said
      el.hidden=false;el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)'
      other={x,y}
    }
    while(i<this.bubbles.length)this.bubbles[i++].hidden=true
  }
}

