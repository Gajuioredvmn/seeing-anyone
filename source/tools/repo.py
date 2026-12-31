# 把遊戲同步到 GitHub 那一份：網頁放最外面，做東西的腳本放 source/
import os,shutil,glob,subprocess
R='/home/claude/g/'; G='/home/claude/seeing-anyone/'
subprocess.run(['python3',R+'tools/dist.py'],check=True)
for d in('src','a','source'): shutil.rmtree(G+d,ignore_errors=True)
shutil.copytree(R+'dist/src',G+'src'); shutil.copytree(R+'dist/a',G+'a'); [shutil.copy(R+'dist/'+f,G) for f in('index.html','manifest.webmanifest')]
open(G+'.nojekyll','w').close(); ig=shutil.ignore_patterns('__pycache__','f','*.pyc')
for d in('voice','music','sfx','mocap','tools','t'): shutil.copytree(R+d,G+'source/'+d,ignore=ig)
open(G+'source/PLAN.md','w').write(''.join(l for l in open(R+'PLAN.md') if 'artifact' not in l and '已發布' not in l))
print(sum(os.path.getsize(f) for f in glob.glob(G+'**/*',recursive=True) if os.path.isfile(f) and '/.git/' not in f)//1000,'KB')
