import {mark} from './startup.js'
import * as T from 'three'
import {atlas} from './mesh.js'
import {directory} from './directory.js'
import {boardShape} from './survey.js'
import rosterArt from '../data/roster.webp'

const regular='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",Arial,sans-serif'
const serif='"Batang","AppleMyungjo","Noto Serif KR",serif'
const sans='Arial,"Malgun Gothic","Apple SD Gothic Neo",sans-serif'
// Faces that sign shops cut their lettering in. They are used where the
// textures are baked; a device without them falls back to the plain stack.
const head='"HYHeadLine-Medium","HY헤드라인M",'+regular
const block='"HYGothic-Extra","HY견고딕",'+regular
const soft='"HYGraphic-Medium","HY그래픽M","Gulim",'+regular
const calli='"HYGungSo-Bold","HY궁서B","Gungsuh",'+serif
const grot='"Arial Black","Franklin Gothic Heavy",'+sans
const narrow='"Franklin Gothic Demi Cond","Arial Narrow",'+sans
const code=s=>[...s].reduce((a,b)=>a+b.charCodeAt(0),0)

// Boards redrawn from the road view of July 2026: the colours, the split of
// each board and the weight of the lettering are the ones seen there. They
// are drawings made for this game, not pieces of the photographs.
const surveyed={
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
function weathered(ctx,name,w,h){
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

// Lay out large fascias before short street numbers. Each tile has a solid
// edge so even mipmapped, oblique signage doesn't bleed into adjacent signs.
export function signLayout(panels,limit=4096){
  const styles=[[126,54],[172,48],[224,58],[448,96],[174,264]]
  const size=s=>s.style==='flag'?[144,96]:s.style.startsWith('roster')?[1024,260]:styles[s.size+1]
  const entries=panels.slice().sort((a,b)=>size(b)[1]-size(a)[1]||size(b)[0]-size(a)[0])
  // First fit into descending rows, even across different aspect ratios.
  // Keep all large labels intact on a device that can fit them.
  for(let factor=1;factor>=.21;factor-=.025){
    const shelves=[]
    let bottom=0
    const rects=entries.map(sign=>{
      const [w,h]=size(sign).map(n=>2*Math.floor(n*factor*.5))
      let line=shelves.find(r=>r.x+w<=limit)
      if(!line){line={x:0,y:bottom};shelves.push(line);bottom+=h}
      const rect=[line.x,line.y,w,h]
      line.x+=w
      return rect
    })
    const height=Math.ceil(bottom/16)*16
    if(height<=limit)return {entries,rects,width:limit,height}
  }
  throw Error('Sign bank overflow')
}
export async function makeDirectoryAtlas(map){
  const roster=new Image()
  roster.src=rosterArt
  await roster.decode()
  mark('labelsStart')
  const canvas=document.createElement('canvas')
  const {entries,rects,width,height}=signLayout(directory(map).panels.filter(p=>!p.hd))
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
    // A sign face is lit unevenly by the tubes behind it, and rain leaves
    // faint runs below the cap of its box.
    const weather=()=>weathered(ctx,name,512,100)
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
    }else if(style.startsWith('roster')){
      const half=roster.naturalHeight*.5
      ctx.drawImage(roster,0,style==='rosterA'?0:half+1,roster.naturalWidth,half-2,0,0,512,100)
    }else if(style==='cut'){
      text(title,256,48,82,'#fff',492,regular,900)
    }else if(style==='support'||style==='ticket'){
      ctx.fillStyle=style==='support'?'#991729':'#701527'
      ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(462,0);ctx.lineTo(66,100);ctx.lineTo(0,100);ctx.fill()
      ctx.beginPath();ctx.moveTo(340,100);ctx.lineTo(503,0);ctx.lineTo(513,0);ctx.lineTo(512,100);ctx.fill()
      ctx.save();ctx.transform(1,0,-.17,1,12,0)
      text(title,256,39,66,'#fff',463,sans,900)
      text(second,256,82,22,'#faf6df',425,sans,800)
      ctx.restore()
    }else if(style==='lg'){
      ctx.save();ctx.scale(6.8,1)
      text('LG',37.65,17,20,fg,39,sans)
      fill('#224364',28,31,20,69)
      for(const [q,i] of [['빌리지',27],['종합상가',49]]){
        for(const [n,c] of Array.from(q).entries()){
          text(c,i+1,42+n*14,14,'#263446',15)
          text(c,i,41+n*14,14,'#eadad2',15)
        }
      }
      ctx.restore()
    }else if(style==='star'){
      ctx.save()
      ctx.scale(5.12,1)
      ctx.strokeStyle='#64b2a1';ctx.lineWidth=2.9
      ctx.beginPath();ctx.moveTo(16,13);ctx.lineTo(48,2);ctx.lineTo(75,11);ctx.lineTo(47,17);ctx.lineTo(16,9);ctx.stroke()
      ctx.restore();ctx.save()
      ctx.translate(256,60);ctx.rotate(Math.PI/2);ctx.scale(.18,1.95)
      text(title,0,0,68,fg,425,serif,600)
      ctx.restore()
    }else if(style==='seven'){
      for(const [y,color] of [[10,'#d27728'],[34,'#176548'],[72,'#bf342a']])fill(color,0,y,512,y===34?32:19)
      fill('#f6f4e9',118,0,276,100)
      text('7-ELEVEN',256,40,53,'#176548',255,sans)
      text(second,256,80,25,'#333e39',244)
    }else if(style==='sauna'){
      for(let i=6;i<512;i+=17)fill('#8896a7',i,0,2,100)
      text('L   ♨   G',256,23,43,'#fff5ee',452,sans)
      text('♨',256,19,46,'#d54349',115)
      text('사 우 나',256,73,54,fg,453)
    }else if(style==='woori'){
      ctx.beginPath();ctx.arc(67,50,38,0,Math.PI*2);ctx.fillStyle='#3bbefa';ctx.fill()
      ctx.beginPath();ctx.ellipse(67,56,37,11,0,Math.PI,2*Math.PI);ctx.fillStyle='#f2f4fb';ctx.fill()
      text(title,260,51,62,fg,257)
      text(second,451,66,24,'#dbdddd',84)
    }else if(style==='round'){
      ctx.save();ctx.translate(256,50);ctx.scale(5.12,1)
      for(let j=0;j<3;j++){
        ctx.strokeStyle=fg;ctx.lineWidth=6
        ctx.beginPath();ctx.arc(0,0,29,1.66,.104,true);ctx.stroke()
        ctx.beginPath();ctx.moveTo(17,4);ctx.lineTo(29,-11);ctx.lineTo(40,4);ctx.fillStyle=fg;ctx.fill()
        ctx.rotate(2*Math.PI/3)
      }
      ctx.restore()
    }else if(style==='cu'||style==='gs'){
      const cu=style==='cu'
      fill(cu?'#9ad334':'#0388d0',0,0,512,16)
      fill(cu?'#72368c':'#034870',0,87,512,13)
      fill(cu?'#ffffff':'#fbfcee',0,16,512,71)
      text(cu?'CU':'GS',cu?251:204,52,86,cu?'#72368c':'#098ec3',128,sans)
      if(!cu)text('25',306,51,74,'#1b5378',97,sans)
      else text('●',328,61,28,'#8cc725',48)
      text(second,433,60,17,'#454445',85)
    }else if(style==='speed'){
      ctx.save();ctx.translate(256,50);ctx.scale(5.12,1)
      ctx.strokeStyle='#d51712';ctx.lineWidth=9
      ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.stroke()
      text('30',0,2,52,'#222831',65,sans,900);ctx.restore()
    }else if(style==='child'){
      text(title,256,17,30,fg,487)
      text('SCHOOL ZONE',256,39,16,fg,470,sans)
      ctx.save();ctx.translate(145,73);ctx.scale(2.56,1)
      ctx.fillStyle='#1568ac';ctx.beginPath();ctx.moveTo(-30,23);ctx.lineTo(0,-23);ctx.lineTo(30,23);ctx.fill()
      ctx.fillStyle='white';ctx.strokeStyle='white';ctx.lineWidth=3
      for(const [x,y] of [[-4,-9],[7,1]]){
        ctx.beginPath();ctx.arc(x,y,3.16,0,Math.PI*2);ctx.fill()
        ctx.beginPath()
        ctx.moveTo(x-7,y+11);ctx.lineTo(x+1,y+5);ctx.lineTo(x+7,y+12)
        ctx.moveTo(x-6,19);ctx.lineTo(x+1,y+12);ctx.lineTo(x+1,y+4)
        ctx.moveTo(x+1,y+12);ctx.lineTo(x+7,19);ctx.stroke()
      }
      ctx.translate(88,0);ctx.fillStyle='white';ctx.strokeStyle='#c73322';ctx.lineWidth=5
      ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.fill();ctx.stroke()
      text('30',0,1,27,'#152436',32,sans)
      ctx.restore()
    }else if(style==='mural'){
      for(let i=0;i<23;i++){
        ctx.fillStyle=['#e7e6b8','#5994a0','#b6dbce','#559aa5'][i%4]
        ctx.beginPath();ctx.arc(25*i,49+Math.sin(i*1.52)*19,22,0,Math.PI*2);ctx.fill()
      }
      for(let i=0;i<19;i++){
        fill('#c8d7bc',26*i+6,46+Math.cos(i)*14,17,44)
        fill('#48828d',26*i+8,65,6,8)
      }
      fill('#487d8c',0,78,512,22)
      for(let i=0;i<18;i++)fill('#a1d6c6',30*i,87+Math.sin(i*4)*7,26,4)
    }else if(style==='school'){
      text(title,256,47,78,fg,493,regular,700)
    }else if(style==='slow30'){
      ctx.save();ctx.translate(256,50);ctx.scale(5.12,1)
      ctx.strokeStyle=fg;ctx.lineWidth=4
      ctx.beginPath();ctx.arc(0,0,46,0,Math.PI*2);ctx.stroke()
      text('30',0,4,66,fg,72,sans)
      ctx.restore()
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
    }else if(style==='galbi'){
      // White lettering on a russet board beside a plain ring mark.
      ctx.strokeStyle=fg;ctx.lineWidth=5
      ctx.beginPath();ctx.arc(118,50,25,0,Math.PI*2);ctx.stroke()
      ctx.beginPath();ctx.arc(118,50,9,0,Math.PI*2);ctx.fillStyle=fg;ctx.fill()
      text(title,300,51,64,fg,270,sans)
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
    }else if(style==='poster'){
      fill('#ffffff32',0,0,512,3)
      fill('#00000036',0,96,512,4)
      const tint=name.length%3===0?'#fff6cc':fg
      if(second){
        fill('#00000024',0,70,512,26)
        text(title,256,37,57,fg,466,regular,900)
        text(second,256,83,22,tint,437,regular,700)
      }else text(title,256,51,69,fg,457)
      // Vertical rubber seals on the panels carrying a window graphic.
      const n=name.length>6?5:3
      for(let i=1;i<n;i++){
        fill('#181e285f',i*512/n,0,4,100)
        fill('#ffffff69',i*512/n+4,0,1.5,100)
      }
    }else if(style==='sim'){
      text(title,256,37,59,fg,445)
      fill('#ffffff',0,71,512,28)
      ;['SKT','KT','LG U+'].forEach((a,i)=>text(a,91+164*i,86,24,['#e34a2a','#132330','#c33662'][i],133,sans))
    }else if(style==='bank'){
      text('KB',86,52,72,'#e9a937',126,sans)
      text('국민은행',320,50,69,fg,285)
    }else if(style==='paris'){
      text(title,256,42,69,'#f9f2db',474,serif,700)
      text('B A K E R Y    &    C A F É',256,84,19,'#f1e5bd',315,sans,500)
    }else if(style==='estate'){
      text(title,256,49,66,fg,438)
    }else{
      const letter=/^[A-Za-z0-9 .&]+$/.test(title),light=style==='title'||style==='lobby'
      if(style==='strip')fill('#ffffff36',0,3,512,2.6)
      if(!['stop','lobby','strip','title'].includes(style)){
        ctx.shadowColor='#0000005c';ctx.shadowOffsetX=1.1;ctx.shadowOffsetY=1.7;ctx.shadowBlur=1.5
      }
      const size=second?59:letter?74:title.length<6?77:72
      // Shops order their boards from different sign makers. Take the
      // face from the name, so a row of shops does not share one cut.
      const shop=!light&&style!=='stop',pick=code(name)
      const face=letter?(shop?[sans,grot,narrow,sans][pick%4]:sans):light?regular:
        /한우|양꼬치|구이|국수|소고기|식당|족발|갈비|국밥|짚불/.test(name)?(pick%2?calli:serif):
        shop?[regular,head,block,head,soft,regular][pick%6]:regular
      text(title,256,second?35:50,size,fg,style==='strip'?465:440,face,light?600:900)
      if(second)text(second,256,79,style==='stop'?33:24,fg,419,sans,700)
      if(shop)weather()
    }
    ctx.restore()
  })
  const tex=new T.CanvasTexture(canvas)
  mark('labels')
  tex.anisotropy=4
  tex.flipY=false
  return tex
}

