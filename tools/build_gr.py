# GOV RADAR 안쪽 새 디자인: 꾸밈 파일 1개 + 나라 그림 193개. HTML 본문은 건드리지 않음(꾸밈 파일 연결 한 줄만)
import json,re,glob,os
A='/tmp/w/gr/public/assets/'; L=json.load(open('/tmp/w/geo/land.json')); css=open('/tmp/w/skin.css',encoding='utf-8').read()
H='html:root body main section.chero.chero.chero.chero.chero'
css+='\n/* 나라 땅 그림 */\n'+H+':has(.fi.big)::after{content:"";position:absolute;z-index:0;right:max(3vw,calc(50% - 640px));top:50%;transform:translateY(-50%);width:min(46vw,640px);height:92%;background:center/contain no-repeat;pointer-events:none}\n'
css+=H+':has(.fi.big) .in{padding-right:min(48vw,680px)}\n@media(max-width:800px){'+H+':has(.fi.big)::after{position:relative;right:auto;top:auto;transform:none;display:block;width:86%;height:min(46vh,340px);margin:28px auto 0;flex:none}'+H+':has(.fi.big) .in{padding-right:max(20px,env(safe-area-inset-right,0px))}}\n'
css+=''.join(f'{H}:has(.fi-{k}.big)::after{{background-image:url(/assets/land/{k}.webp)}}\n' for k in L)
open(A+'gr-skin.css','w',encoding='utf-8').write(css); n=0
for f in glob.glob('/tmp/w/gr/public/ko/**/*.html',recursive=True)+glob.glob('/tmp/w/gr/public/en/**/*.html',recursive=True):
    if re.fullmatch(r'/tmp/w/gr/public/(ko|en)/index\.html',f): continue
    s=open(f,encoding='utf-8').read(); s=re.sub(r'<link rel="stylesheet" href="/assets/gr-skin\.css[^>]*>','',s)
    m=re.search(r'<link rel="stylesheet" href="/assets/site\.css[^>]*>',s)
    if m: s=s.replace('</head>','<link rel="stylesheet" href="/assets/gr-skin.css?v=1"></head>',1); open(f,'w',encoding='utf-8').write(s); n+=1
print('연결',n,'쪽',os.path.getsize(A+'gr-skin.css')//1024,'KB')
