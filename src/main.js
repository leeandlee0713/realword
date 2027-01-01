import {animateSwings} from './swing.js'
import {mark} from './startup.js'
import {landOnSpan} from './overpass.js'
import map from '../data/geumgok.json'
import {Interaction} from './interact.js'
import {slidingDoors} from './storefront.js'
import {CatWalk} from './catWalk.js'
import {drive} from './cadence.js'
import {bikeObstacles} from './bikes.js'
import {outdoorFurniture} from './furniture.js'
import {shopFixtures} from './shopFixtures.js'
import {createRenderer,times} from './renderer.js'
import {ground} from './ground.js'
import {buildings} from './buildings.js'
import {streets} from './streets.js'
import {people} from './people.js'
import {traffic} from './traffic.js'
import {Walker,places} from './motion.js'
import {Barriers,clamp} from './space.js'
import {icon,setIcons} from './icons.js'
import {makeMap,drawCompass,nearest} from './map.js'
import {directory} from './directory.js'
const $=id=>document.getElementById(id)
const canvas=$('view'),hud=$('hud')
const next=()=>new Promise(resolve=>{
  const id=setTimeout(resolve,155)
  requestAnimationFrame(()=>{clearTimeout(id);resolve()})
})
const progress=async(text,n)=>{
  $('loadText').textContent=text
  $('loadValue').textContent=n+'%'
  document.querySelector('.line i').style.width=n+'%'
  await next()
}
function fail(e){
  console.error(e)
  $('loading').classList.remove('done')
  $('loading').hidden=false;$('retry').hidden=false
  $('loadValue').hidden=true;document.querySelector('.line').hidden=true
  $('loadText').textContent='3D 화면을 시작하지 못했습니다. WebGL 2가 켜진 최신 브라우저에서 다시 열어주세요.'
}
$('retry').onclick=()=>location.reload()
setIcons()
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost')})
async function start(){
  await progress('금곡동 지도를 펼치고 있어요',18)
  mark('init')
  const world=await createRenderer(canvas,map)
  const barriers=new Barriers(map),player=new Walker(barriers)
  bikeObstacles(barriers)
  outdoorFurniture(barriers,map)
  shopFixtures(barriers,map)
  mark('collision')
  await progress('건물과 산책로를 그리는 중이에요',38)
  ground(world,map)
  mark('ground')
  const blocks=buildings(world,map)
  await progress('상점과 가로수를 배치하고 있어요',64)
  const street=streets(world,map)
  const cars=traffic(world,map)
  mark('street')
  world.group()
  const crowd=people(world)
  const swingStep=animateSwings(world)
  mark('crowd')
  await progress('동네 사람들을 만나러 가는 중이에요',86)
  const keys=new Set(),stick=[0,0]
  let camGrab,joyGrab,photo=false,hide=false,time=4,elapsed=0,quality=1,toastTimer,lastFrame=0,lastUpdate=-1,lastMap=-1,lastLabel=-1
  const limited=matchMedia('(prefers-reduced-motion:reduce)').matches
  const dialogs=[...document.querySelectorAll('dialog')]
  const locked=()=>document.pointerLockElement===canvas
  const modal=()=>document.querySelector('dialog[open]')
  function unlock(){if(locked())document.exitPointerLock()}
  function toast(text,duration=2300){
    clearTimeout(toastTimer)
    const el=$('toast');el.textContent=text;el.classList.add('show')
    toastTimer=setTimeout(()=>el.classList.remove('show'),duration)
  }
  const c=new Interaction({world,player,map,barriers,toast,close,unlock,resetKeys,travel,showMap,setPhoto,redraw:()=>{lastUpdate=lastMap=lastLabel=-1}})
  world.group(world.outside)
  const shopDoors=slidingDoors(world,c.doors)
  const cat=new CatWalk(world)
  mark('services')
  c.cat=cat
  c.life.cat=cat.center
  function catMode(enabled){
    if(enabled && (c.room||c.ph.ragdoll)){
      toast(c.room?'밖으로 나가면 길고양이를 볼 수 있어요.':'일어선 뒤 고양이를 따라갈 수 있어요.')
      return
    }
    unlock();close()
    if(enabled)c.stand()
    player.vx=player.vz=0
    cat.set(enabled)
    world.camera.near=enabled?.032:.14
    hud.classList.toggle('cat',enabled)
    $('watchCat').setAttribute('aria-pressed',String(enabled))
    $('watchCat').title=enabled?'산책으로 돌아가기 (C)':'길고양이 따라가기 (C)'
    $('watchCat').setAttribute('aria-label',$('watchCat').title)
    $('reticle').hidden=enabled||!player.first
    lastUpdate=lastMap=lastLabel=c.life.last=-99
  }
  $('watchCat').onclick=()=>catMode(!cat.active)
  const windowPeople=[]
  world.group()
  const atlas=makeMap(map,player,travel,{c,viewMode,plans:directory(map)})
  const diagnostics=document.createElement('output')
  diagnostics.id='stats'
  diagnostics.hidden=!new URLSearchParams(location.search).has('stats')
  $('stage').appendChild(diagnostics)
  mark('map')
  let count=0,lastSample=performance.now()
  let cpu=0,paint=0,sample=0,slow=0
  const probe=()=>{
    const now=performance.now()
    const dt=now-sample
    sample=now
    return dt
  }
  function resetKeys(){
    keys.clear();camGrab=null;joyGrab=null;stick[0]=stick[1]=0
    $('stick').firstElementChild.style.transform=''
  }
  function close(){
    $('skyMenu').hidden=true;$('time').setAttribute('aria-expanded','false')
    for(const d of dialogs)if(d.open)d.close()
    resetKeys()
  }
  function showMap(){if(cat.active)catMode(false);unlock();close();atlas.open(c.room?c.back:null)}
  function travel(place){
    if(cat.active)catMode(false)
    close();c.beforeTravel()
    if(!player.go(...place.slice(1,4))){toast('이동할 공간을 찾지 못했어요.');return}
    if(place[6]===true)landOnSpan(player)
    if(place.length>5&&Number.isFinite(place[5]))player.pitch=place[5]
    c.boxes()
    lastUpdate=lastMap=lastLabel=-1
    player.camDist=undefined;world.setTime(time,true)
    toast(place[0])
  }
  function viewMode(){
    if(cat.active){catMode(false);return}
    player.toggle()
    $('mode').textContent=player.first?'1인칭':'3인칭'
    $('camIcon').innerHTML=icon(player.first?'first':'third')
    $('reticle').hidden=!player.first&&!locked()
  }
  function weather(n){
    time=n;world.setTime(n);close()
    $('skyIcon').innerHTML=icon(['sun','sunset','moon','snow','dusk'][n])
    $('hour').textContent=times[n].hour
    Array.from($('skyMenu').children).forEach((el,i)=>el.classList.toggle('active',n===i))
    toast(times[n].name)
  }
  function setPhoto(value){
    photo=value;unlock();hide=false;hud.hidden=value;$('photo').hidden=!value;close()
    world.photographic(value)
    lastUpdate=-1
  }
  function shot(){
    world.render(cat.active?cat.center:player,0,elapsed,0)
    const c=document.createElement('canvas')
    c.width=canvas.width;c.height=canvas.height
    const ctx=c.getContext('2d')
    ctx.drawImage(canvas,0,0)
    ctx.font='13px Arial';ctx.fillStyle='#152633ad';ctx.fillRect(0,c.height-25,228,25);ctx.fillStyle='#fff'
    ctx.fillText('© OpenStreetMap contributors',11,c.height-8)
    const a=document.createElement('a')
    a.href=c.toDataURL('image/jpeg',.95);a.download='금곡동-'+Date.now()+'.jpg';a.click()
    setPhoto(false);toast('산책 사진을 저장했어요')
  }
  $('capture').onclick=()=>setPhoto(true)
  $('closePhoto').onclick=()=>setPhoto(false)
  $('snap').onclick=shot
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}
    catch{toast('이 브라우저에서는 전체 화면을 지원하지 않아요')}
  }
  if(!document.fullscreenEnabled)$('full').hidden=true
  $('cam').onclick=viewMode
  $('sprint').onclick=()=>$('sprint').setAttribute('aria-pressed',String($('sprint').getAttribute('aria-pressed')!=='true'))
  $('mini').onclick=$('location').onclick=showMap
  $('auto').onchange=e=>player.auto=e.target.checked
  $('quality').onchange=e=>{quality=Number(e.target.value);world.setQuality(quality);lastUpdate=-1}
  $('reset').onclick=()=>travel(places[0])
  $('help').onclick=()=>{close();unlock();$('helpPanel').showModal()}
  $('time').onclick=()=>{
    const menu=$('skyMenu')
    menu.hidden=!menu.hidden;$('time').setAttribute('aria-expanded',String(!menu.hidden))
  }
  times.forEach((t,i)=>{
    const btn=document.createElement('button')
    btn.innerHTML=icon(['sun','sunset','moon','snow','dusk'][i])+t.name+'<small>'+t.hour+'</small>'
    btn.classList.toggle('active',i===time)
    btn.onclick=()=>weather(i)
    $('skyMenu').appendChild(btn)
  })
  for(const d of dialogs){
    d.querySelector('.close').onclick=close
    d.addEventListener('close',()=>{lastFrame=0;lastSample=performance.now();cpu=paint=slow=count=0;resetKeys()})
    d.onpointerdown=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
  }
  const handled=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyR','ShiftLeft','ShiftRight'])
  document.addEventListener('keydown',e=>{
    const k=e.code
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(modal()){
      if(e.target===$('address')||e.isComposing)return
      if(e.repeat)return
      if($('interaction').open){
        if(/Digit[1-9]/.test(k))c.choices.select(Number(k.slice(-1))-1)
        if(k==='KeyI')close()
      }
      if(k==='KeyM'&&$('mapPanel').open)close()
      else if(/Digit[1-9]/.test(k)&&$('mapPanel').open)travel(places[Number(k.slice(-1))-1])
      return
    }
    if(!e.repeat&&k==='KeyC'){catMode(!cat.active);return}
    if(cat.active && k==='Escape'&&!photo&&!hide){catMode(false);return}
    if(cat.active&&(k==='KeyG'||k==='KeyE')){if(!e.repeat)cat.signal(player);return}
    if(cat.active && (k.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD','KeyI','KeyB','Space'].includes(k)))catMode(false)
    if(cat.active&&k==='Tab')return
    if(k==='Tab'&&!photo&&c.candidates.length>1){e.preventDefault();if(!e.repeat)c.cycle();return}
    if(handled.has(k)){e.preventDefault();keys.add(k);return}
    if(e.repeat)return
    if(k==='Escape'){if(photo||hide)setPhoto(false);close();unlock()}
    if(!photo){
      if(k==='KeyE')c.use()
      if(k==='KeyG')c.greet()
      if(k==='KeyI')c.bag()
      if(k==='KeyB')c.ball()
      if(k==='KeyX')c.leave()
      if(k==='Space'){e.preventDefault();c.jump()}
      if(k==='Backquote'){diagnostics.hidden=!diagnostics.hidden}
    }
    if(k==='KeyV')viewMode()
    if(k==='KeyT')weather((time+1)%times.length)
    if(k==='KeyM'&&!photo){e.preventDefault();showMap()}
    if(k==='KeyF')$('full').click()
    if(k==='KeyP')setPhoto(!photo)
    if(k==='Enter'&&photo)shot()
    if(k==='KeyH'&&!photo){hide=!hide;hud.hidden=hide}
    if(k==='Slash'||k==='F1'){e.preventDefault();$('help').click()}
  })
  document.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',resetKeys)
  document.addEventListener('visibilitychange',()=>{resetKeys();lastFrame=0})
  function aim(x,y,m){
    const gain=m*Number($('sensitivity').value)
    if(cat.active)cat.turn(x*gain,y*gain)
    else player.look(x*gain,y*gain)
  }
  document.addEventListener('mousemove',e=>{if(locked()&&!modal())aim(e.movementX,e.movementY,.0023)})
  document.addEventListener('pointerlockchange',()=>{
    $('reticle').hidden=cat.active||!player.first&&!locked()
    if(locked())toast('Esc를 누르면 마우스가 풀려요',1600)
  })
  document.addEventListener('pointerlockerror',()=>toast('화면을 드래그해서 둘러보세요'))
  canvas.onpointerdown=e=>{
    if(locked()||camGrab||e.button!==0)return
    if(!$('skyMenu').hidden){close();return}
    canvas.setPointerCapture(e.pointerId)
    camGrab={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
  }
  canvas.onpointermove=e=>{
    if(locked()||!camGrab||e.pointerId!==camGrab.id)return
    const dx=e.clientX-camGrab.x,dy=e.clientY-camGrab.y
    camGrab.d+=Math.hypot(dx,dy)
    if(camGrab.d>3)aim(dx,dy,e.pointerType==='touch'?.0053:.0041)
    camGrab.x=e.clientX;camGrab.y=e.clientY
  }
  canvas.onpointerup=async e=>{
    if(camGrab?.id!==e.pointerId)return
    const grab=camGrab;camGrab=null
    if(grab.d<5&&!c.room&&!locked()&&!c.ph.ragdoll&&(cat.active||
      Math.hypot(player.x-cat.center.x,player.z-cat.center.z)<=cat.center.radius)){
      const rect=canvas.getBoundingClientRect()
      const u=(e.clientX-rect.left)/rect.width*2-1,v=1-(e.clientY-rect.top)/rect.height*2
      if(cat.tapped(world.camera,u,v)){cat.signal(player);return}
    }
    if(cat.active)return
    if(grab.d<5&&!photo&&!locked()&&c.greet(e.clientX,e.clientY))return
    if(grab.d<4&&e.pointerType==='mouse'&&!photo&&!locked()){
      try{await canvas.requestPointerLock()}catch{toast('마우스를 드래그해서 둘러보세요')}
    }
  }
  canvas.onpointercancel=()=>{camGrab=null}
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(cat.active)cat.zoom=clamp(cat.zoom+e.deltaY*.00091,.947,2.48)
    else player.zoom=clamp(player.zoom+e.deltaY*.003,2.53,8)
  },{passive:false})
  function joystick(e){
    if(e.pointerId!==joyGrab)return
    const rect=$('stick').getBoundingClientRect(),x=e.clientX-rect.left-rect.width*.5,y=e.clientY-rect.top-rect.height*.5
    const l=Math.max(rect.width*.31,Math.hypot(x,y))
    stick[0]=x/l;stick[1]=-y/l
    $('stick').firstElementChild.style.transform='translate('+stick[0]*32+'px,'+(-stick[1]*32)+'px)'
  }
  $('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);joyGrab=e.pointerId;joystick(e)}
  $('stick').onpointermove=joystick
  $('stick').onpointerup=$('stick').onpointercancel=e=>{if(e.pointerId===joyGrab){joyGrab=null;stick.fill(0);$('stick').firstElementChild.style.transform=''}}
  const key=(...a)=>Number(a.some(s=>keys.has(s)))
  const query=new URLSearchParams(location.search)
  if(query.has('cat'))catMode(true)
  else{
    if(time!==0)weather(0)
    world.setTime(0,true)
    if(!atlas.land(query))player.pitch=.095
  }
  let starts=0
  function frame(now,fallback=false){
    if(starts===0)mark('frame1');else if(starts===1)mark('frame2')
    if(!diagnostics.hidden)probe()
    const wall=lastFrame?(now-lastFrame)/1000:0,dt=clamp(wall,0,.167)
    lastFrame=now
    elapsed+=dt
    const fast=key('ShiftLeft','ShiftRight')||$('sprint').getAttribute('aria-pressed')==='true'
    const fwd=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+stick[1]
    const strafe=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stick[0]
    if(c.stool&&(c.stool.swing?Math.abs(strafe)>.49:Math.hypot(strafe,fwd)>.1))c.stand()
    swingStep(dt,fwd,c)
    const turn=key('KeyR')-key('KeyQ')
    const center=cat.step(dt,player)
    const focus=cat.active?center:player
    if(cat.active&&turn)cat.turn(turn*dt*1.7,0)
    let d=0
    if(!cat.active&&!c.ph.ragdoll&&!c.stool){
      const count=dt>.081?Math.ceil(dt/.055):1
      for(let j=0;j<count;j++)d+=player.stepInput(dt/count,strafe,fwd,turn,fast,locked())
    }
    if(!cat.active&&c.stool&&turn)player.look(turn*dt*1.98,0)
    let agents
    if(cat.active){
      agents=c.life.update(focus,dt,elapsed,time,c.vehicles)
      c.vehicles=cars(focus,dt,elapsed,agents)
    }else agents=c.update(dt,elapsed,time,cars)
    if(!c.room){
      windowPeople.length=0
      const through=shopDoors(focus,dt,agents,c.life,windowPeople)
      if(!cat.active&&through&&!c.ph.ragdoll&&!c.ph.held&&!c.stool&&!photo&&elapsed>(c.unlockDoor||0)){
        c.enter(through);agents=c.life.active
      }
    }else if(Math.abs(player.x)<1&&player.z>c.room.len-.56&&player.vz>.55&&!c.ph.held&&!photo){
      c.leave();agents=[]
    }
    if(Math.hypot(strafe,fwd)>.1&&dt>.01&&d<.0001&&elapsed-player.lastLimit>6){
      if(map.extent.some((a,i)=>Math.abs(a-(i%2?player.z:player.x))<1)){
        toast('산책 구역 끝이에요. M으로 다른 장소를 골라보세요.');player.lastLimit=elapsed
      }
    }
    const first=cat.active||player.camera(world.camera,dt,limited)
    if(cat.active)cat.camera(world.camera,barriers)
    else c.ph.camera(world.camera)
    world.camera.position.y+=world.height(focus.x,focus.z)+(focus.rise||0)
    if(!cat.active&&!c.room&&!first){
      const pos=world.camera.position
      pos.y=Math.max(pos.y,world.height(pos.x,pos.z)+.235)
    }
    if(!c.room&&(elapsed-lastUpdate>.41 || lastUpdate<0)){
      world.group(world.outside)
      blocks(focus.x,focus.z,world.lite);street(focus.x,focus.z,world.lite);lastUpdate=elapsed
      world.group()
    }
    const visible=!c.room&&windowPeople.length?agents.concat(windowPeople):agents
    crowd(focus,visible,first||!!c.ph.ragdoll,world.lite,c.room)
    if(!diagnostics.hidden)cpu+=probe()
    if(!starts)mark('objects')
    world.render(focus,dt,elapsed,wall)
    if(starts++===0)mark('draw')
    if(hud.classList.contains('economy')!==world.lite)hud.classList.toggle('economy',world.lite)
    if(!diagnostics.hidden){
      count++
      paint+=probe()
      if(wall>.85)slow++
      if(now-lastSample>980){
        const {calls,triangles}=world.renderer.info.render
        diagnostics.textContent=Math.round(count*1000/(now-lastSample))+(fallback?' Hz (보조)':' fps')+(world.lite?' L':'')+'  ·  '+calls+' draws  ·  '+Math.round(triangles/1000)+'k tris  ·  '+canvas.width+'×'+canvas.height+'  ·  '+player.x.toFixed(1)+', '+player.z.toFixed(1)+'  ·  '+agents.length+'명'+
          ' · '+(cpu/count).toFixed(1)+' + '+(paint/count).toFixed(1)+'ms · '+(document.hasFocus()?'화면':'배경')+(slow?' · '+slow+' 지연':'')
        cpu=paint=slow=0
        count=0;lastSample=now
      }
    }
    if(!cat.active&&(elapsed-lastMap>.06||lastMap<0)){
      if(!c.room)atlas.render()
      drawCompass(player.yaw)
      c.hud()
      hud.classList.toggle('moving',player.step>.34)
      lastMap=elapsed
    }
    if(elapsed-lastLabel>.4){
      $('nearby').textContent=cat.active?'금곡로 · 길고양이':c.room?c.room.door.name:nearest(map,player)
      lastLabel=elapsed
    }
  }
  await progress('거리의 빛과 그림자를 맞추고 있어요',95)
  await world.ready
  mark('ready')
  $('loadValue').textContent='100%'
  document.querySelector('.line i').style.width='100%'
  drive(frame,modal)
  $('loading').classList.add('done')
  setTimeout(()=>$('loading').hidden=true,520)
}
start().catch(fail)