// The fine page: each surveyed board at its own shape, tallest first, in
// rows. A board keeps a solid edge of its own colour against bleeding.
const fine=2.25,edge=4
export function boardLayout(panels,limit=4096){
  const entries=panels.filter(p=>p.hd).sort((a,b)=>b.hd[1]-a.hd[1]||b.hd[0]-a.hd[0])
  const shelves=[]
  let bottom=0
  const rects=entries.map(({hd:[w,h]})=>{
    const a=2*Math.ceil(w*fine/2)+2*edge,b=2*Math.ceil(h*fine/2)+2*edge
    let line=shelves.find(r=>r.x+a<=limit&&r.h>=b)
    if(!line){line={x:0,y:bottom,h:b};shelves.push(line);bottom+=b}
    const rect=[line.x,line.y,a,b]
    line.x+=a
    return rect
  })
  const height=Math.max(16,Math.ceil(bottom/16)*16)
  if(height>limit||rects.some(r=>r[2]>limit))throw Error('Board page overflow')
  return {entries,rects,width:limit,height}
}
export async function makeBoardAtlas(map){
  const {entries,rects,width,height}=boardLayout(directory(map).panels)
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.fillStyle='#202224';ctx.fillRect(0,0,width,height)
  entries.forEach(({key,bg,fg,name,hd:[w,h]},i)=>{
    const [x,y,a,b]=rects[i]
    atlas[key]=[x+edge+.5,y+edge+.5,a-2*edge-1,b-2*edge-1].map((n,j)=>Math.round(n*65535/(j%2?height:width)))
    const text=(s,u,v,size,ink=fg,max=w-40,font=regular,weight=900)=>{
      ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=ink
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(s,u,v,max)
    }
    const fill=(color,u,v,c,d)=>{ctx.fillStyle=color;ctx.fillRect(u,v,c,d)}
    ctx.save();ctx.translate(x,y)
    ctx.beginPath();ctx.rect(0,0,a,b);ctx.clip()
    // Paint past the board into its margin, then keep the drawing inside.
    ctx.translate(edge,edge);ctx.scale((a-2*edge)/w,(b-2*edge)/h)
    ctx.save()
    if(surveyed[name])surveyed[name]({ctx,fill,text})
    else{fill(bg,0,0,w,h);text(name,w/2,h/2,h*.6)}
    ctx.restore()
    weathered(ctx,name,w,h)
    // Carry the outermost pixels of the drawing into the margin.
    ctx.restore()
    for(const [sx,sy,sw,sh,dx,dy,dw,dh] of [
      [x+edge,y+edge,a-2*edge,1,x+edge,y,a-2*edge,edge],
      [x+edge,y+b-edge-1,a-2*edge,1,x+edge,y+b-edge,a-2*edge,edge],
      [x+edge,y,1,b,x,y,edge,b],
      [x+a-edge-1,y,1,b,x+a-edge,y,edge,b]])ctx.drawImage(canvas,sx,sy,sw,sh,dx,dy,dw,dh)
  })
  const tex=new T.CanvasTexture(canvas)
  mark('boards')
  tex.anisotropy=8
  tex.flipY=false
  return tex
}

