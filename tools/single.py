# Builds one self-contained HTML file (code, styles and every picture inside it) that runs straight from disk with no server.
import os, re, json, base64, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ver=json.load(open('version.json'))['v']; html=open('index.html').read()
b64=lambda f,mime: 'data:%s;base64,%s'%(mime,base64.b64encode(open(f,'rb').read()).decode())
imgs={}
for d in ('assets/icons','assets/avatars'):
    for f in sorted(os.listdir(d)): imgs[d+'/'+f]=b64(d+'/'+f,'image/webp')
css=open('app5/style.css').read().replace('url(../assets/icons/padlock.webp)','url(%s)'%imgs['assets/icons/padlock.webp'])
html=re.sub(r'<link rel="stylesheet" href="app5/style.css">', lambda m:'<style>\n'+css+'\n</style>', html)
html=re.sub(r'<link rel="manifest"[^>]*>\n?','',html); html=re.sub(r'<link rel="apple-touch-icon"[^>]*>\n?','',html); html=re.sub(r'<link rel="icon"[^>]*>', lambda m:'<link rel="icon" href="%s">'%imgs['assets/icons/algebra.webp'], html)
first=[True]
def inline(m):
    src=open(m.group(1)).read().replace('</script','<\\/script'); pre=''
    if first[0]: first[0]=False; pre='<script>window.__INLINE='+json.dumps(imgs,separators=(',',':'))+';</script>\n'
    return pre+'<script>\n'+src+'\n</script>'
html=re.sub(r'<script src="([^"]+)"></script>', inline, html)
assert 'src="app5/' not in html and 'href="app5/' not in html
out=sys.argv[1] if len(sys.argv)>1 else 'Puzzle Box.html'; open(out,'w').write(html); print(out, ver, round(len(html)/1e6,2),'MB')
