// Frederick 2005 (Cognitive Reflection Test): Ball 0,05 $, Schläger 1,05 $
const DUR=29.0;
const bb=(a=1,b=1)=>{keule(400,820,.95*a,-.5);baseb(830,900,105*b)};
S('a',t=>{gl();base(420);bb();big('$1.10',{c:GOLD});sub('BOTH TOGETHER',{y:215});Bg('?',830,700,150,'#fff')});
S('the',t=>{base(420);bb();const k=K('more');if(k)tag(400,600,k,'+$1.00');big('BAT = BALL + $1',{k:K('more')})},'bat#2:whip more:stamp');
S('how',t=>{gl();base();baseb(540,790,170*(1+.04*Math.sin(t*6)));big('THE BALL?',{k:K('much')})},'much:pop ball#3:ding');
S('ten#2',t=>{base();baseb(540,830,140);tag(540,620,1.3*P('ten#2'),'10¢');cross(540,620,190,K('wrong'),'#fff',28);big('WRONG',{k:K('wrong')})},'ten#2:pop wrong:drop');
S('if',t=>{base(420);bb();Bg('10¢',830,740,84*P('ten#3'),GOLD);Bg('$1.10',330,620,96*P('one#3'));big('LET\'S CHECK')},'ten#3:pop bat#3:pop');
S('together',t=>{base(420);bb(.8,.8);big('$1.20',{k:K('twenty')});cross(540,400,180,K('twenty',.7),GOLD,20)},'twenty:stamp');
S('the#6',t=>{gl();base();baseb(540,850,130);big('5¢',{c:GOLD,z:300,y:480,k:K('five')})},'answer:tick five:drop');
S('your',t=>{kopf(540,800,250,()=>{gear(480,770,80,9,t*3,'#aaa');gear(610,840,64,8,-t*3.6,GOLD)});big('BRAIN FIRST',{k:K('brain')})},'brain:pop number:ding',{nofl:1});
S('before',t=>{base();man(300,{al:[1.5,1],ar:[.4,2]});['+','−','×','='].forEach((s,i)=>Bg(s,620+(i%2)*200,660+Math.floor(i/2)*210,170,i%2?GOLD:'#fff'));big('MATH LATER',{k:K('math')})},'math:stamp');
S('it',t=>{base();for(let i=0;i<9;i++){const y=560+i*52,x=((i*310+t*1500)%1500)-250;line(x,y,x+220,y,8,'#555')}man(540,{lean:.25,walk:t*18});big('FAST',{k:K('fast')})},'fast:whip');
S('it#2',t=>{gl();base();man(540,{al:[2,.4],ar:[2,.4]});big('SURE',{k:K('sure')})},'sure:impact');
S('that',t=>{base();const k=p(t,Q('expensive'),1.3);for(let i=0;i<9;i++)bill(160+i*96,560+((k*620+i*83)%520),.42,'$100',{r:Math.sin(t*3+i)*.5,size:90,al:.9});man(540,{al:[1.3,1],ar:[1.3,1],nod:.5});big('EXPENSIVE',{k:K('expensive'),c:GOLD})},'expensive:cash mistakes:boom');
S('send',t=>{gl();base();man(270,{ar:[1.4,.3]});fig(830,FL,400,{v:190});bub(800,560,300,150,20,{k:p(t,Q('ten#5')-.05,.4),text:'10¢!',size:84});arrow(380,820,680,K('someone',.5),GOLD)},'send:whoosh someone:pop ten#5:ding');
END();
