import {atlas,FX,shade} from './mesh.js'
import {heightOf} from './directory.js'
const cream=0xe9e8e1,white=0xffffff,coal=0x334148,metal=0x8e9998,steel=0x48575b
const fields=[
  [/모아미래도/,'moa',0xeeeae1,0xf1b83b,0x919598,0x505756],
  [/서희스타힐스/,'seohee',0xebecee,0x285e60,0xaeb6bc,0x596566],
  [/더 센트라고/,'centra',0xf1f0ec,0x424f55,0xadaaa7,0x544e49],
  [/LG빌리지/,'lg',0xeee9df,0xd9a9a2,0x668374,0x75796d],
  [/가온마을/,'gaon',0xe7e2d8,0xb98856,0xb1aba2,0x62493f],
  [/칠보마을 8/,'chilbo',0xede8df,0x916657,0xada09b,0x65645f],
  [/칠보마을 7/,'chilbo',0xebe9e3,0xb38a6c,0x7d8991,0x625446],
  [/Y CITY/,'ycity',0xe2e0df,0x9d7659,0x847463,0x625248],
  [/호반써밋/,'summit',0xebe9e4,0x80533e,0x676f70,0x423e3b],
  [/호반베르디움/,'hoban',0xe9e2d9,0xa2724c,0x545c62,0x5a4c45],
  [/스타클래스/,'star',0xe3ded5,0xbb8256,0x786354,0x43494c],
  [/강남아파트/,'gangnam',0xf1f2ef,0x626b73,0xbbc3ca,0x555c63],
  [/GS아파트/,'older',0xe9e5dd,0x61766c,0xc89572,0x505860],
  [/삼익/,'older',0xe5dfd1,0x697f97,0xb6a188,0x676668],
  [/동성|쌍용/,'older',0xe8e4dd,0x7f8481,0x989295,0x636662],
  [/신미주|일신건영|거산/,'older',0xf0e3d7,0xb2876b,0x7c7678,0x7d695a],
  [/수원당수/,'lh',0xe9e8e2,0xb38258,0x747e8a,0x55514f],
  [/.*/,'slab',0xe5e6df,0x908780,0x727980,0x595b5c],
]
export function paintScheme(estate,num){
  const [,kind,base,primary,secondary,sock]=fields.find(([test])=>test.test(estate||''))
  const green=kind==='seohee'&&['524','520','516','515','512','513','505','507','502'].includes(num)
  const accent=kind==='moa'&&!['205','202','102','105','106'].includes(num)?0xda9276:primary
  return {kind,base,accent,secondary,sock,green,num}
}
function panes(m,f,x,y,z,w,h,columns,levels,tint,rear,pattern=false,col=0,row=0){
  if(levels<=0||h<=0||w<=0)return
  const a=x-w/2,b=x+w/2
  const fx=pattern?(rear?FX.moaBack:FX.moaFront):(rear?FX.rearWindows:FX.balcony)
  m.quad(f.point(a,y,z),f.point(b,y,z),f.point(b,y+h,z),f.point(a,y+h,z),f.normal(0,0,1),tint,null,fx,columns*.25,levels*.25,.25*col,.25*row)
}
function number(m,f,x,y,z,w,n,tint){
  if(atlas['no'+n])m.wall(f,x,y,z,w,w*.31,tint,'no'+n)
}
function lobby(m,f,w,base,scheme,plan,num,detail){
  const len=Math.min(w*.837,6.06),h=Math.min(3.13,base-.04)
  const trim=scheme.kind==='lg'?0x765f52:scheme.sock
  m.wall(f,0,.012,.081,len,h,trim,null,FX.panel,8,5)
  m.wall(f,0,.087,.153,len*.79,h-.55,0x42595c,'street',FX.ribbon,5,1)
  m.box(f,0,h-.372,.732,len+.57,.371,1.77,trim,shade(trim,1.33),false)
  m.wall(f,0,h-.413,1.644,len+.593,.064,0xbfb5a6)
  if(plan.identity)m.wall(f,0,h-.369,1.631,len*.637,.309,white,plan.identity.key,FX.local)
  number(m,f,-len*.405,h-.338,1.651,.746,num,0xf6f5f1)
  for(const s of [-1,1]){
    const x=s*(len*.5-.242)
    if(detail)m.box(f,x,.065,.643,.479,h-.419,1.218,trim)
    else m.wall(f,x,.069,.777,.482,h-.372,trim)
    m.wall(f,.058*s,.098,.181,.047,h-.54,0xb5b6b0)
    m.wall(f,.943*s,.098,.181,.061,h-.54,0xa5a8a9)
    if(detail){
      m.box(f,s*.185,.868,.239,.045,.611,.051,0xc7c9be)
      m.wall(f,1.416*s,.999,.193,.868,.078,cream)
      m.box(f,x,2.266,1.281,.137,.293,.089,0xffdfaf)
    }
  }
  if(detail){
    m.floor(f,0,.11,.797,2.506,1.476,0x666760)
    m.box(f,0,.042,1.626,len-.316,.077,.578,0x63635d,0xbcb6ad)
    m.box(f,-len*.415,1.114,1.288,.191,.429,.087,0x222b2c)
    m.wall(f,-len*.415,1.376,1.338,.141,.086,0x86b18d,null,FX.light)
    for(let i=0;i<3;i++)m.wall(f,len*.413,1.269+.081*i,1.285,.316,.048,0xcdc6b4)
    if(plan.plate)m.wall(f,len*.36,1.83,1.281,.684,.423,white,plan.plate.key,FX.local)
  }
}
function closeEnd(m,f,w,top,base,num,plan,s,detail){
  const h=top-base
  let accent=s.accent,tint=0x373c42
  const width=w*.722
  if(s.kind==='gangnam'&&plan.gangnam){
    // Vertical ribbing and lettering on the three-tone ends beside Seosuwon-ro.
    const a=w*.765
    m.wall(f,0,base,.014,w,h,s.base)
    m.wall(f,0,base,.066,a,h,0x474e59,null,FX.panel,48,Math.round(h/2.802))
    m.wall(f,0,base,.082,a,h*.24,0x858b90,null,FX.panel,48,5)
    m.wall(f,0,top-h*.212,.088,a,h*.212,0x555c65,null,FX.panel,48,4)
    for(const i of [-1,1]){
      m.wall(f,i*a*.504,base,.089,.094,h,0x626873)
      if(detail)for(let y=base+1.392;y<top-.88;y+=2.813){
        m.wall(f,i*w*.455,y,.069,.794,1.178,0x768f94,'street',FX.ribbon)
        m.box(f,i*w*.455,y-.06,.091,.923,.074,.146,0xbfbfb7)
      }
    }
    m.wall(f,0,top-h*.11,.102,width*.46,1.849,white,plan.gangnam.badge.key,FX.letter)
    number(m,f,0,top-h*.161,.117,width*.376,num,0xf1f1e9)
    number(m,f,0,base+h*.169,.121,width*.41,num,0xf4f1e9)
    const t=top-h*.313,b=t-h*.212,x=.926
    m.quad(f.point(-x,t,.121),f.point(-x,b,.121),f.point(x,b,.121),f.point(x,t,.121),f.normal(0,0,1),0xfaf9ef,plan.gangnam.name.key,FX.letter)
  }else if(s.kind==='moa'){
    m.wall(f,0,base,.03,w,h,s.accent,null,FX.moaGable,1.142,h/16.76)
    m.wall(f,w*.482,base,.061,w*.036,h,0x94999b)
    m.wall(f,-w*.482,base,.061,w*.036,h,0xebe4db)
    m.wall(f,0,base,.054,w,h*.129,s.secondary,null,FX.panel,3,6)
    m.wall(f,0,top-h*.16,.064,w*.46,h*.094,cream)
    if(plan.identity)m.wall(f,0,top-h*.124,.082,w*.56,1.293,white,plan.identity.key,FX.local)
    number(m,f,0,top-h*.151,.091,width*.95,num,0x565d66)
    number(m,f,0,base+.25,.085,width*.62,num,0xf0f0e9)
  }else if(plan.star&&f.v>.45){
    m.wall(f,0,base,.029,w,h,0x454c51,null,FX.panel,5,Math.round(h/1.24))
    m.wall(f,-w*.46,base,.048,w*.08,h,s.base)
    m.wall(f,w*.442,base,.047,w*.113,h,s.accent)
    m.wall(f,0,base+h*.43,.08,w*.408,h*.456,white,plan.star.key,FX.local)
    number(m,f,.16,base+h*.254,.083,width*.916,num,cream)
  }else if(s.kind==='seohee'){
    const c=s.green?accent:s.base
    m.wall(f,0,base,.025,w,h,s.secondary,null,FX.panel,2,Math.floor(h/2.93))
    m.wall(f,.328,base,.069,w*.686,h,c,null,FX.panel,2,Math.floor(h/2.93))
    const n=Math.floor(h/2.926)
    if(!s.green)panes(m,f,w*.409,base,.074,w*.113,h,1,Math.max(1,n),s.base,true)
    else for(let i=0;i<h/7.2;i++){
      const y=base+6.13*i
      m.wall(f,1.28*Math.sin(i*3.73),y,.086,Math.min(2.37,w*.227),Math.min(6.05,top-y),shade(c,i%2?.904:1.148))
    }
    tint=s.green?0xfdfdfa:0x404047
    number(m,f,.23,top*.77,.136,width,num,tint)
  }else if(s.kind==='lg'||s.kind==='older'){
    m.wall(f,0,base,.01,w,h,s.base)
    m.wall(f,-.442*w,base,.038,w*.108,h,shade(s.accent,1.15))
    if(plan.identity)m.wall(f,.15,top*.791,.055,width,Math.min(2.128,w*.2),white,plan.identity.key,FX.local)
    number(m,f,.19,top*.724,.078,width*.677,num,0x4f5656)
    m.wall(f,0,base,.048,w,.422,s.accent)
  }else{
    m.wall(f,0,base,.051,w,h,s.base,null,FX.panel,3,Math.max(2,Math.floor(h/2.9)))
    m.wall(f,-w*.345,base,.068,w*.31,h,s.secondary)
    m.wall(f,-w*.252,base,.092,w*.077,h,s.accent)
    m.wall(f,w*.37,base,.075,w*.079,h*.471,s.accent)
    if(plan.identity)m.wall(f,w*.12,top*.787,.087,width*.816,Math.min(2,w*.142),white,plan.identity.key,FX.local)
    number(m,f,w*.156,top*.704,.133,width*.809,num,tint)
  }
  if(detail){
    const pipe=f.move(w*.436,.144)
    m.beam(pipe.point(0,.344,0),pipe.point(0,top-.14,0),.042,metal,.046,6)
    for(let j=1;j<8;j++)m.box(pipe,0,j*top/8,0,.136,.065,.167,steel)
  }
}
function crown(m,f,x,top,w,s,detail){
  const width=Math.min(3.31,w*.74)
  const color=s.kind==='seohee'?0xafb3b3:shade(s.secondary,1.092)
  const h=s.kind==='seohee'?4.35:2.551
  const cap=f.move(x,-2.437)
  m.box(cap,0,top-.147,0,width,h,4.47,color,0xc4c5ba,false)
  if(s.kind==='seohee'){
    const b=width*.5+.474
    const y=top+h
    for(const side of [-1,1]){
      const depth=side*2.847
      m.quad(cap.point(-b,y-.014,0),cap.point(b,y-.014,0),cap.point(b,y+.3,depth),cap.point(-b,y+.3,depth),[0,1,0],0x708083)
      m.wall(cap,0,y+.044,depth,b*2,.27,0x485456)
    }
    m.wall(cap,0,top+.682,2.253,width*.592,2.94,0x788181)
    m.wall(cap,0,top+1.048,2.277,width*.478,2.398,white,'extractor',FX.vent)
  }else{
    m.box(cap,0,top+h-.34,0,width+.42,.292,4.876,0xe1dcd0)
    if(detail)m.wall(cap,0,top+.492,2.245,width*.565,.84,white,'extractor',FX.vent)
  }
}
function wing(m,f,w,top,base,s,floors,rear,index,detail){
  const h=top-base
  const columns=Math.max(1,Math.round(w/(rear?3.29:3.511)))
  const step=w/columns
  const single=w<15
  if(w<=3.99){
    if(w>1.83)panes(m,f,0,base,.026,w*.68,h,1,floors,s.secondary,true)
    return
  }
  if(s.kind==='moa'){
    const broad=columns>=9
    const right=broad&&['106','204','202','103'].includes(s.num)
    const border=right?Math.floor(columns*.456):columns>4?Math.min(2,Math.floor(columns/3)):0
    const patternCols=columns>4?Math.max(3,Math.floor(columns*(right?.481:.463))):columns
    const part=step*patternCols
    const left=w*.5
    const start=-left+border*step
    const lower=floors>10?2:1
    const cutoff=base+h*lower/floors
    if(border)panes(m,f,-left+border*step*.5,base,.047,step*border,h,border,floors,s.base,rear)
    panes(m,f,start+part*.5,base,.046,part,cutoff-base,patternCols,lower,s.base,rear,false,border,floors-lower)
    panes(m,f,start+part*.5,cutoff,.046,part,top-cutoff,patternCols,floors-lower,s.accent,rear,true,border)
    const other=columns-border-patternCols
    if(other>0)panes(m,f,left-other*step*.5,base,.047,other*step,h,other,floors,s.base,rear,false,1)
    if(border)m.wall(f,start,base,.087,.389,h,0x90979a)
    if(other>1)m.wall(f,start+part,base,.079,.75,h,shade(s.secondary,.875))
    if(!single){
      m.wall(f,0,cutoff-.211,.101,w,.572,s.base)
      m.wall(f,-left+1.185,cutoff,.116,1.116,top-cutoff,s.accent)
      m.wall(f,-left+.37,cutoff,.11,.708,top-cutoff,s.base)
      if(detail&&broad){
        for(let i=1;i<columns;i++){
          const x=-left+i*step
          if(i===border||i===border+patternCols)continue
          m.box(f,x,base,.136,i%3?.136:.31,h,.252,i%3?s.base:s.secondary)
        }
      }
    }
  }else if(s.kind==='centra'){
    const group=columns>6?2:1
    const pitch=w/group
    for(let j=0;j<group;j++){
      const x=pitch*((j+.5)-group/2)
      const sw=pitch*.44
      const side=j%2===0?-1:1
      const dark=x+side*(pitch-sw)*.5
      m.wall(f,dark,base,.085,sw,h,0x384248)
      panes(m,f,dark,base+.18,.129,sw*.841,h-.814,sw>3.45?2:1,floors,0x6f7e7d,false)
      panes(m,f,x-side*sw*.5,base,.041,pitch-sw,h,Math.max(1,Math.round((pitch-sw)/3.65)),floors,cream,rear)
      m.wall(f,dark,top-.92,.173,sw,.741,0x343e45)
      if(detail){
        for(const z of [-1,1])m.box(f,dark+z*sw*.473,base,.167,.197,h,.266,coal)
      }
    }
  }else{
    const n=single?1:Math.max(2,Math.round(columns/3.5))
    const pitch=w/n
    const older=s.kind==='lg'||s.kind==='older'
    const star=s.kind==='seohee'
    const section=star&&rear?2.72:older?1.077:1.27
    for(let j=0;j<n;j++){
      const x=pitch*(j-(n-1)*.5),core=j===1||j===n-2
      const wingColor=older?shade(s.base,j%3===1?1.01:.996):s.base
      const winWidth=pitch-Math.min(section,pitch*.28)
      const shift=(j%2&&!rear?.246:.064)
      const cells=Math.max(1,Math.round(winWidth/(star&&rear?2.96:3.258)))
      panes(m,f,x,base,shift,winWidth,h,cells,floors,wingColor,rear,false,j+index%4,0)
      if(j>0){
        const a=x-pitch*.5
        const c=star?core?s.secondary:s.accent:older&&j%2?s.accent:core?s.secondary:s.accent
        const ww=pitch-winWidth
        m.wall(f,a,base,.094,ww,h,c)
        if(star&&!core)for(let b=1;b<floors;b+=7){
          const at=base+h*b/floors
          m.wall(f,a,at,.121,ww,Math.min(3*h/floors,top-at),s.base)
        }
        if(star&&core&&rear){
          panes(m,f,a,base,.191,ww*.7,h,1,floors,0x8f9c9e,true)
          m.wall(f,a+ww*.414,base,.206,.343,h,shade(s.secondary,.75))
        }
        if(detail)m.box(f,a-ww*.5,base,.104,.119,h,.376,shade(c,.76))
      }
      if(shift>.13)for(const sign of [-1,1]){
        const frame=f.move(x+winWidth*.5*sign,.117,Math.PI*.5*sign)
        m.wall(frame,0,base,0,.286,h,shade(s.base,.767))
      }
    }
    if(!single){
      if(!older&&!star){
        for(const i of [0,1])m.wall(f,w*(i?.372:-.36),base,.32,.483,h,s.secondary)
        m.wall(f,0,top-.671,.268,w,.451,shade(s.base,.955))
        m.wall(f,0,base+2.744,.267,w,.536,s.accent)
      }
      if(older)for(const i of [-1,1])m.wall(f,i*w*.49,base,.123,w*.018,h,shade(s.accent,1.05))
    }
  }
  if(detail&&w>7.3){
    // Recessed edges, sill flashings, condenser boxes and shadows keep
    // the photographed surface from reading as a smooth pane up close.
    const dy=h/floors
    for(let j=0;j<Math.min(floors,5);j++){
      const y=base+dy*j
      m.box(f,0,y+.034,.168,w,.084,.291,shade(s.base,.741),0xe8e8dc,false)
      m.wall(f,0,y+.132,.223,w,.061,0x858582)
      if(w>16&&rear&&(j+index)%3===0){
        const x=step*(index%columns+.5)-w*.5
        m.box(f,x,y+.127,.312,.933,.627,.433,0xaaa9a3,0xd6d6d3)
        m.wall(f,x,y+.161,.543,.806,.519,white,'extractor',FX.vent)
        m.beam(f.point(x+.582,y+.216,.279),f.point(x+.594,y+.944,.246),.042,0xd9d9d5,.042,6)
      }
    }
  }
}

