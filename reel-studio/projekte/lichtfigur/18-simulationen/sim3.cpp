// Drei Simulationen: g++ -O3 -march=native -ffast-math -w sim3.cpp -o sim3
// ./sim3 <ringe|takt|faden> info [seed]   -> Ereignisse als JSON   [Zeit, Art, Wert, Pan]
// ./sim3 <...> raw f0 f1 [schritt]        -> rgb24 1080x1920, 60 B/s
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstring>
#include <vector>
#include <algorithm>
using namespace std;typedef float F;
const int W=1080,H=1920,FPS=60,SUB=8;const F PI=3.14159265f,CX=540,CY=1000;
static unsigned sd=1;F rnd(){sd=sd*1664525u+1013904223u;return (sd>>8)/16777216.f;}
F sm(F a,F b,F x){x=min(1.f,max(0.f,(x-a)/(b-a)));return x*x*(3-2*x);}
F wrap(F a){while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;}
struct E_{F t;int k;F v,p;};vector<E_> ev;           // k: 0 Prall, 1 Bruch/Ton, 2 Finale
struct D{F x,y,vx,vy,s,l;F c[3];};vector<D> deb;
struct T3{F r,g,b;};
T3 hue(F h,F s=1){h=h-floor(h);F q[3];for(int i=0;i<3;i++){F x=.5f+.5f*cos(2*PI*(h-i/3.f));q[i]=(1-s)+s*x*x*1.25f;}return{q[0],q[1],q[2]};}
// ---- Bild
static vector<F> im(W*H*3),bl,b2,pr,pa;
inline void ad(int x,int y,T3 c,F a){if(x<0||y<0||x>=W||y>=H)return;F*p=&im[(y*W+x)*3];p[0]+=c.r*a;p[1]+=c.g*a;p[2]+=c.b*a;}
void ball(F x,F y,F r,T3 c,F fl,F al,bool deck=true){x+=CX;y+=CY;int m=r+2;for(int j=y-m;j<=y+m+1;j++)for(int i=x-m;i<=x+m+1;i++){F dx=i-x,dy=j-y,d=sqrt(dx*dx+dy*dy),a=min(1.f,max(0.f,r-d+.5f))*al;if(a<=0||i<0||j<0||i>=W||j>=H)continue;F q=d/r,sh=1.12f-.6f*q*q,hx=dx+r*.32f,hy=dy+r*.34f,h=exp(-(hx*hx+hy*hy)/(r*r*.075f))*.8f;F e=1+1.4f*fl;if(deck){F*p=&im[(j*W+i)*3];for(int k=0;k<3;k++)p[k]*=1-a;}ad(i,j,{(c.r*sh+h)*e,(c.g*sh+h)*e,(c.b*sh+h)*e},a);}}
void line(F x0,F y0,F x1,F y1,F w,T3 c,F a){x0+=CX;x1+=CX;y0+=CY;y1+=CY;F dx=x1-x0,dy=y1-y0;bool st=fabs(dy)>fabs(dx);if(st){swap(x0,y0);swap(x1,y1);swap(dx,dy);}if(x0>x1){swap(x0,x1);swap(y0,y1);dx=-dx;dy=-dy;}F s=dx>1e-3?dy/dx:0,n=1/sqrt(1+s*s);for(int i=ceil(x0);i<=x1;i++){F y=y0+(i-x0)*s;int m=w/2/n+2;for(int j=floor(y)-m;j<=y+m+1;j++){F k=min(1.f,max(0.f,w/2-(F)fabs(j-y)*n+.5f));if(k>0){if(st)ad(j,i,c,k*a);else ad(i,j,c,k*a);}}}}
void ringfull(F R,F w,T3 c,F a){int y0=max(0.f,CY-R-9),y1=min(H-1.f,CY+R+9);for(int y=y0;y<=y1;y++)for(int x=max(0.f,CX-R-9);x<min((F)W,CX+R+9);x++){F k=min(1.f,max(0.f,w/2-(F)fabs(pr[y*W+x]-R)+.5f));if(k>0)ad(x,y,c,k*a);}}
void bloom(int s,F sig,F amt){int w=W/s,h=H/s;bl.assign(w*h*3,0);for(int y=0;y<h*s;y++)for(int x=0;x<w*s;x++)for(int c=0;c<3;c++)bl[(y/s*w+x/s)*3+c]+=min(3.f,im[(y*W+x)*3+c])/(s*s);
 int r=sig*2.6f;vector<F> k(2*r+1);F su=0;for(int i=-r;i<=r;i++)su+=k[i+r]=exp(-i*i/(2*sig*sig));for(F&v:k)v/=su;b2.assign(w*h*3,0);
 for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int i=max(-r,-x);i<=min(r,w-1-x);i++)for(int c=0;c<3;c++)b2[(y*w+x)*3+c]+=bl[(y*w+x+i)*3+c]*k[i+r];
 fill(bl.begin(),bl.end(),0);for(int y=0;y<h;y++)for(int i=max(-r,-y);i<=min(r,h-1-y);i++)for(int x=0;x<w*3;x++)bl[y*w*3+x]+=b2[(y+i)*w*3+x]*k[i+r];
 for(int y=0;y<H;y++){F fy=(y+.5f)/s-.5f;int j=max(0,min(h-2,(int)floor(fy)));fy=min(1.f,max(0.f,fy-j));for(int x=0;x<W;x++){F fx=(x+.5f)/s-.5f;int i=max(0,min(w-2,(int)floor(fx)));F qx=min(1.f,max(0.f,fx-i));for(int c=0;c<3;c++){F*p=&bl[(j*w+i)*3+c];im[(y*W+x)*3+c]+=amt*((p[0]*(1-qx)+p[3]*qx)*(1-fy)+(p[w*3]*(1-qx)+p[w*3+3]*qx)*fy);}}}}
