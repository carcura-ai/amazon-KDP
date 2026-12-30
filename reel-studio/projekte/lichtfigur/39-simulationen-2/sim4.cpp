// Simulationen 4–7: g++ -O3 -march=native -ffast-math -w sim4.cpp -o sim4 ; ./sim4 <milliarde|rennen|letzter|gebiet> info [seed] | raw f0 f1 [schritt]
#define main main3
#include "../18-simulationen/sim3.cpp"
#undef main
const T3 COL[10]={{1.1f,.12f,.12f},{1.15f,.75f,.05f},{.1f,.95f,.25f},{.12f,.45f,1.3f},{.75f,.2f,1.2f},{1.1f,1.1f,1.1f},{.05f,1,1},{1.2f,.35f,.8f},{1.2f,.42f,.05f},{.45f,.6f,.1f}};
struct K_{F x,y,vx,vy;int id;bool in;F g;};vector<K_> ks;int win=-1;
void burst_(F x,F y,T3 c,int n,F v){for(int i=0;i<n;i++){F a=rnd()*2*PI,q=v*(.15f+rnd());spark(x,y,cos(a)*q,sin(a)*q,2+4*rnd(),.6f+1.1f*rnd(),c);}}
void paar_(F r,F e){for(size_t i=0;i<ks.size();i++)for(size_t j=i+1;j<ks.size();j++){auto&a=ks[i];auto&b=ks[j];if(!a.in||!b.in)continue;F dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);if(d<2*r&&d>1e-3){dx/=d;dy/=d;F o=(2*r-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;F v=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(v<0){v*=(1+e)/2;a.vx+=v*dx;a.vy+=v*dy;b.vx-=v*dx;b.vy-=v*dy;}}}}
// ---- Milliarde: 30 Aufpralle, jeder verdoppelt
int nb=0;struct R_{F x,y,t;};vector<R_> wel;const F MR=480;F mr=26;const T3 GO={1.15f,.68f,.10f};
void mil_s(F t,F dt){fl*=exp(-5*dt);if(tE>1e8){F sp=720+22*nb;x+=vx*dt;y+=vy*dt;vy+=300*dt;F v=hypot(vx,vy),k=1+(sp-v)/v*min(1.f,dt*3);vx*=k;vy*=k;mr=26+3.6f*nb;F r=hypot(x,y);
 if(r>MR-mr){F nx=x/r,ny=y/r,vn=vx*nx+vy*ny;x*=(MR-mr)/r;y*=(MR-mr)/r;if(vn>0){vx-=2*vn*nx;vy-=2*vn*ny;F ta=(rnd()-.5f)*.5f,c=cos(ta),s=sin(ta),q=vx*c-vy*s;vy=vx*s+vy*c;vx=q;nb++;fl=1;wel.push_back({nx*MR,ny*MR,t});ev.push_back({t,1,(F)nb,nx});burst_(nx*MR,ny*MR,GO,10+nb*7,300+22*nb);
  if(nb==30){tE=t;DUR=ceil((t+2.6f)*10)/10;ev.push_back({t,2,0,0});burst_(0,0,GO,1100,1700);burst_(0,0,{1,1,1},300,1200);}}}}
 else{F k=sm(tE+.4f,DUR-.1f,t)*min(1.f,dt*7);x+=(0-x)*k;y+=(-120-y)*k;mr=26;}debris(dt);}
void mil_d(F t){F g=nb/30.f;ringfull(MR,6+6*fl,{1,.72f+.2f*(1-g),.2f+.7f*(1-g)},.9f+fl);for(auto&w:wel){F a=t-w.t;if(a>1.1f)continue;F rr=60+900*a,k0=exp(-a*4);int y0=max(0.f,CY+w.y-rr-4),y1=min(H-1.f,CY+w.y+rr+4);for(int j=y0;j<=y1;j++)for(int i=0;i<W;i++){if(pr[j*W+i]>MR)continue;F d=fabs(hypot(i-CX-w.x,j-CY-w.y)-rr);if(d<3)ad(i,j,GO,.5f*k0*(3-d)/3);}}
 if(tE>1e8)trail(mr,GO);drawdeb();F al=tE<1e8?sm(tE+.4f,tE+1.2f,t):1;ball(x,y,mr,GO,fl*.7f,al);}