export function towerBlock(m,row,index,plan,detail){
  const [p,,levels,num,,,estate]=row
  const scheme=paintScheme(estate,num)
  const roof=heightOf(row),main=plan.entrances[0]
  const top=roof-(roof>20?.731:.337)
  const base=Math.min(3.68,Math.max(2.761,roof/levels+.224))
  m.poly(p,top,0x7f9089)
  for(const face of plan.faces){
    const {f,w,k}=face
    const stair=plan.entrances.includes(face)
    const perpendicular=main?Math.abs(f.u*main.f.u+f.v*main.f.v)<.35:false
    const gable=plan.gangnam&&num==='102'?(k===3||k===0):perpendicular&&w>=6.286&&w<16.501
    const rear=Math.abs(f.u)>.46?f.u<0:f.v>0
    m.wall(f,0,0,.003,w,base+.013,scheme.sock,null,FX.panel,Math.max(1,Math.round(w/.951)),4)
    m.wall(f,0,base,0,w,top-base,scheme.base)
    m.wall(f,0,top-.05,.012,w,.71,shade(scheme.base,.936))
    if(w>2.2)m.wall(f,0,top+.576,.037,w,.139,shade(scheme.secondary,.839))
    if(gable)closeEnd(m,f,w,top,base,num,plan,scheme,detail)
    else wing(m,f,w,top,base,scheme,levels-1,rear,index+k,detail)
    if(w>8&&!gable){
      const inset=stair?3.886:0
      const span=w*.5-inset
      const n=Math.floor(span/3.392)
      if(n>0)for(const s of [-1,1]){
        const x=s*(inset+.5*span)
        panes(m,f,x,.439,.032,span*.948,base-.609,n,1,0xa6aca5,true)
      }
    }
    if(stair)lobby(m,f,w,base,scheme,plan,num,detail)
    if(face===main&&w>9){
      if(w>40&&scheme.kind!=='moa'){
        for(const side of [-1,1])crown(m,f,side*w*.249,top,w,scheme,detail)
      }else crown(m,f,0,top,w,scheme,detail)
    }
  }
}

