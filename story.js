// Footer navigation, Story (read-aloud like Google Read Along / Bolo), story writer + sharing, and Statistics.
(()=>{
const jl=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const js=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let mine=jl('gdStories',[]),prog=jl('gdStoryProg',{}),comm=jl('gdStoryComm',[]),sentTo=jl('gdStorySent',[]);
const sv=()=>{js('gdStories',mine);js('gdStoryProg',prog)};
const sid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const HIL=window.LANG=='hi';
const G=h=>fromDev(h);
const words=h=>h.split(/\s+/).filter(Boolean);
const stars=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
const isGondi=s=>/[\u{11D00}-\u{11D5F}]/u.test(s),isDev=s=>/[\u0900-\u097F]/.test(s);
const toHi=s=>{s=s.trim();if(!s)return'';return isGondi(s)?toDev(s):isDev(s)?s:toDev(fromRoman(s))};
const toast=m=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.append(t)}t.textContent=tr?tr(m):m;t.className='show';clearTimeout(toast.k);toast.k=setTimeout(()=>t.className='',2800)};

// ---------- built-in stories (Hindi text shown in Gondi script) ----------
const BI=[
 {id:'b1',title:'प्यासा कौआ',titleEn:'The Thirsty Crow',tag:'Folk tale',lines:[['एक कौआ बहुत प्यासा था।','A crow was very thirsty.'],['वह पानी ढूँढने निकला।','He went out to look for water.'],['उसे एक घड़ा दिखा।','He saw a pot.'],['घड़े में थोड़ा पानी था।','There was a little water in the pot.'],['कौए ने कंकड़ डाले।','The crow dropped pebbles in.'],['पानी ऊपर आया और कौए ने पानी पिया।','The water rose and the crow drank.']]},
 {id:'b2',title:'मेरा गाँव',titleEn:'My Village',tag:'Daily life',lines:[['मेरा गाँव जंगल के पास है।','My village is near the forest.'],['गाँव में एक नदी बहती है।','A river flows in the village.'],['सुबह सब लोग खेत जाते हैं।','In the morning everyone goes to the fields.'],['बच्चे पेड़ के नीचे खेलते हैं।','Children play under the tree.'],['शाम को हम साथ खाना खाते हैं।','In the evening we eat together.']]},
 {id:'b3',title:'खरगोश और कछुआ',titleEn:'The Hare and the Tortoise',tag:'Folk tale',lines:[['खरगोश तेज़ दौड़ता था।','The hare ran fast.'],['कछुआ धीरे चलता था।','The tortoise walked slowly.'],['दोनों ने दौड़ लगाई।','The two had a race.'],['खरगोश बीच में सो गया।','The hare fell asleep midway.'],['कछुआ चलता रहा और जीत गया।','The tortoise kept going and won.']]},
 {id:'b4',title:'नमस्ते दोस्त',titleEn:'Hello, Friend',tag:'Dialogue',lines:[['नमस्ते! मेरा नाम रवि है।','Hello! My name is Ravi.'],['आपका नाम क्या है?','What is your name?'],['मेरा नाम कमला है।','My name is Kamala.'],['आज मौसम बहुत अच्छा है।','The weather is very nice today.'],['फिर मिलेंगे, धन्यवाद!','See you again, thank you!']]}
].map(s=>Object.assign(s,{src:'built-in'}));
const all=()=>[...BI,...mine,...comm];
const find=id=>all().find(s=>s.id==id);

// ---------- word matching for read-aloud (pure functions) ----------
const nrm=w=>w.normalize('NFC').replace(/[\u093C\u200B-\u200D]/g,'').replace(/\u0901/g,'\u0902').replace(/[।.,!?;:'"“”‘’()\-–—]/g,'').toLowerCase();
const lev=(a,b)=>{const m=a.length,n=b.length,d=[...Array(n+1).keys()];for(let i=1;i<=m;i++){let p=d[0];d[0]=i;for(let j=1;j<=n;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]==b[j-1]?0:1));p=t}}return d[n]};
const sim=(a,b)=>!a||!b?0:a==b?1:1-lev(a,b)/Math.max(a.length,b.length);
function align(exp,heard){const E=exp.map(nrm),H=heard.map(nrm).filter(Boolean),ok=E.map(()=>false);let j=0;
 for(const h of H){let best=-1,bs=0;for(let k=j;k<Math.min(E.length,j+4);k++){const s=sim(E[k],h),need=E[k].length<=2?1:.6;if(s>=need&&s>bs){bs=s;best=k}}if(best>=0){ok[best]=true;j=best+1}}return ok}
const starsFor=p=>p>=.9?3:p>=.7?2:p>=.4?1:0;

// ---------- share encoding ----------
const b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const pay=s=>({v:1,t:s.title,e:s.titleEn||'',g:s.tag||'',l:s.lines});
const enc=s=>b64(JSON.stringify(pay(s)));
const fromPay=o=>{if(!o||typeof o.t!='string'||!Array.isArray(o.l)||!o.l.length||o.l.length>40)return null;
 const l=o.l.map(x=>Array.isArray(x)?[String(x[0]||'').slice(0,300),String(x[1]||'').slice(0,300)]:null);if(l.some(x=>!x||!x[0].trim()))return null;
 return{id:sid(),title:o.t.slice(0,120),titleEn:String(o.e||'').slice(0,120),tag:String(o.g||'').slice(0,40),lines:l,src:'imported',ts:Date.now()}};
