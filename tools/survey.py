"""Merge the public building register, OSM, shop address points and Overture.

Use only the published building attributes. Do not export BLD IDs, personal
details or the source rows. Address points indicate a building, not a door.
Korean local rotation is measured from the east, in the x-south coordinate grid.
"""
import csv, json, math, re, statistics
from collections import defaultdict
from pathlib import Path

from shapely import Point, Polygon, STRtree, box, unary_union, make_valid, get_parts
from shapely.affinity import affine_transform
from shapely.geometry import shape

# OSM way -> [street address, display name if different, use, optional register row].
FRONTAGES={
    297881209: ["금곡로31번길 92","상촌초등학교","school"],
    297881215: ["금곡로 63","상촌성당","public"],
    297881216: ["금곡로73번길 71","LG빌리지 종합상가","shop"],
    468013941: ["","농민식자재마트","mart"],
    468013958: ["금곡로 236","홈플러스 서수원점","mart"],
    468013960: ["금곡로 206","호매실우성메디피아2"],
    468013963: ["금곡로 204","세종타운721"],
    468169503: ["금곡로 126","칠보중학교","school"],
    468184157: ["금곡로73번길 60","상촌중학교","school",1],
    468366243: ["서수원로577번길 209","칠보청소년문화의집","public"],
    471425134: ["금곡로 190","호매실지구대","public"],
    471425136: ["금곡로196번길 10","차량 정비소","public"],
    471425137: ["금곡로196번길 20","금곡동 행정복지센터","center"],
    471425142: ["금곡로197번길 17-10","호매실호텔","shop"],
    471425147: ["서수원로577번길 202","금호어린이집","public"],
    471425154: ["서수원로577번길 171","서수원칠보체육관","arena"],
    471488299: ["금곡로102번길 56","하늘유치원","school"],
    471663848: ["금곡로73번길 60","상촌중학교 신관","school"],
    471663849: ["금곡로197번길 70","세인트마리 빌딩","shop"],
    472054064: ["금곡로140번길 30","수원중촌초등학교","school"],
    472273997: ["금곡로 100"],
    472273998: ["금곡로102번길 20"],
    472273999: ["금곡로 106"],
    472274000: ["금곡로 112"],
    472274001: ["금곡로 116"],
    472274002: ["금곡로102번길 15"],
    472274003: ["금곡로118번길 10-31"],
    472274004: ["금곡로118번길 10"],
    472274005: ["금곡로118번길 24"],
    472274008: ["금곡로102번길 30"],
    472274009: ["금곡로102번길 38"],
    472274010: ["금곡로102번길 48"],
    472274011: ["금곡로102번길 29"],
    472274012: ["금곡로102번길 37"],
    472274013: ["금곡로102번길 45"],
    472274014: ["금곡로102번길 55"],
    472274015: ["금곡로118번길 64"],
    472274016: ["금곡로102번길 49-24"],
    472274017: ["금곡로118번길 34-4"],
    474735756: ["서수원로617번길 30","수원금곡초등학교","school"],
    476740097: ["","호매실초등학교","school"],
    478376832: ["금곡로 184","호매실지하차도 관리사무소","public"],
    480189704: ["금곡로73번길 36","수원가온초등학교","school"],
    660663152: ["금곡로 201","로얄팰리스 1차"],
    660663155: ["금곡로 205"],
    660663533: ["금곡로212번길 14"],
    660674658: ["금곡로197번길 18-37"],
    660852605: ["금곡로 202","금곡로 202"],
    660854339: ["금곡로196번길 61","금곡로196번길 61"],
    770566495: ["","호매실중학교","school"],
    770566496: ["","호매실중학교 별관","school"],
    770566498: ["금호로37번길 15","칠보초등학교","school"],
    770566499: ["","칠보초등학교 별관","school"],
    770566500: ["","칠보초등학교 체육관","school"],
    1207668846: ["금곡로 127","수원칠보고등학교","school"],
    1238498411: ["칠보로1번길 62","경기도보건환경연구원","public"],
    1420228749: ["금곡로 213","딜라이트타워 1차"],
    1420228750: ["금곡로 219"],
    1560600735: ["금곡로197번길 18-73"],
    1560600736: ["금곡로197번길 18-82"],
    1560600737: ["금곡로 235","로얄팰리스 2차"],
    1560600738: ["금곡로 229","로얄팰리스 3차"],
    1560600739: ["금곡로197번길 28"],
    1560600740: ["금곡로197번길 18-20","동광뷰웰"],
    1560600926: ["금곡로197번길 23"],
    1560601456: ["금곡로196번길 15"],
    1560601457: ["금곡로196번길 35","호매실 더리브 스타일"],
}

