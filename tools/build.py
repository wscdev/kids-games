# Stamps the version and regenerates sw.js.
# Version = big.small.code-build.picture-build. A change to any picture bumps only the last part; a change to anything else bumps the third.
# Every stored file carries its own content hash, so an update fetches only the files that actually changed.
import os, re, json, hashlib
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
BASE='5.1'
h=lambda b: hashlib.sha256(b).hexdigest()[:10]
html=open('index.html').read()
js=re.findall(r'<script src="([^"]+)"',html); css=re.findall(r'href="([^"]+\.css)"',html)
imgs=sorted('assets/icons/'+f for f in os.listdir('assets/icons'))+sorted('assets/avatars/'+f for f in os.listdir('assets/avatars'))
code=['index.html']+css+js+['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
norm=lambda f: re.sub(rb"const VERSION = '[^']*';", b"const VERSION = '';", open(f,'rb').read())
codeHash=h(b''.join(norm(f) for f in code)); picHash=h(b''.join(open(f,'rb').read() for f in imgs)+'|'.join(imgs).encode())
st=json.load(open('build.json')) if os.path.exists('build.json') else {'base':BASE,'code':0,'pics':0,'codeHash':'','picHash':''}
if st['base']!=BASE: st.update(base=BASE,code=0,pics=0)
if st['codeHash']!=codeHash: st['code']+=1 if st['codeHash'] else 0; st['codeHash']=codeHash
if st['picHash']!=picHash: st['pics']+=1 if st['picHash'] else 0; st['picHash']=picHash
ver='%s.%d.%04d'%(BASE,st['code'],st['pics'])
core=open('app5/core.js').read(); core=re.sub(r"const VERSION = '[^']*';","const VERSION = '%s';"%ver,core,count=1); open('app5/core.js','w').write(core)
json.dump(st,open('build.json','w'),indent=1); open('version.json','w').write(json.dumps({'v':ver}))
keys={f: f+'?h='+h(open(f,'rb').read()) for f in code+imgs}
sw="""// Puzzle Box %s
const V='puzzlebox-%s';
const KEYS=%s;
const SCOPE=new URL(self.registration.scope).pathname;
// Install fills this version's store, all or nothing. A file whose contents have not changed is copied from the store already on the device;
// only changed files are fetched. Until that has finished, the previous version keeps running untouched.
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(Object.values(KEYS).map(k=>caches.match(k).then(old=>old||fetch(k,{cache:'reload'})).then(res=>{if(!res||!res.ok)throw new Error('could not store '+k);return c.put(k,res);})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// The device's own store is used first for everything, so the app starts at once with no internet, or with internet that is slow or stuck.
// Only the version check goes to the network. A file that is not stored is fetched; no file from another version ever stands in.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.startsWith(SCOPE))return;if(u.pathname.endsWith('/version.json'))return;
const rel=r.mode==='navigate'?'index.html':(decodeURIComponent(u.pathname.slice(SCOPE.length))||'index.html'),k=KEYS[rel];if(!k)return;
e.respondWith(caches.open(V).then(c=>c.match(k)).then(hit=>hit||fetch(r)));});
""" % (ver, ver, json.dumps(keys,separators=(',',':')))
open('sw.js','w').write(sw); print(ver, len(keys),'files')
