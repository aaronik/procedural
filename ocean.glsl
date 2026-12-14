uniform float submerged;
#if defined(CORAL) || defined(KELP) || defined(FISH)
varying vec4 tissueSea;
#if defined(VERT) && !defined(FISH)
attribute vec3 reef;
#endif
#endif
#ifdef VERT
#if defined(CORAL) || defined(KELP)
vec3 reefVertex(){
 vec4 bed=instanceMatrix[3];vec2 p=bed.xz+245.*floor((eye.xz-bed.xz)/245.+.5);
 float h=heightAt(p);
 float fertility=textureLod(field,p*.0011,0.).b;
 float size=min(bed.y,-h*.79)*smoothstep(.16,.54,fertility)*(1.-smoothstep(-4.,-1.,h));
 #ifdef KELP
 size*=smoothstep(16.,28.,distance(p,entry));
 #else
 size*=smoothstep(5.,9.,distance(p,entry));
 #endif
 vec3 v=mat3(instanceMatrix)*position*size;
 float current=sin(p.x*.12+p.y*.064-clock*1.4+position.y*2.8);
 #ifdef KELP
 v.x+=size*position.y*position.y*(.26*current+.18);
 #else
 v.z+=size*position.y*.033*current;
 #endif
 tissueSea=vec4(reef,bed.w);
 return vec3(p.x,h-.1*size,p.y)+v;
}
#endif
#ifdef FISH
vec3 fishVertex(){
 vec4 f=instanceMatrix[0];vec3 school=instanceMatrix[3].xyz;
 school.xz+=entry+324.*floor((eye.xz-entry-school.xz)/324.+.5);
 float a=clock*.36+f.w*1.71+f.y*.68;
 vec3 axis=vec3(cos(a),0.,sin(a));
 vec3 center=school+axis*(14.+f.z*10.)+vec3(0.,(f.y-.5)*10.+sin(a*2.4),0.);
 float floorY=heightAt(center.xz);
 if(f.w>6.&&floorY< -53.)center.y=mix(center.y,floorY+19.+f.y*11.,smoothstep(53.,110.,-floorY));
 center.y=max(floorY+3.,center.y);
 vec3 away=center-eye;float response=callResponse(center);
 center+=away/max(length(away),.1)*max(0.,9.-length(away))*.84;
 center.y+=response*2.7;
 vec3 fish=position*f.x*step(center.y,-2.);
 fish.x+=max(0.,fish.z)*sin(f.z*13.+clock*10.-position.z*2.)*.29;
 tissueSea=vec4(position.xy,position.z,fract(f.w*.613));
 return center+fish.x*axis+vec3(0.,fish.y,0.)+fish.z*vec3(axis.z,0.,-axis.x);
}
#endif
#else
vec3 waterFog(vec3 d){
 float deep=exp(min(0.,eye.y)*.012);
 vec3 blue=mix(vec3(.012,.068,.141),vec3(.035,.49,.54),deep);
 vec2 lens=d.xz/(.48+abs(d.y))+.1*eye.xz*.01;
 float beams=texture2D(field,lens*.15+clock*.0018).g;
 return blue*(.68+.61*max(0.,d.y))*(.79+.57*beams)*(1.-nocturne*.39);
}
vec3 submerge(vec3 p,vec3 d,vec3 color){
 float path=length(p-eye);
 vec2 q=p.xz+p.y*lightDir.xz;
 vec2 lens=texture2D(waves,q*.022+clock*.014).rg-.5;
 float rays=texture2D(field,q*.012+lens*.106+clock*.002).r;
 float glint=exp(-abs(rays-.52)*34.)*exp(min(0.,p.y)*.018);
 float down=exp(min(0.,p.y)*.013);
 color*=vec3(.85,1.02,1.09)*(.91+.34*down);
 color+=vec3(.09,.38,.4)*glint*(1.-.76*nocturne);
 return mix(color,waterFog(d),1.-exp(-path*.012));
}
#endif
