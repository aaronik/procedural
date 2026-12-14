// The sky is evaluated in world directions, both above and below the water
// plane, so celestial features appear in the same place in reflections.
uniform sampler2D sky;
vec3 haze(){
 vec3 day=vec3(.51,.505,.48)+air*.48-storm*vec3(.23,.21,.18);
 vec3 dusk=mix(vec3(.89,.42,.25),air,.22)*(1.-storm*.24);
 vec3 night=vec3(.047,.082,.165)+air*.142;
 return day*(1.-twilight-nocturne)+dusk*twilight+night*nocturne;
}
vec3 starfield(vec3 d){
 vec2 lookup=vec2(atan(d.z,d.x)*.159155,asin(clamp(d.y,-1.,1.))*.31831);
 vec3 stars=texture2D(sky,lookup+vec2(seed,.39)).rgb;
 // A second, brighter layer of stars. Wrap longitude at the azimuth seam.
 vec2 grid=(lookup+.5)*vec2(1120.,560.);
 vec2 cell=floor(grid);
 vec3 h=fract(cell.xyx*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
 float dist=length(fract(grid)-.5+(h.xy-.5)*.65);
 return stars*1.54+mix(vec3(.48,.77,1.),vec3(1.,.82,.67),h.x)*smoothstep(.945,1.,h.z)*exp(-dist*dist*190.);
}
vec3 moonLight(vec3 d,vec3 center,float radius,float shift){
 vec3 axis=normalize(center);float dist=length(d-axis)/radius;
 if(dist>1.)return vec3(0.);
 vec3 east=normalize(cross(axis,vec3(0.,1.,0.)));
 vec2 m=vec2(dot(d,east),dot(d,cross(east,axis)))/radius;
 float z=sqrt(max(.0,1.-dot(m,m)));
 vec3 n=m.x*east+m.y*cross(east,axis)-z*axis;
 float light=pow(max(0.,dot(n,lightDir)),.64);
 float albedo=texture2D(moon,vec2(atan(m.x,z)*.159155+shift,asin(m.y)*.31831+.5)).r;
 vec3 tint=mix(vec3(1.,.85,.68),vec3(.73,.88,1.),shift);
 return tint*(.07+.94*light)*albedo*(.6+.9*nocturne+.37*twilight)*(1.-smoothstep(.98,1.,dist));
}
// The arc of a ring system from a latitude below the ring plane. Use the
// same density bands and gap radii as the orbital disk.
vec3 ringLight(vec3 d){
 float side=kind==2.?1.:-1.;
 vec3 pole=normalize(vec3(.84*side,.34+zone*.023,.42));
 float denom=dot(pole,d);if(denom>=-.001)return vec3(0.);
 vec3 point=vec3(0.,1.,0.)-d*pole.y/denom;
 float r=length(point);
 if(r<=1.22||r>=1.95)return vec3(0.);
 float broad=texture2D(field,vec2(r*.65,seed)).r;
 float grains=texture2D(field,vec2(r*3.6,seed)).g;
 float fine=.05*sin(312.*r)+.025*sin(740.*r);
 float band=(.28+.5*broad+.27*grains+fine)*smoothstep(1.22,1.32,r)*(1.-smoothstep(1.74,1.95,r));
 band*=.085+.915*smoothstep(.016,.033,abs(r-1.641));
 return mix(high,vec3(.94,.85,.72),.43)*band*(.36+.39*nocturne+.22*twilight);
}
vec3 curtains(vec3 d){
 // Multiple folded curtains with finer striations along their vertical axes.
 float az=atan(d.x,-d.z);vec3 result=vec3(0.);
 for(int i=0;i<3;i++){
  float f=float(i),phase=clock*(.052+f*.009)+f*4.7+seed*9.;
  float arc=sin(az*3.+phase)*.081+sin(az*7.-phase*.67)*.042;
  float strand=az+.08*sin(az*5.+phase)+.034*cos(az*17.-phase*.7);
  float bottom=.14+.094*f+arc+.013*cos(strand*46.+phase);
  float h=d.y-bottom;
  float silk=texture2D(field,vec2(strand*.78+phase*.015,.2*f+clock*.001)).g;
  float ray=smoothstep(-.03,.018,h)*exp(-max(h,0.)*9.5)*(.2+.9*silk*silk);
  vec3 tint=mix(vec3(.06,.96,.66),vec3(.44,.16,1.),smoothstep(.0,.22,h)+.12*f);
  if(kind==5.)tint=tint.bgr;
  result+=tint*ray*(.6+.4*sin(az*4.+phase));
 }
 return result;
}
vec3 heavens(vec3 d){
 float glow=clamp(dot(d,lightDir),0.,1.);
 float altitude=pow(max(0.,d.y),.42);
 vec3 zenith=air*vec3(.29,.5,.72);
 zenith=mix(zenith,vec3(.13,.11,.29)+air*.19,twilight);
 zenith=mix(zenith,vec3(.008,.016,.053),nocturne);
 vec3 color=mix(haze(),zenith,altitude);
 vec3 beyond=vec3(0.);
 if(nocturne>.001)beyond+=starfield(d)*nocturne;
 if(kind==2.||kind==5.){
   beyond+=ringLight(d);
   if(nocturne+twilight>.001)beyond+=curtains(d)*(1.22*nocturne+.33*twilight);
 }
 beyond+=moonLight(d,vec3(.53+.09*zone,.31,-1.),kind==1.?.148:.094,seed);
 if(kind==1.||kind==4.)beyond+=moonLight(d,vec3(.31,.39,-1.),.041,.86);
 color+=beyond*smoothstep(.012,.19,d.y);
 // Two independently advected cloud decks, warm forward scattering at dusk.
 vec2 q=d.xz/(max(.01,d.y)+.09)*.077+vec2(seed+clock*.0019*wind,.41);
 float vapor=texture2D(cloud,q).r;
 float front=texture2D(field,q*.59+vec2(clock*.002,seed)).g;
 float fluff=texture2D(field,q*3.).g;
 float silver=texture2D(cloud,q+.001).r;
 float density=vapor+storm*(.25+front*.55)+.21*fluff;
 float clouds=smoothstep(.24,.85,density)*smoothstep(.0,.24,d.y)*(1.-.64*nocturne-.25*twilight);
 vec3 lit=vec3(.91,.90,.88)-storm*(.47+.27*front)+.38*(vapor-silver);
 lit=mix(lit,vec3(.36,.19,.25)+vec3(.66,.31,.084)*glow*glow*(1.25-vapor),twilight);
 lit=mix(lit,vec3(.104,.154,.246)*(.53+vapor),nocturne);
 color=mix(color,lit,clouds);
 if(kind==3.){
   color*=vec3(.82,.57,.51);
   float underlight=exp(-abs(d.y)*5.4)*(.55+.45*front);
   color+=vec3(.75,.134,.021)*underlight*(.37+.63*nocturne);
 }
 if(kind==2.)color*=vec3(.69,.87,.99);
 if(kind==5.)color+=(1.-nocturne)*vec3(.28,.09,.17)*smoothstep(.15,.8,d.y);
 vec3 solar=mix(vec3(1.,.85,.57),vec3(1.,.52,.16),twilight);
 float halo=.22*pow(glow,7.)+.31*pow(glow,86.)+.48*pow(glow,810.);
 color+=(1.-.77*storm)*(1.-nocturne)*solar*(halo+1.7*smoothstep(.99961,.99973,glow));
 return color;
}
