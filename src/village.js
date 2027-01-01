import {FX,shade,signFx} from './mesh.js'

const white=0xffffff,cream=0xeeeae0,black=0x273336,steel=0x556061
const glass=0x396071,grout=0xc9c6be,pink=0xc6a4a0,brick=0x9b5845,bronze=0x467570
const panel=(m,f,x,y,z,w,h,tile)=>m.wall(f,x,y,z,w,h,white,tile.key,signFx(tile.key))
const wall=(m,f,x,y,z,w,h,c)=>m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.round(w/.814),Math.round(h/.425))
const brickwork=(m,f,x,y,z,w,h)=>m.wall(f,x,y,z,w,h,brick,null,FX.brick,Math.round(w/.247),Math.round(h/.086))
function roundel(m,f,x,y,z,r,c,n=20){
  const p=f.point(x,y,z),normal=f.normal(0,0,1)
  let a=f.point(x+r,y,z)
  for(let i=1;i<=n;i++){
    const t=i*2*Math.PI/n
    const b=f.point(x+r*Math.cos(t),y+r*Math.sin(t),z)
    m.quad(a,b,p,p,normal,c)
    a=b
  }
}
function darkArch(m,f,x,y,z,w,h,c){
  const r=w*.5
  m.wall(f,x,y,z,w,h-r,c)
  const a=f.point(x,y+h-r,z)
  let b=f.point(x+r,y+h-r,z)
  for(let i=1;i<=12;i++){
    const t=i*Math.PI/12,d=f.point(x+r*Math.cos(t),y+h-r+r*Math.sin(t),z)
    m.quad(b,d,a,a,f.normal(0,0,1),c);b=d
  }
}

// The main arcade has a grey granite wing and a rose tiled return. The
// projecting stairwell and the rooftop lettering break the parapet line.
export function mainArcade(m,f,w,k,top,step,street,detail){
  const left=k===1,side=k===0
  const h=top-4.54
  if(left){
    wall(m,f,-w*.293,4.54,0,w*.414,h+.49,0xe0d9d2)
    wall(m,f, w*.207,4.54,0,w*.586,h-.29,pink)
  }else wall(m,f,0,4.54,0,w,h,side?0xe0d9d2:pink)
  const count=left?10:Math.round(w/5.07)
  const span=w/count
  for(let i=0;i<count;i++){
    const x=(i+.5)*span-w*.5
    for(let j=0;j<3;j++){
      const y=4.61+step*j
      if(!left&&i%6===3)continue
      const big=i>=count*.43&&left
      const win=span*(big?.913:.774)
      const b=big?.261:.52,bh=big?2.77:1.698
      m.wall(f,x,y+b-.092,.026,win+.17,bh+.184,black)
      m.wall(f,x,y+b,.046,win,bh,big?0x477d7c:0x698384,'street',FX.ribbon,3,1)
      if(detail){
        m.box(f,x,y+b-.109,.087,win+.21,.093,.197,steel,grout)
        if(!big){
          m.box(f,x+win*.128,y+b-.299,.234,.827,.49,.38,cream)
          m.wall(f,x+win*.128,y+b-.26,.442,.75,.409,white,'extractor',FX.vent)
        }
      }
    }
    if(left&&i===4)m.box(f,x,4.631,.036,span+.27,h-.44,.159,0x5f5356)
  }
  if(!left){
    if(k===2)panel(m,f,w*.279,top-2.53,.122,12.852,1.94,street.woori)
    if(side)panel(m,f,-w*.188,top-2.72,.106,9.594,2.41,street.sauna)
    return
  }
  // Projecting three-bay tower. Soft pitched cap above the blue bank sign.
  const x=w*.126,s=w*.203
  m.box(f,x,9.264,.547,s,top-7.452,1.5,pink)
  wall(m,f,x,9.274,1.313,s,top-7.468,pink)
  for(let side of [-1,1]){
    const a=x+side*s*.323
    m.wall(f,a,9.481,1.327,1.084,top-8.772,0x21323d)
    m.wall(f,a,9.568,1.352,.741,top-9.042,0x415c6c,'street',FX.ribbon,1,3)
    m.box(f,a-side*.731,9.397,1.372,.134,top-8.721,.136,0xab918a)
  }
  m.box(f,x,top+1.681,.31,s+.268,.282,2.4,0xa58383,0xe7deda)
  panel(m,f,x,10.699,1.371,s*.417,top-9.549,street.lg)
  m.box(f,x,9.224,1.482,s+.463,1.434,.411,0x253649)
  panel(m,f,x,9.252,1.704,s+.391,1.375,street.woori)
  roundel(m,f,x,top+1.779,1.619,.913,0x715659)
  roundel(m,f,x,top+1.779,1.663,.828,0x96465a)
  m.wall(f,x-.141,top+1.417,1.714,.089,.811,cream)
  m.wall(f,x-.033,top+1.408,1.722,.292,.097,cream)
  roundel(m,f,x-.351,top+1.994,1.724,.097,cream,10)
  m.box(f,x,6.201,.206,s*.906,3.02,.214,0x42635e)
  const a=-w*.229
  for(let j=-2;j<=2;j++)m.box(f,a+j*2.156,top-.127,-.649,.11,5.239,.166,steel)
  m.box(f,a,top+.513,-.382,10.44,4.517,.675,0x3a475b)
  panel(m,f,a,top+.568,-.024,10.36,4.4,street.sauna)
  if(detail){
    for(let j=-2;j<=2;j++){
      m.beam(f.point(a+2.156*j,top+.086,-3.944),f.point(a+2.156*j,top+4.242,-.754),.052,steel)
    }
    for(const t of [-.486,-.443,-.097,.459]){
      m.box(f,w*t,7.81,.242,.932,top-8.352,.16,0xe1c553)
      m.wall(f,w*t,8.23,.341,.793,top-9.027,white,'ad'+(t<0?1:3),FX.sign)
    }
  }
}

