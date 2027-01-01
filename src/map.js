import {venue} from './sports.js'
import {spans} from './overpass.js'
import {diagonals} from './signals.js'
import {places} from './motion.js'
import {createIndex,roadview,facadePosition,viewpoints} from './finder.js'
import {clamp,TAU,nearLine,pointIn,wrap,rad} from './space.js'
const $=k=>document.getElementById(k)
const coords=(x,z)=>[(126.95+x/88600).toFixed(5),(37.274-z/111000).toFixed(5)]
export function drawCompass(yaw){
  const g=$('compass').getContext('2d')
  const names=['N','NE','E','SE','S','SW','W','NW']
  g.clearRect(0,0,584,100);g.save();g.scale(2,2)
  g.textAlign='center'
  for(let i=0;i<72;i++){
    const dx=(wrap(i*5-yaw/rad+180,360)-180)*3.02
    if(Math.abs(dx)>142)continue
    g.globalAlpha=clamp((142-Math.abs(dx))/43,0,1)
    g.fillStyle=i===0?'#a0ffdc':'#fff'
    g.fillRect(146+dx,17,1.2,i%9===0?9:i%3===0?7:3.6)
    if(i%9===0){
      g.font='bold 12px Arial'
      g.fillText(names[i/9],146+dx,41)
    }
  }
  g.globalAlpha=1;g.fillStyle='#71ffbd'
  g.beginPath();g.moveTo(141,5);g.lineTo(151,5);g.lineTo(146,12.8);g.fill()
  g.restore()
}
// Offset labels independently of their true geographic destinations. Keep
// a gap around the player, even when standing on a numbered destination.
export function placePins(points,player,w,h){
  const pins=[]
  for(const {i,a:x,b:y} of points){
    if(x<0||x>w||y<0||y>h)continue
    let best=null,score=Infinity
    for(const r of [0,8,16,24,34,42,53,67,82,98]){
      for(let j=0;j<(r===0?1:24);j++){
        const a=x+r*Math.sin(j*TAU/24),b=y-r*Math.cos(j*TAU/24)
        if(a<15||b<15||a>w-15||b>h-15||a>w-64&&b<153||a<46&&b<46)continue
        if(b>h-34&&(a<157||a>w-99))continue
        if(Math.hypot(a-player.a,b-player.b)<33)continue
        if(pins.some(q=>Math.hypot(a-q.a,b-q.b)<32))continue
        let cost=r
        for(const p of points)if(p.i!==i)cost+=Math.max(0,30-Math.hypot(a-p.a,b-p.b))*.79
        if(cost<score){score=cost;best={a,b,x,y,i}}
      }
      if(score<=r+6)break
    }
    if(best)pins.push(best)
  }
  return pins
}
export function makeMap(data,walker,travel,controls){
  const find=createIndex(data,controls.c.doors,controls.plans)
  let selected=null
  const landmarks=[]
  for(const [p,kind,,name,,address] of data.buildings){
    const title=kind==='apt'&&/^\d+$/.test(name)?name+'동':name
    if(!title||title===address||kind==='house'||/^[0-9]+$/.test(title))continue
    const [x,z]=p.reduce(([x,z],[u,v])=>[x+u/p.length,z+v/p.length],[0,0])
    landmarks.push([title,x,z,kind==='apt'])
  }
  let player=walker
  const [l,t,r,b]=data.extent
  const mini=$('radar'),big=$('bigMap'),modal=$('mapPanel')
  const paper=document.createElement('canvas')
  const density=1.4
  paper.width=(r-l+200)*density;paper.height=(b-t+200)*density
  const g=paper.getContext('2d')
  g.scale(density,density);g.translate(-l+100,-t+100)
  g.fillStyle='#ebe9df';g.fillRect(l-101,t-101,r-l+202,b-t+202)
  function path(p,c,w){
    g.beginPath()
    for(const [x,y] of p)g.lineTo(x,y)
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  g.lineJoin='round';g.lineCap='round'
  for(const p of data.green)path(p,'#b3ddad')
  for(const [i,p] of data.pitches.entries())path(p,i===1||i===4?'#ce9276':'#78b093')
  for(const p of data.water)path(p,'#79c5e2')
  for(const p of data.paths)path(p,'#f9f9e4',2.7)
  path([[370,-238],[375,-246],[398,-256],[405,-254],[408,-247],[403,-242],[383,-230],[376,-229]],'#ebce91')
  for(const [n,w,,p] of data.roads)path(p,'#cfcfc4',w+2)
  for(const [n,w,,p] of data.roads)path(p,w>=14?'#ffdb8a':'#fffef8',w)
  for(const p of data.elevated)path(p,'#c8c0b5',10)
  for(const p of diagonals)path(p,'#fff8dc',1.982)
  for(const {at,mid,last,stone} of spans){
    const q=[]
    for(let z=-last;z<=last;z+=2)q.push(at(mid(z),z))
    path(q,stone?'#98bb8d':'#9d9386',stone?14:5.8)
    path(q,'#fff9e8',3.5)
  }
  for(const [p,kind] of data.buildings){
    path(p,kind==='shop'?'#c0c6ce':kind==='center'||kind==='arena'?'#99b6bb':'#cccfce')
    path([...p,p[0]],'#acb5b6',.89)
  }
  const map={x:(r+l)/2,z:(t+b)/2,scale:.25},pins=[]
  function marker(ctx,x,z,a,size){
    ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(size,size)
    ctx.shadowColor='#183c4760';ctx.shadowBlur=6
    ctx.fillStyle='#16766033';ctx.beginPath();ctx.arc(0,0,20,0,TAU);ctx.fill()
    ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);ctx.closePath()
    ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.lineWidth=4.5;ctx.stroke()
    ctx.shadowBlur=0;ctx.fillStyle='#087863';ctx.fill()
    ctx.restore()
  }
  function label(ctx,x,y,s,color='#536261',px=11){
    ctx.font='bold '+px+'px "Malgun Gothic", sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.4;ctx.strokeStyle='#fffdf6e8';ctx.strokeText(s,x,y);ctx.fillStyle=color;ctx.fillText(s,x,y)
  }
  const labels=[['금곡로',240,17],['금곡로',-544,-13],['금곡로',-921,-22],['금곡로',455,-78],['금곡로',-1026,400],['당수로',-727,-150],['서수원로',577,-122],['칠보로',-252,813],['금곡천',148,187],['금곡천',-309,240],['금곡천',514,134],['금곡저수지',-519,-163],['금곡로102번길',-752,122],['가온마을',-244,-37],['칠보마을',-292,126],['금곡로37번길',-1332,-185],['어울림공원',531,198],['수변공원',-529,367],['산울림공원',-893,-334],['서수원칠보체육관',-148,-262],['금곡동 행정복지센터',199,133],['금곡로196번길',328,84],['LG빌리지',-1238,16],['금곡로197번길',202,-76]]
  function render(large){
    const c=large?big:mini,ctx=c.getContext('2d')
    const m=large?map:{x:player.x,z:player.z,scale:.83}
    const w=large?c.clientWidth:180,h=large?c.clientHeight:180
    if(large){c.width=w*2;c.height=h*2;pins.length=0}
    ctx.setTransform(c.width/w,0,0,c.height/h,0,0)
    ctx.fillStyle='#dce4d6';ctx.fillRect(0,0,w,h)
    const X=x=>w*.5+(x-m.x)*m.scale,Y=z=>h*.5+(z-m.z)*m.scale
    ctx.drawImage(paper,X(l-100),Y(t-100),paper.width*m.scale/density,paper.height*m.scale/density)
    if(large){
      ctx.strokeStyle='#739489';ctx.lineWidth=1;ctx.setLineDash([5,5])
      ctx.strokeRect(X(l),Y(t),(r-l)*m.scale,(b-t)*m.scale)
      ctx.setLineDash([])
    }
    if(large&&m.scale>1.19){
      const used=[]
      for(const [title,x,z,apt] of landmarks){
        const a=X(x),b=Y(z),width=Math.min(84,5.5*title.length)
        if(a<2||b<4||a>w-2||b>h-4||used.some(([x,y,v])=>Math.abs(x-a)<width+v+5&&Math.abs(y-b)<17))continue
        if(selected&&Math.abs(X(selected.d.x)-a)<90&&Math.abs(Y(selected.d.z)-b)<36)continue
        used.push([a,b,width])
        label(ctx,a,b,title,apt?'#757d78':'#465963',apt?10.5:11.8)
      }
      for(const [x,z] of data.bus){
        const a=X(x),b=Y(z)
        ctx.fillStyle='#4277aa';ctx.fillRect(a-5,b-6,11,12)
        ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 9px Arial';ctx.fillText('B',a+.5,b+.5)
      }
    }
    if(!large||m.scale>.52){
      for(const [s,x,z] of labels){
        const dx=X(x),dy=Y(z)
        if(!large&&Math.hypot(dx-90,dy-90)<38)continue
        label(ctx,dx,dy,s,s==='금곡천'?'#347ca1':'#586e68',large?12:10.8)
      }
    }
    if(large){
      const anchors=places.map(([,x,z],i)=>({i,a:X(x),b:Y(z)}))
      pins.push(...placePins(anchors,{a:X(player.x),b:Y(player.z)},w,h))
      for(const {a,b,x,y} of pins){
        if(Math.hypot(a-x,b-y)<13)continue
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b)
        ctx.lineWidth=3;ctx.strokeStyle='#fffffff2';ctx.stroke()
        ctx.lineWidth=1.35;ctx.strokeStyle='#256552';ctx.stroke()
        ctx.beginPath();ctx.arc(x,y,2.4,0,TAU);ctx.fillStyle='#174944';ctx.fill()
      }
      for(const {a,b,i} of pins){
        ctx.fillStyle='#174944';ctx.beginPath();ctx.arc(a,b,12,0,TAU);ctx.fill()
        ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
        ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(i+1,a,b)
        if(m.scale>.77)label(ctx,a,b-23,places[i][0],'#193532',13)
      }
      const s=m.scale>.63?50:100
      ctx.fillStyle='#213a37';ctx.fillRect(w-19-s*m.scale,h-14,s*m.scale,2)
      label(ctx,w-19-s*m.scale*.5,h-25,s+' m')
    }
    if(walker.goal){
      const gx=X(walker.goal.x),gz=Y(walker.goal.z)
      ctx.save();ctx.beginPath();ctx.moveTo(X(player.x),Y(player.z))
      ctx.setLineDash([5,5]);ctx.lineTo(gx,gz);ctx.strokeStyle='#f57e35';ctx.lineWidth=3;ctx.stroke()
      ctx.setLineDash([]);ctx.beginPath();ctx.arc(gx,gz,6,0,TAU);ctx.fillStyle='#ee752b';ctx.fill()
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore()
      if(large)label(ctx,gx,gz+18,walker.goal.name,'#8d491f',12)
    }
    marker(ctx,X(player.x),Y(player.z),player.yaw,large?.94:1.07)
    if(large&&selected){
      const x=X(selected.d.x),y=Y(selected.d.z)
      ctx.beginPath();ctx.arc(x,y,10,0,TAU);ctx.fillStyle='#cb4c29';ctx.fill()
      ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
      ctx.beginPath();ctx.arc(x,y,3,0,TAU);ctx.fillStyle='white';ctx.fill()
      label(ctx,x,y-23,selected.title,'#9c3712',14)
    }
    label(ctx,large?24:w/2,large?21:15,'N','#1c333a',13)
  }
  let down,overview=true
  function draw(){
    if(!modal.open||big.clientWidth<35||big.clientHeight<35)return
    if(overview){
      map.scale=Math.min((big.clientWidth-31)/(r-l),(big.clientHeight-31)/(b-t))
      map.x=(r+l)*.5;map.z=(t+b)*.5
    }
    render(true)
  }
  big.onpointerdown=e=>{
    big.setPointerCapture(e.pointerId)
    down=[e.clientX,e.clientY,map.x,map.z]
  }
  big.onpointermove=e=>{
    if(!down)return
    if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)return
    overview=false
    map.x=clamp(down[2]-(e.clientX-down[0])/map.scale,l,r)
    map.z=clamp(down[3]-(e.clientY-down[1])/map.scale,t,b)
    draw()
  }
  big.onpointercancel=()=>{down=null}
  big.onpointerup=e=>{
    if(!down)return
    const click=Math.hypot(e.clientX-down[0],e.clientY-down[1])<6
    down=null
    if(!click)return
    const rect=big.getBoundingClientRect()
    const x=e.clientX-rect.left,y=e.clientY-rect.top,pin=pins.find(p=>Math.hypot(p.a-x,p.b-y)<15)
    if(selected&&Math.hypot((selected.d.x-map.x)*map.scale+rect.width*.5-x,(selected.d.z-map.z)*map.scale+rect.height*.5-y)<18){enter(selected);return}
    if(pin){travel(places[pin.i]);return}
    const xx=map.x+(x-rect.width/2)/map.scale,zz=map.z+(y-rect.height/2)/map.scale
    if(xx<l||xx>r||zz<t||zz>b){$('mapNote').textContent='점선으로 표시한 산책 구역 안을 선택해 주세요.';return}
    travel(['선택한 위치',xx,zz])
  }
  function zoom(n){overview=false;map.scale=clamp(map.scale*n,Math.min(big.clientWidth/(r-l),big.clientHeight/(b-t))*.86,3.7);draw()}
  big.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0011))}
  $('plus').onclick=()=>zoom(1.6)
  $('minus').onclick=()=>zoom(.625)
  $('center').onclick=()=>{overview=false;map.x=player.x;map.z=player.z;map.scale=1.32;draw()}
  const list=$('placeList')
  places.forEach((p,i)=>{
    const btn=document.createElement('button')
    btn.innerHTML='<b>'+(i+1)+'</b>'+p[0]+'<small></small>'
    btn.onclick=()=>travel(p)
    list.appendChild(btn)
  })
  const input=$('address'),matches=$('matches'),results=$('addressList'),heading=$('matchesInfo')
  const status=$('mapNote')
  const compare=point=>{
    const a=$('compare')
    a.href=roadview(point)
    a.textContent=point===player?'현재 위치 로드뷰 ↗':'선택한 위치 로드뷰 ↗'
  }
  const element=(tag,caption,action)=>{
    const child=document.createElement(tag)
    child.textContent=caption
    if(action)child.onclick=action
    return child
  }
  function visit(code){
    if(!Object.hasOwn(viewpoints,code))return false
    const shot=viewpoints[code]
    travel(shot)
    if(!walker.first)controls.viewMode()
    walker.pitch=shot[4]
    return true
  }
  function enter(result){
    const place=facadePosition(result.d,walker.barriers)
    travel(place)
    controls.c.selected=result.d.id
    if(result.d.task==='enter')walker.pitch=walker.first?-.117:.028
  }
  for(const [code,shot] of Object.entries(viewpoints)){
    const btn=element('button',shot[0],()=>visit(code))
    btn.append(element('small','1인칭'))
    $('streetscape').appendChild(btn)
  }
  function choose(item,button,extra){
    selected=item;overview=false
    map.x=item.d.x;map.z=item.d.z;map.scale=2.12
    compare(item.d)
    status.textContent=item.title+' · '+item.sub
    for(const b of results.querySelectorAll('.rowTitle'))b.setAttribute('aria-expanded',String(b===button))
    for(const row of results.querySelectorAll('.rowActions'))row.hidden=row!==extra
    draw()
  }
  function search(){
    const term=input.value.trim()
    selected=null;results.replaceChildren()
    matches.hidden=!term;$('mapHome').hidden=!!term
    compare(player)
    if(!term){
      status.textContent='지도를 누르면 이동합니다. 주소나 상호로 입구를 찾아보세요.'
      overview=true;draw();return
    }
    const rows=find(term,player)
    heading.textContent=rows.length?'검색 결과 '+rows.length+(rows.length===30?'개까지 표시':'개'):'일치하는 장소가 없어요'
    for(const item of rows){
      const row=document.createElement('section')
      const btn=element('button','',()=>choose(item,btn,extra))
      btn.className='rowTitle'
      const distance=item.distance<1000?Math.round(item.distance)+' m':(item.distance/1000).toFixed(1)+' km'
      btn.append(element('b',item.title),element('small',distance),element('span',item.sub))
      const extra=element('div','')
      extra.className='rowActions';extra.hidden=true
      extra.append(element('button','바로 이동',()=>enter(item)),element('button','길 안내',()=>controls.c.guide(item.d)))
      if(item.code)extra.append(element('button','거리 보기',()=>visit(item.code)))
      row.append(btn,extra);results.appendChild(row)
      if(item===rows[0])choose(item,btn,extra)
    }
    if(!rows.length){
      status.textContent='짧은 이름으로 다시 검색해 보세요.'
      for(const title of ['금곡로 205','서희스타힐스','이디야','소방서'])results.appendChild(element('button',title,()=>{input.value=title;search()}))
    }
    $('places').scrollTop=0;draw()
  }
  input.addEventListener('input',search)
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&selected){e.preventDefault();enter(selected)}
    if(e.key==='Escape'&&input.value){e.preventDefault();input.value='';search()}
  })
  function land(query){
    if(visit(query.get('view')))return true
    // ?at=x,z,yaw,pitch stands at a surveyed coordinate for side-by-side
    // checks against a road view. Add &first for eye level.
    const at=(query.get('at')||'').split(',').map(Number)
    if(at.length>=2&&at.every(Number.isFinite)){
      travel(['좌표 '+at[0]+', '+at[1],at[0],at[1],at[2]||0])
      if(query.has('first')&&!walker.first)controls.viewMode()
      if(at.length>3)walker.pitch=at[3]
      return true
    }
    const name=query.get('place'),result=name&&find(name,player,1)[0]
    if(result){enter(result);return true}
    return false
  }
  new ResizeObserver(draw).observe(big)
  modal.addEventListener('close',()=>{player=walker})
  function open(position){
    player=position||walker
    down=null;overview=true
    input.value=''
    modal.showModal()
    search()
    $('places').scrollTop=0
    places.forEach((p,i)=>{
      const d=Math.hypot(p[1]-player.x,p[2]-player.z)
      list.children[i].querySelector('small').textContent=d<8?'현재 위치':d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'
    })
    draw()
  }
  return {open,land,render:()=>render(false)}
}
export function nearest(data,{x,z}){
  const sport=venue(x,z)
  if(sport)return sport
  if(x>337&&x<471&&z< -208&&z> -278&&pointIn(x,z,[[469.7,-249.9],[462,-270],[403,-277.5],[342.6,-268.1],[339,-262.4],[362.4,-209.5]]))return '우주선공원'
  let closest=Infinity,name='금곡동'
  for(const [n,w,s,p] of data.roads){
    if(!n)continue
    const dist=nearLine(x,z,p)-w*.5
    if(dist<closest){closest=dist;name=n}
  }
  for(const [n,a,b,,street] of places){
    const d=Math.hypot(x-a,z-b)
    if(d<34 && n!=='금곡로 상가거리'&&n!=='칠보마을 상가거리')return n
  }
  if(closest>10)for(const [p] of data.streams)if(nearLine(x,z,p)<22)return '금곡천 산책로'
  if(closest>40)for(const p of data.green)if(pointIn(x,z,p))return '공원 산책로'
  return name
}

