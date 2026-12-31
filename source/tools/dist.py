import os,shutil,glob,json
R='/home/claude/g/'; D=R+'dist/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'src'); os.makedirs(D+'a')
shutil.copy(R+'index.html',D); shutil.copy(R+'manifest.webmanifest',D); [shutil.copy(f,D+'src/') for f in glob.glob(R+'src/*.js')]; [shutil.copy(f,D+'a/') for f in glob.glob(R+'a/*')]
L=[dict(**{'as':os.path.relpath(f,D)},path=f) for f in sorted(glob.glob(D+'**/*',recursive=True)) if os.path.isfile(f)]
json.dump(L,open(R+'pub.json','w'),ensure_ascii=False); print(len(L),'檔',sum(os.path.getsize(x['path']) for x in L)//1000,'KB')
