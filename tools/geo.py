"""Bake Geumgok-dong for the walk. No geodata requests are made at runtime.
Usage: python tools/geo.py map.osm register.txt business.csv footprints.geojson
Source bbox 126.921,37.257,126.966,37.299. Coordinates in metres, +z south.
"""
import json, math, random, sys
from pathlib import Path
import xml.etree.ElementTree as ET
from collections import defaultdict
from shapely import (Point, Polygon, LineString, box, unary_union, line_merge,
                     get_parts, prepare, STRtree, make_valid, contains_xy)
from shapely.geometry.polygon import orient
from shapely.affinity import rotate
from shapely.ops import substring
from survey import combine
from parkplan import widen, near_park

rng=random.Random(313)
root=ET.parse(sys.argv[1]).getroot()
def coord(n):
    return (round((float(n.attrib["lon"])-126.95)*88600,2),round((37.274-float(n.attrib["lat"]))*111000,2))
nodes={n.attrib["id"]:coord(n) for n in root.findall("node")}
def tags(n):return {k.get("k"):k.get("v") for k in n.findall("tag")}
def parts(geometry,kind="LineString"):
    if geometry.is_empty:return
    if geometry.geom_type==kind:
        yield geometry
    elif hasattr(geometry,"geoms"):
        for item in geometry.geoms:yield from parts(item,kind)
def polys(geometry):return parts(geometry,"Polygon")
def points(g,eps=.18):
    g=g.simplify(eps)
    seq=orient(g,sign=-1).exterior.coords[:-1] if isinstance(g,Polygon) else g.coords
    return [[round(x,1),round(y,1)] for x,y in seq]
def pos(g,d):
    pt=g.interpolate(d); a=g.interpolate(max(0,d-.8)); b=g.interpolate(min(g.length,d+.8))
    s=max(.001,a.distance(b))
    return [round(pt.x,2),round(pt.y,2),round((b.x-a.x)/s,4),round((b.y-a.y)/s,4)]
def sample(g,gap,margin):
    d=margin
    while d<g.length-margin+.1:
        yield pos(g,d)
        d+=gap
