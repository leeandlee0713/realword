// The small print of a board, written stroke by stroke from plain skeletons
// in the weight and width seen on the real board. The name of a shop is not
// written with this: it is followed by hand from the sign (see trace.js).
import {parse} from './trace.js'

const cache=new Map()
const bones=d=>{
  let v=cache.get(d)
  if(!v){v=parse(d,1);cache.set(d,v)}
  return v
}
// A skeleton drawn in the unit square, laid into a box of the board.
function place(d,[x,y,w,h],out){
  for(const path of bones(d)){
    const p=path.map(([a,b])=>[x+a*w,y+b*h])
    p.closed=path.closed
    out.push(p)
  }
}
const jamo={
  ㄱ:'M0,0 H1 V1',ㄴ:'M0,0 V1 H1',ㄷ:'M1,0 H0 V1 H1',ㄹ:'M0,0 H1 V.5 H0 V1 H1',ㅁ:'M0,0 H1 V1 H0 Z',
  ㅂ:'M0,0 V1 H1 V0 M0,.5 H1',ㅅ:'M.5,0 Q.46,.5 0,1 M.47,.42 L1,1',ㅇ:'O.5,.5,.5,.5',
  ㅈ:'M0,0 H1 M.54,0 Q.48,.55 0,1 M.47,.45 L1,1',ㅊ:'M.3,0 H.7 M0,.3 H1 M.54,.3 Q.48,.65 0,1 M.47,.6 L1,1',
  ㅋ:'M0,0 H1 V1 M0,.5 H1',ㅌ:'M1,0 H0 V1 H1 M0,.5 H1',ㅍ:'M0,0 H1 M0,1 H1 M.3,0 V1 M.7,0 V1',
  ㅎ:'M.3,0 H.7 M0,.3 H1 O.5,.72,.36,.28',
}
const split={ㄲ:'ㄱㄱ',ㄸ:'ㄷㄷ',ㅃ:'ㅂㅂ',ㅆ:'ㅅㅅ',ㅉ:'ㅈㅈ',ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ'}
function consonant(c,[x,y,w,h],out){
  const two=split[c]
  if(!two)return place(jamo[c],[x,y,w,h],out)
  place(jamo[two[0]],[x,y,w*.45,h],out)
  place(jamo[two[1]],[x+w*.55,y,w*.45,h],out)
}
// Upright vowels: the strokes, and how far right the consonant may reach.
const upright={
  ㅏ:['M.8,0 V1 M.8,.5 H1',.62],ㅑ:['M.8,0 V1 M.8,.34 H1 M.8,.66 H1',.62],
  ㅓ:['M.9,0 V1 M.9,.5 H.68',.58],ㅕ:['M.9,0 V1 M.9,.34 H.68 M.9,.66 H.68',.58],
  ㅣ:['M.88,0 V1',.7],
  ㅐ:['M.7,0 V1 M.95,0 V1 M.7,.5 H.95',.54],ㅒ:['M.7,0 V1 M.95,0 V1 M.7,.34 H.95 M.7,.66 H.95',.54],
  ㅔ:['M.74,0 V1 M.96,0 V1 M.74,.5 H.56',.48],ㅖ:['M.74,0 V1 M.96,0 V1 M.74,.34 H.56 M.74,.66 H.56',.48],
}
const initials='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const medials=[['','ㅏ'],['','ㅐ'],['','ㅑ'],['','ㅒ'],['','ㅓ'],['','ㅔ'],['','ㅕ'],['','ㅖ'],['ㅗ',''],['ㅗ','ㅏ'],['ㅗ','ㅐ'],['ㅗ','ㅣ'],
  ['ㅛ',''],['ㅜ',''],['ㅜ','ㅓ'],['ㅜ','ㅔ'],['ㅜ','ㅣ'],['ㅠ',''],['ㅡ',''],['ㅡ','ㅣ'],['','ㅣ']]
