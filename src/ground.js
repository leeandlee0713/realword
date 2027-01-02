import {pitches,sportArt} from './fieldArt.js'
import {playground,parkFloor} from './playground.js'
import {campusFloor} from './campus.js'
import {directory} from './directory.js'
import {footbridges} from './overpassArt.js'
import {diagonals,jungchon,yellowZebra} from './signals.js'
import {plazaFloor} from './plaza.js'
import {MeshData,FX,Frame,origin} from './mesh.js'
import {Track} from './space.js'
import {waterLevel} from './water.js'
const white=0xffffff, steel=0x65747d
// Pavements seen in the road view to be small red-brown bricks with a yellow
// guide line along them: rings [x,z,radius] round the blocks whose streets
// were looked at. Elsewhere the pavement keeps the pale slabs of the map.
export const brickRings=[[392,-180,52]]
// Ground the map data does not know. East of 세인트폴프라자 lies a vacant lot:
// bare soil and weeds and sheeted heaps behind a green mesh fence along both
// streets. Its outline runs from the back of one pavement to the back of the
// other between the two buildings; weeds and heaps [x,z,long,wide,high,turn,
// colour] are placed by eye from two road views of September 2026.
export const vacantLots=[{
  outline:[[409.8,-169.2],[439.5,-182.3],[428.4,-207.6],[426,-213.2],[396.5,-200.5],[397.3,-198.7],[408.7,-171.7]],
  weeds:[[[412,-176],[420,-179],[418,-186],[411,-183]],[[404,-196],[414,-200],[412,-205],[401,-201]],[[426,-190],[432,-193],[428,-203],[423,-199]]],
  fences:[[[411.4,-169.9],[439.3,-182.2]],[[397.4,-200.9],[425.8,-213.1]]],
  heaps:[[419,-196,7,4.2,.9,.4,0x232527],[428.5,-184.5,5,2.6,.28,-.4,0x6f7c86],[412.5,-191,3.2,2.2,.5,.2,0x2b2d30]],
}]
// A road's line cut where it enters and leaves the rings of brick pavement:
// the pieces in order, each with whether it lies inside one. The cuts fall
// within straight stretches, so the pieces meet square.
export function pavement(p,rings=brickRings){
  const inside=([x,z])=>rings.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)
  const out=[]
  let piece=[p[0]],brick=inside(p[0])
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,b]=p[i],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/2))
    for(let k=1;k<=n;k++){
      const now=inside([x+(a-x)*k/n,z+(b-z)*k/n])
      if(now!==brick){
        const t=(k-.5)/n,cut=[x+(a-x)*t,z+(b-z)*t]
        piece.push(cut)
        out.push([piece,brick])
        piece=[cut]
        brick=now
      }
    }
    piece.push(p[i])
  }
  out.push([piece,brick])
  return out.filter(([q])=>q.length>1)
}
// A green mesh fence from a to b: posts, two rails and wires.
function meshFence(m,[a,b],h=1.5,green=0x2f8f57){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),f=new Frame((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/len,(b[1]-a[1])/len)
  const n=Math.max(1,Math.round(len/2))
  for(let i=0;i<=n;i++)m.beam(f.point(-len/2+len*i/n,.02,0),f.point(-len/2+len*i/n,h+.08,0),.03,green)
  for(const y of [.12,h])m.box(f,0,y,0,len,.03,.03,green)
  for(let j=1;j<8;j++)m.box(f,0,.12+j*(h-.12)/8,0,len,.01,.01,0x3d9a63)
}
export function ground(world,map){
  const m=new MeshData(),decor=new MeshData()
  m.floor(origin,0,-.016,0,5900,5900,0xe0dbba,'lawn',FX.ground,710,710)
  for(const [p,k] of map.lots)m.poly(p,.001,k?0xd7d9dc:0xe3dfd6,k?'pave':'lawn',k?FX.paving:FX.ground,k?7:9)
  for(const [p,type] of map.buildings){
    if(['shop','center','public','school','mart','arena'].includes(type)){
      const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),x=(Math.min(...xs)+Math.max(...xs))*.5,z=(Math.min(...zs)+Math.max(...zs))*.5
      const pad=type==='shop'?12:6
      const apron=p.map(([a,b])=>{const l=Math.hypot(a-x,b-z)||1;return [a+pad*(a-x)/l,b+pad*(b-z)/l]})
      m.poly(apron,.012,0xeceaea,'pave',FX.paving,6)
      m.ribbon([...p,p[0]],0,pad*1.75,.013,0xeceaea,'pave',FX.paving,6)
    }
  }
  // Vacant lots lie over the paving laid round the buildings beside them.
  for(const lot of vacantLots){
    m.poly(lot.outline,.02,0x8b8d86,'sand',FX.ground,4)
    for(const p of lot.weeds)m.poly(p,.024,0x8b9670,'lawn',FX.ground,4)
    for(const [x,z,long,wide,high,turn,col] of lot.heaps)decor.oval(new Frame(x,z,Math.cos(turn),Math.sin(turn)),0,0,0,long,high*2,wide,col,9,4)
    for(const line of lot.fences)meshFence(decor,line)
  }
  for(const p of map.green)m.poly(p,.016,0xe6f0ca,'lawn',FX.ground,5)
  for(const p of map.pitches){
    m.poly(p,.021,0xc6a18a,'sand',FX.ground,5)
    m.ribbon([...p,p[0]],0,.14,.029,white)
  }
  for(const [p,w] of map.streams){
    m.ribbon(p,0,w*2+4.3,.025,0x918e80,'sand',FX.ground,3)
    m.ribbon(p,0,w*2+2,.027,0x879785,'brick',FX.ground,5)
  }
  for(const p of map.water)m.poly(p,waterLevel,white,null,FX.water)
  for(const p of map.paths){
    m.ribbon(p,0,3.7,.036,0x968978)
    m.ribbon(p,0,3.38,.039,0xf8ead8,'sand',FX.ground,3)
  }
  for(const p of map.bridges){
    m.ribbon(p,0,4.35,.044,0x926c51,'pave',FX.ground,5)
    const path=new Track(p)
    for(const sign of [-1,1]){
      let q
      for(let i=0;i<=Math.ceil(path.length/2.1);i++){
        const [x,z]=path.at(i*path.length/Math.ceil(path.length/2.1),2.04*sign)
        decor.box(origin,x,.04,z,.124,1.02,.124,0x493f37)
        if(q)for(const y of [1.05,.77,.38])decor.beam([q[0],y,q[1]],[x,y,z],y===1.05?.064:.026,0x665447)
        q=[x,z]
      }
    }
  }
  const arena=map.buildings.find(row=>row[1]==='arena')
  if(arena)plazaFloor(m,arena[0])
  for(const [n,w,s,p] of map.roads){
    for(const [q,brick] of pavement(p)){
      m.ribbon(q,0,w+2*s,.05,brick?0xc9917c:0xf9fafa,'pave',FX.paving,brick?1.7:5.6)
      if(brick)for(const side of [-1,1])m.ribbon(q,side*(w+s)/2,.3,.064,white,'tactile',FX.tactile,.3,true)
    }
    m.ribbon(p,0,w,.072,0xd0d0d7,'asphalt',FX.road,7)
  }
  for(const [w,p] of map.marks){
    const [x,z]=p[0]
    const school=w>18&&x<-1032&&z>30&&z<375
    if(w<9&&Math.hypot(x+1049.82,z+5.98)<52)continue
    if(w>=11){
      for(const sign of [-1,1]){
        m.ribbon(p,sign*(school?1.248:.14),.12,.081,0xffbc36,'asphalt',FX.marking)
        m.ribbon(p,sign*(w*.5-.39),.115,.082,0xf5eece,'asphalt',FX.marking)
        const n=!school&&w>18?3:2
        const track=new Track(p)
        for(let lane=1;lane<n;lane++){
          for(let k=1;k<track.length-1;k+=7.4){
            const [x,z,u,v]=track.at(k,sign*(school?5.922:lane*w*.5/n))
            m.floor(new Frame(x,z,u,v),0,.081,0,3.7,.14,0xe1ded4,'asphalt',FX.marking)
          }
        }
      }
    }else{
      if(w!==9.52)m.ribbon(p,0,.108,.081,0xeebb58,'asphalt',FX.marking)
    }
  }
  for(const [s,p] of map.curbs){
    m.ribbon(p,0,.34,.091,0xcfccc3)
    m.ribbon(p,-.26,.18,.082,0x62636a,'asphalt',FX.road)
    m.ribbon(p,.13,.043,.098,0xefeee1)
    m.ribbon(p,-.165,.05,.10,0x85888b)
    if(s>=4.5){
      m.ribbon(p,2.42,.407,.053,0x56524e)
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i-1],[a,b]=p[i],d=Math.hypot(a-x,b-z)
        if(d<.003)continue
        const f=new Frame((x+a)*.5,(z+b)*.5,(a-x)/d,(b-z)/d)
        for(const side of [-1,1])m.wall(f,0,.049,2.42+side*.167,.001+d,.022,0x644b23)
        m.wall(f,0,.049,.169,d,.043,0x817e7a)
        m.wall(f,0,.051,-.169,d,.04,0x65656a)
      }
      m.ribbon(p,2.42,.335,.069,white,'tactile',FX.tactile,.335,true)
      m.ribbon(p,s-.47,.31,.063,0xad9a8e,'pave',FX.paving,5.6)
      const track=new Track(p)
      for(let j=5;j<track.length;j+=21){
        const [x,z,u,v]=track.at(j,-.54)
        m.floor(new Frame(x,z,u,v),0,.089,0,.8,.44,white,'grate')
      }
    }
  }
  for(const [x,z,dx,dz,w] of map.cross){
    const f=new Frame(x,z,dx,dz),n=Math.floor((w-.4)/.89)
    const color=yellowZebra(x,z)?0xffc229:0xf4f1e9
    for(let j=0;j<n;j++)m.floor(f,0,yellowZebra(x,z)?.116:.087,(j-(n-1)*.5)*.89,jungchon(x,z)?3.02:3.9,.46,color,'asphalt',FX.marking)
    m.floor(f,2.95,yellowZebra(x,z)?.114:.088,-w*.25,.38,w*.48,0xf2eee3,'asphalt',FX.marking)
    if(w>11&&!jungchon(x,z)){
      // Direction arrow on approach to crosswalk.
      m.floor(f,9.2,.089,-w*.25,3.1,.23,0xf2eee3,'asphalt',FX.marking)
      for(const sign of [-1,1])m.floor(f.move(7.94,-w*.25+.259*sign,.57*sign),0,.089,0,1.14,.21,0xf2eee3,'asphalt',FX.marking)
    }
  }
  // Diagonal zebra stripes appear between the four parallel crossings.
  // Share a clear diamond in the middle to avoid superimposed markings.
  for(const [[x,z],[a,b]] of diagonals){
    const d=Math.hypot(a-x,b-z)
    const f=new Frame((x+a)/2,(z+b)/2,(a-x)/d,(b-z)/d)
    const marked=jungchon(x,z),paint=marked?0xffca25:0xebeae4
    for(const s of [-1,1]){
      for(let u=2.43;u<d/2-(marked?1.71:2.33);u+=.867)m.floor(f,u*s,marked?.117:.092,0,.444,3.189,paint,'asphalt',FX.marking)
      for(const v of [-1,1])m.floor(f,.232*d*s,marked?.118:.094,1.677*v,d*.323,.104,marked?0xffca25:0xe8e5d8,'asphalt',FX.marking)
    }
  }
  parkFloor(m)
  pitches(m)
  sportArt(decor,directory(map).street)
  playground(decor,directory(map).street)
  campusFloor(m,directory(map).street,map)
  world.tiles(m,false,288)
  // The real north-south viaduct crosses Geumgok-ro and the creek at separate grades.
  for(const p of map.elevated){
    decor.ribbon(p,0,11.8,7.5,0xb8b5ab)
    const tr=new Track(p)
    for(let j=0;j<p.length-1;j++){
      const [x,z]=p[j],[xx,zz]=p[j+1],l=Math.hypot(xx-x,zz-z)
      const f=new Frame((x+xx)/2,(z+zz)/2,(xx-x)/l,(zz-z)/l)
      decor.box(f,0,6.15,0,l+.06,1.32,11.75,0x8b8d86)
      for(const sign of [-1,1]){
        decor.box(f,0,7.45,5.85*sign,l+.02,1.06,.25,0xb4b5b1)
        decor.box(f,0,8.55,5.85*sign,l+.02,.15,.12,steel)
        decor.box(f,0,5.94,3.65*sign,l+.02,.41,.65,steel)
      }
    }
    for(let j=11;j<tr.length;j+=32){
      const [x,z,u,v]=tr.at(j)
      if(Math.abs(z-61)<16||Math.abs(z+248)<11||Math.abs(z-214)<10)continue
      const f=new Frame(x,z,u,v)
      decor.box(f,0,0,0,1.55,5.85,2.65,0xaba99f)
      decor.box(f,0,5.52,0,2.36,.62,9.78,0xbcbab1)
    }
  }
  decor.isViaduct=true
  const overhead=new MeshData()
  footbridges(overhead)
  world.tiles(overhead,true,124)
  world.tiles(decor)
}

