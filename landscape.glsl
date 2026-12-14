uniform sampler2D field,cloud,grass,cliff,waves,reflection,leaves,moon;
uniform vec3 eye;
uniform vec4 focusLife;
#ifdef WONDER
#ifdef VERT
attribute vec3 facet;
#endif
varying vec3 seamData;
#endif
#ifdef ROOT
#ifdef VERT
attribute vec3 pathway;
attribute vec4 arrival0,arrival1,arrival2,arrival3,arrival4,arrival5,arrival6,arrival7;
vec4 rootLight(vec4 arrival,float time){
 vec4 delta=(arrival-time)*149.;
 return exp(-abs(delta)*.054)+.64*exp(-abs(delta+70.)*.046);
}
#endif
varying vec3 signalPath;
#endif
#ifdef ISLAND
#ifdef VERT
attribute vec3 living;
#endif
varying vec4 habitat;
#endif
uniform float journey;
uniform vec3 matriarch;
#ifdef LEVIATHAN
#ifdef VERT
attribute vec3 organ;
#endif
varying vec4 hidePattern;
varying vec3 localBody;
varying float songLight;
#endif
#ifdef QUARTZ
varying vec2 prism;
#endif
#ifdef FALL
#ifdef VERT
attribute vec3 cascade;
#endif
varying vec3 waterfall;
#endif
#ifdef RIBBON
#ifdef VERT
attribute vec3 marking;
#endif
varying vec4 patternData;
varying float ribbonSignal;
#endif
#ifdef POLYP
#ifdef VERT
attribute vec3 feeler;
#endif
varying vec4 tissue;
varying float response;
#endif
uniform vec2 entry;
#ifdef DRIP
varying vec2 tooth;
#endif
#ifdef ROSETTE
#ifdef VERT
attribute vec3 corolla;
#endif
varying vec4 whorl;
varying float opening;
#endif
#ifdef MOTH
#ifdef VERT
attribute vec3 pattern;
#endif
varying vec4 wingMark;
#endif
#ifdef GREAT_TREE
#ifdef VERT
attribute vec3 growth;
#endif
varying vec4 branchData;
#endif
#ifdef GEODE
varying vec3 geodeLocal;
#endif
#ifdef LANTERN
#ifdef VERT
attribute vec3 petal;
#endif
varying vec4 ribs;
#endif
#ifdef RAY
#ifdef VERT
attribute vec3 anatomy;
#endif
varying vec3 wing;
#endif
uniform mat4 lightSpace;
uniform sampler2D sunDepth;
uniform float shadowPass,gridSnap;
uniform vec3 air,ocean,coast,low,high;
uniform float kind,seed,clock,mirrorPass,gravity,wind,storm,relief,zone;
#ifdef PLANT
#ifdef VERT
attribute vec3 pigment;
#endif
varying vec3 leaf;
#endif
#ifdef SEA
varying vec3 swell;
#endif
uniform vec2 offset,screen;
varying vec3 wp;
varying vec2 tex;
varying float shade;
#if defined(PLANT) || defined(FOREST) || defined(BOULDER) || defined(BENCH) || defined(SCREE) || defined(ROSETTE) || defined(MOTH) || defined(GREAT_TREE) || defined(LANTERN)
 varying float coverage;
