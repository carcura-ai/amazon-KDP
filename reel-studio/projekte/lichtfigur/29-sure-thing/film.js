// Kahneman & Tversky, Econometrica 1979, Problem 3/3': 80 % nehmen 3000 sicher; bei Verlusten 92 % das Risiko
const DUR=34.3;
const zwei=(m,a=1,b=1,g)=>{card(290,760,420,300,m+'$3,000',{s:a,g:!g});card(790,760,420,300,m+'$4,000',{s:b,g});lab('GUARANTEED',290,965,40);lab('80% CHANCE',790,965,40,GOLD)};
S('three',t=>{gl();base(440);zwei('');big('PICK ONE')});
S('what',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,720,280,140,'$3,000',{s:P('do')});card(900,720,280,140,'$4,000?',{g:1,s:P('you')});big('YOU?',{k:K('take')})},'do:pop you:pop take:impact');
S('eighty#2',t=>{pct(80,'eighty#2','TOOK THE SURE MONEY')},'eighty#2:impact sure:ding',{nofl:1});
S('now',t=>{base();const k=K('flip',.6);at(540,770,1,()=>{c.scale(1,Math.max(.05,Math.abs(Math.cos(k*3.14))));card(0,0,460,300,ON('it')?'-$3,000':'$3,000',{g:!ON('it')})});big('FLIP IT',{k:K('flip')})},'flip:whip it:boom');
S('you#2',t=>{base();man(290,{nod:.7,al:[.5,1.9],ar:[.5,1.9]});card(760,760,430,260,'-$3,000',{s:P('three#2')});big('YOU MUST LOSE',{k:K('lose')})},'lose:pop three#2:stamp');
S('or#2',t=>{base(440);zwei('-',1,P('eighty#3'),1);big('OR RISK IT',{k:K('chance#2')})},'eighty#3:pop chance#2:stamp');
S('what#2',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('WHAT NOW?',{k:K('now#2')})},'now#2:impact');
S('suddenly',t=>{pct(92,'ninety-two','GAMBLED',{c:'#fff'})},'suddenly:pop ninety-two:drop',{nofl:1});
S('same',t=>{base();card(290,760,380,220,'$3,000',{g:1});card(790,760,380,220,'-$3,000');Bg('=',540,760,150);big('SAME NUMBERS',{k:K('numbers')})},'numbers:pop');
S('opposite',t=>{base();arrow(520,680,200,K('opposite',.5),GOLD,22);arrow(560,880,880,K('choice',.5),'#fff',22);big('OPPOSITE',{k:K('opposite')})},'opposite:stamp choice:whip');
S('when',t=>{base();man(280);at(760,820,1.2*P('safe'),()=>{box(0,0,360,340,24,'#d9d9d9','#777',12);c.fillStyle='#8d8d8d';c.beginPath();c.arc(20,0,84,0,7);c.fill();for(let i=0;i<3;i++){const a=i*1.047+NOW*.5;line(20-Math.cos(a)*70,-Math.sin(a)*70,20+Math.cos(a)*70,Math.sin(a)*70,13,GOLD)}});big('WIN → SAFE',{k:K('safe')})},'win:pop safe:stamp');
S('when#2',t=>{base();cliffK();man(300+330*K('risks',.8),{h:300,al:[2,.4],ar:[2,.4],lean:.15,y:-90*Math.sin(3.14*K('risks',.8))});big('LOSE → RISK',{c:GOLD,k:K('lose#3')})},'lose#3:boom crazy:pop risks:whip',{nofl:1});
S('that',t=>{base();const k=p(t,Q('turns'),1.4);bar(540,260,lerp(330,20,k),k>.5?'#777':'#cfcfcf');man(230,{nod:.8*k});big(ON('terrible')?'TERRIBLE DAY':'BAD DAY',{k:ON('terrible')?K('terrible'):K('bad')})},'bad:pop terrible:drop');
S("what#3",t=>ruf('kommentar',"what#3"),"what#3:pop");
END();
