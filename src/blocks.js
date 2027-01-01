import {FX,shade,Frame} from './mesh.js'
import {beginBay} from './facadeVisibility.js'
import {recess} from './storefront.js'
import {shops} from './art.js'
import {heightOf} from './directory.js'

const white=0xffffff,ivory=0xe8e8de,dark=0x252c30,black=0x202527
const frame=0x44525b
const ribbon=(m,f,x,y,z,w,h,color=0x56859c,cols=Math.max(1,Math.round(w/1.57)),floors=1)=>{
  m.wall(f,x,y,z,w,h,color,'street',FX.ribbon,cols,floors)
}
const skin=(m,f,x,y,z,w,h,c,s=1.15,r=.68)=>{
  m.wall(f,x,y,z,w,h,c,null,FX.panel,Math.max(1,Math.round(w/s)),Math.max(1,Math.round(h/r)))
}
function fascia(m,f,x,y,z,w,h,sign,detail){
  if(detail)m.box(f,x,y-.042,z-.091,w+.072,h+.079,.172,shade(sign.tint,.68),shade(sign.tint,1.06))
  m.wall(f,x,y,z,w,h,white,sign.key,FX.local)
}
function lip(m,f,y,z,w,h,c,detail){
  if(detail)m.box(f,0,y,z/2,w,h,z,c,shade(c,1.05))
  else m.wall(f,0,y,z,w,h,c)
}
function rail(m,f,x,y,z,len,h,detail,color){
  for(const b of [y+.094,y+h])m.wall(f,x,b,z,len,.066,color)
  const count=Math.max(2,Math.round(len/(detail?.16:.47)))
  for(let i=0;i<=count;i++)m.wall(f,x+len*(i/count-.5),y+.084,z,.036,h-.054,color)
}
// The recessed terrace stacks on the boulevard differ from the shorter
// gable facades facing the service streets at either end.
function palace(m,f,w,top,count,front,detail,street,west){
  const y=9.58
  const h=top-y,dy=h/count
  const side=front?.161:.181
  const block=side*w
  const setback=front?1.17:.59
  const base=f.move(0,-setback)
  skin(m,f,0,y,-setback-.06,w,h,0xd9dbd7)
  if(w>40){
    const each=w*.092
    for(const s of [-1,1]){
      const a=s*(w-block)/2
      skin(m,f,a,y,.008,block,h,0xe1e2df)
      skin(m,f,s*(w*.5-block+.53),y,.022,1.03,h,0xb8a092)
      const xx=s*(w*.5-block-each*.5)
      ribbon(m,f,xx,y+.22,.024,each,h-.42,0x477675,5,count)
      for(const q of [-1,1])m.box(f,xx+q*(each*.5),y,-.29,.27,h,.87,0xeeeae4)
      m.box(f,xx-s*(each/2+.76),y,-.46,1.18,h+.39,1.33,0xc78227,0xe7ab4e)
      if(detail)for(let i=0;i<count;i++)m.box(f,xx,y+i*dy,.21,each,.106,.59,0xe6dfd8)
    }
    const usable=w-2*(block+each+1.45),n=7,bay=usable/n
    for(let i=0;i<n;i++){
      const x=usable*((i+.5)/n-.5),glass=bay-.29
      if(i)m.box(f,x-bay*.5,y,-.52,.31,h,1.14,i%2?0xe1a445:0xe9debe)
      for(let j=0;j<count;j++){
        const yy=y+j*dy
        ribbon(m,base,x,yy+.52,.03,glass,dy-.95,j%3===0&&i%3===0?0x83a696:0x5c817a,3)
        if(detail){
          for(const s of [-1,1])m.wall(base,x+s*glass/6,yy+.52,.05,.066,dy-.95,0xb9beb4)
          m.box(base,x,yy,.46,glass,.295,1.145,0xe5e2da)
          m.box(base,x,yy+.178,.731,glass,.135,.53,ivory)
          m.wall(base,x,yy+dy-.448,.12,glass,.41,0xdadad5)
        }
        rail(m,f,x,yy+.247,-.287,glass,1.07,detail&&j<5,0xe9e8df)
      }
    }
    lip(m,f,top-.25,.16,w,.61,0xededdf,detail)
    m.floor(f,0,y+.019,-.61,w,1.3,0x979690)
  }else{
    skin(m,f,0,y,0,w,h,0xe3e3de,1.4,.92)
    const span=w*.793,sw=span/6
    for(let j=0;j<6;j++){
      const x=sw*(j-2.5)
      for(let i=0;i<count;i++){
        const b=y+i*dy
        ribbon(m,f,x,b+.813,.042,sw*.721,dy*.719,(i+j)%4?0x55847b:0x72948e,2)
        if(detail)m.wall(f,x,b+.831,.085,.079,dy*.696,0xb7b8b2)
      }
      if(j===1||j===5||!j)m.box(f,x-sw*.51,y,.139,j?sw*.249:sw*.172,h+.38,.356,0xd0923a,0xe3b06b)
    }
    m.box(f,w*.401,y,.05,w*.032,h+.29,.581,0xc88027)
    if(west)fascia(m,f,-.2,top-2.774,.51,w*.517,1.916,street.palace,detail)
  }
  skin(m,f,0,4.47,.012,w,y-4.47,0x323536,.7,.244)
  ribbon(m,f,0,5.58,.027,w-.24,3.236,0x3e5758,Math.round(w/1.36))
  lip(m,f,4.55,.417,w,.243,dark,detail)
  lip(m,f,8.876,.46,w,.625,dark,detail)
  if(detail)for(let i=0;i<5;i++)m.wall(f,0,8.89+.118*i,.47,w,.048,0x56585a)
  rail(m,f,0,9.493,.296,w,1.053,detail,0xd7d8d6)
}
function roundOpening(m,f,x,y,side){
  // Four tangent panels surrounding a circular aperture in a rooftop beam.
  const a=side/2,r=a*.839
  const corner=(t,d,z)=>f.point(x+d*Math.cos(t),y+d*Math.sin(t),z)
  const edge=t=>a/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t)))
  for(let j=0;j<40;j++){
    const b=j*Math.PI/20,c=(j+1)*Math.PI/20
    for(const z of [.09,-1.55]){
      m.quad(corner(b,r,z),corner(b,edge(b),z),corner(c,edge(c),z),corner(c,r,z),f.normal(0,0,1),0xdfdfd9)
    }
    m.quad(corner(b,r,.09),corner(c,r,.09),corner(c,r,-1.55),corner(b,r,-1.55),null,0x989994)
  }
}
function sejong(m,f,w,top,main,detail,street){
  const y=11.51,h=top-y,dy=h/7,offset=w>40?1.74:.71
  m.wall(f,0,4.48,0,w,y-4.48,0xce8a70,'brick',0,w/3.5,2.1)
  for(let j=0;j<2;j++){
    const b=4.59+j*3.438
    ribbon(m,f,0,b+.994,.069,w-.58,2.196,0x35555a)
    lip(m,f,b+.838,.28,w,.186,0x773f32,detail)
    for(let i=1;i<w/8.4;i++)m.wall(f,-w/2+i*8.4,b,.118,.33,3.43,0x874338)
  }
  lip(m,f,y-.41,.728,w,.4,0xa8a9a4,detail)
  m.floor(f,0,y+.007,-offset*.5,w,offset+1.22,0xb3afa4)
  if(main||w>32){
    const n=Math.round(w/9.7)
    for(let k=0;k<=n;k++)m.box(f,(w-.37)*(k/n-.5),y-.07,.398,.356,2.457,.565,0xb5b9ba)
    lip(m,f,y+2.31,.727,w,.397,0xd2d2cd,detail)
    rail(m,f,0,y,.65,w,1.05,detail,0x777d80)
  }
  const base=f.move(0,-offset)
  skin(m,base,0,y,0,w,h,0xe2e4df,1.12,dy/4)
  const n=w>40?16:6
  const width=(w-2.41)/n
  for(let j=0;j<7;j++){
    const b=y+j*dy
    for(let k=0;k<n;k++){
      const u=width*(k-(n-1)*.5),a=width*.692,bh=dy*.639
      m.wall(base,u,b+.597,.014,a+.19,bh+.179,0x8e948f)
      ribbon(m,base,u,b+.676,.031,a,bh,(k+j)%5===0?0x749993:0x486e6b,2)
      if(detail){
        m.wall(base,u,b+.678,.056,.078,bh,0xc5cdca)
        m.box(base,u,b+.595,.081,a+.25,.093,.222,0xbcbfb9)
        m.wall(base,u,b+.675+bh*.759,.058,a,.059,0xc5cacc)
      }
    }
    m.wall(base,0,b+.153,.02,w,.057,0xaeb4b1)
  }
  if(main){
    const bx=-w*.5+3.14
    roundOpening(m,base,bx,top+1.797,3.61)
    m.box(base,bx+6.02,top+3.079,-.73,8.55,.521,1.67,0xdadad3)
    m.box(base,bx+10.08,top,-.73,.52,3.123,1.67,0xdfdfda)
    m.box(base,bx+18.434,top,-.52,16.333,1.743,1.16,0xcbcbca)
    fascia(m,base,bx+18.4,top+.123,.083,14.86,1.374,street.sejong,false)
  }
  for(const s of [-1,1])m.box(f,s*(w/2-.44),y,-offset/2,.87,h,offset+.04,0xd8dad7)
}
const cladding=[0xaaa69e,0xc9c4b9,0xd4d0c6,0x999fa2,0xbcb9ae,0xcac9c2]
const glazing=[0x5d8790,0x547891,0x3b5767,0x54696f,0x516e7e,0x476568]