# These commercial units share a road address with their apartment towers.
# They sit in a retaining wall. The register includes a basement here,
# so the number of tiers visible from the lower pavement is an estimate.
ARCADES={
    1207668834: ("서수원로577번길 305","모아미래도 2단지 서쪽 상가",1,5.14),
    1207668835: ("서수원로577번길 305","모아미래도 2단지 동쪽 상가",2,8.87),
    1207668836: ("서수원로577번길 341","모아미래도 1단지 동쪽 상가",1,5.32),
    1207668837: ("서수원로577번길 341","모아미래도 1단지 서쪽 상가",1,5.15),
}

# Named residential groups. Blank unit numbers still share the complex name.
HOUSING={
    "금곡 LG빌리지 4단지": ["금곡로73번길 71",{468214209:"410",468214210:"408",1207668811:"407",1207668812:"404",1207668813:"402",1207668814:"405",1207668815:"403",1207668816:"401",1207668817:"406",1207668818:"409",1207668819:"411"}],
    "금곡 LG빌리지 2단지": ["금곡로 45",{468264620:"206",468264621:"207",468264622:"208",468264623:"202",468264624:"204",468264625:"210",468264626:"212",468264627:"209",468264628:"205",468264629:"203",468264630:"201",468264631:"211",468264632:"213"}],
    "호매실 GS아파트": ["",{468272091:"113",468272092:"116",468272093:"111",468272094:"110",770566507:"114",770566508:"115",770566509:"112",770566510:"108",770566511:"109",770566512:"106",770566513:"105",770566514:"102",770566515:"101",770566516:"104",770566517:"107",770566518:"103"}],
    "강남아파트": ["서수원로 607",{468278928:"107",468278929:"103",468278930:"108",468278931:"105",468278932:"109",468278933:"106",468278934:"102",1560599206:"101"}],
    "칠보마을 8단지": ["금곡로140번길 29",{470453956:"808",470453957:"807",470453958:"809",470453959:"810",470453962:"811",471425155:"801",471425157:"802",471425158:"803",471425163:"806",471425164:"805",471425166:"804"}],
    "가온마을 4단지": ["금곡로 137",{471425172:"409",471425173:"408",471425174:"407",471425176:"401",471425177:"402",471425179:"403",471425180:"404",471425182:"405",471425183:"406"}],
    "호매실역 서희스타힐스": ["금곡로 46",{472274044:"518",472274045:"519",472274046:"520",472274047:"521",472274048:"522",472274049:"523",472274050:"516",472274051:"517",472274052:"524",472274053:"525",472274054:"501",472274055:"503",472274056:"502",472274057:"504",472274058:"505",472274059:"515",472274060:"512",472274061:"511",472274062:"506",472274063:"514",472274064:"513",472274065:"510",472274066:"507",472274067:"509",472274068:"508"}],
    "칠보마을 7단지": ["",{472274071:"708",472274073:"707",472274074:"706",472274079:"705",472274080:"704",472274082:"703",472274083:"702",472274084:"701",472274086:"710",472274088:"709"}],
    "칠보마을 6단지 Y CITY": ["금곡로 20",{473050041:"607",473050042:"608",473050044:"603",473050053:"604",473050054:"605",473050055:"606",510891717:"609",510891782:"610",510891783:"601",510891784:"602"}],
    "금곡 LG빌리지 1단지": ["금곡로31번길 7",{473054488:"105",473054489:"104",473054490:"103",473054491:"102",473054492:"101"}],
    "극동 스타클래스": ["",{744220219:"908",770566470:"909",770566471:"904",770566472:"903",770566473:"902",770566474:"905",770566475:"906",770566476:"907",770566477:"910",770566478:"911",770566479:"912",770566480:"901"}],
    "호반베르디움 더센트럴": ["매곡로 43",{744220220:"205",744500908:"204",744500909:"203",744500910:"206",744500911:"207",770566454:"202",770566455:"201",770566456:"208",770566457:"209",770566460:"210",770566461:"212",770566468:"211",770566469:"213"}],
    "삼익 3차": ["서수원로 589",{770566445:"301",770566446:"302",770566447:"303",770566448:"306",770566449:"307",770566450:"305",770566453:"304"}],
    "거산아파트": ["서수원로591번길 43",{770566451:"102",770566452:"101"}],
    "호반써밋 수원": ["매곡로 67",{770566458:"103",770566459:"102",770566462:"101",770566463:"108",770566464:"107",770566465:"104",770566466:"105",770566467:"106"}],
    "금곡 신미주 1차": ["금호로15번길 15",{770566481:"104",770566482:"103",770566483:"102",770566484:"101"}],
    "일신건영": ["매곡로 68",{770566486:"102",770566487:"101"}],
    "쌍용아파트": ["",{770566489:"",770566490:"",770566491:"",770566492:"",770566493:""}],
    "삼익 1차": ["금호로 45",{770566501:"",770566502:"",770566503:"",770566504:""}],
    "삼익 2차": ["",{770566505:"",770566506:""}],
    "금곡 LG빌리지 3단지": ["금곡로73번길 33",{1207668802:"301",1207668803:"308",1207668804:"306",1207668805:"309",1207668806:"303",1207668807:"305",1207668808:"304",1207668809:"302",1207668810:"307"}],
    "모아미래도 센트럴타운 1단지": ["서수원로577번길 341",{1207668820:"101",1207668821:"102",1207668822:"107",1207668823:"106",1207668828:"104",1207668829:"103",1207668830:"105"}],
    "모아미래도 센트럴타운 2단지": ["서수원로577번길 305",{1207668824:"205",1207668825:"204",1207668826:"203",1207668827:"202",1207668831:"206",1207668832:"207",1207668833:"201"}],
    "호매실 더 센트라고": ["서수원로577번길 263",{1207668838:"305",1207668839:"306",1207668840:"307",1207668841:"308",1207668842:"301",1207668843:"302",1207668844:"303",1207668845:"304"}],
    "LH 수원당수 2단지": ["당수1로 15",{1560598947:"",1560598948:"",1560598949:"",1560598950:"",1560598951:"",1560598952:""}],
    "동성아파트": ["매곡로 100",{1560603623:"",1560603624:"",1560603625:""}],
}
APARTMENTS={i:(address,name,n) for name,(address,units) in HOUSING.items() for i,n in units.items()}
# Grouped buildings around Geumgok-ro. Orientation and offsets measured
# from the OSM centreline, footprints constrained by registered site areas.
# Each row gives address, east along boulevard, south, width, depth,
# optional name, use and corner bevel. The footprint is an approximation.
INFILL=[
    ('금곡로 193',125.8,69.4,39,28.25,'아리테호텔타워','shop',4.2),
    ('금곡로 194',126.8,139.3,32.0,19.0,'호매실119안전센터','public'),
    ('금곡로 225',439,53.3,44.5,63.2,'딜라이트타워 2차','shop',3.4),
    ('금곡로197번길 13',123.2,35.7,36.2,33.7),
    ('금곡로197번길 18-23',268.3,-11.6,42.6,26.1),
    ('금곡로197번길 18-24',275.5,34.8,32.6,28.1),
    ('금곡로197번길 18-39',361,-12.5,22.8,28.4),
    ('금곡로197번길 78',430.4,-13.0,25.9,29.25),
    ('금곡로212번길 13',334.8,179.4,23,22.2),
    ('금곡로196번길 67',388.9,179.4,22.1,22.2),
    ('금곡로212번길 25',328.3,237,24.2,35.1),
    ('금곡로196번길 62',355.4,236.9,25.1,36.5),
    ('금곡로196번길 68',383.9,237.2,27.5,34.1),
    ('금곡로196번길 76',429.7,236.7,28.9,37.3),
    ('금곡로196번길 92',459.15,246.4,28.3,42.4,'로얄팰리스 테라스 4차','shop',2.7),
    ('금곡로196번길 98',486.1,276.5,23.7,40.2,'LH청년나래가','apt'),
    ('금곡로196번길 102',511.5,302.4,24.5,38.4,'세종 헤르메스','shop'),
]
# Lines of attached, four-storey buildings in the residential alley.
for number,u,v in [('53-8',317,-91),('59-5',316,-77),('59-6',343,-75),
                   ('59-8',344,-91),('59-12',344,-106),('59-13',315,-131.1),
                   ('59-14',343,-121.8),('59-26',355,-123),('59-30',360,-108),
                   ('59-31',389,-97),('59-33',391,-84),('59-36',363,-70),
                   ('59-37',391,-70),('61',344,-57),('65',359,-55),('73-3',390,-56)]:
    INFILL.append(('금곡로197번길 '+number,u,v,11.45,10 if number=='59-14' else 12.25,'','house'))