const dec=t=>{t=String(t).trim();const i=t.indexOf('#s=');if(i>=0)t=t.slice(i+3);try{return fromPay(JSON.parse(unb64(t)))}catch(e){try{const o=JSON.parse(t);return fromPay(Array.isArray(o)?o[0]:o)}catch(e2){return null}}};
const link=s=>location.href.split('#')[0]+'#s='+enc(s);
function addImported(s){mine.unshift(s);sv();return s}

// ---------- navigation: footer tabs ----------
const GROUP={home:'home',lint:'home',lesson:'home',quiz:'home',conv:'home',dict:'home',editor:'home',wq:'home',word:'home',reader:'home',stories:'story',sread:'story',sedit:'story',stats:'stats',about:'set',snd:'set',devjson:'set'};
const _show=window.show;
window.show=function(v,t){_show(v,t);const g=GROUP[v]||'home';document.querySelectorAll('#botnav button').forEach(b=>b.classList.toggle('on',b.dataset.tab==g));
 document.body.classList.toggle('notabs',v=='ex'||v=='sread'||v=='sedit');if(['home','stories','stats','about'].includes(v))$('#back').hidden=true};
Object.assign(BK,{sread:'stories',sedit:'stories'});Object.assign(T,{stories:'Stories',stats:'Statistics',sread:'Story',sedit:'Write a story',about:'Settings'});
const main=document.querySelector('main');
['stories','sread','sedit','stats'].forEach(id=>{const e=document.createElement('section');e.id=id;e.className='v';e.hidden=true;main.append(e)});
$('#botnav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.tab;
 if(t=='home')show('home');else if(t=='story'){show('stories');libRender()}else if(t=='stats'){show('stats');statsRender()}else{show('about','Settings')}};
$('#back').addEventListener('click',()=>{if(cur0=='stories')libRender()});

// ---------- story library ----------
let FIL='all';
const prog_=id=>prog[id]||{s:[],n:0};
function card(s){const p=prog_(s.id),e=(p.s||[]).reduce((a,b)=>a+(b||0),0),mx=s.lines.length*3,first=words(s.title)[0]||'';
 return'<div class="scard" data-id="'+esc(s.id)+'"><div class="sc-g g">'+G(first)+'</div><div class="sc-b"><b class="g sc-t">'+G(s.title)+'</b><div class="dev">'+esc(s.title)+(s.titleEn?' · '+esc(s.titleEn):'')+'</div>'+
 '<div class="sc-m">'+s.lines.length+' sentences · ⭐ '+e+'/'+mx+(p.n?' · ✓':'')+(s.tag?' <span class="tag">'+esc(s.tag)+'</span>':'')+(s.src=='community'?' <span class="tag">Community</span>':s.src=='built-in'?'':' <span class="tag">Mine</span>')+'</div></div>'+
 (s.src=='built-in'||s.src=='community'?'':'<div class="sc-a"><button class="btn" data-e="'+esc(s.id)+'" aria-label="Edit">✏️</button><button class="btn" data-d="'+esc(s.id)+'" aria-label="Delete">🗑️</button></div>')+'</div>'}
function libRender(){const el=$('#stories');let list=FIL=='mine'?mine:FIL=='comm'?comm:all();
 el.innerHTML='<div class="about sbanner"><h2>📖 Read &amp; learn</h2><p class="sub">Read a story aloud and the app listens, highlights each word you say, and gives stars. Write your own story and share it.</p></div>'+
 '<div class="row"><button class="chip'+(FIL=='all'?' on':'')+'" data-f="all">All</button><button class="chip'+(FIL=='mine'?' on':'')+'" data-f="mine">My stories</button><button class="chip'+(FIL=='comm'?' on':'')+'" data-f="comm">Community</button></div>'+
 '<div class="row"><button class="btn p" id="snew">✍️ Write my story</button><button class="btn" id="simp">📥 Import</button><button class="btn" id="scomm">☁️ Get community stories</button></div><p class="sub" id="smsg2">&nbsp;</p>'+
 (list.length?list.map(card).join(''):'<div class="about"><p>'+(FIL=='mine'?'You have not written any stories yet. Tap “Write my story” to start.':'No community stories yet. Tap “Get community stories” when you are online.')+'</p></div>')}
$('#stories').addEventListener('click',async e=>{const t=e.target.closest('[data-f],[data-e],[data-d],#snew,#simp,#scomm,.scard');if(!t)return;
 if(t.dataset.f){FIL=t.dataset.f;return libRender()}
 if(t.id=='snew')return editStory();if(t.id=='simp')return importStory();
 if(t.id=='scomm'){if(!navigator.onLine)return toast('No internet connection. Try again when you are online.');try{$('#smsg2').textContent=tr('Working…');const n=await pullComm();FIL='comm';libRender();$('#smsg2').textContent=n?tr('Community stories updated.'):tr('No community stories have been published yet.')}catch(x){$('#smsg2').textContent=cloudApi.errText(x)}return}
 if(t.dataset.e)return editStory(t.dataset.e);
 if(t.dataset.d){if(confirm('Delete this story from this device?')){mine=mine.filter(s=>s.id!=t.dataset.d);delete prog[t.dataset.d];sv();libRender()}return}
 const c=e.target.closest('.scard');if(c)openStory(c.dataset.id)});
