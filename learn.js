// Guided learning path: units, lessons, mastery crowns, exercises, smart review, streak and XP.
// Uses globals from index.html (DB, FAV, VOW, CR, SIG, toDev, fromDev, fromRoman, meanOf, shuf, esc, play, show, openW ...).
(()=>{
const HIUI=window.LANG=='hi',TLH=window.TL!='en',KEY='gdPath',TN=['Recognize','Transcribe','Build words'];
const two=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
const dayN=s=>{const a=s.split('-').map(Number);return Math.round(Date.UTC(a[0],a[1]-1,a[2])/864e5)};
let P={xp:0,streak:0,best:0,last:'',fr:1,goal:20,day:'',dxp:0,jump:false,l:{},tested:{},weak:{},hist:{},st:{ses:0,ok:0,tot:0}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o=='object')P=Object.assign(P,o)}catch(e){}
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const rollDay=()=>{if(P.day!=today()){P.day=today();P.dxp=0}};
const live=()=>{if(!P.last)return 0;const g=dayN(today())-dayN(P.last);return g<=1||(g==2&&P.fr>0)?P.streak:0};
function bump(){const t=today();if(P.last==t)return'';const g=P.last?dayN(t)-dayN(P.last):99;let m='';
 if(g==1)P.streak++;else if(g==2&&P.fr>0){P.fr--;P.streak++;m='A streak freeze kept your streak safe. '}else P.streak=1;
 P.best=Math.max(P.best||0,P.streak);P.last=t;if(P.streak%7==0&&P.fr<2){P.fr++;m+='You earned a streak freeze!'}return m}
const addXp=n=>{rollDay();P.xp+=n;P.dxp+=n;P.hist=P.hist||{};const t=today();P.hist[t]=(P.hist[t]||0)+n;Object.keys(P.hist).sort().slice(0,-60).forEach(k=>delete P.hist[k]);sv()};
const cr=id=>(P.l[id]&&P.l[id].c)||0;

// ---------- items ----------
const CH=new Map(),KAg=KA;
const NFC=s=>s.normalize('NFC');
const mk=(g,r,lab,acc,nd)=>{const it={key:'c:'+g,kind:'ch',g,r,lab:TLH?toDev(g):lab,nd:nd||g,acc:[...new Set([...acc,toDev(g)].map(NFC))]};CH.set(it.key,it);return it};
const vowI=VOW.map(v=>mk(ch(v[0]),v[1],v[1].toUpperCase(),[v[1]]));
const conI=CR.map((r,i)=>mk(ch(0x11D0C+i),r+'a',(r+'a').toUpperCase(),[r+'a',r]));
const sigI=SIG.map(s=>mk(KAg+ch(s[0]),'k'+s[1],'K'+s[1].toUpperCase(),['k'+s[1]],ch(s[0])));
const mrkI=[[0x11D40,'kan','KAN (anusvara)',['kan','kam','kang']],[0x11D41,'kah','KAH (visarga)',['kah']]].map(m=>mk(KAg+ch(m[0]),m[1],m[2],m[3],ch(m[0])));
const NUM='zero one two three four five six seven eight nine'.split(' ');
const digI=[...Array(10)].map((_,i)=>mk(ch(0x11D50+i),''+i,''+i,[''+i,NUM[i]]));
const cl=s=>{const o=[];for(const c of s){const p=c.codePointAt(0);if(o.length&&p>=0x11D31&&p<=0x11D47)o[o.length-1]+=c;else o.push(c)}return o};
const nh=s=>s.replace(/\u{11D44}$/u,'');
const nz=v=>NFC(v.trim().toLowerCase().replace(/\s+/g,''));
const PHD=[['नमस्ते','Hello / Greetings',1],['आप कैसे हैं','How are you?',1],['मैं ठीक हूँ','I am fine',1],['धन्यवाद','Thank you',1],['फिर मिलेंगे','See you again',1],['मेरा नाम कमला है','My name is Kamala',1],
['यह मेरी माँ है','This is my mother',2],['मेरे पिता खेत में हैं','My father is in the field',2],['पानी पियो','Drink water',2],['पेड़ बड़ा है','The tree is big',2],['नदी में पानी है','There is water in the river',2],['सूरज निकला है','The sun has risen',2]];
const PH=PHD.map((p,i)=>({key:'p:'+i,kind:'ph',hi:p[0],g:fromDev(p[0]),en:HIUI?p[0]:p[1],eng:p[1],grp:p[2]}));
const DLG=[['A','नमस्ते! आपका नाम क्या है?','Hello! What is your name?'],['B','नमस्ते! मेरा नाम रवि है।','Hello! My name is Ravi.'],['A','आप कहाँ रहते हैं?','Where do you live?'],['B','मैं गाँव में रहता हूँ।','I live in a village.']];
const NOTE=['Masram Gondi is a script for the Gondi language, spoken by the Gond people of central India.','It is written from left to right. Each consonant carries a built-in \u201ca\u201d sound, and dependent signs (matras) change the vowel.','The script is linked with Munshi Mangal Singh Masaram, who worked to promote it in the 20th century, and it was added to Unicode in 2017.'];
const RQ={d:[['What is the second speaker called?','Ravi',['Kamala','Mohan','Sita']],['Where does Ravi live?','In a village',['In a city','By the sea','In a forest']]],
 n:[['Which direction is Masram Gondi written?','Left to right',['Right to left','Top to bottom','Bottom to top']],['What does a dependent sign (matra) change?','The vowel sound',['The language','The writing direction','The number']]]};

// dictionary words as practice items
const mw=e=>{const m=meanOf(e);return((HIUI?m.hi[0]||m.en[0]:m.en[0]||m.hi[0])||'').trim()};
const wItem=e=>{const en=mw(e);return en?{key:'w:'+e.id,kind:'wd',g:e.primaryWord,en,hi:toDev(e.primaryWord),id:e.id}:null};
let _wp=null,_wn=-1,_wd=null;
const WP=()=>{if(_wp&&_wn===DB.length&&_wd===DB)return _wp;_wp=DB.filter(e=>!/\s/.test(e.primaryWord)).map(wItem).filter(x=>x&&x.en.length<=32&&!isG(x.en));_wp.forEach(x=>x.n=cl(x.g).length);_wn=DB.length;_wd=DB;return _wp};
const sample=(a,n)=>shuf(a).slice(0,n);

// ---------- units & lessons ----------
const U=[{t:'Vowels',i:'🅰️'},{t:'Consonants',i:'🔤'},{t:'Vowel signs (matras)',i:'➕'},{t:'Digits',i:'🔢'},{t:'Words from the dictionary',i:'📖'},{t:'Phrases & reading',i:'💬'}];
const LS=[];const add=(u,t,kind,o)=>LS.push(Object.assign({id:'l'+LS.length,u,t,kind},o));
const rng=a=>a.length>1?a[0].lab.split(' ')[0]+'\u2013'+a[a.length-1].lab.split(' ')[0]:a[0].lab;
const chunks=(a,ns)=>{let i=0;return ns.map(n=>{const r=a.slice(i,i+n);i+=n;return r})};
chunks(vowI,[5,5]).forEach(a=>add(0,'Vowels '+rng(a),'ch',{items:a}));add(0,'Vowel review','ch',{items:vowI});
chunks(conI,[5,5,5,5,5,5,4,3]).forEach(a=>add(1,rng(a),'ch',{items:a}));
chunks(sigI,[5,5]).forEach(a=>add(2,'Signs '+rng(a),'ch',{items:a}));add(2,'Nasal & visarga','ch',{items:mrkI});
chunks(digI,[5,5]).forEach(a=>add(3,'Digits '+a[0].lab+'\u2013'+a[4].lab,'ch',{items:a}));
add(4,'Short words','wd',{min:2,max:3});add(4,'Everyday words','wd',{min:3,max:4});add(4,'Longer words','wd',{min:4,max:6});
add(5,'Greetings','ph',{items:PH.filter(p=>p.grp==1)});add(5,'Family & nature','ph',{items:PH.filter(p=>p.grp==2)});
add(5,'Mini dialogue','read',{steps:DLG.map(d=>({spk:d[0],hi:d[1],g:fromDev(d[1]),en:d[2]})),qs:RQ.d});
add(5,'About the script','read',{steps:NOTE.map(t=>({txt:t})),qs:RQ.n});
const lastOf=u=>{const a=LS.filter(l=>l.u==u);return a[a.length-1].id};
const REQ={1:0,2:1,3:2,4:3,5:3};
LS.forEach((l,i)=>{const prev=LS[i-1];l.req=!prev?null:prev.u==l.u?prev.id:REQ[l.u]!=null?lastOf(REQ[l.u]):null});
const locked=l=>!(P.jump||!l.req||cr(l.req)>=1||P.tested[l.id]);
const lessonOf=id=>LS.find(l=>l.id==id);

// ---------- weak tracking ----------
const rec=(q,ok)=>{if(!q.key||q.key[0]=='r')return;const w=P.weak[q.key]||(P.weak[q.key]={m:0,s:0,c:0});w.s++;if(ok)w.c++;else{w.m++;w.c=0}sv()};
const weakKeys=()=>Object.entries(P.weak).filter(([k,w])=>w.m>0&&w.c<3).sort((a,b)=>(b[1].m-b[1].c)-(a[1].m-a[1].c)).map(x=>x[0]);
const resolve=k=>{const t=k[0];if(t=='c')return CH.get(k);if(t=='p')return PH[+k.slice(2)];if(t=='w'){const e=DB.find(x=>x.id==k.slice(2));return e&&wItem(e)}};

// ---------- question builders ----------
const gs=(g,n)=>'<span class="g" style="font-size:'+(n||30)+'px">'+g+'</span>';
const card=it=>it.kind=='ch'?gs(it.g)+' = <b>'+esc(it.lab)+'</b>':it.kind=='wd'?gs(it.g,28)+' <span class="dev">'+esc(it.hi)+'</span> = <b>'+esc(it.en)+'</b>':gs(it.g,24)+'<br><span class="dev">'+esc(it.hi)+'</span>'+(HIUI?'':' = <b>'+esc(it.en)+'</b>');
const bd=g=>'<span class="bd">'+cl(g).map(c=>'<span><b>'+c+'</b><small class="dev">'+esc(toDev(c))+'</small></span>').join('')+'</span>';
const cmp=(a,b)=>'<div class="cmp"><div>'+a.g+'<small>'+esc(a.lab)+' (correct)</small></div><div>'+b.g+'<small>'+esc(b.lab)+' (your pick)</small></div></div>';
const others=(it,pool,n,view)=>{const seen=new Set([view(it)]),r=[];for(const x of shuf(pool)){const v=view(x);if(!seen.has(v)){seen.add(v);r.push(x);if(r.length>=n)break}}return r};
const audioBtn='<div class="row" style="justify-content:center"><button class="btn p" id="exau">🔊 Listen</button></div>';
const wOk=(v,g)=>{v=v.trim();return!!v&&(nh(fromRoman(v))==nh(g)||nh(fromDev(v))==nh(g))};
const pick=a=>a[Math.random()*a.length|0];

function mkQ(it,ty,pool){
 const q={it,ty,key:it.key},k=it.kind;q.re=()=>mkQ(it,ty,pool);
 const mc=(html,view,cls)=>{q.kind='mcq';q.cls=cls||'';q.html=html;q.opts=shuf([it,...others(it,pool,3,view)]).map(x=>({it:x,ok:x===it,h:view(x)}));
  q.why=g=>(g?'<p>You chose: '+card(g.it)+'</p>':'')+'<p>Correct: '+card(it)+'</p>'+(k=='ch'&&g&&g.it.kind=='ch'?cmp(it,g.it):'');return q};
 const tp=(html,okf,show)=>{q.kind='type';q.html=html;q.okf=okf;q.why=v=>{const o=k=='ch'?[...CH.values()].find(x=>x!==it&&x.acc.includes(nz(v))):null;
  return'<p>Correct answer: '+show+'</p>'+(o?'<p>\u201c'+esc(v)+'\u201d is '+card(o)+'</p>':'')+(k=='wd'?'<p>'+bd(it.g)+'</p>':'')};return q};
 const bl=(html,target,sep,tokens,n)=>{q.kind='build';q.html=html;q.target=target;q.sep=sep;
  const ds=sample([...new Set(tokens)].filter(t=>!target.includes(t)),n);q.tiles=shuf([...target,...ds]).map((t,i)=>({t,id:i}));
  q.why=a=>{const y=a.map(id=>q.tiles[id].t);let j=0;while(j<y.length&&y[j]==target[j])j++;
   return'<p>Your answer: '+y.map((t,i)=>'<span class="g" style="font-size:26px;'+(i==j?'background:#d9534f55;border-radius:6px':'')+'">'+t+'</span>').join(sep?' ':'')+'</p><p>Correct:</p><p>'+(sep?card(it):bd(target.join(''))+(k=='wd'?'<br>'+esc(it.en):''))+'</p>'};return q};
 const meaningP=w=>'<div class="dev" style="font-size:24px;text-align:center">'+esc(w.hi)+'</div><div style="text-align:center">'+esc(w.en)+'</div>';
 if(k=='ch'){
  if(ty=='g2r')return mc('<p>Which sound is this?</p><div class="big">'+it.g+'</div>',x=>x.lab);
  if(ty=='r2g')return mc('<p>Tap the matching letter for</p><div class="qw dev">'+esc(it.lab)+'</div>',x=>x.g,'g');
  if(ty=='a2g'){q.speak=toDev(it.g);return mc('<p>Listen, then tap the letter you hear</p>'+audioBtn,x=>x.g,'g')}
  if(ty=='type')return tp('<p>'+(TLH?'Type it in Hindi (for example \u0915, \u0915\u093e, \u096b)':'Type its sound (for example ka, aa, 5)')+'</p><div class="big">'+it.g+'</div>',v=>it.acc.includes(nz(v)),esc(it.lab));
  if(ty=='type_a'){q.speak=toDev(it.g);return tp('<p>'+(TLH?'Listen and type it in Hindi':'Listen and type what you hear')+'</p>'+audioBtn,v=>it.acc.includes(nz(v)),esc(it.lab))}
  if(ty=='build'){const ws=WP().filter(w=>w.n<=5&&w.g.includes(it.nd));
   if(ws.length&&Math.random()<.6){const w=pick(ws);q.key=it.key;return bl('<p>Build this word with Gondi tiles</p>'+meaningP(w),cl(w.g),'',pool.flatMap(x=>cl(x.g)),2)}
   const dg=k=='ch'&&it.r===''+it.r&&/^\d$/.test(it.r),a=[it];for(let i=0;i<(dg?2:1);i++)a.push(pick(pool.length>1?pool.filter(x=>x!==it):pool));
   return bl('<p>Build with Gondi tiles</p><div class="qw dev">'+esc(a.map(x=>x.r).join(dg?'':' + '))+'</div>',a.flatMap(x=>cl(x.g)),'',pool.flatMap(x=>cl(x.g)),2)}}
 if(k=='wd'){
  if(ty=='w2m')return mc('<p>What does this word mean?</p><div class="qw">'+it.g+'</div><div class="dev" style="text-align:center">'+esc(it.hi)+'</div>',x=>x.en);
  if(ty=='m2w')return mc('<p>Which Gondi word means</p><div class="qw dev" style="font-size:30px">'+esc(it.en)+'</div>',x=>x.g,'g');
  if(ty=='a2m'){q.speak=it.hi;return mc('<p>Listen, then pick the meaning</p>'+audioBtn,x=>x.en)}
  if(ty=='type')return tp('<p>'+(TLH||HIUI?'Type this word in Hindi':'Type this word in Roman (kamala) or Hindi')+'</p><div class="qw">'+it.g+'</div>',v=>wOk(v,it.g),'<span class="dev">'+esc(it.hi)+'</span>');
  if(ty=='build')return bl('<p>Build the Gondi word for</p>'+meaningP(it),cl(it.g),'',pool.flatMap(x=>cl(x.g)),2)}
 if(k=='ph'){
  const tk=s=>s.split(' ');
  if(ty=='p2e')return mc('<p>What does this mean?</p><div class="qw" style="font-size:34px">'+it.g+'</div>'+(HIUI?'':'<div class="dev" style="text-align:center">'+esc(it.hi)+'</div>'),x=>x.en);
  if(ty=='a2e'){q.speak=it.hi;return mc('<p>Listen, then pick the meaning</p>'+audioBtn,x=>x.en)}
  if(ty=='e2p')return mc('<p>Which phrase means</p><div class="qw dev" style="font-size:28px">'+esc(it.en)+'</div>',x=>x.g,'g sm');
  if(ty=='build_e')return bl('<p>Arrange the words</p><div class="qw dev" style="font-size:28px">'+esc(it.en)+'</div>',tk(it.g),' ',pool.flatMap(x=>tk(x.g)),2);
  if(ty=='build_h')return bl('<p>Write this in Gondi</p><div class="qw dev" style="font-size:28px">'+esc(it.hi)+'</div>',tk(it.g),' ',pool.flatMap(x=>tk(x.g)),2)}
 return null}

const PLAN={ch:[['g2r','r2g','a2g'],['type','type_a','type','r2g'],['build','build','type']],wd:[['w2m','m2w','a2m'],['type','a2m','type','m2w'],['build','build','m2w']],ph:[['p2e','a2e','e2p'],['build_e','build_e','p2e'],['build_h','build_e','a2e']]};
function genQs(items,kind,tiers,pool,n){const seq=[];while(seq.length<n)seq.push(...shuf(items));seq.length=n;const qs=[];
 seq.forEach((it,i)=>{const t=tiers[i%tiers.length],pl=PLAN[it.kind][t-1];let q=null;for(let j=0;j<pl.length&&!q;j++)q=mkQ(it,pl[(i+j)%pl.length],pool);if(q)qs.push(q)});return qs}

// ---------- session ----------
let X=null,cur=null,selTier=1;
const unitPool=u=>LS.filter(l=>l.u==u&&l.kind=='ch').flatMap(l=>l.items);
function begin(o){X=Object.assign({i:0,ok:0,ok1:0,rq:0,done:false,ans:[]},o);X.first=X.qs.length;show('ex',o.title);if(!o.read)showQ()}
function poolFor(l,items){return l.kind=='wd'?sample(WP(),80):l.kind=='ph'?PH:unitPool(l.u)}
function startLesson(l,tier){
 if(l.kind=='read')return startRead(l);
 const items=l.kind=='wd'?sample(WP().filter(x=>x.n>=l.min&&x.n<=l.max),10):l.items;
 if(!items.length)return alert('No words are available yet. Open Gondi Dictionary and load the built-in words first.');
 const qs=genQs(items,l.kind,[tier],poolFor(l),10);
 begin({qs,title:l.t+' \u00b7 '+TN[tier-1],mode:'lesson',l,tier,again:()=>startLesson(l,tier)})}
function startTest(l){
 const items=l.kind=='wd'?sample(WP().filter(x=>x.n>=l.min&&x.n<=l.max),10):l.kind=='read'?null:l.items;
 if(!items||!items.length)return alert('This lesson cannot be tested out. Finish the lesson before it, or turn on \u201cJump anywhere\u201d.');
 begin({qs:genQs(items,l.kind,[2],poolFor(l),10),title:'Test out: '+l.t,mode:'test',l,again:()=>startTest(l)})}
function startReview(){
 const its=weakKeys().map(resolve).filter(Boolean).slice(0,10);if(!its.length)return alert('No weak spots right now. Finish a few lessons and anything you miss will show up here.');
 const qs=[];its.forEach((it,i)=>{const pl=[...PLAN[it.kind][0],...PLAN[it.kind][1]].filter(t=>t!='build'&&!/^build/.test(t)),pool=it.kind=='ch'?[...CH.values()]:it.kind=='ph'?PH:[it,...sample(WP(),60)];
  const q=mkQ(it,pl[(i+(Math.random()*pl.length|0))%pl.length],pool);if(q)qs.push(q)});
 begin({qs,title:'Smart review',mode:'review',again:startReview})}
function startWords(onlySaved){
 let its=onlySaved?DB.filter(e=>FAV.has(e.id)).map(wItem).filter(Boolean):sample(WP(),10);
 if(!its.length)return alert(onlySaved?'You have no saved words with meanings yet. Open the dictionary and tap \u2606 on words to save them.':'The dictionary is empty. Open Gondi Dictionary and load the built-in words first.');
 const pool=[...its,...sample(WP(),80)],tiers=[1,2,2,3];
 begin({qs:genQs(its,'wd',tiers,pool,10),title:onlySaved?'Saved words practice':'Dictionary words practice',mode:'words',again:()=>startWords(onlySaved)})}
function startRead(l){begin({qs:[],title:l.t,mode:'read',read:true,l,rd:0,again:()=>startRead(l)});X.first=0;readStep()}
function readStep(){const l=X.l,s=l.steps[X.rd],last=X.rd==l.steps.length-1;
 const body=s.txt?'<div class="about"><p style="font-size:18px;line-height:1.5">'+esc(s.txt)+'</p></div>':'<div class="about"><b>'+esc(s.spk)+'</b><div class="qw" style="font-size:36px">'+s.g+'</div><div class="dev" style="font-size:22px;text-align:center">'+esc(s.hi)+'</div><div class="row" style="justify-content:center"><button class="btn" id="exau">🔊 Listen</button><button class="btn" id="rdm">Show meaning</button></div><p class="sub" id="rden" lang="en" hidden style="text-align:center;font-size:17px">'+esc(s.en)+'</p></div>';
 $('#ex').innerHTML='<div class="pbar"><i style="width:'+(X.rd+1)/l.steps.length*100+'%"></i></div><p class="sub">'+(s.txt?'Read':'Tap through')+' \u00b7 '+(X.rd+1)+' / '+l.steps.length+'</p>'+body+'<div class="row"><button class="btn p" id="rdn">'+(last?'Check understanding \u25b6':'Next \u25b6')+'</button></div>';
 const au=$('#exau');if(au)au.onclick=()=>play([{t:s.hi,e:[]}]);const m=$('#rdm');if(m)m.onclick=()=>{$('#rden').hidden=false;m.hidden=true};
 $('#rdn').onclick=()=>{if(!last){X.rd++;readStep();return}
  X.qs=l.qs.map((r,i)=>{const q={key:'r:'+l.id+i,it:{kind:'rd'},kind:'mcq',cls:'',html:'<p><b>'+esc(r[0])+'</b></p>',opts:shuf([r[1],...r[2]]).map(t=>({ok:t==r[1],h:t})),why:()=>'<p>Correct: <b>'+esc(r[1])+'</b></p>',good:()=>''};return q});
  X.first=X.qs.length;X.i=0;showQ()}}

// Hindi (Devanagari) on-screen keyboard for typed answers
let hkOpen=HIUI||TLH,hkTab=0;
const HKD=[['Vowels','अ आ इ ई उ ऊ ऋ ए ऐ ओ औ'.split(' ').map(c=>[c,c])],['Consonants',CD.map(c=>[c,c])],['Signs','ा ि ी ु ू ृ े ै ो ौ ं ः ँ ़ ्'.split(' ').map(c=>['\u25cc'+c,c])],['Digits',[...Array(10)].map((_,i)=>{const c=String.fromCharCode(0x966+i);return[c,c]})]];
function hkDraw(inp){const box=$('#hkb'),btn=$('#hkt');if(!box||!inp)return;
 btn.textContent=hkOpen?'\u2328\ufe0f Hide keyboard':'\u2328\ufe0f Hindi keyboard';box.hidden=!hkOpen;
 if(hkOpen)inp.setAttribute('inputmode','none');else inp.removeAttribute('inputmode');
 box.innerHTML=hkOpen?'<div class="tabs row">'+HKD.map((d,i)=>'<button type="button" data-hk="'+i+'" class="'+(i==hkTab?'on':'')+'">'+d[0]+'</button>').join('')+'</div><div class="keys hk">'+HKD[hkTab][1].map(([d,c])=>'<button type="button" data-c="'+esc(c)+'">'+d+'</button>').join('')+'</div><div class="row"><button type="button" class="btn" data-sp="1">Space</button><button type="button" class="btn" data-bs="1">\u232b</button></div>':''}
$('#ex').addEventListener('mousedown',e=>{if(e.target.closest('#hkb'))e.preventDefault()});

function showQ(){
 const q=X.qs[X.i];if(!q)return finish();X.done=false;X.ans=[];
 let h='<div class="pbar"><i style="width:'+X.i/X.qs.length*100+'%"></i></div><p class="sub">'+esc(X.title)+' \u00b7 '+(X.i+1)+' / '+X.qs.length+'</p><div id="exq">'+q.html+'</div>';
 if(q.kind=='mcq')h+='<div class="qa">'+q.opts.map((o,i)=>'<button class="btn'+(q.cls?' '+q.cls:'')+'" data-i="'+i+'">'+(q.cls?o.h:esc(o.h))+'</button>').join('')+'</div>';
 else if(q.kind=='type')h+='<div class="row"><input type="text" id="exin" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Your answer" style="flex:1;min-width:0"'+(HIUI||TLH?' lang="hi"':'')+'><button class="btn p" id="exck">Check</button></div><div class="row" style="margin:4px 0"><button type="button" class="btn" id="hkt"></button></div><div id="hkb" hidden></div>';
 else h+='<div id="bla" class="bla"></div><div id="blt" class="row"></div><div class="row"><button class="btn p" id="exck">Check</button></div>';
 $('#ex').innerHTML=h+'<div id="exfb"></div>';
 if(q.kind=='build')blDraw(q);
 const au=$('#exau');if(au)au.onclick=()=>play([{t:q.speak,e:[]}]);
 if(q.speak)setTimeout(()=>{if(X&&X.qs[X.i]===q)play([{t:q.speak,e:[]}])},250);
 if(q.kind=='type'){const inp=$('#exin');hkDraw(inp);inp.focus();inp.onkeydown=e=>{if(e.key=='Enter')$('#exck').click()};$('#exck').onclick=()=>{if(X.done||!inp.value.trim())return;grade(q,q.okf(inp.value),inp.value)}}
 if(q.kind=='build')$('#exck').onclick=()=>{if(X.done||!X.ans.length)return;const y=X.ans.map(id=>q.tiles[id].t).join(q.sep);grade(q,y==q.target.join(q.sep),X.ans)}}
function blDraw(q){const a=X.ans,tl=q.tiles;
 $('#bla').innerHTML=a.length?a.map((id,j)=>'<button class="tile" data-a="'+j+'">'+tl[id].t+'</button>').join(''):'<span class="sub">Tap tiles to build the answer</span>';
 $('#blt').innerHTML=tl.map(t=>'<button class="tile" data-t="'+t.id+'"'+(a.includes(t.id)?' disabled style="opacity:.25"':'')+'>'+t.t+'</button>').join('')}
function grade(q,ok,given){
 if(X.done)return;X.done=true;rec(q,ok);try{navigator.vibrate&&navigator.vibrate(ok?12:[25,40,25])}catch(e){}
 if(ok){X.ok++;if(!q.again)X.ok1++}else if(!q.again&&X.rq<4&&q.re){const r=q.re();if(r){r.again=true;X.qs.push(r);X.rq++}}
 if(q.kind=='mcq'){const bs=document.querySelectorAll('#ex .qa .btn');bs.forEach((b,i)=>{b.disabled=true;if(q.opts[i].ok)b.classList.add('ok');else if(q.opts[i]===given)b.classList.add('no')})}
 else{const i=$('#exin');if(i)i.disabled=true;document.querySelectorAll('#ex .tile').forEach(b=>b.disabled=true);$('#exck').hidden=true}
 const good=q.good?q.good():(q.it&&q.it.kind!='rd'?'<p>'+card(q.it)+'</p>':'');
 $('#exfb').innerHTML='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?'\u2705 Correct!':'\u274c Not quite \u2013 here is why')+'</b>'+(ok?good:q.why(given))+'</div><button class="btn p" id="exnx" style="width:100%">Continue</button>';
 const nx=$('#exnx');nx.focus();nx.onclick=()=>{X.i++;showQ()};scrollTo(0,document.body.scrollHeight)}
$('#ex').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!X)return;const q=X.qs[X.i];if(!q||X.done)return;
 const inp=$('#exin');
 if(b.id=='hkt'){hkOpen=!hkOpen;return hkDraw(inp)}
 if(b.dataset.hk!=null){hkTab=+b.dataset.hk;return hkDraw(inp)}
 if(inp&&(b.dataset.c!=null||b.dataset.sp||b.dataset.bs)){let a=inp.selectionStart==null?inp.value.length:inp.selectionStart,z=inp.selectionEnd==null?a:inp.selectionEnd;
  if(b.dataset.bs){if(a==z&&a>0)a--;inp.setRangeText('',a,z,'end')}else inp.setRangeText(b.dataset.sp?' ':b.dataset.c,a,z,'end');return}
 if(b.dataset.i!=null&&q.kind=='mcq'){const o=q.opts[+b.dataset.i];grade(q,o.ok,o)}
 else if(b.dataset.t!=null&&q.kind=='build'){X.ans.push(+b.dataset.t);blDraw(q)}
 else if(b.dataset.a!=null&&q.kind=='build'){X.ans.splice(+b.dataset.a,1);blDraw(q)}});