# Outlines measured on the map and the aerial photograph of January 2027,
# in the same axes, where a rectangle is too far from the building.
# 세인트폴프라자 is 25.9 m by 29.25 m and both its west corners are cut off;
# the six walls are numbered from the south one in frontages.js.
OUTLINES={
    '금곡로197번길 78':[(421.5,1.625),(443.35,1.625),(443.35,-27.625),(421.25,-27.625),(417.45,-23.825),(417.45,-2.425)],
}
def grid(u,v):
    a=math.radians(-23)
    return (u*math.cos(a)-v*math.sin(a),v*math.cos(a)+u*math.sin(a))

def block(u,v,w,d,chamfer=0):
    a,b=w/2,d/2
    outline=[(-a,b),(a,b),(a,-b),(-a,-b)]
    if chamfer:
        c=chamfer
        outline=[(-a+c,b),(a-c,b),(a,b-c),(a,-b),(-a,-b),(-a,b-c)]
    return Polygon([grid(u+x,v+y) for x,y in outline])

def address(s):return s.removeprefix('경기도 수원시 권선구 ').split(' (')[0].strip()

def read_register(file):
    rows=defaultdict(list)
    with Path(file).open(encoding='utf-8-sig') as source:
        for line in source:
            r=line.rstrip('\r\n').split('|')
            if len(r)<45 or r[8:10]!=['41113','13400']:continue
            k=address(r[6])
            if not k and '세인트마리' in r[7]:k='금곡로197번길 70'
            if not k or int(r[43] or 0)<1:continue
            rows[k].append((r[7],r[22],r[35],float(r[26] or 0),float(r[42] or 0),int(r[43])))
    for v in rows.values():v.sort(key=lambda r:-r[3])
    if len(rows)<250:raise ValueError('Expected the November 2026 Geumgok-dong building register')
    return rows

