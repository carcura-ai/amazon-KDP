// Partikel-Simulation "Eine Kugel, zwei Klingen": g++ -O3 -march=native sim.cpp -o sim
// ./sim info            -> Ereignisse als JSON (Zeit, Anzahl, Winkel)
// ./sim raw f0 f1       -> rohe rgb24-Bilder 1080x1920 auf stdout (60 B/s)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstring>
using namespace std;typedef float F;
const int W=1080,H=1920,FPS=60,SUB=6,NB=360,EV=29;
const F PI=3.14159265f,CX=540,CY=980,R=462,RI=R*.46f,BW=26,P=1.45f,T0=.85f,TB=T0+28*P,DUR=43.5f,G0=16*PI/180;
static unsigned sd=7;F rnd(){sd=sd*1664525u+1013904223u;return (sd>>8)/16777216.f;}
F sm(F a,F b,F x){x=min(1.f,max(0.f,(x-a)/(b-a)));return x*x*(3-2*x);}
F wrap(F a){while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;}
const F PH0=2.05f+PI;
F phi(F t){return PH0+2*PI*6/DUR*t;}
F gap(F t){return PI-(PI-G0)*cos(PI*(t-T0)/P);}
void arms(F t,F&a,F&b){F g=gap(t),p=phi(t);a=p+g/2;b=p-g/2;}
struct B{F x,y,vx,vy,px,py;int c;F fl,sc;};
vector<B> b;struct D{F x,y,vx,vy,s;};vector<D> deb;
F rho[NB],rv[NB];struct E_{F t,x,y;int n,add;};vector<E_> ev;
F radius(int n){F l=log10((F)n);static const F X[]={0,.6f,1.2f,2,3,3.9f},Y[]={23,16,12.5f,10.5f,7.6f,5.3f};for(int i=0;i<5;i++)if(l<=X[i+1])return Y[i]+(Y[i+1]-Y[i])*(l-X[i])/(X[i+1]-X[i]);return Y[5];}
int target(int k){if(k<=0)return 1;static const int s[]={1,4,14,24,38,58};if(k<=5)return s[k];return (int)(58*pow(7200./58,(k-5)/22.));}
F RAD=23,rs=23;bool burst=false;
void step(F t,F dt){int n=b.size();rs+=(radius(n)-rs)*min(1.f,dt*7);RAD=rs;F a1,a2;arms(t,a1,a2);F U[2][2]={{cos(a1),sin(a1)},{cos(a2),sin(a2)}};
 F dm=exp(-(burst?.25f:2.3f)*dt);
 for(auto&q:b){q.px=q.x;q.py=q.y;q.vx=q.vx*dm;q.vy=q.vy*dm;if(!burst){q.vx+=(rnd()-.5f)*900*dt;q.vy+=(rnd()-.5f)*900*dt;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.fl*=exp(-4*dt);q.sc+=(1-q.sc)*min(1.f,dt*9);}
 static vector<int> hd,nx;F cs=2*RAD+.5f;int gw=(int)((W+800)/cs)+3,gh=(int)((H+800)/cs)+3;
 for(int it=0;it<2;it++){
  if(!burst||t<TB+.5f){hd.assign(gw*gh,-1);nx.assign(n,-1);
  auto cell=[&](F x,F y,int&i,int&j){i=min(gw-2,max(1,(int)((x+CX+400)/cs)));j=min(gh-2,max(1,(int)((y+CY+400)/cs)));};
  for(int i=0;i<n;i++){int cx,cy;cell(b[i].x,b[i].y,cx,cy);int h=cy*gw+cx;
   for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++)for(int j=hd[h+dy*gw+dx];j>=0;j=nx[j]){F ex=b[i].x-b[j].x,ey=b[i].y-b[j].y,d2=ex*ex+ey*ey,m=2*RAD*min(b[i].sc,b[j].sc);if(d2<m*m&&d2>1e-6f){F d=sqrt(d2),k=(m-d)/d*.32f;ex*=k;ey*=k;b[i].x+=ex;b[i].y+=ey;b[j].x-=ex;b[j].y-=ey;}}
   nx[i]=hd[h];hd[h]=i;}}
  static F fo[NB];if(!it)memset(fo,0,sizeof fo);
  for(auto&q:b){for(int k=0;k<2;k++){F s=q.x*U[k][0]+q.y*U[k][1];if(s<RI||s>R+6)continue;F p=-q.x*U[k][1]+q.y*U[k][0],h=2+BW*(s-RI)/(R-RI)+RAD*.9f;if(fabs(p)<h){F m=(p<0?-h:h)-p;q.x-=U[k][1]*m;q.y+=U[k][0]*m;}}
   if(!burst){F r=sqrt(q.x*q.x+q.y*q.y);if(r>100){int i=((int)(atan2(q.y,q.x)/(2*PI)*NB+NB*2))%NB;F l=rho[i]-RAD-2;if(r>l){F o=r-l;fo[i]+=o*RAD*.12f;F k=1-o/r;q.x*=k;q.y*=k;}}}}
  if(it&&!burst){F s=sm(15,38,t);static F nr[NB];for(int i=0;i<NB;i++){F th=(i+.5f)/NB*2*PI,c=cos(th),si=sin(th),rx=R*(1-.13f*s),ry=R*(1+.40f*s),re=1/sqrt(c*c/(rx*rx)+si*si/(ry*ry));F ac=70*(re-rho[i])+22000*(rho[(i+1)%NB]+rho[(i+NB-1)%NB]-2*rho[i])+fo[i]*420;rv[i]=(rv[i]+ac*dt)*exp(-9*dt);nr[i]=rho[i]+rv[i]*dt+.12f*(rho[(i+1)%NB]+rho[(i+NB-1)%NB]-2*rho[i]);F mx=min(640.f,(W/2-26)/max(.05f,(F)fabs(c)));if(nr[i]>mx){nr[i]=mx;rv[i]=0;}
    for(F a:{a1,a2}){F d=fabs(wrap(th-a))*R;if(d<BW+4&&nr[i]<R+5){nr[i]=R+5;rv[i]=max(0.f,rv[i]);}}}
   memcpy(rho,nr,sizeof nr);}}
 for(auto&q:b){q.vx=(q.x-q.px)/dt;q.vy=(q.y-q.py)/dt;F v=sqrt(q.vx*q.vx+q.vy*q.vy),m=burst?3200:1500;if(v>m){q.vx*=m/v;q.vy*=m/v;}}
 for(auto&d:deb){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=exp(-.5f*dt);d.vy*=exp(-.5f*dt);}
}
int K=0;
void event(F t,int k){F p=phi(t)+(k%2?PI:0),g=k%2?2*PI-gap(t):gap(t);vector<int> s;for(int i=0;i<(int)b.size();i++){F r=hypot(b[i].x,b[i].y);if(r>R*.34f&&fabs(wrap(atan2(b[i].y,b[i].x)-p))<g/2+.04f)s.push_back(i);}
 int add=0;F mx=0,my=0;if(k>0&&s.size()){int need=min((int)(s.size()*3),target(k)-(int)b.size());int col=k%2;for(int i:s){b[i].c=(k==1)?0:col?0:1;b[i].fl=1;mx+=b[i].x;my+=b[i].y;}mx/=s.size();my/=s.size();
  for(int j=0;j<need;j++){B q=b[s[j%s.size()]];F a=rnd()*2*PI;q.x+=cos(a)*RAD*.9f;q.y+=sin(a)*RAD*.9f;q.sc=.35f;b.push_back(q);add++;}
  F v=k<4?820:520;for(int i=0;i<(int)b.size();i++)if(b[i].fl>.99f){F a=rnd()*2*PI,w=v*(.4f+.8f*rnd());b[i].vx+=cos(a)*w-cos(p)*v*.5f;b[i].vy+=sin(a)*w-sin(p)*v*.5f;}}
 else{mx=cos(p)*R*.8f;my=sin(p)*R*.8f;}
 ev.push_back({t,mx,my,(int)b.size(),add});}
