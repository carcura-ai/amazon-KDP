"""python3 kit/ruftext.py <video in vorrat/> "<Text am Anfang>" "<Text am Ende>" [standbild.jpg]: Aufruf als Textzeile (y 1560, schwarzer Grund) für Videos ohne Stimme. Original bleibt in vorrat/ohne-aufruf/."""
import subprocess,sys,pathlib,shutil,tempfile
v,a,b=sys.argv[1:4];V=pathlib.Path('vorrat')/v;O=V.parent/'ohne-aufruf'/v;O.parent.mkdir(exist_ok=True)
if not O.exists(): shutil.copy2(V,O)
D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(O)],capture_output=True,text=True).stdout)
f=lambda s:f"0:{int(s//60):02d}:{s%60:05.2f}";z=lambda s,e,t:f"Dialogue: 0,{f(s)},{f(e)},R,,0,0,0,,{{\\an5\\pos(540,1560)\\fad(0,200)\\fscx70\\fscy70\\t(0,140,\\fscx108\\fscy108)\\t(140,240,\\fscx100\\fscy100)}}{t}"
L=([z(3.5,7.5,a)] if a else [])+[z(D-4,D-.3,b)]
t=pathlib.Path(tempfile.mkdtemp())/'r.ass';t.write_text("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,BorderStyle,Outline,Shadow\nStyle: R,Inter Display,62,&H0032B0FF,&H00000000,&H00000000,-1,5,3,16,0\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+'\n'.join(L))
if len(sys.argv)>4:
    for s,n in((5,'a'),(D-1.5,'b')): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s),'-copyts','-i',str(O),'-vf',f'ass={t},scale=300:-1','-frames:v','1',sys.argv[4]+n+'.jpg'],check=True)
else:
    n=V.with_suffix('.neu.mp4');subprocess.run(['ffmpeg','-v','error','-y','-i',str(O),'-vf',f'ass={t}','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',str(n)],check=True);n.replace(V);print('OK',V)