function commercial(m,f,w,form,id,top,dy,levels,main,detail,street,address){
  const bright=form==='happy'||form==='blue',medical=form==='medical',garage=form==='garage'
  const hotel=form==='hotel',residential=form==='towers',cinema=form==='cinema'
  const stone=bright?0xdacbb1:hotel?0x858992:medical?0xc3b69d:cinema?0x605c5a:residential?0xe0dfdc:cladding[id%6]
  const pane=bright?0x34679c:medical?0x47647d:hotel?0x446575:glazing[id%6]
  skin(m,f,0,4.49,0,w,top-4.49,stone,1.13,.72)
  const module=bright?1.55:medical?1.78:hotel?1.37:1.69
  const count=Math.max(1,Math.round((w-.48)/module))
  for(let j=0;j<levels-1;j++){
    const y=4.6+dy*j
    const base=bright?.137:hotel?.28:medical?.31:.253
    const sill=dy*base
    const ph=dy-sill-.25
    if(garage&&j>0){
      skin(m,f,0,y,.016,w,dy,0x555b5c,1.21,.614)
      for(let k=0;k<Math.floor(w/6.2);k++){
        const u=6.2*(k-(Math.floor(w/6.2)-1)*.5)
        m.wall(f,u,y+sill,.023,5.52,dy*.516,0x191e24)
        for(let b=0;b<8;b++)m.wall(f,u,y+sill+b*dy*.065,.032,5.6,.053,0x999c9a)
      }
    }else if(residential&&j>0){
      const n=Math.max(1,Math.round(w/4.875)),bay=w/n
      const depth=(id%3)*.115+.13
      for(let i=0;i<n;i++){
        const u=bay*(i-(n-1)*.5)
        if(j===1){
          m.box(f,u-bay*.493,y,depth/2,bay*.088,top-y,depth,i%4===0?0xc79138:0xa5a4a0)
          if(i%4===0)skin(m,f,u,y,.01,bay*.89,top-y,0x987d64)
        }
        const a=bay*.794
        if(a>1){
          ribbon(m,f,u,y+.537,.068,a,dy-.847,0x52746e,3)
          lip(m,f.move(u,0),y+.386,.379,a+.27,.136,0xcccac4,detail)
          if(detail&&j<5)rail(m,f,u,y+.485,.368,a,.993,true,0xe6e6e0)
        }
      }
    }else if(medical&&main&&j===levels-2&&w>18){
      const a=w*.25
      const base=f.move(-w/2+a*.5,0)
      m.wall(base,0,y+.46,.025,a-.72,dy-.66,0x343839)
      for(let k=0;k<3;k++)m.box(base,(a-.53)*(k-1)*.5,y,.392,.484,dy,.8,stone)
      lip(m,base,y+dy-.571,.874,a,.57,stone,detail)
      rail(m,base,0,y+.46,.646,a,1.129,detail,0xc1c7c5)
      ribbon(m,f,a*.5,y+sill,.06,w-a-.52,ph,pane,Math.round(count*.749))
    }else{
      const inwards=hotel&&j>2?.26:.048
      const ht=hotel&&j>=2?dy*.519:ph
      const cols=Math.max(1,count)
      ribbon(m,f,0,y+sill,inwards,w-.486,ht,pane,cols)
      if(cinemaPosters(form,j,main,w)){
        skin(m,f,0,y+.27,.079,w-.35,dy-.24,0x393534,1.26,.68)
        for(let t=0;t<4;t++)m.wall(f,(t-1.5)*w*.202,y+.45,.084,w*.129,dy-.74,white,'ad'+(t%6),FX.sign)
      }
      if(detail&&w>4.3){
        for(let k=1;k<cols;k++){
          const x=(w-.486)*(k/cols-.5)
          if(k%4===0||bright&&j<4)m.box(f,x,y+sill,inwards+.032,.07,ht,.141,bright?0x254462:frame)
        }
        m.wall(f,0,y+sill+ht*.246,inwards+.057,w-.487,.051,0x39464c)
      }
      if(hotel&&j===1)skin(m,f,0,y,.34,w,dy*.534,0x363839)
      if(form==='blue'&&j===0&&detail&&w>13){
        const columns=Math.round(w/4.65),span=w/columns
        for(let k=0;k<columns;k++){
          const x=span*(k-(columns-1)*.5)
          for(let i=0;i<=10;i++){
            const a=i*.31416,b=(i+1)*.31416
            const pt=t=>f.point(x+Math.cos(t)*span*.453,y+dy-1.07+Math.sin(t)*.97,.176)
            if(i<10)m.beam(pt(a),pt(b),.125,ivory,.125,5)
          }
          m.box(f,x-span*.496,y,.146,.36,dy-.846,.222,ivory)
        }
      }
    }
    const lipDepth=hotel?.415:bright?.238:medical?.347:.215
    lip(m,f,y+dy-.221,lipDepth,w,.207,shade(stone,.89),detail)
    m.wall(f,0,y+dy-.294,lipDepth+.007,w,.073,shade(dark,.84))
    if(j===0&&form==='happy'&&main){
      const x=w*(.299-.5)
      for(const sign of [-1,1])m.box(f,x+sign*w*.1052,y-.11,.207,.298,dy+.126,.421,0x143e99)
      lip(m,f.move(x,0),y+dy-.395,.513,w*.216,.398,0x133998,detail)
    }
  }
  if(w>1){
    const spacing=bright?11:8.2
    const n=Math.ceil(w/spacing)
    if(!residential)for(let k=0;k<=n;k++){
      if(k!==0&&k!==n&&bright&&k%2===1)continue
      const x=(w-.246)*(k/n-.5)
      const b=k===n||!k?.27:bright?.098:.236
      if(detail)m.box(f,x,4.56,.116,b,top-4.56,.342,stone)
      else m.wall(f,x,4.56,.164,b,top-4.56,stone)
    }
  }
  if(hotel&&main){
    fascia(m,f,0,top+.12,.14,Math.min(w*.8,14),1.99,address==='금곡로 193'?street.hotel:street.prime,detail)
  }
  if(cinema&&main)m.box(f,0,top,-1.34,w*.94,1.73,2.716,0x453f40)
}
function cinemaPosters(form,j,main,w){
  return form==='cinema'&&main&&j===5&&w>21
}