#endif
uniform vec3 lightDir;
uniform float twilight,nocturne;
// BIO_MODULE
float heightAt(vec2 p){
 vec2 q=p/16000.+offset;
 vec3 a=texture2D(field,q).rgb;
 vec3 b=texture2D(field,q*3.96).rgb;
 vec3 c=texture2D(field,q*14.5).rgb;
 float ridges=a.g*.69+b.g*.23+c.g*.08;
 float base=a.r*.78+b.b*.18+c.r*.04;
 float h=base*.69+ridges*.31;
 if(kind==1.)h=.24+.35*smoothstep(.42,.69,h)+.16*ridges+.014*sin(h*98.);
 if(kind==2.)h+=.18*(ridges-.28);
 if(kind==3.)h=.65*ridges+.35*base;
 if(kind==4.)h+=.06;
 if(kind==5.)h=.6*base+.4*ridges+.05*sin(20.*base);
 if(kind==6.)h=.36+.31*smoothstep(.46,.74,base)+.13*(ridges-.54);
 if(kind==7.)h=.31+.28*smoothstep(.35,.81,base)+.042*sin(ridges*8.);
 if(kind==8.)h=.42+.19*smoothstep(.48,.695,base*.7+ridges*.3)+.03*(ridges-.38);
 if(zone==1.)h+=.047*sin(base*17.+ridges*7.)+.062*(b.g-.5);
 if(zone==2.)h=mix(h,floor(h*11.)/11.+smoothstep(.28,.76,fract(h*11.))/11.,.68);
 float raw=(h-.491)*1120.*relief;
 if(zone==3.){
   vec2 local=(p-entry)*vec2(1.,-1.);
   float d=max(abs(local.x)-35.,max(-local.y-18.,local.y-1120.));
   float lower=-11.+4.*sin(local.y*.023)+2.*sin(local.x*.07);
   return mix(min(raw,lower),raw,smoothstep(0.,87.,d));
 }
 if(kind==0.||kind==7.){
  vec2 local=(p-entry)*vec2(1.,-1.);
  float shelf=1.-smoothstep(65.,145.,length(local*vec2(1.,.54)));
  float channel=local.x-32.*sin(local.y*.014);
  float drop=(kind==7.?225.:112.)*(1.-smoothstep(12.,59.,abs(channel)))*smoothstep(83.,216.,local.y)*(1.-smoothstep(630.,838.,local.y));
  raw=min(raw,mix(raw,-40.+6.*sin(local.x*.18)+3.*sin(local.y*.27),shelf))-drop;
 }
 return raw;
}
// OCEAN_MODULE
#ifdef VERT
#if defined(SEA) || defined(ROSETTE)
vec3 wave(vec2 p,vec2 bearing,float wavelength,float amp){
 float k=6.28318/wavelength;
 float phase=dot(p,bearing)*k-clock*sqrt(9.81*gravity*k);
 return amp*vec3(sin(phase),k*bearing*cos(phase));
}
#endif
void main(){
 tex=uv;wp=position;shade=1.;
 #ifdef NATIVE
 wp=nativePosition();
 #endif
 #if defined(CORAL) || defined(KELP)
 wp=reefVertex();
 #elif defined(FISH)
 wp=fishVertex();
 #endif
 #ifdef WONDER
 seamData=facet;
 if(facet.x>1.5)wp.y+=6.*sin(journey*.41);
 #endif
 #ifdef ROOT
 vec4 a=max(rootLight(arrival0,clock),rootLight(arrival1,clock));
 vec4 b=max(rootLight(arrival2,clock),rootLight(arrival3,clock));
 vec4 c=max(rootLight(arrival4,clock),rootLight(arrival5,clock));
 vec4 d=max(rootLight(arrival6,clock),rootLight(arrival7,clock));
 vec4 brightest=max(max(a,b),max(c,d));
 signalPath=vec3(pathway.x,max(max(brightest.x,brightest.y),max(brightest.z,brightest.w)),pathway.z);
 #endif
 #ifdef ISLAND
 vec4 island=instanceMatrix[3];
 vec3 local=position;
 if(living.x==4.)local.x+=living.y*living.y*.088*sin(clock*.76+position.z*5.);
 if(living.x==5.)local.x+=wind*.38*living.y*living.y+.014*sin(33.*living.y-clock*3.1+living.z*23.);
 wp=island.xyz+mat3(instanceMatrix)*local*island.w;
 wp.y+=sin(clock*.16+island.x*.11)*3.6;
 habitat=vec4(living,island.w);
 #endif
 #ifdef LEVIATHAN
 vec4 data=instanceMatrix[0];float size=data.x;
 float phase=journey*.039+data.y;
 vec3 root=instanceMatrix[3].xyz;
 root.x+=268.*sin(phase);root.z+=226.*(cos(phase)-1.);
 root.y+=14.*sin(phase*2.)+12.*sin(journey*.12+data.z*4.);
 root.y+=smoothstep(.55,.78,textureLod(field,root.xz/16000.+offset,6.).r)*115.;
 if(data.y==0.)root=matriarch;
 float angle=phase-.15;
 vec3 forward=vec3(cos(angle),0.,-sin(angle));vec3 crosswise=vec3(sin(angle),0.,cos(angle));
 float t=position.x;
 float beat=journey*1.09-t*6.3+data.y*4.;
 vec3 body=position;
 body.y+=sin(beat)*.087*t*t+.009*cos(beat);
 body.z+=cos(beat*.64)*.042*t*t;
 if(organ.x==2.)body.y+=organ.y*organ.y*.105*sin(beat+.6);
 if(organ.x==3.)body.y+=organ.y*.061*sin(beat*1.7);
 if(organ.x==1.)body.y+=.041*organ.y*cos(beat);
 vec3 center=root+(1.-smoothstep(24.,134.,distance(root,eye)))*vec3(0.,54.,0.);
 wp=center+size*((.46-body.x)*forward+body.z*crosswise+vec3(0.,body.y,0.));
 hidePattern=vec4(organ,data.z);localBody=position;
 songLight=callResponse(wp);
 #endif
 #ifdef QUARTZ
 wp=mat3(instanceMatrix)*position+instanceMatrix[3].xyz;
 prism=vec2(position.y,instanceMatrix[3].w);
 #endif
 #ifdef FALL
 waterfall=cascade;
 float t=cascade.y;
 wp.x+=.65*sin(cascade.z+clock*2.5-t*12.+cascade.x*32.)*t;
 wp.z+=t*.53*sin(clock*1.8+cascade.z-t*13.);
 #endif
 #ifdef RIBBON
 vec4 parameters=instanceMatrix[0];
 float lengthBody=parameters.x,lag=position.z;
 float radius=(zone==3.?34.:59.)+parameters.w*4.;
 float theta=clock*(zone==3.?.31:.218)+parameters.y;
 float a=theta-lag*lengthBody/radius;
 vec3 center=instanceMatrix[3].xyz;
 vec3 head=center+vec3(cos(theta)*radius,0.,sin(theta)*radius);
 if(zone!=3.)center.y+=smoothstep(.427,.69,textureLod(field,head.xz/16000.+offset,6.).r)*204.;
 ribbonSignal=callResponse(head)+wake(head);
 float slither=sin(lag*10.-clock*3.44+parameters.y);
 vec3 crossAxis=vec3(cos(a),0.,sin(a));
 vec3 point=center+crossAxis*(radius+lengthBody*(position.x+.103*lag*slither));
 point.y+=position.y*lengthBody+sin(a*3.+parameters.z)*4.+ribbonSignal*4.;
 point.y+=abs(position.x)*lengthBody*sin(lag*16.-clock*4.+parameters.z)*.61;
 // Lift each animal as a unit before its midsection reaches the pilot.
 float midAngle=theta-.52*lengthBody/radius;
 vec3 midpoint=center+vec3(cos(midAngle)*radius,0.,sin(midAngle)*radius);
 float clearance=distance(midpoint,eye);
 point.y+=18.*(1.-smoothstep(6.,29.+lengthBody*.35,clearance));
 wp=point;patternData=vec4(marking,parameters.z);
 #endif
 #ifdef POLYP
 vec4 holdfast=instanceMatrix[3];
 float phase=holdfast.w*23.+feeler.z*.44;
 response=callResponse(holdfast.xyz)+wake(holdfast.xyz);
 float motion=sin(clock*1.26+phase-feeler.x*2.6);
 vec3 frond=position;
 frond.xz*=.86+.14*motion+.41*response;
 frond.x+=.092*feeler.x*feeler.x*motion;
 frond.y+=.044*feeler.x*sin(phase-clock*1.67);
 wp=mat3(instanceMatrix)*frond+holdfast.xyz;
 tissue=vec4(feeler,holdfast.w);
 #endif
 #ifdef DRIP
 wp=(instanceMatrix*vec4(position,1.)).xyz;
 tooth=vec2(position.y,fract(instanceMatrix[3].x*.342));
 #endif
 #ifdef ROSETTE
 vec4 bed=instanceMatrix[3];
 vec2 root=bed.xz+1200.*floor((eye.xz-bed.xz)/1200.+.5);
 float y=heightAt(root);
 coverage=1.-smoothstep(450.,588.,distance(root,eye.xz));
 float size=bed.y*smoothstep(-106.,-49.,y)*(1.-smoothstep(-6.,-.88,y));
 vec3 center=vec3(root.x,0.,root.y);
 float signal=callResponse(center)+wake(center);
 opening=clamp(.13+.23*nocturne+signal,0.,1.);
 vec3 leaf=mat3(instanceMatrix)*position;
 if(corolla.z==1.){leaf.y*=1.41-opening;leaf.xz*=.67+opening*.66;}
 leaf.xz*=size;leaf.y*=size;
 vec2 p=root+leaf.xz;
 vec3 wavelet=wave(p,vec2(.8,.6),54.,1.64)+wave(p,vec2(-.32,.947),27.,.85)+wave(p,vec2(.985,.174),15.,.34)+wave(p,vec2(.707,-.707),9.,.16);
 wavelet*=wind*wind*(1.-smoothstep(180.,770.,distance(eye.xz,p)))/sqrt(gravity);
 wp=center+leaf;wp.y+=wavelet.x+.13;
 whorl=vec4(corolla,bed.w);
 #endif
 #ifdef MOTH
 vec4 flock=instanceMatrix[0];
 vec3 root=instanceMatrix[3].xyz;
 root.xz+=970.*floor((eye.xz-root.xz)/970.+.5);
 float a=flock.y*6.283+clock*(.44+.19*flock.z);
 float family=flock.w;
 vec3 center=root+vec3(17.*cos(clock*.21+family),sin(family+clock*.37)*8.,13.*sin(clock*.23+family));
 center.xz+=vec2(sin(a),cos(a))*(7.+22.*flock.z);
 float floorY=heightAt(center.xz);
 center.y=max(center.y,floorY+28.)+sin(1.7*a)*4.+(flock.z-.5)*24.;
 float surge=callResponse(center);
 vec3 delta=center-eye;
 center+=delta/max(.1,length(delta))*max(0.,18.-length(delta))*.79;
 center.y+=surge*6.;
 coverage=1.-smoothstep(325.,431.,distance(eye,center));
 float flap=sin(clock*(10.+flock.y*6.)+flock.z*49.);
 vec3 v=position;
 v.y+=abs(v.x)*(.19+.72*flap)+.26*sin(a*6.);
 v.x*=.81-.24*flap;
 wp=center+flock.x*vec3(v.x*sin(a)-v.z*cos(a),v.y,v.x*cos(a)+v.z*sin(a));
 wingMark=vec4(pattern,flock.y);
 #endif
 #ifdef GREAT_TREE
 vec4 stock=instanceMatrix[3];
 vec2 anchor=stock.xz+1800.*floor((eye.xz-stock.xz)/1800.+.5);
 float y=heightAt(anchor);
 float size=stock.y*smoothstep(1.,9.,y)*(1.-smoothstep(145.,211.,y))/sqrt(gravity);
 coverage=1.-smoothstep(735.,875.,distance(eye.xz,anchor));
 vec3 stem=mat3(instanceMatrix)*position;
 if(growth.x==2.){
  vec3 leafTip=vec3(anchor.x,y,anchor.y)+size*stem;
  float unfurl=max(callResponse(leafTip),1.-smoothstep(4.,35.,distance(leafTip,eye)));
  stem.y+=.083*growth.y*unfurl;
  stem.xz*=1.+growth.y*.18*unfurl;
 }
 stem.x+=.009*wind*sin(clock*.96+stock.w*17.)*max(0.,stem.y);
 if(growth.x==3.)stem.z+=.021*wind*growth.y*growth.y*sin(clock*1.5+stem.x*11.+stock.w*32.);
 wp=vec3(anchor.x,y-size*.036,anchor.y)+size*stem;
 branchData=vec4(growth,stock.w);
 #endif
 #ifdef GEODE
 vec4 suspended=instanceMatrix[3];
 wp=suspended.xyz;
 wp.xz+=3600.*floor((eye.xz-wp.xz)/3600.+.5);
 wp.y+=sin(clock*.23+suspended.x*.07)*3.6;
 wp+=mat3(instanceMatrix)*position*suspended.w;
 geodeLocal=position;
 shade=1.-smoothstep(1310.,1785.,distance(wp.xz,eye.xz));
 #endif
 #ifdef LANTERN
 vec4 colony=instanceMatrix[3];
 vec2 root=colony.xz+1180.*floor((eye.xz-colony.xz)/1180.+.5);
 float altitude=heightAt(root);
 float size=colony.y*smoothstep(0.,9.,altitude)*(1.-smoothstep(127.,221.,altitude))/sqrt(gravity);
 coverage=1.-smoothstep(412.,564.,distance(root,eye.xz));
 wp=mat3(instanceMatrix)*position*size+vec3(root.x,altitude-size*.18,root.y);
 wp.x+=wind*size*.024*position.y*sin(clock*.82+root.x*.7);
 ribs=vec4(petal,colony.w);
 #endif
 #ifdef RAY
 vec4 path=instanceMatrix[0];
 float a=clock*path.y+path.z;
 float beat=clock*2.3+path.z*5.-position.z*2.8;
 vec2 center=instanceMatrix[3].xz+vec2(sin(a),cos(a))*path.x;
 center+=3600.*floor((eye.xz-center)/3600.+.5);
 float altitude=instanceMatrix[3].y+sin(a*3.)*13.;
 // A coarse height sample keeps schools gliding over the large ridges.
 float hills=textureLod(field,center/16000.+offset,6.).r;
 altitude+=smoothstep(.43,.73,hills)*250.;
 vec3 shape=position;
 if(anatomy.z<.5){shape.y+=.43*pow(anatomy.x,1.64)*sin(beat-2.*anatomy.x);}
 else {shape.x+=.094*sin(beat)*anatomy.y;shape.y+=.12*sin(beat-1.)*anatomy.y;}
 shape.y+=.15*shape.x+.06*sin(beat*.32);
 shape*=path.w;
 wp=vec3(center.x,altitude,center.y);
 wp.xz+=vec2(sin(a),cos(a))*shape.x+vec2(-cos(a),sin(a))*shape.z;
 wp.y+=shape.y;wing=anatomy;
 #endif
 #ifdef GROUND
 // Sample fixed world vertices, not a stretched camera-relative grid.
 float stride=position.z;
 vec2 anchor=floor(eye.xz/gridSnap+.5)*gridSnap;
 wp.xz=anchor+position.xy;
 vec2 cells=abs(wp.xz-eye.xz)/stride;
 // With a 192-cell radius and <=32 cells of anchor offset, this band
 // finishes before the seam and never touches the next level's inner edge.
 wp.y=heightAt(wp.xz);
 float distanceCells=max(cells.x,cells.y);
 if(stride<gridSnap && distanceCells>115.){
   // Every odd sample is the midpoint of a parent edge (or its diagonal).
   // Blend height only: horizontal positions never slide over the terrain.
   vec2 edge=mod(wp.xz,2.*stride)*vec2(1.,-1.);
   float coarse=.5*(heightAt(wp.xz-edge)+heightAt(wp.xz+edge));
   wp.y=mix(wp.y,coarse,smoothstep(115.,158.,distanceCells));
 }
 #endif
 #ifdef SEA
 vec2 uvw=position.xy;
 wp.xz=uvw*(330.+15500.*pow(max(abs(uvw.x),abs(uvw.y)),6.))+floor(eye.xz/2.)*2.;
 vec2 p=wp.xz;
 swell=wave(p,vec2(.8,.6),54.,1.64)+wave(p,vec2(-.32,.947),27.,.85)+wave(p,vec2(.985,.174),15.,.34)+wave(p,vec2(.707,-.707),9.,.16);
 swell*=wind*wind*(1.-smoothstep(180.,770.,distance(eye.xz,p)))/sqrt(gravity);
 if(kind==1.||kind==3.)swell*=.05;
 wp.y=swell.x;
 if(kind==1.||kind==8.)wp.y=0.;
 #endif
 #if defined(SPIRE) || defined(BOULDER) || defined(BENCH) || defined(SCREE) || defined(PLANT)
 vec4 data=instanceMatrix[3];
 #ifdef PLANT
 float span=data.w;
 #elif defined(SPIRE)
 float span=4800.;
 #elif defined(BENCH)
 float span=2900.;
 #elif defined(SCREE)
 float span=304.;
 #else
 float span=820.;
 #endif
 vec2 basePos=data.xz+span*floor((eye.xz-data.xz)/span+.5);
 float baseY=heightAt(basePos);
 #ifndef SPIRE
 // Visibility changes only at the outer edge of a streaming cell. Never
 // multiply geometry by this value: roots and crowns stay at fixed heights.
 coverage=1.-smoothstep(.36,.49,distance(basePos,eye.xz)/span);
 #endif
 vec3 point=mat3(instanceMatrix)*position;
 #ifdef PLANT
 float fertility=texture2D(field,basePos*.00085+seed).b;
 float size=data.y*smoothstep(.22,.53,fertility)*smoothstep(1.,7.,baseY)*(1.-smoothstep(144.,222.,baseY));
 if(span<300.&&kind!=1.){
   vec3 root=vec3(basePos.x,baseY,basePos.y);
   float bloom=smoothstep(.0,1.,callResponse(root)+wake(root)+1.-smoothstep(3.,18.,distance(root,eye)));
   point.xz*=.66+.95*bloom;
   point.y-=.23*bloom*dot(point.xz,point.xz);
 }
 point*=size;
 point.x+=wind*size*position.y*position.y*(.045+.036*sin(clock*2.1+basePos.x*.31+basePos.y*.15));
 point.y-=size*.11;
 leaf=pigment*(.76+.55*fertility);
 #elif defined(SPIRE)
 if(kind==6.&&distance(entry,basePos)<452.)point*=0.;
 if(zone==3.&&abs(basePos.x-entry.x)<179.&&abs(basePos.y-entry.y+524.)<714.)point*=0.;
 point*=smoothstep(-97.,2.,baseY);
 shade=1.-smoothstep(.38,.495,distance(basePos,eye.xz)/span);
 #elif defined(BENCH)
 if(zone==3.&&abs(basePos.x-entry.x)<170.&&abs(basePos.y-entry.y+524.)<714.)point*=0.;
 point*=smoothstep(-35.,-1.,baseY);
 #else
 point*=smoothstep(-9.,1.,baseY);
 #endif
 wp=point+vec3(basePos.x,baseY,basePos.y);
 #endif
 #ifdef FOREST
 vec4 info=instanceMatrix[3];
 vec2 root=info.xz+1900.*floor((eye.xz-info.xz)/1900.+.5);
 float ground=heightAt(root);
 float region=texture2D(field,root*.00085+seed).b;
 float sz=info.y*smoothstep(.18,.49,region)*smoothstep(0.,9.,ground)*(1.-smoothstep(149.,196.,ground));
 coverage=1.-smoothstep(745.,940.,distance(root,eye.xz));
 // Each tree has two fixed intersecting crowns, not a rotating billboard.
 float angle=info.w*43.;
 vec2 axis=vec2(cos(angle),sin(angle));
 wp=vec3(root.x,ground-min(sz*.09,1.5),root.y);
 wp.xz+=sz*(axis*position.x+vec2(-axis.y,axis.x)*position.z);
 wp.x+=min(sz*.02,.28)*uv.y*wind*sin(clock*1.4+root.x);
 wp.y+=uv.y*sz;
 shade=info.w;
 #endif
 #ifdef SKY
 wp=cameraPosition+position;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
#else
// SKY_MODULE
// MINERALS_MODULE
void main(){
 #if defined(PLANT) || defined(FOREST) || defined(BOULDER) || defined(BENCH) || defined(SCREE) || defined(ROSETTE) || defined(MOTH) || defined(GREAT_TREE) || defined(LANTERN)
 if(coverage<1. && coverage<=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
 #endif
 #if defined(SPIRE) || defined(GEODE)
 // Screen-door fade keeps the silhouette full size until hidden in the haze.
 if(shade<1. && shade<=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
 #endif
 vec3 dir=normalize(wp-cameraPosition);float dist=distance(cameraPosition,wp);
 vec3 color=vec3(0.),radiance=vec3(0.);
 #ifdef SKY
 gl_FragColor=vec4(submerged>.5?waterFog(dir):cloudBank(skyWeather(heavens(dir),dir),dir,1800.),1.);return;
 #endif
 if(shadowPass>.5){
  #ifdef FALL
  discard;
  #endif
  #ifdef FOREST
  if(texture2D(leaves,tex).a<.44)discard;
  #endif
  gl_FragColor=vec4(1.);return;
 }
 if(mirrorPass>.5&&wp.y<0.)discard;
 #if !defined(GROUND) && !defined(SEA)
 // Fade only occluders between the camera and the focus subject. Do not
 // resize foliage or displace any geometry in the live world.
 if(focusLife.w>0.&&mirrorPass<.5){
   vec3 target=focusLife.xyz-eye;
   float lens=length(target);
   float offset=length(cross(target/lens,dir));
   float fade=1.-smoothstep(.28,.68,offset);
   #ifdef NATIVE
    if(nativeFocus>.5)fade=0.;
   #endif
   float inFront=1.-smoothstep(lens-.18*focusLife.w,lens,dist);
   if(fade*inFront>fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
 }
 #endif
 #ifdef NATIVE
 shadeNative(dir,color,radiance);
 #endif
 #if defined(CORAL) || defined(KELP) || defined(FISH)
 float echo=callResponse(wp)+wake(wp);
 float family=tissueSea.w;
 vec3 pigment=mix(vec3(1.,.14,.27),vec3(.95,.62,.06),family);
 if(family<.33)pigment=mix(vec3(.51,.08,.84),vec3(.02,.79,.95),family*3.);
 #ifdef CORAL
 color=pigment*(.32+.34*tissueSea.x);
 radiance=pigment*(echo+.75+.56*nocturne)*(.19+smoothstep(.27,.89,tissueSea.x)*(1.-step(.5,tissueSea.y)));
 #elif defined(KELP)
 color=mix(vec3(.032,.15,.094),vec3(.14,.59,.29),tissueSea.x);
 radiance=vec3(.066,.92,.71)*pow(tissueSea.x,5.)*(.38+echo+nocturne*.22);
 #else
 float stripe=smoothstep(.3,.67,sin(tissueSea.z*17.+tissueSea.y*4.));
 float spot=1.-smoothstep(.031,.077,length(tissueSea.yz-vec2(.05,-.56)));
 color=mix(pigment,vec3(.042,.078,.19),.56*stripe);
 radiance=pigment*(.68+echo+nocturne*.48)+vec3(.97,.91,.62)*spot;
 #endif
 #endif
 #ifdef WONDER
 vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
 float face=seamData.x,t=seamData.y,u=seamData.z;
 float edge=pow(1.-abs(dot(norm,dir)),3.);
 float sunlit=.49+.61*max(0.,dot(norm,lightDir));
 vec3 mineral=mix(high,air,.58);
 if(kind==3.||kind==1.)mineral=vec3(1.,.35,.071);
 if(kind==8.)mineral=vec3(1.,.82,.33);
 float response=callResponse(wp);
 float rhythm=.5+.5*cos(journey*1.43-12.*t);
 float grain=texture2D(field,wp.xz*.0018+wp.y*.004).g;
 float vein=exp(-abs(grain-.54)*54.);
 color=mix(low,high,.23+grain*.64)*sunlit;
 if(face<.5)radiance=mineral*(vein*.37+edge*.16+pow(t,7.)*.57);
 else if(face<1.5)radiance=mineral*(.17+vein*.54+edge*.31+pow(.5+.5*cos(6.283*u),11.)*.91)*(rhythm*.63+.49+response);
 else radiance=mineral*(.53+rhythm*.6+edge+.53*vein+response);
 #endif
 #ifdef ROOT
 if(wp.y<.01)discard;
 float wave=signalPath.y;
 float braid=.5+.5*cos(18.85*signalPath.z+signalPath.x*.77);
 color=vec3(.23,.136,.106)*(.42+.54*braid);
 radiance=bioColor(.35+.34*sin(signalPath.x*.19))*braid*(.087+.33*nocturne+wave*1.92)+vec3(.89,.96,.67)*wave*.46;
 #endif
 #ifdef ISLAND
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float part=habitat.x,t=habitat.y,u=habitat.z;
 float light=.52+.74*max(0.,dot(n,lightDir));
 vec3 leaves=kind==5.?vec3(.64,.21,.52):vec3(.23,.54,.19);
 float echo=callResponse(wp);
 if(part==0.){
  Outcrop ore=outcrop(wp,n,dist);
  color=lithology(vec3(.39,.34,.27),ore,.81,dir,wp)*light;
  radiance=bioColor(.58)*ore.mineral*(.25+nocturne*.79+echo);
  if(kind==6.)radiance+=vec3(.19,1.,.77)*echo*.48;
 }else if(part==1.)color=leaves*light*(.44+texture2D(grass,wp.xz*.043).r);
 else if(part==2.)color=vec3(.19,.11,.088)*light;
 else if(part==3.){
  color=leaves*light*(.71+.47*t);
  radiance=mix(vec3(.15,.98,.55),vec3(1.,.41,.082),t)*pow(t,3.)*(nocturne*.65+echo);
 }else if(part==4.){
  float knot=pow(.5+.5*cos(73.*t-clock*1.7+habitat.w),8.);
  color=leaves*.33;radiance=vec3(.16,.89,.74)*(.13+knot)*(.25+echo+nocturne);
 }else{
  float jet=texture2D(field,vec2(u*.38,t*.17-clock*.116)).g;
  if(wp.y<0.||jet<.17+.56*smoothstep(.61,1.,t))discard;
  color=mix(vec3(.19,.49,.57),vec3(.92,.97,1.),jet);
  radiance=vec3(.15,.61,.78)*jet*(nocturne*.82+.18+echo);
 }
 #endif
 #ifdef LEVIATHAN
 vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
 float facing=abs(dot(normal,dir));
 float layer=hidePattern.x,u=hidePattern.y,v=hidePattern.z;
 float ribs=sin(124.*u+sin(v*12.566)*4.);
 float run=.5+.5*cos(journey*2.3-u*19.+hidePattern.w*7.);
 float fleck=texture2D(field,vec2(u*1.8,v*1.4)).g;
 vec3 tint=kind==4.?vec3(.061,1.,.79):kind==5.?vec3(.93,.21,.87):vec3(.09,.63,1.);
 float belly=1.-smoothstep(-.093,.013,localBody.y);
 float edge=pow(1.-facing,3.);
 color=mix(vec3(.046,.089,.155),vec3(.19,.32,.42),belly)*(.56+max(.0,dot(normal,lightDir))+.42*fleck);
 float veins=pow(.5+.5*sin(v*56.55+2.*sin(u*13.)+.5*ribs),12.);
 float spots=smoothstep(.697,.868,fleck);
 float line=layer<.5?exp(-abs(localBody.y-.012*sin(u*30.))*233.):smoothstep(.6,.98,u);
 float glow=.21*veins+.71*spots+.49*line+.19*edge;
 if(layer==3.||layer==5.)glow+=.51;
 radiance=tint*glow*(.59+.6*run+.42*nocturne)+vec3(.92,.68,.25)*songLight*(.28+.84*veins);
 if(layer==4.)radiance=vec3(1.8,.83,.34);
 #endif
 #ifdef QUARTZ
 vec3 facet=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 reflected=reflect(dir,facet);
 float edge=pow(1.-abs(dot(facet,dir)),3.);
 float spec=pow(max(0.,dot(reflected,lightDir)),41.);
 float cuts=texture2D(strata,wp.xz*.086+wp.y*.031).g;
 float inclusion=pow(.5+.5*cos(prism.x*53.+cuts*2.),13.)*.32;
 vec3 hue=mix(vec3(.22,.73,.95),vec3(.87,.16,.94),prism.y);
 if(kind==1.)hue=mix(vec3(1.,.57,.19),vec3(.84,.39,.25),prism.y);
 if(kind==2.)hue=vec3(.37,.87,.99);
 if(kind==3.)hue=vec3(.26,.135,.146);
 if(kind==0.||kind==4.)hue=mix(vec3(.13,.53,.46),vec3(.24,.81,.79),prism.y);
 float skyLight=.29+.46*reflected.y+.31*max(0.,dot(facet,lightDir));
 color=hue*(.27+.58*max(0.,skyLight)+inclusion*.36)+spec*vec3(1.,.93,.83)+edge*.22;
 float growth=smoothstep(.08,1.,prism.x);
 radiance=hue*(inclusion+edge+.11+growth*.49)*(.11+.69*nocturne+callResponse(wp));
 if(kind==3.)radiance+=vec3(1.,.17,.03)*exp(-prism.x*5.)*.7;
 #endif
 #ifdef FALL
 float x=waterfall.x,t=waterfall.y;
 float rate=kind==3.?.123:.47;
 vec2 stream=vec2(x*.37+waterfall.z,t*.23-clock*rate*.29);
 float pour=texture2D(field,stream).g;
 float spray=texture2D(field,stream*vec2(2.6,.6)+.023*pour).r;
 float foam=smoothstep(.24,.81,pour*.61+spray*.82);
 float broken=smoothstep(.24,.53,abs(x));
 if(foam<broken*.87)discard;
 color=mix(vec3(.074,.35,.46),vec3(.82,.97,1.),foam*.79+smoothstep(.73,1.,t)*.21);
 if(kind==3.){
  color=vec3(.39,.065,.023);
  radiance=mix(vec3(.48,.044,.002),vec3(1.64,.73,.071),foam)*(.6+pour*.7);
 }else if(kind!=2.){
  radiance=bioColor(spray)*(.38*nocturne+callResponse(wp))*(.19+foam);
 }
 #endif
 #ifdef RIBBON
 float bodyPart=patternData.x,u=patternData.y,v=patternData.z;
 vec3 mainHue=bioColor(patternData.w);
 vec3 accent=mix(vec3(.93,.52,.14),vec3(.74,1.,.79),patternData.w);
 float beat=.5+.5*cos(clock*3.5-13.*u+patternData.w*6.);
 float pigment=.5+.5*cos(u*149.+4.*sin(v*12.56));
 float stroke=smoothstep(.49,.95,v);
 if(bodyPart==0.)stroke=pow(.5+.5*cos(v*12.566-3.14),24.);
 float flash=pow(beat,5.)*.62;
 color=mix(low,mainHue,.46)*(.56+pigment*.41);
 radiance=mainHue*(.12+stroke*(.47+flash)+.35*pigment)*(.53+.75*nocturne)+accent*ribbonSignal*.86;
 if(bodyPart==3.)radiance=vec3(1.81,1.14,.41);
 if(bodyPart==2.)radiance+=accent*.58;
 #endif
 #ifdef POLYP
 vec3 tint=kind==4.?mix(vec3(.24,1.,.39),vec3(1.,.34,.08),tissue.w):kind==5.?mix(vec3(.08,.81,1.),vec3(1.,.13,.62),tissue.w):mix(vec3(.047,.36,1.),vec3(.062,1.,.93),tissue.w);
 float sap=pow(.5+.5*cos(11.*tissue.x-clock*3.+tissue.z*.7+tissue.w*36.),6.);
 float bud=step(1.5,tissue.y);
 color=mix(low,tint,tissue.x*.5)*.66;
 radiance=mix(tint,vec3(.84,1.,.92),min(.7,response*.47))*(.092+sap*.54+bud*.93+.28*tissue.y)*(.41+.69*nocturne+response);
 #endif
 #ifdef ROSETTE
 float rim=pow(abs(whorl.x),5.);
 float cap=whorl.y*whorl.y;
 float lines=pow(.5+.5*sin(whorl.y*41.-abs(whorl.x)*5.),6.);
 vec3 cor=kind==4.?vec3(1.,.17,.34):kind==5.?vec3(.84,.14,.92):vec3(.17,.68,1.);
 vec3 nectar=mix(vec3(1.,.78,.17),vec3(.96,.27,.12),whorl.w);
 color=whorl.z<.5?vec3(.017,.24,.18):cor*.58;
 radiance=(whorl.z<.5?bioColor(whorl.w)*.26:cor)*(.14+rim*.51+cap*.61+lines*.21)*(.37+.73*nocturne+opening);
 if(whorl.z>1.5)radiance=nectar*(.61+cap*1.54+opening);
 #endif
 #ifdef MOTH
 float border=smoothstep(.25,.5,abs(wingMark.y-.5));
 float spot=exp(-length(wingMark.xy-vec2(.68,.53))*18.);
 float shimmer=.62+.38*sin(clock*2.4+wingMark.w*32.);
 vec3 wingHue=kind==3.?mix(vec3(1.,.073,.014),vec3(1.,.69,.084),wingMark.w):bioColor(wingMark.w);
 color=wingHue*(.32+.51*border);
 radiance=wingHue*(.34+nocturne*.64+shimmer*.42)*(1.35*border+.88*wingMark.x+wingMark.z*.38)+vec3(1.,.78,.26)*spot*3.;
 if(kind!=3.)radiance+=vec3(.72,.96,1.)*callResponse(wp);
 #endif
 #ifdef GREAT_TREE
 float type=branchData.x,t=branchData.y,u=branchData.z;
 float s=branchData.w;
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float diffuse=.51+.62*abs(dot(n,lightDir));
 float dark=.14+.89*nocturne+.35*twilight;
 vec3 tint=kind==4.?mix(vec3(.058,.92,.79),vec3(.62,.98,.24),s):mix(vec3(.18,.72,1.),vec3(.84,.12,1.),s);
 float song=callResponse(wp)+wake(wp);
 float sap=.5+.5*cos(6.283*(t*.89-clock*.12+s));
 if(type<1.5){
  float groove=pow(.5+.5*sin(u*50.265+t*8.+sin(t*17.)),14.);
  float bark=texture2D(cliff,vec2(t*5.,u)).r;
  color=vec3(.235,.123,.155)*(.61+1.3*bark)*diffuse;
  radiance=tint*(dark*(.09+.44*groove*sap)+song*(.17+groove));
 }else if(type<2.5){
  float vein=exp(-abs(u-.5)*51.)+.31*pow(.5+.5*cos(t*72.-abs(u-.5)*13.),7.);
  color=mix(low,tint,.28*t)*diffuse;
  radiance=tint*(dark*(.065+vein*.39+t*t*.43)+song*.7);
 }else{
  float bead=pow(.5+.5*cos(t*66.+s*14.),10.);
  float drip=pow(.5+.5*cos(t*9.-clock*2.+s*18.),6.);
  color=tint*.32;
  radiance=mix(tint,vec3(1.,.83,.24),bead*.57)*((.29+.8*bead+.71*drip)*dark+song);
 }
 #endif
 #ifdef GEODE
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float textureValue=texture2D(cliff,(wp.xz+wp.y*.8)*.044).r;
 float tip=1.-smoothstep(-1.2,-.18,geodeLocal.y);
 float strata=geodeLocal.y+.08*geodeLocal.x+.044*textureValue;
 float seam=exp(-abs(strata+.148)*112.)+.56*exp(-abs(strata+.30)*122.);
 color=mix(vec3(.2,.113,.28),high,.33+textureValue*.42)*(.56+.63*max(0.,dot(n,lightDir)));
 radiance=vec3(.19,.86,1.)*(tip*.57+seam*.89)+vec3(.38,.091,.74)*pow(1.-abs(dot(n,dir)),3.);
 #endif
 #ifdef LANTERN
 vec3 face=normalize(cross(dFdx(wp),dFdy(wp)));
 float ribsFine=pow(.5+.5*cos(6.28318*(ribs.x*40.+ribs.z*2.)),5.);
 float band=exp(-abs(ribs.z-.54)*42.);
 float heartbeat=.86+.14*sin(clock*1.4+8.*ribs.w+4.*ribs.z);
 vec3 veil=kind==4.?mix(vec3(.82,.18,.044),vec3(1.,.76,.21),ribs.w):mix(vec3(.25,.33,.92),vec3(.14,1.,.82),ribs.w);
 float diffuse=.52+.64*max(0.,dot(face,lightDir));
 color=mix(vec3(.27,.21,.22),veil,ribs.y)*diffuse*(.76+.3*ribsFine);
 radiance=veil*(.22+ribsFine*.36+band*.81)*ribs.y*heartbeat*(.56+1.21*nocturne);
 #endif
 #ifdef RAY
 vec3 fin=normalize(cross(dFdx(wp),dFdy(wp)));
 float vein=.5+.5*sin(wing.x*81.+4.*sin(wing.y*6.));
 float edge=smoothstep(.81,.99,wing.y)+smoothstep(.91,1.,wing.x);
 float fleck=texture2D(field,wing.xy*.57).g;
 vec3 pigment=kind==0.?vec3(.037,.25,.33):vec3(.36,.085,.33);
 vec3 light=kind==0.?vec3(.14,.93,.89):vec3(1.,.51,.112);
 color=pigment*(.72+.52*vein+.74*abs(dot(fin,lightDir)));
 color+=light*(.15+.44*wing.z+.75*edge+smoothstep(.71,.87,fleck)*.76);
 #endif
 #ifdef GROUND
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));if(n.y<0.)n=-n;
 vec2 coord=wp.xz+wp.y*vec2(.42,.81);
 float stone=texture2D(cliff,coord*.052).r*1.9+texture2D(cliff,coord*.009).g*.98;
 float turf=texture2D(grass,wp.xz*.024).g*1.67+texture2D(grass,wp.xz*.11).r*.65;
 float mottle=texture2D(field,wp.xz*.00091).r;
 float slope=smoothstep(.58,.94,n.y+.15*(mottle-.5));
 vec3 rock=mix(vec3(.39,.35,.32),high,.38)*stone;
 vec3 ground=low*(.86+.84*mottle)*turf;
 if(kind==2.)rock*=1.34;
 if(kind==1.||kind==3.){rock=low*stone;ground=mix(low,high,.46+.34*sin(wp.y*.23+mottle))*turf;}
 color=mix(rock,ground,slope);
 if(kind!=3.&&kind!=1.)color=mix(color,vec3(.88,.94,.99)*(.7+.3*turf),smoothstep(175.,238.,wp.y+mottle*49.-(1.-n.y)*124.));
 if(kind==8.)color=mix(vec3(.97,.76,.61)*stone,color,smoothstep(4.,46.,wp.y));
 if(kind==0.||kind==4.)color=mix(vec3(.85,.74,.52)*turf,color,smoothstep(1.,10.,wp.y+mottle*4.));
 // Substrate varies with altitude, not just latitude and rock angle.
 if(kind==0.||kind==4.){
   float tide=smoothstep(-.8,1.6,wp.y+sin(clock*.87+wp.x*.13)*.42);
   color*=.61+.39*tide;
   float lichen=smoothstep(.53,.72,texture2D(field,wp.xz*.013+wp.y*.007).r);
   color=mix(color,vec3(.39,.49,.12),lichen*slope*.28*tide);
 }
 if(kind==2.){
   float snow=smoothstep(.33,.78,n.y+.24*mottle);
   float strata=sin(wp.y*.43+wp.x*.062+mottle*3.);
   color=mix(vec3(.22,.58,.77)*(.92+.13*strata),vec3(.89,.96,.99)*(.76+.23*turf),snow);
 }
 if(kind==3.){
   float vein=texture2D(field,wp.xz*.004+wp.y*.001).g;
   float liquid=smoothstep(.78,.9,vein+stone*.063)*exp(-wp.y*.009);
   radiance=vec3(1.,.25,.023)*liquid;
 }
 Outcrop rockFace=outcrop(wp,n,dist);
 float exposure=kind==1.||kind==3.?1.:.96-.75*slope;
 color=mix(color,lithology(color,rockFace,1.-slope,dir,wp),exposure);
 n=normalize(mix(n,rockFace.normal,exposure));
 float sun=max(.0,dot(n,lightDir));float shadow=1.;
 for(int i=1;i<6;i++){float s=float(i*i)*11.;float delta=heightAt(wp.xz+lightDir.xz*s)-wp.y-lightDir.y*s;shadow=min(shadow,1.-smoothstep(-.08,.09,delta/s));}
 color*=vec3(.42,.46,.54)+vec3(1.12,1.02,.86)*sun*shadow;
 #endif
 #if defined(BRIDGE) || defined(DRIP) || defined(SPIRE) || defined(BOULDER) || defined(BENCH) || defined(SCREE)
 vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 weights=pow(abs(norm),vec3(4.));weights/=max(.001,dot(weights,vec3(1.)));
 vec3 local=wp*.038;
 float grain=dot(weights,vec3(texture2D(cliff,local.zy).r,texture2D(cliff,local.xz).g,texture2D(cliff,local.xy).r));
 float weathering=texture2D(field,wp.xz*.00096+wp.y*.0011).g;
 float strata=sin(wp.y*.73+weathering*4.)*.075+sin(wp.y*.16+wp.x*.024)*.16;
 color=mix(vec3(.31,.29,.28),high,.31+strata)*(.64+grain*1.24);
 if(kind==1.)color=mix(low,high,.41+strata)*(.52+grain*1.46);
 if(kind==2.)color=mix(ocean,vec3(.7,.93,1.),.58+.34*weathering)+pow(1.-abs(dot(norm,dir)),3.)*.28;
 if(kind==3.)color=low*(.75+grain*1.37)+vec3(.96,.24,.02)*exp(-max(0.,wp.y)*.11);
 if(kind==5.)color=mix(color,low,.39)+vec3(.54,.26,.74)*pow(1.-abs(dot(norm,dir)),4.);
 if(kind==0.||kind==4.)color=mix(color,low*(.71+weathering),smoothstep(.37,.82,norm.y+weathering*.32));
 Outcrop stonework=outcrop(wp,norm,dist);
 color=lithology(color,stonework,1.-abs(norm.y),dir,wp);
 norm=stonework.normal;
 if(kind==3.)radiance+=vec3(.85,.115,.016)*stonework.split*exp(-max(0.,wp.y)*.013);
 if(kind==5.)radiance+=vec3(.32,.19,.86)*stonework.mineral*(.1+nocturne*.48);
 color*=vec3(.44,.48,.55)+vec3(1.1,1.,.87)*max(0.,dot(norm,lightDir));
 color*=.78+.22*smoothstep(0.,18.,wp.y);
 #ifdef DRIP
 float tip=smoothstep(.52,.98,tooth.x);
 vec3 mineralTint=kind==3.?vec3(1.,.17,.016):kind==2.?vec3(.19,.74,1.):kind==1.?vec3(.98,.58,.21):bioColor(tooth.y);
 color=mix(color,mineralTint,.27*tip);
 radiance+=mineralTint*tip*tip*(.27+.71*tooth.y)*(.17+.85*nocturne+.21*twilight);
 #endif
 #endif
 #ifdef PLANT
 vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 green=mix(low,high,.19+.15*leaf.r);
 color=green*leaf*(1.04+1.24*abs(dot(normal,lightDir)))+vec3(.011,.018,.024);
 #endif
 #ifdef FOREST
 vec4 tree=texture2D(leaves,tex);if(tree.a<.44)discard;
 color=low*tree.rgb*shade*1.85+vec3(.012,.022,.035);
 #endif
 #ifdef SEA
 vec2 p=wp.xz;vec2 shift=vec2(clock*.016,clock*.009);
 vec2 ripples=texture2D(waves,p*.009+shift).rg+texture2D(waves,p*.029-shift).gr+texture2D(waves,p*.071+shift*1.8).rg-1.5;
 ripples*=.35+wind*1.28;
 vec3 normal=normalize(vec3(ripples.x-swell.y,.94,ripples.y-swell.z));
 if(submerged>.5){
   float window=smoothstep(.61,.72,dir.y+ripples.y*.25);
   vec3 glow=vec3(.35,.87,.96)*window*(1.-nocturne*.74)*(.84+ripples.x);
   vec3 underside=waterFog(dir)+glow*exp(-dist*.012);
   gl_FragColor=vec4(underside,1.);return;
 }
 float facing=clamp(dot(-dir,normal),0.,1.);
 float fresnel=.045+.955*pow(1.-facing,4.);
 float depth=max(0.,wp.y-heightAt(p));
 vec3 water=mix(coast,ocean,1.-exp(-depth*.043));
 if(kind==0.||kind==4.||kind==5.||kind==6.||kind==7.){
  // Approximate refraction through a shallow water column. Warped bright
  // filaments shift across sandy shelves, disappearing over deeper water.
  vec2 bottom=p+normal.xz*min(depth,8.)*.84;
  vec2 lens=texture2D(waves,bottom*.023+shift*.53).rg-.5;
  float rayA=texture2D(field,bottom*.012+lens*.065+shift*.16).r;
  float rayB=texture2D(field,bottom*.009-lens*.04-shift*.12).b;
  float caustic=exp(-abs(rayA-rayB)*42.);
  float shallow=exp(-depth*.071);
  float sand=texture2D(grass,bottom*.021).r;
  water+=shallow*(vec3(.08,.16,.12)*sand+vec3(.38,.44,.31)*caustic);
  float reef=smoothstep(.46,.71,texture2D(field,p*.001).r)*exp(-depth*.018);
  water=mix(water,coast,.31*reef);
 }
 vec2 proj=gl_FragCoord.xy/screen;
 vec3 sky=texture2D(reflection,vec2(proj.x,1.-proj.y)+(ripples-swell.yz)*.109).rgb;
 color=mix(water,sky,.16+.84*fresnel);
 float shine=max(0.,dot(reflect(dir,normal),lightDir));
 color+=vec3(1.,.86,.62)*(pow(shine,100.)*.32+pow(shine,950.)*2.3);
 float foam=(1.-smoothstep(.0,5.,depth+sin(clock*1.7+depth*.82)+ripples.x*7.))*(.42+texture2D(field,p*.014+shift*.04).g*.62);
 float crest=smoothstep(.83,1.9,swell.x+length(swell.yz)+ripples.x*1.44);
 foam=max(foam,crest*smoothstep(.26,.7,texture2D(field,p*.02+shift*.13).g)*.83);
 color=mix(color,vec3(.89,.96,1.),foam);
 if(kind==0.||kind==4.||kind==5.||kind==6.||kind==7.){
   float drift=texture2D(field,p*.00087+shift*.022).b;
   float bloom=smoothstep(.34,.73,drift);
   float scintillation=texture2D(field,p*.033+shift*.017).r;
   float patches=pow(smoothstep(.43,.81,scintillation+.16*bloom),3.);
   vec3 plankton=kind==5.?vec3(.42,.19,1.):vec3(.02,.89,.94);
   radiance=plankton*(nocturne+.21*twilight)*(.96*foam+.48*patches*bloom+.19*crest);
 }
 if(kind==8.){
  // Polygonal halite plates separated by raised, powdery salt ridges.
  vec2 q=p*.152+texture2D(field,p*.003).rb*.23;
  vec2 cell=floor(q),local=fract(q);float nearest=4.,second=5.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 offset=vec2(i,j);vec2 sampleID=cell+offset;
   vec2 site=fract(sin(vec2(dot(sampleID,vec2(19.,37.)),dot(sampleID,vec2(7.,41.))))*5479.);
   vec2 diff=offset+.2+site*.6-local;float gap=dot(diff,diff);
   second=min(second,max(nearest,gap));nearest=min(nearest,gap);
  }
  float seam=exp(-abs(second-nearest)*29.)*(1.-smoothstep(120.,500.,dist));
  float crust=texture2D(field,p*.0012).b;
  float dry=smoothstep(.32,.63,crust);
  vec3 salt=mix(vec3(.74,.361,.34),vec3(1.,.88,.71),crust);
  vec3 still=texture2D(reflection,vec2(proj.x,1.-proj.y)+ripples*.007).rgb;
  color=mix(still,salt,.15+.68*dry)+vec3(.16,.29,.36)*seam;
  if(pulseCount>0)radiance+=vec3(.35,.83,1.)*callResponse(wp)*(.58+.23*dry+1.4*seam);
 }
 if(kind==1.){
  // The basin floor is dry. Two scales of wind ripples converge toward
  // the horizon instead of moving like the other planets' oceans.
  vec3 sand=texture2D(field,p*.0013).rgb;
  float phase=dot(p,vec2(.31,.89))+sand.r*11.;
  float dune=.5+.5*sin(.42*phase+sand.g*2.);
  float rill=sin(phase*9.+texture2D(field,p*.016).b*4.);
  if(pulseCount>0)radiance+=vec3(1.,.68,.21)*callResponse(wp)*(.69+.26*dune+.13*rill);
  color=mix(vec3(.62,.285,.136),vec3(.93,.61,.31),sand.b)*(.77+.24*dune+.085*rill*(1.-smoothstep(7.,86.,dist)));
 }
 if(kind==2.){
  vec3 ice=texture2D(field,p*.0027).rgb;
  float crack=abs(ice.r-.48+.22*(ice.g-.5));
  float plate=smoothstep(.007,.035,crack)*smoothstep(.42,.65,ice.b+.13*ice.g);
  float vein=exp(-crack*128.);
  color=mix(color,vec3(.45,.74,.9)*(.7+.48*ice.g),plate*.87);
  radiance=vec3(.07,.42,.61)*vein*(.23+.59*nocturne);
  if(pulseCount>0){
   float wave=callResponse(wp);
   vec3 glint=mix(vec3(.05,.68,1.),vec3(.26,1.,.81),plate);
   radiance+=wave*glint*(.71+.29*ice.g+1.48*vein);
  }
 }
 if(kind==3.){
   // A drifting raft of cooled lava plates. The distance between the
   // closest two cells gives a seam, warped at both raft and crack scale.
   vec3 flow=texture2D(field,p*.002+shift*.011+ripples*.012).rgb;
   vec2 tile=p*.153+flow.rb*.93+ripples*.19+shift*.29;
   vec2 cell=floor(tile),local=fract(tile);
   float nearest=4.,second=5.;
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
     vec2 neighbour=vec2(x,y);
     vec2 site=fract((cell+neighbour)*mat2(.4193,.5721,.7413,.2691));
     site=fract(site*vec2(19.15,31.72)*site.yx+site);
     vec2 delta=neighbour+.12+.76*site-local;
     float d=dot(delta,delta);
     second=min(second,max(nearest,d));nearest=min(nearest,d);
   }
   float width=.016+.043*flow.b;
   float gap=second-nearest;
   float crack=exp(-gap/width)*(1.-smoothstep(95.,415.,dist));
   float rock=texture2D(cliff,p*.115+shift*.1).r;
   float heatMask=flow.g+rock*.16+ripples.x*.17;
   float heat=smoothstep(.50,.81,heatMask);
   float channels=exp(-abs(flow.r-.5)*51.);
   heat=max(heat,max(channels*.87,crack));
   color=vec3(.092,.049,.043)*(.38+rock*1.25+flow.g);
   radiance=vec3(1.11,.115,.005)*heat+vec3(.85,.71,.097)*pow(heat,4.)+foam*vec3(.99,.53,.09);
   if(pulseCount>0)radiance+=vec3(1.,.79,.43)*callResponse(wp)*(.71+.39*heat+crack);
 }
 #endif
 vec3 lightUV=(lightSpace*vec4(wp,1.)).xyz*.5+.5;
 float margin=max(abs(lightUV.x-.5),abs(lightUV.y-.5));
 if(margin<.5){
  float occlusion=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    float z=texture2D(sunDepth,lightUV.xy+vec2(i,j)/1536.).r;
    occlusion+=step(z+.00048,lightUV.z);
  }
  color*=1.-occlusion*.047*(1.-smoothstep(.38,.5,margin));
 }
 // Apply time-of-day illumination to reflected and direct passes alike.
 vec3 balance=vec3(1.)-twilight*vec3(.02,.22,.32)-nocturne*vec3(.65,.50,.29);
 #ifdef RAY
 color*=mix(balance,vec3(1.),.65);
 #elif defined(SEA)
 if(kind!=3.)color*=mix(balance,vec3(1.),fresnel*.84);
 #else
 color*=balance;
 #endif
 if(kind==5.||kind==4.){
  float mist=texture2D(field,wp.xz*.00081+clock*.003).r;
  float layer=exp(-abs(wp.y-36.-mist*64.)*.022)*smoothstep(52.,680.,dist);
  color=mix(color,haze(),layer*(.21+mist*.41));
 }
 float shading=smoothstep(.24,.61,texture2D(field,wp.xz*.00014+clock*wind*.00086).g);
 color*=1.-storm*(.23+.19*shading);
 if(kind==3.){
   #ifndef SEA
    float shimmer=.88+.12*sin(wp.x*.051+wp.z*.17+clock*1.7);
    radiance+=vec3(.81,.14,.012)*exp(-max(0.,wp.y)*.043)*.78*shimmer;
   #endif
 }
 #if defined(GROUND) || defined(BRIDGE) || defined(DRIP) || defined(SPIRE) || defined(BOULDER) || defined(BENCH) || defined(SCREE) || defined(FOREST) || defined(PLANT) || defined(SEA) || defined(LANTERN) || defined(GEODE) || defined(RAY)
 if(kind==0.||kind==4.||kind==5.||kind==6.||kind==7.){
   float song=callResponse(wp);
   float touch=wake(wp);
   float nightLight=.095+.37*twilight+.87*nocturne;
   float surge=song+touch*.73;
   vec2 point=(wp.xz+wp.y*vec2(.75,.31))*.0028;
   vec3 regionNoise=texture2D(field,point).rgb;
   vec3 hue=bioColor(smoothstep(.18,.78,regionNoise.b));
   float breath=.65+.35*sin(clock*.84+wp.x*.036+wp.z*.017+regionNoise.b*4.);
   #if defined(GROUND) || defined(BRIDGE) || defined(DRIP) || defined(SPIRE) || defined(BOULDER) || defined(BENCH) || defined(SCREE)
    // Biocrust colonies follow damp cracks in the stone. Thin filaments
    // light up in sequence, interrupted by patches of bare rock.
    float growth=smoothstep(.41,.73,regionNoise.r)*(1.-smoothstep(85.,215.,wp.y));
    float fissure=texture2D(field,point*3.1+regionNoise.rg*.054).g;
    float lace=exp(-abs(fissure-.63)*91.);
    float spore=texture2D(field,point*12.).b;
    float threads=lace*.64+smoothstep(.74,.91,spore)*1.35;
    radiance+=hue*(growth*(.093+threads)*nightLight*breath+surge*(.081+threads*.86)*(.46+.54*growth));
   #elif defined(FOREST) || defined(PLANT)
    float tips=smoothstep(.45,.91,texture2D(field,point*5.).r);
    float leafGlow=smoothstep(.38,.83,regionNoise.g)*(.09+tips*.78);
    radiance+=hue*(leafGlow*nightLight*breath+surge*(.21+tips));
   #elif defined(SEA)
    float flecks=smoothstep(.33,.75,texture2D(field,point*8.+normal.xz*.013).g);
    radiance+=hue*(.17+flecks*.88)*(touch*.81+song*.82)*(.75+.25*nightLight);
   #else
    radiance+=hue*surge*(.31+.62*regionNoise.g);
   #endif
 }
 #endif
 #if defined(GROUND) || defined(BRIDGE) || defined(DRIP) || defined(SPIRE) || defined(BOULDER) || defined(BENCH) || defined(SCREE)
 // Mineral worlds carry the same wave across exposed rock and basin floors.
 if(pulseCount>0&&(kind==1.||kind==2.||kind==3.||kind==8.)){
   float wave=callResponse(wp);
   vec2 mineralUV=(wp.xz+vec2(.61,-.43)*wp.y)*.006;
   vec3 grain=texture2D(field,mineralUV).rgb;
   float seam=exp(-abs(grain.g-.49)*62.);
   vec3 glint=mix(vec3(.12,.48,1.),vec3(.18,1.,.86),grain.r);
   if(kind==1.)glint=vec3(1.,.68,.21);
   if(kind==3.)glint=vec3(1.,.79,.43);
   if(kind==8.)glint=vec3(.35,.83,1.);
   radiance+=wave*glint*(.65+.36*grain.b+1.16*seam);
 }
 #endif
 if(zone==3.){
   vec2 route=(wp.xz-entry)*vec2(1.,-1.);
   float enclosure=(1.-smoothstep(100.,175.,abs(route.x)))*smoothstep(30.,96.,route.y)*(1.-smoothstep(1020.,1110.,route.y));
   float sunwell=.31*exp(-abs(route.y-926.)*.033)+exp(-abs(route.y-309.)*.026)+exp(-abs(route.y-572.)*.024)+exp(-abs(route.y-806.)*.041);
   color*=1.-enclosure*(.38-.47*sunwell);
   color+=enclosure*vec3(.078,.081,.119)*(.45+1.3*sunwell);
 }
 color+=radiance;
 if(submerged>.5){gl_FragColor=vec4(submerge(wp,dir,color),1.);return;}
 vec3 fog=haze()+(1.-nocturne)*vec3(.25,.19,.11)*pow(max(0.,dot(dir,lightDir)),9.);
 if(kind==3.)fog+=vec3(.44,.068,.009)*exp(-abs(wp.y)*.006);
 color=mix(color,fog,1.-exp(-max(0.,dist-48.)*(.000425+storm*.00062)));
 gl_FragColor=vec4(cloudBank(color,dir,dist),1.);
}
#endif