boundary=[-1790,-878,955,808]
zone=box(*boundary)
area=zone.buffer(220,join_style=2)
data=dict(license="© OpenStreetMap contributors · ODbL 1.0 | 국토교통부 건축HUB 2026.11 | 소상공인시장진흥공단 2026.09 | Overture 2026-12-16 · East Asian Buildings, CC BY 4.0",origin=[126.95,37.274],extent=boundary)
buildings=[]; greens=[]; lots=[]; roads=[]; paths=[]; water=[]; stream=[]; overhead=[]
keys=[];titles={}
streets=defaultdict(list); crosses=[]; stops=[]; pitches=[]; footbridges=[]
for w in root.findall("way"):
    t=tags(w); wid=int(w.get("id")); name=t.get("name","")
    pts=[nodes[n.attrib["ref"]] for n in w.findall("nd")]
    if len(pts)<2:continue
    line=LineString(pts)
    if not line.intersects(area):continue
    if t.get("highway") and t.get("tunnel")!="yes" and t.get("area")!="yes":
        hw=t["highway"]
        if hw in ("motorway","trunk","trunk_link","motorway_link"):
            if name=="봉담과천로":
                for r in parts(line.intersection(area)):overhead.append(r)
            continue
        if hw in ("path","footway","pedestrian","steps","track","cycleway"):
            if wid in (468366237,471488293):continue # overpasses across the boulevard
            for r in parts(line.intersection(area)):
                paths.append(r)
                if "bridge" in t:footbridges.append(r)
            continue
        if hw in ("construction","proposed"):continue
        width={"secondary":19.8,"tertiary":12.4,"secondary_link":6,"service":4.3,"unclassified":6}.get(hw,6.8)
        if name=="금곡로" and hw=="secondary":width=20.4
        if name=="서수원로":width=23.2
        if name=="금곡로37번길":width=7.2
        if name=="금곡로102번길" and hw=="tertiary":width=16
        if name=="당수로":width=16
        if t.get("oneway")=="yes" or t.get("junction")=="roundabout":width=6
        # Two circulating lanes and a mountable apron at the LG Village junction.
        # Make room for the flared approaches instead of two 6 m strips meeting
        # the boulevard at a point.
        if width==6 and line.distance(Point(-1049.82,-5.98))<16 and (name=='금곡로' or t.get("junction")=="roundabout"):
            width=8.2
        side=7.2 if width>18 else 5.3 if width>=11 else 3.5 if width>=6 else 1.2
        for r in parts(line.intersection(area)):
            if r.length>1:streets[(name,width,side)].append(r)
    if t.get("waterway") in ("river","stream") and name=="금곡천":
        for r in parts(line.intersection(area)):
            stream.append((r,5.6 if t["waterway"]=="river" else 3.2))
    if pts[-1]!=pts[0] or len(pts)<4:continue
    for g in polys(make_valid(Polygon(pts))):
        if g.area<6:continue
        x,z=g.centroid.coords[0]
        if t.get("building") and t["building"] not in ("roof","greenhouse","construction") or wid==471425154:
            b=t.get("building","arena");lev=int(t.get("building:levels",0))
            typ="apt" if b=="apartments" else "house"
            if b in ("school","kindergarten") or "학교" in name:typ="school"
            elif b in ("hotel","commercial","office","shop","hospital") or '프라자' in name or '플라자' in name or (66<x<580 and -220<z<125 and b in ("apartments","yes")) or (-825<x<-580 and -50<z<217 and b=="yes"):typ="shop"
            if b=="public":typ="public"
            if wid==471425154:typ="arena"
            if wid==471425137:typ="center"
            if wid==468013958:typ="mart"
            if wid==471425134:name="호매실파출소"
            if wid==472054064:name="수원중촌초등학교"
            if typ=="house" and g.area>900:typ="school" if g.area>1450 else "public"
            if typ=="apt" and not lev and g.area<210:typ="house"
            lev=lev or dict(apt=rng.randint(13,22),school=4,house=rng.randint(2,4),shop=rng.randint(4,9),mart=5,arena=5,public=3,center=3)[typ]
            buildings.append((g,typ,lev,name))
            keys.append(wid);titles[wid]=t
        elif t.get("natural")=="water":water.append(g)
        elif t.get("leisure")=="pitch":pitches.append(g)
        elif t.get("leisure") in ("park","playground") or t.get("natural")=="wood" or t.get("landuse") in ("forest","village_green"):
            greens.extend(polys(g.intersection(area)))
        elif t.get("landuse") in ("residential","commercial","retail") or t.get("amenity") in ("school","parking"):
            lots.extend((p,0 if t.get("landuse")=="residential" else 1) for p in polys(g.intersection(area)))

for (name,w,s),lines in streets.items():
    for road in parts(line_merge(unary_union(lines))):
        if road.length<=1:continue
        if name=='금곡로' and w==8.2:
            x,y=road.centroid.coords[0]
            if y>3:
                road=LineString([(-1060.1,3.2),(-1055.19,15.7),(-1053.93,26.88),(-1053.2,36.5),(-1047,35),(-1040.71,36.33),(-1040.75,22.7),(-1039.6,3.3)])
            else:
                road=LineString([(-1036,-5),(-1025.63,-10.58),(-1016.79,-12.03),(-1006,-12.63),(-1008.6,-18.7),(-1006,-24.8),(-1023.18,-24.42),(-1045.6,-19.1)])
        roads.append((road.simplify(.22),name,w,s))
roads.sort(key=lambda r:-r[2])
widen(roads)
for n in root.findall("node"):
    t=tags(n)
    if t.get("highway")=="bus_stop" and zone.contains(Point(coord(n))):
        stops.append((Point(coord(n)),t.get("name","정류장")))
asphalt=unary_union([g.buffer(w/2,quad_segs=4) for g,_,w,s in roads])
buildings,metadata=combine(buildings,keys,titles,*sys.argv[2:5],asphalt,zone,water+[p.buffer(w+1) for p,w in stream],pitches,greens)
# Detached gym / dining annex east of Chilbo Middle School. The November
# register gives 911.48 m², 3 storeys, 21.40 m. Its outline is estimated.
annex=Polygon([(-433.8,19.6),(-405.45,21.27),(-407.34,53.31),(-435.69,51.64)])
buildings.append((annex,'school',3,'칠보중학교 체육관'))
metadata.append([21.4,'금곡로 126','','PR'])
# OSM groups the Gaon 4 community rooms and shops. The split follows
# their separately registered ground areas and heights.
wing=Polygon([(-359.9,-105.4),(-365.33,-60.31),(-355.11,-59.24),(-349.5,-104.5)])
buildings.append((wing,'public',2,'가온마을 4단지 주민복지관'))
metadata.append([8.3,'금곡로 137','','PR'])
# Street-end retail wing on the north side of the Gangnam access lane.
mall=Polygon([(362.82,-569.43),(387.35,-569.89),(387.02,-586.85),(362.49,-586.39)])
buildings.append((mall,'shop',4,'강남아파트 상가'))
metadata.append([13.2,'서수원로 607','','PR'])
data["surveyed"]=sum(row[3][0]!='P' for row in metadata)
# Prefer a recognisable named use to the area-only fallback for large buildings.
def use_for(t,n):
    if n.endswith('마트'):return 'mart'
    if n in ('청춘면가','버거킹'):return 'diner'
    if n.endswith(('성당','취급국','지점','환경연구원','어린이집','유치원','경로당','시험소','정보센터','한증막')):return 'public'
    return t