// Secondary faces use loading docks, opaque panels and ventilation grilles.
// Keeping a service wall separate avoids imaginary displays in party walls.
function service(m,f,w,id,detail,street,garage){
  const c=cladding[id%6]
  skin(m,f,0,.01,0,w,4.614,shade(c,.79))
  m.wall(f,0,.045,.036,w,.431,0x545251)
  if(w<4.1)return
  const dock=garage||w>15,len=Math.min(w*.728,7.03)
  if(dock){
    m.wall(f,0,.047,.047,len,3.447,dark)
    if(garage)fascia(m,f,0,3.534,.279,len,.856,street.parking,detail)
    for(let j=0;j<(detail?20:5);j++)m.wall(f,0,.128+j*(detail?.167:.67),.067,len-.13,.04,0x707579)
    for(const s of [-1,1]){
      if(detail)m.box(f,s*(len/2+.091),.06,.129,.285,3.47,.55,0x474b4c)
      for(let j=0;j<3;j++)m.wall(f,s*(len/2+.091),.217+j*.398,detail?.412:.113,.21,.174,0xffc839)
    }
  }else{
    ribbon(m,f,0,.45,.072,w-.76,2.688,0x567183)
    m.wall(f,0,3.106,.157,w-.39,.103,dark)
  }
  if(w>10){
    for(const s of [-1,1]){
      const len=(w-8.87)/2,n=Math.max(1,Math.round(len/3.18)),a=s*(w/2-.294-len/2)
      for(let k=0;k<n;k++){
        const x=a+len*((k+.5)/n-.5)
        if((k+id)%3!==0)ribbon(m,f,x,.646,.049,len/n-.247,2.745,0x506467,2)
        else{
          m.wall(f,x,1.82,.073,len/n-.41,1.2,dark)
          for(let j=0;j<9;j++)m.wall(f,x,1.84+j*.135,.083,len/n-.413,.047,0x838582)
        }
      }
    }
  }
}

