// Chen, Marmorstein, Tsiros, Rao, Journal of Marketing 2012: Bonuspackung +73 %. 3 zum Preis von 2 = 33 % Rabatt; 33 % mehr = nur 25 % günstiger
const DUR=36.1;
S('fifty',t=>{gl();base(440);flasche(290,1.35,{h:300,x:100});flasche(790,1.35,{h:220});tag(850,640,.8,'-33%');big('WHICH IS BETTER?')});
S('which',t=>{gl();base();man(540,{al:[1.4,.9],ar:[1.4,.9]});card(180,720,260,150,'+50%',{g:1,s:P('which')});card(900,720,260,150,'-33%',{s:P('deal')});big('YOUR PICK?',{k:K('better')})},'which:pop deal:pop better:impact');
S('neither',t=>{base();card(300,770,350,220,'+50%',{g:1});card(780,770,350,220,'-33%');Bg('=',540,770,150);big(ON('same')?'THE SAME':'NEITHER',{k:ON('same')?K('same'):K('neither')})},'neither:drop same:stamp');
S('three',t=>{base(440);for(let i=0;i<3;i++)flasche(230+i*310,1.2*spr(p(t,Q('three')-.05+i*.1,.35)));if(ON('two'))for(let i=0;i<2;i++)coinF(230+i*310,630,54*P('two'),.3*Math.sin(t*3),'$');big('3 FOR 2',{c:GOLD,k:K('two')})},'three:pop two:coin');
S('but',t=>{base();laden(540,1.7,'STORE');big('REAL STORE',{k:K('store')})},'real:pop store:pop');
S('the#3',t=>{bars([[300,240,'-33%','DISCOUNT','#cfcfcf'],[780,415,'+73%','50% MORE',GOLD,'seventy-three']]);sub('SOLD',{y:330})},'pack:pop seventy-three:impact');
S('why',t=>{gl();base();Bg('50',330,780,300*P('fifty#3'),GOLD);Bg('33',800,860,150*P('fifty#3'),'#aaa');big(ON('bigger')?'BIGGER NUMBER':'WHY?',{k:ON('bigger')?K('bigger'):K('why')})},'why:pop fifty#3:pop bigger:stamp');
S('now',t=>{base();man(540,{ar:[2.2,.3]});big('HARDER ONE',{k:K('harder')})},'harder:stamp');
S('thirty-three#2',t=>{gl();base(440);becher(300,960,1.6*P('coffee'),{g:1});becher(790,960,1.3*P('or#2'));tag(300,610,.8*P('coffee'),'+33%');tag(790,650,.8*P('or#2'),'-33%',{fill:'#eee'});big('WHICH NOW?',{k:K('off#2')})},'coffee:pop or#2:pop off#2:pop');
S('same#2',t=>{base();card(300,770,350,220,'+33%',{g:1});card(780,770,350,220,'-33%');cross(540,770,170,K('no'),'#fff',26);big(ON('no')?'NO':'SAME AGAIN?',{k:ON('no')?K('no'):K('same#2')})},'same#2:pop no:drop');
S('this',t=>{gl();bars([[300,300,'-25%','33% MORE','#cfcfcf'],[780,396,'-33%','33% OFF',GOLD,'discount']]);sub('SAVED PER CUP',{y:330})},'discount:cash wins:pop lot:impact');
S("don't",t=>{base();Bg('%',540,790,420,'#777');cross(540,790,210,K('look',.6),'#fff',28);big('NOT THE %',{k:K('percent#7')})},'look:pop percent#7:stamp');
S('look#2',t=>{gl();base();becher(400,960,1.7);tag(790,760,.95*P('price#2'),'$0.90');big('PRICE PER CUP',{c:GOLD,k:K('per')})},'price#2:pop cup:ding');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
