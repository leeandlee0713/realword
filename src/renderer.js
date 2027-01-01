import {mark} from './startup.js'
import * as T from 'three'
import balconyArt from '../data/balconies.webp'
import rearArt from '../data/rear.webp'
import {AutoDetail} from './performance.js'
import {lightField} from './lighting.js'
import {makeAtlas} from './art.js'
import portraits from '../data/residents.webp'
import treeArt from '../data/branches.webp'
import {makeRetailAtlas} from './retailArt.js'
import {makeDirectoryAtlas,makeBoardAtlas} from './localArt.js'
import {bakedTextures} from './baked.js'
import {vertex,fragment,depth,skyV,skyF} from './shaders.js'
import {random,clamp} from './space.js'
import {waterView} from './water.js'
import {elevation,drape,subdivide,profile} from './terrain.js'
const vec=(...a)=>new T.Vector3(...a)
export const times=[
  {name:'낮',hour:'14:20',sunVector:[.29,.84,.52],ambient:[.594,.675,.748],direct:[.592,.512,.412],zenith:[.292,.532,.769],haze:[.818,.874,.918],night:0,snow:0},
  {name:'노을',hour:'18:10',sunVector:[-.73,.27,.42],ambient:[.68,.60,.65],direct:[.82,.47,.20],zenith:[.36,.46,.77],haze:[1.,.74,.55],night:.31,snow:0},
  {name:'밤',hour:'21:30',sunVector:[-.8,.44,-.4],ambient:[.26,.31,.45],direct:[.09,.13,.24],zenith:[.024,.046,.139],haze:[.16,.22,.36],night:1,snow:0},
  {name:'눈 오는 밤',hour:'20:40',sunVector:[.15,.64,.56],ambient:[.35,.4,.53],direct:[.165,.15,.16],zenith:[.125,.14,.255],haze:[.55,.56,.68],night:1,snow:1},
  {name:'해질녘 골목',hour:'19:15',sunVector:[-.52,.63,-.46],ambient:[.326,.437,.558],direct:[.178,.179,.19],zenith:[.05,.108,.161],haze:[.255,.327,.392],night:.82,snow:0,dusk:1}
]
export async function createRenderer(canvas,map){
  const multisample=new URLSearchParams(location.search).get('msaa')
  const aa=multisample?multisample==='1':!(navigator.hardwareConcurrency<=8||navigator.deviceMemory<=4)
  const renderer=new T.WebGLRenderer({canvas,antialias:aa,alpha:false,powerPreference:'high-performance'})
  renderer.info.autoReset=false
  mark('gl')
  const scene=new T.Scene(),outside=new T.Group(),inside=new T.Group(),camera=new T.PerspectiveCamera(57,1,.14,880)
  scene.add(outside,inside)
  inside.visible=false
  let targetGroup=outside
  camera.rotation.order='YXZ'
  const loader=new T.TextureLoader()
  const [streetTextures,stores,letteringTexture,boardTexture]=BAKED_TEXTURES?bakedTextures():[makeAtlas(map),makeRetailAtlas(),makeDirectoryAtlas(map),makeBoardAtlas(map)]
  const textures=Promise.all([streetTextures,stores,loader.loadAsync(portraits),loader.loadAsync(balconyArt),loader.loadAsync(rearArt),letteringTexture,loader.loadAsync(treeArt),boardTexture])
  const shadowCamera=new T.OrthographicCamera(-49,49,49,-49,.15,260)
  shadowCamera.layers.set(1)
  const small=matchMedia('(pointer:coarse)').matches
  const queues=[],frustum=new T.Frustum(),camMatrix=new T.Matrix4()
  const moverCamera=new T.OrthographicCamera(-18,18,18,-18,.15,260)
  moverCamera.layers.set(2)
  function shadowMap(size){
    const depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
    depthTexture.minFilter=depthTexture.magFilter=T.LinearFilter
    depthTexture.compareFunction=T.LessEqualCompare
    return new T.WebGLRenderTarget(size,size,{depthTexture,depthBuffer:true})
  }
  const target=shadowMap(small?1024:2048),mobile=shadowMap(small?512:768)
  const uniforms={atlas:{value:null},shadows:{value:target.depthTexture},movingShadows:{value:mobile.depthTexture},lightMatrix:{value:new T.Matrix4()},movingMatrix:{value:new T.Matrix4()},clockTime:{value:0},quality:{value:1},indoors:{value:0}}
  uniforms.retail={value:null}
  uniforms.boughs={value:null}
  uniforms.clockHands={value:new T.Vector2()}
  uniforms.localSigns={value:null}
  uniforms.surveyBoards={value:null}
  uniforms.faces={value:null}
  uniforms.balconies={value:null};uniforms.rearWindows={value:null}
  const lighting=lightField(map)
  mark('pool')
  uniforms.pools={value:lighting.tex}
  uniforms.poolUV={value:lighting.uv}
  uniforms.dusk={value:0}
  const ridges=new T.DataTexture(new Uint8Array(512*4),512,1)
  ridges.magFilter=ridges.minFilter=T.LinearFilter
  ridges.wrapS=T.RepeatWrapping
  uniforms.ridges={value:ridges}
  let lastX=Infinity,lastZ=Infinity
  function height(x,z,slope){
    if(outside.visible)return elevation(x,z,slope)
    if(slope){slope.x=0;slope.z=0}
    return 0
  }
  for(const k of ['sunVector','ambient','direct','zenith','haze'])uniforms[k]={value:vec()}
  for(const k of ['night','snow'])uniforms[k]={value:0}
  const angles=times.map(t=>{
    const [hour,minute]=t.hour.split(':').map(Number)
    return new T.Vector2((hour+minute/60)*Math.PI/6,minute*Math.PI/30)
  })
  const auto=new AutoDetail(small)
  let weather=0,shadowAge=99,quality=1,transition=0,photo=false
  function tune(){
    const capture=photo||quality===2
    uniforms.quality.value=capture?2:quality===0?0:auto.shadows
    camera.far=capture?880:quality===0?412:auto.horizon
  }
  function setTime(t,immediate=false){
    weather=t
    if(immediate){transition=0;updateTime(1)}
    else transition=1.36
    shadowAge=99
  }
  function updateTime(rate){
    const time=times[weather]
    uniforms.clockHands.value.copy(angles[weather])
    for(const k of ['sunVector','ambient','direct','zenith','haze']){
      const v=vec(...time[k])
      if(k==='sunVector')v.normalize()
      uniforms[k].value.lerp(v,rate)
    }
    uniforms.sunVector.value.normalize()
    for(const k of ['night','snow'])uniforms[k].value+=(time[k]-uniforms[k].value)*rate
    uniforms.dusk.value+=((time.dusk||0)-uniforms.dusk.value)*rate
  }
  setTime(4,true)
  const mat=(config)=>new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,...config})
  const materials={
    base:mat({}), person:mat({defines:{WALK:1}}),
    prop:mat({defines:{PROP:1}}),
    drive:mat({defines:{DRIVE:1}}),
    glass:mat({defines:{OVERLAY:1},transparent:true,depthWrite:false,forceSinglePass:true}),
    shade:mat({defines:{OVERLAY:1},transparent:true,depthWrite:false,forceSinglePass:true}),
    halo:mat({defines:{OVERLAY:1},transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true}),
    depth:mat({defines:{ZONLY:1},fragmentShader:depth,colorWrite:false,uniforms:{boughs:uniforms.boughs,atlas:uniforms.atlas,localSigns:uniforms.localSigns,surveyBoards:uniforms.surveyBoards,retail:uniforms.retail,clockTime:uniforms.clockTime}}),
  }
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),mat({vertexShader:skyV,fragmentShader:skyF,depthWrite:false,side:T.BackSide}))
  sky.frustumCulled=false;sky.renderOrder=100; scene.add(sky)
  sky.layers.enable(3)
  const reflectWater=waterView(map.water,uniforms,small)
  const rng=random(8821)
  const g=new T.BufferGeometry(),particles=[]
  for(let i=0;i<3500;i++)particles.push(rng(),rng(),rng())
  g.setAttribute('position',new T.Float32BufferAttribute(particles,3))
  const flakes=new T.Points(g,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform float clockTime;uniform float snow;varying float a;
      void main(){
        vec3 o=position*vec3(30.,17.,30.);
        o.y-=clockTime*(.95+position.z*.72);
        o.x+=sin(clockTime+o.z)*.61+clockTime*.09;
        vec3 q=mod(o-cameraPosition,vec3(30.,17.,30.))-vec3(15.,5.,15.);
        float d=length(q);
        gl_Position=projectionMatrix*viewMatrix*vec4(q+cameraPosition,1.);
        gl_PointSize=clamp(26./d,1.45,12.);
        a=snow*smoothstep(.3,2.,d)*(1.-smoothstep(9.,15.,d));
      }`,
    fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.98,.99,1.,a*(1.-smoothstep(.17,.5,length(gl_PointCoord-.5))));}`
  }))
  flakes.frustumCulled=false;flakes.renderOrder=200;scene.add(flakes)
  // Begin linking both static and instanced programs while the image banks
  // decode and the simulation constructs its geometry. No placeholder draws.
  const warmup=new T.Group(),preview=new T.PlaneGeometry(1,1)
  for(const material of Object.values(materials)){
    if(material!==materials.base)warmup.add(new T.InstancedMesh(preview,material,1))
    if([materials.base,materials.glass,materials.shade,materials.depth].includes(material))warmup.add(new T.Mesh(preview,material))
  }
  scene.add(warmup)
  const ready=renderer.compileAsync(scene,camera).finally(()=>{
    mark('linked')
    for(const mesh of warmup.children)if(mesh.isInstancedMesh)mesh.dispose()
    preview.dispose()
  })
  warmup.removeFromParent()
  mark('compile')
  const [atlas,retail,faces,balconies,rearWindows,lettering,branches,surveyBoards]=await textures
  mark('textures')
  uniforms.localSigns.value=lettering
  uniforms.surveyBoards.value=surveyBoards
  branches.flipY=false
  branches.anisotropy=2
  uniforms.boughs.value=branches
  for(const tex of [balconies,rearWindows]){
    tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2
    tex.needsUpdate=true
  }
  uniforms.balconies.value=balconies;uniforms.rearWindows.value=rearWindows
  faces.flipY=false;faces.anisotropy=2
  uniforms.atlas.value=atlas;uniforms.retail.value=retail;uniforms.faces.value=faces
  let w=0,h=0
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    camera.aspect=w/Math.max(h,1)
    tune()
    camera.updateProjectionMatrix()
    const strong=photo||quality===2
    const cap=strong?4200000:quality===0?365000:1760000
    const ratio=strong||quality===0?1:auto.scale
    const zoom=strong?Math.min(2,Math.max(1.45,devicePixelRatio)):Math.min(1.5,devicePixelRatio)
    renderer.setPixelRatio(Math.max(.316,Math.min(zoom,Math.sqrt(cap/w/h))*ratio))
    renderer.setSize(w,h,false)
  }
  resize()
  function setQuality(v){
    quality=v
    shadowAge=99
    resize()
  }
  function photographic(enable){
    if(photo===enable)return
    photo=enable
    shadowAge=99;resize()
  }
  function add(mesh,shadow=true){
    if(shadow)mesh.layers.enable(targetGroup===scene?2:1)
    targetGroup.add(mesh)
    return mesh
  }
  function mesh(data,shadow=true,material=materials.base){
    if(!data.indices.length)return
    if(targetGroup===outside&&!data.datum)drape(data)
    return add(new T.Mesh(data.geometry(),material),shadow)
  }
  // Share vertex buffers and bind one small index buffer per spatial cell.
  // Distant streets no longer have to be transformed on every camera pass.
  function tiles(data,shadow=true,size=224){
    if(targetGroup===outside&&!data.datum){
      if(!shadow||size===224&&data.isViaduct)subdivide(data)
      drape(data)
    }
    const shared=data.geometry(),buckets=new Map(),v=new T.Vector3()
    const pos=shared.attributes.position,tri=data.indices
    for(let i=0;i<tri.length;i+=3){
      const a=tri[i],b=tri[i+1],c=tri[i+2]
      const k=Math.floor((pos.getX(a)+pos.getX(b)+pos.getX(c))/(3*size))*1000
        +Math.floor((pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/(3*size))
      if(!buckets.has(k))buckets.set(k,{index:[],box:new T.Box3()})
      const bin=buckets.get(k)
      bin.index.push(a,b,c)
      bin.box.expandByPoint(v.fromBufferAttribute(pos,a))
      bin.box.expandByPoint(v.fromBufferAttribute(pos,b))
      bin.box.expandByPoint(v.fromBufferAttribute(pos,c))
    }
    for(const {index,box} of buckets.values()){
      const geo=new T.BufferGeometry()
      for(const [key,attr] of Object.entries(shared.attributes))geo.setAttribute(key,attr)
      geo.setIndex(index)
      geo.boundingSphere=box.getBoundingSphere(new T.Sphere())
      add(new T.Mesh(geo,materials.base),shadow)
    }
  }
  const center=vec()
  function submit(camera,layer){
    camera.updateMatrixWorld()
    camMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(camMatrix)
    for(const group of queues){
      if(group.mesh.parent===outside&&!outside.visible)continue
      if(!layer||group.mesh.layers.isEnabled(layer))group.submit(frustum,camera,layer)
    }
  }
  function shadows(view,matrix,buffer,layer){
    view.position.copy(camera.position).addScaledVector(uniforms.sunVector.value,120)
    view.lookAt(camera.position)
    submit(view,layer);matrix.value.copy(camMatrix)
    scene.overrideMaterial=materials.depth
    renderer.setRenderTarget(buffer)
    renderer.render(scene,view)
    renderer.setRenderTarget(null)
    scene.overrideMaterial=null
  }
  const lastView=vec()
  let previousYaw=0,previousPitch=0,lite=false
  function render(player,dt,elapsed,wallDt){
    if(outside.visible&&Math.hypot(player.x-lastX,player.z-lastZ)>24){
      lastX=player.x;lastZ=player.z
      profile(lastX,lastZ,ridges.image.data)
      ridges.needsUpdate=true
    }
    const moving=lastView.distanceToSquared(camera.position)>.00019||
      Math.abs(previousYaw-camera.rotation.y)+Math.abs(previousPitch-camera.rotation.x)>.0014
    lastView.copy(camera.position)
    previousYaw=camera.rotation.y;previousPitch=camera.rotation.x
    const changed=!photo&&quality===1&&elapsed>1.04&&auto.observe(wallDt,moving)
    if(changed||canvas.clientWidth!==w||canvas.clientHeight!==h)resize()
    lite=uniforms.quality.value<.85
    uniforms.clockTime.value=elapsed
    updateTime(1-Math.exp(-dt*4))
    flakes.visible=outside.visible && uniforms.snow.value>.015
    shadowAge+=dt
    renderer.info.reset()
    transition-=dt
    if(outside.visible&&uniforms.quality.value>0&&uniforms.night.value<.975){
      // Buildings and street furniture can reuse their depth map for several metres.
      if(shadowAge>(lite?6.66:2.45)||center.distanceToSquared(camera.position)>(lite?155:100)||transition>0&&shadowAge>.115){
        center.copy(camera.position)
        shadows(shadowCamera,uniforms.lightMatrix,target,1)
        shadowAge=0
      }
      if(!lite)shadows(moverCamera,uniforms.movingMatrix,mobile,2)
    }
    if(outside.visible)reflectWater(camera,renderer,scene,submit,lite?0:uniforms.quality.value,dt)
    submit(camera,0)
    renderer.render(scene,camera)
  }
  function interior(enabled,kind){
    outside.visible=!enabled
    inside.visible=enabled
    sky.visible=!enabled
    uniforms.indoors.value=!enabled?0:['arena','grocery','mart','health','center','public'].includes(kind)?2:
      ['flower','wear','school'].includes(kind)?3:kind==='cafe'?4:1
    shadowAge=99
  }
  return {renderer,camera,ready,height,scene,uniforms,materials,mesh,add,setTime,setQuality,photographic,get lite(){return uniforms.quality.value<.85},render,resize,
    interior,inside,outside,queues,tiles,group:g=>{targetGroup=g||scene}}
}