export function addressBlock(m,glass,row,index,plan,detail,street){
  const [p,,levels]=row
  const {form,main,bands}=plan
  const roof=heightOf(row)
  const reserve=form==='sejong'?3.61:form==='palace'?4.23:form==='hotel'?2.33:levels>=7?2.09:levels>3?1.18:.114
  const top=Math.max(4.642,roof-reserve)
  const step=form==='sejong'?3.438:form==='palace'?4.98:(top-4.6)/Math.max(1,levels-1)
  m.poly(p,top,0x808b86)
  const [cx,cz]=p.reduce(([a,b],[x,z])=>[a+x/p.length,b+z/p.length],[0,0])
  if(reserve>1){
    const f=plan.faces[main].f
    const loc=new Frame(cx,cz,f.u,f.v)
    m.box(loc,0,top,0,Math.min(11.1,plan.faces[main].w*.423),reserve,6.418,0x989a98,0xbabbb4,false)
    if(detail)for(let j=-1;j<=1;j++){
      const u=loc.move(j*1.79,5.136)
      m.box(u,0,top,0,1.613,1.174,1.461,0xcdcbc4)
      m.wall(u,0,top+.103,.741,1.241,.841,white,'extractor',FX.vent)
    }
  }
  for(const {f,w,k,bays} of plan.faces){
    const primary=k===main
    if(!bays.length)service(m,f,w,index,detail,street,form==='garage')
    for(let j=0;j<bays.length;j++){
      const {sign,x,w:span,id}=bays[j]
      const loc=f.move(x,0)
      if(detail){
        const done=beginBay(m,loc,span,0,5.36,4.72)
        recess(m,glass,loc,span,id,p,j===0,j===bays.length-1,sign,primary&&(sign.style==='lobby'||!j)?plan.plate:null)
        done()
      }else{
        m.wall(loc,0,.038,.02,span,3.312,white,'shop'+shops[id][4],FX.store,Math.max(1,Math.round(span/7)),1)
        m.wall(loc,0,3.324,.284,span,1.265,white,sign.key,FX.local)
      }
    }
    if(w<.72){m.wall(f,0,4.48,0,w,top-4.48,0xbebdb6);continue}
    const done=detail&&beginBay(m,f,w,4.426,roof,2.77)
    lip(m,f,4.551,.41,w,.122,black,detail)
    if(form==='palace')palace(m,f,w,top,levels-2,primary,detail,street,k===3)
    else if(form==='sejong')sejong(m,f,w,top,primary,detail,street)
    else commercial(m,f,w,form,index,top,step,levels,primary,detail,street,row[5])
    if(primary)for(const b of bands){
      const a=w*(b.left+.5*b.width-.5)
      const scale=Math.min(b.scale,.67)
      const y=4.6+step*(b.floor-2)+(b.floor===2?.192:.074)
      const z=form==='palace'?.519:form==='hotel'?.554:.419
      if(y<top-.53)fascia(m,f,a,y,z,w*b.width,Math.min(top-y,scale*step),b.sign,detail)
    }
    if(form!=='sejong')lip(m,f,top-.045,.147,w,.176,0xd6d4ce,detail)
    if(done)done()
  }
}

