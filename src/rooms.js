import {MeshData,FX,Frame,origin as f} from './mesh.js'
import {Barriers,TAU,random} from './space.js'
import {shops,publicNames} from './art.js'
import {goods,uniform} from './places.js'
import {bouquet} from './storefront.js'
const white=0xffffff,wood=0xb1744a,walnut=0x70412d,iron=0x303940,porcelain=0xf8edcf,sage=0x3c715d
const paints=[0x914a32,0xd9b461,0x2b6363,0xbb584c,0x416283,0x90a084,0x747899,0xf4e4b7]
const rectangle=(x,z,w,l)=>[[x-w/2,z-l/2],[x-w/2,z+l/2],[x+w/2,z+l/2],[x+w/2,z-l/2]]
// Each address gets a deterministic layout. The same furniture bounds are used for
// navigation, loose bodies and camera clipping.
export function room(world,door){
  const {kind,name,shop}=door
  const rng=random(345+door.building*153+(shop+1)*74)
  const arena=kind==='arena',apt=kind==='apt'||kind==='house',community=['public','center','school'].includes(kind)
  const store=!!goods[kind],food=['bakery','cafe','diner'].includes(kind),green=kind==='flower',book=kind==='books'||kind==='school'
  const design=shop>=0?shops[shop][4]:book?7:kind==='diner'?6:2
  const half=arena?9.9:6.8,len=arena?15:8.7,h=arena?10.3:4.26
  const p=paints[Math.floor(rng()*paints.length)],accent=shop>=0?Number.parseInt(shops[shop][2].slice(1),16):community?0x295674:apt?0x6e5642:p
  const m=new MeshData(),sm=new MeshData(),actions=[],fixed=[]
  const collision=new Barriers({extent:[-half+.26,-len+.28,half-.26,len-.28],buildings:[],banks:[],objects:[],forest:[],bus:[]})
  function obstacle(x,z,w,d,h){
    fixed.push({x,z,w,d,h})
    collision.polygon(rectangle(x,z,w,d),h+.06)
  }
  function act(x,z,name,task,radius=2.64,extra={}){
    actions.push({id:'a'+actions.length,name,x,z,task,radius,...extra})
  }
  const box=(x,y,z,w,h,d,c,t=c)=>m.box(f,x,y,z,w,h,d,c,t)
  const oval=(x,y,z,w,h,d,c)=>m.oval(f,x,y,z,w,h,d,c,10,6)
  const scatter=(x,z,w,d)=>sm.floor(f,x,.084,z,w,d,white,'shadow',FX.shade)
  const line=(a,b,r,c)=>m.beam(a,b,r,c,r,7)
  const painter=()=>paints[Math.floor(rng()*paints.length)]
  function plant(x,z,y=.09,sz=1,flowers=false){
    const id=Math.floor(rng()*120)
    bouquet(m,f,x,y,z,id,sz*(flowers?1.37:1.46),!flowers)
    if(y<.1){obstacle(x,z,.61*sz,.61*sz,1.41*sz);scatter(x,z,1.41,1.41)}
  }
  function seat(x,z,yaw){
    const loc=new Frame(x,z,Math.cos(yaw),-Math.sin(yaw))
    m.box(loc,0,.435,0,.63,.117,.61,walnut,wood)
    m.box(loc,0,.56,-.269,.655,.48,.089,accent)
    for(const s of [-1,1])for(const v of [-1,1])m.box(loc,.253*s,.067,.195*v,.052,.39,.064,iron)
    obstacle(x,z,.58,.57,.66);scatter(x,z,1.13,1.11)
    act(x,z,'의자','sit',1.77,{angle:yaw})
  }
  function table(x,z){
    m.lathe(f,[[.077,.36,.36,x,z],[.13,.33,.33,x,z],[.141,.066,.066,x,z],[.78,.066,.066,x,z],[.797,.738,.738,x,z],[.862,.738,.738,x,z],[.865,.001,.001,x,z]],wood,22)
    obstacle(x,z,1.35,1.35,.86)
    scatter(x,z,2.23,2.23)
    seat(x,z-.999,0);seat(x,z+.999,Math.PI)
    oval(x,.974,z,.185,.23,.185,porcelain)
    for(let j=0;j<3;j++)line([x,.98,z],[x+j*.045-.064,1.24+rng()*.079,z+j*.058-.06],.014,sage)
    if(food){
      oval(x+.36,.881,z+.117,.342,.03,.318,white)
      oval(x+.36,.939,z+.117,.239,.101,.184,0xd99445)
      act(x,z,'테이블 메뉴','order',1.88)
    }
  }
  function shelves(x,z,w,rows=4,axis=0,shape='products'){
    const u=Math.cos(axis),v=Math.sin(axis),loc=new Frame(x,z,u,v)
    const H=rows*.42+.24
    m.box(loc,0,.073,-.29,w,H,.09,walnut)
    for(let s of [-1,1])m.box(loc,s*w*.5,.07,0,.088,H,.65,wood)
    m.box(loc,0,.082,0,w,.21,.64,walnut)
    for(let j=0;j<rows;j++){
      const y=.23+j*.42
      m.box(loc,0,y,0,w,.058,.65,wood)
      for(let k=0;k<Math.floor(w/(book?.122:.254))-1;k++){
        const a=-w*.5+.156+k*(book?.122:.254)
        if(shape==='bread'){
          const [xx,,zz]=loc.point(a,y,.083)
          oval(xx,y+.126,zz,.216,.125,.264,k%2?0xd49042:0xe3aa5f)
        }else{
          const productH=.181+rng()*.162
          const col=painter()
          m.box(loc,a,y+.06,0,book?.108:.217,productH,.375,col)
          m.wall(loc,a,y+.087,.19,book?.09:.176,.046,white)
          if(!book)m.wall(loc,a,y+.17,.194,.119,.061,porcelain)
        }
      }
    }
    if(store||book)m.wall(loc,0,.12,.329,w-.072,H-.152,white,'wall'+design,FX.photo)
    m.box(loc,0,H-.04,0,w+.12,.098,.69,wood)
    obstacle(x,z,Math.abs(w*u)+Math.abs(.68*v),Math.abs(w*v)+Math.abs(.68*u),H)
    scatter(x,z,Math.abs(w*u)+.95,Math.abs(w*v)+.95)
  }
  // Shell, wainscoting, cladding and glazed entrance.
  m.floor(f,0,.067,0,2*half,2*len,arena?0xd4ad72:apt?0xf7f8fb:0xf5d9b5,apt?'pave':'parquet',0,2*half/4,2*len/4)
  m.floor(f,0,h,0,2*half,2*len,arena?0x60737b:0xfff2d8)
  for(let j=0;j<4;j++){
    const rot=j*Math.PI/2,w=j%2?len:half,z=j%2?half:len
    const side=f.move(0,0,rot)
    m.wall(side,0,0,-z,2*w,h,j===0?accent:0xf7edda)
    m.wall(side,0,0,-z+.022,2*w,arena?2.3:1.03,arena?0x164359:wood)
    if(store||book){
      const panel=[0,1,6,7].includes(design)
      m.wall(side,0,.086,-z+.03,2*w,1.02,white,panel?'oak':'stone',FX.finish,4,.54)
      m.box(side,0,1.06,-z+.063,2*w,.048,.104,walnut)
      if(j===1||j===3){
        const hue=panel?walnut:iron
        m.box(side,0,.098,-z+.053,6.06,3.78,.109,hue)
        m.wall(side,0,.215,-z+.11,5.83,3.538,white,'wall'+design,FX.photo)
        m.box(side,0,3.81,-z+.188,6.23,.124,.39,hue)
        m.box(side,0,3.782,-z+.205,5.91,.034,.163,0xffe7aa)
        for(const s of [-1,1])m.box(side,2.982*s,.171,-z+.153,.11,3.68,.158,hue)
      }
    }
    m.box(side,0,.069,-z+.07,2*w,.16,.106,walnut)
    m.box(side,0,h-.28,-z+.135,2*w,.18,.265,accent)
    const [x,,q]=side.point(0,0,-z-.085)
    obstacle(x,q,j%2?.22:2*w,j%2?2*w:.22,h)
    if(j>0){
      for(let i=-1;i<=1;i++){
        const a=i*w*.64
        if(j!==2&&i===0)continue
        const isDoor=j===2&&i===0,W=isDoor?2.61:w*.54
        m.box(side,a,isDoor?.061:1.23,-z+.065,W,isDoor?2.65:1.74,.12,iron)
        m.wall(side,a,isDoor?.086:1.31,-z+.131,W-.13,isDoor?2.51:1.58,white,'street',FX.street)
        m.box(side,a,isDoor?.06:1.24,-z+.135,.075,isDoor?2.65:1.72,.065,iron)
        if(isDoor){
          for(const s of [-1,1]){
            m.box(side,a+.152*s,.701,-z+.24,.036,.784,.034,0xbca474)
            m.wall(side,a+.641*s,1.502,-z+.162,.341,.223,white,'notice2',FX.brand)
          }
          m.wall(side,a,.842,-z+.141,2.61,.046,0xecebdd)
        }else m.box(side,a,1.2,-z+.18,W+.16,.085,.39,walnut)
        if(isDoor)m.wall(side,0,2.79,-z+.17,1.37,.342,white,'exit',FX.sign)
      }
    }
  }
  for(const x of [-4,0,4])for(const z of (arena?[-10,-5,0,5,10]:[-6,-2,2,6])){
    const y=h-(food?.79:.26)
    line([x,h,z],[x,y,z],.012,iron)
    const R=food?.306:.19
    m.lathe(f,[[y-.17,R,R,x,z],[y+.03,.112,.112,x,z],[y+.092,.058,.058,x,z]],food?0x24423f:walnut)
    m.oval(f,x,y-.18,z,2*R,.086,2*R,0xffecb6,10,5,FX.light)
    if(!food)m.box(f,x,y-.24,z,1.65,.084,.17,0xfdf4e3)
  }
  act(0,len-.4,'거리로 나가기','exit',2.17)
  const staff=[]
  let ball
  if(arena){
    for(const s of [-1,1]){
      box(0,.073,s*13.31,17,.006,.1,white)
      box(s*8.46,.073,0,.1,.006,26.71,white)
      box(0,.074,s*10.71,5,.008,5.2,0x297483)
      box(0,.07,s*13.12,.28,3.59,.28,iron)
      box(0,2.83,s*12.22,2.29,1.54,.12,white)
      box(0,3.06,s*12.11,.84,.64,.13,0xe76638)
      box(0,3.11,s*12,.73,.54,.08,white)
      const rim=s*11.74
      for(let k=0;k<22;k++){
        const a=k*TAU/22,b=(k+1)*TAU/22
        line([.341*Math.cos(a),3.05,rim+.341*Math.sin(a)],[.341*Math.cos(b),3.05,rim+.341*Math.sin(b)],.027,0xf46c32)
        if(!(k%2))line([.34*Math.cos(a),3.05,rim+.34*Math.sin(a)],[.2*Math.cos(b),2.63,rim+.2*Math.sin(b)],.013,white)
      }
      obstacle(0,s*13.12,.3,.3,3.59)
      for(let j=-4;j<5;j++)seat(s*9.12,j*2.1,-Math.PI*s/2)
    }
    box(0,.075,0,17,.007,.13,white)
    for(let j=0;j<60;j++){
      const a=j*TAU/60,b=(j+1)*TAU/60
      line([2*Math.cos(a),.085,2*Math.sin(a)],[2*Math.cos(b),.085,2*Math.sin(b)],.049,white)
    }
    m.wall(f,0,5.012,-14.85,11,1.85,white,'pub1',FX.sign)
    ball=[0,1.5];act(-2.29,2.23,'자유투 연습','hoops',3.29)
    staff.push([3.37,2.69,6,'체육관 코치'])
  }else{
    const tag=shop>=0?'s'+shop:publicNames.includes(name)?'pub'+publicNames.indexOf(name):apt?'lobby':book?'s7':'info'
    if(store||book){
      m.wall(f,0,.086,-8.646,13.5,4.06,white,'oak',FX.finish,4,1.31)
      m.box(f,0,.09,-8.5,6.376,3.52,.248,iron)
      m.wall(f,0,.121,-8.361,6.23,3.409,white,'wall'+design,FX.photo)
      for(const s of [-1,1]){
        const x=s*4.92
        m.wall(f,x,.101,-8.58,3.42,3.97,white,'stone',FX.finish,1,1.25)
        m.box(f,x,1.254,-8.43,1.311,2.017,.317,walnut)
        m.wall(f,x,1.317,-8.254,1.189,1.89,white,'poster'+design,FX.brand)
        m.box(f,s*3.26,.1,-8.328,.204,3.88,.312,walnut)
        m.box(f,s*3.15,.101,-8.281,.038,3.78,.069,0xffdda7)
      }
      m.box(f,0,3.031,-7.9,4.66,.947,.157,iron)
      m.wall(f,0,3.067,-7.817,4.584,.866,white,shop>=0?'brand'+shop:tag,shop>=0?FX.brand:FX.sign)
      for(const s of [-1,1])line([s*1.755,3.89,-7.9],[s*1.755,4.26,-7.9],.019,iron)
    }else{
      m.box(f,0,2.34,-8.37,5.41,1.25,.23,walnut)
      m.wall(f,0,2.39,-8.24,5.29,1.138,white,tag,FX.sign)
    }
    // Counter with a small screen, pin pad, lamps and merchandise.
    box(0,.076,-5.35,5.43,1.104,1.13,wood)
    m.wall(f,0,.092,-4.779,5.423,1.014,white,design===3?'stone':'oak',FX.finish,3.4,.64)
    for(let j=0;j<13;j++)box((j-6)*.422,.092,-4.761,.034,1.014,.054,walnut)
    box(0,.084,-4.749,5.461,.082,.13,iron)
    box(0,1.097,-4.732,5.464,.04,.138,0xffd8a2)
    box(0,1.13,-5.35,5.66,.114,1.27,porcelain)
    obstacle(0,-5.35,5.66,1.26,1.244);scatter(0,-5.35,7.6,2.8)
    box(-1.35,1.25,-5.315,.124,.34,.141,iron)
    box(-1.35,1.45,-5.315,.677,.41,.084,iron)
    box(-1.35,1.47,-5.26,.582,.35,.032,0x203634)
    m.wall(f,-1.35,1.476,-5.241,.576,.334,white,'display',FX.photo)
    box(-1.19,1.242,-4.91,.233,.087,.22,iron)
    m.quad([-1.298,1.334,-4.806],[-1.082,1.334,-4.806],[-1.082,1.365,-5.018],[-1.298,1.365,-5.018],null,white,'reader',FX.photo)
    // Small paper bags for gifts and takeaway orders with bent cord handles.
    for(let j=0;j<3;j++){
      const x=.865+.329*j,y=1.244,z=-5.236-.085*Math.cos(j*6.4)
      const top=y+.342+rng()*.098
      const col=j===1?0xe8d3a3:0xb9875d
      box(x,y,z,.291,top-y,.163,col,0x644230)
      box(x,top-.043,z+.003,.294,.043,.166,col)
      m.wall(f,x,1.336,z+.086,.143,.127,white,'tag',FX.photo)
      for(const side of [-1,1]){
        const a=z+.065*side
        line([x-.064,top,a],[x-.049,top+.08,a],.007,walnut)
        line([x-.049,top+.08,a],[x+.049,top+.08,a],.007,walnut)
        line([x+.049,top+.08,a],[x+.064,top,a],.007,walnut)
      }
    }
    if(store){
      box(2.15,1.24,-4.951,.573,.842,.073,iron)
      m.wall(f,2.15,1.271,-4.909,.514,.781,white,'poster'+design,FX.brand)
      if(green)bouquet(m,f,-2.23,1.243,-5.084,4,.71)
      else if(food)for(let j=0;j<5;j++){
        const x=-2.486+.189*j
        m.lathe(f,[[1.241,.057,.057,x,-5.271],[1.383+.031*j,.073,.073,x,-5.271],[1.41+.031*j,.076,.076,x,-5.271]],j%2?0xefdac5:0xf5efe9,10)
      }
    }
    act(0,-4.75,store?'주문 및 계산':apt?'우편함 확인':book?'도서 대출':'안내 데스크',store?'order':apt?'mail':book?'borrow':'info',3.25)
    staff.push([.06,-6.46,store?uniform(door):door.building%2?3:5,store?'점원':apt?'관리인':book?'사서':'안내 직원'])
    if(food){
      for(let s of [-1,1]){
        table(4.18*s,1.61);table(4.18*s,5.49)
        m.box(f,4.1*s,.1,-2.8,3.03,.76,1.089,walnut)
        shelves(4.1*s,-2.8,2.82,2,0,'bread')
        act(4.1*s,-2.13,kind==='bakery'?'진열된 빵 보기':'오늘의 메뉴','browse')
      }
      if(kind==='cafe'){
        box(2.6,.1,-7.87,2.81,1.02,.96,wood);box(2.3,1.14,-7.8,1.47,.695,.6,iron)
        for(let k=0;k<4;k++)m.oval(f,1.8+k*.28,1.96,-7.72,.193,.244,.193,white)
      }
    }else if(green){
      for(let s of [-1,1])for(let j=0;j<4;j++){
        const x=s*3.79,z=4.8-2.28*j
        const size=.79+rng()*.24
        for(let n=-1;n<=1;n++){
          const u=x+1.075*n,v=z+.148*Math.sin(n*2.18+j*5.14),lift=rng()*(j===3?.53:.34)
          box(u,.081,v,.798,lift+.12,.741,j%2?walnut:wood)
          m.wall(f,u,.088,v+.372,.797,lift+.115,white,'oak',FX.finish,.57,.39)
          box(u,.195+lift,v,.838,.041,.773,porcelain)
          plant(u,v,.232+lift,size+.14*Math.sin(j+n*2.15),true)
          obstacle(u,v,.827,.773,1.12+lift)
          scatter(u,v,1.48,1.36)
          if(n===0) m.wall(f,u,.076+lift,v+.379,.26,.132,white,'price4',FX.photo)
        }
        act(x-s*.91,z,'꽃다발 고르기','browse')
      }
    }else if(store||book){
      for(const s of [-1,1]){
        for(let j=-1;j<=1;j++){
          const x=3.84*s,z=1.18+3.49*j
          shelves(x,z,3.54,book?5:3)
          act(x-s*1.14,z+.54,book?'책장 살펴보기':kind==='wear'?'모자 고르기':'상품 살펴보기',store?'browse':'borrow')
        }
      }
    }else{
      for(let s of [-1,1]){
        for(let j=0;j<3;j++){
          seat(4.7*s,2*j,-Math.PI*s/2)
          m.wall(f.move(0,0,-s*Math.PI*.5),2.46*j-3,1.17,-half+.183,1.47,1.93,white,'ad'+(j+2)%6,FX.sign)
        }
      }
      if(apt){
        for(let j=0;j<4;j++)for(let k=0;k<7;k++){
          box(3.62+k*.35,.72+.256*j,-3,.34,.243,.41,k%2?0xb3c0c1:0x939ca8)
          box(3.66+k*.35,.829+.256*j,-2.78,.18,.047,.037,iron)
        }
        obstacle(4.77,-3,2.6,.53,1.93);act(4.77,-2.58,'우편함 살펴보기','mail')
      }else act(4.3,1.8,'동네 소식 읽기','info')
    }
    for(const s of [-1,1]){plant(5.397*s,7.42);plant(5.42*s,-7.23,.08,1.3)}
    staff.push([-1.46,3.67,1+Math.floor(rng()*10),store?'손님':'방문객'])
    staff.push([1.43,-.47,1+Math.floor(rng()*10),store?'손님':'방문객'])
  }
  world.group(world.inside)
  world.mesh(m,false)
  world.mesh(sm,false,world.materials.shade)
  world.group()
  return {door,collision,actions,staff,half,len,fixed,ball,spawn:[0,arena?4.9:2.9],
    dispose(){
      for(const child of world.inside.children.slice()){
        child.removeFromParent()
        child.geometry.dispose()
      }
    }}
}

