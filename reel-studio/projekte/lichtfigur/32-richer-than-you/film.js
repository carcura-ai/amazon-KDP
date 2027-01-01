// Solnick & Hemenway 1998: rund 50 % wählten 50.000 $ bei 25.000 $ der anderen statt 100.000 $ bei 200.000 $
const DUR=27.6;
const welt=(x,me,an,l,g=1)=>{bar(x-70,130,me*1.55*g,GOLD);bar(x+80,130,an*1.55*g,'#bdbdbd');Bg('$'+me+'K',x-70,FL-me*1.55*g-40,56,GOLD);Bg('$'+an+'K',x+80,FL-an*1.55*g-40,56,'#ddd');lab('YOU',x-70,FL+44,36,GOLD);lab('THEM',x+80,FL+44,36,'#fff');if(l)lab(l,x,520,46,'#fff')};
S('you',t=>{gl();base(460,.16);welt(270,50,25,'WORLD A');welt(790,100,200,'WORLD B');big('A OR B?')});
S('or',t=>{base(460,.16);welt(540,100,Math.max(1,Math.round(200*K('else',.6))),'WORLD B');big('YOU: $100K',{k:K('hundred')})},'hundred:pop else:whoosh two:stamp');
S('which',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,720,240,170,'A',{g:1,s:P('which')});card(900,720,240,170,'B',{s:P('world')});big('WHICH WORLD?',{k:K('world')})},'which:pop world:impact');
S('same',t=>{base();tag(300,760,.95,'$1.00');tag(780,760,.95,'$1.00');big('SAME PRICES',{k:K('prices')})},'prices:stamp');
S('so',t=>{base();pileB(300,FL-10,1,4);pileB(780,FL-10,1,8);big('B = 2× THE STUFF',{k:K('twice')})},'twice:cash');
S('easy',t=>{base();man(540,{al:[1.9,.4],ar:[1.9,.4]});big('EASY, RIGHT?',{k:K('easy')})},'easy:pop right:pop');
S('half',t=>{pct(50,'half','PICKED WORLD A',{c:'#fff'})},'half:tick fifty#2:drop',{nofl:1});
S('half#2',t=>{base(420);bar(540,300,lerp(440,220,K('half#2',.6)),GOLD);big('HALF THE MONEY',{k:K('half#2')})},'half#2:brk');
S('just',t=>{base(420);ped(540,860,260);ped(260,980,200);ped(820,980,200);fig(260,980,300,{v:140,nod:.6});fig(820,980,300,{v:140,nod:.6});fig(540,860,320,{hero:1,al:[2,.4],ar:[2,.4]});big('TO BE AHEAD',{k:K('ahead')})},'ahead:impact');
S('we',t=>{base();wallet(540,860,1.25,{n:3});big('ENOUGH?',{k:K('enough')});},'enough:pop');
S('we#2',t=>{base(440);man(260,{look:1.8});fig(820,FL,400,{v:170});for(let i=0;i<4;i++)coinS(420,FL-14-i*22,130,i);for(let i=0;i<8*K('more',.6);i++)coinS(660,FL-14-i*22,130,i);big('MORE THAN YOU?',{c:GOLD,k:K('more')})},'more:coin than:pop');
S('be#2',t=>{gl();base();man(540,{ar:[1.4,1]});big(ON('which#2')?'A OR B?':'BE HONEST',{k:ON('which#2')?K('which#2'):K('honest')})},'honest:pop which#2:stamp');
S("tell#1",t=>ruf('kommentar',"tell#1"),"tell#1:pop");
END();
