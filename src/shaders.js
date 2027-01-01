// All scene colours are authored in display space. Light ramps are artistic, in sRGB.
export const vertex=`
attribute vec4 tint;
attribute vec4 txRect;
varying vec4 vCol;
varying vec2 vUV;
varying vec4 vRect;
varying vec3 vWorld;
varying vec3 vNorm;
uniform float clockTime;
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
  #ifdef WALK
    float phase=gait.x, stride=gait.y, run=gait.z;
    float wave=sin(phase)*stride;
    float side=mod(part,2.)<.5?-1.:1.;
    float angle=wave*side;
    float swing=.43+.25*run;
    float bob=.018*cos(phase*2.)*stride-.038*wave*wave;
    if(part>0.5 && part<4.5){
      float knee=stride*(.10+(.49+.7*run)*pow(max(0.,cos(phase)*side),2.));
      float leg=angle*swing+knee*.37;
      if(part>2.5){
        rotateLimb(p,n,vec2(.485,.015),-knee);
        if(p.y<.16)rotateLimb(p,n,vec2(.13,0.),-.2*angle);
      }
      rotateLimb(p,n,vec2(.89,0.),leg);
    }else{
      if(part>4.5 && part<8.5){
        if(part>6.5)rotateLimb(p,n,vec2(1.065,-.008),.22+run*.83+.15*stride-.17*angle);
        rotateLimb(p,n,vec2(1.395,0.),-angle*(.47+run*.28)-.08-.3*run);
      }
      if(part>8.5) p.y+=sin(phase*2.-.8)*.011*stride;
      float twist=wave*.115;
      p.xz=turn(p.xz,twist);
      n.xz=turn(n.xz,twist);
      rotateLimb(p,n,vec2(.9,0.),.028+.14*run+.012*sin(phase*2.)*stride);
    }
    if(gait.w==1. && (part==5.||part==7.)){
      if(part==7.)rotateLimb(p,n,vec2(1.065,-.008),1.78);
      rotateLimb(p,n,vec2(1.395,0.),1.06+sin(clockTime*7.)*.21);
    }
    if(gait.w==2.){
      if(part>.5 && part<4.5){
        if(part>2.5)rotateLimb(p,n,vec2(.485,.015),-1.55);
        rotateLimb(p,n,vec2(.89,0.),1.55);
      }
      if(part>6.5 && part<8.5)rotateLimb(p,n,vec2(1.065,-.008),1.19+.046*sin(clockTime*2.1+phase));
      p.y-=.35;
    }
    if(gait.w==3. && part>4.5 && part<8.5){
      if(part>6.5)rotateLimb(p,n,vec2(1.065,-.008),1.13);
      rotateLimb(p,n,vec2(1.395,0.),.54);
    }
    if(gait.w==4. && part>4.5 && part<8.5)rotateLimb(p,n,vec2(1.395,0.),.96);
    if(gait.w==5. && part>4.5 && part<8.5){
      float work=sin(clockTime*3.37+phase+side*1.9);
      if(part>6.5)rotateLimb(p,n,vec2(1.065,-.008),.98+.28*work);
      rotateLimb(p,n,vec2(1.395,0.),.62-.21*work);
    }
    if(gait.w==5. && part==9.)rotateLimb(p,n,vec2(1.472,.024),-.17);
    p.y+=bob+.003*sin(clockTime*2.);
    p.x+=.023*cos(phase)*stride;
  #endif
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;
    n=mat3(instanceMatrix)*n;
    #ifdef USE_INSTANCING_COLOR
      vCol.rgb*=instanceColor;
    #endif
  #endif
  vWorld=(modelMatrix*vec4(p,1.)).xyz;
  vNorm=normalize(mat3(modelMatrix)*n);
  if(fx==3.)vWorld.xz+=vec2(.042,.024)*sin(clockTime*1.33+vWorld.x+vWorld.z*1.6+vWorld.y*.32);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`
