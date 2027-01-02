import {Instances} from './instances.js'
import {officeWindow,glasses} from './fittings.js'
import {Frame,FX,origin,shade,boards,signFx} from './mesh.js'
import {shops} from './art.js'
import {entrance,uniform} from './places.js'
import {clamp,pointIn,random,TAU} from './space.js'
import {cycle} from './gait.js'
import {plazaFront,plazaShops} from './saintPaul.js'
const white=0xffffff,chrome=0xc8c9c0,black=0x242b2a,cream=0xeae4d8
const wood=0xa7774b
const line=(m,f,x,y,z,w,h,c)=>m.wall(f,x,y,z,w,h,c,null,FX.metal)
const windows=new Map()
const bayKey=(x,z)=>Math.round(x*100)+','+Math.round(z*100)

// Lettering is drawn for a board about five times as long as it is tall.
// On a longer fascia the print keeps its natural width and the board
// continues in its own background instead of stretching the letters.
export const signWidth=(w,h)=>Math.min(w,h*6.5)
export function signBand(m,f,x,y,z,w,h,key){
  // A surveyed board keeps the shape it was drawn in.
  const ratio=boards.get(key),fx=ratio?FX.board:FX.signbox
  const print=ratio?Math.min(w,h*ratio):signWidth(w,h),side=(w-print)/2
  m.wall(f,x,y,z,print,h,white,key,fx)
  if(side>=.01)for(const s of [-1,1]){
    const a=x+s*print/2,b=x+s*w/2,l=Math.min(a,b),r=Math.max(a,b)
    m.quad(f.point(l,y,z),f.point(r,y,z),f.point(r,y+h,z),f.point(l,y+h,z),f.normal(0,0,1),white,key,fx,.003,1,.006)
  }
  // The face is held in an aluminium box, which shows as a dark trim round
  // the print and as the depth of the sign seen from the side.
  // Its front stays 3 cm behind the print: any closer and the two planes
  // flicker into each other from across the street.
  m.box(f,x,y-signTrim,z-.075,w+2*signTrim,h+2*signTrim,.09,0x33383c,0x4b5156)
}
export const signTrim=.028
// A print stands 3 cm proud of whatever carries it (see signBand).
const proud=.03
function mounted(m,f,x,y,z,w,h,key,back,d=.06){
  m.box(f,x,y-.03,z-proud-d/2,w+.06,h+.06,d,back,shade(back,.8))
  m.wall(f,x,y,z,w,h,white,key,FX.board)
}
const lantern=(m,f,x,y,z)=>{
  m.beam(f.point(x,y+.13,z),f.point(x,y+.34,z),.008,black)
  m.oval(f,x,y,z,.2,.24,.2,0xffd9a2,8,4,FX.light)
}
// The band over the glass of a surveyed front.
function customFascia(m,f,w,door,label,kind){
  const span=w/2,[first,second,third]=label.parts||[]
  if(kind==='hall'){
    // Dark cladding, a white board taller than the band and globe lamps.
    m.box(f,0,3.286,.147,w-.023,1.272,.385,0x2d3033,chrome)
    const h=1.6,bw=Math.min(w-.5,h*boards.get(label.key))
    mounted(m,f,0,3.33,.49,bw,h,label.key,0xdcddd6,.1)
    for(let j=0;j<5;j++){
      const a=(j-2)*.52
      m.box(f,a,4.96,.3,.05,.05,.24,0x2d3033)
      m.oval(f,a,5.08,.42,.23,.23,.23,0xfff6dc,10,5,FX.light)
    }
  }else if(kind==='estate9'){
    m.box(f,0,3.286,.147,w-.023,1.272,.385,0xcfc4ad,chrome)
    // Red sheets over the door, a yellow pier and a standing banner.
    const gh=2.02,gw=gh*boards.get(first.key)
    const gx=clamp(door,-span+gw/2+.1,span-gw/2-.74)
    mounted(m,f,gx,2.49,.47,gw,gh,first.key,0xe9e6df,.08)
    m.box(f,span-.36,.1,.3,.66,3.36,.3,0xe8b91c)
    m.wall(f,span-.36,.13,.48,.64,3.3,white,second.key,FX.board)
    mounted(m,f,-span+.42,.14,.37,.6,2.3,third.key,0xb01763)
  }else if(kind==='pharm'){
    // 새봄약국: a black band, drawn blinds behind pink letters in the lights
    // clear of the door, and a round sign standing out from the corner.
    m.box(f,0,3.286,.147,w-.023,1.272,.385,0x1b1c1e,chrome)
    signBand(m,f,0,3.317,.402,w-.114,1.201,label.key)
    const bw=2.5,bh=bw/boards.get(first.key)
    for(const s of [-1,1]){
      const a=s*(span-.2-bw/2)
      if(Math.abs(a-door)>bw/2+1.1)m.wall(f,a,.78,.16,bw,bh,white,first.key,FX.board)
    }
    const a=span-.12,out=.8
    m.box(f,a,3.32,out,.08,.84,.84,0x1b1c1e)
    for(const turn of [1,-1])m.wall(f.move(a,out,turn*Math.PI/2),0,3.34,.04+proud,.8,.8,white,second.key,FX.board)
  }else{
    // 배부장찌개: stained timber with a narrow plate and a row of lanterns.
    m.box(f,0,3.286,.147,w-.023,1.45,.385,0x1d1b1a,0x14110f)
    const pw=Math.min(w*.4,3.9)
    mounted(m,f,0,3.62,.42,pw,pw/boards.get(third.key),third.key,0x2a211b)
    const n=Math.max(4,Math.round(w/1.5))
    for(let j=0;j<n;j++)lantern(m,f,w*((j+.5)/n-.5),4.12,.78)
  }
}
// What a surveyed front carries on the wall of the floor above.
export function upperFront(m,f,w,sign,detail){
  if(sign.style==='estate9'){
    // Channel letters on the stone band.
    const h=.66,bw=Math.min(w-.3,h*boards.get(sign.key))
    mounted(m,f,0,4.8,.5,bw,h,sign.key,0xd9cfba,.05)
    return
  }
  if(sign.style==='pharm'){
    // The banner hung over the corner on the floors above.
    const third=sign.parts[2],bw=Math.min(w-.6,5)
    mounted(m,f,w/2-bw/2-.3,5.1,.5,bw,bw/boards.get(third.key),third.key,0x8f78a6,.04)
    return
  }
  if(sign.style!=='tavern')return
  const [first,second]=sign.parts,timber=0x1d1b1a,tile=0x9b907d
  m.box(f,0,4.74,.25,w-.02,2.72,.5,timber,0x14110f)
  const eave=y=>{
    m.quad(f.point(-w/2,y,1.02),f.point(w/2,y,1.02),f.point(w/2,y+.34,.5),f.point(-w/2,y+.34,.5),null,tile)
    m.wall(f,0,y-.07,1.02,w,.07,shade(tile,.62))
    if(!detail)return
    // Ribs of the roll tiles.
    const ribs=Math.round(w/.23)
    for(let j=0;j<=ribs;j++){
      const a=w*(j/ribs-.5)
      m.beam(f.point(a,y+.01,1.02),f.point(a,y+.35,.5),.022,shade(tile,.8))
    }
  }
  eave(4.5)
  const pw=Math.min(w*.3,2.7),ph=pw/boards.get(first.key)
  mounted(m,f,-w*.24,5.06,.56,pw,ph,first.key,0x2a211b)
  mounted(m,f,w*.2,5.06,.56,pw,ph,second.key,0x2a211b)
  eave(5.74)
  const h=1.3,bw=Math.min(w-.3,h*boards.get(sign.key))
  signBand(m,f,0,6.1,.62,bw,h,sign.key)
  if(!detail)return
  const n=Math.max(4,Math.round(w/1.5))
  for(let j=0;j<n;j++)lantern(m,f,w*((j+.5)/n-.5),5.36,.8)
}
// Canvas colours seen over surveyed shopfronts.
const awnings={빽다방:0x172f54,보영만두:0xb3262b,깡우동:0x9c3f38,YUM:0x2a66ad,해물포차:0xd98a2b,상록회관:0x1c9a58,배부장찌개:0xb5373b,
  샤브당:0x7fc241,쉼:0x8b9092,타코의정석:0x1c1c1e,무인치즈실내복:0xf0872b}
