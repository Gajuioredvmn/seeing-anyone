# 選角：每個人多試幾種聲音，量音高語速、聽寫，挑最像的
import sys,os,time,json; sys.path.insert(0,'/home/claude/g/voice'); import vt,soundfile as sf
R='/home/claude/vo/ref/'; os.makedirs(R,exist_ok=True)
T={
'me':(['(三十歲台灣男性，上班族，聲音溫和，有點懶，自嘲，中音，自然口語)','(三十一歲男性，斯文，疲倦，溫和，台灣腔)'],'我其實，不太會拒絕別人，真的沒辦法。',(105,165),(3,5.6)),
'gu':(['(五十八歲台灣阿姨，大嗓門，熱情，愛八卦，台灣國語口音，中氣十足)','(五十五歲婦女，嗓門很大，菜市場口音，尖銳，興奮)'],'哎唷，你怎麼現在才來，我等你很久了。',(210,320),(3.4,6.8)),
'bo':(['(六十三歲男性，聲音低沉沙啞，喝酒的嗓子，嚴肅，台灣國語口音)','(六十五歲老伯，低沉，沙啞，愛說教，慢)'],'你聽大伯說，做人，要實實在在。',(85,140),(2.4,5)),
'shen':(['(五十二歲貴婦，聲音尖細，做作，假笑，咬字嗲)','(五十歲女性，高音，虛榮，愛炫耀，優雅做作)'],'這個包包，沒有很貴啦，真的沒有。',(230,340),(3,6.2)),
'jie':(['(三十三歲男性，斯文，沒精神，小聲，無奈，中低音)'],'我真的，已經很努力了，不要再說了。',(95,145),(2.8,5.6)),
'duo':(['(六歲小男孩，活潑，調皮，童音，大聲)','(五歲男童，天真可愛，聲音尖細，興奮)'],'你看你看，我的恐龍，會飛喔。',(270,420),(2.8,6.4)),
'po':(['(八十二歲台灣老奶奶，聲音蒼老，沙啞，漏風，慢，慈祥，台灣國語口音)','(八十五歲老婆婆，聲音顫抖，乾扁，慢吞吞)'],'來，坐下來，姑婆，慢慢跟你講。',(160,270),(2,4.6)),
'san':(['(五十五歲男性，旅美華僑，聲音宏亮，誇張，熱情，帶一點洋腔)','(五十歲男性，嗓門大，推銷員，浮誇，中音)'],'我跟你講，這邊的天氣，真的非常好。',(125,205),(3,6)),
'ma':(['(五十八歲台灣媽媽，聲音溫柔，樸實，有一點沙啞，慢，輕聲)','(六十歲母親，溫暖，溫柔，輕輕的，台灣腔)'],'冰箱裡有水果，等一下記得拿出來吃。',(165,245),(2.6,5.2)),
'ba':(['(六十二歲台灣父親，聲音非常低沉，寡言，厚實，慢)','(六十歲男性，低音，沙啞，沉穩，話很少)'],'路上小心，到了，打個電話回來。',(75,120),(2,4.6)),
'gong':(['(八十歲台灣老爺爺，聲音蒼老，慈祥，幽默，慢，沙啞)'],'來，過來，阿公，講一個故事給你聽。',(95,165),(2,4.6)),
'wang':(['(四十五歲台灣太太，客氣，不好意思，中音)'],'不好意思，打擾你們，吃飯了。',(180,270),(2.8,6)),
}
def fit(k,w,sr):
    P,t,(f0,f1),(c0,c1)=T[k]; m=vt.meas(w,sr); h=vt.hear(w,sr); per=vt.per(t,h[0]); c=len(vt.py(t))/max(.1,m['off']-m['on']); o=lambda x,a,b:max(0,a-x,x-b)
    return dict(s=round(float(o(m['f0'],f0,f1)*.04+o(c,c0,c1)*1.1+per*9),2),f0=float(m['f0']),cps=round(float(c),1),per=round(per,2),h=h[0])
NEW={'gu':'n_gu_42','po':'n_po_42','shen':'n_shen_42'}  # 12/31 下午重選（原本的二姑是男聲）
def best(k):
    if k in NEW: return f'{R}{NEW[k]}.wav'
    J=json.load(open(R+'fit.json')); s=min(J[k],key=lambda s:J[k][s]['s']); return f'{R}{k}_{s}.wav'
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 3; only=sys.argv[2].split(',') if len(sys.argv)>2 else list(T); J=json.load(open(R+'fit.json')) if os.path.exists(R+'fit.json') else {}
    for r in range(n):
        for k in only:
            P=T[k][0]; d=P[r%len(P)]; s=31+r; f=f'{R}{k}_{s}.wav'; t0=time.time()
            if min([v['s'] for v in J.get(k,{}).values()]+[9])<=.05: continue
            if not os.path.exists(f): w,sr=vt.say(vt.spoken(d+T[k][1]),seed=s,flow_steps=8,n=int(len(T[k][1])*2.8+16)); sf.write(f,w,sr)
            else: w,sr=sf.read(f,dtype='float32')
            q=fit(k,w,sr); J.setdefault(k,{})[str(s)]=q; json.dump(J,open(R+'fit.json','w'),ensure_ascii=False); print(k,s,q,round(time.time()-t0),flush=True)