data["buildings"]=[[points(g),use_for(t,n),l,n,*row] for (g,t,l,n),row in zip(buildings,metadata)]
data["green"]=[points(p,.5) for p in greens]
data["lots"]=[[points(g,.55),k] for g,k in lots]
data["pitches"]=[points(p) for p in pitches]
data["elevated"]=[points(p) for p in parts(line_merge(unary_union(overhead)))]
data["roads"]=[[name,w,s,points(g)] for g,name,w,s in roads]
data["streams"]=[[points(p),rw] for p,rw in stream]
# Add continuous stream promenades and a path around the reservoir.
for r,rw in stream:
    for side in (-1,1):
        lane=r.offset_curve(side*(rw+5.6),quad_segs=3)
        for p in parts(lane):paths.append(p.simplify(.4))
    water.extend(polys(r.buffer(rw,quad_segs=3)))
for p in water[:]:
    if 400<p.area<16000 and p.centroid.y<0:
        paths.append(LineString(p.buffer(6,quad_segs=3,join_style=1).exterior.coords).simplify(1.6))
# Additional paths within the housing estates and the city park.
for p in [[(-1541,-142),(-1446,-141),(-1385,-60),(-1292,19),(-1199,105),(-1075,74)],
          [(-1430,-236),(-1405,-163),(-1321,-144),(-1267,-114)],
          [(-1181,70),(-1198,188),(-1145,278),(-1076,265)],
          [(-1270,352),(-1263,263),(-1212,189),(-1104,145),(-1071,157)],
          [(-1231,-227),(-1108,-217),(-1014,-165),(-926,-165),(-835,-148),(-749,-128)],
          [(-1390,-80),(-1350,-135),(-1270,-175),(-1240,-296)],
          [(-922,-66),(-919,-216),(-903,-303)],[(-657,-29),(-655,-150),(-651,-297)],
          [(-479,-319),(-401,-433),(-195,-494),(-100,-413),(-229,-402),(-321,-441),(-437,-321)],
          [(-480,11),(-513,91),(-541,150),(-551,228)], [(-556,-286),(-548,-250),(-585,-157),(-553,-51),(-540,-11)],
          [(-209,-310),(-209,-244),(-182,-210),(-112,-206),(-80,-258)],
          [(-369,332),(-315,391),(-309,457),(-255,508)],
          [(49,97),(116,120),(185,168),(226,145),(270,162),(360,146)],
          [(90,-221),(62,-168),(47,0),(65,67),(57,130),(92,162)],
          [(494,97),(548,107),(594,133),(637,73),(628,47)],
          [(368,154),(485,219),(623,192),(710,118)]]:
    paths.append(LineString(p))
wet=unary_union(water).simplify(.2)
crosswater=unary_union([p.buffer(2.1,cap_style=2) for p in footbridges]+[p.buffer(w/2+s,cap_style=2) for p,n,w,s in roads if p.intersects(wet)])
solid=unary_union([g for g,*_ in buildings])
data["water"]=[points(g) for g in polys(wet)]
data["banks"]=[points(g) for g in polys(wet.difference(crosswater)) if g.area>1]
data["bridges"]=[points(p) for p in footbridges]
pathmask=unary_union([solid.buffer(.35,quad_segs=2),wet.difference(crosswater)])
def spatial_diff(mask):
    sections=get_parts(mask)
    grid=STRtree(sections)
    def clip(line):
        for i in grid.query(line,predicate="intersects"):
            line=line.difference(sections[i])
        return line
    return clip
