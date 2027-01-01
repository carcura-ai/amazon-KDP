// Gegenwartspräferenz (present bias), Beispiel nach Thaler: ein Monat mehr, 10 $ mehr, zweimal derselbe Tausch
const DUR=32.7;
const tausch=(a,b,l1,l2,x=1,y=1)=>{base(440);kal(290,800,1.15*x,a,l1,{g:1});kal(790,800,1.15*y,b,l2)};
S('one',t=>{gl();tausch('$100','$110','TODAY','1 MONTH');big('TAKE IT NOW?')});
S('what',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,720,260,150,'NOW',{g:1,s:P('do')});card(900,720,260,150,'WAIT',{s:P('you')});big('YOU?',{k:K('take')})},'do:pop you:pop take:impact');
S('now',t=>{base();man(540,{ar:[2.2,.3]});big('QUESTION 2',{k:K('second')})},'second:stamp');
S('one#3',t=>{tausch('$100','$110','1 YEAR','+1 MONTH',P('hundred#3'),ON('or#2')?P('or#2'):0);big('IN A YEAR',{k:K('year')})},'hundred#3:pop year:pop or#2:pop month#2:ding');
S('suddenly',t=>{base();man(300);uhr(760,760,170,t*.2);big('WAITING IS EASY',{k:K('easy')})},'waiting:tick easy:ding');
S('but',t=>{gl();base();card(290,760,390,240,'+1 MONTH',{s:1});card(790,760,390,240,'+$10',{g:1,s:1});big('SAME DEAL',{k:K('same')})},'same:drop month#3:pop ten#3:pop');
S('only',t=>{base();man(540,{ar:[2.2,.2]});big('ONE CHANGE',{k:K('changed')})},'changed:pop');
S('the#3',t=>{gl();base();kal(540,800,1.7*P('today#2'),'NOW','TODAY',{g:1});big('"TODAY"',{c:GOLD,k:K('today#2')})},'today#2:drop');
S('future',t=>{base();man(540,{al:[.9,1.6],ar:[.9,1.6]});uhr(850,620,100,t*.1);big('FUTURE YOU: PATIENT',{k:K('patient')})},'future:pop patient:ding');
S('today#3',t=>{base();man(270,{ar:[1.8,.3+.3*Math.sin(t*12)],lean:.1});pizza(750,790,1.15*P('pizza'));big('WANTS PIZZA',{c:GOLD,k:K('pizza')})},'wants:pop pizza:impact');
S('that',t=>{base();const n=Math.floor(p(t,Q('always'),1.5)*5);kal(540,800,1.6,['JAN','FEB','MAR','APR','MAY','JUN'][n],'START');big('NEXT MONTH',{k:K('next')})},'always:tick saving:pop next:boom');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
