/* 고프로 편집기 웹 버전. 받은 파일을 저장해 두어 다음부터 바로, 인터넷 없이도 열리게 한다 */
const C='kopro-files',ROOT=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* 여러 코어로 계산(자막)하려면 필요한 표시를 붙인다 */
const iso=r=>{const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','credentialless');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})};
let last=null;
const page=async()=>{const c=await caches.open(C),old=await c.match(ROOT);try{const r=await Promise.race([fetch(ROOT,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(()=>j(Error('느림')),old?4000:30000))]);if(!r.ok)throw Error(r.status);last=r.clone();return iso(r)}catch(e){if(old)return iso(old);throw e}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(ROOT))return;const p=u.href.slice(ROOT.length).split(/[?#]/)[0];
 if(e.request.mode==='navigate'){if(p===''||p==='index.html')e.respondWith(page());return}
 if(!/^[pf]-[0-9a-f]+\./.test(p))return;
 e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(ROOT+p);if(h)return h;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(ROOT+p,r.clone()).catch(()=>{}));return r})())});
/* 편집기가 끝까지 열렸을 때만 이번 버전을 오프라인용으로 남기고 예전 파일을 지운다 */
self.addEventListener('message',e=>{const k=e.data?.keep;if(!Array.isArray(k))return;e.waitUntil((async()=>{const c=await caches.open(C);for(const f of k)if(!await c.match(ROOT+f)){const r=await fetch(ROOT+f);if(!r.ok)return;await c.put(ROOT+f,r)}const r=last||await fetch(ROOT,{cache:'no-cache'});last=null;if(r.ok)await c.put(ROOT,r);const S=new Set(k.map(f=>ROOT+f).concat(ROOT));for(const q of await c.keys())if(!S.has(q.url))await c.delete(q)})())});
