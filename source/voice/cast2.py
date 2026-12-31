# 重新選角：先要是女人的聲音，再看音高、清楚。python3 cast2.py
import sys,os,time,json,contextlib; sys.path.insert(0,'/home/claude/g/voice')
import vt,cast,soundfile as sf
from sex import sex
R='/home/claude/vo/ref/'; J=json.load(open(R+'fit2.json')) if os.path.exists(R+'fit2.json') else {}
T={
'gu':(['(中年女性，女聲，聲音高亮，熱情，愛聊八卦，語速快，中氣十足)','(一位五十歲的女士，女人的聲音，嗓門大，興奮，親切，尖銳)','(媽媽輩的女性，明亮的女聲，誇張，愛開玩笑)','(female, middle-aged woman, bright loud cheerful gossipy voice)','(五十歲阿姨，女聲，甜而響亮，熱情招呼)','(中年婦女，女聲，菜市場老闆娘，爽朗，大聲)'],'哎唷，你怎麼現在才來啦，我等你等好久了，快進來坐，外面很冷。',(215,320)),
'po':(['(八十歲的老奶奶，女聲，聲音蒼老，慈祥，慢，微微顫抖)','(elderly woman, old grandma, female, gentle, slow, slightly shaky voice)','(年老的女性，奶奶的聲音，細細的，沙啞，溫柔，慢吞吞)','(七十八歲老婆婆，女人的聲音，慈愛，慢條斯理，帶笑)'],'來，坐下來，姑婆慢慢跟你講，不要急，先喝一口熱湯。',(170,275)),
'shen':(['(四十八歲貴婦，成熟女性，女聲，優雅，做作，語氣高傲)','(成熟的中年女性，女聲，中高音，虛榮，假笑，咬字講究)','(mature woman, 50 years old, elegant, smug, slightly nasal female voice)','(五十歲的太太，女人的聲音，嬌氣，愛炫耀，慢條斯理)'],'這個包包喔，沒有很貴啦，是我們家偉傑，硬要買給我的。',(205,310)),
}
n0,n1=int(sys.argv[1]),int(sys.argv[2])
for s in range(n0,n1):
    for k,(P,t,(a,b)) in T.items():
        d=P[s%len(P)]; f=f'{R}n_{k}_{s}.wav'; t0=time.time(); w,sr=vt.say(vt.spoken(d+t),seed=s,flow_steps=8,n=int(len(t)*2.8+16)); sf.write(f,w,sr)
        m=vt.meas(w,sr); h=vt.hear(w,sr); q=sex(w,sr); c=len(vt.py(t))/max(.1,m['off']-m['on'])
        J.setdefault(k,{})[str(s)]=dict(f0=round(float(m['f0'])),cps=round(float(c),1),per=round(vt.per(t,h[0]),2),**q,d=d[:24]); json.dump(J,open(R+'fit2.json','w'),ensure_ascii=False); print('>>',k,s,J[k][str(s)],round(time.time()-t0),flush=True)
