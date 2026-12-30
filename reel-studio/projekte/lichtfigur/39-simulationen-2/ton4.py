"""Eigener Ton: python3 ton4.py <milliarde|rennen|letzter|gebiet> <ev.json> <aus.wav> – Klangbausteine und Ausklang aus ton3.py"""
import sys,pathlib
s=(pathlib.Path(__file__).parent.parent/'18-simulationen/ton3.py').read_text();exec(s.split("if M=='ringe':")[0])
P5=[0,2,4,7,9];nt=lambda i,b=57:b+12*(i//5)+P5[i%5]
if M=='milliarde':
    pad([(38,45,53,57),(34,46,50,58),(41,48,53,57),(36,43,52,55)],3.4,.022,TE);ch=(62,69,74,77,81,86)
    for s_,k,v,p in E:
        if k!=1:continue
        n=int(v);m=min(nt(n-1,55),98);put(wet,ton(hz(m),1.6,GL),s_,.16,p*.7);put(wet,ton(hz(m+12),.9,GL),s_+.06,.07,-p*.7);x=X(.3);put(o,np.sin(2*np.pi*(48*x+3*(1-np.exp(-x*25))))*np.exp(-x*11),s_,.14+.006*n)
        for q in range(2+n//3):y=X(.09);put(o,np.sin(2*np.pi*rg.uniform(3800,7600)*y)*np.exp(-y*50),s_+rg.uniform(0,.25),.03,rg.uniform(-.8,.8))
elif M=='rennen':
    pad([(45,52,57,60),(41,48,57,60),(43,50,55,59),(40,47,55,59)],3.2,.02,TE);ch=(64,69,72,76,81,84);la=-1
    for b in np.arange(.7,TE-.2,.352):x=X(.2);put(o,np.sin(2*np.pi*(50*x+4*(1-np.exp(-x*30))))*np.exp(-x*15),b,.17)
    for s_,k,v,p in E:
        if k==0 and s_-la>.045:la=s_;put(wet,ton(hz(nt(int(v)+3,57)),.45,MB),s_,.075,p)
elif M=='letzter':
    pad([(38,45,53,57),(36,43,52,55),(34,41,50,57),(33,40,49,57)],3.8,.024,TE);ch=(62,66,69,74,78,81);la=-1
    for s_,k,v,p in E:
        if k==0 and s_-la>.05:la=s_;put(wet,ton(hz(nt(int(v),57)),.5,MB),s_,.08,p)
        if k==1 and v>1:
            x=X(.7);put(o,np.sin(2*np.pi*np.cumsum(420*np.exp(-x*5)+60)/SR)*np.exp(-x*5),s_,.24,p);z=X(.35);put(o,flt(rg.standard_normal(len(z)),[900,7000],'band')*np.exp(-z*13),s_,.09,p)
else:
    pad([(45,52,57,60),(41,48,57,60),(38,45,53,57),(43,50,55,59)],3.75,.022,TE);ch=(65,69,72,77,81,84);la=-1
    for s_,k,v,p in E:
        if k==0 and s_-la>.05:la=s_;put(wet,ton(hz(nt(int(v)*2+int(s_/3.75)%2,57)),.4,MB),s_,.07,p)
    for b in range(1,int(TE)):x=X(.05);put(o,np.sin(2*np.pi*1900*x)*np.exp(-x*90),b+.6,.05 if b<25 else .14)
knall(TE,ch);exec("if TE:\n    a=TE-7"+s.split("if TE:\n    a=TE-7")[1])
