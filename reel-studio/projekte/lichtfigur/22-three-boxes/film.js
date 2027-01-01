// Ziegenproblem mit Geld. Wechseln gewinnt 2/3. Granberg & Brown 1995: 13 % von 228 wechselten
const DUR=33.1;
const dr=(o={})=>{base(460,.2);[190,540,890].forEach((x,i)=>kist(x,1.15,i+1,(o[i+1]||{})))};
S('three',t=>{gl();dr();Bg('?',190,620+10*Math.sin(t*4),150,GOLD);Bg('?',540,620+10*Math.sin(t*4+1),150,GOLD);Bg('?',890,620+10*Math.sin(t*4+2),150,GOLD);big('$1,000,000',{c:GOLD})});
S('pick',t=>{gl();const k=Math.floor(t*7)%3;dr({[k+1]:{g:1}});big('PICK ONE',{k:K('pick')})},'pick:stamp');
S('you',t=>{dr({1:{g:ON('box')}});arrow(190,560,190,0);Bg('YOU',190,700,84*P('box'),GOLD);big('BOX 1',{k:K('one#4')})},'box:pop one#4:ding');
S('i',t=>{base();fig(540,FL,420,{v:170,look:Math.sin(t*2)});bub(540,470,560,130,0,{k:p(t,Q('know')-.05,.4),text:'I know where it is',size:56})},'know:pop money:ding');
S('so',t=>{const k=K('open',.6);dr({1:{g:1},3:{open:k}});Bg('YOU',190,700,84,GOLD);big(ON('empty')?'EMPTY':'BOX 3',{k:ON('empty')?K('empty'):K('three#2')})},'open:whip empty:drop');
S('now',t=>{gl();dr({1:{g:1},3:{open:1,al:.35}});if(ON('switch'))arrow(230,620,520,K('switch',.5),'#fff',20);big(ON('switch')?'OR SWITCH?':'KEEP IT?',{k:ON('switch')?K('switch'):K('keep')})},'keep:pop switch:whip');
S('fifty',t=>{base();card(300,760,330,220,'50%',{s:P('fifty')});card(780,760,330,220,'50%',{s:P('fifty#2'),g:1});cross(540,760,260,K('no'),'#fff',30);big(ON('no')?'NO':'50 / 50?')},'fifty:pop fifty#2:pop no:drop');
S('your#2',t=>{base();card(540,760,420,280,'1 / 3',{s:P('one#5')});big('YOUR PICK',{k:K('pick#2')})},'pick#2:pop one#5:stamp');
S('that',t=>{base();card(540,760,420+10*Math.sin(t*8),280,'1 / 3');big('NEVER CHANGED',{k:K('never')})},'never:boom');
S('so#2',t=>{gl();bars([[300,200,'1/3','KEEP','#cfcfcf','other'],[780,400,'2/3','SWITCH',GOLD,'two']]);},'other:pop two:impact');
S('in#3',t=>{pct(13,'thirteen','SWITCHED',{c:'#fff'})},'thirteen:drop',{nofl:1});
S('because',t=>{base();man(330,{nod:.8,al:[.5,1.9],ar:[.5,1.9],lean:.1});kist(760,1.3,1,{open:1});big('FEELS WORSE',{k:K('worse')})},'losing:brk worse:boom');
S('so#3',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,740,270,150,'KEEP',{s:P('keep#2')});card(900,740,270,150,'SWITCH',{g:1,s:P('switch#2')});big('YOU?',{k:K('you#3')})},'you#3:impact keep#2:pop switch#2:pop');
S("tell#1",t=>ruf('kommentar',"tell#1"),"tell#1:pop");
END();
