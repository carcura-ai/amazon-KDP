// Gestohlener Schein: Schaden 100 $ (70 $ Ware + 30 $ Wechselgeld)
const DUR=33.1;
S('a',t=>{gl();base(420);laden(780,1.35);thief(290,{ar:[1.6,.3],look:1.2});bill(500,640+10*Math.sin(t*3),.7,'$100',{size:90,r:-.12});big('HOW MUCH LOST?')});
S('then',t=>{base(420);laden(800,1.3);thief(lerp(80,420,K('comes',1)),{walk:ON('back')?0:t*12,look:1.2});big('HE\'S BACK',{k:K('back')})},'comes:whip back:stamp');
S('and',t=>{base(420);thief(230,{ar:[1.4,.3],look:1.2});tuete(780,1.3*P('food'),{t:'$70'});bill(500,640,.6*P('it'),'$100',{size:90});big('$70 OF FOOD',{k:K('seventy')})},'seventy:cash food:paper');
S('he#2',t=>{base(420);thief(280,{ar:[1.5,.3],look:1.2});[0,1,2].forEach(i=>bill(720,900-i*110,.7*spr(p(t,Q('thirty')-.05+i*.08,.35)),'$10'));big('$30 CHANGE',{c:GOLD,k:K('thirty')})},'thirty:coin');
S('how',t=>{gl();base();laden(540,1.7,'-$ ?');big('THE SHOP LOST?',{k:K('lose')})},'much:pop lose:impact');
S('one',t=>{base();card(300,760,360,210,'$130',{s:P('one')});card(780,760,360,210,'$200',{g:1,s:P('two')});big('OR...?',{k:K('two')})},'one:pop two:pop');
S('everybody',t=>{base(460);for(let i=0;i<5;i++){fig(140+i*200,FL,300,{v:150+i*20,look:Math.sin(t*3+i)});const k=p(t,Q('everybody')+i*.12,.35);bub(140+i*200,620,170,90,0,{k,text:['$30','$70','$130','$170','$200'][i],size:46})}big('EVERYBODY ARGUES',{k:K('number')})},'everybody:pop number:pop');
S('follow',t=>{gl();base();bill(540,790+14*Math.sin(t*4),1.4,'$100',{size:90});big('FOLLOW THE BILL',{k:K('bill#2')})},'follow:whoosh bill#2:stamp');
S('it#2',t=>{base(420);laden(230,1.1);thief(860,{look:-1});const a=K('left',.7),b=K('back#2',.7);bill(lerp(lerp(300,700,a),300,b),640-90*Math.sin(3.14*(b>0?b:a)),.6,'$100',{size:90});big(ON('back#2')?'IN':'OUT',{k:ON('back#2')?K('back#2'):K('left')})},'left:whip back#2:whip');
S('so',t=>{base();bill(540,800,1.2,'$100',{size:90});big('EVEN',{k:K('even')});cross(540,800,0,0)},'even:ding');
S('what',t=>{gl();base();man(540,{ar:[.5,2.2]});big('WHAT IS GONE?',{k:K('gone')})},'really:pop gone:impact');
S('seventy#2',t=>{base();tuete(300,1.35*P('seventy#2'),{t:'$70'});[0,1,2].forEach(i=>bill(780,920-i*110,.75*spr(p(t,Q('thirty#3')-.05+i*.08,.35)),'$10'));big('$70 + $30',{k:K('thirty#3')})},'seventy#2:paper thirty#3:coin');
S('one#2',t=>{gl();base();laden(540,1.5);big('-$100',{c:GOLD,z:300,y:470,k:K('one#2')})},'one#2:drop');
S('the#5',t=>{base(420);laden(800,1.3);thief(260,{look:1.2});tuete(500,.8);big('A NORMAL SALE',{k:K('normal')})},'second:pop normal:stamp');
S('what#2',t=>{gl();base();man(540,{ar:[1.4,1]});big(ON('be')?'BE HONEST':'YOUR FIRST ANSWER?',{k:ON('be')?K('be'):K('first')})},'first:pop be:impact');
S("write#1",t=>ruf('kommentar',"write#1"),"write#1:pop");
END();
