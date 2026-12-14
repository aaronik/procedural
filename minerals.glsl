// Red: stone albedo, green: displacement, blue: ambient occlusion.
// Blend the three projections in world space, avoiding UV seams on overhangs.
uniform sampler2D bedrock,strata;
vec3 triRock(sampler2D source,vec3 p,vec3 weights){
 return texture2D(source,p.zy).rgb*weights.x+texture2D(source,p.xz).rgb*weights.y+texture2D(source,p.xy).rgb*weights.z;
}
struct Outcrop {vec3 normal;float textureValue;float split;float mineral;float band;float cavity;};
Outcrop outcrop(vec3 p,vec3 n,float range){
 vec3 w=pow(abs(n),vec3(3.));w/=max(dot(w,vec3(1.)),.001);
 float side=1.-abs(n.y);
 vec3 tilt=vec3(p.x,p.y+p.x*.051+p.z*.026,p.z);
 vec3 scan=triRock(bedrock,tilt*vec3(.053,.071,.053),w);
 vec3 fracture=triRock(strata,tilt*vec3(.129,.211,.129),w);
 // Macro fold + two finer deformations in otherwise continuous bed lines.
 float fold=tilt.y+1.52*sin(p.x*.058+p.z*.047)+.62*sin(p.z*.184-p.x*.094);
 float height=fold+.29*(scan.g-.53)+.09*(fracture.g-.7);
 float lamina=sin(height*6.1+.53*sin(height*3.41));
 float ledge=sin(fold*.92+sin(fold*.4));
 float thin=(1.-smoothstep(.14,.77,fwidth(height)));
 float band=.57*ledge+.29*sin(height*2.45)+.14*lamina*thin;
 float split=1.-smoothstep(.37,.60,fracture.b);
 float mineral=exp(-abs(ledge+.34)*18.)*smoothstep(.39,.68,scan.g);
 float textureValue=.93+(scan.r-.425)*1.87+(fracture.r-.657)*1.61;
 float cavity=mix(.39,1.,smoothstep(.36,.92,scan.b*.51+fracture.b*.49));
 // Screen-space surface gradient of the measured displacement, independent
 // of the local tangent basis. Limit subpixel relief as the rock recedes.
 float displacement=.38*scan.g+.16*fracture.g+side*(.032*lamina*thin+.14*band);
 vec3 dx=dFdx(p),dy=dFdy(p),u=cross(dy,n),v=cross(n,dx);
 float determinant=dot(dx,u);
 vec3 gradient=(u*dFdx(displacement)+v*dFdy(displacement))*sign(determinant)/max(abs(determinant),.000001);
 float relief=(1.-smoothstep(76.,835.,range))*(kind==2.?.44:1.);
 vec3 rough=normalize(n-gradient*relief/(1.+length(gradient)*.56));
 return Outcrop(rough,textureValue,split,mineral,band,cavity);
}
vec3 lithology(vec3 color,Outcrop s,float slope,vec3 dir,vec3 pos){
 float band=s.band;
 vec3 deposit=vec3(.74,.66,.47);
 if(kind==1.){
   color=mix(color,mix(vec3(.36,.115,.067),vec3(.94,.575,.283),.51+.47*band),.63);
   deposit=vec3(1.,.76,.46);
 }else if(kind==2.){
   color=mix(color,vec3(.066,.43,.67),s.split*.51);
   deposit=vec3(.8,.99,1.);
 }else if(kind==3.){
   color*=vec3(.84,.81,.9);
   deposit=vec3(.43,.34,.28);
 }else if(kind==4.){
   deposit=vec3(.41,.65,.25);
 }else if(kind==5.){
   deposit=vec3(.81,.54,1.);
 }
 color=mix(color,deposit,s.mineral*.51);
 float light=clamp(dot(s.normal,normalize(lightDir-dir)),0.,1.);
 float gloss=pow(light,kind==2.?28.:51.);
 float damp=1.-smoothstep(.4,6.,pos.y);
 color*=s.textureValue*s.cavity*(1.+.17*band*slope)*(1.-.41*s.split);
 return color*(1.-.14*damp)+vec3(.86,.94,.99)*gloss*(.06+.32*damp+.19*s.mineral);
}