// ---- Bild
static vector<F> im(W*H*3),bl,b2;const F C[2][3]={{1.15f,.36f,.0f},{.0f,.42f,1.25f}};
inline void ad(int x,int y,F r,F g,F bb,F a){if(x<0||y<0||x>=W||y>=H)return;F*p=&im[(y*W+x)*3];p[0]+=r*a;p[1]+=g*a;p[2]+=bb*a;}
inline void ov(int x,int y,F v,F a){if(x<0||y<0||x>=W||y>=H)return;F*p=&im[(y*W+x)*3];for(int i=0;i<3;i++)p[i]=p[i]*(1-a)+v*a;}
void ball(F x,F y,F r,const F*c,F fl,F al){x+=CX;y+=CY;int m=(int)(r+2);for(int j=(int)y-m;j<=(int)y+m+1;j++)for(int i=(int)x-m;i<=(int)x+m+1;i++){F dx=i-x,dy=j-y,d=sqrt(dx*dx+dy*dy),a=min(1.f,max(0.f,r-d+.5f));if(a<=0)continue;F q=d/r,sh=1.1f-.75f*q*q;F hx=dx+r*.32f,hy=dy+r*.34f,h=exp(-(hx*hx+hy*hy)/(r*r*.075f));a*=al;F e=1+1.6f*fl;ad(i,j,(c[0]*sh+h*.75f)*e+fl*.4f,(c[1]*sh+h*.75f)*e+fl*.4f,(c[2]*sh+h*.75f)*e+fl*.4f,a);}}
void line(F x0,F y0,F x1,F y1,F w,const F*c,F a){F dx=x1-x0,dy=y1-y0,L=max(1e-3f,(F)hypot(dx,dy));int ax=(int)min(x0,x1)-3-w,bx=(int)max(x0,x1)+3+w,ay=(int)min(y0,y1)-3-w,by=(int)max(y0,y1)+3+w;for(int j=ay;j<=by;j++)for(int i=ax;i<=bx;i++){F t=((i-x0)*dx+(j-y0)*dy)/(L*L);if(t<0||t>=1)continue;F d=fabs((i-x0)*dy-(j-y0)*dx)/L,k=min(1.f,max(0.f,w/2-d+.5f));if(k>0)ad(i,j,c[0],c[1],c[2],k*a);}}
void blade(F a){F ux=cos(a),uy=sin(a);F e=R+BW+4;int x0=CX+min(0.f,ux*e)-BW-3,x1=CX+max(0.f,ux*e)+BW+3,y0=CY+min(0.f,uy*e)-BW-3,y1=CY+max(0.f,uy*e)+BW+3;for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){F X=i-CX,Y=j-CY,s=X*ux+Y*uy,p=-X*uy+Y*ux;if(s>16&&s<RI)ov(i,j,.30f,.55f*max(0.f,1.1f-(F)fabs(p)));if(s<RI-1||s>R)continue;F h=2+BW*(s-RI)/(R-RI),k=min(1.f,max(0.f,h-(F)fabs(p)+.5f))*min(1.f,R-s);if(k<=0)continue;F q=p/h,lx=-.25f,v=.10f+1.15f*exp(-(q-lx)*(q-lx)*5.5f)+.25f*exp(-(q-.85f)*(q-.85f)*40);ov(i,j,v*(.82f+.18f*(s-RI)/(R-RI)),k);}}
void bloom(int s,F sig,F amt){int w=W/s,h=H/s;bl.assign(w*h*3,0);for(int y=0;y<h*s;y++)for(int x=0;x<w*s;x++)for(int c=0;c<3;c++)bl[(y/s*w+x/s)*3+c]+=min(3.f,im[(y*W+x)*3+c])/(s*s);
 int r=(int)(sig*2.6f);vector<F> k(2*r+1);F su=0;for(int i=-r;i<=r;i++)su+=k[i+r]=exp(-i*i/(2*sig*sig));for(F&v:k)v/=su;b2.assign(w*h*3,0);
 for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int i=max(-r,-x);i<=min(r,w-1-x);i++)for(int c=0;c<3;c++)b2[(y*w+x)*3+c]+=bl[(y*w+x+i)*3+c]*k[i+r];
 fill(bl.begin(),bl.end(),0);for(int y=0;y<h;y++)for(int i=max(-r,-y);i<=min(r,h-1-y);i++)for(int x=0;x<w*3;x++)bl[y*w*3+x]+=b2[(y+i)*w*3+x]*k[i+r];
 for(int y=0;y<H;y++){F fy=(y+.5f)/s-.5f;int j=max(0,min(h-2,(int)floor(fy)));fy=min(1.f,max(0.f,fy-j));for(int x=0;x<W;x++){F fx=(x+.5f)/s-.5f;int i=max(0,min(w-2,(int)floor(fx)));F qx=min(1.f,max(0.f,fx-i));for(int c=0;c<3;c++){F*p=&bl[(j*w+i)*3+c];im[(y*W+x)*3+c]+=amt*((p[0]*(1-qx)+p[3]*qx)*(1-fy)+(p[w*3]*(1-qx)+p[w*3+3]*qx)*fy);}}}}
