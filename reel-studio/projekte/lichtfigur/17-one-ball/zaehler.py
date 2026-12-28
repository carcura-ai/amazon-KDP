"""Zähler als Untertitelspur: python3 zaehler.py <ev.json> <aus.ass>"""
import json,sys
E=json.load(open(sys.argv[1]));D=43.5;f=lambda s:f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}";L=[]
def d(a,b,x,st='Z'):L.append(f"Dialogue: 0,{f(a)},{f(b)},{st},,0,0,0,,{x}")
d(0,E[1][0],r"{\pos(540,232)}HOW LONG CAN IT ESCAPE?",'T')
n=1;S=[]
for s,m,a,x,y in E[1:-1]:
    if a:S.append((s,m))
S.append((E[-1][0],None))
for (s,m),(s2,_) in zip(S,S[1:]):
    st=min(8,m-n);w=.36/st
    for i in range(1,st+1):
        v=round(n+(m-n)*(i/st)**.6);a=s+(i-1)*w;b=s+i*w if i<st else s2
        d(a,b,r"{\pos(540,232)"+(r"\fscx128\fscy128\t(0,260,\fscx100\fscy100)" if i==st else r"\fscx"+str(104+3*i)+r"\fscy"+str(104+3*i))+"}"+f"{v:,}")
    n=m
d(E[-1][0]+1.05,D,r"{\pos(540,232)\fad(200,0)}1")
open(sys.argv[2],'w').write("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,BorderStyle,Outline,Shadow\nStyle: Z,Inter Display,128,&H00FFFFFF,&H00000000,&H00000000,-1,5,1,0,0\nStyle: T,Inter Display,66,&H00FFFFFF,&H00000000,&H00000000,-1,5,1,0,0\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+"\n".join(L)+"\n")
