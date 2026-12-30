import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'fs';import {spawn} from 'child_process';
const [mode,...a]=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.setContent('<canvas id=c width=1080 height=1920></canvas>');await pg.evaluate(async()=>{for(const f of ['900 20px Inter','800 20px "Inter Display"'])try{await document.fonts.load(f)}catch{}});
await pg.addScriptTag({content:'const WORDS='+fs.readFileSync('words.json')+';\n'+fs.readFileSync('../kit/core.js')+'\n'+(/END\(\)/.test(fs.readFileSync('film.js'))?fs.readFileSync('../kit/mehr.js'):'')+'\n'+fs.readFileSync('film.js')+'\n'+fs.readFileSync('../kit/tail.js')+';window.fr=(t,cap)=>{frame(t,cap);return document.getElementById("c").toDataURL("image/jpeg",.95).slice(23)}'});
const shot=async(t,cap=true)=>Buffer.from(await pg.evaluate(([t,cap])=>window.fr(t,cap),[t,cap]),'base64');
if(mode==='still'){for(const t of a)fs.writeFileSync(`st/${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(+t,!process.env.NOCAP))}
else if(mode==='sfx')fs.writeFileSync('sfx.json',JSON.stringify(await pg.evaluate(()=>({stille:STILLE,sfx:SFX}))));
else if(mode==='sc')console.log(JSON.stringify(await pg.evaluate(()=>window.SCN)));
else{const [f0,f1,fps,o]=[+a[0],+a[1],+a[2],a[3]];const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-threads','1',o+'.tmp.mp4']);
for(let f=f0;f<f1;f++)if(!ff.stdin.write(await shot(f/fps)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(o+'.tmp.mp4',o)}
await b.close();