void debris(F dt){for(auto&d:deb){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=500*dt;d.vx*=exp(-.9f*dt);d.vy*=exp(-.9f*dt);d.l-=dt;}deb.erase(remove_if(deb.begin(),deb.end(),[](const D&d){return d.l<=0;}),deb.end());}
void drawdeb(){for(auto&d:deb)ball(d.x,d.y,d.s,{d.c[0],d.c[1],d.c[2]},0,min(1.f,d.l*2),false);}
void spark(F x,F y,F vx,F vy,F s,F l,T3 c){deb.push_back({x,y,vx,vy,s,l,{c.r,c.g,c.b}});}
F x=0,y=0,vx=0,vy=0,tE=1e9,DUR=60,fl=0;vector<pair<F,F>> tr;
void trail(F r,T3 c){int n=tr.size();for(int i=0;i<n;i++){F k=(F)(i+1)/n;ball(tr[i].first,tr[i].second,r*(.25f+.65f*k),c,0,.16f*k*k,false);}}
// ---- 1 Ringe: Kugel muss durch jede Lücke
const int NR=30;int br=0;F off=0,rot=0,fr=0;const F R0=205,DR=13.5f,BR=17;
F ga(int i){return rot*(i%2?-1:1)*(.8f+.012f*i)+i*.42f;}F gw(int i){return (i==NR-1?24:46-.55f*i)*PI/180;}
void ringe_s(F t,F dt){off*=exp(-7*dt);if(br<NR)rot+=dt*(1.05f+.012f*br);else rot=0;fl*=exp(-6*dt);
 if(br<NR){F sp=(540+17*br);vy+=560*dt;x+=vx*dt;y+=vy*dt;F v=hypot(vx,vy),k=1+(sp*(1.05f)-v)/v*min(1.f,dt*1.2f);vx*=k;vy*=k;F R=R0+off,r=hypot(x,y);
  if(r>R-BR-3){F th=atan2(y,x),d=fabs(wrap(th-ga(br)));
   if(d<gw(br)-BR/R*.9f){if(r>R-2){T3 c=hue(.52f+br*.028f);for(int i=0;i<70;i++){F a=ga(br)+gw(br)+(2*PI-2*gw(br))*i/70.f,q=90+330*rnd();spark(cos(a)*R,sin(a)*R,cos(a)*q+(rnd()-.5f)*160,sin(a)*q+(rnd()-.5f)*160,1.6f+2.6f*rnd(),.5f+.7f*rnd(),c);}
     br++;off=DR+off;fl=1;ev.push_back({t,1,(F)br,x/540});if(br==NR){tE=t;DUR=ceil((t+2.3f)*10)/10;ev.push_back({t,2,0,0});for(int i=0;i<700;i++){F a=rnd()*2*PI,q=200+1300*rnd();spark(cos(a)*R,sin(a)*R,cos(a)*q,sin(a)*q,2+4*rnd(),.7f+1.2f*rnd(),hue(rnd()));}}}}
   else{F nx=x/r,ny=y/r,vn=vx*nx+vy*ny;if(vn>0){F ta=(rnd()-.5f)*.5f;vx-=2*vn*nx;vy-=2*vn*ny;F c=cos(ta),s=sin(ta),q=vx*c-vy*s;vy=vx*s+vy*c;vx=q;ev.push_back({t,0,(F)br,x/540});fl=max(fl,.5f);for(int i=0;i<6;i++)spark(nx*(R-3),ny*(R-3),-nx*150*rnd()+(rnd()-.5f)*300,-ny*150*rnd()+(rnd()-.5f)*300,1.5f+rnd(),.3f+.2f*rnd(),{1,1,1});}F l=(R-BR-3)/r;x*=l;y*=l;}}}
 else{vx*=exp(-2.5f*dt);vy*=exp(-2.5f*dt);F k=sm(tE+.5f,DUR-.1f,t)*min(1.f,dt*6);x+=(0-x)*k;y+=(-60-y)*k;}
 debris(dt);}
