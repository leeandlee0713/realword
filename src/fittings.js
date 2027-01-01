import {FX,shade,signFx} from './mesh.js'
import {serviceType} from './specialties.js'

const walnut=0x674935,iron=0x24272b,warm=0xf6ebe0,metal=0xadb3b3
const palette=[0x296481,0xa14f49,0x75664b,0x2c654a]

export function workStation(m,f,x,y,z,style,index=0){
  const a=f.move(x,z)
  const width=style==='arcade'?.861:.637
  m.box(a,0,y,0,.271,.047,.217,iron)
  m.box(a,0,y+.044,0,.063,.277,.056,metal)
  m.box(a,0,y+.186,.018,width,.421,.058,iron)
  m.wall(a,0,y+.21,.054,width-.047,.363,style==='arcade'?0xc7cdff:0xe6f4ef,'display',FX.photo)
  m.box(a,0,y+.012,.252,.492,.031,.147,0x3a3c40)
  for(let j=0;j<4;j++)m.box(a,0,y+.042,.2+j*.034,.468,.006,.021,j%2?0x676464:0x505351)
  m.box(a,.327,y+.021,.251,.055,.029,.077,metal)
  if(style==='arcade'){
    m.box(a,-.55,y,.146,.167,.506,.381,0x191d22)
    m.wall(a,-.55,y+.076,.34,.095,.411,index%2?0x4ea0d5:0xc974bb,null,FX.light)
  }
}
export function gear(m,f,x,y,z,size=1){
  const loc=f.move(x,z)
  for(let j=0;j<3;j++){
    const b=y+.253+j*.309
    m.box(loc,0,b,0,1.576*size,.046,.251,iron)
    for(let k=-2;k<=2;k++){
      const a=k*.308*size
      m.beam(loc.point(a-.114*size,b+.137,0),loc.point(a+.114*size,b+.137,0),.022,metal)
      for(const s of [-1,1])m.beam(loc.point(a+s*.073*size,b+.137,0),loc.point(a+s*.123*size,b+.137,0),.086-j*.012,0x2c3034,.085-j*.012,8)
    }
  }
  for(const s of [-1,1])m.box(loc,.746*s*size,y,0,.041,1.027,.165,iron)
}
export function glasses(m,f,x,y,z,tone=iron){
  const loc=f.move(x,z)
  for(const s of [-1,1]){
    m.box(loc,s*.037,y+.024,.0,.057,.04,.005,0x91afbe)
    m.box(loc,s*.037,y+.044,0,.067,.005,.013,tone)
    m.box(loc,s*.037,y+.004,0,.058,.004,.008,tone)
    m.box(loc,s*.067,y+.033,-.049,.004,.007,.116,tone)
    m.box(loc,s*.066,y+.018,0,.004,.043,.008,tone)
  }
  m.box(loc,0,y+.028,.0,.024,.008,.007,tone)
}

function listings(m,f,x,y,z,w,h,rows){
  const cols=Math.max(2,Math.floor(w/.459)),cw=w/cols,rh=h/rows
  m.box(f,x,y,z,w+.102,h+.03,.061,0x45403b)
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const a=x+cw*(k+.5-cols/2),b=y+j*rh+.018
    m.wall(f,a,b,z+.035,cw-.026,rh-.034,0xf9f2e1)
    m.wall(f,a,b+rh*.707,z+.045,cw-.026,rh*.198,palette[(k+j)%4])
    m.wall(f,a-cw*.208,b+.043,z+.043,cw*.34,rh*.472,0x88a8c1,'fac0',FX.window,.37,.45)
    for(let v=0;v<4;v++)m.wall(f,a+cw*.196,b+.049+v*rh*.126,z+.042,cw*(v===3?.368:.282),.018,v===0?0xc73824:0x7a7472)
  }
}
export function officeWindow(m,f,w,depth,left,right,x,label){
  const style=serviceType(label.name),mid=(left+right)*.5,span=right-left
  const dark=style==='arcade'||style==='gym'
  const color=dark?0x383b41:style==='realty'?0xe5e2da:0xc5bbaa
  m.wall(f,mid,.113,-depth+.012,span,3.214,color,'stone',FX.finish,Math.max(1,span/4),1.12)
  if(depth<1.05||span<1.85)return
  const base=f.move(mid,-depth+.134)
  const order=x>=0?-1:1
  if(style==='lobby'||style==='mobile'){
    const lift=base.move(order*span*.191,.026)
    m.box(lift,0,.13,.027,1.764,2.713,.103,iron)
    for(const s of [-1,1]){
      m.box(lift,.394*s,.145,.09,.774,2.387,.103,0x8e9898)
      m.wall(lift,.395*s,.144,.143,.768,2.381,metal,null,FX.metal)
    }
    m.wall(lift,0,2.611,.092,.412,.139,0xe4cbad,null,FX.light)
    m.wall(lift,.957,1.16,.118,.144,.381,iron)
    for(const y of [1.252,1.421])m.wall(lift,.959,y,.124,.045,.052,0xe5bb76,null,FX.light)
    m.box(base,-order*span*.272,1.248,.074,Math.min(2.28,span*.388),1.017,.079,label.tint)
    m.wall(base,-order*span*.272,1.413,.121,Math.min(2.22,span*.377),.702,warm,label.key,signFx(label.key,FX.local))
  }else if(style==='gym'){
    m.wall(base,0,.491,.038,span*.91,2.192,0x48555e,'street',FX.ribbon,3,1)
    gear(m,base,0,.136,.414)
    m.wall(base,0,2.678,.046,span*.54,.452,warm,label.key,signFx(label.key,FX.local))
  }else if(style==='realty'){
    listings(m,base,0,.85,.183,Math.min(4.7,span*.79),1.591,4)
    const u=(w*.5-1.047)*order
    listings(m,f,u,.842,-.104,1.678,.994,3)
  }else{
    const n=style==='mobile'?5:3
    for(let j=0;j<n;j++){
      const a=span*((j+.5)/n-.5)
      m.box(base,a,.653,.028,span/n*.935,1.854,.051,shade(label.tint,.72))
      if(style==='arcade')workStation(m,base,a,.856,.471,style,j)
      else m.wall(base,a,.717,.071,span/n*.843,1.734,0xdcddd9,'stone',FX.finish)
    }
  }
  if(style!=='gym'){
    const desk=f.move(order*w*.209,-Math.min(1.662,depth*.48))
    const len=Math.min(w*.374,3.16)
    m.box(desk,0,.11,0,len,.881,.714,style==='lobby'?metal:walnut)
    m.wall(desk,0,.138,.362,len,.816,warm,'oak',FX.finish,len/2,.849)
    m.box(desk,0,.99,0,len+.081,.067,.768,dark?iron:warm)
    workStation(m,desk,-.217,1.059,0,style)
    if(style==='mobile')for(let j=0;j<4;j++)m.box(desk,.266+j*.147,1.066,.117,.081,.156,.023,palette[j])
  }
}

