"""Haken und Zähler: python3 text3.py <ringe|takt|faden> <ev.json> <aus.ass>"""
import json,sys
M=sys.argv[1];J=json.load(open(sys.argv[2]));D=J['dur'];E=[e for e in J['ev'] if e[1]==1];L=[]
f=lambda s:f"0:{int(s//60):02d}:{s%60:05.2f}"
def d(a,b,x,st):
    if b>a:L.append(f"Dialogue: 0,{f(a)},{f(b)},{st},,0,0,0,,{x}")
H={'ringe':'CAN IT ESCAPE 30 RINGS?','takt':'WAIT UNTIL THEY MEET AGAIN','faden':'IT GROWS WITH EVERY BOUNCE'}[M]
d(0,3.4,r"{\pos(540,350)\fad(0,300)}"+H,'T')
def z(a,b,l,r,fx=''):
    d(a,b,r"{\pos(560,240)"+fx+"}"+l,'Z');d(a,b,r"{\pos(580,252)}"+r,'M')
if M=='takt':
    S=int(D)
    for s in range(S):z(s,s+1,str(S-s),'SEC')
else:
    T=30 if M=='ringe' else 150;P=[(0,0)]+[(e[0],int(e[2])) for e in E]
    # Bilder fallen nie doppelt: je Zeitpunkt nur der letzte Stand
    Q={round(a,2):n for a,n in P};K=sorted(Q)
    for i,a in enumerate(K):
        n=Q[a];b=K[i+1] if i+1<len(K) else D;fx=(r"\c&H1E9CFF&" if n==T else '')+(r"\fscx118\fscy118\t(0,200,\fscx100\fscy100)" if b-a>.15 and n else '');z(a,b,str(n),f"/ {T}",fx)
st=lambda n,g,c,a:f"Style: {n},Inter Display,{g},{c},&H00000000,&H00000000,-1,{a},1,3,0"
open(sys.argv[3],'w').write("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Alignment,BorderStyle,Outline,Shadow\n"+"\n".join([st('Z',128,'&H00FFFFFF',6),st('M',78,'&H00B4B4B4',4),st('T',58,'&H00FFFFFF',5)])+"\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+"\n".join(L)+"\n")