clipPath=spatial_diff(pathmask)
paths=[q.simplify(.32) for p in paths for q in parts(clipPath(p)) if q.length>2.5]
data["paths"]=[points(p) for p in paths]
# Cut the road markings and sidewalks at junctions.
marks=[]; curbs=[]; walks=[]; objects=[]; crossings=[]; bus=[]
centres=[p for p,n,w,s in roads]
idx=STRtree(centres)
obstructions=unary_union([solid.buffer(.95,quad_segs=2),wet])
walkmask=unary_union([solid.buffer(1.55,quad_segs=2),wet.difference(crosswater)])
clipWalk=spatial_diff(walkmask); clipCurb=spatial_diff(obstructions)
for j,(g,n,w,s) in enumerate(roads):
    if w<5:continue
    others=[roads[i] for i in idx.query(g.buffer(33)) if i!=j and roads[i][2]>=5.7]
    cut=[]; segments=[]
    for r,nn,ww,ss in others:
        if r.distance(g)>w/2+s+ww/2+5:continue
        cut.append(r.buffer(ww/2+1.6,quad_segs=3))
        for hit in parts(g.intersection(r),"Point"):
            if min(w,ww)<5.9 or max(w,ww)<9:continue
            d=g.project(hit)
            for side in [-1,1]:
                off=d+side*(ww*.5+4.3)
                if off<3 or off>g.length-3:continue
                x,z,dx,dz=pos(g,off)
                if w<11 and math.hypot(x+1049.82,z+5.98)<56:continue
                if all(math.hypot(x-a,z-b)>6 for a,b,*_ in crossings):
                    crossings.append([x,z,dx*side,dz*side,w])
                    segments.append(Point(x,z).buffer(4.7))
    if w>=6.6:
        for p in parts(g.difference(unary_union(cut+segments))):
            if p.length>3:marks.append([w,points(p,.12)])
    if s<2:continue
    curbmask=unary_union(cut)
    for sign in (-1,1):
        line=g.offset_curve(sign*(w*.5+.18),quad_segs=4)
        for p in parts(clipCurb(line).difference(curbmask)):
            if p.length<2:continue
            if sign<0:p=p.reverse()
            curbs.append([round(s,1),points(p,.16)])
            if p.length>7.5:
                for k,(x,z,dx,dz) in enumerate(sample(p,10.4 if s>4 else 11.4,3.8)):
                    typ=1 if k%4==3 or p.length<15 else 2 if n=="금곡로37번길" or (x<-1100 and z<80) else 0
                    if s<4 and k%2==1 and x>-1050 and not n:continue
                    objects.append([typ,round(x-dz*.9,2),round(z+dx*.9,2),dx,dz])
        start=g.offset_curve(sign*(w/2+s*.72),quad_segs=3)
        for p in parts(clipWalk(start)):
            if p.length>18:walks.append(points(p,.2))
    if w>11:
        for pt,title in stops:
            if not w*.12<pt.distance(g)<w/2+11:continue
            d=g.project(pt)
            if d<4 or d>g.length-4:continue
            x,z,dx,dz=pos(g,d)
            if (pt.x-x)*(-dz)+(pt.y-z)*dx<0:dx=-dx;dz=-dz
            x-=dz*(w*.5+1.9);z+=dx*(w*.5+1.9)
            if Point(x,z).distance(solid)<3 or Point(x,z).distance(asphalt)<1:continue
            if all(math.hypot(x-a,z-b)>12 for a,b,*_ in bus):bus.append([round(x,1),round(z,1),dx,dz,title.replace(',','.').replace('철보마을','칠보마을').replace('중촌고교','중촌초교')])
# The platform on the outside of the circle is on a link road, so the
# projection onto a through road above does not find it. The map node is
# some metres back from the road, inside the planted bank, so the shelter
# is placed where the road view shows it: at the kerb, beside the steps.
for pt,title in stops:
    if title.startswith('LG빌리지3차') and not any(math.hypot(x-pt.x,y-pt.y)<11 for x,y,*_ in bus):
        bus.append([-1065.22,7.31,.602,.7986,title])
# Geumgok-dong Gangnam stops. Project the two separately onto the curb
# according to each direction of travel, including the terminal on the east.
bus.extend([[394.4,-580.54,.356,.9345,'금곡동강남아파트'],[410.29,-614.73,-.356,-.9345,'금곡동강남아파트']])
# Corresponding pair by Samik 3, south of Seosuwon-ro 591beon-gil.
bus.extend([[483.88,-339.81,.3339,.9426,'삼익3차아파트'],[507.92,-353.34,-.3339,-.9426,'삼익3차아파트']])
crossings.extend([[417.89,-556.88,.356,.9345,23.2],[209.72,-587.79,.8672,-.4977,6.8]])
for p in paths:
    if p.length>28:
        walks.append(points(p,.4))
