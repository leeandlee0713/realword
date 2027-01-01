import {FX,signFx} from './mesh.js'

const wall=0xe8e8e5,white=0xffffff,ash=0xbdbebd,steel=0x687174
const dark=0x192226,red=0xc12035,scarlet=0xda2e46,blue=0x166095
const skin=(m,f,x,y,z,w,h,c=wall)=>m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.round(w/2.25),Math.max(1,Math.round(h/.794)))
const sign=(m,f,x,y,z,w,h,g)=>m.wall(f,x,y,z,w,h,white,g.key,signFx(g.key))

function awning(m,f,x,y,z,w){
  const a=x-w/2,b=x+w/2
  m.quad(f.point(a,y,z+.965),f.point(b,y,z+.965),f.point(b,y+.488,z),f.point(a,y+.488,z),null,scarlet)
  m.box(f,x,y-.23,z+.95,w,.252,.103,red)
  for(const i of [a,b]){
    const g=f.move(i,z+.5,Math.PI/2)
    m.quad(g.point(-.494,y,.0),g.point(.5,y,0),g.point(.5,y+.49,0),g.point(-.494,y+.114,0),null,0xb71a33)
  }
}
// Red arcs sit behind the vertical framing of the clerestory.
function motif(m,f,x,y,r,a,b){
  const point=(t,R)=>f.point(x+Math.cos(t)*R,y+Math.sin(t)*R,.161)
  for(let i=0;i<22;i++){
    const lo=a+(b-a)*i/22,hi=lo+(b-a)/22
    m.quad(point(lo,r),point(hi,r),point(hi,r*.716),point(lo,r*.716),f.normal(0,0,1),0x952635)
  }
}
function portal(m,f,x,street,plate){
  const g=f.move(x,.153)
  m.box(g,0,.044,.163,9.58,5.382,.284,0x791b23)
  m.wall(g,0,.097,.312,8.315,4.3,0x35535b,'street',FX.ribbon,5,1)
  m.box(g,0,4.39,1.725,9.59,.722,3.982,red,0xeb4e59)
  sign(m,g,0,4.444,3.744,4.819,.587,street.homeEntry)
  for(const s of [-1,1]){
    m.box(g,s*4.463,.051,1.7,.69,4.38,3.98,red)
    for(const i of [.061,1.526,2.831,4.105])m.box(g,i*s,.068,.382,.087,3.37,.147,0xb6b7b1)
    m.wall(g,s*1.388,.97,.471,2.79,.079,white)
    m.wall(g,s*3.47,.3,.46,1.142,1.983,white,'ad'+(s<0?2:0),FX.sign)
    m.box(g,s*2.811,4.32,2.587,1.439,.096,.394,0xf1eedb)
  }
  m.box(g,0,3.427,.457,8.3,.176,.297,ash)
  sign(m,g,0,3.686,.441,2.923,.477,street.rest)
  sign(m,g,3.96,2.47,.615,.673,.472,plate)
  m.floor(g,0,.164,1.907,5.49,2.658,0x4c4944)
}
function band(m,f,x,y,z,w,h,n,pane=0x346269){
  m.wall(f,x,y,z,w,h,pane,'street',FX.ribbon,n*2,1)
  for(let i=0;i<=n;i++)m.box(f,x+w*(i/n-.5),y,z+.096,i%2?.23:.55,h+.24,.43,0xe2e2df)
}
function tower(m,f,x,width,height,clock,street){
  skin(m,f,x,.01,.053,width,height)
  if(clock){
    const edge=x-width*.5
    m.box(f,edge+.443,0,.127,.934,height,.556,blue)
    m.box(f,x,height-2.28,.193,width,2.343,.333,blue)
    for(let j=0;j<5;j++)m.wall(f,edge+width*(j+.5)/5,height-1.795,.369,width*.123,1.291,0xd8dee0)
    m.wall(f,x,height-10.997,.292,6.82,6.82,white,null,FX.clock)
  }else{
    const b=width*.824
    sign(m,f,x,height-5.93,.187,b,b/5.12,street.home)
    m.box(f,x,height-6,.12,b,.099,.226,0xad3745)
    for(let i=-1;i<=1;i++){
      m.box(f,x+i*4.5,height,-2.9,2.17,1.26,2.09,0x929799)
      m.wall(f,x+i*4.5,height+.171,-1.842,1.86,.861,white,'extractor',FX.vent)
    }
  }
}
function boulevard(m,face,h,plan,street){
  const {f,w}=face
  const east=w*.163,west=w*.191
  const top=h-7.98
  skin(m,f,0,.02,0,w,top)
  m.box(f,0,top-.183,0,w,.251,.574,0x717e7f)
  tower(m,f,(east-w)*.5,east,h,true,street)
  tower(m,f,(w-west)*.5,west,h-2.321,false,street)
  portal(m,f,-w*.414,street,plan.plate)
  const cx=-3.76
  const span=32.1
  for(let j=0;j<5;j++){
    const x=cx+(j-2)*10.7
    const ht=(j===0||j===4)?5.78:17.75
    band(m,f,x,.211,.134,10.65,ht,2,0x254d54)
    if(j&&j<4){
      m.wall(f,x,10.54,.15,10.586,7.45,0x508783,'street',FX.ribbon,4,2)
      m.wall(f,x,8.21,.143,10.579,2.311,0x46787c,'street',FX.ribbon,4,1)
    }
    awning(m,f,x,5.132,.27,10.225)
  }
  motif(m,f,cx+7.34,17.56,4.18,Math.PI,2*Math.PI)
  motif(m,f,cx-7.8,14.45,3.21,0,Math.PI)
  motif(m,f,cx-.47,14.464,1.933,Math.PI*.44,Math.PI)
  for(let j=-3;j<=3;j++)m.box(f,cx+j*5.35,.11,.245,j%2?.584:.233,18.32,.35,0xdddedd)
  for(const b of [7.918,10.54,12.66,14.497,16.291,18.011])m.wall(f,cx,b,.246,span,.104,0x313f43)
  // Maintenance rail and anchors above the blank side of the upper storeys.
  for(const y of [top+.11,top+.86])m.wall(f,cx,y,-1.37,42,.074,steel)
  for(let j=0;j<=28;j++){
    const x=cx+j*1.5-21
    if(j%4===0)m.wall(f,x,top-.03,-1.37,.091,1.029,steel)
    if(j)m.beam(f.point(x-1.5,top+(j%2?.15:.853),-1.37),f.point(x,top+(j%2?.853:.15),-1.37),.037,steel,.033,3)
  }
}
export function hypermarket(m,row,plan,street){
  const height=row[4]
  const low=height-7.98
  m.poly(row[0],low,0xcacdcc)
  for(const face of plan.faces){
    const {f,w,k}=face
    if(k===0){boulevard(m,face,height,plan,street);continue}
    const h=k===7?height:k===1?height-2.321:low
    skin(m,f,0,0,0,w,h)
    m.box(f,0,h-.143,0,w,.277,.521,ash)
    if(k===7||k===1){
      const x=w*(k===7?.27:-.39)
      portal(m,f,x,street,plan.plate)
      if(k===7){
        m.box(f,w/2-.44,0,.131,.87,height,.537,blue)
        m.box(f,w/2-12.4,height-2.28,.193,24.8,2.346,.332,blue)
        m.wall(f,x,h-11.22,.227,6.84,6.84,white,null,FX.clock)
        sign(m,f,-w*.153,h-8.124,.19,19.76,3.861,street.home)
        band(m,f,-8.64,.314,.116,38,12.18,9)
        awning(m,f,-8.64,5.192,.37,37.985)
      }else{
        sign(m,f,x+5.144,h-6.88,.11,16.37,3.231,street.home)
        for(let i=0;i<4;i++){
          m.wall(f,5.633,8.733+4.955*i,.092,w*.773,2.65,dark)
          for(let j=0;j<5;j++)m.wall(f,5.633,8.766+4.955*i+.432*j,.162,w*.77,.287,0x969c9d)
        }
      }
    }else{
      for(let i=0;i<3;i++){
        const y=13.11+4.218*i
        m.wall(f,0,y,.031,w-.72,2.134,dark)
        for(let j=0;j<5;j++)m.wall(f,0,y+.394*j,.193,w-.741,.233,0xbdbfbd)
      }
      if(w<30)continue
      m.wall(f,0,.031,.11,11,4.41,0x24282a)
      sign(m,f,0,4.372,.19,10.963,1.18,street.ramp)
      for(const s of [-1,1])m.box(f,5.5*s,.01,.263,.328,5.6,.514,ash)
      m.floor(f,0,.129,3.676,11,7.4,0x636362)
    }
  }
}