async function pullComm(){const d=await cloudApi.req('/stories');const arr=d?Object.entries(d).map(([k,v])=>{const ls=Array.isArray(v.lines)?v.lines:Object.values(v.lines||{});return{id:'c'+k,title:String(v.title||''),titleEn:String(v.titleEn||''),tag:String(v.tag||''),src:'community',lines:ls.map(x=>[String(x.hi||''),String(x.en||'')])}}).filter(s=>s.title&&s.lines.length&&s.lines.every(l=>l[0])):[];comm=arr;js('gdStoryComm',comm);return arr.length}
function importStory(){const o=document.createElement('input');o.type='file';o.accept='.json,application/json';
 o.onchange=async()=>{const f=o.files[0];if(!f)return;const s=dec(await f.text());if(!s)return toast('That file is not a valid story.');addImported(s);libRender();toast('Story added to My stories.')};
 const t=prompt('Paste a story link or code (or press Cancel to choose a file)');if(t===null)return o.click();const s=dec(t);if(!s)return toast('That is not a valid story link.');addImported(s);FIL='mine';libRender();toast('Story added to My stories.')}
function hashImport(){const h=location.hash;if(!h.startsWith('#s='))return;const s=dec(h);history.replaceState(null,'',location.href.split('#')[0]);
 if(!s)return toast('That story link could not be read.');if(confirm('Add the story “'+s.title+'” ('+s.lines.length+' sentences) to My stories?')){addImported(s);FIL='mine';show('stories');libRender();toast('Story added to My stories.')}}
window.addEventListener('hashchange',hashImport);setTimeout(hashImport,800);

// ---------- reader (read along) ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let R=null,rec=null,spk=0;
function openStory(id){const s=find(id);if(!s)return;R={s,i:0,cur:[],ws:[],heard:''};show('sread',s.title);sent()}
const mark=k=>document.querySelectorAll('#sread .sw').forEach((e,i)=>e.classList.toggle('on',i==k));
function paintWords(){document.querySelectorAll('#sread .sw').forEach((e,i)=>{e.classList.toggle('okw',R.ws[i]=='ok');e.classList.toggle('missw',R.ws[i]=='miss')})}
function sent(){stopAll();const s=R.s,[hi,en]=s.lines[R.i],ws=words(hi);R.ws=ws.map(()=>'');R.heard='';R.fin=false;
 $('#sread').innerHTML='<div class="pbar"><i style="width:'+R.i/s.lines.length*100+'%"></i></div><p class="sub">'+tr('Sentence')+' '+(R.i+1)+' / '+s.lines.length+(R.cur[R.i]!=null?' · '+stars(R.cur[R.i]):'')+' <button class="btn" id="sshare" aria-label="Share" style="float:right;padding:4px 10px">📤</button></p>'+
  '<div class="about sent"><div class="sws">'+ws.map((w,k)=>'<span class="sw" data-k="'+k+'"><b class="g">'+G(w)+'</b><small class="dev">'+esc(w)+'</small></span>').join('')+'</div>'+
  '<p class="sen" id="sen" hidden>'+esc(en)+'</p>'+(en?'<button class="btn" id="smean">💬 Show meaning</button>':'')+'</div>'+
  '<div class="sctl"><button class="btn" id="sprev"'+(R.i?'':' disabled')+' aria-label="Previous">◀</button><button class="btn" id="slist">🔊 Listen</button><button class="btn p mic" id="smic">🎤 Read aloud</button><button class="btn" id="snext" aria-label="Next">▶</button></div>'+
  '<div id="sfb"></div><div id="spop"></div><p class="note">🔈 Listening uses a Hindi voice that reads the Hindi (Devanagari) form. Read aloud in Hindi; the microphone may need an internet connection on some phones. Tap any word to hear it.</p>'}
function stopAll(){spk++;try{speechSynthesis.cancel()}catch(e){}if(rec){try{rec.abort()}catch(e){}rec=null}mark(-1);const m=$('#smic');if(m)m.classList.remove('rec')}
// speak words with karaoke-style highlight
function speak(ws,from,done){if(!('speechSynthesis' in window)){toast('Speech not supported on this browser');return}
 stopAll();const my=spk,sn=ws.map(w=>snd(w)),text=sn.join(' '),off=[];let o=0;sn.forEach(w=>{off.push(o);o+=w.length+1});
 const u=new SpeechSynthesisUtterance(text),v=voices&&voices[$('#vs').value];if(v){u.voice=v;u.lang=v.lang}else u.lang='hi-IN';u.rate=+$('#rate').value||1;
 let gotB=false,timers=[];const hl=k=>{if(my==spk)mark(from+k)};
 u.onboundary=e=>{if(my!=spk||e.name&&e.name!='word')return;gotB=true;let k=off.length-1;while(k>0&&off[k]>e.charIndex)k--;hl(k)};
 u.onstart=()=>{hl(0);setTimeout(()=>{if(gotB||my!=spk)return;let t=0;ws.forEach((w,k)=>{timers.push(setTimeout(()=>hl(k),t));t+=(w.length+2)*85/u.rate})},500)};
 u.onend=()=>{timers.forEach(clearTimeout);if(my==spk){mark(-1);done&&done()}};u.onerror=()=>{timers.forEach(clearTimeout);if(my==spk)mark(-1)};
 speechSynthesis.speak(u)}
