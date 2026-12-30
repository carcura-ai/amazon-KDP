// Pferdehandel (klassisches Rätsel): −60 +70 −80 +90 = +20
const DUR=26.6;
S('you',t=>{gl();base(420);horse(500,1.35);tag(840,560,1,'$60',{r:.08});big('HOW MUCH PROFIT?')});
S('for',t=>{base(420);horse(560,1.25,{walk:t*6});man(190,{h:360,look:1.2});tag(560,600,P('sixty'),'-$60',{fill:'#e6e6e6'});big('BUY',{k:K('sixty')})},'sixty:cash');
S('you#2',t=>{base(420);horse(420+60*K('sell',.8),1.2,{walk:t*7});fig(900,FL,360,{v:160,look:-1});tag(560,600,P('seventy'),'+$70');big('SELL',{c:GOLD,k:K('sell')})},'sell:whip seventy:cash');
S('you#3',t=>{base(420);horse(600-40*K('buy#2',.8),1.2,{walk:-t*7});man(190,{h:360,look:1.2,ar:[1.3,.3]});tag(560,600,P('eighty'),'-$80',{fill:'#e6e6e6'});big('BUY BACK',{k:K('buy#2')})},'buy#2:whip eighty:cash');
S('and',t=>{base(420);horse(420+60*K('sell#2',.8),1.2,{walk:t*7});fig(900,FL,360,{v:160,look:-1});tag(560,600,P('ninety'),'+$90');big('SELL AGAIN',{c:GOLD,k:K('sell#2')})},'sell#2:whip ninety:cash');
S('how',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('HOW MUCH?',{k:K('much')})},'much:impact');
S('zero',t=>{base();[['$0','zero'],['$10','ten'],['$30','thirty']].forEach(([s,q],i)=>card(200+i*340,760,280,190,s,{g:i==1,s:P(q)}));big('YOUR ANSWER')},'zero:pop ten:pop thirty:pop');
S('this',t=>{base(420);const w=Math.sin(t*18)*12;man(330+w,{look:1.4,ar:[1.5,.2],lean:.1});fig(750+w,FL,400,{v:170,look:-1.4,al:[1.5,.2],lean:-.1});burst(540,800,t,Q('fight'),14,GOLD,120);big('FIGHT!',{k:K('fight')})},'people:pop fight:boom');
S('forget',t=>{base(420);horse(500,1.35,{col:'#4a4a4a'});cross(540,820,230,K('forget'),'#fff',28);big('FORGET IT',{k:K('horse#2')})},'forget:stamp');
S('sixty#2',t=>{base(420);card(300,680,260,140,'-$60',{s:P('sixty#2')});card(300,850,260,140,'-$80',{s:P('eighty#2')});big('OUT',{k:K('out')});Bg('$140',770,770,170*P('forty'))},'sixty#2:pop eighty#2:pop forty:stamp');
S('seventy#2',t=>{base(420);card(300,680,260,140,'+$70',{g:1,s:P('seventy#2')});card(300,850,260,140,'+$90',{g:1,s:P('ninety#2')});big('IN',{k:K('in')});Bg('$160',770,770,170*P('sixty#3'),GOLD)},'seventy#2:pop ninety#2:pop sixty#3:stamp');
S('twenty',t=>{gl();base();man(540,{al:[2,.4],ar:[2,.4],h:380});big('+$20',{c:GOLD,z:320,y:470,k:K('twenty')})},'twenty:drop');
S('you#5',t=>{base(420);horse(500,1.35);big('1 HORSE',{k:K('one#3')})},'one#3:pop');
S('but',t=>{base(420);horse(260,.85);horse(760,.85);card(270,620,220,110,'+$10',{g:1,s:P('two')});card(780,620,220,110,'+$10',{g:1,s:P('deals')});big('2 DEALS',{c:GOLD,k:K('two')})},'two:impact deals:pop');
S('send',t=>{gl();base();man(270,{ar:[1.4,.3]});fig(830,FL,400,{v:190});at(550+30*Math.sin(t*4),700,.55,()=>{c.translate(0,-FL);horse(0,1)});big(ON("don't")?"DON'T TELL":'SEND THIS',{k:ON("don't")?K("don't"):K('send')})},"send:whoosh don't:stamp");
END();
