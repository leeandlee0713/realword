import {mark} from './startup.js'
import * as T from 'three'
import cafePhoto from '../data/cafes.webp'
import retailPhoto from '../data/shelves.webp'
import streetPhoto from '../data/street.webp'
import blooms from '../data/flowers.webp'
import products from '../data/goods.webp'
import streetSurfaces from '../data/materials.webp'
import {atlas} from './mesh.js'
import {random,TAU} from './space.js'
import {shops} from './art.js'
import {goods,types} from './places.js'

// A second atlas holds the high-resolution shop walls, materials, lettering and glazing references.
export async function makeRetailAtlas(){
  const images=await Promise.all([cafePhoto,retailPhoto,streetPhoto,blooms,products,streetSurfaces].map(async src=>{
    const image=new Image();image.src=src;await image.decode();return image
  }))
  const dim=3072,rand=random(9273),canvas=document.createElement('canvas')
  mark('retailStart')
  canvas.width=dim+224;canvas.height=4096
  const g=canvas.getContext('2d')
  const tile=(name,x,y,w,h,draw)=>{
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h);g.restore()
    atlas[name]=[x+2.5,y+2.5,w-5,h-5].map((n,i)=>Math.round(n*65535/(i%2?canvas.height:canvas.width)))
  }
  const fill=(c,x=0,y=0,w=768,h=192)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
  const stroke=(path,c,width=3)=>{g.lineCap='round';g.lineJoin='round';g.lineWidth=width;g.strokeStyle=c;g.stroke(new Path2D(path))}
  const grad=(x,y,w,h,a,b,side=false)=>{
    const ramp=g.createLinearGradient(x,y,side?x+w:x,side?y:y+h)
    ramp.addColorStop(0,a);ramp.addColorStop(1,b);fill(ramp,x,y,w,h)
  }
  const gothic='"Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
  const serif='Georgia, "Batang", "Songti SC", serif'
  function label(str,x,y,size,max,weight,col,font=gothic){
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle'
    g.font=weight+' '+size+'px '+font;g.fillText(str,x,y,max)
  }
  for(let i=0;i<8;i++){
    const p=[0,1,4,5,2,6,3,7][i],x=(p%2)*768,y=(Math.floor(p/2)%2)*512
    tile('wall'+i,i%4*768,Math.floor(i/4)*512,768,512,()=>{
      g.drawImage(images[p>>2],x+5,y+5,758,502,0,0,768,512)
      grad(0,0,768,65,'#0e0f1440','#1e191800')
      grad(0,444,768,68,'#0000','#180e1077')
      grad(0,0,42,512,'#1c131340','#0000',true)
      grad(726,0,42,512,'#0000','#1c131340',true)
    })
  }
  tile('street',0,1024,2112,704,(w,h)=>g.drawImage(images[2],0,0,w,h))
  // Materials under the lights and in front of the camera.
  tile('oak',2112,1024,480,480,(w,h)=>{
    fill('#ab7145',0,0,w,h)
    for(let j=0;j<12;j++){
      const k=rand()*22
      fill('rgb('+(131+k)+','+(82+k*.74)+','+(49+k*.43)+')',j*40,0,39,h)
      fill('#3d1f16',j*40,0,2,h)
      fill('#e3b68a',j*40+2,0,.87,h)
    }
    for(let j=0;j<2200;j++){
      const x=rand()*480,y=rand()*550-70
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rand()*3-1.5,y+21,x+rand()*4-2,y+52,x,y+rand()*191)
      g.lineWidth=.17+rand()*.93;g.strokeStyle=rand()>.4?'#2e191337':'#ffdcab38';g.stroke()
    }
  })
  tile('stone',2592,1024,480,480,(w,h)=>{
    fill('#e7e2db',0,0,w,h)
    for(let j=0;j<12562;j++)fill(rand()<.5?'#49413924':'#fdfdf648',rand()*480,rand()*480,rand()*3,rand()*2)
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      const x=i*120+(j%2)*60,y=j*60
      fill('#655a5066',x,y,120,2);fill('#ffffffb5',x,y+2,120,1)
      fill('#655a5066',x,y,1.55,60)
      if(i===0&&j%2===1)fill('#655a5066',0,y,60,2)
    }
  })
  const posters=[
    ['매일 아침','갓 구운 소금빵','1,800','BAKERY'],
    ['오늘의 커피','아메리카노','2,500','COFFEE'],
    ['간편한 한 끼','삼각김밥','1,300','FRESH'],
    ['생활 용품','따뜻한 핫팩','900','DAILY'],
    ['봄을 건네요','프리지어','2,100','FLOWER'],
    ['새로운 계절','데일리 모자','4,200','FASHION'],
    ['정성 가득','따뜻한 한 그릇','5,200','NOODLE'],
    ['금곡의 풍경','계절 엽서','900','PAPER']
  ]
  for(let i=0;i<8;i++)tile('poster'+i,2112+i*120,1504,120,224,(w,h)=>{
    const [a,b,c,d]=posters[i],bg=['#813722','#17473f','#ee6f31','#006c5b','#bf5170','#363c42','#972c29','#2b4761'][i]
    fill(bg,0,0,w,h)
    label(d,60,19,13,105,800,'#f6d496','Arial')
    label(a,60,42,15,104,700,'white')
    g.save();g.beginPath();g.arc(60,104,49,0,TAU);g.clip()
    const p=[0,1,4,5,2,6,3,7][i]
    g.drawImage(images[p>>2],p%2*768+176,(Math.floor(p/2)%2)*512+65,402,402,9,53,102,102);g.restore()
    label(b,60,171,16,108,700,'white')
    label(c,60,199,24,100,800,'#ffda94','Arial')
  })
  function emblem(type,x,y,fg,bg){
    g.save();g.translate(x,y)
    circle(0,0,62,fg);circle(0,0,58,bg);circle(0,0,53,fg)
    if(type===0){
      stroke('M-12 34 Q2 0 9 -34 M-3 8Q23 7 25 -8M-3 9Q-25 4-23-10 M4 -9Q-14-12-15-26M4-9Q22-10 27-25',bg,6)
    }else if(type===1){
      stroke('M-30 -10H19V2Q19 24 0 24H-11Q-30 24-30 2Z M21 -7Q43 -9 34 8Q33 12 19 13 M-33 32H30M-10-18C-24-28-5-28-13-36 M4-18C-7-28 11-28 4-36',bg,5)
    }else if(type===2)label('24',0,2,53,90,900,bg,'Arial')
    else if(type===3){fill(bg,-12,-34,24,68);fill(bg,-34,-12,68,24)}
    else if(type===4){
      for(let k=0;k<6;k++){g.rotate(TAU/6);g.beginPath();g.ellipse(0,-20,10,17,0,0,TAU);g.fillStyle=bg;g.fill()}
      circle(0,0,9,fg)
    }else if(type===5){
      stroke('M-10-18Q-10-32 0-32Q12-32 10-21L0-10V-4L36 20H-36L-3-2',bg,6)
    }else if(type===6){
      stroke('M-34 0H34Q25 29 0 29Q-28 29-34 0 M-11 34H11 M-16-9Q-10-17-16-26 M0-9Q6-17 0-31 M16-9Q22-17 16-26',bg,5)
    }else stroke('M0 -18Q-14-30-33-24V22Q-10 17 0 29Q12 17 33 22V-24Q14-30 0-18V29',bg,6)
    g.restore()
  }
  shops.forEach(([name,en,bg,fg,type],i)=>{
    const modern=i%3===2||[2,3,5].includes(type),central=i%5===1
    tile('brand'+i,i%4*768,1728+Math.floor(i/4)*192,768,192,()=>{
      fill(bg)
      grad(0,0,768,192,'#fffffb15','#10121938')
      grad(0,0,768,21,'#09151359','#09151300')
      if(!modern)for(let j=0;j<1100;j++)fill(rand()<.51?'#ffeac513':'#13100e15',rand()*768,rand()*192,rand()*83,.5+rand())
      if(type===2){
        fill('#f7bc42',0,159,768,19);fill('#6ed5bb',0,179,768,13)
      }
      if(type===3){fill('#61b793',0,172,768,20)}
      if(type===4||type===7){
        g.lineWidth=2;g.strokeStyle=fg;g.strokeRect(14,12,740,166)
      }
      const X=central?384:452,Y=type===2?65:76,weight=modern?900:700
      if(!central)emblem(type,110,type===2?81:95,fg,bg)
      const shorter=name.length<=4
      const display=shorter&&!modern?name.split('').join(' '):name
      const size=modern?94:83,max=central?654:542,font=modern?gothic:serif
      // Edge extrusion, bounced light, a bevel highlight, then the front face.
      g.save();g.shadowBlur=9;g.shadowColor='#140d09aa';g.shadowOffsetX=4;g.shadowOffsetY=7
      label(display,X+2,Y+4,size,max,weight,'#392c26a6',font)
      g.restore()
      label(display,X-1,Y-1.7,size,max,weight,'#fff5d9',font)
      label(display,X,Y,size,max,weight,fg,font)
      if(type!==2&&type!==3){
        fill(fg,X-217,145,48,1.6);fill(fg,X+169,145,48,1.6)
      }
      label(en,X,type===2?132:145,23,type===2||type===3?440:317,modern?650:500,fg,modern?'Arial':serif)
      fill('#ffffff6c',0,2,768,2);fill('#0c101732',0,186,768,6)
    })
  })
  ;['자동문','영업 중','출입구','밀어주세요'].forEach((s,i)=>tile('notice'+i,i*256,2880,256,192,()=>{
    fill(['#203a4c','#27372e','#127253','#b9562c'][i],0,0,256,192)
    g.strokeStyle='#f8f6e6';g.lineWidth=3;g.strokeRect(10,10,236,172)
    label(s,128,66,53,208,900,'#ffefcf')
    label(['◀   AUTO   ▶','OPEN','EXIT','PUSH'][i],128,129,30,200,800,'white','Arial')
  }))
  for(let i=0;i<8;i++)tile('hours'+i,1024+256*i,2880,256,192,()=>{
    fill('#152120c9',0,0,256,192);fill('#fde8bf',21,57,214,1.6)
    label('영 업 시 간',128,35,24,186,800,'#faf5e7')
    label(i===2?'24 HOURS':i===6?'11:00 – 21:00':'09:00 – 21:00',128,95,32,221,700,'white','Arial')
    label(i===2?'연중무휴':'어서 오세요',128,147,20,194,600,'#f3e9d9')
  })
  // Fine, cut-out foliage is drawn on folded intersecting surfaces; the
  // pots, stems and rims are still geometrical and cast their own shadows.
  const src=images[3],hw=src.width*.5,hh=src.height*.5
  for(let i=0;i<4;i++)tile('petals'+i,512*i,3072,512,512,()=>{
    g.imageSmoothingQuality='high'
    g.drawImage(src,(i%2)*hw+1,Math.floor(i/2)*hh+1,hw-2,hh-2,6,6,500,500)
  })
  tile('display',2048,3072,512,288,()=>{
    grad(0,0,512,288,'#16292e','#243f43')
    fill('#44b39a',0,0,512,9)
    label('금곡동',256,67,34,270,700,'#95f4cf')
    label('어서 오세요',256,138,49,456,800,'#fff7e6')
    fill('#6c8889',43,205,426,1)
    label('카드   ·   현금   ·   간편 결제',256,242,22,422,550,'#c8d8d6')
  })
  tile('reader',2048,3360,256,224,()=>{
    fill('#202933',0,0,256,224)
    fill('#98c3ad',14,13,228,48)
    label('카드를 대 주세요',128,36,23,200,800,'#162f24')
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      fill(j===3?['#ffae83','#e9c97c','#5ab48b'][i]:'#45505b',14+j*58,74+i*46,52,39)
      label(j===3?['취소','정정','확인'][i]:String(1+i*3+j),40+j*58,93+i*46,20,46,700,'#fcf9f1')
    }
  })
  tile('tag',2304,3360,256,224,()=>{
    fill('#fffbef',0,0,256,224)
    fill('#396152',0,0,256,31)
    label('금 곡 동',128,74,34,203,800,'#273c37')
    label('동 네 상 점',128,116,25,187,700,'#273c37')
    for(let i=0;i<52;i++)fill('#252929',24+i*4,157,1+rand()*2,42)
  })
  for(let i=0;i<8;i++)tile('price'+i,2560+(i%2)*256,3072+Math.floor(i/2)*128,256,128,()=>{
    const [,name,price]=posters[i]
    fill('#fff7df',0,0,256,128)
    fill('#335d50',0,0,256,9)
    label(name,128,41,29,226,700,'#162d2c')
    label(price+'원',128,91,36,224,900,'#a14320')
  })
  const stock=images[4],sw=stock.width/2,sh=stock.height/4
  for(let i=0;i<8;i++){
    tile('row'+i,i%3*1024,3584+Math.floor(i/3)*170,1024,170,(w,h)=>{
      g.drawImage(stock,(i%2)*sw+4,Math.floor(i/2)*sh+5,sw-8,sh-11,0,0,w,h)
      grad(0,0,w,26,'#1c120e66','#0000')
      grad(0,157,w,13,'#0000','#201c183b')
    })
  }
  // Locally typeset shelf-edge labels remain readable at arm's length.
  const decals=[['소금빵','1,800'],['과일 케이크','디저트'],['스낵','과자류'],['간편식','라면류'],['귤 한 봉지','3,200'],['생활용품','매일 쓰는 물건'],['동네 책방','새로 나온 책'],['봄 신상','봄 · 여름']]
  for(let i=0;i<8;i++)tile('item'+i,2048+i*128,3924,128,170,()=>{
    const [name,caption]=decals[i]
    fill('#fbfaf0',0,0,128,170)
    fill('#34463e',0,0,128,25)
    label('G E U M G O K',64,14,11,114,600,'#fff7e8','Arial')
    label(name,64,62,22,110,700,'#303d31')
    label(caption,64,103,23,108,800,'#a1392b')
    for(let i=0;i<33;i++)fill('#32312b',14+i*3,128,rand()*1.9+.54,26)
  })
  // These boards use the very same names and prices as the till.
  for(let i=0;i<8;i++)tile('menu'+i,3072,i*352,224,352,()=>{
    const paper=i===3||i===5||i===4
    const dark=paper?'#f5ede0':'#223737',ink=paper?'#3f483b':'#fffdeb'
    const col=paper?'#9e4f3f':'#ebc283'
    fill(dark,0,0,224,352)
    g.lineWidth=1.5;g.strokeStyle=col;g.strokeRect(9,9,206,334)
    const heading=({0:'오늘의 빵',1:'음료 메뉴',3:'생활용품',4:'오늘의 꽃',5:'산책 모자',6:'식사 메뉴',7:'동네 책방'})[i]||'오늘의 상품'
    label(posters[i][3],112,38,15,165,700,col,'Arial')
    label(heading,112,77,31,175,800,ink,serif)
    fill(col,30,111,164,1.5)
    goods[types[i]].forEach(([title,amount],j)=>{
      const y=149+50*j
      label(title,78,y,17,106,700,ink)
      label(amount.toLocaleString('ko-KR'),168,y,18,55,600,col,'Arial')
    })
    fill(col,30,286,164,1)
    label('수원   ·   금곡동',112,312,14,180,500,ink)
  })
  tile('concrete',3072,2816,224,384,(w,h)=>{
    const n=images[5].width*.5
    g.drawImage(images[5],n+5,8,n-12,n-18,0,0,w,h)
    fill('#e3e3da35',0,0,w,h)
    for(let i=0;i<45;i++)fill('#4b433910',rand()*w,rand()*h,.47+rand()*.81,rand()*68)
  })
  for(let i=0;i<3;i++)tile('curtain'+i,3072,3200+i*224,224,224,()=>{
    const light=i===1
    grad(0,0,224,224,light?'#a47746':'#273a4a',light?'#ffde99':'#7393a3')
    if(i===2){
      for(let j=0;j<21;j++){
        const y=j*8
        fill('#aeb8bc',0,y,224,6)
        fill('#cdd0c8',0,y,224,1)
        fill('#465360',0,y+6,224,2)
      }
    }else{
      for(let j=0;j<19;j++){
        const x=j*12
        grad(x,0,12,224,'#140f1968','#f4dfb619',true)
        if(j%2===0)fill('#1017253c',x+10,0,1.86,224)
      }
      if(i===1){
        fill('#3229219a',36,0,15,224);fill('#211d1f84',189,0,10,224)
        fill('#fff7ce67',76,6,4,218)
      }else{
        fill('#162c38aa',0,123,224,101)
        fill('#21303bcc',39,42,4,182)
      }
    }
    grad(0,0,224,21,'#10111aa7','#0000')
    grad(0,184,224,40,'#0000','#110c146b')
    grad(0,0,22,224,'#0f0e177e','#0000',true)
    grad(203,0,21,224,'#0000','#100d185a',true)
  })
  tile('extractor',3072,3872,224,224,()=>{
    fill('#b8c0c1',0,0,224,224)
    circle(112,112,108,'#5d6367');circle(112,112,103,'#161f26')
    g.save();g.translate(112,112)
    for(let i=0;i<5;i++){
      g.fillStyle='#535e60'
      g.beginPath();g.moveTo(8,1);g.bezierCurveTo(85,-50,108,-23,85,26)
      g.quadraticCurveTo(68,44,5,8);g.fill();g.rotate(TAU/5)
    }
    circle(0,0,24,'#787f7e')
    for(let j=1;j<14;j++){
      g.beginPath();g.arc(0,0,j*7.6,0,TAU);g.lineWidth=1.4;g.strokeStyle='#909a98';g.stroke()
      g.fillStyle='#929a95';g.fillRect(0,-97,1.47,194);g.rotate(Math.PI/13)
    }
    circle(0,0,15,'#adb9b5');g.restore()
  })
  const tex=new T.CanvasTexture(canvas)
  mark('retail')
  tex.flipY=false;tex.anisotropy=4
  return tex
}
