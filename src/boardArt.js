import {tracer} from './trace.js'
import {print,write} from './lettering.js'
import {boardShape,plazaTone,unlit} from './survey.js'

export const regular='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",Arial,sans-serif'
export const serif='"Batang","AppleMyungjo","Noto Serif KR",serif'
export const sans='Arial,"Malgun Gothic","Apple SD Gothic Neo",sans-serif'
// Faces that sign shops cut their lettering in. They are used where the
// textures are baked; a device without them falls back to the plain stack.
export const head='"HYHeadLine-Medium","HY헤드라인M",'+regular
export const block='"HYGothic-Extra","HY견고딕",'+regular
export const soft='"HYGraphic-Medium","HY그래픽M","Gulim",'+regular
export const calli='"HYGungSo-Bold","HY궁서B","Gungsuh",'+serif
export const grot='"Arial Black","Franklin Gothic Heavy",'+sans
export const narrow='"Franklin Gothic Demi Cond","Arial Narrow",'+sans
export const code=s=>[...s].reduce((a,b)=>a+b.charCodeAt(0),0)

// 하비맥주, on the first floor of 금곡로197번길 78. Its name is dark slate bars
// with a white edge, each measured on the band over the cut corner, beside a
// round badge: a navy ring of print round a pale disc with a glass between
// two ears of barley, drawn finer than the view shows. The other bands carry
// the same pieces at another size, so these draw in the units of that band.
const hobby={
  gold:'#e9ae2f',
  // Read as 대형스크린 생맥주전문점; the second letter is the least sure.
  line:'대형스크린 생맥주전문점',
  name(ctx,t){
    const ink='#3f4450',edge='#f5f1e6',e=1.7
    const bars=[[142.3,33.5,160.6,38.5],[131.4,39.8,167,44.8],[169.4,32.6,180.8,71.9],[180.8,46.2,186.7,51.8],
      [198.6,33.3,207.8,65.4],[219.8,33.3,230,65.4],[207.8,46.5,219.8,51],[207.8,60.4,219.8,65.4],[238,32.5,248.8,72.2],
      [264.2,31.6,272,52.5],[279.7,31.6,287.5,52.5],[272,31.6,279.7,37.6],[272,46.5,279.7,52.5],
      [291.5,32.1,299.7,53.4],[304.9,32.1,313.5,53.4],[299.7,42,304.9,46],[270.9,55,313.5,60.4],[304.9,60.4,313.5,69.8],
      [333.2,31.2,379.3,36.4],[328,53.4,385,59],[351.2,59,360.8,69.4]]
    const ring=[149.6,58,17.9,12.3,6.1,6.8]
    ctx.fillStyle=edge
    for(const [a,b,c,d] of bars)ctx.fillRect(a-e,b-e,c-a+2*e,d-b+2*e)
    t.shape(edge,`O${ring[0]},${ring[1]},${ring[2]+e},${ring[3]+e}`)
    t.pen(edge,6.5+2*e,'M355.5,36 Q348,45.5 330.4,50.5 M356.5,36 Q364,45.5 383.6,50.5')
    ctx.fillStyle=ink
    for(const [a,b,c,d] of bars)ctx.fillRect(a,b,c-a,d-b)
    t.shape(ink,`O${ring[0]},${ring[1]},${ring[2]},${ring[3]} O${ring[0]},${ring[1]},${ring[4]},${ring[5]}`)
    t.shape(hobby.gold,`O${ring[0]},${ring[1]},${ring[4]-e},${ring[5]-e}`)
    t.pen(ink,6.5,'M355.5,36 Q348,45.5 332,50 M356.5,36 Q364,45.5 382,50')
  },
  badge(t){
    const bx=64.4,by=43.9,R=33.7
    t.shape('#efe8d2',`O${bx},${by},${R}`)
    t.shape('#2c3946',`O${bx},${by},${R-1.1}`)
    t.shape('#b9c7c5',`O${bx},${by},${R*.7}`)
    for(let k=0;k<26;k++){
      const a=k/26*2*Math.PI,c=Math.cos(a),s=Math.sin(a),far=k%3?.8:.9
      const at=(r,o=0)=>(bx+r*R*c-o*s)+','+(by+r*R*s+o*c)
      t.pen('#f1eee2',1.5,`M${at(.79)} L${at(.91)}`)
      t.pen('#f1eee2',1.1,`M${at(far,-1.8)} L${at(far,1.8)}`)
    }
    t.shape('#3a4652',`M${bx-4.6},${by-15} L${bx+4.6},${by-15} L${bx+3.2},${by+14} L${bx-3.2},${by+14} Z`)
    t.shape('#f3f1e8',`M${bx-5.2},${by-18.5} L${bx+5.2},${by-18.5} L${bx+4.8},${by-14.5} L${bx-4.8},${by-14.5} Z`)
    for(const s of [-1,1]){
      t.pen('#4e7b7c',1.1,`M${bx+s*8},${by+16} Q${bx+s*17},${by+2} ${bx+s*11},${by-16}`)
      for(let k=0;k<6;k++){
        const y=by+11-k*5,x=bx+s*(12.2+Math.sin(k*.62)*2.6)
        t.pen('#4e7b7c',1.5,`M${x},${y} L${x+s*5.2},${y-3.6} M${x},${y} L${x-s*3.6},${y-4.4}`)
      }
    }
  },
  // The English name at the right end, over a pale label and a number that
  // are too small to read: marks stand in their place.
  english(t){
    t.write('#4d3c1f','HOBBY BEER',418.4,27.7,12.7,{weight:2.7,latin:1,wide:.93})
    for(let k=0;k<4;k++){
      const u=425+k*8.8
      t.pen('#f6e9dc',1.2,`M${u},50.5 H${u+6} M${u+3},50.5 V${k%2?55:57} M${u+.6},58.6 H${u+5.6}`)
    }
    for(let k=0,u=424;k<11;k++){
      u+=k===3||k===7?14:8.2
      const mark=[`M${u},63 Q${u+5},67 ${u},71.5`,`M${u+4.5},63 Q${u-.5},67 ${u+4.5},71.5`,`M${u},63 L${u+4.6},71.5`,
        `M${u+.6},63 V71.5 M${u+4},65.5 V69.5`][(k*7+3)%4]
      t.pen('#f2dcae',2.4,mark)
      t.pen('#9b4a36',1.2,mark)
    }
  }
}

// Cafe Jin as it is written between the two rules of the cafe's board, in
// the units of that board. The awning carries the same hand, larger.
const jin=['M175,74.5 Q172,72 170.5,75 Q168,79.5 170,82 Q172,84 175.5,81.5',
  'M181.5,78.5 Q179,76.5 177.3,79 Q176,82 178,83 Q180.3,83.3 181.6,79 Q181.2,82.5 182.8,83',
  'M190,70.5 Q188,68.5 186.8,72 L184.6,86 M183.6,77.5 H189.6',
  'M191.5,80.5 H196.5 Q196.8,77 194.2,77 Q191,77.5 191.3,81 Q192,84 197.5,82.5',
  'M206.5,73 H213.8 M210.8,73 L209.2,81 Q208.4,84.5 205.4,82.8',
  'M216.2,78 L215.4,83',
  'M219.8,77.4 L218.8,83 M219.3,80 Q222.5,76 225.2,77.6 Q226.6,78.8 226,81 Q225.6,83.4 227.4,83 L229.5,81.6']
// A red cloth tied to the fence of 김바비네: 김밥/분식 in thick white letters
// with a black edge, and on the second cloth 연중무휴 in yellow over them.
// The pictures at the ends are not copied: slices of a roll stand for them.
function bunsik(ctx,fill,t,open){
  fill('#c4262c',0,0,250,90)
  const fold=ctx.createLinearGradient(0,0,0,90)
  fold.addColorStop(0,'#0000001c');fold.addColorStop(.2,'#00000000');fold.addColorStop(1,'#00000026')
  ctx.fillStyle=fold;ctx.fillRect(0,0,250,90)
  const slice=(u,v,r)=>{
    t.shape('#1d1712',`O${u},${v},${r},${r*.86}`)
    t.shape('#f1ead8',`O${u},${v},${r*.8},${r*.68}`)
    for(const [du,dv,c] of [[-.25,-.1,'#e8a23a'],[.2,-.2,'#5d8f3d'],[.05,.22,'#d9673a'],[-.1,.25,'#f0d85a']])
      t.shape(c,`O${u+du*r},${v+dv*r},${r*.2},${r*.17}`)
  }
  if(open){slice(25,63,15);slice(228,66,13)}else{slice(23,35,16);slice(35,64,15)}
  const x=open?55:60,y=open?36:24,size=open?38:43
  for(const [ink,more] of [['#14110f',4.6],['#fbf8f0',0]])t.write(ink,'김밥/분식',x,y,size,{weight:size*.145+more,cap:'round',fit:open?144:150})
  if(open)for(const [ink,more] of [['#3b1712',2.6],['#f6d23a',0]])t.write(ink,'연중무휴',80,7,19,{weight:3.1+more,cap:'round',fit:84})
}