const finals=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
function syllable(ch,X,Y,W,H,out){
  const n=ch.charCodeAt(0)-0xac00,first=initials[Math.floor(n/588)],[lying,standing]=medials[Math.floor(n%588/28)],last=finals[n%28]
  const box=(x,y,w,h)=>[X+x*W,Y+y*H,w*W,h*H]
  const reach=standing?upright[standing][1]:.88,down=lying==='ㅜ'||lying==='ㅠ'
  if(standing)place(upright[standing][0],box(0,0,1,last?.6:1),out)
  if(!lying){
    consonant(first,last?box(.04,.02,reach-.04,.5):box(.04,.1,reach-.04,.8),out)
  }else{
    // The consonant sits over a lying vowel; an upright one stands beside both.
    const left=standing?.03:.12,width=standing?reach-.06:.76,end=standing?reach+.05:1
    const tall=last?(standing?.26:.28):standing?.44:down?.44:lying==='ㅡ'?.52:.46
    const bar=last?(down?(standing?.36:.4):standing?.43:lying==='ㅡ'?.46:.47):down?(standing?.6:.58):lying==='ㅡ'?.8:standing?.78:.82
    const stem=last?(down?.16:-.14):down?(standing?.35:.42):-.24
    consonant(first,box(left,last?0:.03,width,tall),out)
    const mid=left+width/2,pair=lying==='ㅛ'||lying==='ㅠ'
    place('M0,0 H1',box(0,bar,end,0),out)
    if(lying!=='ㅡ')for(const u of pair?[mid-width*.2,mid+width*.2]:[mid])place('M0,0 V1',box(u,bar,0,stem),out)
  }
  if(last)consonant(last,lying?box(.12,down?.7:.64,.76,down?.3:.36):box(.14,.68,.82,.32),out)
}
// Capitals, figures and points: the strokes and the width of the letter.
const plain={
  A:['M0,1 L.5,0 L1,1 M.2,.62 H.8',.9],B:['M0,.5 H.6 Q1,.5 1,.76 Q1,1 .6,1 H0 V0 H.55 Q.93,0 .93,.25 Q.93,.5 .55,.5',.78],
  C:['M1,.2 Q.88,0 .55,0 Q0,0 0,.5 Q0,1 .55,1 Q.88,1 1,.8',.82],D:['M0,0 V1 H.42 Q1,1 1,.5 Q1,0 .42,0 Z',.82],
  E:['M.95,0 H0 V1 H.95 M0,.5 H.8',.72],F:['M.95,0 H0 V1 M0,.5 H.8',.68],
  G:['M1,.2 Q.88,0 .55,0 Q0,0 0,.5 Q0,1 .55,1 Q1,1 1,.55 H.55',.86],H:['M0,0 V1 M1,0 V1 M0,.5 H1',.82],
  I:['M.5,0 V1',.24],J:['M1,0 V.7 Q1,1 .5,1 Q0,1 0,.72',.6],K:['M0,0 V1 M1,0 L0,.62 M.36,.4 L1,1',.78],
  L:['M0,0 V1 H.95',.66],M:['M0,1 V0 L.5,.72 L1,0 V1',.98],N:['M0,1 V0 L1,1 V0',.84],O:['O.5,.5,.5,.5',.92],
  P:['M0,1 V0 H.58 Q1,0 1,.28 Q1,.56 .58,.56 H0',.76],Q:['O.5,.5,.5,.5 M.62,.7 L1,1',.92],
  R:['M0,1 V0 H.58 Q1,0 1,.28 Q1,.56 .58,.56 H0 M.55,.56 L1,1',.8],
  S:['M.95,.18 Q.85,0 .5,0 Q.05,0 .05,.26 Q.05,.48 .5,.5 Q.97,.52 .97,.75 Q.97,1 .5,1 Q.12,1 0,.8',.76],
  T:['M0,0 H1 M.5,0 V1',.78],U:['M0,0 V.66 Q0,1 .5,1 Q1,1 1,.66 V0',.82],V:['M0,0 L.5,1 L1,0',.84],
  W:['M0,0 L.25,1 L.5,.25 L.75,1 L1,0',1.16],X:['M0,0 L1,1 M1,0 L0,1',.78],Y:['M0,0 L.5,.52 L1,0 M.5,.52 V1',.8],Z:['M0,0 H1 L0,1 H1',.76],
  0:['O.5,.5,.5,.5',.64],1:['M.1,.24 L.6,0 V1',.5],2:['M.04,.26 Q.06,0 .5,0 Q.95,0 .95,.27 Q.95,.5 .04,1 H1',.7],
  3:['M.05,.14 Q.2,0 .5,0 Q.93,0 .93,.25 Q.93,.5 .42,.5 Q.98,.5 .98,.76 Q.98,1 .5,1 Q.15,1 0,.83',.7],4:['M.74,1 V0 L0,.7 H1',.74],
  5:['M.9,0 H.16 L.08,.45 Q.3,.36 .52,.38 Q.98,.42 .98,.7 Q.98,1 .5,1 Q.15,1 .02,.82',.7],
  6:['M.86,.06 Q.62,0 .45,.06 Q.03,.25 .04,.68 Q.06,1 .5,1 Q.95,1 .95,.68 Q.95,.4 .5,.4 Q.15,.42 .05,.64',.7],7:['M0,0 H1 L.4,1',.68],
  8:['O.5,.25,.4,.25 O.5,.75,.5,.25',.7],
  9:['M.14,.94 Q.38,1 .55,.94 Q.97,.75 .96,.32 Q.94,0 .5,0 Q.05,0 .05,.32 Q.05,.6 .5,.6 Q.85,.58 .95,.36',.7],
  '.':['M.5,.93',.3],',':['M.55,.92 L.35,1.14',.28],':':['M.5,.36 M.5,.9',.32],'-':['M0,.55 H1',.5],'~':['M0,.58 Q.25,.4 .5,.55 Q.75,.7 1,.52',.7],
  '/':['M.9,0 L.1,1',.56],'(':['M.8,-.04 Q.2,.5 .8,1.04',.4],')':['M.2,-.04 Q.8,.5 .2,1.04',.4],'+':['M0,.52 H1 M.5,.2 V.84',.62],
  '&':['M1,1 L.28,.22 Q.2,0 .45,0 Q.7,0 .68,.2 Q.66,.36 .3,.52 Q0,.68 .05,.84 Q.1,1 .4,1 Q.7,1 .95,.55',.86],
  "'":['M.5,0 V.22',.22],'!':['M.5,0 V.68 M.5,.94',.26],'·':['M.5,.52',.4],
  '%':['O.2,.22,.2,.22 M.92,0 L.08,1 O.8,.78,.2,.22',.86],'↑':['M.5,1 V0 M.1,.4 L.5,0 L.9,.4',.7],
}
// Points of the strokes of a line of print. 'size' is the height of a
// Korean letter; wide stretches the letters, gap opens the spaces between.
export function print(text,x,y,size,{wide=1,gap=.14,latin=.86}={}){
  const out=[]
  let u=x
  for(const ch of text){
    const code=ch.charCodeAt(0)
    if(code>=0xac00&&code<=0xd7a3){
      syllable(ch,u,y,size*wide,size,out)
      u+=size*wide*(1+gap)
    }else if(plain[ch]||plain[ch.toUpperCase()]){
      // Capitals and figures stand a little lower than the Korean letters.
      const [d,w]=plain[ch]||plain[ch.toUpperCase()],h=size*latin
      place(d,[u,y+size*.97-h,w*h*wide,h],out)
      u+=(w+gap*1.5)*h*wide
    }else u+=size*wide*.42
  }
  return {paths:out,width:u-x-(text.length?size*wide*gap:0)}
}
// Writes through a tracer: align is 'left', 'center' or 'right' of x. With
// 'fit' the letters are widened or narrowed until the line is that long.
export function write(t,ink,text,x,y,size,{weight=size*.13,align='left',cap='butt',fit=0,...shape}={}){
  if(fit)shape.wide=(shape.wide||1)*fit/print(text,0,0,size,shape).width
  const {width}=print(text,0,0,size,shape)
  const {paths}=print(text,align==='center'?x-width/2:align==='right'?x-width:x,y,size,shape)
  // A stroke of one point is a full stop: a square dot as wide as the pen.
  t.strokes(ink,paths.map(p=>{
    if(p.length===1&&cap!=='round')return [[p[0][0],p[0][1]-weight/2,weight],[p[0][0],p[0][1]+weight/2,weight]]
    const q=p.map(([a,b])=>[a,b,weight])
    q.closed=p.closed
    return q
  }),cap)
  return width
}
