import json,sys
M=sys.argv[1];J=json.load(open(sys.argv[2]));D=J['dur'];TE=J['tE'];L=[];N=['RED','GOLD','GREEN','BLUE','PURPLE','WHITE','CYAN','PINK','ORANGE','LIME'][J['win']]
f=lambda s:f"0:{int(s//60):02d}:{s%60:05.2f}"
def d(a,b,x,st,y,fx=''):
    if b-a>.02:L.append(f"Dialogue: 0,{f(a)},{f(b)},{st},,0,0,0,,{{\\an5\\pos(540,{y}){fx}}}{x}")
pop=r'\fscx116\fscy116\t(0,180,\fscx100\fscy100)'
d(0,3.2,{'milliarde':'$1 DOUBLES EVERY BOUNCE','rennen':'PICK A COLOR','letzter':'WHICH COLOR SURVIVES?','gebiet':'WHO TAKES THE MOST?'}[M],'T',{'rennen':400}.get(M,365),r'\fad(0,250)')
if M=='milliarde':
    Q=[(0,0)]+[(e[0],int(e[2])) for e in J['ev'] if e[1]==1]
    for i,(a,n) in enumerate(Q):
        b=Q[i+1][0] if i+1<len(Q) else D;d(a,b,f'${2**n:,}','G' if n==30 else 'Z',245,pop if n else '');d(max(a,3.2),b,f'BOUNCE {n} / 30','M',365)
elif M=='letzter':
    Q=[(0,10)]+[(e[0],int(e[2])) for e in J['ev'] if e[1]==1]
    for i,(a,n) in enumerate(Q[:-1]):d(a,Q[i+1][0],f'{n} LEFT','Z',245,pop if i else '')
elif M=='gebiet':
    for s in range(30):d(0 if s==0 else s+.6,s+1.6,str(30-s)+' SEC','Z',245,pop if s>24 else '')
if J['win']>=0:
    pc=[e[2]/10 for e in J['ev'] if e[1]==5];d(TE,D,N+' WINS','G',{'rennen':400}.get(M,245),pop)
    if pc:d(TE,D,f'{pc[0]:.1f} % OF THE MAP','M',365)
st=lambda n,g,c:f"Style: {n},Inter Display,{g},{c},&H00000000,&H00000000,-1,5,1,4,0"
open(sys.argv[3],'w').write("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,BorderStyle,Outline,Shadow\n"+"\n".join([st('Z',132,'&H00FFFFFF'),st('G',132,'&H001E9CFF'),st('M',58,'&H00B4B4B4'),st('T',74,'&H00FFFFFF')])+"\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+"\n".join(L)+"\n")