function micFinish(){const ws=words(R.s.lines[R.i][0]);R.fin=true;const ok=align(ws,R.heard.split(/\s+/));R.ws=ok.map(x=>x?'ok':'miss');paintWords();
 const n=ok.filter(Boolean).length,st=R.heard?starsFor(n/ws.length):0;if(st>=(R.cur[R.i]||0))R.cur[R.i]=st;recordStars(R.i,st);
 const msg=!R.heard?'I did not hear anything. Tap the microphone and try again.':st==3?'Excellent! Perfect reading.':st==2?'Great job! Try the red words again.':st==1?'Good try! Listen once more, then read again.':'Let us try again. Tap Listen first.';
 $('#sfb').innerHTML='<div class="fb '+(st>=2?'ok':'no')+'"><b>'+stars(st)+'</b><p>'+tr(msg)+'</p>'+(R.heard?'<p class="sub">'+tr('I heard')+': '+esc(R.heard)+'</p>':'')+'</div>'+
  '<div class="row"><button class="btn" id="sagain">🎤 '+tr('Try again')+'</button><button class="btn p" id="snx2">'+(R.i<R.s.lines.length-1?tr('Next sentence')+' ▶':tr('Finish')+' ✓')+'</button></div>'}
function recordStars(i,st){const p=prog[R.s.id]||(prog[R.s.id]={s:[],n:0});p.s=p.s||[];if(st>(p.s[i]||0))p.s[i]=st;sv()}
function mic(){if(rec){try{rec.stop()}catch(e){}return}
 if(!SR){$('#sfb').innerHTML='<div class="fb no"><p>'+tr('Voice listening is not available on this browser. Use Listen, read the sentence out loud yourself, then tap the button below.')+'</p></div><button class="btn p" id="sself">✓ '+tr('I read it')+'</button>';return}
 stopAll();$('#sfb').innerHTML='';R.ws=R.ws.map(()=>'');paintWords();R.heard='';R.fin=false;
 const r=rec=new SR();r.lang='hi-IN';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;const mb=$('#smic');mb.classList.add('rec');mb.textContent='⏹ '+tr('Listening…');
 r.onresult=e=>{R.heard=[...e.results].map(x=>x[0].transcript).join(' ').trim();const ok=align(words(R.s.lines[R.i][0]),R.heard.split(/\s+/));R.ws=ok.map(x=>x?'ok':'');paintWords()};
 r.onerror=e=>{R.err=e.error};
 r.onend=()=>{if(rec!==r)return;rec=null;const b=$('#smic');if(b){b.classList.remove('rec');b.textContent='🎤 '+tr('Read aloud')}
  if(R.err&&!R.heard){const m={'not-allowed':'Please allow the microphone to read aloud.','service-not-allowed':'Please allow the microphone to read aloud.','network':'Voice listening needs an internet connection on this phone.','no-speech':'I did not hear anything. Tap the microphone and try again.','audio-capture':'No microphone was found.'}[R.err]||'Voice listening did not work. You can still use Listen and “I read it”.';R.err='';
   $('#sfb').innerHTML='<div class="fb no"><p>'+tr(m)+'</p></div><div class="row"><button class="btn" id="sagain">🎤 '+tr('Try again')+'</button><button class="btn p" id="sself">✓ '+tr('I read it')+'</button></div>';return}
  micFinish()};
 try{r.start()}catch(e){rec=null;mb.classList.remove('rec')}}
function next(){if(R.i<R.s.lines.length-1){R.i++;sent()}else done()}
function done(){stopAll();const s=R.s,arr=s.lines.map((_,i)=>R.cur[i]||0),tot=arr.reduce((a,b)=>a+b,0),pct=Math.round(tot/(arr.length*3)*100);
 const p=prog[s.id]||(prog[s.id]={s:[],n:0});p.n=(p.n||0)+1;p.t=Date.now();sv();const xp=tot*2+(tot>0?10:0),m=gpApi.reward(xp);
 $('#sread').innerHTML='<div class="about" style="text-align:center"><div class="trophy">'+(pct>=80?'🏆':pct>=50?'🎉':'💪')+'</div><h2>'+tr('Story complete')+'</h2><div class="bigscore">'+pct+'%</div><p>'+stars(Math.round(tot/arr.length))+' · '+tot+' / '+arr.length*3+' ⭐</p><p><b>⭐ +'+xp+' XP</b> &nbsp; 🔥 '+gpApi.live()+'</p>'+(m?'<p class="sub">'+esc(m)+'</p>':'')+'</div>'+
  '<div class="row"><button class="btn p" id="sdone2">'+tr('Back to stories')+'</button><button class="btn" id="sredo">'+tr('Read again')+'</button><button class="btn" id="sshare">📤 '+tr('Share')+'</button></div>';
 if(pct>=50)gpApi.confetti()}
$('#sread').addEventListener('click',e=>{const b=e.target.closest('button,.sw');if(!b||!R)return;
 if(b.classList.contains('sw')){const k=+b.dataset.k,w=words(R.s.lines[R.i][0])[k];speak([w],k);const d=DB.find(x=>x.primaryWord==G(w.replace(/[।.,!?;:]/g,'')));
  $('#spop').innerHTML='<div class="ctx"><b class="g" style="font-size:30px">'+G(w)+'</b> <span class="dev">'+esc(w)+'</span>'+(d?'<br>'+esc((meanOf(d).en[0]||meanOf(d).hi[0]||''))+'<br><button class="btn" id="ssave" data-id="'+esc(d.id)+'">⭐ '+tr('Save word')+'</button>':'<br><span class="sub">'+tr('Not in your dictionary yet.')+'</span>')+'</div>';return}
 const id=b.id;
 if(id=='slist')speak(words(R.s.lines[R.i][0]),0);
 else if(id=='smic'||id=='sagain')mic();
 else if(id=='smean'){$('#sen').hidden=false;b.hidden=true}
 else if(id=='sprev'){R.i--;sent()}
 else if(id=='snext'||id=='snx2')next();
 else if(id=='sself'){if(!R.cur[R.i])R.cur[R.i]=1;recordStars(R.i,1);next()}
 else if(id=='ssave'){FAV.add(b.dataset.id);saveFav();b.textContent='✓ '+tr('Saved');b.disabled=true}
 else if(id=='sdone2'){show('stories');libRender()}
 else if(id=='sredo')openStory(R.s.id);
 else if(id=='sshare')shareSheet(R.s)});