// One stroke of a brush between two points, as a path for the pen. It starts
// in a point at its upper edge and leaves in one; an upright stroke starts in
// a point at its left edge and ends square.
function dash(x1,y1,x2,y2,w,upright){
  const l=Math.hypot(x2-x1,y2-y1),dx=(x2-x1)/l,dy=(y2-y1)/l,lead=Math.min(4.5,l/4),s=w/2-1
  const nx=upright?-dy:dy,ny=upright?dx:-dx
  const tip=(x,y,k)=>`${(x+k*dx*lead+nx*s).toFixed(2)},${(y+k*dy*lead+ny*s).toFixed(2)}:2`
  return `M${tip(x1,y1,-1)} L${x1},${y1}:${w} L${x2},${y2}:${w}`+(upright?'':` L${tip(x2,y2,1)}`)
}
// Letters cut from thick glossy plate and stood off the face of a board, as
// the road view shows them from the pavement: every stroke a dark body whose
// flat face picks up the sky as a grey core, its underside and left side dark
// below it, and a soft shadow on the board under that. A stroke is a kind and
// a path, or a kind and the numbers of a dash: kind 0 runs across, 1 is a
// heavy one, 2 stands upright.
function raised(ctx,t,strokes,{body='#15161a',core='#58626a',under='#0b0c0e',shade='#343b41'}={}){
  const scaled=(d,k)=>d.replace(/:([\d.]+)/g,(all,n)=>':'+(n*k).toFixed(2))
  const share=[.2,.28,.32]
  const paths=strokes.map(([kind,...s])=>[kind,s.length>1?dash(...s,kind===2):s[0]])
  for(const [dx,dy,blur,k,alpha] of [[-1.4,6.4,1.8,1,'70'],[-1.6,9,1,.35,'78']]){
    ctx.save();ctx.translate(dx,dy);ctx.filter=`blur(${blur}px)`
    for(const [,d] of paths)t.pen(shade+alpha,8,scaled(d,k))
    ctx.restore()
  }
  for(const k of [1,.66,.33]){
    ctx.save();ctx.translate(-k,3.2*k)
    for(const [,d] of paths)t.pen(under,8,d)
    ctx.restore()
  }
  for(const [,d] of paths)t.pen(body,8,d)
  for(const [kind,d] of paths){
    ctx.save();ctx.translate(kind===2?.9:0,kind===2?0:-.3)
    t.pen(core,8,scaled(d,share[kind]))
    ctx.restore()
  }
}
// Print too small to read in the road view: marks of its size and weight in
// its place, no two alike, that spell nothing.
function scribble(t,ink,u,v,count,size,weight=.16,gap=.2){
  for(let k=0;k<count;k++){
    const x=u+k*size*(1+gap),s=size
    const r=n=>{const q=Math.sin(u*7.13+v*3.31+k*12.9898+n*78.233)*43758.5453;return q-Math.floor(q)}
    const a=r(1),b=r(2),c=r(3)
    t.pen(ink,s*weight,`M${x+s*.1},${v+s*(.1+.25*a)} H${x+s*(.55+.4*b)} M${x+s*(.25+.5*c)},${v} V${v+s*(.45+.4*a)} M${x+s*(.05+.2*b)},${v+s*(.6+.35*c)} H${x+s*(.6+.38*a)} M${x+s*(.8+.1*b)},${v+s*.15} V${v+s*(.5+.4*c)}`)
  }
}