function countUp(el,to){if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+'%';if(k<1)requestAnimationFrame(f)})(t0)}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const w=document.createElement('div');w.className='cf';const cs=['#4b5fc9','#7c5cf0','#ffb020','#22a06b','#e5484d','#16b3c7'];
 for(let i=0;i<46;i++){const e=document.createElement('i');e.style.cssText='--x:'+Math.random()*100+'%;--dx:'+(Math.random()*160-80)+'px;--r:'+(Math.random()*900-450)+'deg;--d:'+(1.8+Math.random()*1.4)+'s;--w:'+Math.random()*.5+'s;--c1:'+cs[i%cs.length];w.append(e)}
 document.body.append(w);setTimeout(()=>w.remove(),3800)}
function finish(){
 const n=X.first,acc=n?X.ok1/n:1,pct=Math.round(acc*100);let msg='',bonus=0;const was=X.l?cr(X.l.id):0;
 if(X.mode=='lesson'){if(acc>=.7){bonus=10;if(X.tier>was){P.l[X.l.id]={c:X.tier};msg='👑 Crown '+X.tier+' earned: '+TN[X.tier-1]+(X.tier<3?'. Next level: '+TN[X.tier]+'.':'. Lesson mastered!')}else msg='Nice practice. This lesson is already at '+TN[was-1]+' or higher.'}else msg='You need 70% to earn the crown. Try again, you can do it!'}
 else if(X.mode=='test'){if(acc>=.85){bonus=10;P.tested[X.l.id]=true;P.l[X.l.id]={c:Math.max(was,1)};msg='🎉 Tested out! This lesson is unlocked and the next one is open too.'}else msg='You need 85% to test out. Study the lesson or try again.'}
 else if(X.mode=='read'){bonus=10;P.l[X.l.id]={c:3};msg='✓ Reading complete.'}
 else if(X.mode=='review'){msg=weakKeys().length?weakKeys().length+' weak spot(s) left. Keep going!':'🎉 No weak spots left!'}
 const xp=X.ok*2+bonus;P.st=P.st||{ses:0,ok:0,tot:0};if(X.mode!='read'){P.st.ses++;P.st.ok+=X.ok1;P.st.tot+=X.first}addXp(xp);const sm=bump();sv();
 const words=[...new Map(X.qs.filter(q=>q.it&&q.it.kind!='rd').map(q=>[q.it.key,q.it])).values()].slice(0,12);
 $('#ex').innerHTML='<div class="pbar"><i style="width:100%"></i></div><div class="about" style="text-align:center"><div class="trophy">'+(pct>=90?'🏆':pct>=70?'🎉':'💪')+'</div><h2>Session complete</h2><div class="bigscore" id="bsc">'+pct+'%</div><p>'+(X.mode=='read'?'Comprehension: '+X.ok1+' / '+n:'Accuracy: '+X.ok1+' / '+n+' on the first try')+'</p><p><b>⭐ +'+xp+' XP</b> &nbsp; 🔥 '+live()+'-day streak</p><p>'+msg+'</p>'+(sm?'<p class="sub">'+sm+'</p>':'')+(P.dxp>=P.goal&&P.dxp-xp<P.goal?'<p><b>🎯 Daily goal reached!</b></p>':'')+'</div>'+
  (words.length?'<p class="sub">Practiced:</p><div class="lg">'+words.map(w=>'<span>'+w.g+'<small>'+esc(w.kind=='ch'?w.lab:w.en)+'</small></span>').join('')+'</div>':'')+
  '<div class="row"><button class="btn p" id="sdone">Back to path</button>'+(X.again?'<button class="btn" id="sagain">Practice again</button>':'')+'</div>';
 const a=X.again;$('#sdone').onclick=()=>show('home');if(a)$('#sagain').onclick=a;countUp($('#bsc'),pct);if(pct>=70)confetti()}

