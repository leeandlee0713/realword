"""Measured layouts supplement untagged park paths, seats and street trees.
Coordinates are metres from (126.95 E, 37.274 N), +z south.
"""
from math import hypot,cos,sin,pi
from random import Random
from shapely import LineString,Point,Polygon
from shapely.ops import substring

def widen(roads):
    # Three lanes over the short frontage along the south of Ujuseon park.
    # Split at the bend, leaving the two narrower neighbourhood streets intact.
    for i,(g,name,w,s) in enumerate(roads):
        if name!="금곡로197번길" or g.distance(Point(413,-217))>1.8:continue
        d=g.project(Point(261.8,-151.7))
        if min(d,g.length-d)<1:continue
        a,b=substring(g,0,d),substring(g,d,g.length)
        if b.centroid.x<a.centroid.x:a,b=b,a
        roads[i:i+1]=[(a,name,w,s),(b,name,9.52,3.76)]
        return
    raise ValueError("Ujuseon frontage not found")

def near_park(data):
    forest=data['forest']
    def path(p):
        data['paths'].append(p)
        data['walks'].append(p)
    def orient(x,z):
        return [round(379+cos(pi/8)*x+sin(pi/8)*z,3),round(-238-sin(pi/8)*x+cos(pi/8)*z,3)]
    def lane(*p):
        path([orient(*q) for q in p])
    def bench(x,z,a):
        data['objects'].append([3,*orient(x,z),round(cos(a-pi/8),5),round(sin(a-pi/8),5)])
    # Two sand circles with a pinched middle, a north gate and a loop
    # curling around the oval planting bed by the eastern entrance.
    lane((-28.9,23.8),(-23.4,18.9),(-14.3,11.9),(-8,6),(-6,4.9),(-1,6.1),(7,4.9),(14,4.55),(21,4.9),(29,3.4),(36,3.5))
    lane((15.67,-36.7),(15.2,-29.4),(11.4,-21.7),(5.65,-15.7),(1,-11.3),(-3,-7.7),(-6.9,-5.2),(-8.2,0),(-6,4.9))
    lane((1,-11.3),(5.4,-10.5),(12.1,-9.6),(23.8,-9.4),(29.1,-7.8),(34.3,-3.1),(36,3.5))
    lane((36,3.5),(42.1,-.7),(50.8,-3.7),(61,-1.93),(71.8,1.3),(78,2.45),(84.2,4.4),(92.4,3.87))
    lane((36,3.5),(42,6),(56,9.1),(67.7,11.22),(73.5,10.3),(78.5,7.3),(84.2,4.4))
    for a,b,d in [(6,-12.94,pi),(9.4,-12.68,pi),(12.8,-12.3,pi),(34.21,7.97,.19),(38.4,8.61,.19),(57.97,13.63,.184),(70.8,-3.13,pi+.21)]:
        bench(a,b,d)
    for q in [(-16.9,9.2),(-8.61,-9.2),(16.2,-12.07),(29,8.56),(42,-6.1),(62,14.38),(81.2,9.44)]:
        data['objects'].append([1,*orient(*q),.92388,-.38268])
    # Borders from the map, with natural variation in planting density.
    beds=[
        [(-22,-35),(-1,-33),(12.4,-30),(8,-22),(-4,-12),(-12,-5),(-13,4),(-22,12)],
        [(-15,17),(-6,10),(1,12),(22,9),(27,13),(40,14),(56,18),(62,21),(-17,19)],
        [(18,-27),(35,-25),(63,-9),(64,-7),(50,-8),(38,-5),(28,-12),(14,-16)],
        [(45,2.53),(51,.32),(65,2.69),(72,5),(72,7.4),(62,7.24),(52,5.28)],
        [(55,18),(74,14.16),(86,8),(86,20),(62,20)]]
    r=Random(38412)
    for i,b in enumerate(beds):
        shape=Polygon(b);placed=[]
        x,z,a,c=shape.bounds
        for _ in range(800):
            u,v=r.uniform(x,a),r.uniform(z,c)
            if not shape.contains(Point(u,v)):continue
            px,pz=orient(u,v)
            if any(hypot(px-h,pz-k)<(4.63 if i==3 else 5.32) for h,k in placed):continue
            if any(hypot(px-h,pz-k)<3.42 for t,h,k,*_ in data['objects']):continue
            placed.append((px,pz))
            forest.append([px,pz])
    for x,z,u,v in [(378.94,-279.48,.9958,-.0914),(464.38,-276.03,.99656,.0828),
                    (333.7,-275.32,.9958,-.0914),(319.4,-277.22,-.945,-.327),
                    (329.91,-267.16,.3912,.9203)]:
        if all(hypot(x-a,z-b)>5 for a,b,*_ in data['cross']):
            data['cross'].append([x,z,u,v,6.8])
    gates=[(379.42,-274.84),(465.48,-270.2),(362.24,-201.6)]
    data['objects']=[row for row in data['objects'] if not any(hypot(row[1]-x,row[2]-z)<3.32 for x,z in gates)]

