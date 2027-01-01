// 100 × 1,5 × 0,5 = 75; nach −50 % braucht es +100 %
const DUR=27.6;
const zz=(k,o={})=>{achse();const f=q=>q<.5?lerp(180,330,q*2):lerp(330,120,(q-.5)*2);return kurve(f,k,o.c||GOLD,14)};
S('you',t=>{gl();zz(1);Bg('+50%',420,640,84,'#fff');Bg('-50%',850,760,84,'#fff');big('$100 → ?',{c:GOLD})},'',{nofl:1});
S('it',t=>{zz(.5*K('up',.9));big('+50%',{c:GOLD,k:K('fifty')})},'up:whip fifty:cash',{nofl:1});
S('then',t=>{zz(.5+.5*K('drops',.8),{c:'#fff'});big('-50%',{k:K('fifty#2')})},'drops:whip fifty#2:boom',{nofl:1});
S('how',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('HOW MUCH?',{k:K('much')})},'much:pop left:ding');
S('one#2',t=>{base();bill(540,790,1.3,'$100',{size:90});cross(540,790,240,K('no'),'#fff',28);big(ON('no')?'NO':'$100?',{k:ON('no')?K('no'):1})},'one#2:pop no:stamp');
S('seventy-five',t=>{gl();base();bill(540,820,1.3*P('seventy-five'),'$75',{size:100});big('$75',{c:GOLD,z:300,y:470,k:K('seventy-five')})},'seventy-five:drop');
S('up#2',t=>{bars([[300,250,'$100','START','#cfcfcf'],[780,375,'$150','+50%',GOLD,'makes']])},'makes:cash');
S('but',t=>{base(420,.16);bar(540,320,440,'#3a3a3a');bar(540,320,220,GOLD);const k=K('half');line(340,FL-220,lerp(340,740,k),FL-220,10,'#fff');Bg('$150',540,FL-330,96,'#999');Bg('$75',540,FL-105,110,'#1a1000');big('HALF OF MORE',{k:K('half')})},'half:whip seventy-five#2:stamp');
S('it#3',t=>{base();man(540,{nod:.6});big('IT GETS WORSE',{k:K('worse')})},'worse:boom');
S('lose',t=>{base(420,.16);bar(540,300,lerp(440,220,K('half#2',.5)),'#cfcfcf');big('LOSE 50%',{k:K('half#2')})},'half#2:brk');
S('and',t=>{gl();base(420,.16);const k=K('hundred#3',.7);bar(540,300,lerp(220,440,k),GOLD);arrowUp(800,FL-220,FL-440,k);big('NEED +100%',{c:GOLD,k:K('hundred#3')})},'hundred#3:impact');
S('just',t=>{base();man(540,{walk:t*9});big('BACK TO ZERO',{k:K('zero')})},'back:pop zero:drop');
S('remember',t=>{gl();base();const x=380+30*Math.sin(t*8);man(x,{walk:t*15,lean:.18,ar:[1.6,.2]});bill(780+20*Math.sin(t*5),720+30*Math.sin(t*7),.8,'BIG WIN',{size:46});big('REMEMBER',{k:K('remember')})},'remember:stamp chase:whip win:cash');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