def read_points(file):
    points={}
    with Path(file).open(encoding='utf-8-sig',newline='') as source:
        for r in csv.DictReader(source):
            if r['법정동코드']!='4111313400':continue
            k=address(r['도로명주소'])
            if k:points[k]=Point((float(r['경도'])-126.95)*88600,(37.274-float(r['위도']))*111000)
    return points

def usable(g,hard,tree,polys,clear=.3):
    return g.area>28 and g.is_valid and not g.intersects(hard) and all(
        g.distance(polys[i])>clear for i in tree.query(g.buffer(clear+.1,quad_segs=2)))

def projected(source):
    import json
    for r in json.loads(Path(source).read_text(encoding="utf8"))['features']:
        src=r['properties']['sources'][0]
        if src['dataset']!='doi:10.5281/zenodo.8174931':continue
        t=affine_transform(shape(r['geometry']),[88600,0,0,-111000,-126.95*88600,37.274*111000])
        for g in get_parts(make_valid(t)):
            if g.geom_type=='Polygon':yield g

def combine(items,keys,titles,register,shop_file,over_file,asphalt,zone,water,pitches,green):
    rows=read_register(register)
    coords=read_points(shop_file)
    pts=list(coords.values())
    addresses=list(coords)
    addr_tree=STRtree(pts)
    def location(g,radius=3.5):
        candidates=[(g.centroid.distance(pts[i]),addresses[i]) for i in addr_tree.query(g.buffer(radius)) if g.distance(pts[i])<=radius]
        return min(candidates)[1] if candidates else ''
    forbidden=unary_union([asphalt.buffer(.78,quad_segs=2),*water,*pitches])
    result=[];details=[];taken=set();nreg=0
    def put(g,t,levels,name,addr='',group='',source='',row=0,osmHeight=0):
        nonlocal nreg
        if not g.is_valid or g.is_empty or g.area<5:return
        entries=rows.get(addr,[]) if row is not None else []
        height=osmHeight
        matched=False
        if group and t=='apt':
            candidates=[v for v in entries if v[2]=='공동주택' and v[5]>=5]
            exact=next((v for v in candidates if name and v[1]==name+'동'),None)
            if exact:entries=[exact]
            elif candidates:
                # An unnamed slab gets the typical roof line of its own estate.
                # Do not assign a unit number on the basis of area alone.
                if not height or levels<6:
                    levels=int(statistics.median(v[5] for v in candidates))
                    height=round(statistics.median(v[4] for v in candidates),2)
                entries=[]
            else:entries=[]
        if entries:
            nm,unit,use,area,h,l=entries[min(len(entries)-1,row)]
            if h>2.7 and h<200:height=h
            levels=l;matched=True;nreg+=1
            if t=='shop' and not name:name=nm or addr
            if t=='house' and use in ('제1종근린생활시설','제2종근린생활시설') and area>180 and addr:
                t='shop';name=addr
        # Private residences are always anonymous.
        if t=='house':name='';addr=''
        if addr:taken.add(addr)
        result.append((g,t,levels,name))
        details.append([round(height,3),addr,group,source+('R' if matched else '')])
    for (g,t,l,n),wid in zip(items,keys):
        org=titles.get(wid,{})
        h=org.get('height','').split(' ')[0]
        height=float(h) if re.fullmatch(r'[\d]+(?:\.\d+)?',h) else 0
        group='';addr='';r=0
        if wid in APARTMENTS:
            addr,group,n=APARTMENTS[wid];t='apt'
            if wid==468278934:
                # The east return of Gangnam 102 is missing from the OSM
                # outline. Calibrate the L to its 656.739 m² register area.
                g=Polygon([(359.8,-509.4),(372.7,-509.7),(372.1,-538.9),
                           (393.14,-539.39),(392.84,-552.4),(358.81,-551.6)])
        elif wid in (470453964,478232289,470453963,470453965):
            addr='금곡로140번길 29'
            unit,n,t={
                470453964:('상가동','칠보마을 8단지 상가','shop'),
                478232289:('보육시설','시립칠보어린이집','public'),
                470453963:('주민복지관2','칠보마을 8단지 주민복지관','public'),
                470453965:('주민복지관1','칠보마을 8단지 주민복지관','public')
            }[wid]
            r=next((i for i,v in enumerate(rows.get(addr,[])) if v[1]==unit),None)
        elif wid==1305024207:
            # OSM traces a continuous podium. The low shop wing at the
            # south end occupies about a third of it (219.3 square metres).
            addr='금곡로 137';n='가온마을 4단지 상가';t='shop'
            g=Polygon([(-365.53,-59.35),(-368.1,-38),(-357.9,-37),(-355.26,-58.24)])
            r=next((i for i,v in enumerate(rows.get(addr,[])) if v[1]=='상가동'),None)
        elif wid in ARCADES:
            addr,n,l,height=ARCADES[wid]
            r=None;t='shop'
        elif wid in FRONTAGES:
            data=FRONTAGES[wid];addr=data[0]
            n=data[1] if len(data)>1 else ''
            t=data[2] if len(data)>2 else 'shop'
            r=data[3] if len(data)>3 else 0
            if wid==297881216:
                r=next((i for i,v in enumerate(rows.get(addr,[])) if v[1]=='주상가동'),None)
            if wid==660854339:g=block(361.2,179.4,26.6,22.2)
            if wid==471425154:t='arena'
            if wid==471425142:t='shop'
        elif t in ('shop','house','mart','public'):
            key=location(g,1.15)
            if key in rows and len(rows[key])==1 and key not in taken:
                v=rows[key][0]
                if .46*g.area<v[3]<1.85*g.area and v[2] not in ('공동주택','교육연구시설'):
                    addr=key
        if not addr and t=='school' and not n and g.area<2150:t='public'
        if wid==471425134:n='호매실지구대'
        put(g,t,l,n,addr,group,'M',r,height)
    osm=len(result)
    for key,u,v,w,d,*data in INFILL:
        label=data[0] if data else ''
        kind=data[1] if len(data)>1 else 'shop'
        chamfer=data[2] if len(data)>2 else 0
        g=Polygon([grid(*p) for p in OUTLINES[key]]) if key in OUTLINES else block(u,v,w,d,chamfer)
        if key not in rows:raise ValueError(key)
        if g.intersects(forbidden) or any(g.distance(q)<.44 for q,*_ in result):
            print('Check footprint',key, 'road',round(g.distance(asphalt),1),'neighbors',
                  [details[i][1] for i,(q,*_) in enumerate(result) if g.distance(q)<.44])
            continue
        put(g,kind,4,label,key,'','P')
    handmade=len(result)-osm
    polys=[r[0] for r in result]
    tree=STRtree(polys)
    new=[]
    park=unary_union(green)
    for g in projected(over_file):
        if not zone.buffer(32).contains(g) or not 48<g.area<3200:continue
        g=g.simplify(.64)
        if not usable(g,forbidden,tree,polys,1.35):continue
        rect=g.minimum_rotated_rectangle
        if g.area<rect.area*.6 or 2*rect.area/rect.length<3.3:continue
        key=location(g,4)
        if key in taken or key not in rows or len(rows.get(key,()))!=1:key=''
        if key:
            v=rows[key][0]
            if not .43*g.area<v[3]<1.87*g.area:key=''
        if not key:
            if park.intersection(g).area>g.area*.45 or g.area>935:continue
            if g.distance(asphalt)>51 or g.area<65:continue
        if g.area>.86*rect.area and usable(rect,forbidden,tree,polys,.96):g=rect
        if any(g.distance(q)<.82 for q in new):continue
        new.append(g)
        if g.centroid.distance(Point(347.1,-616.7))<1.3:
            # The 7-storey arts centre north of the apartment playground
            # is offset from the registered business point on the same lot.
            key='서수원로617번길 9'
            put(g,'public',7,'아트센터 아름다운등불',key,'','E')
            continue
        kind='house'
        if key and rows[key][0][2] in ('판매시설','제1종근린생활시설','제2종근린생활시설','업무시설'):kind='shop'
        put(g,kind,1 if g.area<96 else 2 if g.area<228 else 3,'',key,'','E')
    print('OSM, site estimates, additional footprints, register:',osm,handmade,len(new),nreg)
    return result,details

