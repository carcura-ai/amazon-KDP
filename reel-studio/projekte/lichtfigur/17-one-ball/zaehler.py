"""Zähler „aktuell / Höchstzahl“ als Untertitelspur: python3 zaehler.py <ev.json> <aus.ass>"""
import json,sys
E=json.load(open(sys.argv[1]));D=43.5;MAX=E[-1][1];Y=255;L=[]
f=lambda s:f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}"
def d(a,b,x,st):L.append(f"Dialogue: 0,{f(a)},{f(b)},{st},,0,0,0,,{x}")
B={1:85,2:165,3:245,4:275+80}  # Breite der Zahl je Stellenzahl; Höchstzahl bleibt ruhig stehen
def z(a,b,v,fx=""):
    w=B[len(str(v))];x=540+(w+20-275)//2+10;gold=r"\c&H1E9CFF&" if v==MAX else ""
    d(a,b,"{"+rf"\pos({x},{Y})"+gold+fx+"}"+f"{v:,}",'Z');d(a,b,"{"+rf"\pos({x+22},{Y+14})"+"}"+f"/ {MAX:,}",'M')
S=[(s,m) for s,m,a,_,_ in E[1:-1] if a]+[(E[-1][0]+1.05,None)]
d(0,S[0][0],r"{\pos(540,385)}HOW LONG CAN IT ESCAPE?",'T');z(0,S[0][0],1)
n=1
for (s,m),(s2,_) in zip(S,S[1:]):
    st=min(8,m-n);w=.36/st
    for i in range(1,st+1):
        v=round(n+(m-n)*(i/st)**.6);a=s+(i-1)*w;b=s+i*w if i<st else s2
        z(a,b,v,r"\fscx120\fscy120\t(0,260,\fscx100\fscy100)" if i==st else rf"\fscx{104+2*i}\fscy{104+2*i}")
    n=m
z(S[-1][0],D,1)
st=lambda n,g,c,a:f"Style: {n},Inter Display,{g},{c},&H00000000,&H00000000,-1,{a},1,3,0"
open(sys.argv[2],'w').write("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,BorderStyle,Outline,Shadow\n"+"\n".join([st('Z',128,'&H00FFFFFF',6),st('M',78,'&H00B4B4B4',4),st('T',60,'&H00FFFFFF',5)])+"\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+"\n".join(L)+"\n")