// Shop fronts rebuilt piece by piece from the road view.
const fronts=['hall','estate9','tavern','pharm','plaza']

// A recessed shop bay. Near corners we taper the returns so an adjoining
// frontage on the next wall still fits into the actual building footprint.
export function recess(m,glass,f,w,id,polygon,first,last,label=null,plate=null){
  const [name,en,hex,ink,t]=shops[id],x=entrance(w,id),span=w/2
  const tint=label?.tint??Number.parseInt(hex.slice(1),16)
  const office=!!label&&id===7,board=label?.menu
  const galbi=label?.style==='galbi'
  const custom=fronts.includes(label?.style)?label.style:''
  // A shop of 세인트폴프라자 brings its own frame colour and carries nothing
  // that was not seen on it: no stock posters, stickers, boards or flowers.
  const plaza=custom==='plaza'?plazaShops[label.name]||{}:null
  const frame=galbi?0x1b1f20:plaza?.trim??(t===0||t===6?0x44312b:t===4?0x3d5348:t===2||t===3?0x59636b:black)
  const wall=t===3||t===2?0xe3e9ec:t===1?0x514b3d:0xead9ba
  const rng=random(8113+id*413+Math.floor(f.x*13))
  const inside=(a,b)=>{const [u,,v]=f.point(a,0,b);return pointIn(u,v,polygon)}
  let depth=3.7,left,right
  while(depth>.2){
    const inset=Math.min(span*.52,.74*depth)
    left=-span+(first?inset:.082)
    right=span-(last?inset:.082)
    if(inside(left,-depth)&&inside(right,-depth)&&inside((left+right)/2,-depth))break
    depth*=.61
  }
  const [wx,,wz]=f.point(x,0,1.45)
  if(depth>.2)windows.set(bayKey(wx,wz),{f,door:x,depth,left,right,w})
  const top=3.315
  const textured=(a,b,c,d,tex,fx,col=white,s=1,h=1)=>m.quad(f.point(...a),f.point(...b),f.point(...c),f.point(...d),null,col,tex,fx,s,h)
  // The floor, ceiling and side walls are separate surfaces. The camera
  // sees a different section of the room through every pane of glass.
  textured([-span,.103,.055],[span,.103,.055],[right,.103,-depth],[left,.103,-depth],'stone',FX.finish,0xf0e4d1,1.7,1.1)
  textured([-span,top,.0],[span,top,.0],[right,top,-depth],[left,top,-depth],'oak',FX.finish,t===1?0xe4d8c9:0xffffff,2,1)
  textured([-span,.103,.0],[left,.103,-depth],[left,top,-depth],[-span,top,.0],office?'stone':'wall'+t,office?FX.finish:FX.photo,0xcfc9c3)
  textured([right,.103,-depth],[span,.103,0],[span,top,.0],[right,top,-depth],office?'stone':'wall'+t,office?FX.finish:FX.photo,0xded4cd)
  if(office)officeWindow(m,f,w,depth,left,right,x,label)
  else m.wall(f,(left+right)/2,.104,-depth+.009,right-left,top-.101,white,'wall'+t,FX.photo)
  m.box(f,0,.04,.082,w,.121,.33,0x71695f,0xb3aca6)
  m.box(f,x,.084,.34,2.08,.041,.53,0x57565b,0x8f918e)
  if(depth>1.41){
    if(!office){
    const side=x>0?-1:1
    const u=side*(w*.194)
    const D=Math.min(depth*.51,1.48)
    const len=Math.min(w*.368,2.3)
    const front=f.move(u,-D)
    const y=t===0?.54:t===1||t===6?.79:t===4?.43:.30
    m.box(front,0,.115,0,len,y,.67,wood)
    m.wall(front,0,.115,.338,len,y,white,t===3||t===2?'stone':'oak',FX.finish,len/1.8,.67)
    m.box(front,0,y+.12,0,len+.076,.058,.74,wall)
    if(t===1||t===6){
      for(let j=0;j<3;j++){
        const a=len*((j+.5)/3-.5)
        m.lathe(front,[[y+.18,.048,.048,a,0],[y+.319,.081,.081,a,0],[y+.326,.067,.067,a,0]],j===2?0xc69b72:0xffeacc,10)
        m.lathe(front,[[y+.316,.071,.071,a,0],[y+.318,.001,.001,a,0]],0x734126,8)
        const loc=front.move(a,.964)
        m.lathe(loc,[[.116,.167],[.163,.13],[.179,.038],[.588,.044],[.598,.18],[.65,.18],[.654,.001]],0x46352b,10)
        m.lathe(loc,[[.645,.218],[.717,.218],[.721,.001]],t===1?0xac774c:0x8d3723,12)
      }
      const menu=front.move(-.32*len,.211)
      m.box(menu,0,y+.177,0,.372,.546,.039,black)
      m.wall(menu,0,y+.193,.021,.339,.516,white,board?.key||'poster'+t,board?FX.local:FX.brand)
    }else if(t===4){
      for(let j=-1;j<2;j++)bouquet(m,front,j*.52,y+.18,.073,j+id,.751)
    }else{
      const H=t===0?.824:1.154
      for(const s of [-1,1])m.box(front,s*len*.5,y+.19,0,.048,H,.599,frame)
      m.box(front,0,y+.16+H,0,len+.071,.047,.697,frame)
      const rows=t===0?2:3
      for(let i=0;i<rows;i++){
        const type=t===0?i:t===2?[3,2,4][i]:t===3?5:t===5?7:6
        const level=y+.168+i*H/rows
        if(board?.name==='menu-optics'){
          for(let k=-3;k<=3;k++)glasses(m,front,k*len/7,level+.021,.18,k%2?black:0x935b29)
        }else m.wall(front,0,level,.217,len,H/rows,white,'row'+type,FX.photo)
        m.box(front,0,level,.25,len,.032,.177,chrome)
        m.wall(front,len*.249,level-.033,.344,.097,.126,white,'item'+type,FX.photo)
      }
      if(t===0||t===3)glass.wall(front,0,y+.177,.352,len,H,white,'street',FX.glaze)
    }
    }
    for(let k=0;k<3;k++){
      const a=(k-1)*w*.22
      const y=t===1||t===6?2.3:2.89
      m.beam(f.point(a,3.31,-1.05),f.point(a,y,-1.05),.012,black)
      m.lathe(f,[[y-.102,.18,.18,a,-1.05],[y+.09,.075,.075,a,-1.05]],t===1?0xa7734f:chrome,8)
      m.oval(f,a,y-.098,-1.05,.29,.09,.29,0xfff0bd,8,4,FX.light)
    }
  }
  // Satin metal, glazing beads, dado and transom. Clear panels are alpha
  // blended in a separate pass so the products behind them stay visible.
  m.box(f,0,2.547,.103,w,.107,.174,frame)
  m.box(f,0,3.238,.101,w,.091,.2,frame)
  m.box(f,0,.132,.114,w,.084,.186,frame)
  const post=(a,b=.099)=>{
    m.box(f,a,.106,.098,b,3.18,.174,frame)
    // Painted timber and dark steel take no bright bead.
    line(m,f,a-.007,.157,.188,b*.55,3.059,shade(frame,plaza?1.14:1.6))
  }
  post(-span+.061,.173);post(span-.061,.173)
  post(x-.897);post(x+.897)
  for(const [a,b] of [[-span+.113,x-.89],[x+.89,span-.113]]){
    const width=b-a,k=Math.max(1,Math.round(width/1.626))
    if(width<.025)continue
    for(let j=0;j<k;j++){
      const center=a+(j+.5)*width/k
      glass.wall(f,center,.182,.094,width/k,3.1,white,'street',FX.glaze)
      if(j)post(a+j*width/k,.062)
      if(galbi){
        // Olive panels: a solid stretch with the round mark beside the
        // door, then a dado under the dining room windows.
        const solid=a>x&&(center-a)<width*.45
        m.wall(f,center,.19,.15,width/k,solid?2.36:.78,0x6b7650)
        if(solid&&j===0)m.oval(f,center,1.62,.16,.62,.62,.02,0xe9e2cf,14,4)
      }else if(plaza?plaza.stripe:t===2||t===3||t===6){
        m.wall(f,center,.762,.157,width/k,.102,plaza?.stripe??(t===2?0xf5d37a:tint))
        m.wall(f,center,.878,.158,width/k,.042,0xf1ead9)
      }
    }
  }
  glass.wall(f,x,2.61,.098,1.8,.65,white,'street',FX.glaze)
  m.box(f,x,2.476,.197,1.997,.166,.241,0x424947)
  line(m,f,x,2.49,.319,1.963,.117,chrome)
  m.box(f,x,2.467,.313,.218,.104,.107,black)
  m.oval(f,x,2.5,.379,.056,.02,.024,0x87ecac,6,3,FX.light)
  // Stickers belong to the fixed side lights, outside the clear doorway.
  if(!plaza){
    m.wall(f,x-1.141,1.56,.147,.224,.16,white,'notice1',FX.brand)
    if(!office)m.wall(f,x+1.153,1.26,.147,.278,.211,white,'hours'+t,FX.brand)
  }
  const far=(x>0?-1:1)*(span-.711)
  if(id%3!==0&&(!label||id!==7)&&!plaza)m.wall(f,far,1.129,.219,.407,.76,white,board?.key||'poster'+t,board?FX.local:FX.brand)
  // The top and side of the fascia are solid, and the face has a lit relief print.
  if(galbi){
    // A russet sign box stands proud of pale cladding panels on either side.
    const plate=Math.min(w*.5,7.2),n=Math.max(2,Math.round(w/1.88))
    m.box(f,0,3.286,.147,w-.023,1.272,.385,0xe5e3dd,chrome)
    for(let j=1;j<n;j++)m.wall(f,w*(j/n-.5),3.3,.3415,.022,1.246,0x9b9e9c)
    m.wall(f,0,3.905,.3415,w-.06,.018,0xa7aaa8)
    m.box(f,0,3.33,.345,plate+.14,1.184,.19,shade(tint,.58),shade(tint,.8))
    signBand(m,f,0,3.352,.442,plate,1.14,label.key)
  }else if(plaza)plazaFront(m,glass,f,w,x,label,true)
  else if(custom)customFascia(m,f,w,x,label,custom)
  else{
    m.box(f,0,3.286,.147,w-.023,1.272,.385,shade(tint,.61),chrome)
    if(label)signBand(m,f,0,3.317,.402,w-.114,1.201,label.key)
    else m.wall(f,0,3.317,.402,w-.114,1.201,white,'brand'+id,FX.brand)
  }
  // Small boards of the shops upstairs, one over another beside the door.
  if(label?.parts?.length&&!custom){
    // They hang on the stone pier at the end of the front, clear of the door.
    const part=label.parts[0],a=-span+.37
    m.box(f,a,0,.2,.7,3.29,.3,0xd8cdb7,0xc9bea8)
    m.wall(f,a,1.02,.35+proud,.6,.6/boards.get(part.key),white,part.key,FX.board)
  }
  if(plate){
    const a=x+1.157
    m.box(f,a,2.275,.179,.621,.33,.067,0xd6dadd)
    m.wall(f,a,2.287,.233,.597,.306,white,plate.key,FX.local)
  }
  if(!plaza){
    m.box(f,0,3.296,.384,w-.038,.039,.119,frame)
    m.box(f,0,4.513,.384,w-.038,.039,.118,shade(frame,1.4))
  }
  if(t!==2&&t!==3&&id%3!==1&&!custom)for(let k=-1;k<=1;k++){
    const a=w*k*.3
    m.beam(f.point(a,4.489,.326),f.point(a,4.66,.848),.021,frame)
    m.box(f,a,4.585,.82,.276,.093,.169,frame)
    m.box(f,a,4.572,.833,.219,.014,.132,0xffedcd)
  }
  if(label?.style==='wood'){
    timberTerrace(m,f,w,x)
  }else if(galbi){
    // Warning blocks across the doorway. The forecourt itself is kept
    // clear: on the road view it is the one stretch without a planter.
    m.floor(f,x,.074,1.32,1.86,.62,0xffd95f,'tactile',FX.tactile,6,2)
  }else if(label?.style==='optic'){
    for(const dir of [-1,1])m.box(f,dir*(span-.164),.066,.154,.317,4.49,.454,0x1544a6)
    m.box(f,0,3.192,.433,w,.127,.769,0x1649b9)
    for(let k=0;k<9;k++)m.box(f,w*(k-4)/9,3.18,.676,.372,.025,.058,white)
  }else if(custom==='estate9'||custom==='pharm'||plaza){
    // No canopy: the sheets on the glass are the whole front, or the shop
    // hangs its own.
  }else if(['awning','paris','sim','fruit','hall','tavern'].includes(label?.style)||[0,1,4,6].includes(t)&&id%5!==2&&!['sub','lobby'].includes(label?.style)){
    const aw=label?.style==='fruit'?0xab3331:label?.style==='paris'?0x13274f:label?.style==='sim'?tint:label?.style==='awning'||custom?(awnings[label.name]??0x1c4935):t===0?0x9e4230:t===1?0x263f39:t===6?0x5e3a2c:0x69765f
    const panels=custom==='tavern'?2*Math.round(w/.84):!label&&id%2===0&&t!==1?Math.max(10,Math.floor(w/.307)):6
    for(let j=0;j<panels;j++){
      const a=-span+w*j/panels,b=-span+w*(j+1)/panels
      const c=j%2===1?(panels>6?cream:shade(aw,1.08)):aw
      m.quad(f.point(a,2.87,1.064),f.point(b,2.87,1.064),f.point(b,3.291,.329),f.point(a,3.291,.329),null,c)
      m.wall(f,(a+b)*.5,2.708,1.069,b-a,.164,c)
    }
    m.box(f,0,2.701,1.064,w,.019,.037,cream)
    for(const s of [-1,1])m.beam(f.point(s*(span-.098),2.502,.132),f.point(s*(span-.098),2.892,1.02),.024,frame)
  }
  if(label?.style==='fruit'){
    const side=x>0?-1:1
    for(let k=0;k<2;k++){
      const rack=f.move(side*(span-.55-.889*k),.944)
      const h=k?.506:.321
      m.box(rack,0,.07,0,.79,h,.579,0x805137)
      m.box(rack,0,h+.07,0,.832,.138,.626,0xb67c35,0x71432e)
      for(let j=0;j<4;j++)for(let i=0;i<3;i++){
        const c=[0xe99123,0xa5ad35,0xb83c29,0x79a343][(k*2+Math.floor(rng()*2))%4]
        m.oval(rack,(j-1.5)*.194,h+.238+rng()*.066,(i-1)*.178,.173,.179,.156,c,6,3)
      }
      m.wall(rack,0,h+.122,.344,.339,.169,0xffedc7)
    }
  }
  if(label?.style==='sim'){
    for(let j=0;j<4;j++){
      const a=(j<2?-1:1)*(span-.44-.44*(j%2))
      if(Math.abs(a-x)<.986)continue
      m.box(f,a,.206,.21,.42,1.588,.052,j%2?0xfce83e:0x952265)
      m.wall(f,a,.32,.246,.36,1.33,white,'ad'+(j%4),FX.sign)
    }
  }
  if(label?.style==='paris'){
    for(let i=0;i<3;i++){
      const h=.045-i*.012
      m.box(f,0,.079,1.24+i*.286,w-.32,h,.302,0x575859,0x9b9a97)
      m.wall(f,0,.089,1.398+i*.286,w-.36,.012,0xddddcd)
    }
    for(const edge of [-1,1]){
      const a=edge*(span-.365),b=x+edge*1.395
      if((a-b)*edge<.57)continue
      const g=(a+b)/2,r=Math.abs(a-b)
      for(const end of [a,b])m.box(f,end,.11,1.831,.091,1.018,.091,0x807a73,0xe9dfc6)
      m.box(f,g,1.104,1.831,r+.12,.067,.101,0xd0cac3)
      glass.wall(f,g,.205,1.831,r,.87,0x83adab,'street',FX.glaze)
    }
  }
  if(label&&label.style==='rx'){
    const arm=f.move(span-.19,1.066,Math.PI*.5)
    m.box(arm,.626,3.481,0,1.03,.086,.077,frame)
    m.box(arm,0,3.379,0,1.08,.337,.204,0xdf3931)
    m.box(arm,0,3.012,0,.337,1.08,.21,0xdf3931)
    for(const y of [0,Math.PI]){
      const face=arm.move(0,0,y)
      m.wall(face,0,3.401,.107,1.032,.286,0xdb3024,null,FX.light)
      m.wall(face,0,3.03,.114,.281,1.036,0xdb3024,null,FX.light)
    }
  }else if(label&&w>6&&id!==7&&id%3&&!galbi&&!custom){
    const hang=f.move(span-.161,1.085,Math.PI*.5)
    m.box(hang,0,3.491,0,1.45,.59,.126,shade(tint,.52))
    for(const angle of [0,Math.PI])m.wall(hang.move(0,0,angle),0,3.519,.073,1.401,.533,white,label.key,signFx(label.key))
    for(const y of [3.56,3.96])m.box(hang,.813,y,0,.51,.053,.053,frame)
  }else if(!label&&id%4!==2){
    const sign=f.move((id%3===0?-1:1)*(span-.147),.918,Math.PI*.5)
    const sh=id%3===0?2.166:2.774
    m.box(sign,0,3.315,0,1.06,sh,.209,shade(tint,.73),chrome)
    for(const dir of [0,Math.PI])m.wall(sign.move(0,0,dir),0,3.37,.115,.986,sh-.11,white,'v'+id,FX.sign)
    for(const y of [3.69,3+sh])m.box(sign,.519,y,0,.74,.063,.088,frame)
  }
  if((id%2===1||t===0)&&(!label||id!==7&&label.style!=='optic')&&!plaza){
    const loc=f.move((x>0?-1:1)*(span-.855),1.088,-.34)
    m.box(loc,0,.211,0,.551,.887,.092,frame)
    m.wall(loc,0,.241,.052,.492,.822,white,board?.key||'poster'+t,board?FX.local:FX.brand)
    for(const s of [-1,1])m.beam(loc.point(.219*s,.058,-.36),loc.point(.219*s,1.137,.009),.026,wood)
    m.box(loc,0,.082,.02,.614,.134,.248,0x423829)
  }
  if(!galbi&&!plaza&&(t===4||rng()<.634)){
    const l=x>0?-1:1
    for(let j=0;j<(t===4?4:1);j++)bouquet(m,f,l*(span-.34-.386*j),.086,.465+(.056*j),id+j,.8+rng()*.33)
  }
}
// Oiled timber deck with two returns leaving the centre door clear.
function timberTerrace(m,f,w,x){
  const mahogany=0x503221,copper=0xb7834e
  const span=w/2
  m.box(f,0,.043,1.092,w,.082,2.02,mahogany)
  m.floor(f,0,.126,1.09,w,2.016,0x987566,'oak',FX.finish,4,1.4)
  m.floor(f,x,.132,1.194,2.07,1.91,0x386343)
  m.box(f,0,3.04,.996,w,.19,1.79,mahogany)
  m.wall(f,0,3.021,1.897,w,.229,0x7f5940,'oak',FX.finish,5,.4)
  for(let i=0;i<14;i++){
    const a=w*((i+.5)/14-.5)
    m.box(f,a,2.955,.946,.097,.098,1.787,mahogany)
    if(i%2===0)m.oval(f,a,2.941,1.55,.144,.031,.144,0xffca88,8,3,FX.light)
  }
  for(const s of [-1,1]){
    const a=s*(span-.174),b=x+s*1.42
    const len=Math.abs(a-b)
    m.box(f,a,.122,1.868,.178,2.915,.169,mahogany)
    for(const y of [.246,.867])m.box(f,(a+b)/2,y,1.887,len,.086,.088,mahogany)
    const n=Math.floor(len/.192)
    for(let j=0;j<=n;j++)m.box(f,a+(b-a)*j/n,.133,1.887,.087,.73,.059,shade(mahogany,j%2?1.14:.92))
    m.box(f,(a+b)/2,.953,1.886,len+.083,.032,.083,copper)
    for(const h of [.2,2.888])m.box(f,a,h,1.873,.193,.081,.182,copper)
    m.box(f,x+s*1.021,.14,.185,.072,3.141,.182,copper)
  }
}
export function bouquet(m,f,x,y,z,id,sz=1,plant=false){
  const seed=Math.abs(id),i=plant?3:seed%3
  const clay=[0xc49774,0xede0c8,0x8b8e89,0x697771,0xadb3ad,0xd3be99,0x9b6652][seed%7]
  const pot=(h,r)=>[y+h*sz,r*sz,r*sz,x,z]
  const fluted=seed%3===0
  m.lathe(f,[pot(0,.117),pot(.024,.125),pot(.03,.13),pot(.30,fluted?.153:.178),pot(.32,.182),pot(.37,.185),pot(.39,.194),pot(.403,.192),pot(.406,.166)],clay,14)
  m.lathe(f,[pot(.389,.173),pot(.391,.001)],0x412d21,12)
  m.lathe(f,[pot(.346,.186),pot(.36,.187)],shade(clay,.78),14)
  const top=plant?1.223:.988+.076*Math.sin(seed*5.79),width=plant?.818:.705
  const pivot=f.move(x,z,seed*1.59)
  for(let j=0;j<3;j++){
    const b=pivot.move(0,0,j*TAU/3)

    const w=(width-.042*j)*sz,lo=y+.322*sz,hi=y+(top-.036*j)*sz
    const a=b.point(0,lo,.025*sz),c=b.point(0,hi,.14*sz)
    const tone=shade(white,1-.047*j)
    const part='petals'+i
    m.quad(b.point(-w*.5,lo,0),a,c,b.point(-w*.5,hi,.035*sz),null,tone,part,FX.plant,.5,1)
    m.quad(a,b.point(w*.5,lo,0),b.point(w*.5,hi,.035*sz),c,null,tone,part,FX.plant,.5,1,.5)
    m.beam(b.point(0,y+.37*sz,.012*sz),b.point(.046*sz,y+.65*sz,.108*sz),.006*sz,0x62723a,.004*sz,4)
  }
}
// The views on either side of a door share the same employee and visitors.
// Window figures are only render proxies. They cannot be addressed through glass.
function displayPeople(a,figures,visitors,life,dt){
  const {d}=a
  const bay=windows.get(a.key)
  if(!bay)return
  const {f,depth,left,right,w,door}=bay
  const now=life.now,sign=door>0?-1:1
  if(depth>2.05&&right-left>1.24){
    const q=life.worker(d,uniform(d))
    const back=Math.min(2.47,depth-.45)
    const inset=Math.min(.47,(right-left)*.34)
    const lo=left+inset,hi=right-inset
    if(!a.person){
      a.person={k:q.k,scale:q.scale,effort:0,phase:q.phase,yaw:d.angle,move:0,pose:5}
      a.x=clamp(sign*w*.124,lo,hi);a.target=a.x;a.next=0
    }
    const person=a.person
    if(now>a.next){
      a.next=now+3+life.rng()*6
      a.target=clamp(sign*w*.119+(life.rng()-.5)*Math.min(w*.41,2.72),lo,hi)
      a.turn=(life.rng()-.5)*1.73
      a.working=life.rng()<.62?5:0
    }
    const step=clamp(a.target-a.x,-dt*.65,dt*.65)
    a.x+=step
    const walk=Math.abs(step)>.0001
    const heading=walk?Math.sign(step)*1.34:a.turn
    person.yaw+=(d.angle+heading-person.yaw)*(1-Math.exp(-dt*4.2))
    person.phase+=cycle(Math.abs(step),.65,0,person.scale)
    person.move+=((walk?.65:0)-person.move)*(1-Math.exp(-dt*8))
    person.pose=walk?0:a.working
    const [x,,z]=f.point(a.x,0,-back)
    person.x=x;person.z=z;person.base=.106
    figures.push(person)
  }
  for(const q of visitors){
    if(!q.cellar||q.target!==d)continue
    const entering=now-q.enterAt,leaving=q.returnAt-now
    const t=Math.min(entering,leaving),p=clamp(t/2.05,0,1)
    if(depth<1.16&&p>.69)continue
    const along=clamp(door,-w*.396,w*.396)
    const [x,,z]=f.point(along,0,-Math.min(.91,depth*.67))
    const stay=p===1
    const pose=stay?3:0
    let yaw=d.angle+(entering<leaving?Math.PI:0)
    if(stay)yaw=d.angle+Math.PI-sign*1.08+.23*Math.sin(now*.96+q.id)
    figures.push({x:q.x+(x-q.x)*p,z:q.z+(z-q.z)*p,base:.072+.035*p,
      k:q.k,scale:q.scale,phase:q.phase+p*9.85*(entering<leaving?1:-1),yaw,pose,move:stay?0:.82,effort:0})
  }
}