// ---------- lesson intro ----------
function ctxHtml(it){const nd=it.nd,out=['<b>'+gs(it.g,36)+' = '+esc(it.lab)+'</b>'];
 if(it.g==it.nd&&it.r&&!/^\d$/.test(it.r)&&conI.includes(it)){out.push('<p class="sub">With vowel signs:</p><div class="lg">'+SIG.map(s=>'<span>'+it.g+ch(s[0])+'<small>'+esc(TLH?toDev(it.g+ch(s[0])):it.r.slice(0,-1)+s[1])+'</small></span>').join('')+'</div>')}
 const ws=WP().filter(w=>w.g.includes(nd)).sort((a,b)=>a.n-b.n).slice(0,4);
 if(ws.length)out.push('<p class="sub">In dictionary words:</p>'+ws.map(w=>'<div class="ent" data-w="'+w.id+'"><div class="mid"><div class="g hw">'+w.g+'</div><div class="sub dev">'+esc(w.hi)+' \u00b7 '+esc(w.en)+'</div></div></div>').join(''));
 return out.join('')}
function openLesson(id){const l=lessonOf(id);cur=l;const c=cr(id);selTier=Math.min(3,c+1);show('lint',l.t);drawIntro()}
function drawIntro(){const l=cur,c=cr(l.id),b=$('#lint');
 let h='<div class="about"><h2>'+U[l.u].i+' '+esc(l.t)+'</h2>';
 if(l.kind=='ch')h+='<p class="sub">Tap a card to hear it and see it in context.</p><p class="note">🔈 Audio uses a Hindi voice that reads the Devanagari form. It is a pronunciation aid beside the Gondi script, not native Gondi speech.</p>';
 else if(l.kind=='wd')h+='<p class="sub">Practice real words from your dictionary ('+WP().filter(x=>x.n>=l.min&&x.n<=l.max).length+' available with '+l.min+'\u2013'+l.max+' letter groups). Each round picks new words.</p>';
 else if(l.kind=='ph')h+='<p class="note">These phrases are <b>Hindi written in Masram Gondi script</b>, so you can practice reading and writing whole sentences. Gondi-language phrases can be added with dialect-tagged JSON packs.</p>';
 else h+='<p class="sub">Tap through, then answer two quick questions.</p>';
 h+='</div>';
 if(l.kind=='ch')h+='<div class="grid">'+l.items.map(it=>'<div class="card" data-k="'+esc(it.key)+'"><div class="g">'+it.g+'</div><small>'+esc(it.lab)+'</small></div>').join('')+'</div><div id="ctx"></div>';
 if(l.kind=='ph')h+=l.items.map(it=>'<div class="ent" data-p="'+it.key+'"><div class="mid"><div class="g hw">'+it.g+'</div><div class="dev sub">'+esc(it.hi)+'</div><div class="sub" lang="en">'+esc(it.eng)+'</div></div></div>').join('');
 if(l.kind!='read')h+='<p><b>Mastery level</b></p><div class="row">'+TN.map((t,i)=>'<button class="chip'+(selTier==i+1?' on':'')+'" data-t="'+(i+1)+'">'+(c>i?'👑 ':'')+(i+1)+'. '+t+'</button>').join('')+'</div>';
 h+='<button class="btn p go" id="lgo">'+(l.kind=='read'?'Start reading':c>=selTier?'Practice again':'Start')+'</button>';
 b.innerHTML=h}
