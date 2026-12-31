# 節奏：句子中間的停頓收短（笑點靠快），刪節號和斷句的停頓留著
import re,numpy as np
CAP={'gu':.09,'duo':.10,'shen':.12,'san':.11,'me':.12,'jie':.12,'bo':.24,'po':.20,'ma':.3,'ba':.4}
FAST={'gu':1.06,'duo':1.12,'san':1.05,'shen':1.04,'me':1.03}
def snap(y,sr,x):
    w=x['who']; t=x['text']; cap=CAP.get(w,.3)
    if re.search('哽咽|落寞|真心|內心|溫柔|獨白|感動|慢慢',x['tone']): return y
    if '…' in t or '——' in t: cap=max(cap,.42)
    elif re.search(r'_[lu]\d+m\d',x['id']) and re.search('[，？！].',t): cap=max(cap,.26)
    h=int(sr*.01); n=len(y)//h; e=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)+1e-12); q=e<e.max()*.05; o=[]; i=0; f=int(sr*.006)
    while i<n:
        j=i
        while j<n and q[j]==q[i]: j+=1
        a=y[i*h:j*h if j<n else len(y)]
        if q[i] and i>0 and j<n and (j-i)*.01>cap:
            k=int(cap*sr/2); l,r=a[:k].copy(),a[-k:].copy(); m=min(f,k); l[-m:]*=np.linspace(1,0,m); r[:m]*=np.linspace(0,1,m); a=np.concatenate([l,r])
        o.append(a); i=j
    return np.concatenate(o)
