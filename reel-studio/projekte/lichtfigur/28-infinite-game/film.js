// St.-Petersburg-Spiel (Nikolaus Bernoulli 1713): Start 2 $, Kopf verdoppelt, Erwartungswert unendlich, 50 % enden bei 2 $
const DUR=36.0;
const muenze=(x,y,r,v,s)=>coinF(x,y,r,v,s||(Math.cos(v)>0?'H':'T'));
S('i',t=>{gl();base();man(290,{ar:[1.9,.3],look:1.2});muenze(720,700-80*Math.abs(Math.sin(t*2.4)),130,t*7);big('WHAT WOULD YOU PAY?')});
S('every',t=>{base();const n=1+Math.floor(4*p(t,Q('heads'),1.3));for(let i=0;i<n;i++)muenze(200+i*170,800,72,.2*Math.sin(t*3+i),'H');big('×2',{c:GOLD,z:300,y:480,k:K('doubles')})},'heads:coin doubles:impact');
S('how',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});card(180,720,250,140,'$10?',{s:P('much')});card(900,720,250,140,'$1000?',{g:1,s:P('pay')});big('YOUR PRICE?',{k:K('pay')})},'much:pop pay:stamp');
S('you#2',t=>{base();bill(540,800,1.2*P('two'),'$2',{size:120});big('START: $2',{k:K('two')})},'two:pop');
S('one',t=>{bars([[200,60,'$2','','#cfcfcf'],[540,130,'$4','1 HEADS','#fff','four'],[880,260,'$8','2 HEADS',GOLD,'eight']])},'four:pop eight:pop');
S('ten',t=>{gl();const k=K('thousand',.7);achse();kurve(q=>420*Math.pow(q,5),k,GOLD,16);big('$2,048',{c:GOLD,k});sub('10 HEADS IN A ROW')},'ten:tick thousand:cash',{nofl:1});
S('do',t=>{base();man(270,{ar:[1.4,1]});['½×2','½×2','½×2'].forEach(()=>{});for(let i=0;i<4;i++)txt('+ $1',720,600+i*110,84,i%2?GOLD:'#fff',{w:900,al:1});big('DO THE MATH',{k:K('math')})},'math:pop');
S('and',t=>{gl();big('∞',{z:620,m:900,y:760,c:GOLD,k:K('infinite')});sub('AVERAGE WIN',{y:400})},'average:tick infinite:drop',{nofl:1});
S('so',t=>{base(420);house(290,FL,1.3);carS(760,FL,1.05);pileB(540,FL,.8,4);big('PAY EVERYTHING?',{k:K('everything')})},'pay#2:pop everything:boom');
S('would#2',t=>{base();man(540,{look:Math.sin(t*9)*2});big('OF COURSE NOT',{k:K('course')})},'would#2:pop course:stamp');
S('half',t=>{pct(50,'half','GO HOME WITH $2',{c:'#fff'})},'half:impact two#4:ding',{nofl:1});
S('this',t=>{base();const w=1;[1713].forEach(()=>0);at(540,790,1,()=>{rr(-260,-190,520,380,14);c.fillStyle='#e9dfc8';c.fill();for(let i=0;i<5;i++)line(-190,-70+i*50,190-(i%2)*70,-70+i*50,9,'#8d7f62');Bg('1713',0,-130,76,'#3a2a14')},.03*Math.sin(t*2));big('300 YEARS OLD',{k:K('three')})},'three:paper');
S('an',t=>{base();const k=K('leave',.6);man(300,{al:[2*(1-k),.4],ar:[2*(1-k),.4],nod:.8*k});big(ON('leave')?'...AND LEAVE YOU BROKE':'THE AVERAGE PROMISES',{k:ON('leave')?K('leave'):K('average#2')});wallet(760,860,.95,{n:Math.round(4*(1-k))})},'promise:cash leave:whoosh broke:boom');
S('so#2',t=>{gl();base();man(300,{ar:[1.6,.3]});muenze(740,730-60*Math.abs(Math.sin(t*3)),130,t*7);big('SO?',{k:K('so#2')})},'so#2:pop price:impact');
S("write#1",t=>ruf('kommentar',"write#1"),"write#1:pop");
END();
