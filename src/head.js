// Project the front of each synthetic portrait onto a shaped head. Both the
// jaw and the bridge of the nose are geometry and remain visible in profile.
import {FX,origin,shade} from './mesh.js'
import {TAU,random,clamp} from './space.js'
const {sin,cos,abs,exp,PI}=Math
const bump=(x,s)=>exp(-(x*x)/(s*s))
const flesh=[0xd6a583,0xdba992,0xcc9879,0xebbcaa,0xd49877,0xdaa88d,0xd79c85,0xf1c0a2,0xc98f69,0xe3ae96,0xc1987d,0xdca688,0xe2ad9b,0xd09f85,0xc88f79,0xe4ae92]
export const skinFor=i=>flesh[i]
// Corresponding eye, nose and lip heights for the 16 tiles.
const anchors=[
 [.424,.644,.797],[.448,.664,.814],[.414,.652,.799],[.459,.679,.825],
 [.46,.675,.823],[.411,.648,.802],[.414,.63,.783],[.451,.674,.82],
 [.409,.622,.795],[.429,.671,.801],[.407,.64,.796],[.452,.68,.819],
 [.469,.684,.826],[.413,.632,.781],[.426,.643,.796],[.447,.656,.817]
]
function panel(m,cols,rows,point,c,fx){
  const base=m.p.length/3,step=cols+1,grid=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)grid.push(point(j/cols,i/rows))
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const k=step*i+j
    const [p,u,v,t]=grid[k]
    const a=grid[j>0?k-1:k][0],b=grid[j<cols?k+1:k][0]
    const d=grid[i>0?k-step:k][0],e=grid[i<rows?k+step:k][0]
    const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2]
    const bx=e[0]-d[0],by=e[1]-d[1],bz=e[2]-d[2]
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
    const l=Math.hypot(nx,ny,nz)||1
    m.vert(p,[nx/l,ny/l,nz/l],t?shade(c,t):c,u,v,null,fx)
    if(i&&j){
      const r=base+k
      m.indices.push(r-step-1,r-step,r,r-step-1,r,r-1)
    }
  }
}

