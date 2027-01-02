import {bulbColour} from './signals.js'
// All scene colours are authored in display space. Light ramps are artistic, in sRGB.
export const vertex=`
attribute vec4 tint;
attribute vec4 txRect;
attribute float datum;
varying float vHeight;
varying vec4 vCol;
varying vec2 vUV;
varying vec4 vRect;
varying vec3 vWorld;
varying vec3 vNorm;
uniform float clockTime;
#ifdef DRIVE
  attribute float part;
  attribute vec4 gait;
#endif
#ifdef WALK
  attribute float part;
  attribute vec4 gait;
  vec2 turn(vec2 p, float a){float c=cos(a),s=sin(a);return vec2(p.x*c+p.y*s,p.y*c-p.x*s);}
  void rotateLimb(inout vec3 p, inout vec3 n, vec2 pivot,float ang){
    p.yz=turn(p.yz-pivot,ang)+pivot;
    n.yz=turn(n.yz,ang);
  }
#endif
void main(){
  vec3 p=position, n=normal;
  vCol=tint;
  vRect=txRect;
  vUV=uv;
  float fx=floor(tint.w*255.+.5);
  #ifdef DRIVE
    if(part>.5){
      vec2 center=vec2(gait.w,part<1.5?gait.z:-gait.z);
      float c=cos(gait.x),s=sin(gait.x);
      mat2 spin=mat2(c,s,-s,c);
      p.yz=center+spin*(p.yz-center);n.yz=spin*n.yz;
    }
    if(fx==8.)vCol.rgb*=.589+.709*gait.y;
  #endif
  #ifdef WALK
    float pose=floor(gait.w+.001), amount=1.-smoothstep(0.,.5,gait.w-pose);
    float joint=part;
    if(part==11.){
      if(pose!=3.||amount<.055){gl_Position=vec4(2.,2.,2.,1.);return;}
      joint=8.;
    }
    float phase=gait.x, stride=gait.y, run=gait.z;
    float wave=sin(phase)*stride;
    float side=mod(joint,2.)<.5?-1.:1.;
    float angle=wave*side;
    float swing=.5+.25*run; // gait.js paces the walk cycle from these two numbers
    float bob=(.016*cos(phase*2.)-.018)*stride+.019*run;
    if(joint>0.5 && joint<4.5){
      float knee=stride*(.10+(.49+.7*run)*pow(max(0.,cos(phase)*side),2.));
      float leg=angle*swing+knee*.37;
      // Analytic ankle height for a planted sole. During swing release
      // the heel first and bend the knee before advancing the toe.
      float swingT=pow(max(0.,cos(phase)*side),1.35)*stride;
      if(joint>2.5){
        float tilt=swingT*.18-.33*run*swingT;
        if(p.y<.16)rotateLimb(p,n,vec2(.097,0.),(knee-leg+tilt)*(1.-smoothstep(.118,.16,p.y)));
        rotateLimb(p,n,vec2(.485,.015),-knee);
      }
      rotateLimb(p,n,vec2(.89,0.),leg);
      vec2 ankle=turn(vec2(.097,0.)-vec2(.485,.015),-knee)+vec2(.485,.015);
      ankle=turn(ankle-vec2(.89,0.),leg)+vec2(.89,0.);
      float offset=.097-ankle.x-bob+swingT*(.127+.185*run);
      p.y+=offset*(1.-smoothstep(.154,.838,position.y));
    }else{
      if(joint>4.5 && joint<8.5){
        if(joint>6.5)rotateLimb(p,n,vec2(1.065,-.008),.22+run*.83+.15*stride-.17*angle);
        rotateLimb(p,n,vec2(1.395,0.),-angle*(.47+run*.28)-.08-.3*run);
      }
      if(joint>8.5) p.y+=sin(phase*2.-.8)*.011*stride;
      float twist=wave*.115;
      p.xz=turn(p.xz,twist);
      n.xz=turn(n.xz,twist);
      rotateLimb(p,n,vec2(.9,0.),.028+.14*run+.012*sin(phase*2.)*stride);
    }
    if(pose==1. && (joint==6.||joint==8.)){
      if(joint==8.)rotateLimb(p,n,vec2(1.065,-.008),1.78*amount);
      rotateLimb(p,n,vec2(1.395,0.),amount*(1.06+sin(clockTime*7.)*.21));
    }
    if(pose==2.||pose==7.){
      if(joint>.5 && joint<4.5){
        if(joint>2.5)rotateLimb(p,n,vec2(.485,.015),-1.55+(pose==7.?.28+.34*phase:0.));
        rotateLimb(p,n,vec2(.89,0.),1.55);
      }
      if(pose==7.){
        if(joint>4.5&&joint<8.5){
          // Solve shoulder and elbow against a fixed spot on the moving
          // chain. A small wrist-to-chain gap keeps the knuckles outside.
          p=position;n=normal;
          vec2 grip=turn(turn(vec2(.849,.0),phase)-vec2(.117,0.),-.54*phase)-vec2(.505,0.);
          float elbow=acos(clamp((dot(grip,grip)-.33*.33-.352*.352)/(.66*.352),-.99,.99));
          float upper=atan(grip.y,-grip.x)-atan(.352*sin(elbow),.33+.352*cos(elbow));
          if(joint>6.5)rotateLimb(p,n,vec2(1.065,0.),elbow-.014);
          rotateLimb(p,n,vec2(1.395,0.),upper);
          p.x-=side*.019;
        }
        rotateLimb(p,n,vec2(.89,0.),phase*.54);
      }else if(joint>6.5&&joint<8.5)rotateLimb(p,n,vec2(1.065,-.008),1.19+.046*sin(clockTime*2.1+phase));
      p.y-=.35;
    }
    if(pose==8.){
      float strike=sin(phase*3.14159265);
      if(joint==1.||joint==3.){
        if(joint==3.)rotateLimb(p,n,vec2(.485,.015),-.427*strike);
        rotateLimb(p,n,vec2(.89,0.),1.409*strike-.377*sin(phase*6.2831853));
      }
      if(joint>4.5&&joint<8.5)rotateLimb(p,n,vec2(1.395,0.),-side*strike*.734);
    }
    if(pose==3.){
      if(joint==6.||joint==8.){
        if(joint==8.){
          rotateLimb(p,n,vec2(1.065,-.008),(1.81+.041*sin(clockTime*2.1+phase))*amount);
          p.xz=turn(p.xz-vec2(-.226,0.),.34*amount)+vec2(-.226,0.);
          n.xz=turn(n.xz,.34*amount);
        }
        rotateLimb(p,n,vec2(1.395,0.),.432*amount);
      }
      if(joint==9.)rotateLimb(p,n,vec2(1.505,.013),-.452*amount);
    }
    if(pose==4. && joint>4.5 && joint<8.5)rotateLimb(p,n,vec2(1.395,0.),.96);
    if(pose==5. && joint>4.5 && joint<8.5){
      float work=sin(clockTime*3.37+phase+side*1.9);
      if(joint>6.5)rotateLimb(p,n,vec2(1.065,-.008),(1.036+.18*work)*amount);
      rotateLimb(p,n,vec2(1.395,0.),(.709-.149*work)*amount);
    }
    if(pose==5. && joint==9.)rotateLimb(p,n,vec2(1.472,.024),-.17*amount);
    if(pose==6.){
      float choose=.5+.5*sin(clockTime*1.27+phase);
      float reach=amount*smoothstep(.42,1.,choose);
      if(joint==8.)rotateLimb(p,n,vec2(1.065,-.008),.38*reach);
      if(joint==6.||joint==8.)rotateLimb(p,n,vec2(1.395,0.),.85*reach);
      if(joint==9.)rotateLimb(p,n,vec2(1.505,.013),-(.13+.211*choose)*amount);
      if(joint<.5||joint>4.5)rotateLimb(p,n,vec2(.91,0.),-.086*reach);
    }
    if(joint==9.){
      float idle=clockTime*.89+phase*.036;
      float glance=(.103*sin(idle)+.062*cos(idle*1.754))*(1.-.64*stride);
      if(pose==1.)glance*=.32;
      if(pose==3.)glance=mix(glance,-.274+.024*sin(idle*1.5),amount);
      p.xz=turn(p.xz,glance);
      n.xz=turn(n.xz,glance);
      rotateLimb(p,n,vec2(1.505,.013),.028*sin(idle*2.231)+.034+(pose==1.?.058*sin(5.7*idle):0.));
    }
    p.y+=bob+.003*sin(clockTime*2.);
    p.x+=.023*cos(phase)*stride;
  #endif
  vHeight=p.y-datum*.01;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;
    n=mat3(instanceMatrix)*n;
    #ifdef USE_INSTANCING_COLOR
      vCol.rgb*=instanceColor;
    #endif
  #endif
  vWorld=(modelMatrix*vec4(p,1.)).xyz;
  vNorm=normalize(mat3(modelMatrix)*n);
  if(fx==3.||fx==61.)vWorld.xz+=vec2(.042,.024)*sin(clockTime*1.33+vWorld.x+vWorld.z*1.6+vHeight*.32);
  if(fx==38.){
    float wind=sin(vWorld.x*.48+vWorld.z*.91+clockTime*1.78);
    vWorld.xz+=vec2(.063,.027)*wind*max(0.,vHeight-.109)*vHeight;
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`
const sample=`
#if !defined(WALK) && !defined(DRIVE) && !defined(OVERLAY) && !defined(PROP)
#define WORLD
#endif
varying vec4 vCol;
varying vec4 vRect;
varying vec2 vUV;
varying vec3 vWorld;
varying vec3 vNorm;
varying float vHeight;
uniform sampler2D atlas,boughs,retail,localSigns,surveyBoards;
vec4 getTex(){
  vec4 result=vec4(1.);
  vec2 dx=dFdx(vUV),dy=dFdy(vUV);
  float fx=floor(vCol.w*255.+.5);
#if defined(PROP) || defined(ZONLY)
  if(fx==61.){
    vec4 branch=textureGrad(boughs,vUV,dx,dy);
    // Remove the studio matte before lighting the edge texels.
    float coverage=smoothstep(.283,.79,branch.a)*smoothstep(.231,.57,1.-branch.b);
    branch.rgb=max(vec3(.031,.062,.016),(branch.rgb-vec3(.724,.732,.712)*(1.-branch.a))/max(branch.a,.53));
    branch.rgb*=.67+.33*smoothstep(.31,.88,coverage);
    result=vec4(branch.rgb,coverage);
  }else
#endif
#if defined(WORLD)
  if(fx==60.){
    vec2 uv=vUV.y==0.?vec2(vUV.x,.5):vec2(vUV.x+vUV.y,vUV.x-vUV.y);
    vec2 d=abs(fract(uv)-.5),aa=clamp(fwidth(uv)*.46,.006,.191);
    vec2 wire=smoothstep(vec2(.458)-aa,vec2(.458)+aa,d);
    float m=max(wire.x,wire.y)*(1.-smoothstep(.371,1.032,fwidth(uv.x)));
    result.a=m;
  }else if(fx==62.){
    vec2 p=vWorld.xz*.198;
    result=textureGrad(atlas,vRect.xy+fract(p)*vRect.zw,dFdx(p)*vRect.zw,dFdy(p)*vRect.zw);
  }else
  if(fx==57.){
    vec2 uv=vRect.xy+clamp(vUV,.001,.999)*vRect.zw;
    float mask=textureGrad(localSigns,uv,dx*vRect.zw,dy*vRect.zw).r;
    result.a=mask;
  }else
#endif
  if(vRect.z!=0.&&(fx<41.||fx>57.)&&fx!=34.&&fx!=35.){
    vec2 coord=vRect.xy+fract(vUV)*vRect.zw;
    if(fx==40.||fx==63.)result=textureGrad(localSigns,coord,dx*vRect.zw,dy*vRect.zw);
    else if(fx>63.&&fx<67.){
      result=textureGrad(surveyBoards,coord,dx*vRect.zw,dy*vRect.zw);
      // Letters drawn bright on black keep only themselves: what is black
      // on the page is cut away, and the wall behind shows between them.
      if(fx==66.){
        float cut=max(result.r,max(result.g,result.b));
        result=vec4(result.rgb/max(cut,.004),cut);
      }
    }
    else if(fx>15.&&fx<28.)result=textureGrad(retail,coord,dx*vRect.zw,dy*vRect.zw);
    else result=textureGrad(atlas,coord,dx*vRect.zw,dy*vRect.zw);
  }
  return result;
}
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise2(vec2 p){
  vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),f.x),f.y);
}
`
export const depth=sample+`
void main(){
  if(getTex().a<.38 || vCol.w*255.>13.9 && vCol.w*255.<14.1)discard;
  gl_FragColor=vec4(1.);
}`
export const fragment=sample+`
precision highp sampler2DShadow;
uniform sampler2DShadow shadows,movingShadows;
uniform mat4 lightMatrix,movingMatrix;
uniform vec3 sunVector,ambient,direct,haze,zenith;
uniform float night,snow,clockTime,quality,indoors,dusk;
uniform vec2 clockHands;
uniform sampler2D pools;
uniform sampler2D faces,balconies,rearWindows;
uniform vec4 poolUV;
uniform sampler2D waterImage;
uniform mat4 waterMatrix;
uniform float waterAmount;
float shadowAt(vec3 p,vec3 n,float d){
  if(indoors>.5||quality<.5 || d>85. || night>.97)return 1.;
  vec3 s=(lightMatrix*vec4(p+n*.022,1.)).xyz*.5+.5;
  float margin=max(abs(s.x-.5),abs(s.y-.5));
  if(margin>.5||s.z<0.||s.z>1.)return 1.;
  s.z-=.00011+.00016*(1.-abs(dot(n,sunVector)));
  vec2 a=vec2(.00055,-.00055);
  float result=texture(shadows,s);
  if(quality>.85)result=.28*result+.18*(texture(shadows,vec3(s.xy+a,s.z))+texture(shadows,vec3(s.xy-a,s.z))
           +texture(shadows,vec3(s.xy+a.xx,s.z))+texture(shadows,vec3(s.xy-a.xx,s.z)));
  result=mix(result,1.,smoothstep(.4,.498,margin));
  if(quality>.85&&d<28.){
    vec3 k=(movingMatrix*vec4(p+n*.029,1.)).xyz*.5+.5;
    k.z-=.00019;
    float cut=smoothstep(.395,.495,max(abs(k.x-.5),abs(k.y-.5)));
    if(cut<1.)result=min(result,mix(texture(movingShadows,k),1.,cut));
  }
  return result;
}
void main(){
  float fx=floor(vCol.a*255.+.5);
  vec4 tx=getTex();
  vec3 view=cameraPosition-vWorld;
  float d=length(view);
  view/=max(.001,d);
#if defined(OVERLAY)
  if(fx==59.){
    float sh=pow(1.-abs(view.z),2.);
    gl_FragColor=vec4(.61,.772,.845,.254+sh*.523);
    return;
  }
  if(fx==37.){
    float z=1.-vUV.y;
    float beam=1.-smoothstep(.018+.09*z,.139+.362*z,abs(vUV.x-.5));
    float glow=smoothstep(.0,.28,z)*(1.-smoothstep(.28,1.,z));
    gl_FragColor=vec4(vCol.rgb,night*.196*beam*glow*(1.-smoothstep(36.,86.,d)));
    return;
  }
  if(fx==9.||fx==14.){
    gl_FragColor=vec4(fx==9.?tx.rgb:tx.rgb*vCol.rgb,tx.a*(fx==9.?.94:night)*(1.-smoothstep(55.,130.,d)));
    return;
  }
#endif
  if(tx.a<.35)discard;
  vec3 base=tx.rgb*vCol.rgb;
#if defined(WALK)
  if(fx==30.){
    vec2 uv=fract(vUV*4.);
    float ear=smoothstep(.299,.356,abs(uv.x-.5));
    float chin=smoothstep(.96,1.,uv.y);
    vec3 scan=texture2D(faces,vUV).rgb;
    float hairline=.82+.18*smoothstep(.022,.264,uv.y);
    scan*=hairline;
    base=mix(scan,vCol.rgb,max(ear,chin));
  }
#endif
  vec3 n=normalize(vNorm);
#if defined(OVERLAY) || defined(WORLD)
  if(fx==18.||fx==19.){
    // Street panorama as an angle-dependent reflection, with Schlick falloff.
    vec3 ref=reflect(-view,n);
    vec3 tangent=vec3(n.z,0.,-n.x);
    vec3 ray=fx==19.?-view:ref;
    float u=dot(ray,tangent);
    vec2 st=vec2(.5-.41*u+.03*sin(dot(vWorld,tangent)*.4),.602-.74*ray.y);
    if(fx==19.)st=vec2(.5+.41*u,.6-.65*ray.y);
    vec3 pano=texture2D(retail,vRect.xy+clamp(st,vec2(.004),vec2(.996))*vRect.zw).rgb;
    vec3 sky=mix(vec3(.59,.76,.91),haze,.57);
    pano=mix(pano,sky,smoothstep(.63,.93,ray.y));
    pano=mix(pano,vec3(.69,.69,.67),smoothstep(.39,.7,-ray.y));
    float lights=step(.78,pano.r)*smoothstep(.5,.66,st.y);
    pano*=mix(vec3(1.),vec3(.18,.26,.41),night);
    pano+=night*lights*vec3(.52,.31,.13);
    float rim=pow(1.-abs(dot(view,n)),3.);
    float glint=pow(max(0.,dot(sunVector,ref)),72.);
    if(fx==18.)gl_FragColor=vec4(pano*vec3(.84,.97,1.03)+.1*haze+direct*glint,.175+.37*rim+.1*glint);
    else gl_FragColor=vec4(pano*.93+.06,1.);
    return;
  }
#endif
#ifdef OVERLAY
  gl_FragColor=vec4(base,tx.a);
#else
  float up=clamp(n.y,0.,1.);
  float sun=max(0.,dot(sunVector,n));
  if(fx==3.||fx==61.)sun=sun*.5+.35;
  float shade=shadowAt(vWorld,n,d);
  float ao=mix(.637,1.,smoothstep(0.,2.38,vHeight));
  if(n.y>.65)ao=1.;
  float env=.82+.18*n.y+.045*n.x;
  vec4 field=indoors<.5?texture2D(pools,(vWorld.xz+poolUV.xy)*poolUV.zw):vec4(0.);
  float band=1.-smoothstep(1.21,7.36,vHeight);
  float cover=quality<.5?.831:smoothstep(32.,54.,d)*.899;
  shade=min(shade,1.-field.a*cover*band*(1.-smoothstep(.0,.29,night)));
  float lamp=field.r*night*band,display=field.g*night*band;
  vec3 spill=vec3(1.,.531,.236)*lamp+vec3(.398,.54,.66)*display;
  vec3 light=ambient*env*ao+direct*(sun*shade);
  light*=1.-.337*field.b*band*max(up,.237);
  light+=spill*(.624+.281*up+.096*n.x);
  #ifdef WALK
    light+=night*vec3(.394,.24,.137)*(.43+.45*max(0.,dot(n,vec3(-.6,.66,.46))))*(1.-smoothstep(4.,19.,d));
    light+=vec3(.053,.083,.105)*night*pow(1.-abs(dot(n,view)),3.);
  #endif
  float rim=pow(1.-abs(dot(n,view)),3.);
  vec3 lit=base*light;
#if defined(WORLD)
  if(fx>=50.&&fx<=54.){
    // Each 1/4 UV interval is a single bay and a single floor. Use the
    // same unit seed for the glass tint and its light after sunset.
    vec2 grid=vUV*4.;
    vec2 unit=floor(grid),f=fract(grid);
    vec3 across=vec3(n.z,0.,-n.x);
    float house=floor(dot(vWorld,n)*3.+.5);
    vec2 key=unit+vec2(house,20.);
    float id=hash(key);
    vec3 paint=vCol.rgb;
    if(fx>=52.){
      // Moa Miraedo. Irregular blocks on the aprons and the end walls
      // are approximately one or two window bays high.
      float blockTone=hash(floor((grid+vec2(.24,.13))*vec2(1.,.5))+vec2(house,.2));
      float chip=hash(unit+vec2(19.,1.));
      paint=mix(paint,vec3(.79,.8,.78),step(.72,blockTone));
      paint=mix(paint,vec3(.965,.94,.908),step(.859,blockTone));
      paint=mix(paint,vec3(.69,.713,.716),step(.897,chip));
      paint=mix(paint,vec3(.931,.718,.51),step(chip,.162));
    }
    if(fx==54.){
      float wx=dot(vWorld,across)*4.;
      float weather=.984+.028*hash(floor(vec2(wx,vWorld.y*4.)));
      lit=paint*light*weather*(.98+.02*smoothstep(.0,.06,f.y));
    }else{
      bool rear=fx==51.||fx==53.;
      vec2 gradU=dFdx(vUV),gradV=dFdy(vUV);
      vec2 uv=vUV+vec2(.25*floor(hash(vec2(house,unit.x))*4.),0.);
      vec3 color=rear?textureGrad(rearWindows,uv,gradU,gradV).rgb:textureGrad(balconies,uv,gradU,gradV).rgb;
      vec2 aa=clamp(fwidth(grid),vec2(.001),vec2(.33));
      vec2 edge=rear?vec2(.387,.279):fx==52.?vec2(.376,.313):vec2(.422,.389);
      vec2 midpoint=rear?vec2(.5,.513):vec2(.5,.55);
      vec2 pane=1.-smoothstep(edge-aa*.87,edge+aa*.87,abs(f-midpoint));
      float glazing=pane.x*pane.y;
      float frameAmount=smoothstep(.594,.83,color.r);
      float glass=glazing*(1.-frameAmount);
      vec3 concrete=color*paint*(rear?1.147:1.088);
      if(fx==52.||fx==53.){
        float ledge=1.-smoothstep(.027,.054+aa.y,abs(f.y-.916));
        concrete=mix(concrete,paint*(.902+.066*color.r-.119*ledge),.756);
      }
      vec3 shadow=mix(concrete,color,glazing);
      vec3 re=reflect(-view,n);
      float fresnel=.144+rim*.312+clamp(re.y*.1,-.031,.106);
      float gleam=pow(max(0.,dot(re,sunVector)),121.);
      vec3 reflected=mix(vec3(.36,.461,.508),mix(haze,zenith,.28),smoothstep(-.3,.44,re.y));
      lit=shadow*light*mix(1.,.77+id*.288,glass);
      lit+=glass*(1.-night)*(reflected*fresnel+.61*gleam*direct);
      float lamp=step(.561,hash(key+vec2(11.,5.)));
      vec3 interior=mix(vec3(.99,.711,.446),vec3(.7,.809,.829),step(.661,id));
      lit+=glass*lamp*interior*(.45+.411*color.g)*night*(1.-.56*dusk);
    }
  }
  if(fx==41.){
    // Curtain wall seen from the pavement. The opening changes with angle,
    // and blinds, mullions and the suspended ceiling sit at different depths.
    vec2 uv=fract(vUV);
    vec3 ray=reflect(-view,n);
    vec3 across=vec3(n.z,0.,-n.x);
    vec2 facing=vec2(dot(ray,across),-ray.y);
    vec2 room=floor(vUV)+floor(vec2(dot(vWorld,across)*.012,vWorld.y*.072));
    float id=hash(room);
    vec2 st=vec2(.5,.59)+vec2(.42,.67)*facing+vec2(.019*sin(id*4.),id*.015);
    vec3 street=texture2D(retail,vRect.xy+clamp(st,vec2(.008),vec2(.992))*vRect.zw).rgb;
    vec3 sky=mix(haze,zenith,smoothstep(.18,.84,ray.y));
    street=mix(street*(1.-.75*night),sky,smoothstep(.47,.88,ray.y));
    vec2 inner=uv+vec2(.37,.268)*facing/max(abs(dot(n,view)),.33);
    float edge=min(min(inner.x,1.-inner.x),min(inner.y,1.-inner.y));
    float inside=smoothstep(-.048,.16,edge);
    float open=step(.45,id);
    float lamp=step(.51,hash(room+vec2(26.,13.)));
    float blind=(1.-open)*step(inner.y,.31+id*1.38)*(.96+.04*sin(inner.y*176.));
    float strip=(1.-smoothstep(.012,.032,abs(inner.y-.112)))*smoothstep(.08,.18,min(inner.x,1.-inner.x));
    vec3 tungsten=mix(vec3(.98,.63,.31),vec3(.83,.90,.96),step(.42,id));
    vec3 depths=base*(.36+.22*id+.113*inside)*(.54+ambient*.73);
    depths+=base*.26*blind+(.076+.4*night)*lamp*tungsten*(.43+.42*inside+.23*blind);
    depths+=tungsten*strip*lamp*.66;
    float spec=pow(max(0.,dot(ray,sunVector)),84.);
    lit=depths+street*base*(.36+.52*rim)+(.095+.12*rim)*sky+direct*spec*.69;
    // Anti-aliased black aluminium glazing bars and transoms.
    vec2 aa=clamp(fwidth(vUV),vec2(.001),vec2(.25));
    vec2 pane=smoothstep(vec2(.017,.011)-aa,vec2(.027,.021)+aa,min(uv,1.-uv));
    float bar=(1.-smoothstep(.007,.011+aa.y,abs(uv.y-.748)))*.71;
    lit=mix(vec3(.067,.108,.129)*(.65+light*.54),lit,pane.x*pane.y*(1.-bar));
  }
  if(fx==43.){
    vec2 p=(vUV-.5)*vec2(2.,-2.);
    float r=length(p);
    if(r>1.)discard;
    float stepSize=clamp(fwidth(r),.001,.21);
    float a=atan(p.x,p.y);
    float rim1=1.-smoothstep(.873-stepSize,.873+stepSize,r);
    vec3 brass=vec3(.57,.471,.30)*(.67+light*.61)+vec3(.21*pow(max(.0,cos(2.*a-1.04)),4.));
    float tick=step(.642,r)*(1.-smoothstep(.07,.10+stepSize,abs(fract(a*1.90986+.5)-.5)));
    vec2 across=abs(p.x*cos(clockHands)-p.y*sin(clockHands));
    vec2 along=p.y*cos(clockHands)+p.x*sin(clockHands);
    vec2 hand=(1.-smoothstep(vec2(.056,.037),vec2(.056,.037)+stepSize,across))*step(vec2(-.109),along)*step(along,vec2(.487,.721));
    float marks=max(1.-smoothstep(.071,.071+stepSize,r),max(tick,max(hand.x,hand.y)));
    vec3 dial=mix(vec3(.88,.91,.875)*(.65+.19*light+.36*night),vec3(.078,.156,.159),marks);
    lit=mix(brass,dial,rim1);
  }
  if(fx==55.){
    // Running bond, with smooth mortar coverage at long distances.
    vec2 bricks=vUV;
    vec2 aa=clamp(fwidth(bricks)*.424,vec2(.001),vec2(.4));
    bricks.x+=.5*mod(floor(bricks.y),2.);
    vec2 uv=abs(fract(bricks)-.5);
    vec2 joints=smoothstep(vec2(.47,.438)-aa,vec2(.47,.438)+aa,uv);
    float fine=1.-smoothstep(.241,.396,aa.y);
    float variation=.846+.242*hash(floor(bricks));
    float mortar=mix(.103,max(joints.x,joints.y),fine);
    lit=mix(lit*variation,lit*.79+ambient*vec3(.235,.258,.241),mortar);
    lit*=.977+.041*hash(floor(vWorld.xz*179.)+floor(vWorld.y*317.));
  }
  if(fx==42.||fx==56.){
    // Dry-jointed aluminium and precast wall panels.
    vec2 sheet=vUV;
    if(fx==56.)sheet.x+=mod(floor(sheet.y),2.)*.5;
    vec2 uv=fract(sheet);
    vec2 aa=clamp(fwidth(vUV),vec2(.001),vec2(.22));
    vec2 groove=smoothstep(vec2(.004)-aa,vec2(.009)+aa,min(uv,1.-uv));
    float tone=hash(floor(sheet));
    float fade=1.-smoothstep(23.,123.,d);
    float noise=hash(floor(vWorld.xz*128.)+floor(vWorld.y*139.));
    lit*=.935+.065*tone+fade*(.039*noise-.27*(1.-groove.x*groove.y));
    lit+=haze*(.036+.06*rim);
    if(fx==56.){
      vec3 ray=reflect(-view,n);
      float sheen=pow(max(0.,dot(ray,sunVector)),16.);
      lit=mix(lit,base*ambient,.29)+(.11+.16*rim)*mix(haze,zenith,smoothstep(.0,.6,ray.y))+.22*sheen*direct;
    }
  }
#endif
#if defined(PROP)
  if(fx==61.){
    float backlight=pow(max(0.,dot(-view,sunVector)),2.);
    float edge=1.-smoothstep(.26,1.,tx.a);
    float height=smoothstep(2.12,7.65,vHeight);
    vec3 chlorophyll=base*mix(vec3(.87,1.,1.02),vec3(.959,.973,.952),height);
    lit=chlorophyll*(ambient*(.72+.25*height)+direct*(.18+sun*shade*.88+.48*backlight));
    lit+=mix(vec3(.035,.061,.025),vec3(.088,.084,.056),height)*(.124+edge*.23+backlight*.68)*(1.-night);
    lit=mix(lit,vec3(.62,.685,.778),snow*smoothstep(.426,.83,tx.g)*.922);
  }
#endif
#if defined(WORLD) || defined(PROP)
  if(fx==3.){
    lit=base*(ambient*.88+direct*(.19+sun*shade));
    lit+=base*rim*.07;
    lit=mix(lit,vec3(.52,.6,.72)*(.8+tx.r*.2),snow*smoothstep(.70,1.,tx.r)*.89);
  }
#endif
#if defined(WORLD) || defined(PROP)
  if(fx==26.){
    float edge=min(min(vUV.x,1.-vUV.x),min(vUV.y,1.-vUV.y));
    vec3 warm=base*vec3(.75,.704,.642)*(.81+.22*smoothstep(.0,.098,edge));
    lit=mix(lit*.79+.07*haze,warm,night);
  }
#endif
  if(fx==27.)lit+=rim*haze*.127+direct*.062*sun;
#if defined(WORLD) || defined(PROP)
  if(fx==25.){
    float u=fract(vUV.y);
    lit*=mix(.73,1.,smoothstep(.0,.063,u));
  }
#endif
#if defined(WORLD) || defined(PROP)
  if(fx==15.){
    float bark=dot(tx.rgb,vec3(.23,.66,.11));
    lit=lit*(1.12+1.32*bark)+vec3(.053,.056,.059)*(.43+bark);
    lit+=vec3(.089,.078,.061)*bark*clamp(n.x+.47*n.y,0.,1.);
    lit+=vec3(.049,.055,.065)*rim;
  }
#endif
  if(fx==1. || fx==5. || fx==11.){
    vec3 re=reflect(-view,n);
    float facing=clamp(.5+.7*re.y,0.,1.);
    float shine=smoothstep(.97,1.,dot(re,sunVector));
    if(fx==1.)lit=base*light+.12*haze*rim+direct*shine*.4;
    if(fx==5.){
      // Warm rooms light up independently after sunset.
      float pane=step(tx.r+.027,tx.b);
      float occupied=step(.56,hash(floor(vUV*vec2(6.,4.))+floor(vWorld.xz*.018)));
      lit+=haze*pane*(.07+.14*facing+.09*rim)+direct*shine*.33;
      lit=mix(lit,vec3(1.,.775,.45)*tx.g*1.38,night*occupied*pane*(1.-.55*dusk));
    }
    if(fx==11.){
      lit=base*(.76+.27*night)+haze*(.05+.12*rim+.028*facing);
      lit+=direct*.14*shine;
    }
  }
  if(fx==2.) lit=base*(.79+.18*night)+lit*.24;
  if(fx==6.) lit=mix(base*.87,base*1.5+vec3(.17),night);
  if(fx==8.) lit=base*vec3(1.3,1.,1.);
${bulbColour}
#if defined(WORLD)
  if(fx==4.){
    vec2 p=vWorld.xz;
    float t=clockTime*.371;
    float a=noise2(p*vec2(1.41,7.)+vec2(-t,1.7*t));
    float b=noise2(p*vec2(.73,3.87)+vec2(t*.42,-t));
    float fine=noise2(p*vec2(3.437,21.6)+vec2(t*.811,2.401*t));
    vec2 slope=vec2(a*.69+fine*.31-.5,b*.59+fine*.41-.5);
    vec3 wn=normalize(vec3(slope.x*.132,1.,slope.y*.214));
    vec3 ray=reflect(-view,wn);
    float gloss=pow(1.-max(dot(wn,view),.0),3.);
    vec3 bed=vec3(.082,.312,.285)*(ambient+direct*(.22+.38*shade))*(.89+.14*a);
    vec3 sky=mix(haze,zenith,sqrt(smoothstep(-.02,.84,ray.y)));
    vec3 surface=sky;
    if(waterAmount>.5){
      vec4 frame=waterMatrix*vec4(vWorld,1.);
      vec2 v=frame.xy/max(frame.w,.001)*.5+.5;
      v+=slope*vec2(.039,.097)*(.43+.57*gloss);
      vec2 edge=min(v,1.-v);
      float w=smoothstep(.001,.07,min(edge.x,edge.y));
      vec3 city=texture2D(waterImage,v).rgb;
      surface=mix(sky,city,w*.944);
    }
    lit=mix(bed,surface*vec3(.83,.917,.963),.41+.452*gloss);
    float sunStreak=pow(max(dot(ray,sunVector),0.),114.);
    lit+=vec3(1.,.86,.59)*sunStreak*.94*(1.-night)*shade;
    lit+=vec3(1.,.932,.773)*.126*smoothstep(2.18,2.578,a+b+fine)*(.851-.6*night);
    lit+=vec3(.16,.091,.041)*night*field.r*(.6+.74*fine);
  }
  if(fx==62.){
    float flake=smoothstep(.225,.532,tx.r);
    float stain=noise2(vWorld.xz*.79);
    float ink=clamp(.487+.398*flake+.123*stain,.3,1.);
    lit=light*mix(tx.rgb*.803,vCol.rgb*vec3(.976,.971,.964),ink)+rim*.039;
  }
  if(fx==7.||fx==10.||fx==28.||fx==29.){
    float uneven=noise2(vWorld.xz*.25);
    float wear=noise2(vWorld.xz*1.724);
    lit*=.911+.139*uneven+.051*wear;
    if(fx==10.)lit+=rim*vec3(.037,.045,.056)*(.5+.5*uneven)*(1.-night);
    if(snow>.01){
      float flake=uneven+.2*noise2(vWorld.xz*1.8)+.13*tx.r;
      lit=mix(lit,vec3(.65,.715,.83)+.085*uneven,snow*smoothstep(.39,.78,flake)*(fx==10.?.41:1.));
    }
    if(fx==28.||fx==29.){
      vec2 seams=fract(vUV*(fx==28.?8.:1.));
      float edge=min(min(seams.x,1.-seams.x),min(seams.y,1.-seams.y));
      lit*=.885+.115*smoothstep(.0,.036,edge);
      float shine=(.047+.066*uneven)*rim;
      lit+=shine*(vec3(.28,.36,.44)+.56*spill);
      if(fx==29.)lit=(lit+vec3(.099,.055,.006)*tx.r)*mix(vec3(1.),vec3(.583,.578,.477),dusk);
      if(fx==28.)lit*=mix(vec3(1.),vec3(.722,.689,.687),dusk);
    }
    if(fx==10.)lit+=spill*rim*.147;
  }
#endif
  if(snow>0. && up>.91 && vHeight>.26 && fx==0.)lit=mix(lit,vec3(.72,.78,.88),snow*.62);
  if(indoors>.5){
    vec2 p=vWorld.xz;
    float pool=.5+.5*cos(p.x*1.55)*cos(p.y*1.42);
    float corner=mix(.73,1.,smoothstep(.0,.48,vWorld.y));
    if(n.y>.55)corner=mix(.83,1.,smoothstep(0.,.96,min(6.8-abs(p.x),8.7-abs(p.y))));
    vec3 bulb=indoors>3.5?vec3(1.03,.88,.746):indoors>2.5?vec3(1.026,.995,.95):
      indoors>1.5?vec3(.97,.997,1.03):vec3(1.048,.966,.886);
    float windowLight=smoothstep(3.2,6.6,abs(p.x))*(1.-night)*.081;
    float ceiling=mix(1.,.88,smoothstep(3.45,4.39,vWorld.y));
    vec3 lamp=bulb*(.754+.124*n.y+.054*n.x+.102*pool+windowLight)*ceiling;
    if(indoors>1.5&&indoors<2.5)lamp*=1.088;
    lit=base*lamp*corner;
    if(fx==2.||fx==6.||fx==11.)lit=base*1.04;
    if(fx==1.)lit=base*lamp+.13*rim;
    if(fx==5.)lit=base*mix(1.1,.41,night);
  }
#if defined(WORLD)
  if(fx==58.){
    // FIBA-style court lines in metres, filtered even at grazing angles.
    vec2 q=abs(vWorld.xz);
    float aa=clamp(.5*length(fwidth(vWorld.xz)),.007,.146);
    vec2 basket=vec2(q.x,q.y-11.74);
    float key=max(q.x-2.489,7.61-q.y);
    float block=1.-smoothstep(-aa,aa,key);
    float foul=abs(length(vec2(q.x,q.y-7.61))-1.76);
    float arc=abs(q.y<10.326?length(basket)-6.731:q.x-6.583);
    float edge=min(7.463-q.x,13.49-q.y);
    float paint=min(min(foul,arc),min(q.y,abs(length(q)-1.804)));
    if(basket.y<=.0)paint=min(paint,abs(length(basket)-1.277));
    if(abs(q.x-2.624)<.152&&q.y>8.53&&q.y<11.45)paint=min(paint,abs(fract((q.y-8.677)/.863+.5)-.5)*.863);
    paint=min(paint,min(edge,abs(key)));
    float mark=1.-smoothstep(.039-aa,.039+aa,paint);
    vec3 court=mix(lit,vec3(.076,.193,.274),block);
    court=mix(court,mix(vec3(.087,.112,.14),vec3(.979,.968,.91),step(key,.16)),mark);
    vec3 ray=reflect(-view,n);
    vec2 pos=vWorld.xz+ray.xz*15.86/max(.066,ray.y);
    vec2 beams=abs(fract(pos/vec2(4.19,4.56)+.5)-.5);
    float fixtures=exp(-dot(beams*vec2(3.,7.),beams*vec2(3.,7.)))*smoothstep(.1,.38,ray.y);
    float sit=smoothstep(4.7,8.96,q.x)*.121+smoothstep(9.5,13.2,q.y)*.15;
    lit=court*(1.-sit)+vec3(.128,.136,.154)*rim+vec3(.157,.14,.12)*fixtures;
  }
#endif
#if defined(WALK)
  if(fx==30.||fx==31.){
    float diffuse=dot(n,normalize(vec3(-.29,.898,.36)));
    vec3 soft=vec3(1.018,.971,.948)*(.131*diffuse+.107);
    float matte=pow(clamp(dot(n,normalize(view+vec3(-.82,.779,.18))),0.,1.),18.);
    lit=lit*.889+base*soft+vec3(.061,.052,.042)*matte;
    lit+=vec3(.058,.024,.015)*rim;
  }
  if(fx==32.){
    float strand=sin(vUV.x*67.+.643*sin(vUV.y*7.)+sin(vUV.x*31.));
    float specular=exp(-34.*pow(abs(n.y-.411-.095*n.x),2.));
    lit=lit*(.912+.086*strand)+vec3(.043,.048,.055)*specular*(.8+.234*strand)+.027*rim;
  }
  if(fx==33.){
    float folds=sin(vUV.x*33.42+sin(vUV.y*2.5)*2.4)*cos(vUV.y*3.);
    float edge=pow(max(0.,1.-abs(dot(view,n))),3.);
    float weave=sin(vUV.x*859.)*sin(vUV.y*613.);
    float detail=1.-smoothstep(1.,4.,d);
    lit*=.957+folds*.034+detail*.022*weave;
    lit+=base*edge*.078;
  }
#endif
#if defined(DRIVE) || defined(PROP)
  if(fx==34.||fx==35.){
    vec3 ray=reflect(-view,n);
    vec2 st=vec2(.5+.423*ray.x+.054*sin(vWorld.z*.413),.55-.737*ray.y);
    vec3 city=texture2D(retail,vRect.xy+clamp(st,.003,.997)*vRect.zw).rgb;
    float window=step(.774,city.r)*smoothstep(.272,.703,st.y);
    city*=mix(vec3(.876,.912,.961),vec3(.151,.234,.33),night);
    city+=vec3(.52,.367,.179)*night*window;
    city=mix(city,.68*haze+.34*zenith,smoothstep(.15,.73,ray.y));
    city=mix(city,vec3(.21,.216,.226)*(1.-.49*night),smoothstep(.168,.72,-ray.y));
    float fresnel=.043+.741*rim*rim;
    if(fx==35.){
      float sky=smoothstep(.005,.597,ray.y);
      vec3 smoke=mix(vec3(.061,.101,.123),vec3(.094,.142,.167),sky);
      lit=smoke+city*(.264+.587*fresnel)+haze*.066;
    }
    else{
      if(vRect.z==0.)city=haze*.69;
      lit=mix(lit,city,.098+fresnel*.72)+base*.074*(.71+.31*n.y);
      lit+=pow(max(dot(ray,sunVector),0.),96.)*direct*(.31+.43*rim);
      lit+=vec3(.153,.155,.166)*smoothstep(.675,.991,ray.y)*(.41+.53*rim);
    }
  }
  if(fx==36.)lit=base*(.763+.461*night)+.045;
#endif
#if defined(PROP) || defined(WORLD)
  if(fx==38.){
    float root=smoothstep(.034,.33,vHeight);
    float glow=max(dot(-n,sunVector),0.);
    lit=base*(ambient*(.69+.28*root)+direct*shade*(.14+.55*sun+.33*glow));
    lit*=.66+.34*root;
    lit=mix(lit,vec3(.66,.735,.81),snow*root*.47);
  }
  if(fx==39.){
    float wet=smoothstep(.0,.187,vHeight-.007);
    vec2 rock=vWorld.xz+vHeight*vec2(.32,.715);
    float grit=noise2(rock*18.15)+.76*noise2(rock*39.);
    lit*=mix(.576,.998,wet)*(.73+.27*grit);
    lit+=haze*.15*rim*(1.-wet);
    if(snow>.1)lit=mix(lit,vec3(.83,.88,.921),snow*smoothstep(.21,.97,up)*wet);
  }
#endif
#if defined(WORLD) || defined(PROP)
  if(fx==16.){
    vec2 uv=fract(vUV);
    float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    float ao=.83+.17*smoothstep(.0,.109,edge);
    lit=base*ao*vec3(1.,.99,.96)*(.93+.12*night);
    lit+=pow(base,vec3(4.))*vec3(.10,.093,.065);
  }
#endif
  if(fx==17.||fx==40.||fx==57.){
    float wash=.5+.5*sin(vUV.x*19.4);
    lit=base*(.82+.11*shade*sun+.14*night+.047*wash);
    lit+=pow(base,vec3(4.))*(.135+.205*night);
  }
  if(fx==63.||fx==64.){
    // A shop sign is a printed translucent face in a box. By day it takes
    // the light of the street like the wall it hangs on: blue in shade,
    // warm in the sun, darker under the cap of the box, with a sheen of
    // sky across the face. After dark the tubes behind the print show.
    float v=fract(vUV.y);
    float cap=mix(.78,1.,smoothstep(0.,.13,v))*mix(.93,1.,smoothstep(0.,.07,1.-v));
    float streak=noise2(vec2(vWorld.x*2.3+vWorld.z*1.9,vWorld.y*.31));
    float grain=noise2(vWorld.xy*41.+vWorld.z*33.);
    vec3 print=base*(.94+.035*grain+.04*streak);
    vec3 day=print*(ambient*1.02+direct*(.2+.62*sun*shade))*cap;
    vec3 mirror=reflect(-view,n);
    day+=haze*(.035+.2*rim)*smoothstep(-.15,.55,mirror.y);
    day+=direct*shade*.3*pow(max(0.,dot(sunVector,mirror)),18.);
    float tubes=.9+.1*cos((v-.5)*12.566);
    vec3 glow=print*tubes*(.97+.06*streak)+pow(base,vec3(3.))*.2;
    lit=mix(day,glow,smoothstep(0.,.8,night));
  }
  if(fx==20.){
    vec3 mirror=reflect(-view,n);
    float k=.5+.5*sin(mirror.y*18.+mirror.x*3.);
    lit=base*(.67+.45*k+.21*rim+sun*shade*.27)+.11*haze;
  }
#if defined(WORLD) || defined(PROP)
  if(fx==21.||fx==22.){
    vec3 lamp=vec3(1.,.91,.795)*(.77+.12*n.y+.045*n.x+.086*cos(vWorld.x*1.66)*cos(vWorld.z*2.66));
    if(indoors>1.5&&indoors<2.5)lamp=vec3(.99,1.,1.04)*(.88+.077*n.y+.045*n.z+.049*cos(vWorld.z*1.7));
    lit=base*lamp*mix(.75,1.,smoothstep(.0,.5,vWorld.y))+.036*rim;
    if(fx==22.)lit+=.1*base;
  }
  if(fx==24.){
    // Porcelain tiling under neutral strip lights. The light reflections
    // and the grout use the same world coordinates as the shop fittings.
    vec2 p=vWorld.xz;
    vec2 seam=abs(fract(p/.642)-.5);
    float grout=1.-smoothstep(.0,max(.006,fwidth(p.x)+fwidth(p.y)),min(seam.x,seam.y));
    vec3 re=reflect(-view,n);
    vec2 bounce=p+re.xz*4.11/max(.1,re.y);
    vec2 fixtures=abs(fract((bounce+vec2(2.,.0))/4.)-.5);
    float spec=(1.-smoothstep(.03,.18,fixtures.y))*(1.-smoothstep(.19,.35,fixtures.x));
    lit=mix(lit,vec3(.46,.47,.45),.34*grout)+(.092*spec+.037*rim)*vec3(1.,1.,.98);
  }
  if(fx==23.){
    float localLight=indoors>.5?1.:mix(.54+.37*shade*sun,.58+.26*shade*sun,night);
    lit=base*localLight*vec3(1.,.979,.932)*(.83+.18*smoothstep(.05,.64,1.-fract(vUV.y)));
  }
#endif
  if(indoors<.5){
    if(fx==2.)lit*=1.-.37*dusk;
    if(fx==16.)lit*=mix(vec3(1.),vec3(.69,.612,.518),dusk);
    if(fx==17.||fx==40.||fx==63.||fx==64.)lit*=mix(vec3(1.),vec3(.743,.67,.633),dusk);
    if(fx==20.||fx==21.||fx==23.)lit*=1.-.34*dusk;
    if(fx==0.||fx==15.||fx==25.||fx==27.||fx==65.||fx==66.)lit*=1.-.102*dusk;
    if(fx==3.||fx==61.)lit*=mix(vec3(1.),vec3(.58,.676,.787),dusk);
    float vibrance=dot(lit,vec3(.2126,.7152,.0722));
    lit=mix(lit,vec3(vibrance),.089*dusk+.137*(1.-night));
    vec3 shoulder=lit-max(lit-.797,vec3(0.))*.231;
    lit=mix(lit,shoulder*(1.063-.012*night)-vec3(.027,.026,.022),1.-night);
    lit=mix(lit,max(lit*1.08-vec3(.037,.032,.025),vec3(.014,.025,.039)),dusk*.86);
  }
  float density=.0029+(quality<.85?.00155:0.)+.001*night+.0018*snow+.0092*dusk;
  float fog=1.-exp(-pow(max(0.,d-4.8)*density,1.42));
  if(fx==36.||fx==6.||fx==8.||fx==12.||fx==13.)fog*=1.-.43*dusk;
  gl_FragColor=vec4(mix(lit,haze,fog),1.);
#endif
}`
export const skyV=`
varying vec3 dir;
void main(){
  dir=position;
  vec4 v=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=v.xyww;
}`
export const skyF=sample.slice(sample.indexOf('float hash'))+`
varying vec3 dir;
uniform vec3 zenith,haze,sunVector;
uniform float clockTime,night,snow,dusk;
uniform sampler2D ridges;
void main(){
  vec3 d=normalize(dir);
  float rise=max(0.,d.y);
  vec3 c=mix(haze,zenith,sqrt(smoothstep(0.,.85,rise)));
  float sun=max(0.,dot(d,sunVector));
  if(d.y>.03){
    vec2 p=d.xz/(rise+.025)*2.13+vec2(clockTime*.0031,0.);
    vec2 curl=.47*vec2(noise2(p*2.14),noise2(p*1.64+1.9));
    p+=curl;
    float f=noise2(p)*.493+noise2(p*2.37)*.23+noise2(p*5.14)*.134+noise2(p*10.)*.074+noise2(p*21.)*.046+noise2(p*45.)*.023;
    float clouds=smoothstep(.49,.713,f)*smoothstep(.035,.29,rise)*(1.-dusk*.758);
    float cloudShade=smoothstep(.34,.71,noise2(p+sunVector.xz*.41));
    vec3 silver=mix(vec3(.998,.979,.964),vec3(.77,.82,.875),cloudShade*.79);
    c=mix(c,mix(silver,haze,.12+night*.84),clouds*.976);
    c+=vec3(1.,.7,.42)*(.24*pow(sun,6.)+.5*pow(sun,150.)+.9*smoothstep(.99958,.99988,sun))*(1.-.72*night)*(1.-dusk);
    float star=hash(floor(d.xz*425./(d.y+.15)));
    c+=vec3(.62,.78,1.)*night*step(.9992,star)*smoothstep(.14,.55,rise)*(1.-snow)*(1.-dusk);
  }
  if(d.y<.395&&d.y>-.017){
    float a=atan(d.x,d.z);
    vec3 crest=texture2D(ridges,vec2(.5+a*.159154943,.5)).rgb;
    float foliage=(noise2(vec2(a*347.,.81))-.47)*.0031;
    float k=crest.r*.18214+.0028+foliage;
    float j=crest.g*.39844+.0015+foliage*1.53;
    float tangent=d.y/max(.01,length(d.xz));
    float mist=(1.-snow*.62)*(1.-dusk*.76);
    vec3 farTone=vec3(.31,.451,.527)*(1.-night*.78);
    vec3 woods=mix(vec3(.29,.425,.446),vec3(.169,.312,.224),crest.b)*(1.-night*.8);
    float woodland=noise2(vec2(a*75.,d.y*64.))-.47;
    woods+=woodland*.058+.044*foliage;
    if(tangent<k)c=mix(c,farTone,mist*.29);
    if(tangent<j)c=mix(c,woods,mist*(.24+.369*crest.b));
    c=mix(haze,c,smoothstep(-.006,.012,tangent));
  }
  gl_FragColor=vec4(c,1.);
}`

