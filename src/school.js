// Each school keeps its own plan and roof line. Window modules and stair
// towers are laid on the measured edges, not on an enclosing rectangle.
import {FX,shade} from './mesh.js'
import {heightOf} from './directory.js'

const white=0xffffff,ice=0xdedfd9,bronze=0x53493f,kaki=0x947863,denim=0x284378
const brick=(m,f,x,y,z,w,h,c)=>m.wall(f,x,y,z,w,h,c,null,FX.brick,w/.242,h/.0836)
const skin=(m,f,x,y,z,w,h,c)=>m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.max(1,Math.round(w/1.037)),Math.max(1,Math.round(h/.589)))
const glass=(m,f,x,y,z,w,h,n,c=0x778786)=>m.wall(f,x,y,z,w,h,c,'street',FX.ribbon,n,1)
const label=(m,f,x,y,z,w,h,id)=>m.wall(f,x,y,z,w,h,white,id.key,FX.local)
function letters(m,f,x,y,z,w,h,id,col=denim){
  m.wall(f,x+.031,y-.053,z,w,h,0x4a4141,id.key,FX.letter)
  m.wall(f,x,y,z+.109,w,h,col,id.key,FX.letter)
}
const profiles={
  '칠보중학교':[0xcd9060,0x8eb7a9,0x716359,9],
  '수원칠보고등학교':[0xc9a47c,0xedebdf,0x756755,0],
  '수원중촌초등학교':[0xb86546,0x94d9d6,0xc58754,10],
  '수원금곡초등학교':[0xbd6a4a,0xa9b6a8,0x603c36,2],
  '상촌초등학교':[0xbc7456,0x9dc4c1,0x794b38,2],
  '상촌중학교':[0xad6b52,0x809da8,0x825044,1],
  '상촌중학교 신관':[0xba8064,0xc1c1b3,0x835948,4],
  '수원가온초등학교':[0xbf855e,0x90aaa4,0x7d6356,9]
}
function vestibule(m,f,w,plan,street,detail,col){
  const width=Math.min(7.34,w-.28),d=width*.5
  m.box(f,0,.066,.198,width,3.038,.409,0x393e3b)
  glass(m,f,0,.086,.438,width-.251,2.875,6,0x8dbbc0)
  for(let i=-3;i<=3;i++)m.box(f,i*(width-.196)/6,.079,.46,.073,2.799,.066,0xb9c1c2)
  m.box(f,0,2.36,.441,width,.079,.143,0xa6adab)
  m.box(f,0,3,1.34,width+.38,.258,2.712,ice)
  m.box(f,0,3.045,2.706,width+.38,.355,.15,col)
  if(plan.schoolBadge)label(m,f,0,3.057,2.79,Math.min(width*.77,3.63),.324,plan.schoolBadge)
  for(const s of [-1,1]){
    m.box(f,s*(d-.181),0,2.173,.213,3.061,.226,col)
    if(detail){
      m.box(f,s*.094,.826,.595,.047,.638,.042,0xeee3c7)
      m.box(f,s*(d-.18),.02,2.171,.346,.192,.375,bronze)
    }
  }
  if(plan.plate)label(m,f,d-.299,1.722,.51,.52,.309,plan.plate)
}
function annex(m,row,plan,street,detail){
  const top=heightOf(row)
  m.poly(row[0],top,0x757468)
  for(const {f,w,k} of plan.faces){
    brick(m,f,0,0,0,w,top,0xb76c57)
    m.box(f,0,top-.21,0,w+.061,.235,.22,bronze)
    const ribbon=k===3||k===1
    for(const h of [4.593,9.142,14.96,19.11]){
      m.wall(f,0,h,.056,w,.148,0x693c32)
      if(detail)m.box(f,0,h+.14,.066,w,.082,.164,0xcb9986)
    }
    if(ribbon){
      const side=k===3?1:-1
      for(let j=0;j<2;j++){
        const x=side*(w*.5-1.944-j*5.863)
        glass(m,f,x,.25,.068,1.592,18.764,2,0x40586d)
        for(let i=0;i<7;i++)m.wall(f,x,1.369+2.66*i,.087,1.592,.142,0x383439)
        for(const s of [-1,1])m.box(f,x+.843*s,.051,.113,.093,18.962,.279,bronze)
      }
      const x=-side*w*.263
      m.box(f,x,9.057,.119,10.771,6.15,.56,0xeee1cd)
      m.wall(f,x,9.46,.406,9.921,5.363,0x67635b)
      glass(m,f,x,11.03,.431,8.627,2.641,9,0x475e56)
      m.box(f,x,9.713,.471,9.92,1.356,.221,0xbab5af)
      m.box(f,x,14.44,.49,9.96,.442,.274,0xc1b8aa)
    }else{
      for(let i=0;i<6;i++){
        const x=w*((i+.5)/6-.5)
        for(let j=0;j<3;j++)glass(m,f,x,1.17+4.76*j,.066,w/6-1.03,2.037,3)
        if(i%2===1)m.box(f,x,14.945,.237,2.9,3.79,.55,0xb57761)
      }
      if(!k)m.box(f,0,top,-6.549,12.67,1.082,8.084,0xd4d1cd)
    }
    if(plan.entrances.some(e=>e.k===k))vestibule(m,f,w,plan,street,detail,0x766554)
  }
}
export function schoolBuilding(m,row,plan,street,detail){
  const [p,,count,name]=row
  if(name==='칠보중학교 체육관'){annex(m,row,plan,street,detail);return}
  const [wall,paint,trim,main]=profiles[name]||[0xb87551,0xa3b4a6,0x704e42,plan.entrances[0]?.k]
  const north=name==='수원금곡초등학교',middle=name==='칠보중학교',kids=name==='수원중촌초등학교',high=name==='수원칠보고등학교'
  const h=heightOf(row),dy=(h-.647)/count
  m.poly(p,h,0x938e7e)
  for(const edge of plan.faces){
    const {f,k,w}=edge
    const portal=plan.entrances.includes(edge)
    const tan=middle&&k===9,front=k===main
    const stair=middle&&k===11,clock=middle&&k===12
    const field=kids&&k===5||high&&k===0
    const bay=tan||kids&&k===10||field
    const end=w<4.05
    const structural=stair||clock
    const exposed=front||w>36
    const finish=kids&&k===6?0x9b9088:wall
    brick(m,f,0,0,0,w,h,finish)
    m.wall(f,0,.02,.026,w,.684,shade(trim,.91))
    m.wall(f,0,h-.1,.087,w,.163,trim)
    if(detail||w>14)m.box(f,0,h-.033,.046,w+.086,.152,.19,ice)
    if(end)continue
    if(north&&w>26){
      for(let fl=1;fl<count;fl++){
        m.wall(f,0,dy*fl-.347,.037,w,.398,0x734335)
        if(detail)m.box(f,0,dy*fl-.079,.164,w,.078,.32,0xe3c9af)
      }
    }
    // A stairwell interrupts the north ribbon in the middle of the orange
    // brick range. Clerestories are shorter on the corridor side.
    const n=Math.max(1,Math.round((w-.63)/(tan?4.867:bay?5.26:5.873)))
    const span=(w-.733)/n
    const middleBay=Math.floor(n*.46)
    for(let fl=0;fl<count;fl++){
      const y=dy*fl
      if(structural){
        skin(m,f,0,y,.033,w,dy,0xa49e94)
        glass(m,f,0,y+.971,.059,w-.26,dy-.989,6,0x8bbfd5)
        continue
      }
      if(kids&&front){
        const cap=fl===count-1
        m.wall(f,0,y+.17,.024,w,dy-.15,cap?0xd99957:0xd99757)
        m.box(f,0,y+.07,.21,w+.19,.198,.541,0x744833)
        if(fl===1||fl===2)skin(m,f,0,y+.366,.035,w-.5,.676,paint)
      }
      const narrow=tan||(middle&&k===13)
      const top=fl===count-1
      const ht=dy*(north&&front?.529:narrow?.347:field?.544:kids&&front?.626:.497)
      const sill=y+dy*(narrow?.32:kids&&front?.305:.267)
      for(let i=0;i<n;i++){
        const x=span*(i+.5-n/2),r=i-middleBay
        if(tan&&r>=0&&r<=1){
          if(!r){
            const a=x+span*.5
            glass(m,f,a,y+.43,.066,span*2-.062,dy-.707,6,0x9ec4dd)
            skin(m,f,a,y+dy-.314,.072,span*2-.062,.756,0xd7d9d9)
          }
          continue
        }
        const lite=kids&&(front||k===9),niche=high&&k===0&&i%6===3
        const wid=Math.max(1.13,span*(narrow?.806:lite?.927:niche?.694:.786))
        if(portal&&!fl&&Math.abs(x)<3.4+wid*.45)continue
        if(w<8&&top&&k!==main)continue
        const tint=north?(fl===0?0x86ac85:0x566360):(i*5+fl+k)%6===0?0x76a09a:lite?0x788387:0x739693
        if(niche)skin(m,f,x,y,.014,span*.971,dy,0xdbdbd8)
        glass(m,f,x,sill,.052,wid,ht,wid>3.127?4:3,tint)
        m.wall(f,x,sill+ht,.064,wid+.062,.092,shade(trim,.48))
        if(detail&&(exposed||fl<2)){
          m.box(f,x,sill-.076,.115,wid+.121,.102,.24,0xbcad98,0xe6d7c5)
          const metal=narrow?0xacb6b3:0xbfb8ae
          m.box(f,x,sill+.274,.153,wid,.036,.069,metal)
          if(fl>0&&fl%2===0)m.wall(f,x,sill+.114,.131,wid,.03,metal)
          m.box(f,x,sill,.091,.054,ht,.109,metal)
          if(lite)m.box(f,x+span*.473,y+.12,.117,.312,dy-.136,.183,paint)
        }
        if(narrow)m.wall(f,x,sill-.208,.051,wid+.238,.162,shade(wall,1.115))
      }
    }
    if(north&&exposed){
      for(let j=0;j<=n;j++){
        const x=span*(j-n*.5)
        if(portal&&Math.abs(x)<3.6)continue
        const rise=(j%4===1||j===n)?1.224:.047
        m.box(f,x,.08,.233,.744,h-.073+rise,.577,0xaa6346,0xe4d1ba)
        brick(m,f,x,.09,.531,.748,h-.118+rise,0xbc684a)
        if(rise>1)m.box(f,x,h+rise,.204,.837,.117,.731,0xd5cdc1)
      }
      m.box(f,0,h-.126,.316,w+.488,.181,.509,0x684034)
    }
    if(tan||exposed){
      for(let j=0;j<=n;j+=2){
        const x=(j-n/2)*span
        if((tan&&j>=middleBay&&j<=middleBay+2)||Math.abs(x)<4.06&&portal)continue
        if(detail){
          m.box(f,x,.077,.133,.13,h-1.59,.137,shade(wall,.923))
          m.box(f,x-.077,.245,.19,.024,h-1.91,.086,0xb48264)
        }
      }
      if(detail&&w>25)for(let j=0;j<Math.floor(w/6.44);j++){
        const x=(j+.5)*6.44-w/2
        m.box(f,x,h+.081,-.119,.056,.562,.052,0x747c83)
        m.box(f,x+3.22,h+.543,-.119,6.45,.048,.051,0xb4b6b7)
      }
    }
    if(portal)vestibule(m,f,w,plan,street,detail,trim)
    if(clock||stair)m.wall(f,0,h-7,.139,1.362,1.362,white,null,FX.clock)
    if((front||field||middle&&k===7||kids&&k===6)&&plan.schoolTitle){
      const x=tan?w*.285:high&&k===0?-w*.07:0
      const len=Math.min(w*.846,middle?15.57:21.484)
      const where=h-(tan?1.838:kids&&front?1.47:1.634)
      if(north)skin(m,f,x,where-.16,.552,len+.491,1.669,0xebd7bd)
      if(kids&&front||field||w<20)skin(m,f,x,where-.16,.116,len+.396,1.655,0xd8d3be)
      letters(m,f,x,where,north?.672:.214,len,tan?1.49:1.293,plan.schoolTitle)
    }
    if(front){
      if(w>=21){
        m.box(f,w*.36,h-.21,-3.28,Math.min(w*.258,6.739),1.372,6.073,shade(wall,.91),trim,false)
        if(detail){
          m.box(f,-w*.257,h+.01,-4.3,8.146,.88,4.514,0xb8b9b8)
          m.box(f,-w*.257,h+.95,-4.3,8.59,.169,4.948,0x3d5361)
        }
      }
      if(!middle&&w>18){
        m.beam(f.point(-.33*w,h,-1.19),f.point(-.33*w,h+5.14,-1.19),.047,0xbfc1bc)
        label(m,f,-.33*w+1.14,h+3.403,-1.19,2.28,1.524,street.flag)
      }
    }
  }
}