void rings(F o,int b,F al,F grow){for(int y=0;y<H;y++)for(int xx=0;xx<W;xx++){F r=pr[y*W+xx]-grow;F q=(r-R0-o)/DR;int i=lround(q);if(i<0||i+b>=NR)continue;F d=fabs(r-(R0+o+i*DR));F w=i==0?6:4.2f,k=min(1.f,max(0.f,w/2-d+.5f));if(k<=0)continue;int id=i+b;F a=fabs(wrap(pa[y*W+xx]-ga(id)))-gw(id);a=a*r+.5f;if(a<=0)continue;k*=min(1.f,a);ad(xx,y,hue(.52f+id*.028f),k*al*(i==0?1.25f:.62f));}}
void ringe_d(F t){if(br<NR)rings(off,br,1,0);trail(BR,{.9f,.95f,1});drawdeb();ball(x,y,BR,{1,1,1},fl,1);
 if(br==NR){F k=sm(tE+1.f,DUR-.08f,t);if(k>0)rings(0,0,k,(1-k)*90);}}
// ---- 2 Takt: jeder Punkt etwas langsamer, am Ende treffen sich alle
const int NT=17;const F TT=34;F tph(int i,F t){return t/TT*(52-i*2);} // Anschläge je Durchlauf, gerade Zahl -> alle enden links
F rad(int i){return 92+i*24.6f;}int last[NT];F gl[NT];const F TY=250;
void takt_s(F t,F dt){for(int i=0;i<NT;i++){gl[i]*=exp(-4.5f*dt);int k=floor(tph(i,t));if(k>last[i]){last[i]=k;if(t<TT-.02f){gl[i]=1;ev.push_back({t,1,(F)i,(k%2?1:-1)*(.2f+.6f*i/NT)});}}}}
F tang(int i,F t){F p=tph(i,t),f=p-floor(p/2)*2;f=f>1?2-f:f;return PI+PI*f;}
void takt_d(F t){F fin=exp(-t*3.2f)+(t>TT-.6f?.6f*sm(TT-.6f,TT,t):0);
 line(-502,TY,502,TY,3,{1,1,1},.55f+fin);
 for(int y=0;y<=CY+TY;y++)for(int xx=0;xx<W;xx++){F dx=xx-CX,dy=y-CY-TY;if(dy>0)continue;F r=sqrt(dx*dx+dy*dy);int i=lround((r-92)/24.6f);if(i<0||i>=NT)continue;F k=min(1.f,max(0.f,1.3f-(F)fabs(r-rad(i))+.5f));if(k>0)ad(xx,y,hue(.92f+i*.047f,.85f),k*(.17f+1.0f*gl[i]+.5f*fin));}
 for(int j=0;j<NT-1;j++){F a=tang(j,t),b=tang(j+1,t);if(fabs(a-b)<.5f)line(cos(a)*rad(j),TY+sin(a)*rad(j),cos(b)*rad(j+1),TY+sin(b)*rad(j+1),2.4f,{1,1,1},.55f*(1-(F)fabs(a-b)/.5f));}
 for(int i=0;i<NT;i++){T3 c=hue(.92f+i*.047f,.85f);for(int q=9;q>0;q--){F a=tang(i,max(0.f,t-q*.014f));ball(cos(a)*rad(i),TY+sin(a)*rad(i),9.5f*(1-q*.07f),c,0,.13f*(1-q/10.f),false);}F a=tang(i,t);ball(cos(a)*rad(i),TY+sin(a)*rad(i),10.5f,c,gl[i]+fin,1);}
 for(int y=CY+TY+3;y<H;y++){int q=2*(CY+TY)-y;F k=.30f*exp(-(y-CY-TY)/230.f);if(q>0)for(int i=0;i<W*3;i++)im[y*W*3+i]+=k*im[q*W*3+i];}}