// ---------- writer ----------
let ED=null,lastF='stx';
function editStory(id){ED=id?mine.find(s=>s.id==id):null;show('sedit',ED?'Edit my story':'Write a story');const s=ED;
 $('#sedit').innerHTML='<div class="about"><p class="sub">Write one sentence per line. You can type in Hindi (हिन्दी), paste Gondi script, or type with English letters as in the lessons (ka = क, kaa = का, ki = कि). It is converted automatically and shown in Gondi below.</p>'+
  '<label class="sl" for="set">Title</label><input type="text" id="set" maxlength="80" autocomplete="off" value="'+esc(s?s.title:'')+'" style="width:100%">'+
  '<label class="sl" for="stx">Story (one sentence per line)</label><textarea id="stx" rows="7" lang="hi" style="width:100%">'+esc(s?s.lines.map(l=>l[0]).join('\n'):'')+'</textarea>'+
  '<div class="row"><button class="btn" id="skb">⌨️ Hindi keyboard</button></div><div id="skbox" hidden></div>'+
  '<label class="sl" for="sen2">English meaning (optional, one line per sentence)</label><textarea id="sen2" rows="4" style="width:100%">'+esc(s?s.lines.map(l=>l[1]).join('\n'):'')+'</textarea>'+
  '<label class="sl" for="sdi">Dialect / source (optional)</label><input type="text" id="sdi" maxlength="40" autocomplete="off" value="'+esc(s?s.tag:'')+'" style="width:100%">'+
  '<p class="sub"><b>Preview in Gondi</b></p><div class="ctx" id="sprev2"></div>'+
  '<div class="row"><button class="btn p" id="ssave2">💾 Save story</button><button class="btn" id="scancel">Cancel</button></div><p class="sub" id="semsg">&nbsp;</p></div>';prev()}
const lines=()=>{const a=$('#stx').value.split(/\n+/).map(toHi).filter(Boolean),en=$('#sen2').value.split(/\n/).map(x=>x.trim());return a.map((h,i)=>[h.slice(0,300),(en[i]||'').slice(0,300)])};
function prev(){const l=lines();$('#sprev2').innerHTML=l.length?l.map(x=>'<div style="margin:6px 0"><div class="g" style="font-size:26px">'+G(x[0])+'</div><div class="dev sub">'+esc(x[0])+'</div></div>').join(''):'<span class="sub">Your sentences will appear here in Gondi script.</span>'}
$('#sedit').addEventListener('input',e=>{if(e.target.id=='stx'||e.target.id=='sen2')prev()});
$('#sedit').addEventListener('focusin',e=>{if(e.target.id=='set'||e.target.id=='stx')lastF=e.target.id});
function ins(el,t){const a=el.selectionStart||0,b=el.selectionEnd||0;el.value=el.value.slice(0,a)+t+el.value.slice(b);el.selectionStart=el.selectionEnd=a+t.length;el.dispatchEvent(new Event('input',{bubbles:true}));el.focus()}
$('#sedit').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id=='skb'){const box=$('#skbox');if(!box.innerHTML)box.innerHTML='<div class="hk">'+gpApi.hkd.map(g=>'<div class="keys">'+g[1].map(k=>'<button type="button" class="kb" data-c="'+esc(k[1])+'">'+esc(k[0])+'</button>').join('')+'</div>').join('')+'<div class="keys"><button type="button" class="kb" data-c=" ">␣</button><button type="button" class="kb" data-c="\n">↵</button><button type="button" class="kb" data-c="।">।</button><button type="button" class="kb" data-bs="1">⌫</button></div></div>';box.hidden=!box.hidden;return}
 if(b.dataset.c!=null){ins($('#'+lastF),b.dataset.c);return}
 if(b.dataset.bs){const el=$('#'+lastF),a=el.selectionStart;if(a>0){el.value=el.value.slice(0,a-1)+el.value.slice(el.selectionEnd);el.selectionStart=el.selectionEnd=a-1;el.dispatchEvent(new Event('input',{bubbles:true}))}return}
 if(b.id=='scancel'){show('stories');libRender();return}
 if(b.id=='ssave2'){const l=lines(),m=$('#semsg');if(!l.length){m.textContent=tr('Please write at least one sentence.');return}if(l.length>40){m.textContent=tr('A story can have up to 40 sentences.');return}
  const title=toHi($('#set').value)||'मेरी कहानी',o={id:ED?ED.id:sid(),title,titleEn:'',tag:$('#sdi').value.trim(),lines:l,src:'mine',ts:Date.now()};
  if(ED)mine=mine.map(x=>x.id==ED.id?Object.assign(x,o):x);else mine.unshift(o);sv();FIL='mine';show('stories');libRender();toast('Story saved.')}});