function roseWindow(m,f,x,y,z,r,detail){
  roundel(m,f,x,y,z,r,cream)
  roundel(m,f,x,y,z+.018,r*.892,0x354b53)
  roundel(m,f,x,y,z+.031,r*.762,0x638183)
  const n=detail?12:6
  for(let i=0;i<n;i++){
    const a=(i+.5)*Math.PI*2/n
    if(detail)roundel(m,f,x+r*.567*Math.cos(a),y+r*.567*Math.sin(a),z+.044,r*.108,i%2?0x576e8c:0xa5776c,8)
    m.beam(f.point(x,y,z+.064),f.point(x+r*.783*Math.sin(a),y+r*.783*Math.cos(a),z+.064),.028,0x444a42,.027,3)
  }
  roundel(m,f,x,y,z+.091,r*.251,0xb6baa2,12)
}
function cross(m,f,x,y,z,h,w,d,c){
  m.box(f,x,y,z,d,h,d,c)
  m.box(f,x,y+h*.633,z,w,d,d,c)
}
function campanile(m,f,detail){
  const roof=19.3
  m.box(f,0,10.31,0,5.43,7.4,5.43,brick)
  m.box(f,0,14.793,0,5.704,.297,5.704,grout,cream)
  m.box(f,0,17.533,0,5.741,.253,5.741,grout,cream)
  for(let k=0;k<4;k++){
    const a=f.move(0,0,k*Math.PI*.5)
    brickwork(m,a,0,10.33,2.74,5.446,4.454)
    roseWindow(m,a,0,12.804,2.765,1.462,detail)
    wall(m,a,0,15.081,2.743,5.472,2.442,0xe6dbca)
    for(let j=-1;j<=1;j++){
      darkArch(m,a,j*1.644,15.089,2.762,1.343,2.155,0x453f38)
      if(detail){
        darkArch(m,a,j*1.644,15.086,2.779,1.074,1.93,0x262f2e)
        m.wall(a,j*1.644,15.18,2.79,.902,1.481,0x69746c,'extractor',FX.vent)
      }
    }
    const span=3.182,top=roof
    m.quad(a.point(-span,17.798,span),a.point(span,17.798,span),a.point(.338,top,.338),a.point(-.338,top,.338),null,bronze)
    if(detail)for(let j=-4;j<=4;j++){
      m.beam(a.point(span*j*.25,17.81,span),a.point(.338*j*.25,top+.019,.338),.04,0x36575b,.019,4)
    }
  }
  m.box(f,0,roof,0,.772,.119,.772,steel)
  cross(m,f,0,roof+.05,0,2.736,1.346,.099,0x35433a)
}
function sanctuaryDoor(m,f,street,plate){
  m.box(f,0,0,.126,4.37,3.697,.341,0x664a3f)
  for(const side of [-1,1]){
    m.wall(f,side*.897,.163,.308,1.672,2.873,0x756872,'fac5',FX.glass,.24,.43)
    m.box(f,side*.139,.817,.391,.053,.683,.088,0xe3c673)
    m.box(f,side*2.058,0,.612,.286,3.619,1.006,brick,grout)
  }
  m.box(f,0,3.691,.774,5.312,.265,2.272,0xe3dac7,0x526a62)
  panel(m,f,0,3.989,.118,5.23,.864,street.church)
  panel(m,f,2.739,2.544,.096,.724,.357,plate)
  cross(m,f,0,5.324,.236,4.214,2.443,.155,0xe4ce9a)
}