void draw(F t){fill(im.begin(),im.end(),0);F a1,a2;arms(t,a1,a2);F tl=DUR-t,fo=burst?sm(0,.7f,tl-.25f):1;
 for(auto&q:b)ball(q.x,q.y,RAD*q.sc,C[q.c],q.fl,fo);
 if(burst){F k=sm(TB+.75f,TB+1.55f,t);if(k>0)ball(b[0].px=-300,b[0].py=112,23*k,C[0],1-k,k);}
 F red=sm(31,39,t);if(!burst){F pu=red*(.5f+.5f*sin(t*(6+8*red)));F c[3]={1,1-.78f*red,1-.86f*red};F w=3.2f+3*red+2.5f*pu;for(int i=0;i<NB;i++){int j=(i+1)%NB;F t0=(i+.5f)/NB*2*PI,t1=(i+1.5f)/NB*2*PI;line(CX+cos(t0)*rho[i],CY+sin(t0)*rho[i],CX+cos(t1)*rho[j],CY+sin(t1)*rho[j],w,c,.95f+pu);}}

 blade(a1);blade(a2);for(int j=-13;j<=13;j++)for(int i=-13;i<=13;i++){F d=sqrt((F)(i*i+j*j));ov(CX+i,CY+j,d>10?.45f:.02f,min(1.f,max(0.f,13-d)));}
 if(burst){F d=t-TB,c[3]={1,.25f,.12f};for(auto&q:deb)ball(q.x,q.y,q.s,c,0,fo*exp(-d*1.1f));F rr=120+1500*d,al=exp(-d*3.2f);if(al>.02f){F ww=14+50*d;for(int y=0;y<H;y++)for(int x=0;x<W;x++){F e=fabs(sqrt((x-CX)*(x-CX)+(y-CY)*(y-CY))-rr)/ww;if(e<1)ad(x,y,1,1,1,(1-e)*(1-e)*al*.9f);}}
  // Hülle entsteht neu -> Schleife
  F k=sm(TB+.9f,TB+1.7f,t);if(k>0){F c2[3]={1,1,1};for(int i=0;i<NB;i++){F t0=(i+.5f)/NB*2*PI,t1=(i+1.5f)/NB*2*PI;line(CX+cos(t0)*R,CY+sin(t0)*R,CX+cos(t1)*R,CY+sin(t1)*R,3.2f,c2,.95f*k);}}}
 F bz=1-.38f*sm(24,36,t)*(burst?0:1);bloom(4,5,.75f*bz);bloom(12,6,.7f*bz);
 for(auto&e:ev){F d=t-e.t;if(d<0||d>.8f)continue;F A=(e.add?.30f:.05f)*exp(-d*6),s2=2*150*150.f;int ex=e.x+CX,ey=e.y+CY;for(int y=max(0,ey-420);y<min(H,ey+420);y++)for(int x=max(0,ex-420);x<min(W,ex+420);x++){F q=A*exp(-((x-ex)*(x-ex)+(y-ey)*(y-ey))/s2);ad(x,y,.85f,.95f,1,q);}}
 if(burst){F A=1.6f*exp(-(t-TB)*11);if(A>.01f)for(F&v:im)v+=A;}}