// ---- 3 Faden: jeder Aufprall spannt einen Faden, die Kugel wächst
const F RF=492;F rf=15;struct S{F x,y,t;};vector<S> fa;
void faden_s(F t,F dt){fl*=exp(-6*dt);if(tE>1e8){F sp=800+6.5f*fa.size();x+=vx*dt;y+=vy*dt;vy+=420*dt;F v=hypot(vx,vy),k=1+(sp-v)/v*min(1.f,dt*2);vx*=k;vy*=k;F r=hypot(x,y);
  if(r>RF-rf-3){F nx=x/r,ny=y/r,vn=vx*nx+vy*ny;F l=(RF-rf-3)/r;x*=l;y*=l;if(vn>0){vx-=2*vn*nx;vy-=2*vn*ny;F ta=(rnd()-.5f)*.55f,c=cos(ta),s=sin(ta),q=vx*c-vy*s;vy=vx*s+vy*c;vx=q;fa.push_back({nx*(RF-2),ny*(RF-2),t});rf=15+pow((F)fa.size()/150,1.2f)*330;fl=1;ev.push_back({t,1,(F)fa.size(),nx});T3 cc=hue(atan2(ny,nx)/(2*PI)+.1f);for(int i=0;i<8;i++)spark(nx*RF,ny*RF,-nx*250*rnd()+(rnd()-.5f)*400,-ny*250*rnd()+(rnd()-.5f)*400,1.5f+1.5f*rnd(),.3f+.3f*rnd(),cc);
    if(fa.size()>=150){tE=t;DUR=ceil((t+2.4f)*10)/10;ev.push_back({t,2,0,0});for(int i=0;i<1100;i++){F a=rnd()*2*PI,q=RF*sqrt(rnd()),w=200+1500*rnd();spark(cos(a)*q,sin(a)*q,cos(a)*w,sin(a)*w,2+4.5f*rnd(),.6f+1.2f*rnd(),hue(a/(2*PI)+.1f));}}}}}
 else{F k=sm(tE+.4f,DUR-.1f,t)*min(1.f,dt*7);x+=(0-x)*k;y+=(-120-y)*k;rf=15;}
 debris(dt);}
void faden_d(F t){bool z=tE<1e8;F al=z?exp(-(t-tE)*4):1;if(al>.01f){F d=min(1.f,34.f/(fa.size()+20)+.10f);for(auto&s:fa){F n=exp(-(t-s.t)*5);line(s.x,s.y,x,y,1.7f+2.2f*n,hue(atan2(s.y,s.x)/(2*PI)+.1f),(d+1.1f*n)*al);}}
 F bk=z?sm(tE+.7f,DUR-.1f,t):1;if(bk>0)ringfull(RF,5,{1,1,1},.9f*bk);if(!z)trail(rf,{.8f,.9f,1});drawdeb();ball(x,y,rf,{.95f,.97f,1},fl*(rf<60?1:.25f),z?sm(tE+.3f,tE+1,t):1);}
int main(int n,char**a){int m=a[1][0]=='r'?0:a[1][0]=='t'?1:2;bool info=!strcmp(a[2],"info");int f0=0,f1=1<<30,st=1;const int SEED[3]={/*S0*/136,1,/*S2*/7};sd=SEED[m];if(info&&n>3)sd=atoi(a[3]);if(!info){f0=atoi(a[3]);f1=atoi(a[4]);if(n>5)st=atoi(a[5]);}
 sd=sd*7919+13;pr.resize(W*H);pa.resize(W*H);for(int j=0;j<H;j++)for(int i=0;i<W;i++){pr[j*W+i]=hypot(i-CX,j-CY);pa[j*W+i]=atan2(j-CY,i-CX);}
 if(m==0){x=0;y=-60;vx=260;vy=-330;}if(m==1)DUR=TT;if(m==2){x=0;y=-120;vx=430;vy=-260;}
 vector<unsigned char> o(W*H*3);for(int f=0;f<f1&&f<lround(DUR*FPS)&&f<75*FPS;f++){F t=(F)f/FPS;
  if(!info&&f>=f0&&(f-f0)%st==0){fill(im.begin(),im.end(),0);if(m==0)ringe_d(t);else if(m==1)takt_d(t);else faden_d(t);bloom(4,4.5f,.6f);bloom(12,6,.55f);if(tE<1e8){F q=1.5f*exp(-(t-tE)*10);if(q>.01f)for(F&v:im)v+=q;}
   for(size_t i=0;i<o.size();i++){F v=1-exp(-im[i]*1.4f);o[i]=min(255.f,255*pow(v,.88f)+.5f);}fwrite(o.data(),1,o.size(),stdout);}
  for(int s=0;s<SUB;s++){F u=t+(F)s/(SUB*FPS),dt=1.f/(SUB*FPS);if(m==0)ringe_s(u,dt);else if(m==1)takt_s(u,dt);else faden_s(u,dt);}
  if(m!=1){tr.push_back({x,y});if(tr.size()>14)tr.erase(tr.begin());}}
 if(info){printf("{\"dur\":%.2f,\"tE\":%.3f,\"ev\":[",DUR,tE);for(size_t i=0;i<ev.size();i++)printf("%s[%.3f,%d,%.0f,%.2f]",i?",":"",ev[i].t,ev[i].k,ev[i].v,ev[i].p);puts("]}");}}