// ---- Rennen
const int NK=6;const F KR=25,LEN=5700;F cam=-300;F slot[NK];struct SG{F x,y,l,a,w;};vector<SG> sg;vector<pair<F,F>> pg;
void ren_i(){for(int i=0;i<NK;i++){ks.push_back({(i-2.5f)*110+(rnd()-.5f)*30,-260+(rnd()-.5f)*30,0,0,i,true,0});slot[i]=i;}F yy=120;int z=0;while(yy<LEN-500){int m=z%4;if(m==0||m==2){for(int r=0;r<6;r++){for(int q=0;q<8;q++){F px=-520+q*148+(r%2?74:0);if(fabs(px)<515)pg.push_back({px,yy});}yy+=125;}yy+=60;}
  else if(m==1){for(int r=0;r<3;r++){F s=(r+z/4)%2?1:-1;sg.push_back({s*185,yy+90,340,s*-.34f,0});yy+=260;}yy+=40;}else{sg.push_back({-255,yy+130,175,0,2.3f});sg.push_back({255,yy+130,175,1,-2.3f});sg.push_back({0,yy+430,200,.5f,2.7f});yy+=720;}z++;}}
void hit(K_&b,F nx,F ny,F pen,F ux,F uy,F e,F t){b.x+=nx*pen;b.y+=ny*pen;F v=(b.vx-ux)*nx+(b.vy-uy)*ny;if(v<0){b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;b.vx+=(rnd()-.5f)*70;if(v<-120){ev.push_back({t,0,(F)b.id,b.x/540});b.g=1;}}}
void ren_s(F t,F dt){if(t<.7f){debris(dt);return;}F mx=-1e9;for(auto&b:ks){b.g*=exp(-6*dt);if(!b.in)continue;b.vy+=640*dt;F v=hypot(b.vx,b.vy);if(v>640){b.vx*=640/v;b.vy*=640/v;}b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.x<-515+KR)hit(b,1,0,-515+KR-b.x,0,0,.6f,t);if(b.x>515-KR)hit(b,-1,0,b.x-515+KR,0,0,.6f,t);
  for(auto&p:pg){F dx=b.x-p.first,dy=b.y-p.second;if(fabs(dy)>50)continue;F d=hypot(dx,dy);if(d<KR+13&&d>1e-3)hit(b,dx/d,dy/d,KR+13-d,0,0,.55f,t);}
  for(auto&s:sg){if(fabs(b.y-s.y)>s.l+40)continue;F a=s.a+s.w*t,c=cos(a),n=sin(a),u=max(-s.l,min(s.l,(b.x-s.x)*c+(b.y-s.y)*n)),dx=b.x-s.x-u*c,dy=b.y-s.y-u*n,d=hypot(dx,dy);if(d<KR+8&&d>1e-3)hit(b,dx/d,dy/d,KR+8-d,-s.w*u*n,s.w*u*c,.35f,t);}
  mx=max(mx,b.y);if(b.y>LEN&&tE>1e8){tE=t;win=b.id;DUR=ceil((t+2.6f)*10)/10;ev.push_back({t,2,0,0});ev.push_back({t,4,(F)win,0});burst_(b.x,b.y,COL[win],900,1500);b.in=true;}}
 paar_(KR,.6f);F tg=min(mx-60,LEN-120);cam+=(tg-cam)*min(1.f,dt*3.2f);debris(dt);
 vector<int> o(NK);for(int i=0;i<NK;i++)o[i]=i;if(tE>1e8)sort(o.begin(),o.end(),[](int a,int b){return ks[a].y>ks[b].y;});if(tE>1e8)for(int i=0;i<NK;i++)slot[o[i]]+=(i-slot[o[i]])*min(1.f,dt*9);}