const sample=`
varying vec4 vCol;
varying vec4 vRect;
varying vec2 vUV;
varying vec3 vWorld;
varying vec3 vNorm;
uniform sampler2D atlas,retail;
vec4 getTex(){
  if(vRect.z==0.)return vec4(1.);
  vec2 coord=vRect.xy+fract(vUV)*vRect.zw;
  if(vCol.w*255.>15.5)return textureGrad(retail,coord,dFdx(vUV)*vRect.zw,dFdy(vUV)*vRect.zw);
  return textureGrad(atlas,coord,dFdx(vUV)*vRect.zw,dFdy(vUV)*vRect.zw);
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
uniform vec3 sunVector,ambient,direct,haze;
uniform float night,snow,clockTime,quality,indoors;
float shadowAt(vec3 p,vec3 n,float d){
  if(indoors>.5||quality<.5 || d>85. || night>.97)return 1.;
  vec3 s=(lightMatrix*vec4(p+n*.022,1.)).xyz*.5+.5;
  float margin=max(abs(s.x-.5),abs(s.y-.5));
  if(margin>.5||s.z<0.||s.z>1.)return 1.;
  s.z-=.00011+.00016*(1.-abs(dot(n,sunVector)));
  vec2 a=vec2(.00055,-.00055);
  float result=texture(shadows,s)*.28;
  result+=.18*(texture(shadows,vec3(s.xy+a,s.z))+texture(shadows,vec3(s.xy-a,s.z))
           +texture(shadows,vec3(s.xy+a.xx,s.z))+texture(shadows,vec3(s.xy-a.xx,s.z)));
  result=mix(result,1.,smoothstep(.4,.498,margin));
  if(d<28.){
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
  if(fx==9.||fx==14.){
    gl_FragColor=vec4(fx==9.?tx.rgb:tx.rgb*vCol.rgb,tx.a*(fx==9.?.94:night)*(1.-smoothstep(55.,130.,d)));
    return;
  }
  if(tx.a<.35)discard;
  vec3 base=tx.rgb*vCol.rgb;
  vec3 n=normalize(vNorm);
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
  float up=clamp(n.y,0.,1.);
  float sun=max(0.,dot(sunVector,n));
  if(fx==3.)sun=sun*.5+.35;
  float shade=shadowAt(vWorld,n,d);
  float ao=mix(.72,1.,smoothstep(0.,2.5,vWorld.y));
  if(n.y>.65)ao=1.;
  float env=.82+.18*n.y+.045*n.x;
  vec3 light=ambient*env*ao+direct*(sun*shade);
  float rim=pow(1.-abs(dot(n,view)),3.);
  vec3 lit=base*light;
  if(fx==3.){
    lit=base*(ambient*.88+direct*(.19+sun*shade));
    lit+=base*rim*.07;
    lit=mix(lit,vec3(.52,.6,.72)*(.8+tx.r*.2),snow*smoothstep(.70,1.,tx.r)*.89);
  }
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
      lit=mix(lit,vec3(1.,.775,.45)*tx.g*1.38,night*occupied*pane);
    }
    if(fx==11.){
      lit=base*(.76+.27*night)+haze*(.05+.12*rim+.028*facing);
      lit+=direct*.14*shine;
    }
  }
  if(fx==2.) lit=base*(.79+.18*night)+lit*.24;
  if(fx==6.) lit=mix(base*.87,base*1.5+vec3(.17),night);
  if(fx==8.) lit=base*vec3(1.3,1.,1.);
  if(fx==12. || fx==13.){
    float state=mod(clockTime,22.);
    if(fx==12.)lit=state<12.?vec3(.19,1.,.56):vec3(.14,.21,.20);
    if(fx==13.)lit=state>=12.?vec3(1.,.2,.12):vec3(.21,.14,.15);
  }
  if(fx==4.){
    vec2 q=vWorld.xz;
    float s=noise2(q*vec2(1.5,8.)+clockTime*.6)+noise2(q*vec2(.7,3.)-clockTime*.43);
    vec3 tint=mix(vec3(.1,.45,.45),haze,.18+rim*.5+.14*s);
    lit=tint*(ambient+direct*(.25+.4*shade))+.29*smoothstep(1.4,1.86,s);
    lit+=vec3(1.,.81,.48)*pow(max(dot(reflect(-view,normalize(vec3(.09*(s-.9),1.,.16*(s-.85)))),sunVector),0.),38.)*.65;
  }
  if(fx==7.||fx==10.){
    float uneven=noise2(vWorld.xz*.25);
    lit*=.96+.07*uneven;
    if(snow>.01){
      float flake=uneven+.2*noise2(vWorld.xz*1.8)+.13*tx.r;
      lit=mix(lit,vec3(.65,.715,.83)+.085*uneven,snow*smoothstep(.39,.78,flake)*(fx==7.?1.:.41));
    }
    if(night>.02){
      float b=.5+.5*sin(vWorld.x*.18+vWorld.z*.08);
      lit+=night*base*vec3(.29,.195,.104)*b*(.6+.4*uneven);
    }
  }
  if(snow>0. && up>.91 && vWorld.y>.26 && fx==0.)lit=mix(lit,vec3(.72,.78,.88),snow*.62);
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
  if(fx==16.){
    vec2 uv=fract(vUV);
    float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    float ao=.83+.17*smoothstep(.0,.109,edge);
    lit=base*ao*vec3(1.,.99,.96)*(.93+.12*night);
    lit+=pow(base,vec3(4.))*vec3(.10,.093,.065);
  }
  if(fx==17.){
    float wash=.5+.5*sin(vUV.x*19.4);
    lit=base*(.82+.11*shade*sun+.14*night+.047*wash);
    lit+=pow(base,vec3(4.))*(.135+.205*night);
  }
  if(fx==20.){
    vec3 mirror=reflect(-view,n);
    float k=.5+.5*sin(mirror.y*18.+mirror.x*3.);
    lit=base*(.67+.45*k+.21*rim+sun*shade*.27)+.11*haze;
  }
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
  float density=.0029+.001*night+.0018*snow;
  float fog=1.-exp(-pow(max(0.,d-7.)*density,1.39));
  gl_FragColor=vec4(mix(lit,haze,fog),1.);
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
uniform float clockTime,night,snow;
float hills(float a){
  return .6*noise2(vec2(a*5.,5.))+.25*noise2(vec2(a*19.,9.))+.1*noise2(vec2(a*81.,2.))+.05*noise2(vec2(a*299.,1.));
}
void main(){
  vec3 d=normalize(dir);
  float rise=max(0.,d.y);
  vec3 c=mix(haze,zenith,sqrt(smoothstep(0.,.85,rise)));
  float sun=max(0.,dot(d,sunVector));
  if(d.y>.03){
    vec2 p=d.xz/(rise+.025)*1.9+vec2(clockTime*.0028,0.);
    float f=noise2(p)*.55+noise2(p*2.37)*.23+noise2(p*5.14)*.13+noise2(p*10.)*.06+noise2(p*21.)*.03;
    float clouds=smoothstep(.51,.76,f)*smoothstep(.035,.29,rise);
    c=mix(c,mix(vec3(.98,.975,.95),haze,.2+night*.74),clouds*.92);
    c+=vec3(1.,.7,.42)*(.24*pow(sun,6.)+.5*pow(sun,150.)+.9*smoothstep(.99958,.99988,sun))*(1.-.72*night);
    float star=hash(floor(d.xz*425./(d.y+.15)));
    c+=vec3(.62,.78,1.)*night*step(.9992,star)*smoothstep(.14,.55,rise)*(1.-snow);
  }
  if(d.y<.24){
    float a=atan(d.x,d.z),r=.054+.078*max(-d.x,0.);
    float k=hills(a)*r+.03;
    if(d.y<k)c=mix(c,vec3(.29,.46,.53)*(1.-night*.7),.38);
    if(d.y<hills(a+4.)*r*.8+.014)c=mix(c,vec3(.28,.46,.39)*(1.-night*.8),.38);
    if(d.y<.002)c=haze;
  }
  gl_FragColor=vec4(c,1.);
}`

