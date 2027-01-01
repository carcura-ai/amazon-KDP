// Golden Balls: van den Assem, van Dolder, Thaler, Management Science 2012: 53 % kooperieren
const DUR=34.8;
const paar=(a={},b={})=>{base(440,.22);man(230,{look:1.3,...a});fig(850,FL,400,{v:175,look:-1.3,...b})};
const topf=(s=1)=>{for(let i=0;i<4;i++)bill(540+(i%2?16:-16),900-i*42,.62*s,'$25K',{size:80})};
S('one',t=>{gl();paar();topf();card(230,560,280,130,'SPLIT',{g:1});card(850,560,280,130,'STEAL');big('$100,000',{c:GOLD})});
S('split',t=>{gl();base();card(290,740,400,240,'SPLIT',{g:1,s:P('split')});card(790,740,400,240,'STEAL',{s:P('steal')});big('YOUR CHOICE')},'split:pop steal:stamp');
S('both',t=>{const k=K('half',.6);paar({ar:[.9,.4]},{al:[.9,.4]});bill(lerp(540,300,k),700,.65,'$50K',{size:80});bill(lerp(540,780,k),700,.65,'$50K',{size:80});big('$50K EACH',{k:K('half'),c:GOLD})},'split#2:pop half:cash');
S('you#3',t=>{const k=K('take',.6);paar({al:[2,.4],ar:[2,.4]},{nod:.7});for(let i=0;i<4;i++)bill(lerp(540,235,k)+(i%2?14:-14),lerp(860,620,k)-i*36,.5,'$25K',{size:80});big('YOU TAKE IT ALL',{k:K('all')})},'steal#2:whip all:cash');
S('both#2',t=>{paar({nod:.7,al:[1.2,1],ar:[1.2,1]},{nod:.7,al:[1.2,1],ar:[1.2,1]});if(!ON('nobody'))topf();else burst(540,840,t,Q('nobody'),18,GOLD);big('$0',{z:300,k:K('nobody')})},'steal#3:pop nobody:drop');
S('what',t=>{gl();base();const k=Math.floor(t*5)%2;man(540);card(180,720,290,160,'SPLIT',{g:k});card(900,720,290,160,'STEAL',{g:!k});big('PICK',{k:K('pick')})},'pick:impact');
S('this',t=>{base();rr(190,520,700,440,40);c.fillStyle='#1c1c1c';c.fill();c.strokeStyle='#fff';c.lineWidth=14;c.stroke();fig(400,930,300,{hero:1,look:1});fig(680,930,300,{v:170,look:-1});line(540,520,430,440,10);line(540,520,650,440,10);big('REAL TV SHOW',{y:360,k:K('real')})},'real:stamp tv:pop');
S('fifty-three',t=>{pct(53,'fifty-three','CHOSE TO SPLIT')},'fifty-three:impact',{nofl:1});
S('the',t=>{base();for(let i=0;i<5;i++)fig(180+i*180,FL,300,{v:150,al:[1.9,.5+.3*Math.sin(t*9+i)],ar:[1.9,.5]});bill(540,560,.8,'$100K',{size:80});big('47% GRABBED',{k:K('rest')})},'rest:pop everything:boom');
S('and#3',t=>{base();man(540,{look:0});for(const d of[-1,1])line(540+d*lerp(400,190,K('trap',.25)),620,540+d*lerp(400,190,K('trap',.25)),FL,18,'#ddd');big('THE TRAP',{k:K('trap'),c:GOLD})},'trap:drop');
S('whatever',t=>{base();[['HE SPLITS','$50K','$100K'],['HE STEALS','$0','$0']].forEach(([l,a,b],i)=>{const y=660+i*230,k=P(i?'stealing':'whatever');if(!k)return;lab(l,210,y,40,'#fff');card(480,y,210,140,a,{s:k});card(780,y,250,140,b,{g:1,s:k})});lab('SPLIT',480,545,38);lab('STEAL',780,545,38,GOLD);big('NEVER LESS',{k:K('never'),y:400})},'whatever:pop stealing:pop never:stamp');
S('so',t=>{paar({walk:t*8,look:-1,nod:.5},{walk:t*8,look:1,nod:.5});big('$0 + $0',{k:K('nothing')})},'clever:pop nothing:boom');
S('who',t=>{gl();base();man(540,{ar:[1.3,.6],al:[1.3,.6]});c.fillStyle='#8c8c8c';c.beginPath();c.ellipse(850,1000,120,38,0,0,7);c.fill();c.fillStyle='#C62F2B';c.beginPath();c.ellipse(850,970+6*Math.sin(t*6),92,46,0,0,7);c.fill();big('WHO DO YOU TRUST?',{k:K('trust')})},'trust:stamp button:pop');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
