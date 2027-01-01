// Cohn, Maréchal, Tannenbaum, Zünd, Science 2019: 40 % ohne, 51 % mit Geld; 72 % bei viel Geld (in drei Ländern)
const DUR=32.5;
S('you',t=>{gl();base();man(250,{ar:[1.1,.4],look:1.3});wallet(700,860,1.2);big('GIVE IT BACK?')});
S('do',t=>{base();man(540,{al:[1.4,.9],ar:[1.4,.9]});wallet(180,760,.55);card(900,740,260,140,'KEEP?',{s:P('back')});big('EMPTY',{k:K('do')})},'do:pop back:impact');
S('now',t=>{gl();base();const n=Math.round(6*K('full',.8));wallet(540,930,1.15,{n});big('FULL OF CASH',{c:GOLD,k:K('cash')})},'full:whoosh cash:cash');
S('do#2',t=>{base();man(270,{ar:[1.3,.3]});wallet(720,840,1.1,{n:6});big('AND NOW?',{k:K('still')})},'still:pop back#2:impact');
S('researchers',t=>{base(460);for(let i=0;i<24;i++){const k=out(p(t,Q('researchers')+i*.05,.35));wallet(140+(i%8)*115,620+Math.floor(i/8)*150,.24*k,{n:i%2*3})}big('17,000 WALLETS',{k:K('seventeen')})},'seventeen:tick wallets:stamp');
S('in',t=>{base();at(540,790,1,()=>{c.fillStyle='#161616';c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(0,0,230,0,7);c.fill();c.stroke();for(let i=0;i<5;i++){const w=230*Math.cos(i*.63+t*.8);c.lineWidth=4;c.beginPath();c.ellipse(0,0,Math.abs(w),230,0,0,7);c.stroke()}for(const y of[-110,0,110])line(-Math.sqrt(52900-y*y),y,Math.sqrt(52900-y*y),y,4);for(let i=0;i<9;i++){c.fillStyle=GOLD;c.beginPath();c.arc(170*Math.sin(i*2.4+t*.8),-150+i*38,13,0,7);c.fill()}});big('40 COUNTRIES',{k:K('forty')})},'forty:pop countries:ding');
S('more',t=>{base();for(let i=0;i<4;i++)thief(170+i*245,{h:340,look:Math.sin(t*3+i)});big('MORE THIEVES?',{k:K('thieves')})},'cash#2:cash thieves:stamp');
S('without',t=>{bars([[540,220,'40%','NO MONEY','#cfcfcf','forty#2']]);sub('RETURNED',{y:330})},'money:pop forty#2:pop');
S('with#2',t=>{bars([[300,220,'40%','NO MONEY','#cfcfcf'],[780,290,'51%','WITH MONEY',GOLD,'fifty-one']]);sub('RETURNED',{y:330})},'fifty-one:impact');
S('and',t=>{bars([[200,220,'40%','NO MONEY','#cfcfcf'],[540,290,'51%','MONEY','#cfcfcf'],[880,410,'72%','A LOT',GOLD,'seventy-two']]);sub('RETURNED',{y:330})},'lot:tick seventy-two:drop');
S('why',t=>{gl();base();man(540,{al:[1.3,1],ar:[1.3,1]});big('WHY?',{c:GOLD,k:K('why')})},'why:impact');
S('keeping',t=>{base();man(290,{ar:[1.1,.4]});wallet(720,860,1);big('EMPTY: NO BIG DEAL',{k:K('nothing')})},'empty#2:pop nothing:pop');
S('keeping#2',t=>{base();if(ON('thief'))thief(290,{ar:[1.1,.4]});else man(290,{ar:[1.1,.4]});wallet(720,860,1.1,{n:6});big(ON('thief')?'THIEF':'FULL...',{k:ON('thief')?K('thief'):K('full#2')})},'full#2:cash thief:drop');
S('and#2',t=>{gl();base();man(290,{look:1.6});rr(610,560,330,530,150);c.fillStyle='#1b1b1b';c.fill();c.strokeStyle=GOLD;c.lineWidth=14;c.stroke();thief(775,{h:360,look:-1.4});big('LIVE WITH THAT GUY',{k:K('live')})},'live:pop guy:stamp');
S("would#1",t=>ruf('kommentar',"would#1"),"would#1:pop");
END();
