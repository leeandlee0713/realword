import * as T from 'three'
import {Frame,MeshData,origin} from './mesh.js'
import {clamp} from './space.js'

export const garden=origin.move(379,-238,-Math.PI/8)
export const rack=garden.move(22.12,-1.6,.157)
const height=2.84,arm=2.369
export const swings=[-.993,.993].map((a,i)=>{
  const f=rack.move(a,0)
  return {id:'play-swing-'+i,task:'swing',kind:'swing',angle:-Math.atan2(f.v,f.u),
    name:'그네 타기',x:f.x,z:f.z,radius:1.98,f}
})
export const swingExit={id:'dismount',task:'stand',name:'그네에서 내리기'}

// A damped nonlinear pendulum. Keeping a key down is a constant push,
// while pushing in time with the return stroke increases the amplitude.
export function pump(state,dt,input,rider){
  const steps=Math.max(1,Math.ceil(dt*120)),t=dt/steps
  const drag=rider?.213:.412
  for(let j=0;j<steps;j++){
    let {speed,angle}=state
    const limit=Math.max(0,1-(Math.abs(angle)/.862)**5)
    speed+=t*(-9.81/arm*Math.sin(angle)-speed*drag+1.28*input*limit)
    // Limit the energy, conserving the speed through the bottom of the arc.
    const maximum=Math.sqrt(Math.max(0,19.62/arm*(Math.cos(angle)-Math.cos(.961))))
    state.speed=clamp(speed,-maximum,maximum)
    state.angle=clamp(angle+state.speed*t,-.963,.963)
    if(Math.abs(state.angle)>.96)state.speed=-Math.sign(state.angle)*.135
  }
  if(!rider&&Math.abs(state.speed)+Math.abs(state.angle)<.003)state.angle=state.speed=0
  return state
}
export function rideSwing(player,seat,state){
  const z=arm*Math.sin(state.angle)
  player.x=seat.x+z*Math.sin(seat.angle)
  player.z=seat.z+z*Math.cos(seat.angle)
  player.rise=arm*(1-Math.cos(state.angle))
  player.swing=state.angle
  player.face=seat.angle
}

function chair(){
  const m=new MeshData(),f=origin
  m.box(f,0,-arm-.04,0,.512,.072,.253,0x2c3539)
  m.box(f,0,-arm+.025,0,.481,.018,.24,0x52625c)
  for(const s of [-1,1]){
    const x=s*.235
    m.beam([x,-arm,.091],[x,-arm+.267,0],.018,0x6b7974)
    m.beam([x,-arm,-.091],[x,-arm+.267,0],.018,0x6b7974)
    m.beam([x,-arm+.26,0],[x,0,0],.012,0x4a5456)
    for(let j=0;j<30;j++){
      const y=-arm+.29+.069*j
      m.beam([x-.009,y-.018,0],[x+.009,y+.018,0],.015,j<14?0x84958e:0xc6c7bc,.013,5)
    }
    m.beam([x,-arm+.5,0],[x,-arm+.922,0],.024,0x266975)
    m.box(f,x,-.062,0,.061,.109,.083,0x2f3f41)
  }
  return m.geometry()
}
export function animateSwings(world){
  const geo=chair()
  const seats=swings.map(o=>{
    const mesh=world.add(new T.Mesh(geo,world.materials.base))
    mesh.rotation.order='YXZ'
    mesh.rotation.y=o.angle
    mesh.position.set(o.x,height+(world.height?.(o.x,o.z)||0),o.z)
    return {mesh,o,angle:0,speed:0,occupied:false}
  })
  return (dt,input,c)=>{
    for(const state of seats){
      const {o,mesh}=state
      const riding=c.stool?.swing===o
      if(!state.occupied&&riding&&Math.abs(state.speed)+Math.abs(state.angle)<.2)
        state.speed=.58
      state.occupied=riding
      mesh.visible=!c.room
      if(!riding&&!state.angle&&!state.speed)continue
      pump(state,dt,riding?input:0,riding)
      mesh.rotation.x=-state.angle
      if(riding)rideSwing(c.player,o,state)
    }
  }
}

