import sys; sys.path.insert(0,'/home/claude/ref/snore-orchestra/source/voice'); from importlib.machinery import SourceFileLoader as S
m=S('vt0','/home/claude/ref/snore-orchestra/source/voice/vt.py').load_module(); globals().update({k:v for k,v in vars(m).items() if not k.startswith('__')})
import json,re
def lines(): return json.load(open('/home/claude/g/voice/lines.json'))
