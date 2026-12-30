// 1e6 s = 11,57 Tage; 1e9 s = 31,69 Jahre; 1e12 s = 31.688 Jahre
const DUR=29.7;
const regen=(n=12,v=420)=>{for(let i=0;i<n;i++)coinF(110+rnd(i)*860,500+((rnd(i+40)*600+NOW*v)%600),34,NOW*5+i,'$')};
S('you',t=>{gl();base();regen(8);man(540,{al:[1.9,.3],ar:[1.9,.3]});big('+$1 / SECOND',{c:GOLD})});
S('how',t=>{base();man(290);uhr(760,760,180,t);big('A MILLIONAIRE?',{k:K('long')})},'long:tick millionaire:impact');
S('not',t=>{gl();base();kal(540,800,1.6*P('twelve'),'<12','DAYS',{g:1});big('$1,000,000',{c:GOLD,k:K('twelve')})},'twelve:drop');
S('now',t=>{base();man(540,{ar:[.5,2.2]});big('$1,000,000,000?',{k:K('billion')})},'guess:pop billion:stamp');
S('a#2',t=>{base();kal(300,790,1.15*P('month'),'1','MONTH');kal(780,790,1.15*P('year'),'1','YEAR');big('YOUR GUESS?')},'month:pop year:pop');
S('almost',t=>{gl();base();const n=Math.round(32*io(p(t,Q('almost'),1)));Bg(String(n),540,790,420,GOLD);big('YEARS',{k:K('years')})},'almost:tick thirty-two:pop years:drop');
S('that',t=>{base(460);bar(250,200,3,GOLD);bar(790,260,470*K('billion#2',.7),'#cfcfcf');lab('MILLION',250,FL+46,40,GOLD);lab('BILLION',790,FL+46,40);big('THE GAP',{k:K('gap'),x:340,m:560})},'gap:pop billion#2:whoosh');
S('twelve#2',t=>{base();card(300,770,370,230,'12 DAYS',{g:1,s:P('twelve#2')});card(780,770,370,230,'32 YEARS',{s:P('half')});big('HALF YOUR LIFE',{k:K('life')})},'twelve#2:pop half:pop life:boom');
S('and#2',t=>{gl();base();man(540,{h:300,nod:-1});big('$1,000,000,000,000?',{k:K('trillion')})},'trillion:stamp');
S('almost#2',t=>{gl();const n=Math.round(31700*io(p(t,Q('almost#2'),1.1)));base();Bg(n.toLocaleString('en-US'),540,790,250,GOLD);big('YEARS',{k:K('years#2')})},'almost#2:tick thousand:pop years#2:drop');
S('you#2',t=>{base();c.fillStyle='#2e2e2e';c.beginPath();c.moveTo(430,FL);c.quadraticCurveTo(470,560,760,560);c.quadraticCurveTo(1050,580,1060,FL);c.fill();c.fillStyle='#0a0a0a';c.beginPath();c.moveTo(600,FL);c.quadraticCurveTo(620,760,770,760);c.quadraticCurveTo(920,770,930,FL);c.fill();man(280,{ar:[1.9,.2]});at(405,640,.45,()=>keule(0,0,1,-1.2));coinF(760,960,60,t*3,'$');big('STONE AGE',{k:K('stone')})},'start:pop stone:boom');
S('so',t=>{base();fig(540,FL,400,{v:175,al:[1.3,1],ar:[1.3,1]});bub(540,560,620,120,0,{k:p(t,Q('million#2')-.05,.4),text:'million, billion, same',size:52});},'million#2:pop same:pop');
S('tell',t=>{gl();base();['$1,000,000','$1,000,000,000','$1,000,000,000,000'].forEach((s,i)=>txt(s,540,620+i*130,[92,92,84][i]*spr(p(t,Q('tell')+i*.16,.35)),i==1?'#fff':GOLD,{w:900,f:'Inter'}));big('COUNT THE ZEROS',{k:K('zeros')})},'tell:pop count:pop zeros:impact');
END();
