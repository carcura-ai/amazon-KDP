// Bazerman & Samuelson 1983: Wert 8 $, mittlere Schätzung 5,13 $, mittleres Höchstgebot 10,01 $
const DUR=36.3;
S('this',t=>{gl();base();glas(540,1.25,{t:'$ ?'});big('YOUR BID?')});
S('the',t=>{base(440);for(let i=0;i<4;i++)fig(150+i*260,FL,330,{hero:i==0,v:i?160:255,ar:[2.4,.1]});['$4','$6','$5','$10'].forEach((s,i)=>card(150+i*260,600,170,100,s,{g:i==3,s:spr(p(t,Q('highest')-.05+i*.1,.35))}));big('HIGHEST WINS',{k:K('wins')})},'highest:pop wins:stamp');
S('what',t=>{gl();base();man(270,{ar:[.5,2.2]});glas(760,1.1);big('WHAT DO YOU BID?',{k:K('bid#2')})},'do:pop bid#2:impact');
S('researchers',t=>{base(440);fig(190,FL,390,{v:255,ar:[1.4,.3]});glas(430,.7);for(let i=0;i<4;i++)fig(640+i*115,FL,250,{v:150+i*15,ar:[2.4,.1]});big('A REAL TEST',{k:K('students')})},'students:pop again#2:tick');
S('there',t=>{gl();base();glas(540,1.25,{t:'$8'});big('INSIDE: $8',{c:GOLD,k:K('eight')})},'eight:drop');
S('most',t=>{bars([[300,257,'$5.13','AVERAGE GUESS','#cfcfcf','guessed'],[780,400,'$8','REAL VALUE',GOLD]])},'guessed:pop low:boom');
S('but',t=>{bars([[300,320,'$8','VALUE',GOLD],[780,400,'$10.01','WINNING BID','#fff','paid']])},'winner:pop paid:tick ten:cash');
S('he',t=>{gl();base();man(540,{al:[2,.4],ar:[2,.4]});glas(860,.6);big('HE WON',{c:GOLD,k:K('won')})},'won:ding');
S('and#2',t=>{base();man(540,{nod:.9,al:[1.2,1],ar:[1.2,1]});big('-$2',{z:300,y:430,k:K('two')})},'lost:pop two:drop');
S('why',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('WHY?',{c:GOLD,k:K('why')})},'why:impact');
S('because',t=>{base(440);line(120,FL-250,960,FL-250,8,GOLD);lab('REAL VALUE',250,FL-285,36,GOLD);[90,170,130,210,430].forEach((h,i)=>{const k=out(p(t,Q('because')+i*.12,.4));bar(180+i*180,110,h*k,i==4?'#fff':'#777')});big('MOST WRONG = WINNER',{k:K('wrong')})},'because:pop wrong:stamp');
S('same',t=>{base(440);house(540,FL,1.7);for(let i=0;i<4;i++)fig([110,250,830,970][i],FL,250,{v:160,ar:[2.3,.2],al:[2.3,.2]});big('THE HOUSE',{k:K('house')})},'house:pop everybody:pop');
S('same#2',t=>{base(440);carS(540,FL,1.7);at(850,640,1,()=>{rr(-90,-34,180,68,14);c.fillStyle='#dcb06a';c.fill();rr(-12,30,24,150,8);c.fill()},-.5-.5*Math.max(0,Math.sin(t*7)));big('THE AUCTION',{k:K('auction')})},'car:pop auction:stamp');
S('so',t=>{base();man(540,{ar:[1.4,.3]});card(850,740,230,130,'$10',{g:1});big('NOBODY ELSE?',{k:K('nobody')})},'nobody:pop price:pop');
S('what#2',t=>{gl();base(440);man(300,{look:1.5});for(let i=0;i<3;i++)fig(660+i*140,FL,330,{v:140,look:-1});big('WHAT DO THEY KNOW?',{k:K('know')})},'they:pop know:impact');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