$('#lint').addEventListener('click',e=>{const t=e.target.closest('[data-t],[data-k],[data-p],[data-w],#lgo');if(!t||!cur)return;
 if(t.id=='lgo')return startLesson(cur,selTier);
 if(t.dataset.t){selTier=+t.dataset.t;return drawIntro()}
 if(t.dataset.k){const it=CH.get(t.dataset.k);play([{t:toDev(it.g),e:[]}]);$('#ctx').innerHTML='<div class="ctx">'+ctxHtml(it)+'</div>';return}
 if(t.dataset.p){play([{t:PH[+t.dataset.p.slice(2)].hi,e:[]}]);return}
 if(t.dataset.w){const e=DB.find(x=>x.id==t.dataset.w);if(e)openW(e)}});

// ---------- home / path ----------
const OFF=[0,34,54,34,0,-34,-54,-34];
function nodeHtml(l,i,cur){const c=cr(l.id),lk=locked(l);const ic=lk?'🔒':l.kind=='read'?(c?'✓':'▶'):c?'👑':'▶';
 return'<button class="node'+(lk?' lock':'')+(c?' c'+c:'')+(cur?' cur':'')+'" data-l="'+l.id+'" style="--x:'+OFF[i%8]+'px;--i:'+i+'"><span class="bub">'+ic+'</span><i class="dots">'+(lk||l.kind=='read'?'':'●'.repeat(c)+'○'.repeat(3-c))+'</i><small>'+esc(l.t)+'</small></button>'}