export function sangchon(m,row,plan,street,detail){
  const roof=11.712
  m.poly(row[0],roof,0x9ea69e)
  for(const face of plan.faces){
    const {f,k,w}=face
    brickwork(m,f,0,0,0,w,roof)
    m.box(f,0,0,.012,w,.859,.146,0xaaa6a0)
    m.box(f,0,roof-.216,.006,w+.236,.279,.526,grout,cream)
    m.wall(f,0,roof-.389,.092,w,.165,0x754b41)
    m.wall(f,0,4.472,.041,w,.159,0xb67359)
    const door=plan.entrances.includes(face)
    if(door)sanctuaryDoor(m,f,street,plan.plate)
    if(k===1||k===3){
      for(let i=-1;i<=1;i++){
        roundel(m,f,i*4.415,3.284,.074,.73,grout)
        roundel(m,f,i*4.415,3.284,.081,.59,black)
        roundel(m,f,i*4.415,3.284,.089,.486,0x70948e)
        m.wall(f,i*4.415,2.762,.097,.04,1.04,steel)
        m.wall(f,i*4.415,3.21,.097,1.05,.046,steel)
        darkArch(m,f,i*4.415,5.742,.065,.601,3.931,0x363f40)
        if(detail)m.wall(f,i*4.415,5.991,.089,.414,3.137,glass,'street',FX.ribbon,1,3)
      }
      for(const s of [-1,1]){
        m.wall(f,s*(w/2-2.714),7.856,.038,3.172,2.55,0x374542,'extractor',FX.vent)
        m.wall(f,s*(w/2-2.714),1.452,.042,2.525,1.44,glass,'street',FX.ribbon,3,1)
      }
    }else{
      for(let j=-2;j<=2;j++){
        if(door&&!j)continue
        const x=4.781*j
        darkArch(m,f,x,4.859,.044,3.168,5.018,cream)
        darkArch(m,f,x,5.069,.057,2.722,4.624,black)
        darkArch(m,f,x,5.244,.075,2.403,4.327,0x537874)
        for(let i=-2;i<=2;i++){
          const a=x+.46*i
          m.wall(f,a,5.362,.088,.349,3.265,shade(0x618995,i%2?.85:1.057),'street',FX.ribbon,1,4)
        }
        for(const y of [5.132,8.682])m.wall(f,x,y,.115,2.688,.116,grout)
        m.wall(f,x,1.396,.061,3.268,1.998,glass,'street',FX.ribbon,3,1)
      }
      if(detail)for(let j=-3;j<=2;j++)m.box(f,(j+.5)*4.642,0,.096,.45,10.964,.237,0x995743)
    }
  }
  // The brick bell tower faces both the shopping street and the sanctuary.
  const a=plan.faces[2]
  campanile(m,a.f.move(a.w*.346,-3.019),detail)
}

