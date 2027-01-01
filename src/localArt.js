import * as T from 'three'
import {atlas} from './mesh.js'
import {directory} from './directory.js'

const regular='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",Arial,sans-serif'
const serif='"Batang","AppleMyungjo","Noto Serif KR",serif'
const sans='Arial,"Malgun Gothic","Apple SD Gothic Neo",sans-serif'

// Lay out large fascias before short street numbers. Each tile has a solid
// edge so even mipmapped, oblique signage doesn't bleed into adjacent signs.
export function makeDirectoryAtlas(map){
  const canvas=document.createElement('canvas')
  const width=4096
  const styles=[[128,60],[176,56],[256,64],[456,96],[174,264]]
  const entries=directory(map).panels.slice().sort((a,b)=>b.size-a.size)
  let x=0,y=0,line=0
  const rects=entries.map(sign=>{
    const [w,h]=sign.style==='flag'?[144,96]:styles[sign.size+1]
    if(x+w>width){x=0;y+=line;line=0}
    const rect=[x,y,w,h]
    x+=w;line=Math.max(line,h)
    return rect
  })
  const height=Math.ceil((y+line)/32)*32
  if(height>4096)throw Error('Sign bank overflow')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false})
  entries.forEach(({key,bg,fg,title,second,style,name},i)=>{
    const [x,y,w,h]=rects[i]
    const pad=4
    atlas[key]=[x+pad+.5,y+pad+.5,w-2*pad-1,h-2*pad-1].map((a,j)=>Math.round(a*65535/(j%2?height:width)))
    ctx.fillStyle=bg;ctx.fillRect(x,y,w,h)
    ctx.save();ctx.translate(x+pad,y+pad)
    ctx.scale((w-2*pad)/512,(h-2*pad)/100)
    ctx.beginPath();ctx.rect(0,0,512,100);ctx.clip()
    const text=(s,x,y,size,ink=fg,max=466,font=regular,weight=900)=>{
      ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=ink
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(s,x,y,max)
    }
    const fill=(color,u,v,a,b)=>{ctx.fillStyle=color;ctx.fillRect(u,v,a,b)}
    if(style==='flag'){
      // 3:2 field. Draw the taegeuk and the four trigrams along the diagonals.
      ctx.translate(256,50);ctx.scale(512/150,1)
      const angle=Math.atan2(2,3)
      ctx.save();ctx.rotate(angle)
      ctx.fillStyle='#0047a0';ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.fill()
      ctx.fillStyle='#cd2e3a';ctx.beginPath()
      ctx.arc(0,0,25,Math.PI,2*Math.PI)
      ctx.arc(12.5,0,12.5,0,Math.PI,true)
      ctx.arc(-12.5,0,12.5,0,Math.PI);ctx.fill()
      ctx.restore()
      for(const [a,bits] of [[angle+Math.PI,0],[angle,7],[-angle,5],[-angle+Math.PI,2]]){
        ctx.save();ctx.rotate(a)
        for(let i=0;i<3;i++){
          const x=37.5+6.25*i
          if(bits&(1<<i))for(const y of [-12.5,1.04])fill('#13161a',x,y,4.167,11.46)
          else fill('#13161a',x,-12.5,4.167,25)
        }
        ctx.restore()
      }
    }else if(style==='slow'){
      text('어린이',256,23,42,fg,481)
      text('보호구역',256,76,42,fg,481)
    }else if(style==='city'){
      ;['#52a054','#eeae36','#e56f26','#2079af'].forEach((col,k)=>{
        fill(col,17+29*k,36,24,51);fill(col,19+29*k,12,20,19)
      })
      text('사람이 반갑습니다',266,20,29,'#344458',203)
      text('휴먼시티',259,63,55,fg,217)
      text('수원',429,63,56,'#498257',112)
    }else if(style==='daycare'){
      text('시립',83,51,72,fg,103)
      text('금곡동',216,51,72,'#efb644',159)
      text('어린이집',396,51,72,fg,199)
    }else if(style==='address'){
      ctx.strokeStyle=fg;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(10,5,492,89,11);ctx.stroke()
      text(second,145,49,48,fg,230)
      text(title,372,48,84,fg,219,sans)
    }else if(style==='wood'){
      for(let i=0;i<27;i++)fill('#1b0d0730',i*19,0,1.46,100)
      for(let i=0;i<75;i++)fill('#b165431c',i*177%511,13*i%100,34+(i*37%82),2)
      ctx.shadowColor='#1b0c02';ctx.shadowBlur=3;ctx.shadowOffsetY=3
      text(title,246,52,82,fg,304,serif)
      fill('#a3351b',415,33,30,34);text('火',430,50,21,'#fce7d4',27,serif)
    }else if(style==='optic'){
      fill('#173998',0,81,512,19)
      text(title,252,50,80,'#ffffff',404,sans)
    }else if(style==='sub'){
      text('SUB',153,50,85,'#ffca18',168,sans)
      text('WAY',328,50,85,'#f6f8ed',185,sans)
    }else if(style==='rx'){
      const cross=bg==='#0e9b9c'?'#fff8df':'#d72725'
      fill(cross,21,39,56,22);fill(cross,38,21,21,58)
      text(title,285,49,74,fg,380)
    }else if(style==='routes'){
      fill('#235360',0,0,512,24);text(title,256,12,19,'#ffffff')
      for(let k=0;k<5;k++){
        fill(k<3?'#388e51':'#cd3732',18+k*98,30,88,35)
        text(['13-4','19','99','7800','9100'][k],62+k*98,48,27,'#ffffff',79,sans)
        for(let j=0;j<3;j++)fill('#7b8b91',19+98*k,71+j*7,87-j*9,3.6)
      }
    }else if(style==='fire'){
      text('수원남부소방서',352,22,29,'#15366e',249)
      text('호매실119안전센터',290,64,51,'#143c92',394)
      text('119',51,51,69,'#d11f32',94,sans)
    }else if(style==='badge'){
      text(second,256,18,24,'#f6f2ef',400)
      text(title,256,65,70,'#fff8e8',311,sans)
    }else if(style==='menu'){
      ctx.save();ctx.scale(5.12,1)
      fill('#f3d2a8',5,25,90,1)
      text(title,50,14,12,fg,88)
      for(const [j,[item,cost]] of entries[i].items.entries()){
        text(item,36,41+j*21,8,fg,59,regular,600)
        text(cost.toLocaleString('ko-KR'),81,41+j*21,7.4,'#ecc98c',24,sans,600)
      }
      ctx.restore()
    }else if(style==='access'){
      for(const [a,b,c,d] of [[6,3,500,3],[6,94,500,3],[6,3,7,94],[499,3,7,94]])fill('#ffffff',a,b,c,d)
      // Project the international symbol onto a single car-width surface.
      ctx.save();ctx.scale(4,1);text('♿︎',64,51,78,'#ffffff',95,'"Segoe UI Symbol",sans-serif',500);ctx.restore()
    }else if(title.startsWith('365 ')){
      ;['#df4627','#188969','#1a69b0'].forEach((v,i)=>text(title[i],29+i*36,50,78,v,38,sans))
      text(title.slice(4),308,51,74,fg,356)
    }else if(style==='home'){
      text(title,256,53,90,fg,441,sans)
    }else if(style==='estate'){
      text(title,256,49,66,fg,438)
    }else{
      const letter=/^[A-Za-z0-9 .&]+$/.test(title),light=style==='title'||style==='lobby'
      if(style==='strip')fill('#ffffff36',0,3,512,2.6)
      if(!['stop','lobby','strip','title'].includes(style)){
        ctx.shadowColor='#0000005c';ctx.shadowOffsetX=1.1;ctx.shadowOffsetY=1.7;ctx.shadowBlur=1.5
      }
      const size=second?59:letter?74:title.length<6?77:72
      text(title,256,second?35:50,size,fg,style==='strip'?465:440,letter?sans:light?regular:/한우|양꼬치|구이|국수|소고기|식당|족발|갈비|국밥|짚불/.test(name)?serif:regular,light?600:900)
      if(second)text(second,256,79,style==='stop'?33:24,fg,419,sans,700)
    }
    ctx.restore()
  })
  const tex=new T.CanvasTexture(canvas)
  tex.anisotropy=4
  tex.flipY=false
  return tex
}