int main(int n,char**a){bool info=n>1&&!strcmp(a[1],"info");int f0=info?0:atoi(a[2]),f1=info?DUR*FPS:atoi(a[3]);int stp=n>4?atoi(a[4]):1;for(int i=0;i<NB;i++)rho[i]=R;b.push_back({-300,112,14,-5,0,0,0,0,1});vector<unsigned char> o(W*H*3);
 int maxn=0;for(int f=0;f<f1;f++){F t=(F)f/FPS;
  if(f>=f0&&!info&&(f-f0)%stp==0){draw(t);for(size_t i=0;i<o.size();i++){F v=im[i];v=1-exp(-v*1.45f);o[i]=(unsigned char)min(255.f,255*pow(v,.86f)+.5f);}fwrite(o.data(),1,o.size(),stdout);}
  for(int s=0;s<SUB;s++){F u=t+(F)s/(SUB*FPS);if(K<28&&u>=T0+K*P-.2f){event(u,K);K++;}
   if(!burst&&u>=TB){burst=true;ev.push_back({u,0,0,(int)b.size(),0});for(auto&q:b){F r=max(30.f,(F)hypot(q.x,q.y)),v=900+1900*rnd();q.vx+=q.x/r*v+(rnd()-.5f)*500;q.vy+=q.y/r*v+(rnd()-.5f)*500;}for(int i=0;i<900;i++){F th=rnd()*2*PI;int j=((int)(th/(2*PI)*NB))%NB;F v=250+1500*rnd();deb.push_back({cos(th)*rho[j],sin(th)*rho[j],cos(th)*v+(rnd()-.5f)*300,sin(th)*v+(rnd()-.5f)*300,2+4*rnd()});}}
   step(u,1.f/(SUB*FPS));}}
 if(info){printf("[");for(size_t i=0;i<ev.size();i++)printf("%s[%.3f,%d,%d,%.0f,%.0f]",i?",":"",ev[i].t,ev[i].n,ev[i].add,ev[i].x,ev[i].y);printf("]\n");}}