void ren_d(F t){F c0=cam;auto V=[&](F yy){return yy-c0;};line(-518,-1000,-518,920,5,{1,1,1},.5f);line(518,-1000,518,920,5,{1,1,1},.5f);
 for(auto&p:pg){F v=V(p.second);if(fabs(v)<1050)ball(p.first,v,13,{.55f,.6f,.72f},0,1);}
 for(auto&s:sg){F v=V(s.y);if(fabs(v)>1300)continue;F a=s.a+s.w*t;T3 c=s.w?T3{1.1f,.8f,.3f}:T3{.7f,.75f,.9f};line(s.x-cos(a)*s.l,v-sin(a)*s.l,s.x+cos(a)*s.l,v+sin(a)*s.l,16,c,.9f);}
 for(int q=0;q<26;q++)for(int r=0;r<2;r++){F v=V(LEN)+r*40;if((q+r)%2==0&&v<900)line(-515+q*39.6f,v+20,-515+(q+1)*39.6f,v+20,40,{1,1,1},.9f);}
 for(auto&d:deb)ball(d.x,V(d.y),d.s,{d.c[0],d.c[1],d.c[2]},0,min(1.f,d.l*2),false);
 for(auto&b:ks){F v=V(b.y);if(fabs(v)>1100)continue;for(int q=5;q>0;q--)ball(b.x-b.vx*q*.012f,v-b.vy*q*.012f,KR*(1-q*.1f),COL[b.id],0,.10f,false);ball(b.x,v,KR,COL[b.id],b.g*.5f,1);}
 for(int j=0;j<430;j++){F k=j<340?.06f:.06f+.94f*(j-340)/90;for(int i=0;i<W*3;i++)im[j*W*3+i]*=k;}
 for(int i=0;i<NK;i++){F s=slot[i];ball(-275+s*110,-760,(s<.5f?38:27),COL[i],s<.5f?.35f:0,1);}}
// ---- Letzter im Ring
const int NL=10;const F LR=478,LB=27,GAP=.25f;F gap=0;int left_=NL;
void let_i(){for(int i=0;i<NL;i++){F a=i*2*PI/NL;ks.push_back({cos(a)*230,sin(a)*230,(rnd()-.5f)*900,(rnd()-.5f)*900,i,true,0});}}
void let_s(F t,F dt){gap+=dt*(.75f+.05f*(NL-left_));if(t<.8f)return;for(auto&b:ks){b.g*=exp(-6*dt);b.vy+=(b.in?420:1500)*dt;if(b.in){F v=hypot(b.vx,b.vy),sp=600+22*(NL-left_);F k=1+(sp-v)/max(v,1.f)*min(1.f,dt*1.5f);b.vx*=k;b.vy*=k;}b.x+=b.vx*dt;b.y+=b.vy*dt;if(!b.in)continue;F r=hypot(b.x,b.y);
  if(r>LR-LB){F th=atan2(b.y,b.x),nx=b.x/r,ny=b.y/r;if(fabs(wrap(th-gap))<GAP-.035f&&tE>1e8){if(r>LR+6){b.in=false;left_--;ev.push_back({t,1,(F)left_,nx});burst_(b.x,b.y,COL[b.id],160,700);if(left_==1){tE=t+.02f;for(auto&q:ks)if(q.in)win=q.id;DUR=ceil((t+2.8f)*10)/10;ev.push_back({tE,2,0,0});ev.push_back({tE,4,(F)win,0});for(auto&q:ks)if(q.in)burst_(q.x,q.y,COL[win],900,1500);}}}
   else if(r<LR+6){F vn=b.vx*nx+b.vy*ny;b.x*=(LR-LB)/r;b.y*=(LR-LB)/r;if(vn>0){b.vx-=2*vn*nx;b.vy-=2*vn*ny;F ta=(rnd()-.5f)*.3f,c=cos(ta),s=sin(ta),q=b.vx*c-b.vy*s;b.vy=b.vx*s+b.vy*c;b.vx=q;b.g=1;ev.push_back({t,0,(F)b.id,nx});}}}}
 paar_(LB,1);debris(dt);}
