import {FX} from './mesh.js'

const white=0xffffff,grey=0x565d61,metal=0xcacfd0,frame=0x8a9494,black=0x1b2429,cream=0xe2e1d9
const label=(m,f,x,y,z,w,h,p)=>m.wall(f,x,y,z,w,h,white,p.key,FX.local)
const panel=(m,f,x,y,z,w,h,c,a=1,b=.78)=>m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.max(1,Math.round(w/a)),Math.max(1,Math.round(h/b)))
function panes(m,f,x,y,z,w,h,n=2,tone=0x355960){
  m.wall(f,x,y-.073,z,w+.158,h+.149,black)
  m.wall(f,x,y,z+.016,w,h,tone,'street',FX.ribbon,n)
  for(let j=0;j<=n;j++)m.wall(f,x+w*(j/n-.5),y,z+.058,.059,h,metal)
  for(const v of [0,.239,1])m.wall(f,x,y+h*v,z+.069,w+.054,.054,metal)
  m.box(f,x,y-.086,z+.044,w+.222,.079,.278,frame)
}
function solar(m,f,x,y,z,w,d){
  for(let i=-1;i<=1;i++)for(const s of [-1,1])m.box(f,x+i*w*.388,y,z+s*d*.323,.111,s>0?.351:1.12,.118,frame)
  const pt=(j,q)=>f.point(x+j*w,y+.684-.964*q,z+d*q)
  m.quad(pt(-.5,.5),pt(.5,.5),pt(.5,-.5),pt(-.5,-.5),null,0x334759)
  for(let j=0;j<=10;j++)m.beam(pt(j/10-.5,.5),pt(j/10-.5,-.5),.039,metal,.038,4)
  for(const q of [-.5,0,.5])m.beam(pt(-.5,q),pt(.5,q),.052,metal,.049,4)
}
function portal(m,f,x,sign,plate,tone){
  const g=f.move(x,.272)
  m.box(g,0,.074,.066,2.95,3.396,.736,tone)
  m.wall(g,0,.093,.448,2.449,2.455,0x54717e,'street',FX.ribbon,2)
  for(let i=-1;i<=1;i++)m.box(g,i*1.192,.089,.496,.083,2.482,.079,metal)
  for(const s of [-1,1])m.box(g,s*.157,.761,.583,.047,.85,.083,cream)
  m.box(g,0,2.551,.641,2.93,.108,1.159,tone)
  label(m,g,0,2.687,.437,2.78,.621,sign)
  if(plate)label(m,g,1.691,1.957,.416,.526,.293,plate)
  m.box(g,0,.064,.938,2.761,.046,.701,grey)
}
// A parked appliance is visible well inside each recessed bay. Its hose
// lockers sit behind the cab. The reflective bands continue around the sides.
export function fireEngine(m,f,sign,second=false){
  const red=second?0x991e1f:0xb92621,light=0xfecc4a
  m.box(f,0,.347,-2.981,2.391,2.695,6.14,red)
  m.box(f,0,.203,-3.156,2.464,.234,6.452,black)
  m.box(f,0,1.672,.119,2.263,1.073,.169,0x14232f)
  m.wall(f,0,1.783,.21,2.136,.887,0x22454c,'street',FX.ribbon,2)
  m.box(f,0,1.518,.127,2.387,.106,.15,light)
  m.box(f,0,.301,.198,2.431,.266,.224,metal)
  m.box(f,0,.471,.274,1.09,.519,.137,black)
  for(let j=0;j<5;j++)m.wall(f,0,.525+.092*j,.348,1.063,.04,frame)
  m.box(f,0,.452,.364,.451,.117,.038,0xece6c2)
  label(m,f,0,1.033,.245,1.023,.427,sign)
  m.box(f,0,3.048,-.472,2.018,.152,.311,black)
  for(const s of [-1,1]){
    m.box(f,.746*s,3.174,-.472,.704,.146,.233,0xc61c28)
    m.box(f,.866*s,.857,.171,.447,.344,.19,0xe5e6df)
    m.box(f,.869*s,.788,.243,.429,.067,.071,0xff9433)
    m.box(f,1.267*s,2.18,-.033,.391,.059,.05,black)
    m.box(f,1.411*s,1.966,-.006,.194,.451,.19,black)
    for(const z of [-1.16,-4.82]){
      const a=f.point(1.075*s,.534,z),b=f.point(1.253*s,.534,z)
      m.beam(a,b,.453,0x171919,.453,14);m.beam(b,f.point(1.271*s,.534,z),.259,metal,.243,12)
    }
    const face=f.move(1.207*s,-3.029,s*Math.PI/2)
    m.wall(face,0,1.351,.0,5.9,.121,light)
    for(let i=0;i<3;i++)m.wall(face,(i-1)*1.21-s*.893,1.528,.026,1.111,1.248,0x9fa8aa)
  }
  if(second)m.box(f,0,3.203,-2.918,1.557,.43,5.71,0xc3cbce)
}
function station(m,f,w,h,plan,street){
  const split=w*.083,left=w*.5+split
  const lx=-w*.5+left*.5,front=w*.299
  const width=left*.382,open=4.58
  const red=0xc5322c
  panel(m,f,lx,open,0,left,8.381-open,0xedf0ed,1.257,.807)
  m.box(f,lx,8.345,-9.478,left,.127,18.96,0x999d9d)
  m.box(f,-w/2+1.72,.02,-.113,3.441,open,.26,0xe4e5df)
  for(let j=0;j<2;j++){
    const x=split-.385-width*.5-j*(width+.464)
    m.wall(f,x,.005,-9.1,width+.068,open,0x181c1f)
    m.floor(f,x,.073,-4.55,width,9.11,0x707172)
    m.floor(f,x,open,-4.54,width,9.14,0x424240)
    for(const s of [-1,1]){
      const side=f.move(x+s*width/2,-4.544,-s*Math.PI*.5)
      m.wall(side,0,.018,0,9.143,open,0x6f706d)
      m.box(f,x+s*(width*.5+.112),.023,-.197,.241,open,.411,0xe3e3de)
      m.box(f,x+s*width*.5,.196,-.182,.066,4.226,.058,0xe99e77)
      for(let k=0;k<3;k++)m.box(f,x+s*2.063,open-.043,-(k+.62)*3,.067,.044,1.501,0xefeddb)
    }
    m.box(f,x,open-.137,-.021,width,.137,.093,black)
    fireEngine(m,f.move(x+.12,-1.258-1.056*j),street.engine,!!j)
    for(let k=0;k<6;k++)m.floor(f,x+.947*(k-2.5),.128,1.057,.085,1.799,0xe8c963)
    for(let k=0;k<5;k++)m.floor(f,x-2.138+k*1.068,.128,3.465,.824,.222,0xe4bc43)
  }
  m.box(f,split-.183,.034,-.239,.382,open,.502,0xe4e7e6)
  label(m,f,-w/2+5.924,5.686,.055,10.062,1.872,street.fire)
  m.box(f,split-3.977,5.876,.141,7.21,1.38,.353,black)
  m.floor(f,lx,.122,7.02,left,2.081,white,street.fireLane.key,FX.local)
  const b=w*.5-split,bx=w*.5-b*.5
  m.box(f,bx,h-.145,-9.48,b,.139,18.955,grey)
  panel(m,f,bx,2.942,.027,b,h-2.941,0x565b5e,.652,h)
  m.wall(f,bx,.018,.019,b,2.952,0x95acbf,'brick',0,b*1.19/3.8,1.35)
  for(let j=0;j<2;j++){
    const y=3.767+3.899*j
    if(j===1)panes(m,f,split+2.859,y,.073,3.442,2.065,4)
    else for(const a of [1.514,4.138])panes(m,f,split+a,y,.072,.769,1.953,1)
    panes(m,f,w/2-1.795,y,.074,1.69,1.784)
  }
  panes(m,f,front,8.64,.078,1.812,2.652)
  panes(m,f,split+3.178,.46,.054,3.83,2.26,4)
  panes(m,f,w/2-1.327,.48,.059,1.968,2.232,2)
  m.box(f,front,.061,.279,3.721,8.338,.809,red)
  panel(m,f,front,.071,.688,3.716,8.331,red,1.274,.784)
  label(m,f,front,4.82,.702,2.91,1.788,street.fireEmblem)
  portal(m,f,front,street.station,plan.plate,0x98201c)
  m.floor(f,front+2.31,.121,3.928,3.423,5.415,white,street.accessible.key,FX.local)
  m.floor(f,front+2.29,.123,1.81,3.351,1.081,0xb05040)
  solar(m,f,bx,h,-5.217,9.74,5.236)
  for(const v of [-.04,.338]){
    m.beam(f.point(lx+v,8.401,-5),f.point(lx+v,11.528,-5),.03,metal)
  }
  m.wall(f,lx+.755,10.561,-5,1.36,.819,0xe3e5e9)
  m.wall(f,lx-1.09,10.72,-5.25,1.405,.79,0xe18a36)
}
function police(m,f,w,h,plan,street){
  const x=w*.03
  panel(m,f,0,.017,0,w,h,0xe7e4de,1.166,.541)
  m.box(f,-w/2+1.055,0,.294,2.142,h+.823,.82,0x252c34)
  panel(m,f,-w/2+1.055,0,.717,2.138,h+.823,0x252c34,2.142,.896)
  for(const s of [-1,1])for(let k=0;k<2;k++){
    const a=x+s*4.977
    panes(m,f,a,1.31+k*3.884,.067,2.481,1.769)
    if(s<0&&k===0)for(let j=0;j<7;j++)m.wall(f,a,1.347+j*.233,.264,2.754,.12,0xa6aaaa)
  }
  m.box(f,x,0,.251,4.93,5.364,.613,0x2c3032)
  m.box(f,x,3.071,.788,5.17,.274,1.665,black)
  label(m,f,x,3.738,.618,4.43,1.253,street.police)
  m.box(f,x-1.814,4.054,.717,.351,.392,.149,0xeabb54)
  portal(m,f,x,street.police,plan.plate,0x21282c)
  for(const s of [-1,1]){
    for(let k=0;k<6;k++)m.oval(f,x+s*(4.5+k*.433),.516,.726,.963,1.034,1.192,k%2?0x455438:0x334525,8,4)
    m.beam(f.point(x+2.07*s,h,-1.179),f.point(x+2.07*s,h+2.216,-1.179),.037,metal)
  }
  m.floor(f,x+3.598,.138,4.26,3.317,5.223,white,street.accessible.key,FX.local)
  solar(m,f,x+5.171,h,-5.247,5.436,3.248)
}
function repair(m,f,w,plan,street){
  panel(m,f,0,.02,0,w,7.29,0xc2c8c8)
  label(m,f,-2.771,4.95,.073,10.926,1.871,street.garage)
  for(let j=0;j<2;j++){
    const x=w*.5-3.54-j*5.816
    m.wall(f,x,.091,.027,5.421,4.452,0x373e40)
    for(let k=0;k<20;k++)m.wall(f,x,.183+j*.007+k*.218,.054,5.338,.18,0x757e82)
  }
  portal(m,f,-w*.28,street.garage,plan.plate,0x324456)
}
function publicHall(m,row,plan,street){
  const [p,,,,h]=row
  const charcoal=0x4a5055,bone=0xe2dfd8,zinc=0x646a70
  const {f,w}=plan.faces[0],bottom=3.914
  const roof=h-1.177
  m.poly(p,roof,0xa6acab)
  // East elevation on Geumgok-ro 196beon-gil. The two areas below
  // the piloti face the daycare and the main reception, respectively.
  panel(m,f,0,bottom,.023,w,roof-bottom,charcoal,.928,2.23)
  panel(m,f,-4.04,13.24,.042,10.967,2.371,0xc2bcb1,.919,2.37)
  m.wall(f,4.726,13.155,.053,7.22,2.49,0x20272b)
  panel(m,f,8.946,13.155,.058,1.242,2.51,0xbbb7ae)
  for(const u of [-7.244,-4.875,-2.47]){
    m.wall(f,u,4.148,.133,.813,13.701,0xb1b7b8)
    m.wall(f,u,4.225,.146,.694,13.487,0x527680,'street',FX.ribbon,1,6)
    for(let i=0;i<6;i++)m.wall(f,u,4.21+2.248*i,.163,.739,.073,metal)
    for(let j=0;j<3;j++)m.wall(f,u-.752,6.237+j*4.429,.151,.318,.298,0x717475,'extractor',FX.vent)
  }
  for(const x of [2.762,5.663,7.931])panes(m,f,x,6.089,.106,.578,2.237,1)
  panes(m,f,1.729,8.628,.101,.527,2.045,1)
  m.box(f,-.34,10.997,.121,1.231,1.315,.188,0x2c5990)
  m.wall(f,-.34,11.092,.223,.997,1.03,0x588cce)
  for(let j=-2;j<=2;j++)m.wall(f,-.34+j*.151,11.327,.242,.13,.33+(2-Math.abs(j))*.133,0xd9e9f6)
  m.box(f,4.958,11.037,.127,8.875,1.22,.167,charcoal)
  label(m,f,4.958,11.082,.223,8.834,1.143,street.center)
  label(m,f,6.271,9.805,.199,6.029,.923,street.child)
  for(let i=-1;i<=1;i++){
    const u=i*(w*.5-.664)
    m.box(f,u,.023,-.522,1.169,bottom,1.156,bone)
    panel(m,f,u,.136,.071,1.158,bottom-.14,bone,.68,1.198)
  }
  const rear=f.move(0,-5.721)
  m.floor(f,0,.095,-.45,w,10.712,0xe0dedb,'pave',FX.paving,5,2.8)
  m.floor(f,0,bottom-.018,-2.817,w,5.794,0x899090)
  for(const a of [-6.22,-2.09,2.124,6.276])for(const b of [-1.22,-4.62])
    m.box(f,a,bottom-.096,b,.316,.079,.334,0xdadac2,0xeceae1)
  m.wall(rear,-4.753,.03,0,w*.51,bottom,0xcd9938)
  m.wall(rear,4.763,.03,0,w*.5,bottom,0x2b4248)
  for(let i=-1;i<=1;i++){
    const center=-4.66+i*2.142
    panes(m,rear,center,.871,.066,1.118,1.291)
    m.wall(rear,center,.353,.136,1.524,.466,i===-1?0x7ca664:i===0?0xb75837:0x427899)
  }
  for(const a of [1.298,7.201])panes(m,rear,a,.343,.058,2.177,2.683,2,0x23353b)
  portal(m,rear,w*.223,street.welcome,plan.plate,0x203a3c)
  m.wall(f,1.137,1.652,-.148,.87,.452,0x2a5e8d)
  label(m,f,0,1.71,.12,.77,.48,plan.plate)
  for(const i of [-1,1]){
    const loc=f.move(i*(w/2-.12),-5.5,-i*Math.PI*.5)
    panel(m,loc,0,.066,0,.617,3.861,zinc)
  }
  // Parking elevation, glazed stair shaft and higher central block.
  const north=plan.faces[1],a=north.f
  panel(m,a,-14.369,bottom,.013,10.766,roof-bottom,charcoal,.831,2.392)
  panel(m,a,-14.369,13.21,.027,10.766,2.499,0xbfb9b2,.832,2.492)
  m.wall(a,-17.25,13.21,.035,4.646,2.499,black)
  for(let i=0;i<5;i++){
    const x=-18.191+i*2.084
    m.wall(a,x,4.132,.088,.663,13.763,0x7195a4,'street',FX.ribbon,1,6)
    for(const q of [-1,1])m.wall(a,x+.363*q,4.119,.111,.065,13.798,metal)
  }
  panel(m,a,-11.623,0,0,5.288,bottom,zinc)
  panel(m,a,-4.148,0,.13,9.872,h,bone)
  m.box(a,-4.141,roof,-4.317,9.918,h-roof,8.995,bone)
  m.wall(a,-6.984,.063,.187,2.237,17.616,0x74a2b2,'street',FX.ribbon,2,8)
  label(m,a,-2.51,14.987,.225,6.096,2.123,street.citizens)
  label(m,a,-2.51,10.828,.265,5.727,3.818,street.flag)
  const right=north.w*.5-.914
  panel(m,a,.81+right*.5,0,-.039,right,16.013,0xe2e2dd,1.294,1.083)
  panel(m,a,.81+right*.5,0,.042,right,3.782,zinc,.92,1.882)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    if(j===2&&i)continue
    const x=3.682+i*6.182
    panes(m,a,x,4.283+j*3.741,.092,5.156,1.678,4,j===1&&i===0?0x17242a:0x638a98)
  }
  solar(m,a.move(10.81,-3.753,Math.PI),0,16.054,0,15.839,6.683)
  m.floor(a,10.21,16,-5.74,18.924,11.8,0xadb0ac)
  for(const j of [2,3]){
    const {w:b,f:r}=plan.faces[j]
    const height=j===2?16:roof
    const half=j===2?b:b-5.642
    const x=(half-b)*.5
    panel(m,r,x,0,0,half,height,bone,1.334,.958)
    if(j===3)panel(m,r,b/2-2.821,bottom,.017,5.642,roof-bottom,zinc)
    for(let t=0;t<4;t++){
      const n=j===2?3:6
      for(let k=0;k<n;k++)panes(m,r,x+half*((k+.5)/n-.5),1.244+3.754*t,.186,half/n-.864,1.934,4,0x537589)
    }
    m.box(r,x,height-.172,.044,half,.26,.263,0xa0a19e)
  }
}
export function districtBuilding(m,row,plan,street){
  const [p,,,,height,address]=row
  if(address==='금곡로196번길 20'){publicHall(m,row,plan,street);return}
  const fire=address==='금곡로 194',patrol=address==='금곡로 190'
  const main=plan.civic[0][0]
  const {f,w}=plan.faces[main]
  if(fire)station(m,f,w,height,plan,street)
  else if(patrol)police(m,f,w,height,plan,street)
  else repair(m,f,w,plan,street)
  if(!fire)m.poly(p,height,0x818d90)
  for(const face of plan.faces){
    if(face.k===main)continue
    const {f:s,w:d,k}=face
    const h=fire&&k===1?8.4:height
    const col=fire&&k===3?0x565d61:patrol?0xebeae8:0xcececa
    panel(m,s,0,0,.01,d,h,col,1.18,.89)
    m.wall(s,0,h-.126,.03,d,.157,frame)
    for(let j=0;j<Math.floor(h/3.58);j++){
      const n=Math.floor(d/5.144)
      for(let i=0;i<n;i++)panes(m,s,d*((i+.5)/n-.5),1.242+j*3.443,.046,fire?1.416:2.191,1.631)
    }
  }
  if(fire){
    const split=f.move(w*.083,-9.48,Math.PI/2)
    panel(m,split,0,8.354,.006,18.97,height-8.354,0x575858)
    m.floor(f,0,.092,5.077,w+.823,10.173,0x777778,'asphalt',FX.road,5,2)
  }
}

