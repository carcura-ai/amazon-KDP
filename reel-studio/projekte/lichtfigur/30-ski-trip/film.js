// Arkes & Blumer 1985, Experiment 1: 33 von 61 (54 %) wählen die teurere, schlechtere Reise
const DUR=33.2;
const ber=()=>{base(440,.18);berg(280,250,330,'#5c5c5c');berg(800,270,440,'#a8a8a8');schnee()};
S('you',t=>{gl();ber();tag(280,630,1,'$100');tag(800,540,1,'$50',{fill:'#eee'});big('WHICH TRIP?')});
S('and',t=>{ber();tag(800,540,1.1*P('fifty'),'$50');ski(720+90*Math.sin(t*2),960-60*Math.sin(t*2),.6,.45);big('THE BETTER ONE',{k:K('better')})},'fifty:cash better:ding');
S('same',t=>{base();kal(300,790,1.15,'SAT','TRIP A',{g:1});kal(780,790,1.15,'SAT','TRIP B');big('SAME WEEKEND',{k:K('weekend')})},'same:pop weekend:boom');
S('which',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,720,260,150,'$100',{g:1,s:P('which')});card(900,720,260,150,'$50',{s:P('one#3')});big('WHICH ONE?',{k:K('which')})},'which:pop one#3:pop go:impact');
S('the',t=>{ber();ski(620+130*Math.sin(t*2.4),930-70*Math.sin(t*2.4),.85,.35);tag(230,560,.8,'$50');big('MORE FUN',{c:GOLD,k:K('more')})},'more:ding');
S('and#2',t=>{base();for(let i=0;i<8;i++)bill(150+i*112,900-p(t,Q('gone')-.2,1)*(500+i*60)-(i%2)*60,.5,'$',{size:110,r:.2*Math.sin(t*4+i),al:1-.8*p(t,Q('gone')-.1,.9)});big('ALREADY GONE',{k:K('gone')})},'gone:whoosh');
S('but',t=>{pct(54,'fifty-four','PICKED THE WORSE TRIP',{c:'#fff'})},'study:tick fifty-four:drop',{nofl:1});
S('why',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big(ON('cost')?'IT COST MORE':'WHY?',{c:GOLD,k:ON('cost')?K('cost'):K('why')})},'why:impact cost:cash');
S('you#4',t=>{base();man(540,{ar:[1.9,.5]});big('YOU DO IT TOO',{k:K('too')})},'too:stamp');
S('you#5',t=>{base();film_(700,740,1.1);man(230,{h:340,nod:1});big('THE BAD MOVIE',{k:K('bad')})},'bad:pop movie:pop');
S('you#6',t=>{base();carS(400,FL,1.35,{old:1});for(let i=0;i<5;i++){const k=(t*.8+i*.2)%1;bill(980-430*k,640+260*k,.34*(1-.5*k),'$',{size:120,r:k*3})}big('THE MONEY PIT',{k:K('eats')})},'car:pop eats:brk');
S('so',t=>{gl();base();man(540);big('ONE QUESTION',{k:K('question')})},'question:stamp');
S('if',t=>{gl();base();tag(540,760,1.6*(1+.03*Math.sin(t*6)),'FREE');big(ON('still')?'STILL CHOOSE IT?':'IF IT WERE FREE',{k:ON('still')?K('still'):K('free')})},'free:cash still:impact');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
