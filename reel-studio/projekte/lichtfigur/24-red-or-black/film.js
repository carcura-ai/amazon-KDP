// Monte Carlo 18.08.1913: 26-mal Schwarz (Überlieferung). Jede Drehung ist unabhängig.
const DUR=33.5;
const reihe=(n,y=560,r=34)=>{for(let i=0;i<n;i++)chip(135+(i%10)*90,y+Math.floor(i/10)*88,r)};
S('the',t=>{gl();rad_(540,850,220,t*2.6);reihe(10,560);big('RED NEXT?',{c:'#E0423D'})},'',{nofl:1});
S('do',t=>{gl();base();man(300,{ar:[1.4,.3]});chip(760,780,130*P('red'),'#C62F2B','?');big('BET ON RED?',{k:K('red')})},'bet:pop red:impact');
S('monte',t=>{base(460);c.fillStyle='#d9d9d9';c.fillRect(200,760,680,320);c.beginPath();c.moveTo(170,760);c.lineTo(540,600);c.lineTo(910,760);c.fill();for(let i=0;i<6;i++){c.fillStyle='#8d8d8d';c.fillRect(250+i*108,800,40,280)}Bg('CASINO',540,715,60,'#111');big('1913',{c:GOLD,k:K('nineteen')});sub('MONTE CARLO')},'monte:pop nineteen:stamp');
S('black#2',t=>{rad_(540,850,220,t*4);reihe(10+Math.floor(5*K('came',1.2)),540);big('BLACK',{k:K('black#2')})},'black#2:pop again:boom',{nofl:1});
S('and',t=>{rad_(540,850,220,t*5);reihe(15+Math.floor(5*K('again#2',.8)),520);big('AND AGAIN')},'again#2:boom',{nofl:1});
S('people',t=>{base();for(let i=0;i<14;i++){const k=out(p(t,Q('threw')+i*.07,.5));if(k>0)bill(lerp(i%2?1200:-120,540+(i%4-1.5)*70,k),lerp(500,980-Math.floor(i/4)*52,k),.36,'$',{size:120,r:(i%3-1)*.12})}big('ALL ON RED',{c:'#E0423D',k:K('red#2')})},'threw:whip red#2:cash');
S('it',t=>{base();man(540,{al:[2.2,.2],ar:[2.2,.2],nod:-.5});big(ON('right')?'RIGHT?':'IT HAD TO COME',{k:ON('right')?K('right'):K('had')})},'had:pop right:pop');
S('twenty-six',t=>{reihe(Math.round(26*io(p(t,Q('twenty-six')-.1,.9))),690,36);big('26×',{z:300,y:470,k:K('twenty-six')});sub('BLACK',{y:290})},'twenty-six:drop',{nofl:1});
S('the#2',t=>{base();for(let i=0;i<10;i++)bill(120+i*95,540+((t*330+i*97)%560),.4,'$100',{size:90,r:Math.sin(t*2+i)*.6,al:.8});man(540,{nod:.8,al:[.4,2],ar:[.4,2]});big('MILLIONS LOST',{k:K('millions')})},'lost:brk millions:boom');
S('why',t=>{gl();base();chip(540,790,170,'#C62F2B','?');big('WHERE IS RED?',{k:K('red#3')})},'why:pop red#3:impact');
S('because',t=>{rad_(540,810,270,t*1.2);big('NO MEMORY',{k:K('no')})},'no:stamp memory:ding',{nofl:1});
S('every',t=>{const x=i=>i?780:300;[0,1].forEach(i=>{const k=P(i?'odds':'spin');chip(x(i),760,150*k,i?'#C62F2B':'#0b0b0b')});big('SAME ODDS',{k:K('same')})},'spin:pop odds:pop same:stamp',{nofl:1});
S('you#2',t=>{base();kopf(540,790,230,()=>{for(let i=0;i<6;i++)chip(430+(i%3)*110,730+Math.floor(i/3)*110,36)});big('A PATTERN',{k:K('pattern')})},'pattern:pop',{nofl:1});
S('the#6',t=>{rad_(540,810,270,t*3);big('NOTHING',{k:K('nothing')})},'nothing:drop',{nofl:1});
S('so',t=>{gl();base();man(540,{h:380});for(let i=0;i<5;i++)kal(160+i*190,590,.5*spr(p(t,Q('five')-.05+i*.1,.35)),':(','DAY '+(i+1));big('ARE YOU DUE?',{k:K('due')})},'five:pop due:impact good:ding');
END();