void let_d(F t){int y0=CY-LR-9,y1=min(H-1.f,CY+LR+9);T3 c=tE<1e8?COL[win]:T3{1,1,1};for(int yy=y0;yy<=y1;yy++)for(int i=max(0.f,CX-LR-9);i<min((F)W,CX+LR+9);i++){F d=fabs(pr[yy*W+i]-LR),k=min(1.f,max(0.f,5-d+.5f));if(k<=0)continue;F a=(fabs(wrap(pa[yy*W+i]-gap))-GAP)*LR+.5f;if(a<=0&&tE>1e8)continue;ad(i,yy,c,k*min(1.f,tE>1e8?a:1.f)*1.1f);}
 for(int s=-1;s<2;s+=2)if(tE>1e8)ball(cos(gap+s*GAP)*LR,sin(gap+s*GAP)*LR,11,{1.2f,.2f,.15f},.4f,1);drawdeb();for(auto&b:ks){if(b.y>1100)continue;for(int q=6;q>0;q--)ball(b.x-b.vx*q*.010f,b.y-b.vy*q*.010f,LB*(1-q*.09f),COL[b.id],0,.10f,false);ball(b.x,b.y,LB,COL[b.id],b.g*.5f,1);}}
// ---- Gebiet: vier Farben, 30 Sekunden
const int GN=27;const F GC=36.4f,GR=492,GT=30;int ge[GN][GN];F gf[GN][GN];const F GB=15;F an(int c){int n=0,m=0;for(auto&r:ge)for(int v:r)if(v>=0){n++;m+=v==c;}return (F)m/n;}
void geb_i(){for(int j=0;j<GN;j++)for(int i=0;i<GN;i++){F px=(i-GN/2)*GC,py=(j-GN/2)*GC;ge[j][i]=hypot(px,py)>GR-14?-1:(px>=0?(py>=0?3:1):(py>=0?2:0));}for(int c=0;c<4;c++){F sx=c%2?1:-1,sy=c/2?1:-1,a=rnd()*2*PI;ks.push_back({sx*220,sy*220,cos(a)*900,sin(a)*900,c,true,0});}}
void geb_s(F t,F dt){for(auto&r:gf)for(F&v:r)v*=exp(-5*dt);debris(dt);if(t<.6f||tE<1e8)return;F sp=1500+35*t;for(auto&b:ks){F v=hypot(b.vx,b.vy);b.vx*=sp/v;b.vy*=sp/v;for(int ax=0;ax<2;ax++){F ox=b.x,oy=b.y;(ax?b.y:b.x)+=(ax?b.vy:b.vx)*dt;F qx=b.x+(ax?0:(b.vx>0?GB:-GB)),qy=b.y+(ax?(b.vy>0?GB:-GB):0);int i=lround(qx/GC)+GN/2,j=lround(qy/GC)+GN/2;int g=(i<0||j<0||i>=GN||j>=GN)?-1:ge[j][i];if(g!=b.id){b.x=ox;b.y=oy;(ax?b.vy:b.vx)*=-1;F ta=(rnd()-.5f)*.22f,c=cos(ta),s=sin(ta),q=b.vx*c-b.vy*s;b.vy=b.vx*s+b.vy*c;b.vx=q;if(g>=0){ge[j][i]=b.id;gf[j][i]=1;ev.push_back({t,0,(F)b.id,b.x/540});}}}}
 if(t>=GT+.6f){tE=t;DUR=GT+3.2f;win=0;for(int c=1;c<4;c++)if(an(c)>an(win))win=c;ev.push_back({t,2,0,0});ev.push_back({t,4,(F)win,0});ev.push_back({t,5,(F)lround(an(win)*1000),0});burst_(0,0,COL[win],900,1600);}}
