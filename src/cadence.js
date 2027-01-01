// Some browsers keep a focused, visible tab on the compositor's one-second
// idle cadence. A timer can keep movement responsive until presentation
// catches up. Never run that timer while hidden, paused, unfocused or idle.
export class Cadence{
  lastRAF=-Infinity
  lastFrame=-Infinity
  fallback=false
  accept(t,paint,active){
    const gap=t-this.lastRAF
    if(paint)this.lastRAF=t
    if(!active){this.fallback=false;this.lastFrame=-Infinity;return false}
    if(paint&&gap<180)this.fallback=false
    if(!paint&&gap>86)this.fallback=true
    if(!paint&&!this.fallback)return false
    if(t-this.lastFrame<(this.fallback?23:0))return false
    this.lastFrame=t
    return true
  }
}

export function drive(frame,paused){
  const clock=new Cadence()
  let lastAction=performance.now(),timer
  const wake=()=>{lastAction=performance.now()}
  for(const name of ['keydown','pointerdown','pointermove','focus','wheel','visibilitychange']){
    window.addEventListener(name,wake,{passive:true})
  }
  const pulse=paint=>{
    const now=performance.now()
    const active=!document.hidden&&!paused()
    const idle=now-lastAction
    if(!document.hasFocus()&&idle>6300&&now-clock.lastFrame<216)return
    if(!paint&&(!document.hasFocus()||idle>60000))return
    if(clock.accept(now,paint,active))frame(now,clock.fallback)
  }
  function display(){
    pulse(true)
    requestAnimationFrame(display)
  }
  function monitor(){
    if(document.hidden)return
    pulse(false)
    const recent=performance.now()-lastAction<10500
    timer=setTimeout(monitor,clock.fallback&&document.hasFocus()&&recent?24:recent?68:186)
  }
  document.addEventListener('visibilitychange',()=>{
    wake()
    clearTimeout(timer)
    clock.accept(performance.now(),true,false)
    if(!document.hidden)timer=setTimeout(monitor,240)
  })
  display()
  if(!document.hidden)timer=setTimeout(monitor,240)
}