// ---------- share sheet ----------
function shareSheet(s){const url=link(s),long=url.length>6000,o=document.createElement('div');o.className='sheet';
 o.innerHTML='<div class="sh"><h2>📤 Share story</h2><p class="sub">“'+esc(s.title)+'”</p><div class="row"><button class="btn p" id="sh1">📤 Share…</button><button class="btn" id="sh2">🔗 Copy link</button></div><div class="row"><button class="btn" id="sh3">📄 Save as file</button><button class="btn" id="sh4">☁️ Send to community</button></div><p class="sub" id="shm">'+(long?tr('This story is long, so the link may not work in every app. Use “Save as file” to share it.'):'&nbsp;')+'</p><button class="btn" id="shx" style="width:100%">Close</button></div>';
 document.body.append(o);const m=t=>$('#shm').textContent=tr(t);
 o.onclick=async e=>{const b=e.target.closest('button');if(e.target===o||b&&b.id=='shx')return o.remove();if(!b)return;
  if(b.id=='sh1'){if(navigator.share){try{await navigator.share({title:s.title,text:tr('Read this Masram Gondi story')+': '+s.title,url});}catch(x){}}else{try{await navigator.clipboard.writeText(url);m('Link copied.')}catch(x){m('Could not copy.')}}}
  else if(b.id=='sh2'){try{await navigator.clipboard.writeText(url);m('Link copied.')}catch(x){m('Could not copy.')}}
  else if(b.id=='sh3'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pay(s))],{type:'application/json'}));a.download='gondi-story-'+(s.id||'x')+'.json';document.body.append(a);a.click();a.remove();m('File saved.')}
  else if(b.id=='sh4'){if(!navigator.onLine)return m('No internet connection. Try again when you are online.');if(sentTo.includes(s.id))return m('Already sent. Thank you!');
   if(!confirm('Send this story to the community? It is reviewed before it appears for everyone.'))return;
   try{const key=s.id.replace(/[.$#\[\]\/]/g,'_'),body={[key]:{title:s.title.slice(0,80),titleEn:(s.titleEn||'').slice(0,80),tag:(s.tag||'').slice(0,40),lines:s.lines.slice(0,40).map(l=>({hi:l[0].slice(0,300),en:(l[1]||'').slice(0,300)})),ts:{'.sv':'timestamp'}}};
    await cloudApi.req('/storysubs','PATCH',body);sentTo.push(s.id);js('gdStorySent',sentTo);m('Thank you! Your story was sent for review.')}catch(x){$('#shm').textContent=cloudApi.errText(x)}}}}

// ---------- statistics ----------
function statsRender(){const g=gpApi.get(),i=gpApi.info(),w=gpApi.weak(),st=g.st||{},acc=st.tot?Math.round(st.ok/st.tot*100):0,goal=g.goal||20;
 const days=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-(6-k));const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return{key,xp:(g.hist||{})[key]||0,n:d.toLocaleDateString(HIL?'hi-IN':'en-US',{weekday:'short'}),t:k==6}});
 const mx=Math.max(goal,...days.map(d=>d.xp)),sd=Object.values(prog),stor=sd.filter(p=>p.n).length,stars_=sd.reduce((a,p)=>a+(p.s||[]).reduce((x,y)=>x+(y||0),0),0),sen=sd.reduce((a,p)=>a+(p.s||[]).filter(Boolean).length,0);
 $('#stats').innerHTML='<div class="hero stre"><div class="hero-top"><div class="hero-txt"><div class="hg"><span class="flame">🔥</span> '+gpApi.live()+'</div><h2>'+tr('day streak')+'</h2><p>'+tr('Best streak')+': '+Math.max(g.best||0,g.streak||0)+' · 🛡️ '+g.fr+'</p></div><div class="ring" style="--pct:'+Math.min(100,Math.round(gpApi.dxp()/goal*100))+'"><div><b>'+Math.min(gpApi.dxp(),goal)+'</b><small>/ '+goal+' XP</small></div></div></div></div>'+
 '<div class="tiles"><div class="tile2"><b>⭐ '+g.xp+'</b><small>Total XP</small></div><div class="tile2"><b>👑 '+i.crowns+'<small>/'+i.max+'</small></b><small>Crowns</small></div><div class="tile2"><b>🎯 '+acc+'%</b><small>Accuracy</small></div><div class="tile2"><b>📖 '+stor+'</b><small>Stories read</small></div></div>'+
 '<div class="about"><b>XP this week</b><div class="bars">'+days.map(d=>'<div class="bar'+(d.t?' today':'')+'"><span class="bv">'+(d.xp||'')+'</span><i style="height:'+Math.max(3,Math.round(d.xp/mx*100))+'%"></i><small>'+esc(d.n)+'</small></div>').join('')+'<em class="goalln" style="bottom:'+Math.round(goal/mx*100)+'%"></em></div><p class="sub">'+tr('Dashed line = your daily goal')+'</p></div>'+
 '<div class="about"><b>Learning path</b>'+i.units.map(u=>'<div class="up"><span><i style="font-style:normal">'+u.i+'</i> '+esc(u.t)+'</span><div class="pbar"><i style="width:'+Math.round(u.done/u.n*100)+'%"></i></div><small>'+u.done+'/'+u.n+'</small></div>').join('')+'<p class="sub">'+i.lessons+' / '+i.total+' '+tr('lessons started')+' · '+(st.ses||0)+' '+tr('practice sessions')+'</p></div>'+
 '<div class="about"><b>Reading</b><div class="tiles"><div class="tile2"><b>'+sen+'</b><small>Sentences read</small></div><div class="tile2"><b>'+stars_+'</b><small>Stars earned</small></div><div class="tile2"><b>'+mine.length+'</b><small>My stories</small></div><div class="tile2"><b>'+FAV.size+'</b><small>Saved words</small></div></div></div>'+
 '<div class="about"><b>Needs practice</b>'+(w.length?'<div class="weak">'+w.map(x=>'<span class="g chip" style="font-size:24px">'+x.g+'<sup>'+x.m+'</sup></span>').join('')+'</div><button class="btn p" id="strev">🎯 Smart review</button>':'<p class="sub">Nothing yet. Letters and words you miss will appear here.</p>')+'</div>'}
