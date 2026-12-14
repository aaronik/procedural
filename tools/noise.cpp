// clang++ -O3 tools/noise.cpp -o /tmp/noise && /tmp/noise | magick -size 4096x4096 -depth 8 rgb:- -quality 96 public/atlas.jpg
#include <cmath>
#include <cstdio>
#include <algorithm>
using namespace std;
float n(int x,int y,int s){unsigned i=(x&(s-1))*317411u+(y&(s-1))*194719u+s;i=(i^(i>>16))*0x45d9f3bu;i=(i^(i>>16))*0x45d9f3bu;return (i^(i>>16))/2147483648.f-1;}
float f(float u,float v,int s){u*=s;v*=s;int x=floor(u),y=floor(v);u-=x;v-=y;u=u*u*(3-2*u);v=v*v*(3-2*v);return (n(x,y,s)*(1-u)+n(x+1,y,s)*u)*(1-v)+(n(x,y+1,s)*(1-u)+n(x+1,y+1,s)*u)*v;}
void out(float x){putchar(max(0,min(255,int(x*255))));}
int main(){for(int y=0;y<4096;y++)for(int x=0;x<4096;x++){float u=x/4096.f,v=y/4096.f,a=0,b=0,c=0,w=1,r=1;for(int i=8;i<=4096;i*=2){float t=f(u,v,i);a+=w*t;b+=w*(.36f-abs(t))*r;c+=w*f(u+.37f,v+.63f,i);r=1-abs(t);w*=.68f;u+=.39*t/i;v+=.44*f(v,u,i)/i;}out(.5+a*.24);out(.5+b*.49);out(.5+c*.24);}}