window.pathRender=function(){const el=$('#path');if(!el)return;rollDay();
 const wk=weakKeys().map(resolve).filter(Boolean),pct=Math.min(100,Math.round(P.dxp/P.goal*100));
 const nxt=LS.find(l=>!locked(l)&&cr(l.id)<1)||LS.find(l=>!locked(l)&&l.kind!='read'&&cr(l.id)<3);
 let h='<div class="hero"><div class="hero-top"><div class="hero-txt"><div class="hg">'+fromDev('नमस्ते')+'</div><h2>Learn Masram Gondi</h2><p>'+(P.dxp>=P.goal?'Daily goal complete 🎯':'Earn '+(P.goal-P.dxp)+' more XP today')+'</p></div><div class="ring" style="--pct:'+pct+'"><div><b>'+Math.min(P.dxp,P.goal)+'</b><small>/ '+P.goal+' XP</small></div></div></div>'+
  '<div class="pills"><div class="pill"><b><span class="flame">🔥</span> '+live()+'</b><small>day streak</small></div><div class="pill"><b>⭐ '+P.xp+'</b><small>total XP</small></div><div class="pill"><b>🛡️ '+P.fr+'</b><small>streak freeze</small></div></div>'+
  '<select id="pgoal" aria-label="Daily goal">'+[[20,'Casual \u00b7 20 XP a day (about 1 lesson)'],[40,'Regular \u00b7 40 XP a day'],[80,'Serious \u00b7 80 XP a day']].map(g=>'<option value="'+g[0]+'"'+(P.goal==g[0]?' selected':'')+'>'+g[1]+'</option>').join('')+'</select></div>';
 h+=nxt?'<button class="btn p go" data-go="'+nxt.id+'">▶ Continue \u00b7 '+esc(nxt.t)+'</button>':'<p class="about">🎉 You have a crown on every lesson. Use Smart review to keep them shiny.</p>';
 h+='<div class="acts"><button class="btn" id="prev"><span>🎯</span>Smart review ('+wk.length+')</button><button class="btn" id="psaved"><span>⭐</span>Saved words</button><button class="btn" id="pdict"><span>📚</span>Dictionary words</button></div>';
 if(wk.length)h+='<div class="weak"><span class="sub">Needs practice:</span>'+wk.filter(x=>x.kind!='ph').slice(0,8).map(x=>'<span class="g chip" style="font-size:22px">'+x.g+'</span>').join('')+'</div>';
 h+='<p class="sub" style="text-align:center;margin:6px 0">Miss a day? A streak freeze protects your streak. Earn one every 7 days (up to 2).</p><label class="chk"><input type="checkbox" id="pjump"'+(P.jump?' checked':'')+'> Jump anywhere (unlock every lesson)</label>';
 U.forEach((u,i)=>{const a=LS.filter(l=>l.u==i),d=a.filter(l=>cr(l.id)>=1).length;h+='<div class="ub u'+(i%3)+'"><div class="ui">'+u.i+'</div><div><b>Unit '+(i+1)+'</b><small>'+u.t+'</small></div><div class="pr">'+d+'/'+a.length+'</div></div><div class="nodes">'+a.map((l,j)=>nodeHtml(l,j,nxt&&nxt.id==l.id)).join('')+'</div>'});
 el.innerHTML=h};