$('#stats').addEventListener('click',e=>{if(e.target.closest('#strev'))gpApi.review()});

// ---------- Hindi translations for the strings above ----------
if(window.i18nAdd)i18nAdd({'Home':'होम','Story':'कहानी','Statistics':'आँकड़े','Settings':'सेटिंग्स','Stories':'कहानियाँ','Write a story':'कहानी लिखें','Edit my story':'मेरी कहानी बदलें',
 '📖 Read & learn':'📖 पढ़ें और सीखें','Read & learn':'पढ़ें और सीखें','Read a story aloud and the app listens, highlights each word you say, and gives stars. Write your own story and share it.':'कहानी ज़ोर से पढ़ें; ऐप सुनता है, आपके बोले हर शब्द को चमकाता है और सितारे देता है। अपनी कहानी लिखें और साझा करें।',
 'All':'सभी','My stories':'मेरी कहानियाँ','Community':'समुदाय','✍️ Write my story':'✍️ मेरी कहानी लिखें','Write my story':'मेरी कहानी लिखें','📥 Import':'📥 आयात करें','☁️ Get community stories':'☁️ समुदाय की कहानियाँ लाएँ','Get community stories':'समुदाय की कहानियाँ लाएँ','Import':'आयात करें',
 'You have not written any stories yet. Tap “Write my story” to start.':'आपने अभी कोई कहानी नहीं लिखी। शुरू करने के लिए “मेरी कहानी लिखें” दबाएँ।','No community stories yet. Tap “Get community stories” when you are online.':'अभी कोई समुदाय कहानी नहीं है। इंटरनेट होने पर “समुदाय की कहानियाँ लाएँ” दबाएँ।',
 'Working…':'काम हो रहा है…','Community stories updated.':'समुदाय की कहानियाँ अपडेट हो गईं।','No community stories have been published yet.':'अभी तक कोई समुदाय कहानी प्रकाशित नहीं हुई।','No internet connection. Try again when you are online.':'इंटरनेट नहीं है। इंटरनेट होने पर फिर कोशिश करें।',
 'Delete this story from this device?':'क्या यह कहानी इस फ़ोन से हटाएँ?','That file is not a valid story.':'यह फ़ाइल सही कहानी नहीं है।','That is not a valid story link.':'यह कहानी का सही लिंक नहीं है।','Story added to My stories.':'कहानी “मेरी कहानियाँ” में जुड़ गई।','That story link could not be read.':'कहानी का लिंक पढ़ा नहीं जा सका।',
 'Paste a story link or code (or press Cancel to choose a file)':'कहानी का लिंक या कोड चिपकाएँ (या फ़ाइल चुनने के लिए रद्द करें दबाएँ)','Sentence':'वाक्य','💬 Show meaning':'💬 अर्थ दिखाएँ','Show meaning':'अर्थ दिखाएँ','🔊 Listen':'🔊 सुनें','Listen':'सुनें','🎤 Read aloud':'🎤 ज़ोर से पढ़ें','Read aloud':'ज़ोर से पढ़ें','Listening…':'सुन रहा है…',
 '🔈 Listening uses a Hindi voice that reads the Hindi (Devanagari) form. Read aloud in Hindi; the microphone may need an internet connection on some phones. Tap any word to hear it.':'🔈 सुनने के लिए हिन्दी आवाज़ देवनागरी रूप पढ़ती है। हिन्दी में ज़ोर से पढ़ें; कुछ फ़ोन में माइक्रोफ़ोन के लिए इंटरनेट चाहिए। किसी भी शब्द को दबाकर सुनें।',
 'Speech not supported on this browser':'इस ब्राउज़र में आवाज़ समर्थित नहीं है','I did not hear anything. Tap the microphone and try again.':'कुछ सुनाई नहीं दिया। माइक्रोफ़ोन दबाकर फिर कोशिश करें।','Excellent! Perfect reading.':'शानदार! बिल्कुल सही पढ़ा।','Great job! Try the red words again.':'बहुत बढ़िया! लाल शब्द फिर पढ़ें।','Good try! Listen once more, then read again.':'अच्छी कोशिश! एक बार फिर सुनें, फिर पढ़ें।','Let us try again. Tap Listen first.':'चलिए फिर कोशिश करें। पहले “सुनें” दबाएँ।',
 'I heard':'मैंने सुना','Try again':'फिर कोशिश करें','Next sentence':'अगला वाक्य','Finish':'पूरा करें','Voice listening is not available on this browser. Use Listen, read the sentence out loud yourself, then tap the button below.':'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। “सुनें” दबाएँ, वाक्य खुद ज़ोर से पढ़ें, फिर नीचे का बटन दबाएँ।','I read it':'मैंने पढ़ लिया',
 'Please allow the microphone to read aloud.':'ज़ोर से पढ़ने के लिए माइक्रोफ़ोन की अनुमति दें।','Voice listening needs an internet connection on this phone.':'इस फ़ोन में आवाज़ सुनने के लिए इंटरनेट चाहिए।','No microphone was found.':'माइक्रोफ़ोन नहीं मिला।','Voice listening did not work. You can still use Listen and “I read it”.':'आवाज़ सुनना काम नहीं किया। आप “सुनें” और “मैंने पढ़ लिया” इस्तेमाल कर सकते हैं।',
 'Story complete':'कहानी पूरी हुई','Back to stories':'कहानियों पर लौटें','Read again':'फिर पढ़ें','Share':'साझा करें','Save word':'शब्द सहेजें','Saved':'सहेजा गया','Not in your dictionary yet.':'यह अभी आपके शब्दकोश में नहीं है।',
 'Write one sentence per line. You can type in Hindi (हिन्दी), paste Gondi script, or type with English letters as in the lessons (ka = क, kaa = का, ki = कि). It is converted automatically and shown in Gondi below.':'हर पंक्ति में एक वाक्य लिखें। आप हिन्दी में लिख सकते हैं, गोंडी लिपि चिपका सकते हैं, या पाठों की तरह अंग्रेज़ी अक्षरों में टाइप कर सकते हैं (ka = क, kaa = का, ki = कि)। यह अपने-आप बदलकर नीचे गोंडी में दिखता है।',
 'Title':'शीर्षक','Story (one sentence per line)':'कहानी (हर पंक्ति में एक वाक्य)','⌨️ Hindi keyboard':'⌨️ हिन्दी कीबोर्ड','English meaning (optional, one line per sentence)':'अंग्रेज़ी अर्थ (वैकल्पिक, हर वाक्य की एक पंक्ति)','Dialect / source (optional)':'बोली / स्रोत (वैकल्पिक)','Preview in Gondi':'गोंडी में पूर्वावलोकन','Your sentences will appear here in Gondi script.':'आपके वाक्य यहाँ गोंडी लिपि में दिखेंगे।',
 '💾 Save story':'💾 कहानी सहेजें','Cancel':'रद्द करें','Please write at least one sentence.':'कृपया कम से कम एक वाक्य लिखें।','A story can have up to 40 sentences.':'एक कहानी में अधिकतम 40 वाक्य हो सकते हैं।','Story saved.':'कहानी सहेज ली गई।',
 '📤 Share story':'📤 कहानी साझा करें','📤 Share…':'📤 साझा करें…','🔗 Copy link':'🔗 लिंक कॉपी करें','📄 Save as file':'📄 फ़ाइल में सहेजें','☁️ Send to community':'☁️ समुदाय को भेजें','Close':'बंद करें','Link copied.':'लिंक कॉपी हुआ।','Could not copy.':'कॉपी नहीं हो सका।','File saved.':'फ़ाइल सहेजी गई।','Already sent. Thank you!':'पहले ही भेजी जा चुकी है। धन्यवाद!',
 'This story is long, so the link may not work in every app. Use “Save as file” to share it.':'यह कहानी लंबी है, इसलिए लिंक हर ऐप में नहीं चल सकता। साझा करने के लिए “फ़ाइल में सहेजें” इस्तेमाल करें।','Read this Masram Gondi story':'यह मसराम गोंडी कहानी पढ़ें','Send this story to the community? It is reviewed before it appears for everyone.':'क्या यह कहानी समुदाय को भेजें? सबको दिखने से पहले इसकी समीक्षा होती है।','Thank you! Your story was sent for review.':'धन्यवाद! आपकी कहानी समीक्षा के लिए भेज दी गई।',
 'day streak':'दिन की लगातार स्ट्रीक','Best streak':'सर्वश्रेष्ठ स्ट्रीक','Total XP':'कुल XP','Crowns':'ताज','Accuracy':'सटीकता','Stories read':'पढ़ी कहानियाँ','XP this week':'इस हफ़्ते का XP','Dashed line = your daily goal':'बिंदीदार रेखा = आपका रोज़ का लक्ष्य','Learning path':'सीखने का रास्ता','lessons started':'पाठ शुरू किए','practice sessions':'अभ्यास सत्र',
 'Reading':'पढ़ना','Sentences read':'पढ़े वाक्य','Stars earned':'मिले सितारे','Saved words':'सहेजे शब्द','Needs practice':'अभ्यास चाहिए','Nothing yet. Letters and words you miss will appear here.':'अभी कुछ नहीं। जिन अक्षरों और शब्दों में चूकेंगे वे यहाँ दिखेंगे।','🎯 Smart review':'🎯 स्मार्ट रिव्यू',
 'Folk tale':'लोककथा','Daily life':'रोज़मर्रा','Dialogue':'संवाद','Mine':'मेरी','Delete':'हटाएँ','Edit':'बदलें'},
 [[/^(\d+) sentences · ⭐ (\d+)\/(\d+)(.*)$/,m=>m[1]+' वाक्य · ⭐ '+m[2]+'/'+m[3]+m[4]],[/^Add the story “(.+)” \((\d+) sentences\) to My stories\?$/,m=>'क्या कहानी “'+m[1]+'” ('+m[2]+' वाक्य) “मेरी कहानियाँ” में जोड़ें?'],[/^(\d+) \/ (\d+) lessons started(.*)$/,m=>m[1]+' / '+m[2]+' पाठ शुरू किए'+m[3]]]);

// footer is static HTML, translated by i18n.js at DOMContentLoaded
window.storyApi={align,starsFor,enc,dec};
})();