// Boards redrawn from the road view of July 2026: the colours, the split of
// each board and the weight of the lettering are the ones seen there. They
// are drawings made for this game, not pieces of the photographs.
export const surveyed={
  LG공인중개사사무소({fill,text}){
    fill('#ffd21c',0,0,512,100)
    text('LG 공인중개사',256,33,60,'#151515',488,block)
    fill('#17181a',0,64,512,36)
    text('(대) 298-7700',256,83,33,'#ffd21c',372,grot)
  },
  금곡LG칠보공인중개사사무소({ctx,fill,text}){
    fill('#cf2128',0,0,512,100)
    ctx.fillStyle='#ffd21c';ctx.beginPath();ctx.roundRect(12,11,146,78,9);ctx.fill()
    text('칠보',85,52,64,'#cf2128',126,block)
    text('부동산',266,52,68,'#ffffff',196,block)
    fill('#121314',376,13,124,74)
    text('금곡 LG',438,33,20,'#f3f3f0',108,regular,700)
    text('295-8811',438,63,29,'#ffffff',112,grot)
  },
  'LG빌리지 종합상가'({fill,text}){
    fill('#d6206b',0,0,512,100)
    fill('#ffffff30',0,4,512,2)
    text('LG빌리지종합상가',256,52,66,'#ffffff',470,head)
  },
  '지혜의 숲'({ctx,fill,text}){
    fill('#141519',0,0,512,100)
    text('지혜의 숲',196,54,62,'#f4f1ea',300,regular,700)
    // A brush mark stands to the right of the name.
    ctx.strokeStyle='#f4f1ea';ctx.lineCap='round'
    for(const [w,a,b,c,d,e,f] of [[7,378,66,402,18,430,44],[5,424,30,446,52,462,74],[4,392,76,430,70,470,80],[3,446,24,458,20,468,30]]){
      ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(c,d,e,f);ctx.stroke()
    }
  },
  하나로마트({ctx,fill,text}){
    fill('#1c9b52',0,0,512,100)
    ctx.fillStyle='#1468b3';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(214,0);ctx.quadraticCurveTo(150,52,0,66);ctx.fill()
    ctx.strokeStyle='#f3f7f0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(214,0);ctx.quadraticCurveTo(150,52,0,66);ctx.stroke()
    text('NH',50,27,34,'#ffffff',78,grot)
    text('하나로마트',326,55,66,'#ffffff',330,soft)
  },
  숙명피아노({ctx,fill,text}){
    fill('#4b2c5f',0,0,512,100)
    ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.lineJoin='round'
    ctx.beginPath();ctx.moveTo(26,52);ctx.lineTo(66,18);ctx.lineTo(106,52);ctx.stroke()
    fill('#ffffff',40,52,52,32)
    text('♪',66,68,30,'#4b2c5f',40,sans)
    text('숙명피아노',310,52,70,'#ffffff',372,head)
  },
  '화인아트 미술'({fill,text}){
    fill('#f8f8f3',0,0,512,100)
    fill('#25ace0',0,0,512,19)
    fill('#25ace0',0,93,512,7)
    text('화인아트 미술',256,58,68,'#e6501e',478,head)
  },
  'Annie 영어'({fill,text}){
    fill('#f6d316',0,0,512,100)
    text('Annie',176,51,86,'#151515',300,grot)
    text('영어',408,55,54,'#151515',150,head)
  },
  경희대태권도({fill,text}){
    fill('#1d4fa3',0,0,512,100)
    text('경희대태권도',256,52,70,'#ffe23a',470,head)
  },
  'JOY 음악학원'({fill,text}){
    fill('#c3186b',0,0,512,100)
    text('JOY',96,51,78,'#ffe23a',160,grot)
    text('음악학원',332,53,66,'#ffffff',300,head)
  },
  '생각의 힘'({fill,text}){
    fill('#f6d31c',0,0,512,100)
    text('생각의 힘',256,53,74,'#161616',440,calli)
  },
  // 금곡로197번길 18-37 as it stood in September 2026, west to east.
  // Words that could not be read on the road view are left off the board
  // instead of being made up: see the notes in data/README.md.
  상록회관({fill,text}){
    fill('#f5f5ef',0,0,300,190)
    fill('#dfe1d9',0,0,300,3);fill('#dfe1d9',0,187,300,3)
    text('상록회관',150,86,84,'#1f9b4e',272,head)
  },
  미소부동산({ctx,fill,text}){
    // Channel letters stand on the stone band of the building.
    fill('#d9cfba',0,0,560,100)
    for(const u of [140,280,420])fill('#c6bba5',u,0,1.4,100)
    fill('#c6bba5',0,50,560,1.2)
    ctx.save();ctx.transform(1,0,-.16,1,9,0)
    ctx.lineJoin='round';ctx.font='900 64px '+block;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.strokeStyle='#f6d532';ctx.lineWidth=7;ctx.strokeText('미소부동산',178,50,318)
    text('미소부동산',178,50,64,'#d5207a',318,block)
    ctx.restore()
    ctx.fillStyle='#1c4fa9';ctx.beginPath();ctx.roundRect(356,10,192,36,5);ctx.fill()
    text('공인중개사사무소',452,29,25,'#ffe23a',180,block)
    ctx.font='italic 900 33px '+grot;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.strokeText('T.295-8945',452,69,186)
    text('T.295-8945',452,69,33,'#1c4fa9',186,grot,'italic 900')
  },
  '미소부동산 창'({ctx,fill,text}){
    // Six red sheets fill the lights over the door, split by white joints.
    fill('#f4f1ea',0,0,300,210)
    const red='#d3222b'
    for(const [u,v,a,b] of [[0,0,76,102],[80,0,118,102],[202,0,98,102],[0,106,76,104],[80,106,118,104],[202,106,98,104]])fill(red,u,v,a,b)
    text('상가',38,52,38,'#ffffff',66,block)
    text('아파트',139,52,40,'#ffffff',106,block)
    text('토지',251,52,44,'#ffffff',86,block)
    text('오피',38,138,34,'#ffffff',66,block)
    text('스텔',38,178,34,'#ffffff',66,block)
    text('재 테 크',139,124,17,'#ffe9a8',100,block)
    text('T.295-8945',139,157,22,'#ffffff',108,grot)
    text('투자상담',139,190,21,'#ffe9a8',104,block)
    text('상가',231,141,30,'#ffffff',52,block)
    text('주택',251,182,36,'#ffffff',86,block)
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(280,133,16,0,7);ctx.fill()
    ctx.strokeStyle=red;ctx.lineWidth=2;ctx.beginPath();ctx.arc(280,133,12.8,0,7);ctx.stroke()
    text('미소',280,129,9.5,red,22,block)
    text('부동산',280,140,7,red,22,block)
  },
  '미소부동산 기둥'({fill,text}){
    fill('#f1c21e',0,0,64,330)
    ;[...'미소부동산'].forEach((c,i)=>text(c,32,40+i*62,52,'#c8242b',56,block))
  },
  '미소부동산 세로'({fill,text}){
    fill('#d61d79',0,0,60,230)
    ;[...'미소부동산'].forEach((c,i)=>text(c,30,25+i*38,36,'#ffffff',52,block))
    fill('#ffffff',5,204,50,1.5)
    text('T.295-8945',30,217,10.5,'#ffffff',52,grot)
  },
  굿프라임({fill,text}){
    fill('#d8cdb7',0,0,330,100)
    for(const u of [110,220])fill('#c5b9a2',u,0,1.4,100)
    text('굿프라임',165,52,66,'#5b5249',292,block)
    text('굿프라임',164,51,66,'#6d635a',292,block)
  },
  배부장찌개({ctx,fill,text}){
    // Stained boards, the name brushed in white round a red seal.
    fill('#1a1918',0,0,760,100)
    for(let i=1;i<8;i++)fill('#0d0d0d',i*95+((i*37)%9),0,1.3,100)
    fill('#2b2826',0,0,760,4);fill('#090909',0,95,760,5)
    const tag=(s,u,v,w,turn)=>{
      ctx.save();ctx.translate(u,v);ctx.rotate(turn)
      fill('#efe9dc',-w/2,-10,w,20);fill('#00000022',-w/2,8,w,2)
      text(s,0,.5,14.5,'#1b1a19',w-8,calli)
      ctx.restore()
    }
    tag('김치찌개',64,30,66,-.05);tag('동태탕',136,37,56,.035)
    tag('닭볶음탕',58,62,68,.04);tag('꼬막무침',132,70,66,-.03)
    text('배부장',282,52,70,'#f7f4ed',196,calli)
    fill('#c3353a',392,22,56,56)
    // The four small characters in the seal cannot be read: four pale blocks.
    for(const [u,v] of [[400,30],[424,30],[400,54],[424,54]]){
      fill('#f3e4dd',u+3,v+2,14,3);fill('#f3e4dd',u+8,v+2,3,15);fill('#f3e4dd',u+2,v+11,16,2.5)
    }
    text('찌개家',556,52,70,'#f7f4ed',200,calli)
    // Two small plates at the right end; their print is too fine to read.
    for(const v of [24,55]){
      fill('#ece6d8',672,v,64,22);fill('#1b1a19',674,v+2,60,18);fill('#ece6d8',676,v+4,56,14)
      for(let j=0;j<3;j++)fill('#3a3735',682+j*17,v+8,11,6)
    }
  },
  '배부장찌개 현판1'({fill,text}){
    fill('#2a211b',0,0,420,84);fill('#e8dec6',7,7,406,70)
    text('대한민국 대표밥집',210,43,43,'#1a1716',380,calli)
  },
  '배부장찌개 현판2'({fill,text}){
    fill('#2a211b',0,0,420,84);fill('#e8dec6',7,7,406,70)
    text('당신의 단골밥집',210,43,45,'#1a1716',380,calli)
  },
  '배부장찌개 현판3'({fill,text}){
    fill('#2a211b',0,0,560,64);fill('#e6dbc1',6,6,548,52)
    fill('#b7332f',30,20,24,24);fill('#e6dbc1',36,26,12,12)
    text('배부장찌개',300,33,36,'#1a1716',420,calli)
  },
  '굿프라임 주차장'({ctx,fill,text}){
    fill('#eef1f3',0,0,440,100)
    fill('#d5dade',0,0,440,3)
    ctx.fillStyle='#1b74d3';ctx.beginPath();ctx.roundRect(22,18,64,64,10);ctx.fill()
    text('P',54,52,56,'#ffffff',50,grot)
    text('주차장',196,45,62,'#1f6fcf',196,block)
    text('Parking',196,86,17,'#8fb4de',120,sans,700)
    text('IN/OUT',356,52,30,'#7f97b2',96,narrow,700)
    ctx.fillStyle='#d23b3b';ctx.beginPath();ctx.moveTo(407,42);ctx.lineTo(429,42);ctx.lineTo(418,62);ctx.fill()
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(413,46);ctx.lineTo(423,46);ctx.lineTo(418,55);ctx.fill()
  },
  // 금곡로197번길 18-39, September 2026, west to east.
  샤브당({ctx,fill,text}){
    fill('#8cc63f',0,0,310,100)
    fill('#a2d65a',0,0,310,4);fill('#78b030',0,95,310,5)
    text('샤브샤브전문점',50,52,11.5,'#f4fbe8',86,regular,700)
    // A white roundel with a steaming pot.
    ctx.fillStyle='#f6fbef';ctx.beginPath();ctx.arc(122,50,27,0,7);ctx.fill()
    ctx.strokeStyle='#6fae2c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(122,50,22,0,7);ctx.stroke()
    ctx.fillStyle='#6fae2c'
    ctx.beginPath();ctx.moveTo(108,50);ctx.lineTo(136,50);ctx.quadraticCurveTo(134,65,122,65);ctx.quadraticCurveTo(110,65,108,50);ctx.fill()
    ctx.beginPath();ctx.moveTo(111,46);ctx.lineTo(122,36);ctx.lineTo(133,46);ctx.fill()
    fill('#6fae2c',105,47,34,2)
    text('샤브당',228,53,58,'#ffffff',140,soft)
  },
  쉼({ctx,fill,text}){
    // Terracotta panels; the only mark is a round teal plate.
    fill('#b8693f',0,0,330,100)
    for(let i=0;i<4;i++){
      fill('#c2744a',i*82.5+3,6,76.5,88)
      fill('#8e4c2b',i*82.5,0,3,100)
    }
    fill('#8e4c2b',0,0,330,5);fill('#7c4124',0,95,330,5)
    ctx.fillStyle='#2b6d7c';ctx.beginPath();ctx.arc(165,50,37,0,7);ctx.fill()
    ctx.strokeStyle='#24596a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(165,50,35.5,0,7);ctx.stroke()
    text('쉼',165,52,42,'#e9f1f0',54,soft)
    ctx.strokeStyle='#e9f1f0';ctx.lineWidth=2;ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(140,70);ctx.lineTo(190,30);ctx.stroke()
  },
  타코의정석({ctx,fill,text}){
    fill('#efefec',0,0,330,100)
    fill('#dcdcd8',0,0,330,3);fill('#d2d2ce',0,96,330,4)
    // Three dumplings on a skewer.
    ctx.strokeStyle='#1b1b1b';ctx.lineWidth=3;ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(50,10);ctx.lineTo(50,90);ctx.stroke()
    ctx.fillStyle='#1b1b1b'
    for(const [v,r] of [[30,9],[51,13],[74,12]]){ctx.beginPath();ctx.arc(50,v,r,0,7);ctx.fill()}
    ctx.strokeStyle='#efefec';ctx.lineWidth=2.2
    ctx.beginPath();ctx.arc(50,51,6.5,.6,5.2);ctx.stroke()
    ctx.beginPath();ctx.arc(51,74,5.5,3.4,7.6);ctx.stroke()
    text('定石',77,82,9,'#1b1b1b',22,serif,700)
    text('타코의 정석',200,42,50,'#1b1b1b',230,calli)
    text('T A K O Y A K I',200,81,14,'#2b2b2b',190,serif,700)
  },
  무인치즈실내복({ctx,fill,text}){
    fill('#15161a',0,0,400,100)
    // A brown bear in a blue bib stands before the name.
    const disc=(u,v,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(u,v,r,0,7);ctx.fill()}
    disc(47,27,7.5,'#7a4a2c');disc(75,27,7.5,'#7a4a2c');disc(47,27,3.5,'#d9a58a');disc(75,27,3.5,'#d9a58a')
    disc(61,44,19,'#8a5632');disc(61,50,9,'#e8c9ad')
    disc(54,41,2.2,'#1a1412');disc(68,41,2.2,'#1a1412');disc(61,47,2.4,'#1a1412')
    ctx.fillStyle='#3f7fd6';ctx.beginPath();ctx.moveTo(47,62);ctx.lineTo(75,62);ctx.lineTo(72,86);ctx.lineTo(50,86);ctx.fill()
    disc(47,70,5,'#8a5632');disc(75,70,5,'#8a5632')
    text('cheese',214,50,66,'#b9a2ea',196,'"Arial Rounded MT Bold",'+grot)
    ctx.fillStyle='#f3f3f0';ctx.beginPath();ctx.roundRect(330,30,48,20,4);ctx.fill()
    text('수원점',354,41,13,'#15161a',42,regular,700)
  },
  'MS 기둥간판'({ctx,fill,text}){
    // Four small boards on the stone beside the stair hall door.
    fill('#d8cdb7',0,0,110,330)
    fill('#f3f1ea',6,6,98,72)
    text('가보',29,43,25,'#1b1a19',40,calli)
    fill('#c3353a',49,33,13,19)
    text('칼국수',83,43,19,'#1b1a19',38,calli)
    fill('#1f2c5c',6,86,98,72)
    text('초밥본연',55,123,23,'#f3f3f0',88,head)
    fill('#161616',6,166,98,72)
    text('루시드',55,191,22,'#f2c326',88,block)
    text('심리발달센터',55,219,13.5,'#f3f3f0',90,regular,700)
    fill('#f6f5f0',6,246,98,78)
    ctx.fillStyle='#f0a6b4';ctx.beginPath();ctx.arc(24,268,11,0,7);ctx.fill()
    ctx.fillStyle='#e58398';ctx.beginPath();ctx.ellipse(24,271,5,3.5,0,0,7);ctx.fill()
    text('국내산',68,265,15,'#1b1a19',58,block)
    text('냉동삼겹살',55,298,17,'#1b1a19',90,block)
  },
  // 금곡로197번길 70, September 2026.
  '세인트마리 여성병원'({fill,text}){
    // White letters fixed straight to the dark slats over the doors.
    fill('#25272a',0,0,520,100)
    for(let v=0;v<100;v+=20){fill('#30333a',0,v,520,3);fill('#17191b',0,v+15,520,5)}
    text('st.',63,57,25,'#f4f4f1',36,regular,700)
    text("mary's",128,53,36,'#f4f4f1',100,regular,700)
    text('세인트마리 여성병원',344,52,34,'#f4f4f1',310,block)
  },
  새봄약국({fill,text}){
    fill('#1b1c1e',0,0,600,100)
    fill('#2a2c2f',0,0,600,4);fill('#101112',0,94,600,6)
    fill('#e8334a',312,29,15,42);fill('#e8334a',298,43,43,15)
    text('새봄약국',452,52,52,'#f6f6f3',210,block)
  },
  '새봄약국 창'({fill,text}){
    // Drawn blinds with the pink letters that are stuck on the glass.
    fill('#d9d4c6',0,0,300,170)
    for(let v=0;v<170;v+=6)fill('#c2bcac',0,v+4.5,300,1.5)
    fill('#f6f6f3',28,22,42,42)
    fill('#e85a86',45,28,8,30);fill('#e85a86',34,39,30,8)
    text('약',98,112,74,'#f0719c',80,head)
    text('약',236,112,74,'#f0719c',80,head)
  },
  '새봄약국 돌출'({ctx,fill,text}){
    fill('#1b1c1e',0,0,100,100)
    ctx.fillStyle='#f8d3e0';ctx.beginPath();ctx.arc(50,50,47,0,7);ctx.fill()
    ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(50,50,43,0,7);ctx.stroke()
    text('약',50,54,58,'#ee5d8f',66,head)
  },
  '세인트마리 현수막'({ctx,fill,text}){
    fill('#9c82b4',0,0,330,330)
    fill('#a78fbe',0,0,330,110)
    text('보건복지부 지정!',165,34,27,'#f6effa',250,block)
    text('산부인과 전문병원',165,78,37,'#ffffff',292,block)
    const disc=(u,v,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(u,v,r,0,7);ctx.fill()}
    disc(118,152,37,'#f3dc8c');disc(118,152,31,'#f8ecc0')
    ctx.fillStyle='#d9472b';ctx.beginPath();ctx.moveTo(100,136);ctx.lineTo(136,136);ctx.lineTo(136,156);ctx.quadraticCurveTo(136,170,118,176);ctx.quadraticCurveTo(100,170,100,156);ctx.fill()
    disc(213,152,37,'#f3f0f5');disc(213,152,31,'#fbfafc')
    fill('#e7a8c2',209,138,8,28);fill('#e7a8c2',199,148,28,8)
    text('세인트마리여성병원은',165,214,18,'#ffffff',300,regular,700)
    text('건강보험심사평가원과 전문병원심의위원회의',165,241,15,'#ffffff',312,regular,700)
    text('평가와 심의를 거쳐 보건복지부로부터',165,266,15,'#ffffff',312,regular,700)
    text('산부인과 전문병원으로 지정받았습니다.',165,291,15,'#ffffff',312,regular,700)
  },
  '세인트마리 주차'({fill,text}){
    fill('#d685b4',0,0,220,60)
    text('세인트마리 여성병원',110,31,21,'#ffffff',204,block)
  },
  // 금곡로197번길 78, September 2026. From here on the lettering is followed
  // stroke by stroke from the sign itself instead of being set in a typeface.
  갈비꽃({ctx,fill,trace}){
    // The cream face inside the timber frame over the corner door, read from
    // the south-west: a cartouche with a point at either side, a row of dots
    // above and below the brushed name, and a red seal by the last letter.
    fill('#ebe7dc',0,0,326,200)
    const ink='#1e1c1b',flat=trace(),cx=165,cy=101
    // Each corner of the cartouche is two swells with a nick between them.
    flat.pen(ink,3.3,`M${cx-67},${cy-80} H${cx+67} Q${cx+89},${cy-75.5} ${cx+98.5},${cy-59.8} Q${cx+115},${cy-58.5} ${cx+118},${cy-31} V${cy-19}
      Q${cx+121.5},${cy-5.5} ${cx+136.7},${cy} Q${cx+121.5},${cy+5.5} ${cx+118},${cy+19} V${cy+31}
      Q${cx+115},${cy+58.5} ${cx+98.5},${cy+59.8} Q${cx+89},${cy+75.5} ${cx+67},${cy+80} H${cx-67}
      Q${cx-89},${cy+75.5} ${cx-98.5},${cy+59.8} Q${cx-115},${cy+58.5} ${cx-118},${cy+31} V${cy+19}
      Q${cx-121.5},${cy+5.5} ${cx-136.7},${cy} Q${cx-121.5},${cy-5.5} ${cx-118},${cy-19} V${cy-31}
      Q${cx-115},${cy-58.5} ${cx-98.5},${cy-59.8} Q${cx-89},${cy-75.5} ${cx-67},${cy-80} Z`)
    for(let i=0;i<11;i++)for(const v of [cy-64,cy+64]){
      const u=cx+(i-5)*10.55
      flat.pen(ink,3+1.1*(1-Math.abs(i-5)/5),`M${u},${v}`,'round')
    }
    // A small mark at either end of the name, and the roundel and the line
    // of print under it, which is too fine to read.
    for(const s of [-1,1]){
      const u=cx+s*110.5
      flat.pen(ink,1.7,`M${u},${cy-7} V${cy+7}`)
      flat.shape(ink,`M${u-s*5.6},${cy-2.6} L${u-s*3},${cy} L${u-s*5.6},${cy+2.6} L${u-s*8.2},${cy} Z`)
      flat.pen(ink,1.2,`M${u-s*10.5},${cy} H${u-s*13.5}`)
    }
    flat.pen(ink,1.5,'O89.5,142.8,7')
    for(let k=0;k<6;k++)flat.pen(ink,2.4,`M${89.5+3.5*Math.cos(k*Math.PI/3)},${142.8+3.5*Math.sin(k*Math.PI/3)}`,'round')
    for(let k=0;k<9;k++){
      const u=102+k*8.5
      flat.pen(ink,.9,`M${u},${139.6} H${u+5.6} M${u+2.8},${139.6} V${142.6} M${u+.4},${145.4} H${u+5.2}`)
    }
    // The red seal: a rounded square ring. The character in it is not legible.
    const red='#c4343c'
    flat.pen(red,2.6,'M255.6,59.6 Q256.6,57.4 259,57.6 L269.6,59.2 Q272.2,59.8 271.8,62.4 L270,76.8 Q269.6,79.4 267,79 L256.4,77.4 Q253.8,76.8 254.2,74.4 Z')
    flat.pen(red,2,'M266,64.4 L260.4,63.6 L259.4,72.6 L264.8,73.4 M262.8,66.4 L262.2,70.6')
    // 갈 비 꽃: black letters standing off the face, so each throws a soft
    // shadow. Followed in the view from the south-west with the whole sign in
    // it; the four points are the corners of the cream face in that view.
    const name=[[7,`M320.5,428.7:6.6 L347.9,426.4:7 M347.5,426.8:7 Q342,436 332.3,443:6.6 L323.7,447.7:5.6
      M357.4,420.3:7 L357.4,445.6:7.4 M360,432:4.8 L366.8,431.5:4.6
      M323.9,454.4:5.7 L363.5,451.1:5.9 L363.2,458.4:5.6 L328.6,461.6:5.6 L328.2,468:6.2 Q345,467.5 364.5,464.4:6.4`],
      [7,`M374.3,421:7 L376.2,461.6:7.2 M393.3,415.3:7.4 L396.2,457:7.6 M378.1,441.2:4.2 L393.5,438.6:4.2
      M376.4,461.4:6 L398,457.1:6.2 M408,413.4:7.6 L411.4,459.7:8.2`],
      [6.5,`M421.8,416.2:6.5 L444.5,415.2:6.8 L442.8,430.3:6.2 M449.4,410.9:6.5 L472.7,408.7:6.8 Q471,416 470,420.5:6 L476,425.6:4
      M452.3,425:5.7 L453.2,438:5.7 M422.8,442.9:7 L455,439:6.8 L484.5,435.3:2.4
      M452.9,445:5.3 L453.4,453:5.3 M426.6,456.6:7 L458,451.8:7 L487.3,447.5:2.8
      M453.8,456.8:6 Q447,465 428.7,472.3:1.8 M455.1,457.8:6.2 Q466,466 483.5,469:2.8`]]
    const t=trace([[250.4,370.3],[541.9,333.1],[560.1,524],[270.4,546.9]])
    ctx.save();ctx.translate(1.6,2.6);ctx.filter='blur(3px)'
    for(const [width,d] of name)t.pen('#3a363455',width,d,'round')
    ctx.restore()
    for(const [width,d] of name)t.pen(ink,width,d,'round')
  },
  // Two black plates on the cornice either side of that corner, seen only at
  // a slant: the letters are taken to be as wide as they are tall, which
  // gives the length of the plate; the print runs nearly from end to end.
  '갈비꽃 호매실점'({ctx,fill,trace}){
    fill('#'+plazaTone.cream,0,0,360,48)
    ctx.fillStyle='#161616';ctx.beginPath();ctx.roundRect(3,3,354,42,13);ctx.fill()
    const t=trace(),ink='#f4f3ee'
    t.write(ink,'호매실점',20,12,24,{weight:3.45,wide:.98,gap:.13})
    t.write(ink,':',129,12,24,{weight:3.65,latin:1})
    t.write(ink,'031.291.2673',144,12,24,{weight:3.35,latin:1,fit:192})
  },
  '갈비꽃 가맹점'({ctx,fill,trace}){
    fill('#'+plazaTone.cream,0,0,360,48)
    ctx.fillStyle='#161616';ctx.beginPath();ctx.roundRect(3,3,354,42,13);ctx.fill()
    const t=trace(),ink='#f4f3ee'
    t.write(ink,'가맹점문의',20,12,24,{weight:3.45,wide:.98,gap:.13})
    t.write(ink,':',156,12,24,{weight:3.65,latin:1})
    t.write(ink,'1666-9720',171,12,24,{weight:3.35,latin:1,fit:165})
  },
  // The yellow band of the beer hall on the first floor, where it crosses the
  // cut corner. Every bar of the name was measured on the band itself; the
  // letters are dark slate with a white edge. The ring of print round the
  // badge, the small line under HOBBY BEER and the telephone number beside
  // it (a mobile number, left out on purpose) are kept as marks only.
  하비맥주({ctx,fill,trace}){
    const t=trace()
    fill(hobby.gold,0,0,560,80)
    hobby.name(ctx,t)
    hobby.badge(t)
    t.write('#94392a',hobby.line,181.6,9.5,9,{weight:1.45,gap:.37})
    hobby.english(t)
  },
  // The short band on the west face, between the cut corner and the boards
  // of 한남동, 그집: the whole of the corner band again, drawn narrower. It was
  // measured from the crossing to the south-west, where it is seen aslant;
  // its length is the one that leaves the badge round.
  '하비맥주 서쪽'({ctx,fill,trace}){
    const t=trace()
    fill(hobby.gold,0,0,392,80)
    ctx.save();ctx.translate(-4.5,5);ctx.scale(.7165,.88);hobby.name(ctx,t);ctx.restore()
    ctx.save();ctx.translate(-1.25,13.5);ctx.scale(.712,.712);hobby.badge(t);ctx.restore()
    t.write('#94392a',hobby.line,133.7,13.5,8,{weight:1.3,fit:102})
    ctx.save();ctx.translate(-13.8,-.7);ctx.scale(.75,.95);hobby.english(t);ctx.restore()
  },
  // The white box sign hung upright on the west wall beside that band, under
  // the plaques of 한남동, 그집: three lines of two letters in a plain heavy
  // hand, and a small pale mark under them that cannot be made out.
  '밥도 먹는 술집'({ctx,fill,trace}){
    fill('#f0f0ec',0,0,88,160)
    const shade=ctx.createLinearGradient(0,0,0,160)
    shade.addColorStop(0,'#00000022');shade.addColorStop(.1,'#00000000');shade.addColorStop(1,'#0000000f')
    ctx.fillStyle=shade;ctx.fillRect(0,0,88,160)
    const t=trace(),ink='#1b1b1e'
    t.write(ink,'밥도',10.5,4.5,29,{weight:4.2,fit:70})
    t.write(ink,'먹는',10.5,48,33,{weight:4.3,fit:70})
    t.write(ink,'술집',10.5,87.5,33.5,{weight:4.3,fit:70})
    t.pen('#b9bcc0',1.3,'M33,135 Q40,130 46,135 Q52,140 58,135 M36,142 H55')
  },
  // The band along the south face: the same badge smaller and the name
  // narrowed, between a price over a picture of food at the corner end and a
  // price over a glass of beer at the other. Each was placed by measuring on
  // the band from straight below it. The two pictures are not copied: a heap
  // and two glasses in their colours stand for them.
  '하비맥주 남쪽'({ctx,fill,trace}){
    const t=trace()
    fill(hobby.gold,0,0,664,80)
    ctx.save();ctx.beginPath();ctx.rect(0,0,664,80);ctx.clip()
    ctx.save()
    ctx.filter='blur(2.4px)'
    const heap=new Path2D('M-8,88 L-8,30 Q8,22 22,29 Q32,9 49,1 Q58,9 64,24 Q79,28 86,45 Q92,64 84,88 Z')
    const deep=ctx.createLinearGradient(0,0,0,80)
    deep.addColorStop(0,'#b5614c');deep.addColorStop(1,'#8c4234')
    ctx.fillStyle=deep;ctx.fill(heap)
    ctx.clip(heap);ctx.filter='blur(1.7px)'
    for(let k=0;k<170;k++){
      const u=(k*37+k*k*5+11)%94-5,v=4+(k*53+k*k*3+7)%78,r=1.3+k%5*.5
      ctx.fillStyle=['#7f3528','#c2805c','#9a4634','#d6a47c','#a9523f'][k%5]+(k%5===3?'66':'8c')
      ctx.beginPath();ctx.ellipse(u,v,r*1.5,r,k,0,7);ctx.fill()
    }
    ctx.restore()
    // The glass behind the second price and the tilted one at the very end.
    ctx.save()
    ctx.filter='blur(5px)'
    ctx.fillStyle='#fdf6e266';ctx.beginPath();ctx.ellipse(603,30,27,32,0,0,7);ctx.fill()
    ctx.filter='blur(2.4px)'
    ctx.fillStyle='#f3dfa2c0';ctx.beginPath();ctx.moveTo(585,14);ctx.lineTo(622,14);ctx.lineTo(616,88);ctx.lineTo(592,88);ctx.fill()
    ctx.fillStyle='#fcf9f0e0'
    for(const [u,v,r] of [[590,11,7],[599,8,8],[609,8,8],[618,11,7]]){ctx.beginPath();ctx.arc(u,v,r,0,7);ctx.fill()}
    ctx.filter='blur(1.8px)'
    ctx.fillStyle='#f4b52a';ctx.beginPath();ctx.moveTo(629,88);ctx.quadraticCurveTo(640,46,672,22);ctx.lineTo(672,88);ctx.fill()
    ctx.fillStyle='#ffdc82b0';ctx.beginPath();ctx.moveTo(646,88);ctx.quadraticCurveTo(652,58,672,44);ctx.lineTo(672,88);ctx.fill()
    ctx.filter='blur(1px)'
    t.pen('#c98a1a',1.5,'M629,88 Q640,46 672,22')
    ctx.restore()
    ctx.restore()
    ctx.save();ctx.translate(165.5,5.7);ctx.scale(.79,.947);hobby.name(ctx,t);ctx.restore()
    ctx.save();ctx.translate(214.9-.856*64.4,45-.856*43.9);ctx.scale(.856,.856);hobby.badge(t);ctx.restore()
    t.write('#94392a',hobby.line,310.6,14,9,{weight:1.4,fit:112})
    // 1,900원 in white with a red edge, 2,500원 in dark red with a white one;
    // the first figure of the first price is the least sure. Under each 원
    // is a line of print too small to read.
    const price=(text,u,v,size,length,ink,edge)=>{
      for(const [colour,more] of [[edge,3.4],[ink,0]]){
        const width=t.write(colour,text,u,v,size,{weight:size*.2+more,latin:1,cap:'round',fit:length})
        t.write(colour,'원',u+width+size*.12,v+size*.26,size*.74,{weight:size*.15+more,cap:'round'})
      }
      for(let k=0;k<4;k++){
        const x=u+length+k*4.4,y=v+size+3.4
        t.pen('#f6ead8',.9,`M${x},${y} H${x+3} M${x+1.5},${y} V${y+2.6}`)
      }
    }
    price('1,900',24,34.5,19.5,42,'#fbf3ea','#c12f3b')
    price('2,500',559.5,39,19,57,'#8c2f3c','#fbf3ea')
  },
  // 한남동, 그집 over the first-floor windows of the west face: black letters
  // cut in a brush hand, standing off a pale glossy face. The strokes were
  // followed in the view from the lane, where the face has these four
  // corners. The small print is too fine to read there and is kept as marks:
  // a word at the top left, four words under the name, six heavy letters at
  // the top right and a line ending in a number at the bottom right.
  '한남동 그집'({ctx,trace}){
    const face=ctx.createLinearGradient(0,0,710,100)
    face.addColorStop(0,'#e9edf0');face.addColorStop(.45,'#d9dde0');face.addColorStop(1,'#bcc2c7')
    ctx.fillStyle=face;ctx.fillRect(0,0,710,100)
    const flat=trace()
    // A thin square set askew behind the first letter, and a grey smudge.
    flat.pen('#a3a9ae',.9,'M86.5,37.7 L118.4,94 L195.8,59 L161,3.6 Z')
    ctx.save();ctx.filter='blur(2px)';flat.shape('#9aa1a8b0','O92,22.5,9,4');ctx.restore()
    scribble(flat,'#5a5e63',21,7.5,5,8.6,.15,.25)
    for(const [u,count,size] of [[296,2,7.2],[328,2,7.2],[359,2,7.2],[395,4,6]])scribble(flat,'#33363b',u,87,count,size,.17,.17)
    scribble(flat,'#1f2124',632,6.5,6,9.2,.24,.16)
    scribble(flat,'#6a7076',582,82,4,7.4,.17,.15)
    scribble(flat,'#6a7076',620,83.5,13,5,.18,.3)
    // 한, 남, 동 and its comma, 그, 집.
    raised(ctx,trace([[56.8,314.8],[765,173.8],[765.5,280.1],[54.9,410.6]]),[
      [0,177,308.3,198,306,7.5],[0,166,317.5,201,316.2,8.5],[0,'O181,331.6,15.2,7.4:7'],[0,'M217,332:11 L226.5,333.2:5'],
      [1,165,356.3,225,351.7,13.5],[2,211.5,299,211,346,15.5],[2,'M167.5,341:9 L167.5,356:9'],
      [2,265.5,287,265.2,308,10.2],[0,'M261,309:10 L292,306.5:10 L296,302.5:3'],[2,306.5,279.5,306,309,10.2],
      [0,'M310,291:9 L324.5,289.5:8'],[0,264,320,316,316.6,7.5],[0,'M261,341:9 L316,336.5:9'],
      [2,'M264,319:9 L264.3,342:9'],[2,'M313.8,314:8.5 L314.2,338:8.5'],
      [1,363,272.5,420,261.5,13],[0,'M362,285.5:7 L417,279.9:7 L421.5,276.9:2'],[0,360,295.5,421,288.9,8.5],
      [2,'M364,270:8.5 L364.5,286:8.5'],[0,'O389.5,311,23,8.2:8'],[0,'M436,290.5:7 L444,293:7.5 L443.5,299:4.5 L441,303.5:2.5'],
      [0,'M485.9,247.6:2 L491,250.5:9.5 L533,242.8:10'],[2,'M533.5,240:11 L532,262:11 L530,272.5:10'],[0,'M531,272.5:7 L525.5,273.3:3.5'],
      [0,'M482,286.7:2 L487,289.5:9 L548,280.7:9 L553,277.3:5 L556.5,273.8:2'],
      [0,580,229,620,221.5,8.5],[0,'M602,231:8 L592,241:7 L581.5,248.8:3.5'],[0,'M603,233:7 L614,240.5:7 L623,245.5:3.5'],
      [2,631.5,215.5,631,245.5,10.2],[2,585,255.5,585.5,280,10],[2,637,252,637.5,276.5,9.5],
      [0,'M588,267:7.5 L636,260.5:7.5'],[0,'M582,281:9 L640,274.5:9']])
  },
  // The board either side of it: four pale plaques on dark red-brown, each
  // written down its length. The writing cannot be read and is kept as marks.
  '한남동 목판'({ctx,fill,trace}){
    fill('#6b3d33',0,0,236,134)
    const shade=ctx.createLinearGradient(0,0,0,134)
    shade.addColorStop(0,'#00000038');shade.addColorStop(.1,'#00000000');shade.addColorStop(1,'#00000018')
    ctx.fillStyle=shade;ctx.fillRect(0,0,236,134)
    const flat=trace()
    for(let k=0;k<4;k++){
      const u=25.6+k*49.2
      fill('#2a161280',u+1.5,13,34.6,96)
      fill('#e9e5d8',u,11,34.6,96)
      fill('#00000014',u+30.6,11,4,96)
      for(let j=0;j<7;j++){
        const size=j<5?11:8
        scribble(flat,'#5a534e',u+(34.6-size)/2+(j%2?1:-.8),16+j*12.6+(j>4?2:0),1,size,j<5?.14:.13)
      }
    }
  },
  // 카페진 on the ground floor of the west face: a pale board, the name small
  // and thin at its middle (the two letters without a final stand shorter
  // than 진) and Cafe Jin in a running hand between two fine rules under it.
  // Every bar was measured on the board from the lane.
  카페진({ctx,fill,trace}){
    fill('#e6e9ec',0,0,400,113)
    const shade=ctx.createLinearGradient(0,0,0,113)
    shade.addColorStop(0,'#0000001c');shade.addColorStop(.12,'#00000000');shade.addColorStop(1,'#0000000e')
    ctx.fillStyle=shade;ctx.fillRect(0,0,400,113)
    const t=trace(),ink='#2a2c31',thin='#4a5260',rule='#6a7078'
    t.pen(ink,1.9,'M143.5,33.7 H155 V47.6 M143.8,40.6 H155 M169.5,31.2 V49.6 M169.5,41.3 H176.6','square')
    t.pen(ink,1.9,'M182.6,34.4 H197.6 M182.4,50.8 H198.2 M186.6,34.4 V50.8 M192.9,34.4 V50.8 M198.5,42.3 H205 M205,34 V51.8 M213.8,32.6 V51','square')
    t.pen(ink,1.9,'M218.8,28.8 H231.3 L229,36 Q227.5,41 225.3,43.8 M228.6,37 L236.6,42.2 M243.6,25.2 V41.8 M232.9,47.4 V57 H246.6','square')
    for(const d of jin)t.pen(thin,1.1,d,'round')
    t.pen(thin,1.5,'M216.8,74.8','round')
    t.pen(rule,1,'M125.2,78 H161 M233.2,77.5 H273.7')
  },
  // KUDOS beside it: a plain cream board with a thin dark rule over the name
  // in roman capitals, thick stems and hairline serifs. The letters are
  // drawn a hundred units tall and set to the widths measured on the board.
  KUDOS({ctx,fill,trace}){
    fill('#d9cbb6',0,0,315,105)
    const shade=ctx.createLinearGradient(0,0,0,105)
    shade.addColorStop(0,'#0000001e');shade.addColorStop(.12,'#00000000');shade.addColorStop(1,'#00000010')
    ctx.fillStyle=shade;ctx.fillRect(0,0,315,105)
    const t=trace(),ink='#2f2925'
    t.pen(ink,1.5,'M124.5,38.2:1.9 L160,38.6:1.5 L204.8,38.2:1.1')
    const letters=[
      [0,[[15,'M14,0 V100'],[3,'M0,1.5 H28 M0,98.5 H28 M60,1.5 H86 M58,98.5 H88'],[5,'M74,2 L21,55'],[14,'M34,42 L73,98']]],
      [100.8,[[15,'M16,0:15 L16,64:15 Q16,99 50,99:9 Q84,99 84,64:5 L84,0:5'],[3,'M2,1.5 H30 M70,1.5 H98']]],
      [215.9,[[15,'M16,0 V100'],[3,'M2,1.5 H30 M2,98.5 H30'],[4,'M16,2.5:4 L40,2.5:4 Q88,2.5 88,50:15 Q88,97.5 40,97.5:4 L16,97.5:4']]],
      [421.2,[[4,'M58,22:4 Q56,2 34,2:5 Q8,2 8,24:9 Q8,42 33,50:15 Q60,58 60,76:9 Q60,98 32,98:5 Q8,98 5,76:4'],[3,'M58,4 V26 M5,74 V96']]],
    ]
    ctx.save();ctx.translate(134.2,46.2);ctx.scale(.132,.138)
    for(const [u,strokes] of letters){
      ctx.save();ctx.translate(u,0)
      for(const [width,d] of strokes)t.pen(ink,width,d)
      ctx.restore()
    }
    ctx.translate(325,0)
    t.shape(ink,'O41,50,41,51 O41,50,26,45.5')
    ctx.restore()
  },
  // From here on, what is black on a board whose print stands alone (letters
  // on stone, on canvas or on glass) is cut away where the board hangs: only
  // the bright strokes are kept, in their own colour or in the colour the
  // wall gives them.
  // KUDOS BAKE SHOP in small white capitals on the fall of the rust awning,
  // and the four narrow words stuck on the glass beside the door, set to the
  // right as they are there.
  'KUDOS 차양'({fill,trace}){
    fill('#000000',0,0,150,16)
    trace().write('#ffffff','KUDOS BAKE SHOP',75,2.6,11.5,{weight:1.5,latin:.94,align:'center',fit:144})
  },
  'KUDOS 창'({fill,trace}){
    fill('#000000',0,0,72,64)
    const t=trace()
    ;['COFFEE','SALTBREAD','BAGEL','CAKE'].forEach((s,i)=>t.write('#ffffff',s,70,2.5+i*15.8,11.7,{weight:1.9,latin:1,wide:.64,align:'right'}))
  },
  // Cafe Jin on the fall of the navy awning, in the hand of the board above.
  '카페진 차양'({ctx,fill,trace}){
    fill('#000000',0,0,104,32)
    const t=trace()
    ctx.save();ctx.translate(-269.2,-108.8);ctx.scale(1.62,1.62)
    for(const d of jin)t.pen('#ffffff',1.25,d,'round')
    t.pen('#ffffff',1.7,'M216.8,74.8','round')
    ctx.restore()
  },
  // The white tube that stands on the turf before the cafe. The print goes
  // round it, so the board is its whole girth and the words keep to the
  // middle. Read from the lane; the top line is the least sure.
  '카페진 입간판'({fill,trace}){
    fill('#f2f2ee',0,0,140,150)
    const t=trace(),ink='#24262b'
    t.pen(ink,1.6,'M61,12 H79 L77,25 Q70,29 63,25 Z M79,15 Q85,16 84,20 Q83,23 78,23')
    t.write(ink,'COFFEE',70,36,9,{weight:1.5,latin:1,align:'center'})
    t.write(ink,'24H',70,55,21,{weight:3.6,latin:1,align:'center'})
    t.write(ink,'TAKE OUT',70,88,10.5,{weight:1.8,latin:1,align:'center',fit:50})
    t.pen(ink,1,'M46,106 H94')
    t.write(ink,'CAFE JIN',70,113,10.5,{weight:1.8,latin:1,align:'center',fit:50})
  },
  // 김바비네 at the north end of the west wall: a yellow box whose top is a
  // plain strip over a row of dark studs, the name in white block letters
  // that throw a dark edge down to the right, 김밥전문점 small at the lower
  // left and a black plate with the shop's telephone number at the lower
  // right. The uprights of the name are heavier than its bars, and 바 is the
  // widest of the four. 바비네 was measured from the lane straight before the
  // box, 김 and the small line from the corner crossing, where no tree stands
  // before them.
  김바비네({ctx,fill,trace}){
    fill('#f4d21f',0,0,560,162)
    fill('#f8dc3c',0,0,560,26)
    for(let u=2;u<558;u+=8.6)fill('#3a3413',u,27,4.6,3.4)
    fill('#d9b813',0,31.4,560,1)
    const t=trace()
    const stems='M151,38.2 V76 M174.5,38 V78 M129.5,82.5 V108 M174.5,82.5 V108 M191.5,38 V108 M228.5,38 V108 M249,38 V108 '+
      'M292.5,38 V108 M325.5,38 V108 M349.5,38 V108 M370.5,38 V108 M405,38 V108 M421,38 V108'
    const bars='M119,43 H156.5 M124,87 H180 M124,103.5 H180 M191.5,70 H228.5 M191.5,103.5 H228.5 M249,72 H270 '+
      'M292.5,70 H325.5 M292.5,103.5 H325.5 M370.5,103.5 H396 M388,70 H405'
    for(const [ink,du,dv] of [['#2b2a25',3.4,3.7],['#fbfaf2',0,0]]){
      ctx.save();ctx.translate(du,dv);t.pen(ink,11,stems);t.pen(ink,9.4,bars);ctx.restore()
    }
    t.write('#2a2410','김밥전문점',25,132.5,18.5,{weight:3.5,fit:110})
    ctx.fillStyle='#161616';ctx.beginPath();ctx.roundRect(442,119,104,19,6);ctx.fill()
    t.write('#f6e27c','T.031-227-0993',449,123.4,10.4,{weight:1.5,latin:1,fit:90})
  },
  '김밥분식 현수막'({ctx,fill,trace}){bunsik(ctx,fill,trace(),false)},
  '김밥분식 연중무휴'({ctx,fill,trace}){bunsik(ctx,fill,trace(),true)},
  // The round sign standing out from the pier beside it: a white disc with
  // 김밥 in black. The black is cut away, so the black body of the sign shows
  // as its rim and through the letters.
  '김밥 돌출'({fill,trace}){
    fill('#000000',0,0,60,60)
    const t=trace()
    t.shape('#f6f5ef','O30,30,26.5')
    t.write('#000000','김밥',9.5,18.5,21,{weight:3.5,fit:41})
  },
  // The sky-blue cloth hung down each pier of the north-west corner door.
  // The last figures of the number are the least sure.
  '세인트폴 분양'({ctx,fill,trace}){
    fill('#3aa3df',0,0,130,330)
    const fold=ctx.createLinearGradient(0,0,130,0)
    fold.addColorStop(0,'#00000014');fold.addColorStop(.5,'#ffffff10');fold.addColorStop(1,'#0000001c')
    ctx.fillStyle=fold;ctx.fillRect(0,0,130,330)
    const t=trace(),white='#fbfcfd',navy='#173a63'
    t.write(white,'분양/임대문의',65,10,14.5,{weight:2.3,align:'center',fit:108})
    ctx.fillStyle=white;ctx.beginPath();ctx.roundRect(8,33,114,25,4);ctx.fill()
    t.write('#d3262c','031)227-1322',65,38.5,14.5,{weight:2.5,latin:1,align:'center',fit:100})
    t.write(white,'세인트폴',65,72,27,{weight:5,align:'center',fit:108})
    t.write(white,'프라자',65,108,36,{weight:6.4,align:'center',fit:104})
    // Four white panels; the words that sell are red, the rest navy.
    const red='#d3262c'
    const box=(v,lines)=>{
      const two=lines.length>1
      ctx.fillStyle=white;ctx.beginPath();ctx.roundRect(10,v,110,36,5);ctx.fill()
      lines.forEach((parts,i)=>{
        const size=two?11.5:15,o={weight:two?1.9:2.5},space=size*.42
        const widths=parts.map(([s])=>print(s,0,0,size).width)
        const all=widths.reduce((a,b)=>a+b,0)+space*(parts.length-1),k=two?1:Math.min(1,92/all)
        let u=65-all*k/2
        parts.forEach(([s,ink],j)=>{t.write(ink,s,u,v+(two?5+i*14.5:10.5),size,{...o,wide:k});u+=(widths[j]+space)*k})
      })
    }
    box(162,[[['병원',navy],['10년',navy]],[['임대확정',red]]])
    box(204,[[['수익률',navy],['10%',navy],['↑',red]]])
    box(246,[[['1500평',red],['규모',navy]]])
    box(288,[[['호매실역',navy]],[['초역세권',navy]]])
  },
  // cafe theonn on the pale yellow canvas over the cafe on the park side:
  // small round letters in two close lines, dark brown. Only their right end
  // was seen clear of a tree, so where the lines begin is an estimate.
  카페더온({ctx,fill,trace}){
    fill('#'+plazaTone.butter,0,0,312,80)
    const fold=ctx.createLinearGradient(0,0,0,80)
    fold.addColorStop(0,'#00000018');fold.addColorStop(.25,'#00000000');fold.addColorStop(1,'#0000001a')
    ctx.fillStyle=fold;ctx.fillRect(0,0,312,80)
    const t=trace(),ink='#3f3229'
    const glyph={c:['M.85,.24 Q.7,0 .45,0 Q0,0 0,.5 Q0,1 .45,1 Q.7,1 .85,.76',.85],a:['O.42,.5,.42,.5 M.84,0 V1',.92],
      f:['M.72,-.3 Q.3,-.42 .3,-.1 V1 M0,0 H.64',.62],e:['M.02,.5 H.86 Q.86,0 .44,0 Q0,0 0,.5 Q0,1 .46,1 Q.72,1 .84,.8',.88],
      t:['M.3,-.28 V.75 Q.3,1 .64,.97 M0,0 H.64',.64],h:['M0,-.38 V1 M0,.36 Q.1,0 .42,0 Q.78,0 .78,.4 V1',.82],
      o:['O.45,.5,.45,.5',.92],n:['M0,0 V1 M0,.36 Q.1,0 .42,0 Q.78,0 .78,.4 V1',.82]}
    const line=(text,u,v,size)=>{
      for(const ch of text){
        const [d,wide]=glyph[ch]
        ctx.save();ctx.translate(u,v);ctx.scale(size,size);t.pen(ink,.17,d,'round');ctx.restore()
        u+=(wide+.2)*size
      }
    }
    line('cafe',66,17,19);line('theonn',66,43,19)
  },
  // White letters standing on the stone of the cut corner, three floors up,
  // and the print of the small dark plate beside them. Thin, and read from
  // the crossing a long way below.
  '더온 산후조리원'({fill,trace}){
    fill('#000000',0,0,460,70)
    const t=trace()
    t.write('#ffffff','더온 산후조리원',6,9,52,{weight:6,fit:372})
    t.write('#ffffff','THE ONN',397,25,15,{weight:1.8,latin:1,fit:56})
  },
  // 대박 PC 슬롯 over the filmed windows of the south wall: thick round
  // letters, yellow with PC in red.
  '대박 PC'({fill,trace}){
    fill('#000000',0,0,330,66)
    const t=trace(),yellow='#ffd51f'
    t.write(yellow,'대박',7,8,50,{weight:11,cap:'round',fit:106})
    t.write('#ff4a38','PC',127,8,50,{weight:10.5,latin:1,cap:'round',fit:78})
    t.write(yellow,'슬롯',216,8,50,{weight:11,cap:'round',fit:106})
  },
  // The film over those windows: the name again in the same yellow and red
  // across the middle of a blue sky, between two rows of game pictures. None
  // of the pictures is copied: flat shapes in the same colours stand for
  // them.
  '대박 필름'({ctx,fill,trace}){
    const sky=ctx.createLinearGradient(0,0,0,100)
    sky.addColorStop(0,'#3f8fe0');sky.addColorStop(1,'#1d4f9c')
    ctx.fillStyle=sky;ctx.fillRect(0,0,200,100)
    const blob=(u,v,a,b,c,turn=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(u,v,a,b,turn,0,7);ctx.fill()}
    for(let k=0;k<4;k++){
      const u=k*50
      fill(['#2f9a4d','#f0b429','#7a3fb8','#d9472b'][k],u+2,3,46,29)
      blob(u+25,18,12,11,['#8a5a32','#f6d23a','#e8e2d4','#3fb8a8'][k],k*.4)
      blob(u+12,9,6,3,'#ffffff55');blob(u+39,12,4,2.5,'#ffffff40')
      fill(['#d9472b','#2f9a4d','#f0b429','#7a3fb8'][k],u+2,70,46,27)
      blob(u+25,84,14,8,['#f6e27c','#f6f1e2','#d9472b','#f0b429'][k])
    }
    const t=trace()
    for(const more of [4.4,0]){
      const ink=c=>more?'#14161c':c
      t.write(ink('#ffd51f'),'대박',9,37.5,27,{weight:5.4+more,cap:'round',fit:62})
      t.write(ink('#ff4a38'),'PC',79,37.5,27,{weight:5.2+more,latin:1,cap:'round',fit:42})
      t.write(ink('#ffd51f'),'슬롯',129,37.5,27,{weight:5.4+more,cap:'round',fit:62})
    }
  },
  // Letting notices taped inside the glass of the unlet unit on the south
  // wall. The name on the blue one could not be read: marks stand for it.
  '상가문의 빨강'({fill,trace}){
    fill('#f4f3ee',0,0,150,44)
    const t=trace(),red='#cf2a2e'
    t.write(red,'상가문의',6,10,24,{weight:4,fit:62})
    t.write(red,'246-0042',75,10,24,{weight:3.6,latin:1,fit:69})
  },
  '임대문의 빨강'({fill,trace}){
    fill('#f4f3ee',0,0,210,44)
    const t=trace(),red='#cf2a2e'
    t.write(red,'임대문의',5,11,22,{weight:3.8,fit:52})
    t.write(red,'미소부동산',63,11,22,{weight:3.4,fit:66})
    t.write(red,'295-8945',136,11,22,{weight:3.4,latin:1,fit:69})
  },
  '상가문의 파랑'({fill,trace}){
    fill('#f4f3ee',0,0,150,44)
    const t=trace(),blue='#1f4fb0'
    t.write(blue,'상가문의',6,10,24,{weight:4,fit:60})
    scribble(t,blue,72,13,2,16,.17,.2)
    t.write(blue,'부동산',108,12,20,{weight:3.2,fit:37})
  },
  // The standing banner of the beer hall by the stair doors: its badge and
  // name under a glass of beer. The glass is drawn, not copied, and the
  // lines of print cannot be read.
  '하비맥주 배너'({ctx,fill,trace}){
    fill('#2b231e',0,0,60,180)
    const t=trace()
    scribble(t,'#f1e7d0',12,10,5,6,.17,.2)
    scribble(t,'#f1e7d0',13,22,7,4.1,.17,.2)
    const beer=ctx.createLinearGradient(0,40,0,130)
    beer.addColorStop(0,'#f0b63a');beer.addColorStop(1,'#c9801c')
    ctx.fillStyle=beer;ctx.beginPath();ctx.moveTo(15,52);ctx.lineTo(45,52);ctx.lineTo(41,132);ctx.lineTo(19,132);ctx.fill()
    ctx.fillStyle='#fbf7ea';ctx.beginPath();ctx.ellipse(30,50,16.5,9,0,0,7);ctx.fill()
    for(const [u,v,r] of [[20,45,6],[30,42,7],[40,45,6]]){ctx.beginPath();ctx.arc(u,v,r,0,7);ctx.fill()}
    fill('#ffffff40',20,60,3,62)
    fill('#3a2f28',0,142,60,38)
    ctx.save();ctx.translate(4,146);ctx.scale(.2,.2);hobby.badge(t);ctx.restore()
    t.write('#fbf8ee','하비맥주',27,150,8.5,{weight:1.7,fit:29})
    scribble(t,'#cdbf9f',8,168,8,4.6,.16,.22)
  },
  // Two signs high on the cut corner that could not be read: white letters
  // beside a red mark of two rings on the stone between the sixth and seventh
  // floors, and a yellow board on the parapet. Marks stand for the letters.
  '미상 6층 간판'({fill,trace}){
    fill('#000000',0,0,300,60)
    const t=trace()
    t.pen('#ff3b30',5,'O32,30,21 O32,30,10.5')
    scribble(t,'#ffffff',66,14,7,27,.16,.2)
  },
  '미상 옥상 간판'({fill,trace}){
    fill('#e6c440',0,0,288,48)
    const t=trace()
    t.pen('#3b3424',3.3,'O27,24,13.5 O27,24,6.7')
    scribble(t,'#3b3424',52,11.5,8,24,.17,.18)
  },
  // 수제갈비전문점, small letters set straight on the cream cornice.
  수제갈비전문점({fill,trace}){
    fill('#000000',0,0,120,16)
    trace().write('#ffffff','수제갈비전문점',60,1.8,12.4,{weight:1.75,align:'center',fit:116})
  },
  '굿프라임 기둥간판'({ctx,fill,text}){
    // Three small boards fixed one over another to the pier of the drive.
    fill('#8d887f',0,0,100,330)
    fill('#f3f3f0',4,4,92,100)
    fill('#17181a',30,12,40,40);text('n5',50,33,26,'#f3f3f0',34,grot)
    text('HAIR ROOM',50,66,12.5,'#17181a',84,sans,700)
    text('2F',50,86,15,'#17181a',40,grot)
    fill('#f6f5f0',4,112,92,104)
    ctx.save();ctx.beginPath();ctx.rect(4,112,92,104);ctx.clip()
    for(const [c,o] of [['#d9342d',0],['#f2c326',9],['#2458b3',18]]){
      ctx.fillStyle=c
      ctx.beginPath();ctx.moveTo(58+o,112);ctx.lineTo(67+o,112);ctx.lineTo(96,141-o);ctx.lineTo(96,150-o);ctx.fill()
      ctx.beginPath();ctx.moveTo(4,178+o);ctx.lineTo(4,187+o);ctx.lineTo(42-o,216);ctx.lineTo(33-o,216);ctx.fill()
    }
    ctx.restore()
    text('해태',50,150,34,'#d9342d',70,block)
    text('식육점',50,183,19,'#d9342d',66,block)
    fill('#c7332c',4,224,92,102)
    text('마사지',50,244,21,'#ffe23a',82,block)
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(50,274,11,0,7);ctx.fill()
    text('2F',50,275,13,'#c7332c',20,grot)
    text('주차장',50,305,22,'#ffffff',82,block)
  }
}

