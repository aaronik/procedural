#ifdef NATIVE
uniform vec3 enamel,back,sail,trim;
uniform float speed,mark,accent,displayMode;
varying vec4 markings;
varying vec3 skinPoint;
varying float answer,lifePhase,nativeFocus;
#ifdef VERT
attribute vec4 joint,trait;
mat2 hinge(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 nativePosition(){
 vec4 center=instanceMatrix[3];
 markings=trait;skinPoint=position;
 float seed=center.w;
 nativeFocus=0.;
 float call=0.;
 #ifndef PLATE
 if(focusLife.w>0.&&distance(center.xyz,focusLife.xyz)<.92*focusLife.w)nativeFocus=1.;
 call=reaction(center.xyz,vec4(-.14,.16,.26,1.86));
 #endif
 float nearby=1.-smoothstep(4.,31.,distance(center.xyz,eye));
 answer=displayMode>.5?0.:max(max(call,nearby*.54),instanceMatrix[0].w);
 float t=journey*speed+seed*29.;lifePhase=t;
 vec3 p=position-joint.xyz;
 if(joint.w==1.){
   float beat=sin(t+abs(trait.w)*1.63-.81*trait.y);
   p.yz=hinge(-sign(trait.w)*(.14+beat*(.54+.22*answer)))*p.yz;
 }else if(joint.w==2.){
   p.y+=sin(t*.68+trait.w-p.x*4.)*.087*abs(p.x);
   p.z+=sin(t+trait.w+3.6*p.x)*.13*abs(p.x);
 }else if(joint.w==3.){
   float stepPhase=(displayMode>.5?t:instanceMatrix[1].w)+trait.w;
   p.xy=hinge(.25*sin(stepPhase))*p.xy;
   p.y+=max(0.,cos(stepPhase))*.093*max(0.,-p.y);
 }else if(joint.w==4.){
   float wave=.072*sin(t+trait.w*.72);
   p.xz*=1.+wave+answer*.47;
   p.y+=wave*.44+answer*.08;
 }else if(joint.w==5.){
   p.z+=.153*sin(t-9.*trait.w);
   p.y+=.088*cos(t*.61-11.*trait.w);
 }else if(joint.w==6.){
   p.xz=hinge(t*.75)*p.xz;
 }
 return mat3(instanceMatrix)*(joint.xyz+p)+center.xyz;
}
#else
void shadeNative(vec3 dir,out vec3 base,out vec3 emission){
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float t=markings.y,v=markings.z,part=markings.x;
 float facing=clamp(abs(dot(n,dir)),0.,1.);
 float rim=pow(1.-facing,2.7);
 float light=.44+.56*max(dot(n,lightDir),0.)+.18*max(0.,n.y);
 float gloss=pow(clamp(dot(reflect(dir,n),lightDir),0.,1.),24.);
 // Three scales of contour-following bands, iridescence and ocelli.
 float cells=sin(31.416*v+sin(12.*t)*2.+mark)*cos(28.*t+accent);
 float dots=smoothstep(.67,.86,cells);
 float stripe=pow(.5+.5*sin((9.+mark)*skinPoint.x+4.*cos(skinPoint.z*13.)+skinPoint.y*11.),6.);
 float lace=pow(.5+.5*cos(v*62.832+2.8*sin(t*9.)),14.);
 float flash=.5+.5*cos(t*9.2-lifePhase*.98+mark);
 float pulseGlow=.12+.56*nocturne+.34*twilight+answer*1.5;
 vec3 lum=mix(sail,trim,.31+.29*sin(3.9*t+accent+rim));
 base=mix(enamel,back,.48+.35*stripe+.23*facing);
 emission=vec3(0.);
 if(part<.5){base=enamel;emission=.24*dots*trim;}
 else if(part<1.5){base=mix(back,sail,.26*stripe);emission=lum*(.58*dots+.27*stripe+rim*.34);}
 else if(part<2.5){base=mix(back,sail,.12+.35*v+.22*rim);emission=lum*(.16+.47*lace+.33*stripe+.58*rim);}
 else if(part<3.5){base=sail;emission=sail*(.45+.78*flash);}
 else if(part<4.5){base=trim;emission=trim*(.39+flash*.58);}
 else if(part<5.5){base=trim;emission=mix(trim,vec3(1.),.34)*1.76;}
 else if(part<6.5){base=mix(trim,vec3(.98,.94,.82),.68);emission=lum*.23*stripe;}
 else{base=mix(enamel,back,.87);emission=lum*stripe*.41;}
 base=base*light+gloss*vec3(.47,.53,.54)+rim*.16*lum;
 emission=emission*(.37+pulseGlow)*(.79+.34*flash)+lum*(.06+.16*rim+.22*answer);
}
#endif
#endif
