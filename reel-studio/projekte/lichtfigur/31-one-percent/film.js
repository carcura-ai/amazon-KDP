// 500 $/Monat, 480 Raten, monatliche Verzinsung: 7 % = 1.312.407 $, 6 % = 995.745 $
const DUR=33.0;
S('the',t=>{gl();base(420);bar(660,340,440,GOLD);pac(300,840,150,'1%');big('ONLY 1%?')});
S('how',t=>{base();man(540,{al:[1.3,1],ar:[1.3,1]});big('WHAT DOES IT COST?',{k:K('cost')})},'much:pop cost:impact');
S('a',t=>{base();card(300,760,380,220,'$100',{s:P('hundred')});card(780,760,380,220,'$1,000',{g:1,s:P('thousand')});big('YOUR GUESS',{k:K('thousand')})},'hundred:pop thousand:pop');
S("let's",t=>{base();man(270,{ar:[1.3,.3]});const n=1+Math.floor(9*p(t,Q('five'),1.4));for(let i=0;i<n;i++)coinS(720,FL-14-i*24,250,i);big('$500 A MONTH',{k:K('five')})},"count:pop five:coin");
S('for',t=>{base();const y=Math.round(40*io(p(t,Q('for')-.05,.7)));kal(540,790,1.6,String(y),'YEARS',{g:1});big('40 YEARS',{k:K('forty')})},'forty:tick years:ding');
S('at',t=>{gl();const k=K('seven',1.2);achse();kurve(q=>420*(Math.exp(2.8*q)-1)/(Math.E**2.8-1),k,GOLD,16);big('$1,312,000',{c:GOLD,k:K('million')});sub('AT 7%')},'seven:tick million:cash',{nofl:1});
S('now',t=>{base(420);bar(660,340,440,GOLD);pac(lerp(-100,300,K('take',.7)),840,150,'1%');big('MINUS 1%',{k:K('percent#3')})},'take:whoosh percent#3:stamp');
S('just',t=>{base();pac(540,800,190,'1%');big('JUST ONE',{k:K('just')})},'one#4:pop');
S('you#4',t=>{achse();const f=m=>q=>m*(Math.exp(2.8*q)-1)/(Math.E**2.8-1);kurve(f(420),1,'#6b4a12',12);kurve(f(318),K("don't",.9),'#fff',16);big('$995,000',{k:K('million#2')});sub('AT 6%')},"don't:tick million#2:drop",{nofl:1});
S('that',t=>{gl();base(420);const k=io(p(t,Q('cost#2'),1.5));bar(660,340,440,GOLD);c.fillStyle='#070707';c.fillRect(485,FL-441,350,107*k);pac(lerp(420,860,(t*.7)%1),FL-385,60,'');big('-$316,000',{c:GOLD,k:K('three#2')})},'tiny:pop cost#2:brk three#2:impact');
S('you#6',t=>{base();man(270,{ar:[1.3,.3+.3*Math.sin(t*8)]});for(let i=0;i<7;i++)coinS(720,FL-14-i*24,250,i);coinF(720,lerp(560,860,(t*1.6)%1),40,t*5,'$');big('YOU PAID IN',{k:K('paid')})},'paid:coin month#2:pop');
S('it#2',t=>{base();const q=.5+.5*Math.sin(t*2);pac(650,810,190+20*q,'1%',-1);for(let i=0;i<4;i++)coinF(420-i*110+((t*160)%110),830,38,0,'$');big('IT JUST ATE',{k:K('ate')})},'sat:pop ate:brk');
S('do',t=>{gl();base();man(540,{ar:[.5,2.2]});big('WHAT DO YOU PAY?',{k:K('paying')})},'know:pop paying:impact');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