export function head(m,id,hair,hat,long,detail){
  const s=flesh[id],girl=long,seed=random(16924+id)
  const [ey,nose,lip]=anchors[id]
  const width=girl?.961:id===6?1.08:id===13?1.05:1
  const rows=[
    [1.51,.009,.027,.04,.99],[1.517,.031,.061,.031,.979],
    [1.528,.05,.076,.023,.941],[1.543,.062,.087,.015,.877],
    [1.56,.069,.093,.011,lip],[1.572,.073,.097,.009,.52*(lip+nose)],
    [1.584,.076,.10,.008,nose],[1.594,.079,.101,.009,nose-.033],
    [1.605,.082,.104,.007,nose-.081],[1.62,.084,.105,.006,ey+.069],
    [1.634,.084,.105,.006,ey],[1.643,.084,.106,.007,ey-.037],
    [1.656,.084,.108,.006,ey-.092],[1.671,.085,.108,.006,ey-.148],
    [1.698,.084,.101,.003,.164],[1.718,.078,.09,-.002,.079],
    [1.749,.058,.068,-.008,.028],[1.766,.007,.009,-.008,.009]
  ]
  const rings=detail?rows:rows.filter((_,j)=>j===0||j%2===1)
  for(const back of [false,true]){
    panel(m,back?(detail?12:7):(detail?32:11),rings.length-1,(u,v)=>{
      const [y,rx,rz,cz,tex]=rings[Math.round(v*(rings.length-1))]
      const a=(u-.5)*PI+(back?PI:0),x=width*rx*sin(a),r=abs(x)
      let z=cz+rz*cos(a)
      if(!back){
        const bridge=(.014*bump(y-1.61,.03)+.021*bump(y-1.593,.0125))*bump(x,.011)
        const wing=.0108*bump(r-.012,.006)*bump(y-1.587,.0063)
        const socket=-.0069*bump(r-.034,.014)*bump(y-1.635,.012)
        const cheek=.0081*bump(r-.047,.018)*bump(y-1.61,.021)
        const mouth=.004*bump(y-1.56,.011)*bump(r,.027)
        z+=(bridge+wing+socket+cheek+mouth)*cos(a)
      }
      const xUV=.5+sin(a)*Math.min(.356,.26+.104*rx/.084)
      const uv=[((id%4)+xUV)/4,(Math.floor(id/4)+tex)/4]
      return [[x,y,z],...uv]
    },s,back?FX.skin:FX.face)
  }
  for(const side of [-1,1]){
    m.oval(origin,side*.085*width,1.61,.001,.026,.061,.034,s,8,5,FX.skin)
    if(detail)m.oval(origin,side*.094*width,1.612,.005,.01,.033,.022,shade(s,.76),7,4,FX.skin)
    if(girl&&detail&&id%2)m.oval(origin,side*.09*width,1.584,.013,.01,.012,.01,0xe7c47a,6,4,FX.metal)
  }
  const color=id===10?0x625f60:shade(hair,.81)
  // Hairline recedes towards the temples. Vary part and fringe with style.
  const fringe=[1,3,5,7,9,12].includes(id)
  const part=id%2?-.31:.18
  panel(m,detail?46:16,detail?15:6,(u,t)=>{
    const a=(u-.5)*TAU,k=cos(a),j=sin(a)
    const bang=fringe?.033:.001
    const hairline=1.599+.104*k+.04*bump(k-.24,.42)-.034*bump(k-.03,.32)
      -.011*Math.max(0,k)*sin(a*4+id)
      -bang*(1-bump(j-part,.19))*Math.max(0,k)
    const y0=hairline-.003*cos(14*a)
    const crown=hat?1.766:1.788+.012*fringe
    const y=y0+(crown-y0)*sin(t*PI*.5)
    const o=clamp((y-1.673)/Math.max(crown-1.673,.05),0,.99995)
    const rad=Math.sqrt(1-o*o)*(1+.019*sin(j*28+t*7+id))*(1-.081*exp(-44*t))
    const x=width*j*.099*rad
    const z=-.008+k*(k>0?.137:.114)*rad
    return [[x,y,z],u*6+.13*sin(t*2+j*6),t,1+.096*sin(37*a+t*4)]
  },color,FX.hair)
  if(long){
    const length=id===4?.135:id===12?.216:id===1?.355:.269
    const bottom=1.635-length
    const ring=[
      [bottom,.04,.018,-.004,-.127],[bottom+.026,.086,.038,.006,-.104],
      [bottom+.059,.103,.055,.012,-.083],[bottom+.083,.107,.064,0,-.076],
      [1.622,.1,.076,0,-.056],[1.688,.098,.077,0,-.052],[1.73,.08,.059,0,-.046]
    ]
    m.lathe(origin,ring,color,detail?23:9,null,FX.hair)
    if(id===1||id===7)m.oval(origin,.016,1.654,-.137,.118,.115,.133,shade(color,.89),detail?13:9,7,FX.hair)
  }
  if(detail&&!hat){
    const count=long?23:13
    for(let k=0;k<count;k++){
      const a=(seed()*1.73+.78)*(k%2?1:-1)
      const x=sin(a)*width,z=cos(a),len=long?.078+seed()*.124:.028+seed()*.043
      const y=1.674+.066*Math.max(0,z)
      const q=[x*.101,y-.024,z*.124-.003]
      const mid=[x*.104,y-.031-len*.36,z*.121-.009]
      const tip=[x*(.101+seed()*.011),y-.041-len,z*.102-.026]
      const hue=shade(color,.871+seed()*.31)
      m.beam(q,mid,.0076,hue,.0061,4,null,FX.hair)
      m.beam(mid,tip,.0061,hue,.0009,4,null,FX.hair)
    }
  }
}