void geb_d(F t){for(int j=0;j<GN;j++)for(int i=0;i<GN;i++){int g=ge[j][i];if(g<0)continue;F k=.34f+.9f*gf[j][i];if(tE<1e8)k=g==win?.34f+.5f*exp(-(t-tE)*2)+.15f*sin(t*8+i+j):.10f;int x0=CX+(i-GN/2)*GC-GC/2+1.5f,y0=CY+(j-GN/2)*GC-GC/2+1.5f;for(int b=0;b<33;b++)for(int a=0;a<33;a++)ad(x0+a,y0+b,COL[g],k);}
 drawdeb();if(tE>1e8)for(auto&b:ks){for(int q=6;q>0;q--)ball(b.x-b.vx*q*.007f,b.y-b.vy*q*.007f,GB*(1-q*.08f),{1,1,1},0,.12f,false);ball(b.x,b.y,GB,{1.1f,1.1f,1.1f},.4f,1);}
 F q=-470;for(int c=0;c<4;c++){F w=940*an(c);line(q+3,-545,q+w-3,-545,34,COL[c],.85f);q+=w;}}
int main(int n,char**a){int m=a[1][0]=='m'?0:a[1][0]=='r'?1:a[1][0]=='l'?2:3;bool info=!strcmp(a[2],"info");int f0=0,f1=1<<30,st=1;const int SEED[4]={6,7,8,8};sd=SEED[m];if(getenv("SEED"))sd=atoi(getenv("SEED"));if(info&&n>3)sd=atoi(a[3]);if(!info){f0=atoi(a[3]);f1=atoi(a[4]);if(n>5)st=atoi(a[5]);}
 sd=sd*7919+13;for(int i=0;i<9;i++)rnd();if(!info||m!=1){pr.resize(W*H);pa.resize(W*H);for(int j=0;j<H;j++)for(int i=0;i<W;i++){pr[j*W+i]=hypot(i-CX,j-CY);pa[j*W+i]=atan2(j-CY,i-CX);}}
 if(m==0){x=0;y=-100;vx=420;vy=-300;}if(m==1)ren_i();if(m==2)let_i();if(m==3)geb_i();
 vector<unsigned char> o(W*H*3);for(int f=0;f<f1&&f<lround(DUR*FPS)&&f<75*FPS;f++){F t=(F)f/FPS;
  if(!info&&f>=f0&&(f-f0)%st==0){fill(im.begin(),im.end(),0);if(m==0)mil_d(t);else if(m==1)ren_d(t);else if(m==2)let_d(t);else geb_d(t);bloom(4,4.5f,m==3?.3f:.5f);bloom(12,6,m==3?.25f:.45f);if(tE<1e8){F q=1.3f*exp(-(t-tE)*10);if(q>.01f)for(F&v:im)v+=q;}
   for(size_t i=0;i<o.size();i++){F v=1-exp(-im[i]*1.4f);o[i]=min(255.f,255*pow(v,.88f)+.5f);}fwrite(o.data(),1,o.size(),stdout);}
  for(int s=0;s<SUB;s++){F u=t+(F)s/(SUB*FPS),dt=1.f/(SUB*FPS);if(m==0)mil_s(u,dt);else if(m==1)ren_s(u,dt);else if(m==2)let_s(u,dt);else geb_s(u,dt);}
  if(m==0){tr.push_back({x,y});if(tr.size()>14)tr.erase(tr.begin());}}
 if(info){printf("{\"dur\":%.2f,\"tE\":%.3f,\"win\":%d,\"ev\":[",DUR,tE,win);for(size_t i=0;i<ev.size();i++)printf("%s[%.3f,%d,%.0f,%.2f]",i?",":"",ev[i].t,ev[i].k,ev[i].v,ev[i].p);puts("]}");}}
