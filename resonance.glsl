uniform vec4 trail[10];
float callResponse(vec3 p){
 float strength=0.;
 for(int i=0;i<pulseCount;i++){
  vec4 wave=pulses[i];
  float age=clock-wave.w;
  if(age>6.5)break;
  float t=length(p-wave.xyz)-age*108.;
  if(abs(t)>360.)continue;
  // Keep a crisp crest on rapid taps. Overlapping waves don't multiply
  // displacement or blow out highlights, and every wave retains its echo.
  float front=exp(-abs(t)*(pulseCount>1?.15:.054));
  float reply=.53*exp(-abs(t+58.)*.024);
  strength=max(strength,(front+reply)*(1.-smoothstep(3.6,6.5,age)));
 }
 return strength;
}
float wake(vec3 p){
 if(distance(p,eye)>530.)return 0.;
 float signal=0.;
 vec3 last=trail[0].xyz;
 for(int i=1;i<10;i++){
  float age=clock-trail[i].w;
  if(age>3.45)break;
  vec3 segment=trail[i].xyz-last;
  float u=clamp(dot(p-last,segment)/max(.01,dot(segment,segment)),0.,1.);
  float d=distance(p,last+segment*u);
  float reach=13.+age*9.;
  signal=max(signal,(1.-smoothstep(0.,reach,d))*(1.-smoothstep(.03,3.45,age)));
  last=trail[i].xyz;
 }
 return signal;
}
vec3 bioColor(float variation){
 if(kind==0.)return mix(vec3(.012,.19,1.),vec3(.045,1.,.87),variation);
 if(kind==4.)return mix(vec3(.056,1.,.61),vec3(.76,1.,.19),variation);
 return mix(vec3(.94,.094,.84),vec3(.19,.57,1.),variation);
}