for p,rw in stream:
    for s in [-1,1]:
        for q in parts(p.offset_curve((rw+8.3)*s)):
            for i,(x,z,dx,dz) in enumerate(sample(q,12,5)):
                objects.append([3 if i%7==1 else 1 if i%5==0 else 2 if i%4==0 else 0,x,z,s*dx,s*dz])
keep=[]; taken=set()
keepout=unary_union([obstructions,asphalt]+[Point(x,z).buffer(4.6) for x,z,*_ in bus]+[Point(x-zd*w*.5,z+xd*w*.5).buffer(3.1) for x,z,xd,zd,w in crossings])
prepare(keepout)
outer=zone.buffer(65);prepare(outer)
for item in objects:
    t,x,z,dx,dz=item
    # Leave the arrival path at the LG Village shelter open.
    if math.hypot(x+1062.12,z-12.23)<.5:
        x,z=-1060.13,25.82
        item=[t,x,z,dx,dz]
    if not contains_xy(outer,x,z) or contains_xy(keepout,x,z):continue
    # The raised central bed and splitter islands have dedicated furniture.
    if math.hypot(x+1049.82,z+5.98)<21.68:continue
    if -1062<x<-1034 and -11<z<46:continue
    if -1052<x<-1000 and -29<z<-7:continue
    # Keep the fire-engine apron and accessible parking clear.
    if 105<x*.9205-z*.39073<146 and 115<x*.39073+z*.9205<131:continue
    cell=round(x/5),round(z/5)
    if cell in taken:continue
    taken.add(cell);keep.append(item)
# Non-street trees. Keep all pedestrian corridors free.
avoid=unary_union([wet,solid.buffer(2.8,quad_segs=2),asphalt.buffer(5),
                   unary_union(paths).buffer(2.1,quad_segs=2),*pitches])
prepare(avoid)
grass=unary_union(greens)
prepare(grass)
forest=[]
for _ in range(7900):
    x=rng.uniform(boundary[0]-77,boundary[2]+80);z=rng.uniform(boundary[1]-80,boundary[3]+80)
    if contains_xy(avoid,x,z):continue
    if not contains_xy(grass,x,z) and rng.random()>.21:continue
    cell=round(x/6),round(z/6)
    if cell in taken or (x>-5 and z<157 and x<580 and z>-295):continue
    taken.add(cell)
    forest.append([round(x,1),round(z,1)])
# Leave the overhead walkways and the playfields free of roadside trees.
def in_span(x,z):
    return (-551<x<-521 and -63<z<36 and (x< -537 or z< -28 or z>2)) or (-78<x< -49 and 3<z<114 and abs(x+64.83+.0896*(z-59.49))<10)
# The crossing at Jungchon Elementary School connects two short access
# roads omitted by the major-junction filter. Axis points south.
for sign in (-1,1):
    u,v=-.1188*sign,.99292*sign
    crossings.append([round(-398.1+u*6.84,2),round(155.7+v*6.84,2),u,v,12.4])
    crossings.append([round(-398.1+v*8.48,2),round(155.7-u*8.48,2),v,-u,9.46])
def clear_gate(x,z):
    return math.hypot(x-198.5,z+588.53)<8.34 or 389<x<409 and -571<z< -551 or 423<x<439 and -567<z< -551
keep=[v for v in keep if math.hypot(v[1]+398.1,v[2]-155.7)>12.05 and not in_span(v[1],v[2]) and not clear_gate(v[1],v[2])]
forest=[[x,z] for x,z in forest if not (in_span(x,z) or -499<x<-399 and 40<z<233 or -447<x<-386 and -160<z< -42 or 275<x<336 and -688<z< -622 or 345<x<411 and -584<z< -547)]
data.update(forest=forest,curbs=curbs,walks=walks,marks=marks,objects=keep,cross=crossings,bus=bus)
near_park(data)
for key,value in data.items():
    if isinstance(value,list):print(key,len(value))
out=Path(__file__).resolve().parents[1]/"data"/"geumgok.json"
out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding="utf-8")
print(out.stat().st_size,'bytes')

