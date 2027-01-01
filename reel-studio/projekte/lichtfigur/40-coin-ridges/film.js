// Rillen gegen das Abfeilen von Silber/Gold: U.S. Mint. „Über hundert Rillen“ nur im Bild angedeutet, keine Zahl. Dime bis 1964 Silber
const DUR=45.5;
const mz=(x,y,r,o={})=>at(x,y,o.s??1,()=>{if(o.cut){c.beginPath();c.rect(-r*1.2,-r,r*1.92,r*2.2);c.clip()}const e=.62,h=r*.34,m=o.p?['#d98a50','#8a4a20','#5a2d10']:['#ededed','#a9a9a9','#3a3a3a'];
 c.fillStyle=m[1];c.beginPath();c.ellipse(0,h,r,r*e,0,0,Math.PI);c.lineTo(-r,0);c.lineTo(r,0);c.fill();c.fillRect(-r,0,2*r,h);
 if(!o.p&&!o.glatt)for(let i=1;i<44;i++){const a=i/44*Math.PI,q=Math.cos(a)*r,w=Math.sin(a)*r*e;if((o.k??1)*44>=i)line(q,w+3,q,w+h-1,Math.max(2,r*.022*Math.sin(a)+1.5),m[2])}
 c.fillStyle=m[0];c.beginPath();c.ellipse(0,0,r,r*e,0,0,7);c.fill();c.strokeStyle=m[1];c.lineWidth=r*.035;c.beginPath();c.ellipse(0,0,r*.86,r*.86*e,0,0,7);c.stroke();
 if(o.cut){c.fillStyle='#fff';c.fillRect(r*.69,-r*.42,r*.04,r*.8+h)}
 c.save();c.scale(1,e);txt(o.p?'1¢':'10¢',0,r*.04,r*.62,m[2],{w:900,f:'Inter'});c.restore()},.03*Math.sin(NOW*2+x),o.al??1);
const span=(x,y,t,n=26)=>{for(let i=0;i<n;i++){const u=(t*1.1+i/n)%1;at(x+40+u*(120+i*9),y-90*u*(1-u)*4+u*210,1,()=>{c.fillStyle='#e8e8e8';c.fillRect(-9,-3,18,6)},i+u*8,1-u)}};
S('why',t=>{gl();base(440);mz(290,790,215);mz(790,790,215,{p:1});big('WHY RIDGES?');lab('DIME',290,1045,42,'#fff');lab('PENNY',790,1045,42,'#fff')});
S('for',t=>{base();mz(540,780,270);cross(540,820,230,p(t,Q('no')-.05,.35),'#fff',30);big(ON('no')?'NO':'GRIP?',{k:ON('no')?K('no'):K('grip')})},'grip:pop no:brk');
S('it',t=>{gl();base();thief(540,{h:420,al:[1.3,.6],ar:[1.3,.6]});big('TO STOP THIEVES',{c:GOLD,k:K('thieves')})},'stop:pop thieves:drop');
S('what',t=>{base();thief(270,{look:1.4});mz(740,800,200);big('STEAL WHAT?',{k:K('steal')})},'there:pop steal:pop');
S('the#2',t=>{gl();base();rays(540,800,.2*K('silver',.5),t*.4,'255,255,255');mz(540,780,290,{glatt:1});big('REAL SILVER',{k:K('silver')})},'real:pop silver:ding');
S('and#2',t=>{base();mz(420,780,270,{glatt:1,cut:ON('shaved')});if(ON('shaved'))span(640,790,t);big('SHAVED OFF',{k:K('shaved')})},'shaved:brk edge#2:paper');
S('spent',t=>{base();laden(780,1.45,'SHOP');mz(lerp(200,560,io(p(t,Q('spent'),.8))),860,110,{glatt:1});big('SPENT IT',{k:K('spent')})},'spent:pop coin:cash');
S('and#3',t=>{gl();base();thief(270,{ar:[1.8,.3]});const k=P('kept');for(let i=0;i<60;i++){const q=i%12,r=Math.floor(i/12);if(r<5*k)at(620+q*26+r*13,FL-10-r*22,1,()=>{c.fillStyle=i%3?'#e8e8e8':'#bdbdbd';c.fillRect(-13,-8,26,14)},i*1.7)}big('KEPT THE SILVER',{k:K('kept')})},'kept:coin silver#3:impact');
S('who',t=>{base();for(let i=0;i<4;i++)fig(180+i*240,FL,350,{v:170,look:Math.sin(t*3+i)*1.4});big(ON('nobody')?'NOBODY':'WHO NOTICES?',{k:ON('nobody')?K('nobody'):K('notice')})},'notice:pop nobody:drop');
S('until',t=>{gl();base();mz(540,780,300,{k:io(p(t,Q('until'),1.1))});big('THE RIDGES',{c:GOLD,k:K('ridges#2')})},'ridges#2:stamp until:tick');
S('shave',t=>{base();mz(420,790,250,{cut:1});if(t<Q('now'))span(620,800,t);if(ON('everybody'))fig(850,FL,390,{v:190,look:-1.4,al:[2,.2],ar:[1.6,.2]});big(ON('everybody')?'EVERYBODY SEES':'SHAVE IT NOW?',{k:ON('everybody')?K('everybody'):K('now')})},'shave:brk everybody:impact sees:pop');
S('so',t=>{gl();base();mz(540,780,290,{p:1});big('WHY SMOOTH?',{k:K('smooth')})},'penny#2:pop smooth:pop');
S('nobody#2',t=>{base();mz(740,800,210,{p:1});thief(270,{al:[1.2,.5],ar:[1.2,.5],nod:.5});big(ON('never')?'NOT WORTH IT':'JUST COPPER',{k:ON('never')?K('worth'):K('copper')})},'copper:pop worth:stamp');
S('but',t=>{base();mz(540,780,280);big('0% SILVER',{k:K('silver#4')})},'today:pop silver#4:drop left:pop',{nofl:1});
S('so#2',t=>{gl();base();man(270,{al:[1.4,.8],ar:[1.4,.8]});mz(740,800,200);big('SO WHY KEEP THEM?',{k:K('ridges#3')})},'ridges#3:pop good:pop');
S('close',t=>{base(440,.12);const k=io(p(t,Q('eyes')-.1,.3));mz(290,800,190);mz(790,800,190,{p:1});c.fillStyle=`rgba(0,0,0,${.72*k})`;c.fillRect(0,0,1080,1920);big(ON('tell')?'YOU CAN FEEL IT':'CLOSE YOUR EYES',{c:ON('tell')?GOLD:'#fff',k:ON('tell')?K('tell'):K('eyes')})},'eyes:boom still:pop tell:ding');
S('do',t=>{gl();base();man(540,{al:[.5,1.3],ar:[2,.3]});mz(860,640,110,{s:P('one#2')});big('GOT ONE?',{k:K('have#2')})},'have#2:pop pocket:coin');
S("send#1",t=>ruf('senden',"send#1"),"send#1:whoosh");
END();