$('#path').addEventListener('click',e=>{const t=e.target.closest('[data-l],[data-go],#prev,#psaved,#pdict');if(!t)return;
 if(t.id=='prev')return startReview();if(t.id=='psaved')return startWords(true);if(t.id=='pdict')return startWords(false);
 if(t.dataset.go)return openLesson(t.dataset.go);
 const l=lessonOf(t.dataset.l);if(!l)return;
 if(locked(l)){if(l.kind!='read'&&confirm('\u201c'+l.t+'\u201d is locked. Finish the lesson before it, or take a quick test to jump here.\n\nOK = Test out (get 9 of 10)\nCancel = Stay'))startTest(l);return}
 openLesson(l.id)});
$('#path').addEventListener('change',e=>{if(e.target.id=='pgoal'){P.goal=+e.target.value;sv();pathRender()}else if(e.target.id=='pjump'){P.jump=e.target.checked;sv();pathRender()}});
// +3 XP for adding a new dictionary word
$('#eadd').addEventListener('click',()=>{const w=$('#ew').value.trim();if(w&&!DB.some(d=>d.primaryWord==w)){addXp(3);bump();sv()}},true);
// dictionary may finish loading after the page: refresh the path when it does
let _dn=-1;setInterval(()=>{if(cur0=='home'&&DB.length!==_dn){_dn=DB.length;pathRender()}},1500);
pathRender();
window.gpApi={get:()=>JSON.parse(JSON.stringify({xp:P.xp,streak:P.streak,best:P.best||0,last:P.last,fr:P.fr,goal:P.goal,l:P.l,tested:P.tested,weak:P.weak,hist:P.hist||{},st:P.st||{}})),
 set:o=>{Object.assign(P,o);sv();pathRender()},
 reward:n=>{addXp(n);const m=bump();sv();pathRender();return m},confetti,hkd:HKD,review:startReview,
 live,dxp:()=>{rollDay();return P.dxp},
 info:()=>({units:U.map((u,i)=>{const a=LS.filter(l=>l.u==i);return{t:u.t,i:u.i,done:a.filter(l=>cr(l.id)>=1).length,n:a.length}}),crowns:LS.reduce((t,l)=>t+cr(l.id),0),max:LS.length*3,lessons:LS.filter(l=>cr(l.id)>=1).length,total:LS.length}),
 weak:()=>weakKeys().slice(0,12).map(k=>{const it=resolve(k);return it&&{g:it.g,m:P.weak[k].m}}).filter(Boolean)};
})();
