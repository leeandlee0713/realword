import {mark} from './startup.js'
import * as T from 'three'
import interiors from '../data/interiors.webp'
import materials from '../data/materials.webp'
import {random,TAU} from './space.js'
import {atlas} from './mesh.js'

// A single texture bank keeps street, housing and signage draws together.
export const shops=[
  ['금곡제과','BAKERY   &   OVEN','#a54c2e','#fff2cf',0],
  ['오후정원','G A R D E N   C O F F E E','#123d36','#ffe9b8',1],
  ['바로마트','FRESH   24','#1c8270','#ffffff',2],
  ['늘봄약국','PHARMACY','#fff8e5','#d83230',3],
  ['소담화원','S O D A M   F L O W E R S','#ffdfca','#335f44',4],
  ['스튜디오 모아','MOA   STUDIO','#38404a','#f7ead2',5],
  ['단골국수','멸치국수   ·   비빔국수   ·   수제만두','#f7dfb4','#4b251b',6],
  ['마을서점','BOOKS   &   MORE','#234370','#feefd5',7],
  ['밀과버터','FLOUR   AND   BUTTER','#ffcc69','#563319',0],
  ['COFFEE  37','로스터리   카페','#253444','#ffffff',1],
  ['오늘 편의점','O N E U L    2 4','#623c97','#f4ffb1',2],
  ['푸른약국','처방 조제   ·   건강 상담','#008276','#ffffff',3],
  ['꽃길','F L O W E R   S T U D I O','#f1e7d2','#c45266',4],
  ['MONO','L I V I N G   &   W E A R','#edd7b8','#1b2734',5],
  ['칠보손칼국수','손으로 빚은 따뜻한 한 그릇','#91342e','#ffeed5',6],
  ['책과나무','금곡동 동네책방','#51583e','#fadfba',7],
  ['모닝브레드','MORNING  BREAD','#1b5263','#fff3d1',0],
  ['산책커피','핸드드립   ·   디저트','#fcf1de','#274638',1],
  ['동네슈퍼','과일   ·   야채   ·   생필품','#dd5938','#fff7d0',2],
  ['서울옷장','SEOUL   WARDROBE','#303e62','#fffdfa',5],
  ['금곡분식','김밥   떡볶이   순대','#fabe36','#702316',6],
  ['호매실 김밥','포장 환영','#d44a38','#fff6d3',6],
  ['모퉁이식당','가정식 백반','#134457','#fae4c0',6],
  ['정든식탁','K O R E A N   D I N I N G','#4d3228','#ffeaba',6],
]
export const upper=['수학학원','바른치과','영어교실','필라테스','한결내과','금곡 태권도','피아노 교실','헤어살롱','독서실','열린한의원','소리음악학원','스터디카페','칠보부동산','일상사진관','봄날미술학원','요가 스튜디오']
export const publicNames=['금곡동 행정복지센터','서수원칠보체육관','호매실지구대','홈플러스 서수원점','수원칠보고등학교','수원중촌초등학교','칠보중학교','수원가온초등학교','칠보청소년문화의집','상촌중학교','상촌초등학교','수원금곡초등학교']
export const roads=[['금곡로','Geumgok-ro'],['금곡로196번길','Geumgok-ro 196beon-gil'],['금곡로212번길','Geumgok-ro 212beon-gil'],['서수원로','Seosuwon-ro'],['금곡로102번길','Geumgok-ro 102beon-gil'],['금곡로37번길','Geumgok-ro 37beon-gil'],['칠보로','Chilbo-ro'],['당수로','Dangsu-ro']]
export async function makeAtlas(map){
  const img=new Image(),surface=new Image()
  img.src=interiors;surface.src=materials
  await Promise.all([img.decode(),surface.decode()])
  mark('atlasStart')
  const c=document.createElement('canvas'),r=random(382)
  c.width=c.height=4096
  const ctx=c.getContext('2d',{willReadFrequently:true})
  function tile(name,x,y,w,h,draw){
    const pad=4,tw=w-2*pad,th=h-2*pad
    ctx.save()
    ctx.translate(x+pad,y+pad)
    ctx.scale(tw/w,th/h)
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    draw(w,h)
    ctx.restore()
    // Extrude edges in a small readback. Avoid repeatedly copying the entire texture.
    const block=ctx.getImageData(x,y,w,h)
    const pixels=new Uint32Array(block.data.buffer)
    for(let i=pad;i<h-pad;i++){
      const a=i*w
      pixels.fill(pixels[a+pad],a,a+pad)
      pixels.fill(pixels[a+w-pad-1],a+w-pad,a+w)
    }
    for(let j=0;j<pad;j++){
      pixels.copyWithin(j*w,pad*w,pad*w+w)
      pixels.copyWithin((h-1-j)*w,(h-pad-1)*w,(h-pad)*w)
    }
    ctx.putImageData(block,x,y)
    atlas[name]=[x+pad+.5,y+pad+.5,tw-1,th-1].map(z=>Math.round(z*65535/4096))
  }
  const fill=(col,x=0,y=0,w=512,h=512)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  function grad(a,b,x,y,w,h){
    const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);fill(g,x,y,w,h)
  }
  function disk(x,y,size,col){
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill()
  }
  function text(str,x,y,size,col,max=490,weight=800,font='Arial, "Malgun Gothic", sans-serif'){
    ctx.font=weight+' '+size+'px '+font
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(str,x,y,max)
  }
  function speckle(n,d){
    for(let i=0;i<n;i++)fill(r()<.45?'rgba(255,248,222,.17)':'rgba(28,24,31,.16)',r()*512,r()*512,1+r()*d,1+r()*d)
  }
  function swatch(index,k=1){
    const size=surface.width*.5
    ctx.globalAlpha=k
    ctx.drawImage(surface,size*(index%2)+2,size*Math.floor(index/2)+2,size-4,size-4,0,0,512,512)
    ctx.globalAlpha=1
  }
  tile('asphalt',0,0,512,512,()=>{
    fill('#747778');swatch(2,.63)
    speckle(3100,1.23)
    for(let i=0;i<16;i++){
      let x=r()*512,y=r()*512
      ctx.beginPath();ctx.moveTo(x,y)
      for(let j=0;j<10;j++){x+=r()*14-4;y+=r()*10-5;ctx.lineTo(x,y)}
      ctx.strokeStyle='rgba(49,44,46,.16)';ctx.lineWidth=1+r();ctx.stroke()
    }
  })
  tile('pave',512,0,512,512,()=>{
    // Saw-cut granite squares with a dark joint, tiny chipped edges and
    // a softer bevel on two sides of each slab.
    fill('#b8aaa6');swatch(3,.456)
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const x=i*64,y=j*64
      fill(r()<.5?'#493c350d':'#ffffff16',x,y,64,64)
      fill('#251f20cd',x,y,64,1.55)
      fill('#2b2a2ed5',x,y,1.49,64)
      fill('#f6ebd588',x+1.6,y+1.6,62,.83)
      fill('#f7e8de82',x+1.6,y+1.6,.74,62)
      fill('#392e2438',x+63.2,y+2,.9,62)
      for(let h=0;h<6;h++)fill('#332e2959',x+1+r()*61,y+.5,r()*2.3,.91+r()*1.25)
    }
    speckle(17200,1.41)
  })
  tile('lawn',1024,0,512,512,()=>{
    fill('#94ac62')
    for(let i=0;i<3500;i++)disk(r()*512,r()*512,r()*10,r()<.5?'#fede5626':'#264e3e21')
    speckle(26500,3)
    for(let i=0;i<8300;i++)fill(r()<.5?'#ede46555':'#3b622a81',r()*512,r()*512,r()*2,r()*6)
  })
  tile('tactile',1536,0,512,512,()=>{
    fill('#513c22')
    fill('#e7a51a',4,4,504,504)
    for(let i=0;i<4;i++){
      const x=24+i*124
      fill('#86581e',x+3,30,83,462)
      grad('#ffe358','#e4a41d',x+1,23,79,465)
      fill('#ffe88c',x+1,38,7.2,436)
      fill('#d89112',x+69,31,9,451)
    }
    for(let i=0;i<24000;i++)disk(r()*512,r()*512,r()*2.3,'#68482021')
    swatch(3,.14)
  })
  tile('bark',2048,0,512,512,()=>{
    swatch(0)
    ctx.globalCompositeOperation='multiply'
    grad('#fcfbfa','#efeae6',0,0,512,512)
    ctx.globalCompositeOperation='source-over'
  })
  tile('foliage',2560,0,512,512,()=>{
    // Distinct tapered leaves and the twigs connecting them stay open
    // to the sky instead of forming a dark, opaque canopy.
    for(let j=0;j<115;j++){
      const a=j*2.391,rad=Math.sqrt(r())*187,px=256+Math.cos(a)*rad,py=256+Math.sin(a)*rad
      const theta=a+(r()-.5)*1.49
      const u=Math.cos(theta),v=Math.sin(theta)
      ctx.beginPath();ctx.moveTo(px-u*54,py-v*54);ctx.lineTo(px+u*37,py+v*37)
      ctx.lineWidth=.69+r()*1.7;ctx.strokeStyle='#675e4d';ctx.stroke()
      for(let i=0;i<23;i++){
        const b=theta+(i%2?1:-1)*(.42+r()*.85),dx=Math.cos(b),dy=Math.sin(b)
        const x=px+u*(i*3-29)+(r()-.5)*28,y=py+v*(i*3-29)+(r()-.5)*28
        const br=Math.round(109+r()*131-(y-194)*.1)
        const length=r()*18+9,side=.22*length
        ctx.fillStyle='rgb('+br+','+br+','+br+')'
        ctx.beginPath();ctx.moveTo(x,y)
        for(const sign of [1,-1]){
          ctx.quadraticCurveTo(x+dx*length*.5+dy*sign*side*2,y+dy*length*.5-dx*sign*side*2,x+(sign===1?dx*length:0),y+(sign===1?dy*length:0))
        }
        ctx.fill()
      }
    }
  })
  tile('brick',3072,0,512,512,()=>{
    fill('#9e8875')
    for(let i=0;i<24;i++)for(let j=-1;j<8;j++){
      const y=i*512/24,x=j*64+i%2*32,k=Math.floor(r()*21)
      fill('rgb('+(148+k)+','+(85+k)+','+(63+k)+')',x+1,y+1,62,19.5)
    }
    speckle(22000,1.7)
  })
  tile('sand',3584,0,512,512,()=>{
    fill('#d6b189');speckle(36000,3)
  })
  // Windows, concrete panels, projections, mullions and alternating blinds.
  for(let a=0;a<8;a++)tile('fac'+a,512*a,512,512,512,()=>{
    const base=['#f8f6ee','#ddd5c5','#c4cfd1','#a9b7bb','#dfd8ca','#7b8e9a','#e4c79b','#e5ded2'][a]
    const rows=a===7?3:4,cols=a<3?3:a===6?4:2,W=512/cols,H=512/rows
    fill(base)
    for(let j=0;j<rows;j++){
      const y=j*H
      fill('#48526130',0,y,512,2);fill('#ffffff96',0,y+2,512,1.4)
      for(let i=0;i<cols;i++){
        const x=i*W
        fill('#55504435',x,y,1.3,H)
        let m=a===5?3:a===6?14:a===1?22:10
        let l=x+m,top=y+(a===5?4:14),w=W-2*m,h=H-(a<3?35:a===5?10:45)
        if(a<3 && i===1 && a!==2){l+=13;w-=26}
        fill('#515966',l-3,top-3,w+6,h+7)
        fill('#f6f3dc',l-2,top-2,w+4,h+4)
        const count=a===1?2:a<3?3:a===5?6:4
        for(let k=0;k<count;k++){
          const xx=l+k*w/count,ww=w/count
          let g=['#526676','#536472','#78929c','#6d7b84','#49606f','#809599'][Math.floor(r()*6)]
          grad(g,a===5?'#a3bfce':'#9bafbb',xx,top,ww,h)
          if(r()<.23){
            let offset=h*(.18+r()*.72)
            fill(r()<.5?'#ede3ca98':'#adbebb9c',xx,top,ww,offset)
            for(let u=1;u<offset;u+=3)fill('#ebece659',xx,top+u,ww,1)
          }
          fill('#dae2e9',xx,top,2,h)
          fill('#263446c0',xx+2,top,1.5,h)
          if(a<3||a===6)fill('#e4ebed',xx,top+h*.68,ww,2.4)
          if(a===4||a===3)fill('#fdf9d896',xx+9,top+7,ww-19,3)
        }
        grad('#121f2e82','#1f293400',l,top,w,16)
        if(a<3 && i!==1){
          fill('#747f80',l-2,top+h-28,w+5,3);fill('#e5e4de',l-2,top+h-28,w+5,1.7)
          for(let n=0;n<w;n+=8)fill('#d8dbd7',l+n,top+h-26,1.7,28)
        }
        fill('#f4f2e6',l-3,top+h+1,w+6,3);grad('#21304770','#2f384500',l-4,top+h+4,w+9,9)
        if(a===6||a===7)fill('#a45240',x,y+H-15,W,9)
      }
    }
  })
  for(let i=0;i<8;i++)tile('shop'+i,i*512,1024,512,256,()=>{
    const w=img.width/2,h=img.height/4
    ctx.drawImage(img,(i%2)*w+4,Math.floor(i/2)*h+4,w-8,h-8,0,0,512,256)
    grad('#151c2775','#26374914',0,0,512,65)
    grad('#728da220','#32476244',0,0,512,256)
  })
  for(let i=0;i<shops.length;i++){
    const [name,en,bg,fg,type]=shops[i]
    tile('s'+i,i%8*512,1280+128*Math.floor(i/8),512,128,()=>{
      fill(bg)
      if(type===3){fill(fg,34,51,57,20);fill(fg,53,31,19,60)}
      if(type===2){fill('#ffb82d',0,108,512,13);fill('#43d5bd',0,8,512,8)}
      const mid=type===3?292:256
      text(name,mid,type===2?54:48,64,fg,type===3?355:428,900)
      text(en,mid,type===2?93:100,19,fg,415,600)
    })
    tile('v'+i,i%8*128,1664+Math.floor(i/8)*384,128,384,()=>{
      fill(bg);const str=name.replace(/ /g,'').slice(0,5)
      const h=Math.min(84,300/str.length)
      for(let j=0;j<str.length;j++)text(str[j],64,190+(j-(str.length-1)/2)*h,h*.91,fg,101)
      fill(fg,18,18,92,3);fill(fg,18,363,92,3)
    })
  }
  upper.forEach((name,i)=>tile('up'+i,1024+512*(i%6),1664+128*Math.floor(i/6),512,128,()=>{
    const [,,bg,fg]=shops[(i*7+4)%shops.length]
    fill(bg);fill(fg,6,7,9,114);text(name,256,63,76,fg,433,900)
  }))
  publicNames.forEach((name,i)=>tile('pub'+i,1024+512*(i%6),2048+128*Math.floor(i/6),512,128,()=>{
    fill(i===3?'#c3343b':i===2?'#153a65':'#23485b')
    text(name,256,62,68,'#fcf9ee',472)
  }))
  roads.forEach(([name,en],i)=>tile('road'+i,1024+512*(i%6),2304+256*Math.floor(i/6),512,256,()=>{
    fill('#17599f');ctx.strokeStyle='#f9ffff';ctx.lineWidth=7
    ctx.beginPath();ctx.roundRect(10,10,492,236,15);ctx.stroke()
    text('←',69,120,75,'#ffffff',75);text('→',443,120,75,'#ffffff',75)
    text(name,256,99,91,'#fff',312)
    text(en,256,179,34,'#fff',338,600)
  }))
  map.bus.forEach((b,i)=>tile('stop'+i,(i%8)*512,2816+Math.floor(i/8)*96,512,96,()=>{
    const [title,...rest]=b[4].split('.')
    fill('#26333a');fill('#479784',0,88,512,8)
    text(title,256,rest.length?28:30,42,'#fff',486)
    text(rest.join(' · ')||'SUWON    •    BUS   STOP',256,68,rest.length?32:20,'#e2f4ea',486,700)
  }))
  for(let i=0;i<6;i++)tile('ad'+i,i*256,3200,256,384,()=>{
    fill(['#ec7e48','#216366','#f5c557','#37739b','#b8cf90','#d75c41'][i])
    disk(128,238,92,'#fff1d4')
    for(let j=0;j<5;j++){
      ctx.fillStyle=['#ffba4e','#de6644','#60955c','#20533d','#286961'][j]
      ctx.beginPath();ctx.ellipse(126,246+j*16,91,31,0,0,TAU);ctx.fill()
    }
    disk(155,181,18,'#fe913a')
    text(['동네 한 바퀴','수원 산책','어서 오세요','칠보산 가는 길','봄날의 산책','금곡에 봄'][i],128,57,42,i===2||i===4?'#1f393e':'#fff',222)
    text('SUWON     37° N',128,104,18,'#fff',215)
    text('수원특례시',128,353,20,'#ffffff',222)
  })
  tile('busLine',1536,3200,512,128,()=>{
    fill('#142126');text('13-4   수원역  방면',256,63,70,'#ffe04a',493)
  })
  tile('busLabel',2048,3200,512,128,()=>{
    fill('#e8ebec');text('수원시내버스    13-4',256,63,62,'#15646a',484)
  })
  tile('road30',2560,3200,256,256,()=>{
    disk(128,128,126,'#c32828');disk(128,128,102,'white');text('30',128,131,122,'#252939',187)
  })
  tile('road50',3009,3330,62,62,()=>{
    disk(31,31,30,'#bd2826');disk(31,31,24.2,'#fffefa');text('50',31,31,31,'#151b1f',45)
  })
  tile('open',2816,3200,256,128,()=>{
    fill('#203639');text('OPEN',128,49,53,'#ffe0a3',208);text('09:00 — 21:00',128,95,20,'#fff',209)
  })
  tile('menu',3072,3200,256,384,()=>{
    fill('#264443');text('TODAY',128,61,44,'#ffe7bc',217,600,'Georgia')
    for(let i=0;i<6;i++){
      text(['아메리카노','카페라떼','바닐라 라떼','레몬에이드','밀크티','오늘의 커피'][i],88,132+31*i,20,'#fff',135)
      text((i%3+3)+'.0',205,132+31*i,22,'#ffda9d')
    }
    text('COFFEE   &   TEA',128,339,18,'#faf6c8',199)
  })
  tile('grate',3328,3200,256,256,()=>{
    fill('#514c46')
    for(let j=0;j<12;j++)for(let i=0;i<3;i++){fill('#2f3134',9+i*84,j*20+9,69,10);fill('#94948e',11+i*84,j*20+20,66,3)}
  })
  tile('shadow',3584,3200,256,256,()=>{
    let g=ctx.createRadialGradient(128,128,0,128,128,128)
    g.addColorStop(0,'rgba(12,22,38,.57)');g.addColorStop(.6,'rgba(16,25,35,.32)');g.addColorStop(1,'rgba(19,22,38,0)');fill(g)
  })
  tile('glow',3840,3200,256,256,()=>{
    let g=ctx.createRadialGradient(128,128,0,128,128,128)
    g.addColorStop(0,'#fffffece');g.addColorStop(.13,'#ffe7a878');g.addColorStop(.35,'#ffdb8c35');g.addColorStop(1,'#ffe49100');fill(g)
  })
  for(let i=0;i<8;i++)tile('plate'+i,1792+i%4*172,3328+Math.floor(i/4)*64,172,60,()=>{
    fill(i===7||i===6?'#ecae39':'#efefec')
    fill('#355b86',0,0,7,56)
    text((13+i*7)+['하','우','마','거','소','어','바','아'][i]+' '+(4462+i*127),88,31,32,'#21262a',149)
  })
  tile('taxi',2816,3328,192,82,()=>{
    fill('#efbb50')
    text('TAXI',96,43,59,'#2c3136',166)
  })
  tile('pack',1536,3328,256,128,()=>{
    fill('#fcead0');fill('#d76235',7,8,242,105);text('REALWORD',128,62,37,'#fff3dc',220)
  })
  const numbers=[...new Set(map.buildings.map(b=>b[3]).filter(s=>/^\d{2,4}$/.test(s)))].slice(0,128)
  numbers.forEach((num,i)=>tile('no'+num,i%16*256,3584+Math.floor(i/16)*64,256,64,()=>{
    ctx.clearRect(0,0,256,64);text(num,128,33,61,'#ffffff',218,800)
  }))
  tile('parquet',1536,3456,512,128,()=>{
    fill('#9e7f5b')
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=128*i+64*(j%2),y=j*16
      fill(r()<.45?'#f2d6a7':'#fbe2bb',x+.65,y+.27,127,15.52)
      for(let q=0;q<9;q++)fill('#98694230',x+r()*61,y+r()*15,12+r()*58,.42)
    }
  })
  ;['출구    EXIT','공동 현관','안내 데스크'].forEach((s,i)=>tile(['exit','lobby','info'][i],2048+i*512+(i===2?256:0),3456,512,128,()=>{
    fill(i===0?'#137353':'#263e4b');text(s,256,64,66,'#fff',464)
  }))
  const tx=new T.CanvasTexture(c)
  tx.flipY=false
  tx.anisotropy=4
  mark('atlas')
  return tx
}

