// Ultimatumspiel, Güth/Schmittberger/Schwarze 1982: Angebote um 20 % werden etwa zur Hälfte abgelehnt, Schnitt der Angebote rund 40 %
const DUR=37.4;
const teil=(a,o={})=>{base(420,.2);man(200,{look:1.4,h:380});fig(880,FL,380,{v:150,look:-1.2,al:[1.1,.6]});const n=10,g=Math.round(a/10);for(let i=0;i<n;i++){const me=i<g;at(me?200+(i%2)*90-45:880-(i%4)*52+78,me?600-Math.floor(i/2)*44:600-Math.floor(i/4)*44,1,()=>coinF(0,0,24,.3*Math.sin(NOW*3+i),''))}};
S('a',t=>{gl();teil(20);Bg('$20',200,480,96);Bg('$80',880,445,76,GOLD);big('TAKE IT?',{y:315,z:150})});
S('he',t=>{base();fig(540,FL,420,{v:150,al:[1.5*K('offer'),.4],look:-1});bill(540,560,.9*P('offer'),'$100',{size:86});big('HE MUST SHARE',{k:K('share'),y:380})},'offer:pop share:stamp');
S('say',t=>{base();man(270);fig(810,FL,400,{v:150});cross(540,760,150,K('no'),'#fff',24);big('NO = $0 FOR BOTH',{k:K('nobody')})},'no:stamp nobody:boom');
S('he#2',t=>{teil(20*K('twenty'));Bg('$20',200,480,96*P('twenty'));Bg('$80',880,445,76*P('twenty'),GOLD);big('HE OFFERS $20',{y:315,z:120,k:K('twenty')})},'twenty:cash');
S('do',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(200,760,260,150,'YES',{g:1,s:P('you#3')});card(880,760,260,150,'NO',{s:P('take')});big('TAKE IT?',{k:K('take')})},'you#3:pop take:impact');
S('twenty#2',t=>{base();bar(300,250,300*K('twenty#2',.6),GOLD);bar(780,250,8,'#777');Bg('$20',300,700,130,GOLD);Bg('$0',780,1000,130,'#aaa');big('20 > 0',{k:K('more')})},'twenty#2:pop more:ding');
S('so',t=>{base();man(540,{ar:[2.2,.2]});card(790,560,250,130,'YES',{g:1,s:P('yes')});big('LOGIC',{k:K('logic')})},'logic:pop yes:ding');
S('but',t=>{pct(50,'half','SAY NO TO ABOUT $20',{c:'#fff'})},'experiments:tick half:drop',{nofl:1});
S('people',t=>{base();const k=p(t,Q('give'),1.2);man(250,{ar:[1.6,.3],look:1.4});bill(430+420*k,720-160*Math.sin(3.14*k),.7,'$20',{r:k*3});fig(880,FL,400,{v:150,lean:.12*K('punish')});big('JUST TO PUNISH',{k:K('punish')})},'give:whip punish:boom');
S('why',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('WHY?',{c:GOLD})},'why:impact');
S('because',t=>{base();const a=.22*Math.sin(t*2)*(1-K('fairness'))+.2*K('fairness');line(540,620,540,FL,16,'#ddd');at(540,620,1,()=>{line(-280,0,280,0,14,'#fff');for(const d of[-1,1]){line(280*d,0,280*d,120,5,'#aaa');c.fillStyle='#ddd';c.beginPath();c.arc(280*d,120,92,0,3.1416);c.fill()}for(let i=0;i<4;i++)coinF(-280,98-i*24,34,0,'$');Bg('FAIR',280,84,62)},a);big(ON('fairness')?'WE COUNT FAIRNESS':'NOT ONLY MONEY',{k:ON('fairness')?K('fairness'):K('money')})},'money:pop fairness:stamp');
S('and#2',t=>{base();fig(540,FL,400,{v:200,nod:.8*Math.sin(t*5)});big('THEY KNOW',{k:K('know')})},'know:pop');
S('on',t=>{bars([[300,5,'$40','AVERAGE OFFER',GOLD,'forty'],[780,7,'$60','KEPT','#cfcfcf','forty']].map(q=>[q[0],q[1]*60,...q.slice(2)]));sub('ON AVERAGE',{y:330})},'average:tick forty:impact');
S('so#2',t=>{gl();base();man(540);['$10','$20','$30','$40'].forEach((s,i)=>card([170,170,910,910][i],[650,860,650,860][i],230,130,s,{g:i%2,s:spr(p(t,Q('what')+i*.18,.35))}));big('YOUR LOWEST?',{k:K('lowest')})},'what:pop lowest:stamp take#2:ding');
S("write#1",t=>ruf('kommentar',"write#1"),"write#1:pop");
END();
