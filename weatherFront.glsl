uniform float rainFront, thunder;
// Integrate a bounded layer along the visible ray. Ray ends are clipped at the
// first opaque surface, so a bank hangs between the pilot and distant terrain.
vec3 cloudBank(vec3 color,vec3 ray,float range){
 if(zone==3.||submerged>.5||mirrorPass>.5||kind==8.||kind==1.)return color;
 float altitude=(kind==6.?271.:kind==4.?132.:84.)+zone*36.;
 float thickness=kind==6.?107.:59.;
 float a=(altitude-thickness-eye.y)/(abs(ray.y)<.0001?.0001:ray.y);
 float b=(altitude+thickness-eye.y)/(abs(ray.y)<.0001?.0001:ray.y);
 float nearD=max(0.,min(a,b)),farD=min(min(1800.,range),max(a,b));
 if(nearD>=farD)return color;
 float stepD=(farD-nearD)/9.;
 float optical=0.,sunward=0.;
 vec2 drift=vec2(.00094,-.00037)*clock*(.43+wind);
 for(int j=0;j<9;j++){
   vec3 p=eye+ray*(nearD+(float(j)+.5)*stepD);
   vec2 q=p.xz*.00031+drift+vec2(seed,0.);
   vec3 m=textureLod(field,q,3.).rgb;
   float h=(p.y-altitude)/thickness;
   float shape=1.-smoothstep(.04,.96,abs(h+(m.g-.5)*.68));
   float folds=textureLod(field,q*3.5+vec2(h*.007)+m.rb*.05,2.3).b;
   float density=shape*smoothstep(.36,.76,m.r*.64+.36*folds+.16*rainFront);
   optical+=density;sunward+=density*max(0.,h+.25);
 }
 float weight=1.-exp(-stepD*optical*(kind==6.?.0029:.00186));
 vec3 mist=haze()*(.68+sunward/(optical+.01)*.61)+vec3(.22,.18,.11)*pow(max(0.,dot(ray,lightDir)),6.)*(1.-nocturne);
 mist+=thunder*vec3(.24,.32,.5);
 return mix(color,mist,weight*(.39+rainFront*.57));
}
vec3 skyWeather(vec3 color,vec3 d){
 if(zone==3.||kind==8.||kind==1.)return color;
 if(kind==4.||kind==6.||kind==0.||kind==7.){
   float sunAngle=acos(clamp(dot(d,-lightDir),-1.,1.));
   vec3 widths=(sunAngle-vec3(.739,.721,.7))/.019;
   vec3 arc=exp(-widths*widths);
   color+=arc*(.095+.35*rainFront)*(1.-nocturne)*smoothstep(.016,.116,d.y);
 }
 if(thunder>.001){
   float phase=floor(journey/27.);
   vec3 focus=normalize(vec3(.54*sin(phase*4.4+seed*6.),.19,-1.));
   float strike=d.x-focus.x+.064*(d.y-focus.y)+.012*sin(d.y*81.)+.006*sin(d.y*163.)+.003*sin(d.y*391.);
   float branch=abs(strike-(d.y-.24)*.37+.009*sin(d.y*196.));
   float fork=exp(-375.*branch)*smoothstep(.13,.24,d.y)*(1.-smoothstep(.22,.26,d.y));
   float spark=exp(-720.*abs(strike))+.38*fork;
   float fade=smoothstep(.005,.09,d.y)*(1.-smoothstep(.29,.48,d.y))*smoothstep(.3,.85,dot(d,focus));
   float light=exp(-length(d-focus)*6.)*.46;
   color+=vec3(.59,.74,1.)*thunder*(light+spark*fade*1.57);
 }
 return color;
}
