// Firebase Realtime Database sync (REST API, no SDK). The app stays fully offline-first:
// every call is optional, time-limited, and fails with a friendly message when offline.
//   /dictionary/{id}   community words (read by everyone, edited only by you in the Firebase console)
//   /submissions/{id}  words learners share (write-only from the app; you review them in the console)
//   /progress/{code}   optional progress backup, found only with the learner's private sync code
(()=>{
// Connection settings: firebase-config.js (shipped with the app) can be overridden on a device from Developer option > Cloud database.
const DEF={projectId:'gondi-dictionary-1',databaseURL:'https://gondi-dictionary-1-default-rtdb.firebaseio.com',apiKey:'',authToken:''};
const cfg=()=>{let o={};try{o=JSON.parse(localStorage.getItem('gdFbCfg')||'{}')||{}}catch(e){}return Object.assign({},DEF,window.FB_CONFIG||{},o)};
const dbUrl=()=>String(cfg().databaseURL||'').replace(/\/+$/,'');
let tok={t:'',exp:0};
async function authQ(){const c=cfg();if(c.authToken)return'auth='+encodeURIComponent(c.authToken);if(!c.apiKey)return'';
 if(tok.t&&Date.now()<tok.exp)return'auth='+tok.t;
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+encodeURIComponent(c.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'});
 if(!r.ok)throw new Error('signin');const j=await r.json();tok={t:j.idToken,exp:Date.now()+(+j.expiresIn||3600)*1000-120000};return'auth='+tok.t}
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const ALPHA='abcdefghjkmnpqrstuvwxyz23456789';
const newCode=()=>{const a=new Uint8Array(12);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);return Array.from(a,x=>ALPHA[x%ALPHA.length]).join('')};
let code=ls('gdCloudCode');if(!code||!/^[a-z0-9]{8,24}$/.test(code)){code=newCode();ls('gdCloudCode',code)}
async function req(path,method,body,extra){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
 try{const q=[await authQ(),extra].filter(Boolean).join('&');const r=await fetch(dbUrl()+path+'.json'+(q?'?'+q:''),{method:method||'GET',signal:c.signal,headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
  if(r.status==401||r.status==403)throw new Error('perm');if(!r.ok)throw new Error('http '+r.status);return await r.json()}
 catch(e){if(e.name=='AbortError')throw new Error('timeout');throw e}finally{clearTimeout(t)}}
const errText=e=>e.message=='signin'?'Sign-in failed. Check the API key in Developer option > Cloud database.':e.message=='perm'?'Permission denied. Publish the rules from database.rules.json in the Firebase console (Realtime Database > Rules).':e.message=='timeout'?'The server took too long. Please try again.':(!navigator.onLine||/fetch|network|load failed/i.test(e.message))?'No internet connection. Try again when you are online.':'Something went wrong ('+e.message+').';
const say=(t,bad)=>{const m=$('#cmsg');if(m){m.textContent=t;m.style.color=bad?'#e5484d':''}};
const busy=on=>document.querySelectorAll('#cloud .btn').forEach(b=>b.disabled=on);

// ---- community words (download) ----
async function pull(silent){
 const d=await req('/dictionary');const arr=d?Object.entries(d).filter(([k,v])=>v&&typeof v=='object').map(([k,v])=>Object.assign({},v,{id:'fb'+k})):[];
 const before=DB.length;mergeIn(norm(arr));save();dRender();eRender();ls('gdCloudLast',String(Date.now()));
 const add=DB.length-before;if(!silent)say(arr.length?'Checked '+arr.length+' community words: '+add+' new word'+(add==1?'':'s')+' added to your dictionary.':'No community words have been published yet.');
 stamp();return add}
// ---- share my words (upload to submissions) ----
let sent;try{sent=new Set(JSON.parse(ls('gdCloudSub')||'[]'))}catch(e){sent=new Set()}
async function share(){
 let known;try{known=new Set((await builtin()).map(x=>x.primaryWord))}catch(e){known=new Set()}
 const list=DB.filter(e=>!known.has(e.primaryWord)&&!sent.has(e.id)&&!/^fb/.test(e.id)&&e.primaryWord.length<=60).slice(0,50);
 if(!list.length)return say('You have no new words to share. Words you add in Create / Edit Dictionary can be shared here.');
 if(!confirm('Share '+list.length+' of your own word'+(list.length==1?'':'s')+' with the community?\nThey are reviewed before they appear for everyone. Images are not shared.'))return;
 const body={};list.forEach(e=>{const o={primaryWord:e.primaryWord,associatedWords:e.associatedWords.slice(0,12).map(w=>String(w).slice(0,120)),ts:{'.sv':'timestamp'}};if(e.emoji)o.emoji=String(e.emoji).slice(0,8);if(e.dialect)o.dialect=String(e.dialect).slice(0,40);body[String(e.id).replace(/[.$#\[\]\/]/g,'_')]=o});
 await req('/submissions','PATCH',body);list.forEach(e=>sent.add(e.id));ls('gdCloudSub',JSON.stringify([...sent]));
 say('Thank you! '+list.length+' word'+(list.length==1?'':'s')+' shared. They will appear after review.')}
// ---- progress backup / restore ----
async function backup(){const o=gpApi.get();o.fav=[...FAV];o.ts={'.sv':'timestamp'};await req('/progress/'+code,'PUT',o);say('Progress backed up. Use your sync code on another device to restore it.')}
async function restore(){const o=await req('/progress/'+code);if(!o)return say('No backup was found for this sync code.',true);
 if(!confirm('Replace the progress on this device with the backup?\n(XP, streak, crowns, weak spots, saved words)'))return;
 gpApi.set({xp:o.xp||0,streak:o.streak||0,best:o.best||0,last:o.last||'',fr:o.fr==null?1:o.fr,goal:o.goal||20,l:o.l||{},tested:o.tested||{},weak:o.weak||{},hist:o.hist||{},st:o.st||{}});
 FAV.clear();(o.fav||[]).forEach(i=>FAV.add(i));saveFav();dRender();say('Progress restored.')}
const run=f=>async()=>{if(!navigator.onLine)return say('No internet connection. Try again when you are online.',true);busy(true);say('Working\u2026');try{await f()}catch(e){say(errText(e),true)}finally{busy(false)}};

// ---- UI (About & Support screen) ----
function stamp(){const t=+ls('gdCloudLast');const e=$('#clast');if(e)e.textContent=t?'Last community update: '+new Date(t).toLocaleString():'Community words not downloaded yet.'}
function build(){const host=$('#about'),dev=$('#devcard');if(!host||$('#cloud'))return;const c=document.createElement('div');c.className='about';c.id='cloud';
 c.innerHTML='<h2>\u2601\uFE0F Community &amp; cloud backup</h2><p class="sub">Connected to Firebase. Everything still works offline; this only needs internet when you tap a button.</p>'+
 '<div class="row"><button class="btn p" id="cpull">\u2B07\uFE0F Get community words</button><button class="btn" id="cshare">\u2B06\uFE0F Share my new words</button></div><p class="sub" id="clast"></p>'+
 '<label class="chk"><input type="checkbox" id="cauto"> Check for new community words automatically (once a day)</label>'+
 '<hr style="border:0;border-top:1px solid var(--b);margin:12px 0"><b>Progress backup</b><p class="sub">Your private sync code (keep it secret). Anyone with it can read or replace your backup.</p>'+
 '<div class="row"><code id="ccode" style="font-size:18px;letter-spacing:.08em;background:var(--bg);padding:8px 12px;border-radius:10px;user-select:all"></code><button class="btn" id="ccopy2">Copy</button></div>'+
 '<div class="row"><button class="btn p" id="cback">\u2601\uFE0F Back up progress</button><button class="btn" id="crest">\u21A9\uFE0F Restore progress</button></div>'+
 '<div class="row"><input type="text" id="ccin" placeholder="Enter a sync code from another device" autocomplete="off" autocapitalize="none" spellcheck="false" style="flex:1;min-width:0"><button class="btn" id="cuse">Use code</button></div><p class="sub" id="cmsg">&nbsp;</p>';
 host.insertBefore(c,dev);$('#ccode').textContent=code;$('#cauto').checked=ls('gdCloudAuto')!=='0';stamp();
 $('#cpull').onclick=run(()=>pull(false));$('#cshare').onclick=run(share);$('#cback').onclick=run(backup);$('#crest').onclick=run(restore);
 $('#cauto').onchange=e=>ls('gdCloudAuto',e.target.checked?'1':'0');
 $('#ccopy2').onclick=async()=>{try{await navigator.clipboard.writeText(code);say('Sync code copied.')}catch(e){say('Could not copy. Select the code and copy it.',true)}};
 $('#cuse').onclick=()=>{const v=$('#ccin').value.trim().toLowerCase();if(!/^[a-z0-9]{8,24}$/.test(v))return say('A sync code has 8 to 24 letters and numbers.',true);
  if(!confirm('Switch to this sync code? Your current code will no longer be used on this device.'))return;code=v;ls('gdCloudCode',code);$('#ccode').textContent=code;$('#ccin').value='';say('Sync code changed. Tap Restore progress to load that backup.')}}
// ---- Developer option > Cloud database (only visible after the developer code is entered) ----
function buildDev(){const host=$('#devopen');if(!host||$('#fbdev'))return;const c=cfg(),d=document.createElement('div');d.className='about';d.id='fbdev';d.style.marginTop='12px';
 const f=(id,l,v,ph,type)=>'<label class="sl" for="'+id+'">'+l+'</label><input type="'+(type||'text')+'" id="'+id+'" value="'+esc(v||'')+'" placeholder="'+ph+'" autocomplete="off" autocapitalize="none" spellcheck="false" style="width:100%">';
 d.innerHTML='<h2>\u2601\uFE0F Cloud database (Firebase)</h2><p class="sub">Connection used for community words, shared words and progress backup. Saved on this device only; to ship it to every learner, copy it into <code>firebase-config.js</code>.</p>'+
  f('fbpid','Project ID',c.projectId,'my-project-id')+f('fburl','Database URL',c.databaseURL,'https://my-project-id-default-rtdb.firebaseio.com')+
  f('fbkey','Web API key (optional)',c.apiKey,'AIza\u2026 enables anonymous sign-in','password')+f('fbtok','Auth token (optional)',c.authToken,'ID token added as ?auth=','password')+
  '<p class="note">The Web API key is not secret, but anything stored in this app can be read by learners. Never enter a database secret or admin credential here; protect data with the rules in <code>database.rules.json</code>.</p>'+
  '<div class="row"><button class="btn p" id="fbsave">Save</button><button class="btn" id="fbtest">Test connection</button><button class="btn" id="fbcopy">Copy firebase-config.js</button><button class="btn" id="fbreset">Reset</button></div><p class="sub" id="fbmsg">&nbsp;</p>';
 host.append(d);
 const m=(t,bad)=>{const e=$('#fbmsg');e.textContent=t;e.style.color=bad?'#e5484d':''};
 const read=()=>{let pid=$('#fbpid').value.trim(),url=$('#fburl').value.trim().replace(/\/+$/,'');if(!url&&pid)url='https://'+pid+'-default-rtdb.firebaseio.com';
  return{projectId:pid,databaseURL:url,apiKey:$('#fbkey').value.trim(),authToken:$('#fbtok').value.trim()}};
 const bad=o=>!/^[a-z0-9-]{4,40}$/.test(o.projectId)?'Project ID can use lowercase letters, numbers and hyphens.':!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/i.test(o.databaseURL)?'Database URL must look like https://NAME-default-rtdb.firebaseio.com':'';
 $('#fbsave').onclick=()=>{const o=read(),e=bad(o);if(e)return m(e,true);ls('gdFbCfg',JSON.stringify(o));tok={t:'',exp:0};$('#fburl').value=o.databaseURL;m('Saved. This device now uses project \u201c'+o.projectId+'\u201d.')};
 $('#fbtest').onclick=async()=>{const o=read(),e=bad(o);if(e)return m(e,true);if(!navigator.onLine)return m('No internet connection.',true);
  const old=ls('gdFbCfg');ls('gdFbCfg',JSON.stringify(o));tok={t:'',exp:0};m('Testing\u2026');
  try{const r=await req('/dictionary','GET',null,'shallow=true');m('Connected to \u201c'+o.projectId+'\u201d. Community dictionary: '+(r?Object.keys(r).length+' word(s)':'empty')+'.'+(o.apiKey?' Sign-in OK.':''))}
  catch(x){m(errText(x),true)}finally{if(old===null)localStorage.removeItem('gdFbCfg');else ls('gdFbCfg',old);tok={t:'',exp:0}}};
 $('#fbcopy').onclick=async()=>{const o=read();const t="window.FB_CONFIG = {\n  projectId: '"+o.projectId+"',\n  databaseURL: '"+o.databaseURL+"',\n  apiKey: '"+o.apiKey+"',\n  authToken: ''\n};\n";
  try{await navigator.clipboard.writeText(t);m('Copied. Paste it into firebase-config.js, bump VERSION in sw.js and upload.')}catch(x){m('Could not copy.',true)}};
 $('#fbreset').onclick=()=>{try{localStorage.removeItem('gdFbCfg')}catch(x){}tok={t:'',exp:0};const c2=cfg();$('#fbpid').value=c2.projectId;$('#fburl').value=c2.databaseURL;$('#fbkey').value=c2.apiKey;$('#fbtok').value=c2.authToken;m('Reset to the settings in firebase-config.js.')}}
buildDev();
build();
// silent daily check for community words
setTimeout(()=>{if(ls('gdCloudAuto')==='0'||!navigator.onLine||Date.now()-(+ls('gdCloudLast')||0)<20*36e5)return;if(!DB.length)return;pull(true).catch(()=>{})},6000);
window.cloudApi={req,errText};
})();
