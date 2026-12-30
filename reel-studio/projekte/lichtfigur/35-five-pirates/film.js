// Piratenspiel (Stewart, Scientific American 1999): Vorschlag 98-0-1-0-1, eigene Stimme + 2
const DUR=39.3;
const crew=(o={})=>{base(480,.2);for(let i=0;i<5;i++)pirat(140+i*200,{h:i?330:380,b:!i,...(o[i]||{})})};
S('five',t=>{gl();crew();truhe(540,.9);big('HOW MUCH FOR YOU?')});
S('you',t=>{gl();base();pirat(300,{b:1,h:430,ar:[1.4,.3]});truhe(760,1.35,'100');big('YOU SPLIT IT',{k:K('split')})},'captain:pop split:stamp');
S('if',t=>{crew({1:{al:[2.4,.1]},2:{al:[2.4,.1]}});['YES','YES'].forEach((s,i)=>card(340+i*200,560,150,90,s,{g:1,s:P('yes')}));big('HALF MUST SAY YES',{k:K('half')})},'half:pop yes:ding');
S('if#2',t=>{base();c.fillStyle='#3a2a14';c.fillRect(0,860,520,34);c.fillStyle='#1d3440';c.fillRect(0,1010,1080,70);for(let i=0;i<9;i++){c.fillStyle='#2f5566';c.beginPath();c.arc(60+i*125+20*Math.sin(t*3),1012,46,3.14,6.28);c.fill()}const k=p(t,Q('go'),1);at(400+300*k,860+260*k*k-90*Math.sin(3.14*k),1,()=>{c.translate(0,-FL);pirat(0,{b:1,h:300})},k*2);big('OVERBOARD',{k:K('overboard')})},'go:whip overboard:boom');
S('how',t=>{gl();base();pirat(540,{b:1,h:420,al:[1.3,1],ar:[1.3,1]});big('HOW MUCH?',{k:K('much')})},'much:pop keep:impact');
S('twenty',t=>{base();card(300,770,330,220,'20',{s:P('twenty')});card(780,770,330,220,'50',{g:1,s:P('fifty')});big('YOUR GUESS')},'twenty:pop fifty:pop');
S('ninety-eight',t=>{gl();base();truhe(540,1.5);big('98',{c:GOLD,z:340,y:460,k:K('ninety-eight')})},'ninety-eight:drop');
S('why',t=>{crew();big('WHY SAY YES?',{k:K('why')})},'why:pop yes#2:impact');
S('because',t=>{crew({2:{v:255},4:{v:255}});[540,940].forEach(x=>{Bg('!',x,620+8*Math.sin(t*6),120*P('two'),GOLD)});big('TWO KNOW IT',{k:K('two')})},'two:pop something:ding');
S('without',t=>{base();pirat(290,{h:380,nod:.6});pirat(790,{h:380,nod:.6});Bg('0',290,590,130*P('nothing'));Bg('0',790,590,130*P('nothing'));big('WITHOUT YOU: 0',{k:K('without')})},'without:pop nothing:boom');
S('so',t=>{gl();base();coinF(320,790,150*P('coin'),.3*Math.sin(t*3),'1');Bg('>',560,790,190);Bg('0',790,790,280,'#999');big('1 BEATS 0',{k:K('beats')})},'coin:coin beats:stamp');
S('two#2',t=>{crew({2:{al:[2.4,.1]},4:{al:[2.4,.1]},0:{al:[2.4,.1]}});[540,940].forEach(x=>coinF(x,620,50*P('coins#2'),t*2,'1'));if(ON('plus'))card(150,570,170,96,'YOU',{g:1,s:P('plus')});big(ON('done')?'DONE':'2 VOTES, 2 COINS',{k:ON('done')?K('done'):K('votes')})},'votes:pop coins#2:coin plus:pop done:impact');
S("it's",t=>{base();man(540,{h:0.01,hero:0});['98','0','1','0','1'].forEach((s,i)=>{bar(140+i*200,130,[440,4,16,4,16][i],i?'#cfcfcf':GOLD);Bg(s,140+i*200,FL-[490,54,66,54,66][i],80,i?'#fff':GOLD)});big('NOT FAIR',{x:640,m:700,k:K('fair')})},'not#2:pop fair:stamp');
S("it's#2",t=>{gl();base();pirat(300,{b:1,h:420,ar:[1.4,.3]});pirat(790,{h:370});coinF(560,740,46,t*3,'1');big('WITHOUT YOU?',{c:GOLD,k:K('without#2')})},'get#2:pop without#2:impact');
S('would#2',t=>{gl();base();pirat(540,{h:400});coinF(840,740,80,t*3,'1');big('1 COIN. YES?',{k:K('yes#3')})},'vote#3:pop yes#3:stamp coin#2:coin');
END();