// Common moving leaves and handles are instanced separately from stationary walls.
export function slidingDoors(world,doors){
  const metal=new Instances(world,m=>{
    for(const s of [-1,1]){
      m.box(origin,.414*s,.146,0,.041,2.33,.062,black)
      line(m,origin,.414*s,.182,.033,.029,2.279,chrome)
    }
    m.box(origin,0,.157,0,.859,.081,.079,black)
    line(m,origin,0,.167,.042,.866,.055,chrome)
    m.box(origin,0,2.412,0,.868,.085,.079,black)
    m.wall(origin,0,1.352,.043,.182,.135,white,'notice0',FX.brand)
    m.wall(origin,0,.974,.035,.795,.022,0xcfd5cf)
    m.wall(origin,0,1.014,.035,.795,.008,0xfafffc)
  },132,world.materials.base,false)
  const clear=new Instances(world,m=>m.wall(origin,0,.219,0,.826,2.221,white,'street',FX.glaze),132,world.materials.glass,false)
  const poles=new Instances(world,m=>{
    m.beam([0,.635,.074],[0,1.573,.074],.028,0xb6b6a5,.028,9)
    for(const y of [.68,1.507])m.beam([0,y,0],[0,y,.081],.026,0x807a6b,.026,6)
    line(m,origin,-.007,.689,.104,.009,.841,0xf2e0b4)
  },132,world.materials.base,false)
  const list=doors.filter(d=>d.shop>=0||d.kind==='arena').map(d=>({d,key:bayKey(d.x+Math.sin(d.angle)*(1.45-d.side),d.z+Math.cos(d.angle)*(1.45-d.side)),slide:0,dx:Math.sin(d.angle),dz:Math.cos(d.angle)}))
  let keep=[],px=Infinity,pz=Infinity
  return function update(p,dt,local,life,figures){
    if(Math.abs(px-p.x)+Math.abs(pz-p.z)>7){
      px=p.x;pz=p.z
      keep=list.filter(({d})=>Math.abs(d.x-px)<62&&Math.abs(d.z-pz)<62)
      keep.sort((a,b)=>(a.d.x-px)**2+(a.d.z-pz)**2-(b.d.x-px)**2-(b.d.z-pz)**2)
      if(keep.length>66)keep.length=66
    }
    let crossing
    for(const obj of [metal,clear,poles])obj.reset()
    for(const a of keep){
      const {d,dx,dz}=a
      const x=d.x-dx*(d.side-.203),z=d.z-dz*(d.side-.203)
      const nearby=local.filter(q=>q.target===d&&(q.x-x)**2+(q.z-z)**2<7.26)
      const use=(p.x-x)**2+(p.z-z)**2<2.46**2||nearby.some(q=>q.mode==='shop'||q.enterAt&&(life.now-q.enterAt<2.22||q.returnAt-life.now<2.26))
      a.slide=clamp(a.slide+dt*(use?2.12:-1.63),0,1)
      const opening=a.slide*a.slide*(3-2*a.slide)
      const side=(p.x-x)*dz-(p.z-z)*dx
      const front=(p.x-x)*dx+(p.z-z)*dz
      if(front>-.20&&side*side+front*front<28*28&&figures.length<13)displayPeople(a,figures,nearby,life,dt)
      if(opening>.63&&Math.abs(side)<.702&&front<.325&&front>-.1&&p.vx*dx+p.vz*dz<-.53)crossing=d
      for(const sign of [-1,1]){
        const offset=sign*(.436+opening*.811)
        const u=x+dz*offset,v=z-dx*offset
        metal.place(u,v,d.angle,1,0)
        clear.place(u,v,d.angle,1,0)
        poles.place(u-dz*sign*.329,v+dx*sign*.329,d.angle,1,0)
      }
    }
    for(const obj of [metal,clear,poles])obj.update()
    return crossing
  }
}