// A sign face is lit unevenly by the tubes behind it, and rain leaves faint
// runs below the cap of its box.
export function weathered(ctx,name,w,h){
  ctx.shadowColor='transparent'
  const glow=ctx.createLinearGradient(0,0,0,h)
  glow.addColorStop(0,'#00000026');glow.addColorStop(.2,'#00000000')
  glow.addColorStop(.78,'#00000000');glow.addColorStop(1,'#00000030')
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  const seed=code(name)
  ctx.fillStyle='#1a1a1a10'
  for(let j=0;j<5;j++){
    const u=(seed*(37+j*29)+j*113)%(w-12)+6
    ctx.fillRect(u,0,3+(seed+j)%5,(22+(seed*(j+3))%52)*h/100)
  }
}

// The pen a board is drawn with: strokes followed from the view or laid flat
// on the board, and small print written stroke by stroke (lettering.js).
export function hand(ctx,from,to){
  const t=tracer(ctx,from,to)
  t.write=(...rest)=>write(t,...rest)
  return t
}
// One board in its own units, as it hangs on the fine page. With raw set,
// only the traced strokes are drawn, in the coordinates of the view they
// were read from, for laying beside that view.
export function paintBoard(ctx,name,{bg='#f4f6f8',fg='#1c1d1f',raw=false}={}){
  const [w,h]=boardShape[name],draw=surveyed[name]
  const text=(s,u,v,size,ink=fg,max=w-40,font=regular,weight=900)=>{
    ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=ink
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(s,u,v,max)
  }
  const fill=(color,u,v,c,d)=>{ctx.fillStyle=color;ctx.fillRect(u,v,c,d)}
  if(raw){
    const idle=new Proxy(function(){},{get:()=>idle,set:()=>true,apply:()=>idle})
    if(draw)draw({ctx:idle,fill(){},text(){},w,h,trace:from=>{
      // What was drawn flat on the board has no place in the view.
      if(!from)return hand(idle)
      ctx.strokeStyle='#ff2bd6';ctx.lineWidth=.5;ctx.beginPath()
      from.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y))
      ctx.closePath();ctx.stroke()
      return hand(ctx)
    }})
    return
  }
  ctx.save()
  if(draw)draw({ctx,fill,text,w,h,trace:(from,to=[0,0,w,h])=>hand(ctx,from,to)})
  else{fill(bg,0,0,w,h);text(name,w/2,h/2,h*.6)}
  ctx.restore()
  if(!unlit.includes(name))weathered(ctx,name,w,h)
}
