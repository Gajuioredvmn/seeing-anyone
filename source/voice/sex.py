# 每一句拿去問「這是男聲、女聲、還是小孩」，女角色被判成男聲的列出來。python3 sex.py [pack|log]
import json,sys,subprocess,numpy as np,csv; sys.path.insert(0,'/home/claude/g/voice')
import sherpa_onnx as so
D='/home/claude/vo/tag/sherpa-onnx-ced-small-audio-tagging-2024-04-19/'
T=so.AudioTagging(so.AudioTaggingConfig(model=so.AudioTaggingModelConfig(ced=D+'model.int8.onnx',num_threads=2),labels=D+'class_labels_indices.csv',top_k=527))
def sex(w,sr=24000):
    w=np.asarray(w,np.float32); w=np.tile(np.concatenate([w,np.zeros(int(sr*.15),np.float32)]),max(1,int(np.ceil(3*sr/len(w))))) if len(w)<3*sr else w
    s=T.create_stream(); s.accept_waveform(sr,w/(abs(w).max()+1e-6)*.7); e={x.name:x.prob for x in T.compute(s)}
    return dict(m=round(e.get('Male speech, man speaking',0),3),f=round(e.get('Female speech, woman speaking',0),3),c=round(e.get('Child speech, kid speaking',0),3))
if __name__=='__main__':
    V=json.load(open('/home/claude/g/a/voice.json')); L={x['id']:x for x in json.load(open('/home/claude/g/voice/lines.json'))}; B={}; R={}
    for k,v in V.items():
        if v['f'] not in B: B[v['f']]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f"/home/claude/g/a/v_{v['f']}.mp3",'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True).stdout,np.float32)
        R[k]=dict(w=v['w'],**sex(B[v['f']][int(v['s']*24000):int((v['s']+v['d'])*24000)]))
    json.dump(R,open('/tmp/sex.json','w')); W={}
    for k,r in R.items(): W.setdefault(r['w'],[]).append((r['m']-r['f'],k,r))
    for w,a in W.items():
        fem=w in('gu','shen','po','ma','wang'); bad=[x for x in a if (x[0]>0)==fem]
        print(w,len(a),'判錯',len(bad),'平均 男',round(np.mean([x[2]['m'] for x in a]),2),'女',round(np.mean([x[2]['f'] for x in a]),2),'童',round(np.mean([x[2]['c'] for x in a]),2))
        if w!='duo' and bad: print('   ',[(k,L[k]['text'][:10],r['m'],r['f']) for _,k,r in sorted(bad,key=lambda x:-abs(x[0]))[:60]])
