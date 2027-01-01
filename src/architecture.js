import {FX,shade} from './mesh.js'
import {random} from './space.js'

const porcelain=0xe0e1d8,coal=0x1d2732,steel=0x737f87
const skin=[0xece8e5,0xbec5c8,0x7f8e99,0xe5ddd2,0x728490,0xdadcdb]
const powder=[0x394249,0x415050,0x242f3a,0x595952]
function condenser(m,f,x,y){
  const g=f.move(x,.31)
  m.box(g,0,y,0,.824,.594,.342,0xb6bfc4,porcelain)
  m.wall(g,-.117,y+.021,.176,.56,.559,0xe8edf0,'extractor',FX.vent)
  m.wall(g,.265,y+.422,.175,.162,.078,0x436d88)
  for(let j=0;j<3;j++)m.wall(g,.26,y+.136+j*.038,.178,.131,.011,steel)
  for(const s of [-1,1]){
    m.box(g,.284*s,y-.041,-.023,.056,.044,.53,steel)
    m.beam(g.point(.285*s,y-.36,-.257),g.point(.285*s,y-.035,.126),.016,steel,.016,4)
  }
  m.beam(g.point(.423,y+.173,0),g.point(.605,y+.171,-.051),.036,porcelain,.031,6)
  m.beam(g.point(.605,y+.171,-.051),g.point(.613,y+.657,-.257),.031,porcelain,.025,6)
}

// Recessed window bays, dark aluminium sashes and projecting lintels give
// the lower floors their characteristic depth at street level.
export function upperFloors(m,f,w,index,k,levels){
  const count=Math.max(1,Math.round(w/6.96))
  const width=w/count,storeys=Math.min(levels-1,5)
  const seed=random(133+index*31+k*119)
  const height=3.48*storeys,top=4.6+height
  const col=skin[(index*5+k)%skin.length]
  const frame=powder[(index+k)%4]
  m.wall(f,0,4.594,0,w,height+.018,col,'concrete',FX.plaster,Math.max(1,w/4.2),storeys)
  for(let j=0;j<count;j++){
    const center=w*((j+.5)/count-.5),u=f.move(center,0)
    const solid=(j+k+index)%4===1
    const stone=solid?0x687686:col
    if(solid)m.wall(u,0,4.61,.011,width-.29,height-.03,stone,'concrete',FX.plaster,1.5,storeys)
    for(let i=0;i<storeys;i++){
      const y=4.6+i*3.48
      const hasSign=i===0&&(j%2===0||count===1)||i===1&&levels>4&&(j+index)%3===0
      const h=hasSign?1.433:1.983+seed()*.164
      const base=hasSign?y+1.774:y+.87
      const n=solid?2:(j+i)%5===0?3:2
      for(let a=0;a<n;a++){
        const x=width*((a+.5)/n-.5)
        const ww=width/n*(solid?.641:.856)
        const casing=shade(stone,1.1)
        const wnd=u.move(x,0)
        m.wall(wnd,0,base-.087,.019,ww+.154,h+.176,shade(stone,.42))
        m.box(wnd,0,base,.068,ww,h,.115,frame)
        const ratio=seed()
        const pattern=ratio<.19?1:ratio>.76?2:0
        m.wall(wnd,0,base+.067,.136,ww-.119,h-.124,0xffffff,'curtain'+pattern,pattern===1?FX.curtain:FX.vent)
        const panes=ww>2.27?3:2
        for(let t=1;t<panes;t++)m.box(wnd,ww*(t/panes-.5),base,.153,.07,h,.067,coal)
        m.box(wnd,0,base-.096,.125,ww+.225,.113,.315,casing)
        m.box(wnd,0,base+h-.006,.098,ww+.164,.102,.218,casing)
        if(!solid){
          m.box(wnd,0,base+h*.228,.164,ww,.053,.065,coal)
          if(i<=2&&a===0)m.box(wnd,-.14,base+.032,.219,ww*.73,.036,.035,steel)
        }
      }
      if(!hasSign&&i<4&&((j===0&&i===1)||seed()<.398))condenser(m,u,-width*.209,base-.688)
    }
    if((j+k)%3===0||j===0){
      const x=-width*.5+.212
      m.beam(u.point(x,4.652,.175),u.point(x,top,.175),.07,0xa0a9ab,.072,8)
      for(let r=0;r<storeys;r++){
        const y=5.213+r*3.48
        m.beam(u.point(x,y,.175),u.point(x,y+.076,.175),.085,steel,.085,8)
      }
      m.beam(u.point(x,4.652,.175),u.point(x+.235,4.325,.306),.068,0xadb1b3,.064,8)
    }
    m.box(u,-width*.5+.014,4.59,.064,.145,height+.04,.148,shade(col,.86))
  }
  m.box(f,0,4.54,.132,w,.157,.34,0xb6bab9)
  return top
}
