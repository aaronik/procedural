uniform sampler2D atlas,cloud,rock,sky,moon;
uniform vec3 ocean,coast,low,high,air;
uniform float g,seed,time,water,weather,zoom,spin,tilt,mini,aspect,kind;
uniform vec2 center;
varying vec2 uv0;
const vec3 sun=vec3(-.736,.535,.415);
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 sphere(vec3 p){return vec2(atan(p.x,p.z)*.159155,asin(clamp(p.y,-1.,1.))*.31831)+.5;}
vec3 stars(vec2 p,float count,float k){
 vec2 q=p*count;float h=hash(floor(q));vec2 local=fract(q)-.5+.57*(vec2(hash(floor(q)+27.),hash(floor(q)+11.))-.5);float d=length(local);
 return smoothstep(.93,1.,h)*mix(vec3(.54,.76,1.),vec3(1.,.84,.7),hash(floor(q)+.7))*(exp(-d*d*1180./k)+.16*exp(-d*d*90.));}
vec3 space(vec2 p){
 vec2 q=rot(-.52)*p+vec2(.42,.22)+seed*.007;
 vec3 a=texture2D(atlas,q*.55).rgb;
 vec3 b=texture2D(atlas,q*1.8+a.rg*.06).rgb;
 vec3 c=texture2D(atlas,q*5.7+b.rg*.014).rgb;
 float band=exp(-abs(q.y-.46+.26*(a.r-.5)+.11*(b.r-.5)+.041*(c.g-.5))*8.);
 float dust=pow(max(.0,a.b*.75+b.g*.48+c.r*.32-.44),2.)*band;
 vec3 col=vec3(.009,.017,.038)+vec3(.015,.042,.085)*band+mix(vec3(.22,.42,.68),vec3(.69,.33,.18),smoothstep(.41,.85,b.r))*dust*1.52;
 col+=texture2D(sky,q*vec2(.43,.86)+.19).rgb*1.25;
 col+=stars(p,115.,16.)*.99+stars(p,52.,5.)+stars(p,20.,1.4)*1.4;
 return col;
}
vec3 satellite(vec2 p,vec3 bg){float d=length(p);if(d>1.)return bg;vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));float c=texture2D(moon,sphere(n)+seed*.3).r;return vec3(.022,.031,.055)+pow(max(dot(n,sun),0.),.63)*vec3(.96,.89,.84)*c*c*1.38;}
// Intersection with a tilted equatorial debris disk, in planet radii.
vec4 rings(vec3 nearest,vec3 view,float front,float maxDepth){
 if(kind!=2.&&kind!=5.)return vec4(0.);
 vec3 axis=normalize(vec3(kind==2.?-.31:.45,1.,.22+.29*seed));
 float denom=dot(axis,view);
 if(abs(denom)<.001)return vec4(0.);
 float t=-dot(nearest,axis)/denom;
 if(t<front||t>maxDepth)return vec4(0.);
 vec3 point=nearest+view*t;
 float r=length(point);
 if(r<1.22||r>1.95)return vec4(0.);
 float broad=texture2D(atlas,vec2(r*.65,seed)).r;
 float grains=texture2D(atlas,vec2(r*3.6,seed)).g;
 float opacity=(.33+.43*broad+.21*grains)*smoothstep(1.22,1.32,r)*(1.-smoothstep(1.74,1.95,r));
 opacity*=.14+.86*smoothstep(.016,.033,abs(r-1.641));
 float shade=dot(point,sun)<0.?smoothstep(.94,1.08,length(cross(point,sun))):1.;
 vec3 rockColor=mix(high,vec3(.94,.85,.72),.43)*(.28+.58*broad+.38*grains)*(.13+.87*shade);
 return vec4(rockColor,opacity);
}
vec3 surface(vec3 n,vec3 viewer){
 vec3 p=n;p.yz=rot(tilt)*p.yz;p.xz=rot(spin)*p.xz;
 vec2 u=sphere(p);u.x+=seed;vec2 q=u*vec2(2.,1.);
 vec3 a=texture2D(atlas,q*.5).rgb;
 vec3 b=texture2D(atlas,q*1.5+.15*a.rb).rgb;
 vec3 c=texture2D(atlas,q*5.+.11*b.br).rgb;
 vec3 f=texture2D(atlas,q*17.+.08*c.gb).rgb;
 float m=texture2D(rock,u*vec2(2.,2.)+.08*b.rb).r;
 float h=dot(vec4(a.r,b.b,c.r,f.r)-.5,vec4(.72,.4,.17,.068))+.5+(m-.4)*.082;
 float rugged=b.g*.55+c.g*.3+.15*f.g;
 float land=smoothstep(water-.002,water+.002,h);
 float elev=(h-water)+rugged*.38;
 if(kind==1.)elev-=.19;
 float ice=smoothstep(.81,.93,abs(p.y)+.34*(a.b-.5)+.15*(c.r-.5)+.16*elev);
 float shore=exp(-abs(h-water)*19.);
 vec3 sea=mix(ocean,coast,shore*(.46+c.b*.95));
 vec3 dirt=mix(low,high,smoothstep(.17,.57,elev+.18*(a.b-.5)));
 dirt=mix(dirt,high,.36*shore);dirt*=.55+.64*m+.2*c.g+.26*f.r;
 float snow=smoothstep(.51,.65,elev+.14*(c.r-.5)+.17*(f.g-.5));
 if(kind==3.||kind==1.)snow=0.;
 dirt=mix(dirt,vec3(.88,.91,.94),snow);
 vec3 color=mix(mix(sea,dirt,land),vec3(.78,.86,.93),ice*((kind==3.||kind==1.)?0.:1.));
 float height=(rugged*.32+h*.65+.09*f.g+.035*m)*max(ice,land);
 float slope=clamp((dFdy(height)-dFdx(height))*14.,-.58,.48);
 float light=dot(n,sun);
 float lit=pow(max(.0,light+.095),.64);
 vec2 wind=u+vec2(time*.00022,.0);
 if(kind==4.||kind==0.){
  vec2 vortex=wind-vec2(.46+seed,.57);vortex.x*=2.;
  float rad=length(vortex);
  vortex=rot(3.9*exp(-rad*12.))*vortex;
  wind=vec2(.46+seed,.57)+vortex*vec2(.5,1.);
 }
 float vapor=texture2D(cloud,wind).r;
 float cirrus=texture2D(cloud,wind*2.+a.rb*.035).r;
 float shadow=texture2D(cloud,wind+vec2(-.0014,.0019)).r;
 float clouds=clamp((vapor*1.47+cirrus*.34-.225)*weather,0.,1.);
 float relief=clamp((vapor-shadow)*.48,-.27,.23);
 float glint=pow(max(0.,dot(n,normalize(sun+viewer))),63.);
 color=color*(1.+slope)*(1.-.44*shadow*weather)+vec3(1.,.89,.72)*glint*(.52+.34*(f.r-.5))*(1.-land);
 color=mix(color,vec3(.99,1.,1.)*(.95+relief),clouds);
 color=color*(lit+.016)+vec3(.002,.005,.017)+air*.17*pow(max(0.,1.-dot(n,viewer)),3.);
 // Night-side features tie each globe to the environments below.
 float dark=1.-smoothstep(-.26,.21,light);
 float fracture=exp(-abs(c.g-.61)*92.)*smoothstep(.37,.65,b.g);
 if(kind==3.){
   float lava=max(1.-land,fracture*.87);
   color+=mix(vec3(1.,.136,.015),vec3(1.,.72,.13),f.g*f.g)*lava*(.78+.35*f.r);
   color+=vec3(.25,.041,.007)*exp(-abs(h-water)*26.);
 }
 if(kind==2.||kind==5.){
   float pole=abs(p.y)+.031*sin(atan(p.x,p.z)*9.+time*.07)+.052*(b.r-.5);
   float curtain=exp(-abs(pole-.796)*65.)+.18*exp(-abs(pole-.785)*16.);
   vec3 glow=kind==2.?vec3(.08,.83,.61):vec3(.55,.16,.88);
   color+=dark*glow*curtain*(.24+.63*c.r)*(.33+.64*n.z*n.z);
 }
 if(kind==4.||kind==0.){
  float shoreLight=exp(-abs(h-water)*91.);
  float bloom=shoreLight*(.21+.57*smoothstep(.46,.69,f.b));
  color+=dark*mix(vec3(.034,.69,.84),vec3(.77,.44,.16),kind*.19)*bloom*(1.-clouds);
 }
 if(kind==6.)color+=air*(.14+.14*cirrus)*lit*(1.-land);
 if(kind==7.)color+=vec3(.015,.47,.58)*exp(-abs(h-water)*20.)*(.29+dark)*(.37+f.g);
 if(kind==8.)color=mix(color,vec3(1.,.86,.74)*lit,smoothstep(.48,.56,h)*.58);
 if(kind==1.){
  float sand=sin(41.*m+2.*a.g+15.*h+24.*p.y);
  color*=1.+.078*sand*land;
 }
 float rim=max(0.,1.-dot(n,viewer));
 color+=air*(.085+.46*pow(rim,2.*sqrt(g))+.65*pow(rim,6.))*smoothstep(-.35,.8,light);
 color+=vec3(.96,.44,.18)*pow(1.-abs(light),9.)*.055*(.35+clouds);
 // A gentle highlight roll-off retains the glacier detail near the sun.
 vec3 excess=max(vec3(0.),color-.76);
 return min(color,vec3(.76))+excess/(1.+excess*3.94);
}
#ifdef DEEP
uniform mat3 viewBasis;
uniform vec3 delta;
uniform float radius;
uniform float satellitePass;
void main(){
 vec3 ray=normalize(viewBasis*vec3((uv0-.5)*vec2(aspect,1.),-.81));
 if(radius==0.){
  vec2 s=sphere(ray);vec3 color=space(s*vec2(5.,2.5));
  float r=distance(ray,sun);color+=vec3(1.,.83,.67)*(.014/(r+.001)+.41*exp(-r*9.));
  gl_FragColor=vec4(color,1.);return;
 }
 float b=dot(delta,ray);if(b<=0.)discard;
 vec3 diff=(ray*b-delta)/radius;float d=length(diff);
 if(d>1.96)discard;
 if(satellitePass>.5){
  if(d>1.)discard;
  vec3 stone=diff-ray*sqrt(max(0.,1.-d*d));
  vec3 s=stone;s.xz=rot(spin)*s.xz;
  float albedo=texture2D(moon,sphere(s)+vec2(seed,0.)).r;
  float sunlit=pow(max(0.,dot(stone,sun)),.67);
  gl_FragColor=vec4(vec3(.015,.021,.037)+air*.027+mix(high,vec3(.95,.89,.82),.81)*sunlit*albedo*albedo*1.6,1.);return;
 }
 vec4 band=rings(diff,-ray,d>1.?-2.:sqrt(max(0.,1.-d*d)),b/radius);
 if(d>1.35){if(band.a==0.)discard;gl_FragColor=band;return;}
 if(d>1.){
 float alpha=.74*exp(-42.*(d-1.)*g)+.09*exp(-10.*(d-1.));
 gl_FragColor=vec4(mix(air*(.23+max(0.,dot(diff,sun))),band.rgb,band.a),max(band.a,alpha));return;
 }
 vec3 n=diff-ray*sqrt(max(0.,1.-d*d));
 gl_FragColor=vec4(mix(surface(n,-ray),band.rgb,band.a),1.);
}
#else
void main(){
 vec2 pos=(uv0-center)*vec2(aspect,1.);vec2 p=pos/zoom;float d=length(p);
 vec3 col=vec3(0.);
 if(d<=1.)col=surface(vec3(p,sqrt(max(0.,1.-d*d))),vec3(0,0,1));
 else if(mini<.5){
 vec2 s=pos+vec2(.025*spin,.03*tilt);col=space(s);
 col=satellite((pos-vec2(-.755+.039*sin(time*.021),.226+.036*cos(time*.021)))/ .061,col);
 col=satellite((pos-vec2(.49+.052*cos(time*.03),.27+.041*sin(time*.03)))/ .023,col);
 float l=max(0.,dot(p/d,sun.xy));
 col+=air*(.62*exp(-(d-1.)*100.*g)+.17*exp(-(d-1.)*13.)+.07*exp(-(d-1.)*4.))*(.135+l);
 }
 if(mini<.5){
 vec4 band=rings(vec3(p,0.),vec3(0,0,1),d>1.?-2.:sqrt(max(0.,1.-d*d)),3.);
 col=mix(col,band.rgb,band.a);
 vec2 v=pos-vec2(-.815,.587)*zoom;float r=length(v);
 col+=vec3(1.,.82,.59)*(.008/(r+.001)+.34*exp(-r*14.)+.33*exp(-abs(v.y)*440.-abs(v.x)*6.));
 col+=vec3(.68,.85,1.)*.13*exp(-abs(v.y)*90.-abs(v.x)*4.);
 col*=1.-.35*dot(uv0-.5,uv0-.5);
 }
 gl_FragColor=vec4(col,1.);
}

#endif
