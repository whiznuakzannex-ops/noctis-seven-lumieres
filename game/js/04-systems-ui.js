
/* === script@L5662 === */
/* ===== v1.2: musik per tempat, mode ringan battle, stamina, auto pasang ===== */

/* ---------- MUSIK: dirender sekali lalu diputar sebagai loop (tidak tersendat) ---------- */
{
const TH={
 home:{bpm:72,ch:[[38,62,65,69],[34,62,65,70],[31,62,67,70],[33,61,64,69]],pad:.05,arp:[2,'triangle',.05,12],kick:[0],hat:0,bell:.05},
 shop:{bpm:92,ch:[[41,65,69,72],[46,65,70,74],[43,67,70,74],[48,64,67,72]],pad:.035,arp:[2,'sine',.09,12],kick:[0,8],hat:.012,bell:.06},
 story:{bpm:64,ch:[[45,64,69,72],[41,65,69,72],[36,64,67,72],[43,62,67,71]],pad:.045,arp:[4,'sine',.1,12],kick:[],hat:0,bell:.04},
 dungeon:{bpm:96,ch:[[38,62,65,68],[37,61,65,68],[38,62,65,69],[39,63,66,70]],pad:.04,arp:[2,'triangle',.05,12],kick:[0,3,8,11],hat:.02,bass:4},
 ice:{bpm:88,ch:[[40,76,79,83],[36,72,76,79],[38,74,78,81],[35,71,74,78]],pad:.028,arp:[1,'sine',.045,12],kick:[0,10],hat:.012,bell:.07},
 fire:{bpm:108,ch:[[36,60,63,67],[37,61,65,68],[36,60,63,67],[34,58,61,65]],pad:.045,arp:[4,'sawtooth',.035,0],kick:[0,3,6,8,11,14],hat:.02,bass:2,drum:true},
 hive:{bpm:126,ch:[[35,59,62,65],[36,60,63,66],[35,59,62,65],[33,57,60,63]],pad:.028,arp:[1,'square',.022,12],kick:[0,6,8,14],hat:.03,bass:2},
 epic:{bpm:132,ch:[[38,62,65,69],[34,58,62,65],[36,60,64,67],[33,57,61,64]],pad:.045,arp:[1,'square',.025,24],kick:[0,4,8,12],hat:.028,bass:2,drum:true}
};
const cache={};let _nbArr=null;
function renderTheme(name){
  if(cache[name])return cache[name];
  const T=TH[name],SR=22050,sp=60/T.bpm/4,bars=8,len=Math.round(bars*16*sp*SR),tail=Math.round(2*SR);
  const C=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,len+tail,SR);
  const out=C.createGain();out.gain.value=.9;out.connect(C.destination);
  if(!_nbArr){_nbArr=new Float32Array(SR);for(let i=0;i<SR;i++)_nbArr[i]=Math.random()*2-1}
  const nb=C.createBuffer(1,SR,SR);nb.getChannelData(0).set(_nbArr);
  const tone=(t,f,d,v,type,o={})=>{const s=C.createOscillator(),g=C.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+.14);if(o.det)s.detune.value=o.det;
    const a=o.a||.01;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d*(o.hold||0)));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    let n=s;if(o.lp){const fl=C.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;s.connect(fl);n=fl}
    if(C.createStereoPanner&&o.pan){const p=C.createStereoPanner();p.pan.value=o.pan;n.connect(g);g.connect(p);p.connect(out)}else{n.connect(g);g.connect(out)}s.start(t);s.stop(t+d+.02)};
  const noise=(t,d,v,type,f)=>{const s=C.createBufferSource(),fl=C.createBiquadFilter(),g=C.createGain();s.buffer=nb;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.02)};
  for(let st=0;st<bars*16;st++){
    const t=st*sp,s=st%16,bar=st>>4,c=T.ch[bar%4],barD=16*sp;
    if(s===0){c.slice(1).forEach((m,i)=>tone(t,mtof(m>72?m-12:m),barD+.9,T.pad,'sawtooth',{a:.6,hold:.8,lp:850,det:i%2?7:-7,pan:(i-1)*.5}));tone(t,mtof(c[0]),barD*.95,.11,'sine',{a:.06,hold:.6})}
    if(T.bass&&s%T.bass===0)tone(t,mtof(c[0]),sp*T.bass*.9,.09,'sawtooth',{lp:420});
    if(T.kick.includes(s)){tone(t,120,.32,.3,'sine',{f2:42,a:.003});if(T.drum)noise(t,.09,.09,'lowpass',320)}
    if(T.drum&&(s===4||s===12))noise(t,.16,.08,'bandpass',1500);
    if(T.hat&&s%2===0&&s%4!==0)noise(t,.04,T.hat,'highpass',7000);
    if(s%T.arp[0]===0){const q=[1,2,3,2,1,3,2,3][(st/T.arp[0]|0)%8];const m=c[q]+T.arp[3];tone(t,mtof(m>100?m-12:m),Math.max(.14,sp*T.arp[0]*1.6),T.arp[2],T.arp[1],{lp:2600,pan:(st%4<2?-.3:.3)})}
    if(T.bell&&s===8&&bar%2===1)[1,2.76].forEach((k,i)=>tone(t,mtof((c[3]>72?c[3]:c[3]+12))*k,1.8/(i+1),T.bell/(i+1),'sine'));
  }
  return cache[name]=C.startRendering().then(r=>{const b=AC.createBuffer(2,len,SR),fade=Math.min(Math.round(SR*.006),len>>2);for(let ch=0;ch<2;ch++){const src=r.getChannelData(ch),dst=b.getChannelData(ch);dst.set(src.subarray(0,len));for(let i=0;i<tail;i++)dst[i]+=src[len+i]*(1-i/tail);for(let i=0;i<fade;i++){const k=i/fade;dst[i]*=k;dst[len-1-i]*=k}for(let i=0;i<len;i++){if(dst[i]>.98)dst[i]=.98;else if(dst[i]<-.98)dst[i]=-.98}}return b});
}
function themeFor(){
  if(BG.intense)return 'epic';
  if(typeof B!=='undefined'&&B.on&&B.g){const g=B.g,k=String(B.fk||'');
    if(g.mode==='raid'||/antares|kamish|boss_/.test(k))return 'epic';
    if(/frost|baruka/.test(k)||g.r==='R')return 'ice';
    if(/ant|beru/.test(k))return 'hive';
    if(/baran|demon|drake/.test(k))return 'fire';
    if(g.mode==='tower')return 'epic';
    return 'dungeon'}
  const d=document.getElementById('dlg');if((d&&d.classList.contains('on'))||cur==='story')return 'story';
  if(['shop','gacha','inv'].includes(cur))return 'shop';
  return 'home';
}
let now=null,node=null,gain=null,want=null,busyR=false,swapGen=0,warmed=false;
const prewarmBgm=()=>{if(warmed||!AC||ST.set.muteBgm)return;warmed=true;const q=['story','dungeon','shop'];const next=()=>{if(!q.length||!AC||ST.set.muteBgm)return;const nm=q.shift();if(!cache[nm]){try{renderTheme(nm).catch(()=>{})}catch(e){}}if(q.length){if(window.requestIdleCallback)requestIdleCallback(()=>setTimeout(next,400),{timeout:2500});else setTimeout(next,1400)}};setTimeout(next,1200)};
async function swap(){
  if(!AC||!BG.on||busyR||document.hidden||ST.set.muteBgm)return;const n=themeFor();if(n===now)return;
  const gen=++swapGen;busyR=true;
  try{const buf=await renderTheme(n);if(!BG.on||gen!==swapGen||ST.set.muteBgm)return;const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(1,t,.28);s.connect(g);g.connect(BGM);s.start(t);
    if(node&&gain){const oldN=node,oldG=gain;oldG.gain.cancelScheduledValues(t);oldG.gain.setTargetAtTime(0,t,.22);try{oldN.stop(t+1.4)}catch(e){}}node=s;gain=g;now=n;window.__bgm=n}
  catch(e){(window.NOCTIS&&NOCTIS.logError('bgm',e))}finally{busyR=false}
}
bgmStart=function(){if(!AC||BG.on||(ST&&ST.set.muteBgm))return;BG.on=true;clearInterval(BG.timer);BG.timer=setInterval(swap,900);setTimeout(()=>{swap();prewarmBgm()},120)};
bgmStop=function(){BG.on=false;swapGen++;clearInterval(BG.timer);if(node&&gain&&AC){const oldN=node,oldG=gain,t=AC.currentTime;oldG.gain.cancelScheduledValues(t);oldG.gain.setTargetAtTime(0,t,.04);try{oldN.stop(t+.25)}catch(e){}}node=null;gain=null;now=null};
}

/* ---------- audio berhenti kalau game tidak terlihat (tab, aplikasi, atau bingkai preview disembunyikan) ---------- */
{let seen=true,slept=false;
const check=()=>{if(!AC)return;const off=document.hidden||!seen;
  if(off){if(AC.state==='running'){slept=true;AC.suspend()}}else if(slept){slept=false;AC.resume()}};
if(window.IntersectionObserver)new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;check()}).observe(document.body);
NOCTIS.scheduler.every('audioCheck',600,check);addEventListener('pagehide',()=>{if(AC)AC.suspend();slept=true});document.addEventListener('visibilitychange',check)}

/* ---------- MODE RINGAN BATTLE (bawaan: aktif) ---------- */
if(ST.set.lite===undefined)ST.set.lite=true;
function liteApply(){document.body.classList.toggle('lite',ST.set.lite)}
liteApply();
{const _bg=btBgDraw;let k=0;btBgDraw=function(t){if(ST.set.lite&&k++%3)return;return _bg(t)}}
{const _bl=btLayout;btLayout=function(){_bl.apply(this,arguments);if(!B.fxc)return;const fx=bq('btFx'),bg=bq('btBg');
  for(const x of [B.fxc,B.bgc]){if(ST.set.lite)Object.defineProperty(x,'shadowBlur',{configurable:true,get:()=>0,set(){}});else delete x.shadowBlur}
  if(ST.set.lite){const d=Math.min(1.25,devicePixelRatio||1),W=B.W,H=B.H;for(const c of [fx,bg]){c.width=W*d;c.height=H*d}B.fxc.setTransform(d,0,0,d,0,0);B.bgc.setTransform(d,0,0,d,0,0);B.dpr=d;btBgBuild()}}}

/* ---------- STAMINA LATIHAN ---------- */
const STA_MAX=100,STA_COST=20,REST_CD=55000;
if(typeof ST.sta!=='number')ST.sta=STA_MAX;
const trainExp=()=>15+Math.round(20*Math.max(0,ST.sta-STA_COST)/(STA_MAX-STA_COST));
const restLeft=()=>Math.max(0,Math.ceil(((ST.restAt||0)+REST_CD-Date.now())/1000));
function staPaint(){const t=$('#trainBtn'),r=$('#restBtn');if(!t||!r)return;const l=restLeft();
  $('#staTxt').textContent=ST.sta+' / '+staMax();$('#staBar').style.width=ST.sta/staMax()*100+'%';
  t.disabled=ST.sta<STA_COST;t.textContent=t.disabled?'ENERGI HABIS':'LATIHAN (+'+trainExp()+' EXP)';
  r.disabled=l>0;r.textContent=l>0?'ISTIRAHAT ('+l+' dtk)':'ISTIRAHAT'}
NOCTIS.scheduler.every('staPaint',500,staPaint,{runWhileHidden:false});
{const _v=VIEWS.status;VIEWS.status=()=>_v()
  .replace('<div class="sub">EQUIPMENT</div>','<div class="sub">EQUIPMENT</div><button class="btn sm gold" id="stAuto" style="margin-bottom:10px">AUTO PASANG TERKUAT</button>')
  .replace(/(<div class="row"[^>]*><button class="btn sm" id="trainBtn">)/,'<div style="margin-top:14px"><div class="row" style="justify-content:space-between"><b>ENERGI</b><span id="staTxt"></span></div><div class="bar xp"><b id="staBar"></b></div></div>$1');
const _b=BIND.status;BIND.status=()=>{_b&&_b();staPaint();
  $('#trainBtn').onclick=()=>{if(ST.sta<STA_COST){sfx('denied');return}const x=trainExp();ST.sta-=STA_COST;sfx('slash');addExp(x);save();notify('info','LATIHAN','+'+x+' EXP, stamina -'+STA_COST+'.');if(!$('#lvup').classList.contains('on'))render()};
  $('#restBtn').onclick=()=>{if(restLeft())return;ST.restAt=Date.now();ST.sta=Math.min(staMax(),(ST.sta||0)+25);ST.hp=maxHp();ST.mp=maxMp();sfx('potion');save();notify('success','ISTIRAHAT','HP dan MP pulih, stamina +25.');render()};
  $('#stAuto').onclick=()=>{window.autoEquip(false);render()}}}

/* ---------- pengaturan ---------- */
{const _v=VIEWS.set;VIEWS.set=()=>_v()+W('EFEK BATTLE','<p class="muted" style="font-size:12px;margin-bottom:8px">RINGAN lebih lancar di HP. PENUH memakai semua efek cahaya.</p><button class="btn sm '+(ST.set.lite?'gold':'')+'" id="lt1">RINGAN</button> <button class="btn sm '+(ST.set.lite?'':'gold')+'" id="lt0">PENUH</button>');
const _b=BIND.set;BIND.set=()=>{_b&&_b();for(const [id,v] of [['lt1',true],['lt0',false]]){const b=$('#'+id);if(b)b.onclick=()=>{ST.set.lite=v;liteApply();save();sfx('click');render()}}}}
render();
;

/* === script@L5767 === */
/* ===== peringatan save, pengingat ekspor, titik klaim ===== */
{let warned=0;window.saveFail=()=>{if(Date.now()-warned<60000)return;warned=Date.now();notify('error','SAVE GAGAL','Penyimpanan penuh atau diblokir. Ekspor save di Pengaturan sekarang.')};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#svE,#svD,#m6Ex')){ST.lastExport=Date.now();save()}},true);
setTimeout(()=>{if(ST.lv>=3&&Date.now()-(ST.lastExport||0)>7*864e5)notify('info','CADANGKAN PROGRES','Sudah lebih dari seminggu belum ekspor. Buka Pengaturan, lalu Ekspor Save.')},12000);
const dots=()=>{if(B.on)return;
  const has={ach:false,pvp:false};
  try{has.ach=(()=>{try{return ACH.some(a=>achOk(a)&&!(ST.achClaim&&ST.achClaim[a.id])&&a.gem>0)}catch(e){return false}})()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{has.pvp=(()=>{try{const P=pv();return P.claim<PV_T.length&&P.pts>=PV_T[P.claim][0]}catch(e){return false}})()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  for(const k of ['ach','pvp']){const d=document.querySelector('#nav [data-t="'+k+'"] .dot');if(d)d.classList.toggle('show',!!has[k])}
  document.querySelectorAll('#nav [data-g]').forEach(b=>b.querySelector('.dot').classList.toggle('show',!!document.querySelector('#nav [data-pg="'+b.dataset.g+'"] .dot.show')))};
NOCTIS.scheduler.every('navDots',2000,dots,{runWhileHidden:false});dots()}
;

/* === script@L5780 === */
/* ===== prolog + menu terbuka bertahap ===== */
{const fresh=ST.prologue===undefined&&ST.lv<=1&&!ST.story&&!ST.clears&&!ST.tut6;
if(ST.prologue===undefined){ST.prologue=fresh?1:0;save()}
window.onboarding=()=>((ST.prog&&ST.prog.chapterClear)||0)<1;
const TAB_NEED={status:2,skill:2,inv:2,login:2,shop:3,quest:3,avatar:4,gacha:4,pet:5,ach:5,evo:6,shadow:7,pvp:8,raid:12};
const why=k=>{
  if(k==='set'||k==='gate')return '';

  if(window.NOCTIS&&NOCTIS.prog){
    if(k==='story'){const r=NOCTIS.prog.isChapterUnlocked(1);return r.ok?'':r.why}
    if(k==='rank'){const r=NOCTIS.prog.isExamUnlocked(1);return r.ok?'':r.why}
    if(k==='tower'){const r=NOCTIS.prog.isTowerUnlocked();return r.ok?'':r.why}
  }
  return ST.lv<(TAB_NEED[k]||0)?'Terbuka di level '+TAB_NEED[k]+'.':'';
};
const tabs=g=>[...document.querySelectorAll('#nav [data-pg="'+g+'"]')];
const paint=()=>{document.querySelectorAll('#nav [data-t]').forEach(b=>{const m=why(b.dataset.t);b.style.opacity=m?'.35':'';b.title=m||'';b.dataset.lock=m?'1':''});
  document.querySelectorAll('#nav [data-g]').forEach(b=>{const L=tabs(b.dataset.g),lk=L.every(x=>why(x.dataset.t));b.style.opacity=lk?'.35':'';b.title=lk?(L.map(x=>why(x.dataset.t)).find(Boolean)||''):''});
  const c=$('#setBtn');if(c)c.style.opacity=why('set')?'.35':''};
const deny=(e,m)=>{e.stopPropagation();sfx('denied');notify('info','MASIH TERKUNCI',m)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nav button,#setBtn');if(!b)return;
  if(b.dataset.g){const L=tabs(b.dataset.g),open=L.find(x=>!why(x.dataset.t));if(!open){const best=L.slice().sort((a,c)=>(TAB_NEED[a.dataset.t]||999)-(TAB_NEED[c.dataset.t]||999))[0];deny(e,why(best.dataset.t))}else if(why(L[0].dataset.t)){e.stopPropagation();open.click()}return}
  const m=why(b.id==='setBtn'?'set':b.dataset.t);if(m)deny(e,m)},true);
const _r=render;render=function(a){if(!window.__tutRun&&why(cur))cur='gate';const out=_r.call(this,a);paint();return out};
{let _lastUnlLv=ST.lv||1;NOCTIS.scheduler.every('hdrPaint',1000,()=>{paint();if((ST.lv||1)>_lastUnlLv){const oldL=_lastUnlLv;_lastUnlLv=ST.lv||1;const nw=Object.entries(TAB_NEED).filter(([,lv])=>lv>oldL&&lv<=_lastUnlLv).map(([k])=>k);if(nw.length){const nm={status:'Status',skill:'Skill',inv:'Inventori',login:'Hadiah Login',shop:'Toko',quest:'Quest',avatar:'Avatar',gacha:'Summon',pet:'Pet',ach:'Gelar',evo:'Evolusi',shadow:'Kelam',pvp:'Uji Formasi',raid:'Raid'};notify('success','FITUR BARU TERBUKA',nw.map(k=>nm[k]||k).join(', ')+' kini dapat dibuka!')}}},{runWhileHidden:false})}
const N=t=>['NARASI',null,t],D=t=>['KANG DO-YUN','player',t],O=t=>['ORACLE','sys',t];
CH[0].boss='Cakar Suruhan';CH[0].a=[N('Malam berikutnya Do-yun kembali ke bawah stasiun. Kali ini ia datang sebagai Player.'),D('Di sini aku hampir mati. Kalau Oracle itu nyata, jawabannya ada di ujung lorong.'),O('Suar Malam hampir kehilangan cahaya terakhirnya. Kalahkan anak buah Morgath dan nyalakan kembali.'),['CAKAR SURUHAN','sh_iron','Grrr...']];
{if(!window.__hadSave){ST.proSeen=0;ST.prologue=1;ST.tut={}}const FIRST=(!window.__hadSave)||(onboarding()&&!ST.proSeen);
const css=document.createElement('style');css.textContent=`
#pro{position:fixed;inset:0;z-index:9400;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center;transition:background 1s;overflow:hidden;contain:layout style paint}
#pro>*{position:relative;z-index:1}
#pro.hurt{background:radial-gradient(circle,#000 30%,#4a0510)}#pro.hurt::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,transparent 25%,rgba(255,20,50,.32));pointer-events:none;will-change:opacity;animation:prH 1.1s infinite;z-index:0}
#pro.rd .al{border-color:#ff1e3c;box-shadow:0 0 34px #ff1e3caa;background:linear-gradient(160deg,#47060f,#120205 60%,#2a0308)!important;animation:prJ 1.4s infinite}
#pro.rd .al::before{background:#ff6a7a;box-shadow:0 0 18px 4px #ff1e3c}#pro.rd .al::after{border-color:#ff1e3c66}#pro.rd .al h2,#pro.rd .rg{color:#ff8a96;border-color:#ff4d6a;text-shadow:0 0 14px #ff1e3c}
#pro #cd{font:900 44px Orbitron,sans-serif;color:#ff4d6a}
@keyframes prJ{0%,78%,100%{transform:none}82%{transform:translate(-9px,2px) skewX(8deg)}88%{transform:translate(8px,-2px) skewX(-6deg)}92%{transform:translate(-3px,0)}}
#pro .al{position:relative;overflow:hidden;clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px);background:repeating-linear-gradient(0deg,#3fb6ff0d 0 1px,transparent 1px 4px),linear-gradient(160deg,#0a2547,#030a17 60%,#160b33)!important;width:min(360px,100%);border:2px solid #3fb6ff;box-shadow:0 0 30px #3fb6ff88;padding:18px;animation:prIn .7s}
#pro .al::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:#9fe4ff;box-shadow:0 0 18px 4px #3fb6ff;will-change:transform;animation:prS 2.4s linear infinite}
#pro .al::after{content:"";position:absolute;inset:7px;border:1px solid #3fb6ff55;pointer-events:none}@keyframes prS{to{transform:translateY(340px)}}
#pro .rg{width:64px;height:64px;margin:0 auto 10px;border-radius:50%;border:2px dashed #7fd4ff;display:grid;place-items:center;font:900 30px Orbitron;color:#fff;text-shadow:0 0 14px #3fb6ff;box-shadow:0 0 20px #3fb6ff88,inset 0 0 16px #3fb6ff66}
#pro .al h2{font:900 19px Orbitron,sans-serif;color:#bfe9ff;text-shadow:0 0 14px #3fb6ff;letter-spacing:.12em;margin:0 0 12px}
#pro .al p{min-height:96px;margin:0 0 14px;line-height:1.5}#pro .btn{margin:4px;min-width:110px}
#pro.gl{animation:prG .12s steps(2) infinite}#pro.gl .al{border-color:#ff3355;box-shadow:-8px 0 #00d2ff88,8px 0 #ff004688}
@keyframes prH{0%,100%{opacity:.78}18%{opacity:1}42%{opacity:.72}}@keyframes prIn{from{transform:scaleY(.02);opacity:.2}to{transform:none;opacity:1}}
@keyframes prG{0%{transform:translate3d(-7px,3px,0);opacity:.85}50%{transform:translate3d(6px,-4px,0) skewX(6deg);opacity:.65}100%{transform:none;opacity:1}}
#pro .mon{position:relative;width:min(380px,96vw);height:min(300px,34vh)}#pro .mon::before{content:"";position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,#ff002caa,#3a0010 45%,transparent 70%);animation:prH 1.3s infinite}
#pro .mon canvas{position:absolute;inset:0;width:100%;height:100%;will-change:transform}#pro .mc{width:110px;height:120px;will-change:transform}
#pro .hp{width:min(300px,90vw);height:10px;border:1px solid #fff5;text-align:left}#pro .hp i{display:block;height:100%;width:100%;background:#46f0a0;transition:width .5s}
#pro .cut{position:absolute;left:-20%;right:-20%;top:55%;height:6px;background:#fff;box-shadow:0 0 30px 10px #ff1e3c;transform:rotate(-28deg);animation:prC .6s forwards;z-index:5}@keyframes prC{0%{transform:rotate(-28deg) scaleX(0)}40%{opacity:1}100%{transform:rotate(-28deg) scaleX(1);opacity:0}}
#pro.dim{filter:brightness(.35) saturate(0);transition:filter 3s}
#pro .tn{font:700 13px Orbitron;letter-spacing:.2em;color:#ff4d6a;text-shadow:0 0 10px #ff1e3c}
#pro .tl{font-size:15px;line-height:1.5;min-height:3.2em;max-width:340px}#pro .tl em{color:#ff6a7a;font-style:normal;display:block;margin-top:4px}
#ts{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,#0a1d3a,#02050d 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;cursor:pointer;transition:opacity .85s}
#ts.out{opacity:0}#ts canvas{position:absolute;inset:0;width:100%;height:100%}
#ts .tsR{position:absolute;left:50%;top:42%;width:min(80vw,380px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:2px dashed #3fb6ff55;box-shadow:0 0 60px #3fb6ff33;animation:spin 30s linear infinite}
#ts .tsC{position:absolute;left:50%;top:42%;width:min(56vw,270px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid #ff1e3c66;animation:spin 18s linear infinite reverse}
#ts .tsV{position:absolute;right:12px;top:10px;font:700 10px Orbitron;letter-spacing:.2em;color:#4a6a8a}
#ts .tsT{position:relative;text-align:center;margin-top:-6vh}#ts .tsS{font:700 12px Orbitron;letter-spacing:.6em;padding-left:.6em;color:#7fd4ff}
#ts h1{font:900 clamp(40px,14vw,80px) Orbitron;letter-spacing:.2em;padding-left:.2em;color:#fff;text-shadow:0 0 20px #3fb6ff,0 0 60px #3fb6ff;display:flex;justify-content:center}
#ts h1 span{display:inline-block;animation:tsL 1.2s both}#ts h1 span:nth-child(2){animation-delay:.12s}#ts h1 span:nth-child(3){animation-delay:.24s}#ts h1 span:nth-child(4){animation-delay:.36s}#ts h1 span:nth-child(5){animation-delay:.48s}#ts h1 span:nth-child(6){animation-delay:.6s}
@keyframes tsL{from{opacity:0;transform:translate3d(0,26px,0) scale(1.4)}to{opacity:1;transform:none}}
#ts .tsB{font:700 13px Orbitron;letter-spacing:.5em;padding-left:.5em;color:#ff4d6a;text-shadow:0 0 12px #ff1e3c}
#ts .tsG{position:absolute;bottom:18%;font:700 12px Orbitron;letter-spacing:.35em;color:#cfe9ff;animation:blink 1.4s infinite}
#ts .tsH{position:absolute;bottom:6%;display:flex;align-items:center;gap:8px;font-size:12px;color:#6f86a8;padding:0 20px}#ts .tsH svg{width:18px;height:18px;stroke:#6f86a8}
#pro.chr{background:#000;justify-content:center}
#pro .chGlitchBar{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#00e5ff,#ff2b5e,transparent);filter:blur(1px);animation:chBar 3.2s infinite;opacity:.8;z-index:2}
@keyframes chBar{0%,70%,100%{top:12%;opacity:0}71%{top:22%;opacity:.9}72%{top:58%;opacity:.7}73%{top:80%;opacity:.9}74%{opacity:0}88%{top:38%;opacity:.7}89%{opacity:0}}
#pro .chP{max-width:340px;position:relative;z-index:1;will-change:transform,opacity;animation:chIn 1.2s both,chTxtGlitch 5s infinite}@keyframes chIn{from{opacity:0;transform:translate3d(0,12px,0)}to{opacity:1;transform:none}}
@keyframes chTxtGlitch{0%,88%,100%{text-shadow:none;transform:none}89%{text-shadow:2px 0 #ff2b5e,-2px 0 #00e5ff;transform:translateX(-2px)}90%{text-shadow:-2px 0 #ff2b5e,2px 0 #00e5ff;transform:translateX(2px)}91%{text-shadow:none;transform:none}}
#pro .chP small{display:block;font:700 12px Orbitron;letter-spacing:.35em;color:#ff4d6a;margin-bottom:14px;text-shadow:0 0 10px #ff1e3c}
#pro .chP p{font-size:18px;line-height:1.7;color:#dcefff}
#pro .chS{position:absolute;bottom:8%;font:700 10px Orbitron;letter-spacing:.3em;color:#556;animation:blink 1.4s infinite}
#cmx{position:fixed;inset:0;z-index:9600;background:#050507;display:flex;flex-direction:column;animation:fadeIn .4s;user-select:none;-webkit-user-select:none;cursor:pointer;contain:layout style paint}
#cmx .top{display:flex;justify-content:space-between;align-items:center;padding:8px 12px 0;font:700 10px Orbitron;letter-spacing:.25em;color:#7f9bb8}
#cmx .top button{background:rgba(255,255,255,.06);border:1px solid #3a4660;color:#9fb4c8;font:700 10px Orbitron;letter-spacing:.2em;padding:5px 10px}
#cmx .pg{flex:1;display:grid;gap:7px;padding:8px;min-height:0}
#cmx .v3{grid-template-areas:"a" "b" "c";grid-template-rows:1.25fr 1fr 1fr}
#cmx .t3{grid-template-areas:"a a" "b c";grid-template-rows:1.35fr 1fr}
#cmx .q4{grid-template-areas:"a b" "c d";grid-template-rows:1fr 1fr}
#cmx .l3{grid-template-areas:"a b" "a c";grid-template-columns:1fr 1fr}
#cmx .v2{grid-template-areas:"a" "b";grid-template-rows:1fr 1fr}
#cmx .f1{grid-template-areas:"a"}
#cmx .pn{position:relative;overflow:hidden;border:3px solid #ece7dc;background:#000;visibility:hidden;box-shadow:4px 4px 0 #000}
#cmx .pn.on{visibility:visible;animation:pnIn .38s cubic-bezier(.2,1.5,.4,1)}
@keyframes pnIn{from{transform:scale(1.12) rotate(-1.2deg);opacity:0}to{transform:none;opacity:1}}
#cmx .pn .bgl{position:absolute;inset:0}
#cmx .pn::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(circle,rgba(0,0,0,.28) 1px,transparent 1.6px) 0 0/5px 5px,radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.65))}
#cmx .pn.spd .bgl::after{content:"";position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.17) 0 1.6deg,transparent 1.6deg 7deg);will-change:transform;transform:translateZ(0);animation:spdl .5s steps(3) infinite}
@keyframes spdl{to{transform:rotate(4deg) scale(1.05)}}
#cmx .pn.red .bgl::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 60%,rgba(255,30,60,.55),transparent 70%);animation:prH 1.2s infinite;z-index:1}
#cmx .pn.flash::before{content:"";position:absolute;inset:0;background:#fff;z-index:6;animation:evFl .7s forwards;pointer-events:none}
#cmx .pn.sepia{filter:sepia(.8) saturate(1.2) contrast(1.05)}
#cmx .pn canvas{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:96%;width:80%;z-index:2}
#cmx .cp{position:absolute;left:0;top:0;z-index:5;background:#f2e6b8;color:#16120a;font:600 clamp(11px,3vw,14px)/1.3 Rajdhani,sans-serif;padding:5px 9px;border:2px solid #000;max-width:82%;box-shadow:3px 3px 0 #000;text-align:left}
#cmx .bb{position:absolute;z-index:5;max-width:72%;background:#fff;color:#0b0b10;border:2.5px solid #000;border-radius:16px;padding:6px 11px;font:700 clamp(12px,3.4vw,16px)/1.3 Rajdhani,sans-serif;text-align:left;box-shadow:3px 3px 0 rgba(0,0,0,.6);animation:bbIn .3s .15s cubic-bezier(.2,1.6,.4,1) both}
@keyframes bbIn{from{transform:scale(.3);opacity:0}}
#cmx .bb b{display:block;font:900 9px Orbitron;letter-spacing:.15em;color:#c01030;margin-bottom:2px}
#cmx .bb::after{content:"";position:absolute;bottom:-11px;left:22px;border:7px solid transparent;border-top:11px solid #000;border-bottom:0}
#cmx .bb::before{content:"";position:absolute;bottom:-7px;left:24px;border:5px solid transparent;border-top:8px solid #fff;border-bottom:0;z-index:1}
#cmx .bb.sys{background:#041326;color:#bfe9ff;border-color:#3fb6ff;border-radius:2px;box-shadow:0 0 18px #3fb6ff99;font-family:Orbitron,sans-serif;font-weight:600;font-size:clamp(10px,2.8vw,13px)}
#cmx .bb.sys b{color:#3fb6ff}#cmx .bb.sys::after,#cmx .bb.sys::before{display:none}
#cmx .bb.vil{background:#12030a;color:#ffd5dc;border-color:#ff1e3c;border-radius:3px;box-shadow:0 0 22px #ff1e3caa;transform:skewX(-4deg)}
#cmx .bb.vil b{color:#ff4d6a}#cmx .bb.vil::after{border-top-color:#ff1e3c}#cmx .bb.vil::before{border-top-color:#12030a}
#cmx .bb.thk{background:rgba(255,255,255,.9);border-style:dashed;border-radius:40px;font-style:italic}
#cmx .fx{position:absolute;z-index:5;font:900 clamp(26px,9vw,58px) Orbitron,sans-serif;font-style:italic;color:#fff;-webkit-text-stroke:2px #000;text-shadow:3px 3px 0 var(--sx,#ff1e3c),0 0 20px var(--sx,#ff1e3c);transform:rotate(-8deg);letter-spacing:.04em;animation:fxIn .35s cubic-bezier(.2,1.7,.4,1) both;pointer-events:none;white-space:nowrap}
@keyframes fxIn{from{transform:rotate(-8deg) scale(3);opacity:0}}
#cmx .tap{text-align:center;font:700 10px Orbitron;letter-spacing:.3em;color:#556;padding:2px 0 10px;animation:blink 1.4s infinite}
#cmx.shk{animation:shakeBig .7s}
#cmx .cw{position:absolute;inset:0;display:grid;place-items:center;padding:16px;animation:fadeIn 1s}
#cmx .cttl{display:block;width:auto;max-width:94vw;text-align:center}
#cmx .cttl h1{font:900 clamp(34px,13vw,84px) Orbitron;letter-spacing:.35em;padding-left:.35em;color:#fff;text-shadow:0 0 20px #3fb6ff,0 0 60px #3fb6ff}
#cmx .cttl p{font:700 13px Orbitron;letter-spacing:.4em;padding-left:.4em;color:#ff4d6a;margin-top:12px;text-shadow:0 0 12px #ff1e3c}
#cmx .cttl h1,#cmx .cttl p,#cmx .cttl small{text-align:center;max-width:100%;overflow-wrap:anywhere}
#cmx .cttl.bnr h1{font-size:clamp(24px,8.5vw,56px);letter-spacing:.06em;padding-left:.06em;text-shadow:0 0 20px var(--bc),0 0 70px var(--bc);animation:pop .5s both}
#cmx .cttl.bnr p{color:var(--bc);font-size:12px}
#cmx .cttl.bnr small{display:block;font:900 12px Orbitron;letter-spacing:.5em;padding-left:.5em;color:#fff;margin-bottom:10px;opacity:.7}
@keyframes dlgIn{from{transform:scale(1.1) rotate(-1.5deg);opacity:0}to{transform:none;opacity:1}}
#dlg{background:linear-gradient(transparent 15%,rgba(0,0,0,.92))}
#dlg .dbx{clip-path:none!important;border:3px solid #ece7dc!important;border-radius:0;background:radial-gradient(circle,rgba(255,255,255,.07) 1px,transparent 1.6px) 0 0/6px 6px,#080a12!important;box-shadow:6px 6px 0 #000,0 0 0 2px #000!important;overflow:hidden}
#dlg .dbx::before{content:"";position:absolute;left:0;top:0;bottom:0;width:110px;background:repeating-conic-gradient(from 0deg at 50% 70%,rgba(255,255,255,.1) 0 4deg,transparent 4deg 11deg)}
#dlg.sys .dbx::before{display:none}
#dlg .dpt{z-index:1}#dlg .dtx{position:relative;z-index:2}
#dlg .dtx b{display:inline-block;background:#ece7dc;color:#000!important;padding:1px 12px;transform:skewX(-12deg);letter-spacing:2px}
#dlg.sys .dtx b{background:#3fb6ff}#dlg.me .dtx b{background:#c9a6ff}
#dlg .dtx p{font-size:15px;font-weight:600}
#pro.pu{background:radial-gradient(ellipse at 50% 30%,#1a1208,#050302);justify-content:flex-start;padding-top:10px}
#pro .puSand{position:absolute;left:0;right:0;bottom:0;height:100%;pointer-events:none;z-index:0;overflow:hidden}
#pro .puSand i{position:absolute;left:0;right:0;bottom:0;height:0;max-height:38%;background:linear-gradient(#e0a84a,#8a5a1a);box-shadow:0 -10px 40px #e0a84a88;transition:height .3s linear}
#pro .puWin{position:relative;width:min(400px,100%);padding:12px 12px 14px;background:linear-gradient(160deg,rgba(10,37,71,.92),rgba(3,10,23,.95) 60%,rgba(22,11,51,.92));border:2px solid #3fb6ff;box-shadow:0 0 30px #3fb6ff66,inset 0 0 30px #3fb6ff22;clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px);display:flex;flex-direction:column;align-items:center;gap:8px}
#pro .puTop small{display:block;font:700 10px Orbitron;letter-spacing:.3em;color:#7fd4ff}#pro .puTop b{display:block;font:900 20px Orbitron;color:#fff;letter-spacing:.14em;text-shadow:0 0 14px #3fb6ff}#pro .puTop em{display:block;font:700 10px Orbitron;font-style:normal;color:#ff4d6a;letter-spacing:.12em;margin-top:3px;animation:blink 1s infinite}
#pro .puMid{display:grid;grid-template-columns:50px 1fr 84px;gap:8px;align-items:center;width:100%}
#pro .puHg{width:46px;height:80px;filter:drop-shadow(0 0 8px #e0a84a88)}
#pro .puRing{position:relative;width:min(120px,30vw);aspect-ratio:1;margin:auto}#pro .puRing svg{width:100%;height:100%;transform:rotate(-90deg)}#pro .puRing circle{fill:none;stroke-width:7}#pro .puRing .r0{stroke:#12304f}#pro .puRing .r1{stroke:#46f0a0;stroke-linecap:round;filter:drop-shadow(0 0 6px #46f0a0);transition:stroke-dasharray .2s}
#pro .puN{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font:900 38px Orbitron;color:#fff;line-height:1;text-shadow:0 0 14px #3fb6ff}#pro .puN i{font:700 12px Orbitron;font-style:normal;color:#7fd4ff}
#pro .puTm{text-align:right}#pro .puTm small{display:block;font:700 9px Orbitron;letter-spacing:.2em;color:#7f9bb8}#pro .puTm b{display:block;font:900 22px Orbitron;color:#ffcc33;margin-bottom:4px}
#pro .puHP{height:7px;background:#2a0a14;border:1px solid #ff4d6a66;margin-top:2px}#pro .puHP i{display:block;height:100%;background:linear-gradient(90deg,#b0102c,#ff4d6a)}
#pro #puC{width:100%;height:auto;aspect-ratio:720/340;max-height:26vh;background:radial-gradient(ellipse at 50% 100%,rgba(224,168,74,.12),transparent 70%)}
#pro .puZ{position:relative;width:min(340px,90vw);height:20px;border:1px solid #ffffff55;background:#00000088;transform:skewX(-14deg)}
#pro .puG{position:absolute;top:0;bottom:0;background:rgba(70,240,160,.35);border:1px solid #46f0a0;box-shadow:0 0 12px #46f0a0}
#pro .puM{position:absolute;top:-4px;bottom:-4px;width:6px;background:#fff;box-shadow:0 0 12px #fff;margin-left:-3px}
#pro .puS{font-size:14px;min-height:2.8em;max-width:320px;color:#ffe6b8}#pro .puS b{font-family:Orbitron;color:#46f0a0}
#pro .puT{width:min(300px,86vw);height:62px;font-size:15px}
#pro .pnW{width:min(360px,94vw);padding:18px;border:2px solid #ff4d6a;background:linear-gradient(160deg,#47060f,#120205 70%);box-shadow:0 0 40px #ff1e3c88;animation:prIn .6s}
#pro .pnW small{font:700 10px Orbitron;letter-spacing:.3em;color:#ff8a96}#pro .pnW h2{font:900 30px Orbitron;color:#fff;margin:4px 0 10px;text-shadow:0 0 18px #ff1e3c}
#pro .pnW ul{list-style:none;text-align:left;display:grid;gap:6px;margin-bottom:10px;font-size:15px}#pro .pnW li{border-left:3px solid #ff4d6a;padding-left:8px}#pro .pnW li b{color:#ffcc33;font-family:Orbitron}#pro .pnW li.ok{border-color:#46f0a0;color:#9bf5c8}
#pro .pnW p{font-style:italic;color:#ffb3c0;margin-bottom:12px}
#syn{position:fixed;inset:0;z-index:9700;background:radial-gradient(ellipse at 50% 40%,#06182e,#02060c 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;animation:fadeIn .4s;overflow:hidden;contain:layout style paint}
#syn::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(63,182,255,.05) 0 1px,transparent 1px 4px);pointer-events:none}
#syn::after{content:"";position:absolute;left:0;right:0;height:80px;top:-80px;background:linear-gradient(transparent,rgba(63,182,255,.18),transparent);will-change:transform;animation:synScan 3s linear infinite;pointer-events:none}@keyframes synScan{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,118vh,0)}}
#syn .syH{text-align:center}#syn .syH b{display:block;font:900 22px Orbitron;letter-spacing:.5em;padding-left:.5em;color:#fff;text-shadow:0 0 14px #3fb6ff}#syn .syH small{font:700 11px Orbitron;letter-spacing:.35em;color:#7fd4ff}
#syn .syR{position:relative;width:min(250px,64vw);aspect-ratio:1}#syn svg{width:100%;height:100%;transform:rotate(-90deg)}
#syn circle{fill:none}#syn .rb{stroke:#12304f;stroke-width:6}#syn .ra{stroke:#3fb6ff;stroke-width:6;stroke-linecap:round;filter:drop-shadow(0 0 6px #3fb6ff);transition:stroke .3s}
#syn .rd{stroke:#3fb6ff55;stroke-width:1;stroke-dasharray:3 6;transform-origin:50% 50%;animation:spin 14s linear infinite}
#syn .syP{position:absolute;inset:0;display:grid;place-items:center;align-content:center;font:900 54px Orbitron;color:#fff;text-shadow:0 0 18px #3fb6ff}#syn .syP i{font-style:normal;font-size:20px;color:#7fd4ff;position:absolute;right:20%;top:56%}
#syn .syB{display:flex;gap:2px;width:min(340px,90vw);transform:skewX(-14deg)}#syn .syB i{flex:1;height:12px;background:#0a1a2e;border:1px solid #1d3a5c}#syn .syB i.on{background:linear-gradient(#9fe4ff,#3fb6ff);box-shadow:0 0 8px #3fb6ff}
#syn .syL{width:min(340px,90vw);min-height:150px;font:600 12px/1.7 Orbitron,monospace;color:#9fc8e8;text-align:left;letter-spacing:.04em}
#syn .syL div{animation:rise .3s both;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#syn .syL .ok::after{content:" [OK]";color:#46f0a0}#syn .syL .er{color:#ff4d6a;text-shadow:0 0 10px #ff1e3c}#syn .syL .wr{color:#ffcc33}
#syn.err{background:radial-gradient(ellipse at 50% 40%,#2a0610,#060102 70%);animation:prG .12s steps(2) infinite}#syn.err .ra{stroke:#ff1e3c;filter:drop-shadow(0 0 8px #ff1e3c)}#syn.err .syP{color:#ff8a96;text-shadow:0 0 18px #ff1e3c}#syn.err .syB i.on{background:#ff4d6a;box-shadow:0 0 8px #ff1e3c}
#syn .syF{min-height:48px}
#syncChip{border-color:#3fb6ff66;cursor:pointer}#syncChip b{font:900 12px Orbitron;color:#9fe4ff}#syncChip small{font:700 8px Orbitron;letter-spacing:.15em;color:#7fd4ff}
#curt{position:fixed;inset:0;background:#000;z-index:9990;opacity:0;transition:opacity .5s;pointer-events:none}
#ult{position:fixed;inset:0;z-index:9650;background:#000;overflow:hidden;animation:fadeIn .3s;contain:layout style paint}
#ult .ubg{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#7a0018,#000 70%);will-change:opacity;animation:prH 1s infinite}
#ult .ueye{position:absolute;left:50%;top:44%;width:84vw;max-width:520px;will-change:transform;transform:translate(-50%,-50%) scaleY(0);animation:ueo2 1.4s .1s cubic-bezier(.2,1.2,.4,1) forwards}
@keyframes ueo2{to{transform:translate(-50%,-50%) scaleY(1)}}
#ult .ueye svg{display:block;width:100%;height:auto}
#ult .uring{position:absolute;left:50%;top:44%;width:0;height:0;will-change:transform,opacity;animation:spin 6s linear infinite;opacity:0;transition:opacity .5s}
#ult.s2 .uring{opacity:1}
#ult .uring b{position:absolute;left:-4px;top:0;width:8px;height:min(36vmin,200px);margin-top:-18vmin;transform-origin:50% 100%;background:linear-gradient(#fff,#ff1e3c 60%,transparent);clip-path:polygon(50% 0,100% 100%,0 100%);transform:rotate(calc(var(--i)*36deg)) translateY(-30vmin);box-shadow:0 0 10px #ff1e3c;will-change:transform;transition:transform 1.4s cubic-bezier(.7,0,1,.3)}
#ult.s3 .uring b{transform:rotate(calc(var(--i)*36deg)) translateY(0)}
#ult .utx{position:absolute;left:0;right:0;bottom:14%;text-align:center;opacity:0}
#ult.s2 .utx{animation:utIn .6s forwards}@keyframes utIn{from{opacity:0;transform:scale(2.2)}to{opacity:1;transform:none}}
#ult .utx small{font:700 12px Orbitron;letter-spacing:.6em;color:#ff4d6a}
#ult .utx h1{font:900 clamp(26px,9vw,64px) Orbitron;color:#fff;letter-spacing:.06em;text-shadow:0 0 20px #ff1e3c,0 0 60px #ff1e3c,4px 4px 0 #5a0010;font-style:italic}
#ult .utx p{font:700 12px Orbitron;letter-spacing:.4em;color:#ffb3c0;margin-top:6px}
#ult.s3 .ubg{animation:prH .25s infinite}#ult.s3{animation:shakeBig .9s}
#ult .ufl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}#ult.s4 .ufl{animation:ufl 1.2s forwards}@keyframes ufl{0%{opacity:0}10%{opacity:1}100%{opacity:1;background:#000}}
#sil{position:fixed;inset:0;z-index:9300;background:radial-gradient(ellipse at 50% 55%,rgba(127,212,255,.28),rgba(0,4,12,.92) 68%);display:flex;align-items:flex-start;justify-content:center;animation:fadeIn 1.2s}
#sil canvas{margin-top:6vh;width:min(70vw,300px);height:62vh;animation:silF 3s infinite,silO 2.2s both}
@keyframes silO{from{opacity:0}to{opacity:.97}}
@keyframes silF{0%,90%,100%{transform:none}93%{transform:translateX(-5px) skewX(5deg);opacity:.5}96%{transform:translateX(4px);opacity:.9}}
#sil::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 3px);pointer-events:none}
#tut{position:fixed;inset:0;z-index:9800;touch-action:none}
#tut .tH{position:fixed;border:2px solid #7fd4ff;border-radius:6px;box-shadow:0 0 0 100vmax rgba(0,4,12,.8),0 0 22px #3fb6ff,inset 0 0 14px #3fb6ff55;transition:all .45s cubic-bezier(.2,.9,.3,1);pointer-events:none}
#tut .tH.no{border-color:transparent;box-shadow:0 0 0 100vmax rgba(0,4,12,.82)}
#tut .tH.tp{pointer-events:auto;cursor:pointer}
#tut .tH::after{content:"";position:absolute;inset:-8px;border:2px solid #7fd4ff;border-radius:10px;animation:tPl 1.2s infinite}@keyframes tPl{from{transform:scale(.96);opacity:1}to{transform:scale(1.12);opacity:0}}
#tut .tC{position:fixed;width:34px;height:34px;pointer-events:none;transition:all .55s cubic-bezier(.2,.9,.3,1);filter:drop-shadow(0 0 8px #3fb6ff) drop-shadow(0 3px 3px #000);z-index:2}
#tut .tC svg{width:100%;height:100%;animation:tBob .8s ease-in-out infinite alternate}@keyframes tBob{to{transform:translate(-6px,-6px)}}
#tut .tB{position:fixed;left:50%;width:min(92vw,420px);transform:translateX(-50%);background:rgba(4,14,30,.96);border:1px solid #3fb6ff;box-shadow:0 0 22px #3fb6ff88;padding:12px 14px;z-index:3;transition:top .4s,bottom .4s;clip-path:polygon(0 8px,8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%)}
#tut .tB small{font:700 9px Orbitron;letter-spacing:.3em;color:#3fb6ff}
#tut .tB h4{font:900 14px Orbitron;color:#fff;letter-spacing:.1em;margin:3px 0 6px}
#tut .tB p{font-size:14px;line-height:1.5;color:#d6ebff}
#tut .tB .tp{font:700 11px Orbitron;color:#46f0a0;letter-spacing:.1em;margin-top:6px;display:none}#tut .tB .tp.on{display:block}
#tut .tB .tr{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}
#tut .tB .tr span{font:700 10px Orbitron;color:#7f9bb8}
#tut .tB .tk{background:none;border:0;color:#7f9bb8;font:700 10px Orbitron;letter-spacing:.1em;text-decoration:underline;padding:6px 0}
#stBtn{position:fixed;right:10px;bottom:14px;z-index:50;display:none;border:1px solid #ffcc33;background:linear-gradient(180deg,#ffe27a,#f2ad00);color:#231600;font:900 11px Orbitron;letter-spacing:.1em;padding:10px 12px;box-shadow:0 0 18px rgba(255,204,51,.6);animation:pulseB 1.4s infinite}
#stk{position:fixed;inset:0;z-index:9100;background:rgba(0,4,12,.8);display:grid;place-items:center;padding:16px;animation:fadeIn .3s}
#stk .win{width:min(94vw,440px);max-height:92vh;overflow:auto}
#stk .stg{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:7px;margin:10px 0}
#stk .sti{border:1px solid var(--rc);background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--rc) 25%,transparent),rgba(2,6,14,.9) 75%);padding:6px 4px;text-align:center;font-size:11px}
#stk .sti svg{width:34px;height:34px}#stk .sti b{display:block;line-height:1.1;margin-top:2px}#stk .sti em{display:block;font:700 12px Orbitron;font-style:normal}
`;document.head.appendChild(css);

const P=FIRST?(()=>{const e=document.createElement('div');e.id='pro';document.body.appendChild(e);$('#intro').style.display='none';return e})():null; if(!FIRST){const _i=$('#intro');if(_i)_i.style.visibility='visible'}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const press=(html)=>new Promise(r=>{P.insertAdjacentHTML('beforeend',html);P.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{P.querySelectorAll('[data-a]').forEach(x=>x.disabled=true);r(b.dataset.a)})});
const type=async(el,t)=>{let skip=false,lastSfx=0;const tap=()=>skip=true;P.addEventListener('pointerdown',tap);for(let i=1;i<=t.length&&!skip;i++){el.textContent=t.slice(0,i);if(i%10===0){const nw=performance.now();if(nw-lastSfx>90){lastSfx=nw;sfx('click')}}await wait(/[.?!]/.test(t[i-1])?170:26)}el.textContent=t;P.removeEventListener('pointerdown',tap)};
const alertBox=async(title,text,btns)=>{P.innerHTML=`<div class="al"><div class="rg">!</div><h2>${title}</h2><p></p></div>`;sfx('alarm');vib([200,80,200]);await wait(300);await type(P.querySelector('p'),text);await wait(150);
  if(btns){const a=await press('<div>'+btns+'</div>');return a}await wait(1500)};
(()=>{const D=RIG.DEFS,b=D.baran,rg=(h,a)=>{const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'};
  const gl=(c,x,y,r,col,a)=>{if(window.__glowSprite){const s=window.__glowSprite(col);c.save();c.globalAlpha=Math.min(1,a);c.drawImage(s,x-r,y-r,r*2,r*2);c.restore();return}const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rg(col,a));g.addColorStop(1,rg(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()};
  D.morgrath=Object.assign({},b,{h:310,w:320,k:1.42,bulk:1.6,gw:72,fx:'shadow',
    pal:{b1:'#07020a',b2:'#2a0610',metal:'#120509',metal2:'#a9a29a',rim:'#ff1e3c',eye:'#ff1e3c',back:'#040104'},
    head:'demon',wings:'shadow',wingCol:'#1a0410',cape:'#2a050c',cape2:'#040104',capeRim:'#ff1e3c',capeLen:160,tatter:true,armor:true,paul:14,paulSpike:true,
    weapon:'great',wOff:-1.15,blade:'#ff1e3c',core:'#ff1030',lean:.1,
    draw(c,t,m,A,cf){b.draw(c,t,m,A,cf);const J=m.J;if(!J)return;const k=J.k,x=J.hd[0]+2*k,y=J.hd[1];
      c.save();
      for(let i=0;i<5;i++){const ang=-2.5+i*.62,ph=t*1.4+i;const bx=x+Math.cos(ang)*13*k,by=y-6*k+Math.sin(ang)*14*k;
        c.strokeStyle='#8a8480';c.lineWidth=1.4*k;c.setLineDash([2.2*k,1.6*k]);c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+Math.sin(ph)*8*k,by+18*k,bx+Math.sin(ph+1)*10*k,by+34*k+Math.sin(ph*1.3)*4*k);c.stroke()}
      c.setLineDash([]);
      const g=c.createLinearGradient(x-11*k,y-14*k,x+11*k,y+14*k);g.addColorStop(0,'#e9e3d8');g.addColorStop(1,'#4a4642');
      c.beginPath();c.ellipse(x,y,10.5*k,14*k,.08,0,6.2832);c.fillStyle=g;c.fill();c.strokeStyle='#ff1e3c';c.lineWidth=1;c.stroke();
      c.strokeStyle='#150608';c.lineWidth=.9*k;c.beginPath();c.moveTo(x-6*k,y-9*k);c.lineTo(x-2*k,y-3*k);c.lineTo(x-5*k,y+4*k);c.stroke();
      const pu=.6+Math.sin(t*3)*.3;gl(c,x+1*k,y,26*k,'#ff1e3c',.5*pu);
      const ey=(ex,eyy,s,sc)=>{c.save();c.translate(ex,eyy);c.scale(sc,sc);gl(c,0,0,10*k,'#ff1e3c',.85*pu);
        c.beginPath();c.moveTo(-5.2*k*s,2*k);c.quadraticCurveTo(0,-3.4*k,5.4*k*s,-2.8*k);c.quadraticCurveTo(0,2.8*k,-5.2*k*s,2*k);c.closePath();
        const q=c.createRadialGradient(0,0,0,0,0,5.5*k);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffd6c8');q.addColorStop(.7,'#ff1e3c');q.addColorStop(1,'#5a0010');
        c.fillStyle=q;c.fill();
        c.fillStyle='#000';c.beginPath();c.ellipse(.3*k*s,-.3*k,.7*k,2.2*k,0,0,6.2832);c.fill();
        c.strokeStyle='#040001';c.lineWidth=2*k;c.lineCap='round';c.beginPath();c.moveTo(-6.4*k*s,-.4*k);c.lineTo(6.6*k*s,-5.2*k);c.stroke();
        c.strokeStyle='#ff1e3c';c.lineWidth=.6*k;c.beginPath();c.moveTo(-5.2*k*s,2*k);c.quadraticCurveTo(0,2.8*k,5.4*k*s,-2.8*k);c.stroke();c.restore()};
      ey(x-4.9*k,y-3*k,-1,1);ey(x+4.9*k,y-3*k,1,1);
      ey(x-2.4*k,y-10*k,-1,.42);ey(x+2.4*k,y-10*k,1,.42);ey(x-7.6*k,y+3.5*k,-1,.36);ey(x+7.6*k,y+3.5*k,1,.36);
      c.strokeStyle='rgba(255,30,60,.38)';c.lineWidth=3*k;c.beginPath();c.moveTo(x-6.5*k,y+8*k);for(let i=0;i<=8;i++)c.lineTo(x-6.5*k+i*1.625*k,y+(i%2?10.4:8)*k+Math.sin(t*4)*.3*k);c.stroke();c.strokeStyle='#ff1e3c';c.lineWidth=.9*k;c.stroke();
      c.restore()}});
  D.oraclesil=function(o){const d=D.player(o);return Object.assign({},d,{ground:null,pal:Object.assign({},d.pal,{rim:'#bfe9ff'}),draw(c,t,m,A,cf){d.draw(c,t,m,A,cf);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='#f2faff';c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()}})};
})();
const ultCine=()=>new Promise(r=>{const d=document.createElement('div');d.id='ult';
  d.innerHTML=`<div class="ubg"></div><div class="ueye">${evilEye('100%')}</div><div class="uring">${Array.from({length:10},(_,i)=>`<b style="--i:${i}"></b>`).join('')}</div><div class="utx"><small>ULTIMATE</small><h1>GERHANA PENJAGAL</h1><p>SEPULUH RAJA YANG GUGUR</p></div><div class="ufl"></div>`;
  document.body.appendChild(d);sfx('gong');vib([200,100,200]);
  setTimeout(()=>{d.classList.add('s2');sfx('siren');vib([300,100,300])},1500);
  setTimeout(()=>{d.classList.add('s3');sfx('gong');vib([600])},3600);
  setTimeout(()=>{d.classList.add('s4');sfx('slash');sfx('gong');vib([800])},5600);
  setTimeout(()=>{d.style.transition='opacity .5s';d.style.opacity=0;setTimeout(()=>{d.remove();r()},500)},6900)});
let _ev=0;const evilEye=(w,col)=>{const id='ev'+(++_ev);return `<svg viewBox="0 0 200 110" style="width:${w};filter:drop-shadow(0 0 16px ${col||'#ff1e3c'})"><defs><radialGradient id="${id}i"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#ffc9c0"/><stop offset=".55" stop-color="#ff1e3c"/><stop offset="1" stop-color="#3a0008"/></radialGradient><clipPath id="${id}c"><path d="M6 78 Q70 18 196 22 Q120 104 6 78Z"/></clipPath></defs><path d="M6 78 Q70 18 196 22 Q120 104 6 78Z" fill="#1a0006"/><g clip-path="url(#${id}c)"><circle cx="104" cy="58" r="42" fill="url(#${id}i)"/><g stroke="#ff4d6a" stroke-width="1" opacity=".6" fill="none"><path d="M20 76 Q40 66 62 60"/><path d="M180 30 Q160 40 146 50"/><path d="M110 94 Q108 80 106 70"/></g><ellipse cx="104" cy="58" rx="6" ry="32" fill="#000"/><ellipse cx="94" cy="44" rx="5" ry="3" fill="#fff" opacity=".85"/><path d="M0 0 L200 0 L200 20 L6 62 Z" fill="#050001" opacity=".9"/></g><path d="M6 78 Q70 18 196 22" fill="none" stroke="#050001" stroke-width="7"/><path d="M6 78 Q120 104 196 22" fill="none" stroke="#ff1e3c" stroke-width="2"/></svg>`};window.evilEye=evilEye;
const rgc=(k,f,css)=>`<canvas data-rig="${k}" ${f?'data-flip="1"':''} style="${css||''}"></canvas>`;window.rgc=rgc;
const comic=(pages)=>new Promise(done=>{
  const R=document.createElement('div');R.id='cmx';document.body.appendChild(R);let pi=-1,ci=0,pg=null,busy=false,off=false;
  let cmMuted=false;try{cmMuted=localStorage.getItem('noctis_cmx_mute')==='1'}catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
  const cmSfx=(k)=>{if(!cmMuted&&typeof sfx==='function')sfx(k)};
  const end=()=>{if(off)return;off=true;R.style.transition='opacity .4s';R.style.opacity=0;setTimeout(()=>{R.remove();done()},420)};
  const build=()=>{const el=R.querySelector('.pn:nth-child('+(ci+1)+')'),q=pg.p[ci];if(!el)return;
    el.className='pn on '+(q.cls||'');
    el.innerHTML=`<div class="bgl" style="background:${q.bg||'#0a0e18'}"></div>${q.h||''}${q.sfx?`<div class="fx" style="${q.sfx[1]||'right:8px;top:6px'};--sx:${q.sfx[2]||'#ff1e3c'}">${q.sfx[0]}</div>`:''}${q.cap?`<div class="cp" style="${q.cap[1]||''}">${q.cap[0]}</div>`:''}${q.say?`<div class="bb ${q.say[3]||''}" style="${q.say[2]||'left:8px;bottom:14px'}">${q.say[0]?'<b>'+q.say[0]+'</b>':''}${q.say[1]}</div>`:''}`;
    if(q.h&&q.h.indexOf('data-rig')>-1)requestAnimationFrame(()=>{if(!off&&el.isConnected)RIG.scan(el)});if(q.s)cmSfx(q.s);else cmSfx('click');if(q.v)vib(q.v);if(q.cls&&/shk/.test(q.cls)){R.classList.remove('shk');void R.offsetWidth;R.classList.add('shk')}ci++};
  const nextPage=()=>{pi++;if(pi>=pages.length){end();return}pg={lay:pages[pi].lay,p:pages[pi].p};ci=0;
    if(pages[pi].title){const q=pages[pi];R.innerHTML=q.col?`<div class="cw"><div class="cttl bnr" style="--bc:${q.col}"><small>${q.title}</small><h1>${q.sub}</h1><p>${q.tag||''}</p></div></div>`:`<div class="cw"><div class="cttl"><h1>${q.title}</h1><p>${q.sub||''}</p></div></div>`;pg.p=[];cmSfx(q.snd||(q.col?'siren':'gong'));if(!q.snd)vib([200,80,200]);busy=true;setTimeout(()=>{busy=false;if(q.auto&&!off)nextPage()},q.auto||1800);return}
    R.innerHTML=`<div class="top"><span>NOCTIS</span><div style="display:flex;gap:6px"><button id="cmM">${cmMuted?'BISU':'SUARA'}</button><button id="cmS">LEWATI</button></div></div><div class="pg ${pg.lay}">${pg.p.map((q,i)=>`<div class="pn" style="grid-area:${'abcd'[i]}"></div>`).join('')}</div><div class="tap">KETUK UNTUK LANJUT</div>`;
    const mBtn=R.querySelector('#cmM');if(mBtn)mBtn.onclick=e=>{e.stopPropagation();cmMuted=!cmMuted;try{localStorage.setItem('noctis_cmx_mute',cmMuted?'1':'0')}catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}mBtn.textContent=cmMuted?'BISU':'SUARA';if(!cmMuted)cmSfx('click')};
    R.querySelector('#cmS').onclick=e=>{e.stopPropagation();end()};build()};
  R.onclick=()=>{if(busy||off)return;if(pg&&ci<pg.p.length){build();return}busy=true;setTimeout(()=>busy=false,200);nextPage()};
  nextPage()});
window.comic=comic;window.__pushUp=(el)=>el?pushUpMk(el)():pushUp();
const pushUpMk=()=>()=>new Promise(res=>{ST.penalty=0;try{save()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return res(true)});
const pushUp=pushUpMk();

window.oracleSync=(full)=>new Promise(res=>{const d=document.createElement('div');d.id='syn';
  d.innerHTML=`<div class="syH"><b>ORACLE</b><small>SINKRONISASI SISTEM</small></div><div class="syR"><svg viewBox="0 0 200 200"><circle class="rb" cx="100" cy="100" r="86"/><circle id="syA" class="ra" cx="100" cy="100" r="86" pathLength="100" stroke-dasharray="0 100"/><circle class="rd" cx="100" cy="100" r="70"/></svg><div class="syP"><span id="syN">0</span><i>%</i></div></div><div class="syB" id="syB">${'<i></i>'.repeat(40)}</div><div class="syL" id="syL"></div><div class="syF" id="syF"></div>`;
  document.body.appendChild(d);const segs=[...d.querySelectorAll('#syB i')],N=d.querySelector('#syN'),A=d.querySelector('#syA'),Lg=d.querySelector('#syL');let skip=false,cur=0;
  let _lv=-1,_ll=-1,_ld='';const set=p=>{p=Math.max(0,Math.min(100,p));cur=p;const v=Math.round(p);if(v!==_lv){_lv=v;N.textContent=v}const ds=p.toFixed(1);if(ds!==_ld){_ld=ds;A.setAttribute('stroke-dasharray',ds+' 100')}const lit=Math.max(0,Math.min(segs.length,Math.floor(p*.4)));if(lit!==_ll){if(_ll<lit){for(let i=Math.max(0,_ll);i<lit;i++)if(segs[i])segs[i].classList.add('on')}else{for(let i=lit;i<Math.min(segs.length,_ll);i++)if(segs[i])segs[i].classList.remove('on')}_ll=lit}};
  const log=(t,c)=>{const e=document.createElement('div');e.className=c||'';e.textContent=t;Lg.appendChild(e);while(Lg.children.length>7)Lg.firstChild.remove();sfx(c==='er'?'n_error':'click')};
  const go=(to,ms)=>new Promise(r=>{const a=cur,t0=performance.now();const f=now=>{if(skip){set(to);r();return}const q=Math.max(0,Math.min(1,(now-t0)/ms));set(a+(to-a)*q);q<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  (async()=>{
    if(!full){d.onpointerdown=()=>skip=true;log('Menyambungkan Oracle','ok');await go(54,900);log('Memuat profil '+(ST.name||'Player'),'ok');await go(100,900);log('Sinkronisasi 100%','ok');await wait(skip?0:350);d.remove();res();return}
    vib([100]);
    log('PERCOBAAN SINKRONISASI 1/3','wr');
    log('Memindai gelombang jiwa Player');await go(9,1200);
    log('Memuat profil: '+(ST.name||'KANG DO-YUN'),'ok');await go(23,1300);
    log('Menyambungkan Inti Mana','ok');await go(38,1300);
    log('Menyelaraskan STR AGI VIT INT SEN','ok');await go(52,1400);
    d.classList.add('err');sfx('siren');vib([200,80,200,80,400]);
    log('PERCOBAAN 1/3 GAGAL — Suar Malam belum selaras','er');dangerAlert('SINKRONISASI GAGAL — SUAR MALAM BELUM SELARAS',1900);
    await wait(900);await go(34,400);await wait(400);
    log('Mengulang dari jalur awal...','wr');await wait(900);d.classList.remove('err');sfx('n_info');
    log('PERCOBAAN SINKRONISASI 2/3','wr');await go(67,2200);
    d.classList.add('err');sfx('siren');vib([240,90,240,90,460]);
    log('PERCOBAAN 2/3 GAGAL — Sinkronisasi tertahan di 67%','er');dangerAlert('SINKRONISASI KRITIS — TERTAHAN DI 67%',2100);
    await wait(900);await go(41,500);await wait(500);
    log('Oracle memaksa jalur cadangan...','wr');await wait(1200);d.classList.remove('err');sfx('n_info');
    log('PERCOBAAN SINKRONISASI 3/3','wr');await wait(600);
    log('Menyelaraskan Suar Malam & Kontrak Penjaga','ok');await go(84,1700);
    log('Menembus batas 67%...','ok');await go(96,1400);
    log('Menulis ulang kontrak Player','ok');await go(100,900);
    log('SINKRONISASI 100% SELESAI — PERCOBAAN 3/3 BERHASIL','ok');try{sfx('gong')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}sfx('n_success');vib([60,40,200]);
    d.querySelector('#syF').innerHTML='<button class="btn gold" id="syGo">MASUK ORACLE</button>';
    d.querySelector('#syGo').onclick=()=>{let cu=document.getElementById('curt');if(!cu){cu=document.createElement('div');cu.id='curt';document.body.appendChild(cu)}requestAnimationFrame(()=>cu.style.opacity=1);setTimeout(()=>{d.remove();res()},560)}})()});
(()=>{const c=document.querySelector('header .cur');if(c&&!$('#syncChip')){const e=document.createElement('div');e.className='chip';e.id='syncChip';e.innerHTML='<small>SYNC</small><b>100%</b>';e.onclick=()=>notify('info','SUAR MALAM','Koneksi dengan Suar Malam stabil 100%.');c.insertBefore(e,c.firstChild)}})();
ST.tut=ST.tut||(FIRST?{}:{_all:1});
const DYN='KANG DO-YUN';
const silhouette=()=>new Promise(res=>{const s=document.createElement('div');s.id='sil';s.innerHTML='<canvas data-rig="oraclesil"></canvas>';document.body.appendChild(s);RIG.scan(s);sfx('suck');vib([100,50,300]);
  setTimeout(()=>{dialog([
    ['ORACLE','sys','Akhirnya terbuka. Selamat datang di Oracle, Kang Do-yun.'],
    [DYN,'player','Siapa kau...? Kenapa wujudmu seperti bayanganku sendiri?'],
    ['ORACLE','sys','Aku tidak punya wujud. Aku meminjam bentuk siapa pun yang kupilih.'],
    ['ORACLE','sys','Sepuluh Hunter pernah kupilih sebelum kamu. Semuanya mati di hadapan Morgath. Kamulah yang pertama bertahan.'],
    [DYN,'player','Jadi aku bukan terpilih karena kuat. Aku terpilih karena aku masih hidup.'],
    ['ORACLE','sys','Cukup. Waktumu 30 hari. Biar kutunjukkan cara kerja tempat ini. Perhatikan baik-baik.']
  ],()=>{s.style.transition='opacity 1s';s.style.opacity=0;setTimeout(()=>{s.remove();res()},1000)})},1800)});
const HANDSVG='<svg viewBox="0 0 32 32"><path d="M5 2 L5 25 L11 19 L15 28 L19 26 L15 18 L23 18 Z" fill="#fff" stroke="#0a2a4a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const GOF={status:'char',avatar:'char',skill:'char',evo:'char',ach:'char',rank:'char',gate:'fight',story:'fight',tower:'fight',raid:'fight',shadow:'army',pet:'army',pvp:'army',gacha:'shop',shop:'shop',inv:'shop',quest:'daily',login:'daily'};
const TNAME2={set:'PENGATURAN',status:'STATUS',avatar:'AVATAR',skill:'SKILL',evo:'EVOLUSI',ach:'GELAR',rank:'RANK',gate:'GERBANG',story:'CERITA',tower:'MENARA',raid:'RAID',shadow:'KELAM',pet:'PET',pvp:'UJI FORMASI',gacha:'SUMMON',shop:'TOKO',inv:'INVENTORI',quest:'QUEST',login:'HADIAH LOGIN'};
const TUT={
 status:[['#main .hero,#main .prof','Ini tubuh Player-mu. Ketuk karakternya untuk melihat dia bergerak.'],['#main .bars','Tiga bar penting: HP (nyawa), MP (tenaga skill), EXP (menuju level berikut). Jaga HP di atas 20 sebelum masuk Gerbang.'],['#main .stats','Setiap naik level kamu mendapat poin stat. Tekan tombol + di sebelah stat untuk membagikannya.'],['#main .eqs','Tiga slot perlengkapan. Pasang item dari Inventori untuk menaikkan stat.']],
 quest:[['#main .quest','Quest harian. Selesaikan sebelum reset untuk hadiah. Selesaikan misi harian untuk hadiah Gold, Gem, dan EXP tambahan.']],
 gate:[['#main .g2','Setiap kartu adalah sebuah Gerbang. Siluet hitam berarti kamu belum pernah menaklukkannya.'],['#main .g2 .btn','Tekan tombol ini untuk masuk dan bertarung. Syarat level dan HP tertera di kartu.']],
 story:[['#main .chc','Setiap bab punya bos dan hadiah. Selesaikan berurutan untuk membuka fitur dan evolusi job.'],['#main .chc .btn','Tekan MULAI untuk memainkan bab.']],
 inv:[['#main .inv','Semua item milikmu ada di sini. Ketuk satu item untuk melihat detail.'],['#main .invdet','Detail item dan tombol Pakai atau Jual muncul di panel ini.']],
 set:[['#main .setrow','Atur suara, tema warna, dan performa di sini. Mode hemat membantu HP yang kurang kuat.']],
 skill:[['#main .skc','Skill baru terbuka lewat job dan cerita. Tier ungu dan emas jauh lebih kuat.'],['#main .skc .btn','Naikkan level skill dengan emas atau bahan.']],
 shop:[['#main .deal','Penawaran terbatas. Perhatikan timernya.'],['#main .filters','Saring barang per kategori.'],['#main .preview','Pratinjau 3D dan stat. Bandingkan dengan item yang sedang kamu pakai.']],
 login:[['#main .days','Klaim hadiah setiap hari. Hari yang berkilau adalah hari ini. Bonus besar ada di hari tertentu.']],
 rank:[['#main .win','Ujian Naik Rank. Kalahkan Penguji untuk membuka rank dan gerbang lebih tinggi.']],
 tower:[['#main .twf.nx,#main .twf','Menara 100 lantai. Lantai bos ditandai merah. Hadiah besar hanya untuk kemenangan pertama.']],
 pvp:[['#main .win','Arena PVP: lawan Player lain, naikkan peringkat.']],
 raid:[['#main .raidh','Raid mingguan: satu bos raksasa, 60 detik, damage sebanyak mungkin.'],['#main .rtier','Capai target damage untuk membuka hadiah bertingkat. Jatah 3 percobaan, reset tiap Senin.']],
 evo:[['#main .evsec','Evolusi job dan senjata. Syarat ditunjukkan dengan tanda centang hijau atau merah.']],
 avatar:[['#main .avst','Ubah penampilan Player di sini.'],['#main .slots','Ketuk slot untuk mengganti pakaian.']],
 shadow:[['#main .shd,#main .win','Pasukan Kelam: prajurit hasil BANGKIT. Mereka bisa dipanggil saat bertarung.']],
 pet:[['#main .petpick','Pilih pendamping. Siluet gelap berarti belum terbuka.']],
 gacha:[['#main .gbanner','Summon memakai permata untuk mendapat item acak. Ada satu panggilan GRATIS tiap hari.'],['#main .rates','Peluang tiap tingkat kelangkaan. Pity menjamin hadiah besar setelah sekian kali.']],
 ach:[['#main .ach','Gelar didapat dari pencapaian dan memberi bonus.']]
};
const TUT_ORDER=['status','quest','gate','inv','set','skill','shop','login','rank','tower','pvp','raid','evo','avatar','shadow','gacha','pet','ach'];
const INTRO=[
 ['.logo','ORACLE','Inilah Oracle, pusat sistem Player. Tutorial ini menunjuk tiap bagian dengan kursor putih dan sorotan biru, supaya kamu tahu fungsinya. Bagian yang menyala bisa langsung kamu ketuk.'],
 ['#cGold','EMAS','Emas didapat dari Gerbang dan quest. Dipakai belanja dan menaikkan skill.'],
 ['#cGem','PERMATA','Mata uang langka untuk Summon dan barang spesial.'],
 ['#syncChip','SINKRONISASI','Tingkat kecocokan jiwamu dengan Oracle. Selama 100%, koneksi Suar Malam stabil.'],
 ['#bgmBtn','SUARA','Matikan musik (BGM) atau efek suara (SFX) di sini.'],
 ['#nav .gn','MENU UTAMA','Menu dibagi lima grup: Karakter, Tempur, Pasukan, Toko, dan Harian. Sebagian masih terkunci dan terbuka seiring ceritamu.'],
 ['[data-g="fight"]','TEMPUR','Ketuk grup ini untuk berpindah ke Cerita, Gerbang, Menara, dan Raid.'],
 ['#main .chc .btn,#main .chc','BAB PERTAMA','Mulailah dari sini. Kalahkan bos Bab 1 untuk membuka Status, Quest, Gerbang, Inventori, dan Pengaturan.']
];
const tutBlocked=()=>document.querySelector('#bt.on,#dlg.on,#syn,#cmx,#pro,#tut,#sil,#ult,#modal.on,#gov.on,#lvup.on,#hatch,#lgd,#evoCine.on,.gwarp,#wall,#stk,.arise-fx.on');
let tutRun=false;
const runTut=(steps,key)=>new Promise(res=>{tutRun=true;window.__tutRun=true;const o=document.createElement('div');o.id='tut';
  o.innerHTML='<div class="tH no"></div><div class="tC" style="opacity:0">'+HANDSVG+'</div><div class="tB"><small></small><h4></h4><p></p><div class="tp">▶ KETUK BAGIAN YANG MENYALA</div><div class="tr"><span></span><button class="btn gold sm" id="tNx">LANJUT</button></div><button class="tk" id="tSk">LEWATI SEMUA TUTORIAL</button></div>';
  document.body.appendChild(o);const H=o.querySelector('.tH'),C=o.querySelector('.tC'),B=o.querySelector('.tB');let i=0,tgt=null;
  const place=()=>{if(!tgt||!tgt.isConnected){H.classList.add('no');C.style.opacity=0;B.style.top='38%';B.style.bottom='auto';return}
    const r=tgt.getBoundingClientRect(),pad=6;H.classList.remove('no');H.style.left=(r.left-pad)+'px';H.style.top=(r.top-pad)+'px';H.style.width=(r.width+pad*2)+'px';H.style.height=(r.height+pad*2)+'px';
    C.style.opacity=1;C.style.left=Math.min(innerWidth-40,Math.max(4,r.left+r.width*.55))+'px';C.style.top=(r.bottom-6)+'px';
    const below=r.top<innerHeight*.5;if(below){B.style.top=Math.min(innerHeight-190,r.bottom+46)+'px';B.style.bottom='auto'}else{B.style.bottom=(innerHeight-r.top+22)+'px';B.style.top='auto'}};
  const show=async()=>{if(i>=steps.length){fin();return}const st=steps[i];if(st.pre){await st.pre();await new Promise(r=>setTimeout(r,520))}
    tgt=null;for(const sel of String(st.sel||'').split('|')){const e=document.querySelector(sel);if(e&&e.getBoundingClientRect().width>0){tgt=e;break}}
    if(tgt&&tgt.closest('#main')){tgt.scrollIntoView({block:'center',behavior:'instant'})}
    H.classList.toggle('tp',!!(st.tap&&tgt));B.querySelector('.tp').classList.toggle('on',!!(st.tap&&tgt));B.querySelector('small').textContent='TUTORIAL • '+(i+1)+' / '+steps.length+(i===steps.length-1?' • LANGKAH TERAKHIR':'');B.querySelector('h4').textContent=st.t;B.querySelector('p').textContent=st.x;B.querySelector('#tNx').textContent=i===steps.length-1?'MENGERTI':'LANJUT';
    place();setTimeout(place,500);sfx('n_info')};
  const fin=()=>{ST.tut[key]=1;save();o.style.transition='opacity .3s';o.style.opacity=0;setTimeout(()=>{o.remove();tutRun=false;window.__tutRun=false;res()},300);removeEventListener('resize',place)};
  o.querySelector('#tNx').onclick=()=>{sfx('click');i++;show()};
  H.onclick=()=>{const st=steps[i];if(st&&st.tap&&tgt){sfx('click');try{tgt.click()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}i++;show()}};
  o.querySelector('#tSk').onclick=()=>{ST.tut._all=1;ST.tut[key]=1;save();i=steps.length;fin()};
  addEventListener('resize',place);show()});
const tutSel=k=>k==='set'?'#setBtn':'#nav [data-t="'+k+'"]';
const openTab=k=>async()=>{if(cur!==k){cur=k;sfx('tab');render(true)}};
const tutFor=k=>{const g=GOF[k],steps=[];
  if(g)steps.push({tap:true,sel:'[data-g="'+g+'"]',t:'FITUR BARU TERBUKA',x:(TNAME2[k]||k)+' sekarang terbuka. Ia berada di grup menu ini.'});
  steps.push({pre:openTab(k),sel:tutSel(k),t:TNAME2[k]||k,x:'Ini tab '+(TNAME2[k]||k)+'. Ketuk kapan saja untuk kembali ke sini.'});
  (TUT[k]||[]).forEach(([sel,x])=>steps.push({sel:sel+'|#main .win',t:TNAME2[k]||k,x}));return steps};
const UNIFIED_INTRO=[
  {sel:'#cGold',t:'EMAS & PERMATA',x:'Emas didapat dari Gerbang dan quest untuk upgrade & belanja. Permata di sebelahnya adalah mata uang langka untuk Summon dan barang spesial.'},
  {sel:'#syncChip',t:'SINKRONISASI & SUARA',x:'SYNC menunjukkan kecocokan jiwamu dengan Suar Malam. Tombol BGM dan SFX di kanan atas dipakai untuk menyalakan atau mematikan suara kapan saja.'},
  {sel:'#nav .gn',t:'MENU UTAMA',x:'Menu dibagi lima grup: Karakter, Tempur, Pasukan, Toko, dan Harian. Fitur seperti Skill, Toko, PVP, Raid, dan Cerita akan terbuka seiring progresmu.'},
  {pre:openTab('status'),sel:'#main .bars|#main .stats|#main .win',t:'STATUS PLAYER',x:'Pantau HP, MP, dan EXP di sini. Bagikan poin stat lewat tombol + setiap naik level, lalu pasang perlengkapan di slot yang tersedia.'},
  {pre:openTab('quest'),sel:'#main .quest|#main .win',t:'QUEST & HADIAH HARIAN',x:'Selesaikan quest harian sebelum reset untuk Gold, Gem, dan EXP tambahan. Jangan lupa cek Hadiah Login, Summon gratis harian, Pet, Kelam, Evolusi, Avatar, dan Gelar di menu.'},
  {pre:openTab('inv'),sel:'#main .inv|#main .win',t:'INVENTORI',x:'Semua item, ramuan, dan perlengkapan tersimpan di sini. Ketuk item untuk melihat detail, memakai, atau menjualnya.'},
  {pre:openTab('set'),sel:'#main .setrow|#main .win',t:'PENGATURAN',x:'Atur volume musik/SFX, tema warna, dan mode performa ringan di sini supaya permainan selalu nyaman di perangkatmu.'},
  {pre:openTab('gate'),sel:'#main .g2 .btn|#main .g2',t:'MULAI DARI GERBANG E',x:'Ini langkah pertamamu. Masuk ke Gerbang E • Tingkat 1 dan taklukkan sampai Tingkat 10 untuk membuka Cerita Bab 1.'}
];
const introSteps=()=>UNIFIED_INTRO;
NOCTIS.scheduler.every('tutWatch',1500,()=>{if(tutRun||!ST.tut||ST.tut._all)return;const _ap=document.getElementById('app');if(!_ap||!_ap.classList.contains('on')||document.getElementById('pro')||tutBlocked())return;
  if(!ST.tut.intro&&(window.__introReady||!FIRST)){
    const opened=TUT_ORDER.filter(k=>!why(k));
    runTut(introSteps(),'intro').then(()=>{ST.tut.intro=1;opened.forEach(k=>{ST.tut[k]=1});if(cur!=='gate'){cur='gate';render(true)}save();setTimeout(()=>{if(cur==='gate'&&!B.on&&!(ST.gt&&ST.gt[0])&&!document.getElementById('tierSheet')&&typeof openTierSheet==='function')openTierSheet(0,'go')},350)});return}
  const open=TUT_ORDER.filter(k=>!ST.tut[k]&&!why(k));
  if(open.length>=2){open.forEach(k=>{ST.tut[k]=1});save();return}
  if(open.length===1)runTut(tutFor(open[0]),open[0])});
const titleScreen=()=>new Promise(res=>{P.innerHTML=`<div id="ts"><canvas></canvas><div class="tsR"></div><div class="tsC"></div><div class="tsV">v${NOCTIS.meta.ver}</div><div class="tsT"><div class="tsS">PENJAGA MALAM</div><h1 data-text="NOCTIS">${'NOCTIS'.split('').map(c=>'<span>'+c+'</span>').join('')}</h1><div class="tsB">HUNTER KELAM</div></div><div class="tsG">KETUK UNTUK MEMULAI</div><div class="tsH"><svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/></svg>Gunakan headphone untuk pengalaman terbaik</div></div>`;
  const ts=P.querySelector('#ts'),cv=ts.querySelector('canvas'),cx=cv.getContext('2d');let W=0,H=0,pts=[],run=true;
  const size=()=>{const d=Math.min(1.25,devicePixelRatio||1);W=ts.clientWidth||innerWidth;H=ts.clientHeight||innerHeight;cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));cx.setTransform(d,0,0,d,0,0)};size();
  const onSz=()=>size();addEventListener('resize',onSz);
  const spBlue=window.__glowSprite?window.__glowSprite('127,212,255'):null,spRed=window.__glowSprite?window.__glowSprite('255,60,90'):null;
  const mk=()=>({x:Math.random()*W,y:H+Math.random()*40,v:.4+Math.random()*1.4,r:.6+Math.random()*2,a:.3+Math.random()*.7,ph:Math.random()*6.3,red:Math.random()<.22});
  for(let i=0;i<72;i++){const q=mk();q.y=Math.random()*H;pts.push(q)}
  let lastT=0;
  const loop=(now)=>{if(!run)return;requestAnimationFrame(loop);if(document.hidden)return;const dt=lastT?Math.min(3,(now-lastT)/16.667):1;lastT=now;cx.clearRect(0,0,W,H);for(let i=0;i<pts.length;i++){const q=pts[i];q.y-=q.v*dt;q.x+=Math.sin(q.ph+q.y*.01)*.4*dt;if(q.y<-10)Object.assign(q,mk());const al=q.a*Math.min(1,Math.max(0,q.y/(H*.4)));cx.globalAlpha=al;const sp=q.red?spRed:spBlue;if(sp){const rad=q.r*4.2;cx.drawImage(sp,q.x-rad,q.y-rad,rad*2,rad*2)}else{cx.fillStyle=q.red?'#ff3c5a':'#7fd4ff';cx.beginPath();cx.arc(q.x,q.y,q.r,0,6.3);cx.fill()}}cx.globalAlpha=1};requestAnimationFrame(loop);
  let ready=false;setTimeout(()=>ready=true,2600);
  ts.onclick=()=>{if(!ready)return;ts.onclick=null;try{audioInit();if(AC.state==='suspended')AC.resume();sfx('gong')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}vib([60,40,200]);ts.classList.add('out');setTimeout(()=>{run=false;removeEventListener('resize',onSz);res()},850)}});
const chronicle=async()=>{const pages=[
  ['SEOUL • SEPULUH TAHUN LALU','Langit di atas Korea retak tanpa suara. Dari celahnya terbuka pintu-pintu raksasa yang disebut Gerbang.'],
  ['MALAPETAKA','Gerbang pertama muncul di Seoul. Busan, Incheon, dan kota-kota lain menyusul. Manusia nyaris punah sebelum sebuah keajaiban terjadi.'],
  ['KEBANGKITAN','Sebagian orang terbangun dengan kekuatan di luar nalar. Mereka disebut Hunter, dan merekalah yang menutup Gerbang satu per satu.'],
  ['SEMBILAN DEWA','Dari miliaran manusia, hanya sembilan yang mencapai Rank S. Satu di Korea. Dua di Rusia. Sisanya tersebar di negara lain.'],
  ['PERINGKAT','Asosiasi Hunter menilai mereka: C, B, A, hingga S. Rank C pun dianggap rendah. Rank E adalah dasar dari segalanya — dan tempat MC berdiri.'],
  ['HARI INI','Setiap anak yang berusia tujuh belas wajib menjalani Tes Kebangkitan di sekolah. Satu kesempatan tiap semester. Hasilnya menentukan seluruh masa depan.'],
  ['DAN ADA YANG TAK PERNAH TERBANGUN','Ini kisah Kang Do-yun, juru arsip yang menemukan Suar Malam pukul 03.12 dini hari.']];
  P.className='chr';
  for(const [k,t] of pages){P.innerHTML=`<div class="chTop" data-text="NOCTIS">NOCTIS<small>HUNTER KELAM</small></div><div class="chGlitchBar"></div><div class="chP"><small>${k}</small><p>${t}</p></div><div class="chS">KETUK UNTUK LANJUT</div>`;sfx('n_info');await wait(900);await new Promise(r=>{const f=()=>{P.removeEventListener('pointerdown',f);r()};P.addEventListener('pointerdown',f);setTimeout(f,7500)});P.firstChild.style.transition='opacity .5s';P.firstChild.style.opacity=0;await wait(500)}
  P.className='';P.innerHTML=''};
const STARTER={dur:7*864e5,list:[['gold',1500],['gem',160],['a_leather',1],['p_hp',5],['p_mp',3],['m_core',2]]};
if(!ST.startAt){ST.startAt=Date.now();save()}
const stLeft=()=>ST.startAt+STARTER.dur-Date.now();
const stOk=()=>!ST.starter&&stLeft()>0&&ST.lv<20;
const stRow=([k,v])=>{if(k==='gold')return {ic:'gold',n:'Gold',v:fmt(v),c:'#ffcc33'};if(k==='gem')return {ic:'gem',n:'Gem',v:fmt(v),c:'#7fd3ff'};const it=ITEMS[k];return {ic:it.icon,n:it.n,v:'x'+v,c:RC[it.r]}};
const openStarter=()=>{if($('#stk'))return;const o=document.createElement('div');o.id='stk';const days=Math.max(1,Math.ceil(stLeft()/864e5));
  o.innerHTML=`<div class="win"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>PAKET PEMULA</span></div><p class="muted" style="text-align:center;font-size:13px">Bekal dari Oracle untuk Player baru. Bisa diambil <b>satu kali</b>, berakhir dalam ${days} hari.</p><div class="stg">${STARTER.list.map(stRow).map(x=>`<div class="sti" style="--rc:${x.c}">${ico(x.ic,x.c)}<b>${x.n}</b><em>${x.v}</em></div>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn red" id="stNo">NANTI</button><button class="btn gold" id="stYes">AMBIL GRATIS</button></div></div>`;
  document.body.appendChild(o);sfx('open');
  o.querySelector('#stNo').onclick=()=>o.remove();
  o.querySelector('#stYes').onclick=()=>{if(ST.starter)return;ST.starter=1;giveL(STARTER.list);save();sfx('n_success');vib([60,40,200]);notify('reward','PAKET PEMULA DIAMBIL','Gem, Gold, perlengkapan, dan ramuan sudah masuk Inventori.');o.remove();refreshTop();if(cur==='shop'||cur==='inv'||cur==='status')render(false)}};
{const b=document.createElement('button');b.id='stBtn';b.textContent='PAKET PEMULA';b.onclick=openStarter;document.body.appendChild(b)}
{const _vs=VIEWS.shop;VIEWS.shop=()=>{const h=_vs();return stOk()?h.replace('<div class="deal"','<div class="deal" style="--rc:#ffcc33;margin-bottom:8px" id="stBan"><b class="orb" style="grid-column:1/-1;color:#ffcc33;font-size:12px">PAKET PEMULA • GRATIS • KETUK UNTUK MELIHAT</b></div><div class="deal"'):h};
  const _bs=BIND.shop;BIND.shop=()=>{_bs();const e=$('#stBan');if(e)e.onclick=openStarter}}
const fgOk=()=>ST.fgDay!==todayK();
{const _vg=VIEWS.gacha,_bg=BIND.gacha;
  VIEWS.gacha=()=>_vg().replace('<button class="btn" id="g1">',`<button class="btn gold" id="gFree" ${fgOk()?'':'disabled'}>${fgOk()?'PANGGIL GRATIS HARIAN x1':'GRATIS HARIAN SUDAH DIAMBIL'}</button><button class="btn" id="g1">`).replace('<p class="muted" style="font-size:12px;margin-top:6px">','<p class="muted" style="font-size:12px;margin-top:6px">Panggilan gratis 1x setiap hari, reset tengah malam. ');
  BIND.gacha=()=>{_bg();const b=$('#gFree');if(b)b.onclick=()=>{if(!fgOk()||G.running)return;ST.fgDay=todayK();save();runGacha(1,0)}}}
NOCTIS.scheduler.every('stBtnWatch',1500,()=>{const app=$('#app');if(!app||!app.classList.contains('on'))return;const blk=!!tutBlocked();
  const sb=$('#stBtn');if(sb)sb.style.display=(stOk()&&!blk&&!why('shop')&&ST.proSeen)?'block':'none';
  const av=fgOk()&&!why('gacha');document.querySelectorAll('#nav [data-t="gacha"] .dot,#nav [data-g="shop"] .dot').forEach(d=>d.classList.toggle('show',av))});

if(FIRST)(async()=>{
  await titleScreen();
  audioInit();if(AC.state==='suspended')AC.resume();if(!ST.set.muteBgm)setTimeout(bgmStart,500);P.innerHTML='';
  const skipAll=await new Promise(res=>{P.className='';P.innerHTML=`<div style="max-width:340px;width:90%;border:1px solid #3fb6ff;background:rgba(2,8,18,.92);padding:20px 16px;box-shadow:0 0 40px #3fb6ff55;text-align:center"><small style="font:700 10px Orbitron;letter-spacing:.35em;color:#7fd4ff">NOCTIS</small><h3 style="font:900 18px Orbitron;margin:10px 0 6px;color:#fff">MULAI PERJALANAN</h3><p class="muted" style="font-size:14px;line-height:1.5;margin-bottom:14px">Ikuti kisah pembuka dari awal, atau langsung masuk ke dalam game.</p><div style="display:grid;gap:10px"><button class="btn gold" id="icFollow">IKUTI KISAH INI</button><button class="btn" id="icSkip">LEWATI SEMUA INTRO</button></div></div>`;
    try{sfx('n_info')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}$('#icFollow').onclick=()=>{try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}res(false)};$('#icSkip').onclick=()=>{try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}res(true)}});
  if(skipAll){P.innerHTML='';window.__synced=1;ST.proSeen=1;save();P.remove();$('#app').classList.add('on');cur='gate';render(true);bootChecks();window.__introReady=1;notify('info','MULAI DARI GERBANG E','Masuk ke Gerbang E • Tingkat 1 untuk memulai perjalanan.');return}
  P.innerHTML='';
  await chronicle();
  const slashP=(c)=>`<div style="position:absolute;left:-10%;right:-10%;top:48%;height:5px;background:#fff;box-shadow:0 0 24px 8px ${c};transform:rotate(-24deg)"></div>`;
  const chainsP=Array.from({length:7},(_,i)=>`<div style="position:absolute;bottom:0;left:${8+i*13}%;width:6px;height:${55+(i%3)*15}%;background:repeating-linear-gradient(#bbb 0 7px,#444 7px 11px);transform:rotate(${(i-3)*7}deg);box-shadow:0 0 10px #ff1e3c;transform-origin:bottom"></div>`).join('');
  const bladesP=Array.from({length:9},(_,i)=>`<div style="position:absolute;top:-10%;left:${i*11}%;width:10px;height:45%;background:linear-gradient(#fff,#ff1e3c);clip-path:polygon(50% 100%,0 0,100% 0);transform:rotate(${14-i%3*8}deg);filter:drop-shadow(0 0 8px #ff1e3c)"></div>`).join('');
  const SK=[
   [{title:'JURUS I',sub:'TEBASAN TANPA WAJAH',tag:'MORGATH',col:'#ff1e3c',auto:1700},
    {lay:'t3',p:[
      {bg:'radial-gradient(circle at 50% 60%,#5a0a18,#10020a 70%)',cls:'spd red',h:rgc('morgrath',1,'height:112%;width:70%'),sfx:['SHIIING!','left:8px;top:8px','#ff1e3c'],s:'slash',v:[200]},
      {bg:'#fff',cls:'flash spd',h:slashP('#ff1e3c'),sfx:['ZRAAK','right:6px;bottom:6px','#ff1e3c'],s:'slash'},
      {bg:'linear-gradient(#1a0508,#050102)',cls:'red shk',h:rgc('player',0,'width:100%;height:80%;transform:translateX(-50%) rotate(-18deg)'),cap:['Tebasan itu tak terlihat. Yang terbelah hanya dinding di belakangmu.','top:auto;bottom:0'],s:'gong',v:[300]}]}],
   [{title:'JURUS II',sub:'RANTAI PENJAGAL',tag:'MORGATH',col:'#c9a6ff',auto:1700},
    {lay:'l3',p:[
      {bg:'linear-gradient(#10051a,#030108)',cls:'spd',h:chainsP,sfx:['KRAAAK!','left:6px;top:8px','#c9a6ff'],cap:['Lantai retak. Rantai dari sepuluh label nama meledak naik.','top:auto;bottom:0'],s:'gong',v:[300]},
      {bg:'linear-gradient(#150a1f,#050208)',cls:'red',h:rgc('player',0,'width:100%')+chainsP,say:[DYN,'Tidak bisa gerak...! Rantainya menarikku!','left:4px;top:6px;max-width:92%']},
      {bg:'linear-gradient(#12030a,#050102)',cls:'red',h:rgc('morgrath',1,'height:150%;width:150%;bottom:-50%'),say:['MORGATH','Mereka juga berteriak seperti itu.','left:4px;top:6px;max-width:92%','vil'],s:'siren'}]}],
   [{title:'JURUS III',sub:'HUJAN BILAH MERAH',tag:'MORGATH',col:'#ff6a2a',auto:1700},
    {lay:'v2',p:[
      {bg:'linear-gradient(#2a0810,#050102)',cls:'spd red',h:bladesP,sfx:['ZRAAAAS!!','right:6px;bottom:8px','#ff6a2a'],cap:['Langit gerbang pecah. Bilah-bilah merah turun tanpa celah.'],s:'slash',v:[200,60,200,60,200]},
      {bg:'linear-gradient(#140a10,#030102)',cls:'shk',h:rgc('player',0,'width:60%;left:30%'),say:[DYN,'Aku... masih berdiri. Kenapa aku masih berdiri...','left:6px;top:8px','thk'],cap:['Ia sengaja meleset. Ia sedang bermain.','right:0;left:auto;bottom:0;top:auto']}]}]
  ];
  await comic([
    {title:'KOTA SEOUL',sub:'SMA HUNTER SEOUL • Ruang Tes Kebangkitan',tag:'SENIN • 07.40',col:'#7fd4ff',auto:2600,snd:'n_info'},
    {lay:'v3',p:[
      {bg:'linear-gradient(#cfd9e6,#7f93ad)',h:'<div style="position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:70px;height:96px;background:linear-gradient(#bfe9ff,#3fb6ff);clip-path:polygon(50% 0,100% 30%,80% 100%,20% 100%,0 30%);box-shadow:0 0 40px #3fb6ff;opacity:.9"></div>',cap:['Ruang Tes Kebangkitan. Kristal penguji berpendar di tengah ruangan. Satu per satu siswa menyentuhnya.'],say:['GURU','Berikutnya, Kang Do-yun.','right:8px;bottom:10px'],s:'n_info'},
      {bg:'linear-gradient(#10182a,#070b16)',h:rgc('player',0,'width:60%;left:30%'),sfx:['TIK...','right:10px;top:8px','#7fd4ff'],say:[DYN,'Tolong... kali ini saja.','left:8px;top:8px','thk'],cap:['Kristal itu tetap padam.','right:0;left:auto;bottom:0;top:auto']},
      {bg:'linear-gradient(#2a0a10,#0a0205)',say:['','HASIL TES: KOSONG. PERINGKAT: TIDAK ADA.','left:8px;top:8px;max-width:92%','sys'],cap:['JI-HOON (PERINGKAT B): "Tiga kali, tiga kosong. Jadi petugas kebersihan saja sana."','bottom:0;top:auto'],s:'n_error',v:[80]}]},
    {lay:'l3',p:[
      {bg:'linear-gradient(#e8dcc8,#9a8a70)',cls:'sepia',h:'<div style="position:absolute;inset:0;display:grid;place-items:center;font:900 54px Orbitron;color:#fff3">+</div>',cap:['Usai shift malam. Rumah sakit kota. Adiknya, Seo-ah, sudah dua tahun sakit tanpa nama penyakit yang jelas.'],say:['SEO-AH','Kak, hasil tesnya gimana?','left:6px;bottom:8px','thk']},
      {bg:'linear-gradient(#2a0a10,#0a0205)',cls:'red',say:['','TAGIHAN OBAT: BELUM LUNAS. BATAS AKHIR: BESOK PAGI.','left:6px;top:8px;max-width:94%','sys'],s:'n_error',v:[80]},
      {bg:'linear-gradient(#10182a,#070b16)',h:rgc('player',0,'width:70%;left:30%'),say:[DYN,'Hm? Kakak lulus, kok. Peringkatnya... rahasia.','left:4px;top:6px;max-width:92%','thk'],cap:['Ia berbohong. Seperti biasa.','right:0;left:auto;bottom:0;top:auto']}]},
    {lay:'l3',p:[
      {bg:'linear-gradient(#050810,#02030a)',h:rgc('player',0,'width:90%;height:70%'),cap:['23.50. Shift malam sebagai petugas kebersihan Stasiun Lama. Upahnya cukup untuk obat seminggu.'],say:[DYN,'Lantai B3 disegel? Peta bilang tidak ada tangga di sini...','left:6px;bottom:8px','thk']},
      {bg:'linear-gradient(#0a0f1c,#020307)',h:'<div style="position:absolute;inset:0;display:flex;gap:10px;align-items:center;justify-content:center;font-size:26px;color:#9aa;filter:drop-shadow(0 0 6px #fff)">▮ ▮ ▮ ▮</div>',cap:['Puluhan label nama Hunter menggantung di dinding. Semuanya berhenti di hari yang sama.','top:auto;bottom:0']},
      {bg:'linear-gradient(#08121f,#02050a)',sfx:['TES..','left:10px;top:30%','#7fd4ff'],say:[DYN,'Peringkat S... semuanya peringkat S.','left:8px;bottom:10px','thk'],s:'n_info'}]}
  ]);
  await gateCine('#ff1033','GERBANG TAK TERDAFTAR',true);
  await comic([
    {lay:'t3',p:[
      {bg:'radial-gradient(circle at 50% 60%,#5a0a18,#10020a 70%)',cls:'spd red',h:rgc('morgrath',1,'height:112%;width:70%'),sfx:['DUM...','left:8px;top:8px','#ff1e3c'],cap:['Di singgasana tulang, ia menunggu. Sepuluh Hunter peringkat S masuk. Tidak ada yang pulang.','left:auto;right:0;bottom:0;top:auto;max-width:48%'],s:'gong',v:[300,100,300]},
      {bg:'linear-gradient(#12030a,#050102)',cls:'red',h:rgc('morgrath',1,'height:150%;width:140%;bottom:-48%'),say:['MORGATH','Seekor tikus membawa lilin ke sarang serigala. Menarik.','left:6px;top:6px','vil'],s:'siren'},
      {bg:'linear-gradient(#0c1424,#04070e)',h:rgc('player',0,'width:80%'),say:[DYN,'Lari... kakiku tidak mau bergerak.','right:6px;top:8px','thk'],sfx:['!!','right:8px;bottom:6px','#fff']}]}
  ]);
  P.className='hurt';sfx('gong');vib([400,100,400]);shake(null,true);
  P.innerHTML='<div class="tn">MORGATH, PENJAGAL TANPA WAJAH • Lv ???</div><div class="hp"><i style="background:#ff1e3c"></i></div><div class="mon"><canvas data-rig="morgrath" data-flip="1"></canvas></div><canvas class="mc" data-rig="player"></canvas><div class="hp"><i id="pH"></i></div><div class="tl" id="pT">Kang Do-yun • Lv 1. Tidak ada jalan kembali. Lawan!</div><div id="pA"><button class="btn" data-m="0">TEBAS</button><button class="btn" data-m="1">HINDAR</button><button class="btn gold" data-m="2">SEKUAT TENAGA</button></div>';
  RIG.scan(P);
  await new Promise(r=>{let n=0,busy=false;const hp=[74,50,30],M=[['Pisau lipatmu patah di kulitnya. Damage: 0.','Kau berguling, tapi anginnya saja merobek bahumu.','Kau menyerang sekuat tenaga. Tanganmu retak, ia tak bergeser.'],['Kau menebas lagi. Tidak ada satu goresan pun.','Terlambat. Ekornya menyapu rusukmu sampai retak.','Kau berteriak dan menghantam. Ia hanya memiringkan kepala.'],['Serangan terakhirmu bahkan tak membuatnya berkedip.','Kau terpojok. Dinding di belakangmu sudah habis.','Darah menetes dari kepalamu. Kau tetap berdiri.']],Z=['"Itu saja?"','"Aku suka suara tulang yang menyerah."','"Berdiri. Aku belum selesai menikmatimu."'];
    P.querySelectorAll('[data-m]').forEach(b=>b.onclick=async()=>{if(busy||n>=3)return;busy=true;sfx('slash');vib(60);shake(null,n===2);$('#pT').innerHTML=M[n][+b.dataset.m]+'<em>MORGATH '+Z[n]+'</em>';$('#pH').style.width=hp[n]+'%';const i=n;n++;await wait(1500);await comic(SK[i]);busy=false;if(n===3)r()})});
  $('#pA').remove();$('#pT').innerHTML='Aura Morgath berubah. <em>Udara membeku.</em>';await wait(1800);await ultCine();$('#pT').innerHTML='Bilahnya turun. <em>Hanya sekali.</em>';await wait(900);
  P.insertAdjacentHTML('beforeend','<div class="cut"></div>');sfx('slash');sfx('gong');vib([500]);shake(null,true);await wait(500);
  await comic([
    {lay:'q4',p:[
      {bg:'#000',cls:'red',h:'<div style="position:absolute;left:50%;top:50%;width:70%;height:6px;background:#ff1e3c;box-shadow:0 0 30px 10px #ff1e3c;transform:translate(-50%,-50%)"></div>',cap:['Ia mengangkat bilahnya. Hanya sekali.','top:6px'],s:'siren'},
      {bg:'#fff',cls:'spd flash',h:'<div style="position:absolute;inset:0;background:linear-gradient(115deg,transparent 45%,#ff1e3c 48%,#000 52%,transparent 55%)"></div>',sfx:['SRAAAK!','left:6px;top:38%','#ff1e3c'],s:'slash',v:[500]},
      {bg:'linear-gradient(#1a0508,#050102)',cls:'red',h:rgc('player',0,'width:100%;height:84%'),cap:['Lengan kirinya terlepas sebelum rasa sakit sempat datang.','bottom:0;top:auto']},
      {bg:'radial-gradient(circle,#7a0a1a,#050102 75%)',cls:'shk spd',say:[DYN,'AAARGHHH!! TANGANKU!!','left:6px;top:14px'],sfx:['HP 5%','right:6px;bottom:6px','#ff1e3c'],s:'gong',v:[400]}]}
  ]);
  $('#pH').style.width='5%';$('#pH').style.background='#ff1e3c';$('#pT').innerHTML='<b style="color:#ff4d6a">LENGAN KIRIMU TERPUTUS. HP 5%</b>';await wait(1600);
  P.classList.add('dim');await wait(2600);P.className='';P.innerHTML='';
  await comic([
    {lay:'v3',p:[
      {bg:'linear-gradient(#2a1d0c,#0a0603)',cls:'sepia',h:'<div style="position:absolute;inset:0;display:grid;place-items:center;font:900 60px Orbitron;color:#fff3;">♥</div>',cap:['Kamar rumah sakit. Tagihan yang ia sembunyikan di saku seragamnya.'],say:['SEO-AH','Kak, pulangnya jangan malam-malam, ya.','right:8px;bottom:12px','thk']},
      {bg:'linear-gradient(#10243a,#2a1d0c)',cls:'sepia',say:['SEO-AH','Kalau aku sembuh, kita lihat laut.','left:8px;top:10px','thk'],cap:['Ia sudah berjanji.','right:0;left:auto;bottom:0;top:auto']},
      {bg:'radial-gradient(circle at 50% 70%,#6a0a1a,#050102 75%)',cls:'red',h:rgc('morgrath',1,'height:150%;width:140%;bottom:-48%;opacity:.6'),say:[DYN,'Aku belum boleh mati. Aku harus pulang.','left:10px;top:10px'],sfx:['KUMOHON...','right:6px;bottom:8px','#ffcc33'],s:'siren',v:[200]}]}
  ]);
  sfx('siren');let a=await alertBox('⚠ SYSTEM ALERT ⚠','Keinginan bertahan hidup terdeteksi. Anda terpilih sebagai PLAYER. Terima?','<button class="btn gold" data-a="y">TERIMA</button><button class="btn red" data-a="n">TIDAK</button>');
  if(a==='n'){P.classList.add('gl');sfx('n_error');vib([80,40,80,40,300]);await wait(1600);P.classList.remove('gl');
    P.className='rd';P.innerHTML='<div class="al"><div class="rg">!</div><h2>⚠ PERINGATAN ⚠</h2><p></p><b id="cd"></b></div>';sfx('siren');vib([300,100,300]);
    await type(P.querySelector('p'),'PENOLAKAN DITOLAK. Jantung Anda akan berhenti. Terima, atau mati di sini.');
    let left=10,iv;const tick=()=>{$('#cd').textContent=left};tick();
    const dead=new Promise(r=>{iv=setInterval(()=>{if(document.hidden)return;left--;tick();sfx('click');vib(60);if(left<=0)r('mati')},1000)});
    const pick=await Promise.race([dead,press('<button class="btn red" data-a="y">TERIMA</button>')]);clearInterval(iv);
    if(pick==='mati'){P.className='rd';P.innerHTML='<h2 style="color:#ff1e3c;font:900 34px Orbitron,sans-serif">KAMU MATI</h2><p class="muted">Waktu habis. Mengulang dari awal...</p>';sfx('gong');vib([800]);await wait(3500);window.__leaving=1;location.reload();return}}
  P.className='';sfx('sreveal');shake(null,true);
  await alertBox('KEBANGKITAN KEDUA','Player terdaftar. Cedera dipulihkan. Tapi Anda tidak lolos tanpa luka.');
  P.innerHTML='';
  await comic([
    {lay:'v3',p:[
      {bg:'linear-gradient(#f0c987,#7a5a38)',h:rgc('player',0,'width:60%;left:35%'),cap:['Pagi. Kamarnya sendiri. Seragam sekolah tergantung di pintu. Tanpa satu pun luka.'],say:[DYN,'Cuma mimpi buruk...?','left:8px;bottom:12px','thk'],s:'n_info'},
      {bg:'linear-gradient(#150a10,#050205)',cls:'red',h:`<div style="position:absolute;left:50%;top:46%;width:74%;transform:translate(-50%,-50%);animation:prH 1.2s infinite">${evilEye('100%')}</div>`,cap:['Di lengan kirinya, tanda merah berdenyut seperti mata yang baru terbuka.'],sfx:['DUK','right:8px;top:6px','#ff1e3c'],s:'gong',v:[200,80,200]},
      {bg:'linear-gradient(#041326,#02060c)',say:['ORACLE','SUAR MALAM. Morgath masih hidup. Ia akan datang saat tanda itu penuh. Sisa waktu: 30 hari.','left:8px;top:8px;max-width:90%','sys'],sfx:['30 HARI','right:8px;bottom:6px','#3fb6ff'],s:'siren'}]}
  ]);
  P.innerHTML='';
  if (window.NOCTIS && NOCTIS.comic) {
    await new Promise(res => NOCTIS.comic.play('prolog', { force: true }, res));
  }
  P.className='';sfx('n_success');vib([100,50,300]);
  const rw=[['gold',600],['gem',80]];giveL(rw);
  await alertBox('KONTRAK PENJAGA AKTIF','Suar Malam terhubung denganmu. Masuk ke Gerbang E • Tingkat 1 untuk memulai perjalanan. Hadiah awal: '+rw[0][1]+' Gold, '+rw[1][1]+' Gem.');
  P.innerHTML='';window.__synced=1;
  await oracleSync(true);
  ST.proSeen=1;save();P.remove();$('#app').classList.add('on');cur='gate';render(true);bootChecks();
  await wait(900);{const cu=document.getElementById('curt');if(cu){cu.style.transition='opacity 1.6s';cu.style.opacity=0;await wait(1700);cu.remove()}}await wait(500);await silhouette();window.__introReady=1;
})();
if(!FIRST){const app=$('#app'),go=()=>{if(window.__synced)return;window.__synced=1;oracleSync(false)};
  if(app.classList.contains('on'))go();else{const mo=new MutationObserver(()=>{if(app.classList.contains('on')){mo.disconnect();go()}});mo.observe(app,{attributes:true,attributeFilter:['class']})}}
}
render()}
;

/* === script@L6317 === */
/* ===== bab: siluet, portal, tembok pecah ===== */
{const css=document.createElement('style');css.textContent=`.chc.sil canvas{filter:brightness(0) drop-shadow(0 0 6px var(--gc))!important}.chc.sil.lock{opacity:.5}.chc.sil.lock .g2r{display:none}
#wall{position:fixed;inset:0;z-index:65;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(8,1fr);pointer-events:auto}
#wall i{background:linear-gradient(135deg,#343846,#161922);border:1px solid #05060a;transition:transform .9s cubic-bezier(.4,0,1,1),opacity .9s}
#wall::after{content:"";position:absolute;inset:0;background:conic-gradient(from 20deg at 50% 50%,#0000 0 40deg,#fff 41deg,#0000 42deg 130deg,#fff 131deg,#0000 132deg 215deg,#fff 216deg,#0000 217deg 300deg,#fff 301deg,#0000 302deg);animation:fadeIn .6s}#wall.br::after{display:none}`;document.head.appendChild(css);
const _v=VIEWS.story;VIEWS.story=()=>{const t=document.createElement('template');t.innerHTML=_v();t.content.querySelectorAll('.chc').forEach((c,i)=>{if(storyDone(i+1))return;c.classList.add('sil');
  if(i>(ST.story||0)){c.classList.add('lock');c.querySelector('.chi>b').textContent='Bab '+(i+1)+' • ???';c.querySelector('.chi p').textContent='Bos: ???'}});return t.innerHTML};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),_s=startMode;let busyW=false;
startMode=function(g){if(g.mode!=='story')return _s.apply(this,arguments);if(busyW)return;busyW=true;
  (async()=>{const d=document.createElement('div');d.className='gwarp';d.style.setProperty('--gc',g.c);d.innerHTML='<div class="gw1"></div><div class="gw2"></div><b>'+g.n.toUpperCase()+'</b>';document.body.appendChild(d);sfx('suck');sfx('gong');shake(null,true);await wait(1300);
    const w=document.createElement('div');w.id='wall';w.innerHTML='<i></i>'.repeat(40);document.body.appendChild(w);d.remove();sfx('slash');vib(100);await wait(800);
    _s(g);sfx('gong');vib([200,60,200]);shake(null,true);w.classList.add('br');
    w.querySelectorAll('i').forEach((t,k)=>{t.style.transform=`translate(${(k%5-2)*40+Math.random()*60-30}vw,${60+Math.random()*60}vh) rotate(${Math.random()*360-180}deg)`;t.style.opacity=0});
    await wait(1000);w.remove();busyW=false})()}}
render();
;

/* === script@L6334 === */
/* ===== gerbang mata: prolog dan gerbang pertama kali ===== */
{const css=document.createElement('style');css.textContent=`#gc{position:fixed;inset:0;z-index:9600;background:#000;overflow:hidden;display:grid;place-items:center;animation:fadeIn .3s;contain:layout style paint}
#gc .e{position:relative;width:min(78vw,340px);aspect-ratio:1;animation:gcO 1s both}#gc .e i{position:absolute;inset:0;border-radius:50%;border:3px dashed var(--g);animation:spin 6s linear infinite;will-change:transform}
#gc .e i:nth-child(2){inset:11%;border-style:double;border-width:8px;animation-direction:reverse;animation-duration:4s}#gc .e i:nth-child(3){inset:23%;border:0;background:radial-gradient(circle,#000 18%,var(--g) 46%,#000 72%);animation:none}
#gc .e u{position:absolute;left:47%;top:29%;width:6%;height:42%;border-radius:50%;background:#000;box-shadow:0 0 18px var(--g)}
#gc b{position:absolute;top:14%;left:0;right:0;text-align:center;color:#fff;font:900 18px Orbitron,sans-serif;letter-spacing:.15em;text-shadow:0 0 14px var(--g)}
#gc canvas{position:absolute;left:50%;bottom:4%;width:100px;height:120px;margin-left:-50px}#gc.in .e{animation:gcZ 1.3s cubic-bezier(.6,0,1,.6) forwards}#gc.in canvas{transition:transform 1.1s cubic-bezier(.6,0,1,.6),opacity 1.1s;transform:translateY(-38vh) rotate(900deg) scale(0);opacity:0}
@keyframes gcO{from{transform:scale(1,.02);opacity:0}}@keyframes gcZ{to{transform:scale(7) rotate(120deg)}}@keyframes spin{to{transform:rotate(360deg)}}`;document.head.appendChild(css);
window.gateCine=(c,label,pull)=>new Promise(r=>{const d=document.createElement('div');d.id='gc';d.style.setProperty('--g',c);d.innerHTML='<div class="e"><i></i><i></i><i></i><u></u></div><b></b>'+(pull?'<canvas data-rig="player"></canvas>':'');d.querySelector('b').textContent=label;document.body.appendChild(d);if(pull)RIG.scan(d);
  sfx('gong');vib([200,80,300]);setTimeout(()=>{d.classList.add('in');sfx('suck');vib(400)},1900);setTimeout(()=>{d.remove();r()},3200)});
const _b=BIND.gate;let run=false;BIND.gate=()=>{_b&&_b();document.querySelectorAll('#main [data-g]').forEach(b=>{const go=b.onclick;b.onclick=async e=>{const i=b.dataset.g,g=GATES[i];
  if(run)return;const _okG=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isGateUnlocked(+i):true;if(!_okG||ST.hp<20||busy||(ST.seenG||{})[i])return go.call(b,e);
  run=true;await gateCine(g.c,g.n.toUpperCase(),true);ST.seenG=Object.assign({},ST.seenG,{[i]:1});save();run=false;go.call(b,e)}})};render()}
;

/* === script@L6351 === */
/* v4.7 — peringatan bahaya global */
window.dangerAlert=function(label,ms){
  let a=document.getElementById('dangerAl');
  if(!a){a=document.createElement('div');a.id='dangerAl';a.innerHTML='<div class="stripes t"></div><div class="box"><b>⚠ PERINGATAN BAHAYA ⚠</b><small id="dangerLbl">ANOMALI TERDETEKSI</small></div><div class="stripes b"></div>';document.body.appendChild(a)}
  const lb=document.getElementById('dangerLbl');if(lb)lb.textContent=label||'ANOMALI TERDETEKSI';
  a.classList.add('on');
  try{sfx('siren');setTimeout(()=>sfx('n_error'),260);setTimeout(()=>sfx('siren'),620)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{vib&&vib([300,80,300,80,500])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  clearTimeout(window.__dngT);window.__dngT=setTimeout(()=>a.classList.remove('on'),ms||1600);
};
;

/* === script@L6365 === */
(()=>{
RORD.SS=4;RORD['SS+']=5;RORD.SSS=6;
RC.SS='#ff5ec8';RC['SS+']='#ff9d3d';RC.SSS='#ff1e3c';
const I={
 w_gale:{n:'Belati Angin Senja',type:'weapon',r:'B',price:4800,icon:'dagger',stats:{AGI:12,STR:6},fx:{crit:4},eff:'Peluang kritis +4%.',desc:'Ringan seperti angin sore. Cocok untuk kombo cepat.'},
 w_ember:{n:'Pedang Bara Barzul',type:'weapon',r:'A',price:15500,icon:'sword',stats:{STR:22,INT:6},fx:{dmg:6},eff:'Semua damage +6%.',desc:'Bilahnya selalu hangat, bekas api Raja Iblis.'},
 w_moon:{n:'Katana Bulan Sabit',type:'weapon',r:'A',price:16500,icon:'sword',stats:{AGI:20,STR:14},fx:{crit:8},eff:'Peluang kritis +8%.',desc:'Tebasannya setipis cahaya bulan.'},
 w_void:{n:'Belati Kekosongan',type:'weapon',r:'S',price:42000,icon:'dagger',stats:{STR:30,AGI:24,PER:8},fx:{dmg:10,crit:5},eff:'Damage +10%, kritis +5%.',desc:'Memotong ruang di sekitar targetnya.',stock:2},
 a_shade:{n:'Zirah Bayangan Pemburu',type:'armor',slot:'armor',r:'B',price:5200,icon:'armor',stats:{VIT:12,AGI:3},fx:{hp:60},eff:'Max HP +60.',desc:'Zirah ringan yang menyatu dengan bayangan.'},
 a_ice:{n:'Zirah Beku Raja Es',type:'armor',slot:'armor',r:'A',price:14800,icon:'armor',stats:{VIT:20,INT:4},fx:{hp:140},eff:'Max HP +140.',desc:'Tidak pernah mencair, bahkan di Gerbang Karmin.'},
 a_dragon:{n:'Zirah Sisik Naga',type:'armor',slot:'armor',r:'S',price:39000,icon:'armor',stats:{VIT:32,STR:12},fx:{hp:320,dmg:5},eff:'Max HP +320, damage +5%.',desc:'Dirangkai dari sisik naga yang gugur.',stock:2},
 r_flare:{n:'Cincin Api Kecil',type:'acc',slot:'ring',r:'B',price:4300,icon:'ring',stats:{STR:8},fx:{dmg:3},eff:'Damage +3%.',desc:'Cincin hangat yang menyala saat bertarung.'},
 r_hblood:{n:'Cincin Darah Hunter',type:'acc',slot:'ring',r:'A',price:12800,icon:'ring',stats:{STR:9,VIT:6},fx:{hp:90},eff:'Max HP +90.',desc:'Dipakai hunter yang selamat dari tiga raid.'},
 r_sovereign:{n:'Cincin Penguasa Gerbang',type:'acc',slot:'ring',r:'S',price:40000,icon:'ring',stats:{STR:14,INT:14},fx:{dmg:8,mp:60},eff:'Damage +8%, Max MP +60.',desc:'Cincin pengikat para penjaga gerbang.',stock:2},
 n_amulet:{n:'Kalung Penjaga Malam',type:'acc',slot:'neck',r:'B',price:4900,icon:'necklace',stats:{VIT:8},fx:{hp:50},eff:'Max HP +50.',desc:'Liontin kecil yang berdenyut pelan.'},
 n_fang:{n:'Kalung Taring Naga',type:'acc',slot:'neck',r:'S',price:38000,icon:'necklace',stats:{STR:16,AGI:12},fx:{crit:6},eff:'Peluang kritis +6%.',desc:'Taring naga yang diikat benang perak.',stock:2},
 n_ash:{n:'Syal Abu Menara',type:'acc',slot:'neck',r:'A',price:11500,icon:'scarf',stats:{AGI:12},fx:{crit:3},eff:'Peluang kritis +3%.',desc:'Syal tebal bernoda abu dari puncak menara.',vis:{acc:{scarf:'#5a5a66'}}},
 e_moon:{n:'Anting Bulan Perak',type:'acc',slot:'ear',r:'B',price:4400,icon:'ear',stats:{INT:6,PER:6},fx:{mp:40},eff:'Max MP +40.',desc:'Berkilau tiap bulan purnama.'},
 g_iron:{n:'Sarung Tangan Baja Hitam',type:'armor',slot:'hands',r:'A',price:12500,icon:'glove',stats:{STR:10,VIT:6},fx:{dmg:4},eff:'Damage +4%.',desc:'Berat, tapi pukulannya terasa dua kali lipat.'},
 f_wind:{n:'Sepatu Langkah Angin',type:'armor',slot:'feet',r:'B',price:4700,icon:'boot',stats:{AGI:12},fx:{crit:2},eff:'Peluang kritis +2%.',desc:'Langkah ringan tanpa suara.'},
 p_hp2:{n:'Ramuan HP Besar',type:'potion',r:'B',price:450,icon:'potion',col:'#ff4d6a',use:{hp:420},eff:'Memulihkan 420 HP.',desc:'Ramuan merah pekat.'},
 p_mp2:{n:'Ramuan MP Besar',type:'potion',r:'B',price:450,icon:'potion',col:'#4fc3ff',use:{mp:180},eff:'Memulihkan 180 MP.',desc:'Ramuan biru jernih.'},
 p_sta:{n:'Tonik Energi',type:'potion',r:'B',price:800,icon:'potion',col:'#46f0a0',use:{sta:50},eff:'Memulihkan 50 energi gerbang.',desc:'Rasa mint yang menyegarkan.'},
 p_rage:{n:'Ramuan Amarah Gerbang',type:'potion',r:'A',price:3200,icon:'potion',col:'#ff6a3a',use:{buff:{dur:600,v:{dmg:20}}},eff:'Damage +20% selama 10 menit.',desc:'Membakar urat nadi sampai tangan gemetar.'},
 p_guard:{n:'Ramuan Perisai Kelam',type:'potion',r:'A',price:3400,icon:'potion',col:'#8a5cff',use:{buff:{dur:600,v:{hp:200}}},eff:'Max HP +200 selama 10 menit.',desc:'Lapisan bayangan menebal di kulit.'},
 p_titan:{n:'Elixir Titan',type:'potion',r:'S',price:15000,icon:'potion',col:'#ffcc33',use:{hp:999,buff:{dur:900,v:{dmg:30,crit:10}}},eff:'Pulih penuh HP, damage +30% dan kritis +10% selama 15 menit.',desc:'Hanya dibuat oleh alkemis Asosiasi.',stock:3},
 x_sweep:{n:'Tiket Sapu',type:'special',r:'B',price:2500,icon:'key',eff:'Dipakai otomatis saat SAPU gerbang (hemat stamina).',desc:'Tiket untuk menyapu gerbang yang sudah dibersihkan.'},
 s_fox:{n:'Segel: Rubah Cahaya Bulan',type:'special',r:'B',price:9000,icon:'paw',use:{pet:'pet_fox'},eff:'Membuka pet Rubah Cahaya Bulan.',desc:'Bulu peraknya menyala di kegelapan.',stock:1},
 s_golem:{n:'Segel: Golem Batu Hitam',type:'special',r:'A',price:20000,icon:'paw',use:{pet:'pet_golem'},eff:'Membuka pet Golem Batu Hitam.',desc:'Penjaga setia dari gua tertua.',stock:1},
 // LIMITED
 w_ss:{lim:1,n:'Pedang Gerhana Kelam',type:'weapon',r:'SS',price:90000,icon:'sword',stats:{STR:48,AGI:30,PER:14},fx:{dmg:12,crit:8},eff:'Damage +12%, kritis +8%.',desc:'Ditempa saat gerhana total. Edisi terbatas.'},
 a_ss:{lim:1,n:'Zirah Gerhana',type:'armor',slot:'armor',r:'SS',price:85000,icon:'armor',stats:{VIT:44,STR:16},fx:{hp:500,dmg:6},eff:'Max HP +500, damage +6%.',desc:'Zirah gelap yang berdenyut mengikuti napas pemakainya.'},
 r_ss:{lim:1,n:'Cincin Taring Bayangan',type:'acc',slot:'ring',r:'SS',price:80000,icon:'ring',stats:{STR:20,AGI:20},fx:{crit:10,dmg:6},eff:'Kritis +10%, damage +6%.',desc:'Taring bayangan yang diikat menjadi cincin.'},
 s_lynx:{lim:1,n:'Segel: Lynx Bayangan',type:'special',r:'SS',price:80000,icon:'paw',use:{pet:'pet_lynx'},eff:'Membuka pet Lynx Bayangan.',desc:'Pemburu senyap dari dimensi kelam.'},
 w_sp:{lim:1,n:'Kamishvar, Murka Naga Hitam',type:'weapon',r:'SS+',price:180000,icon:'dagger',stats:{STR:70,AGI:42,PER:22},fx:{dmg:20,crit:12},eff:'Damage +20%, kritis +12%.',desc:'Sepasang taring naga hitam yang memburu darah.'},
 n_sp:{lim:1,n:'Kalung Sang Raja Es',type:'acc',slot:'neck',r:'SS+',price:170000,icon:'necklace',stats:{INT:30,VIT:30},fx:{hp:900,mp:120},eff:'Max HP +900, Max MP +120.',desc:'Kristal es abadi dari singgasana raja.'},
 c_sp:{lim:1,n:'Jubah Langit Retak',type:'armor',slot:'cape',r:'SS+',price:170000,icon:'cape',stats:{AGI:34,VIT:26},fx:{dmg:10,crit:6},eff:'Damage +10%, kritis +6%.',desc:'Dijahit dari serpihan langit yang retak.'},
 s_phoenix:{lim:1,n:'Segel: Phoenix Karmin',type:'special',r:'SS+',price:160000,icon:'paw',use:{pet:'pet_phoenix'},eff:'Membuka pet Phoenix Karmin.',desc:'Api yang tidak pernah padam.'},
 w_sss:{lim:1,n:'Noctis, Pedang Penjaga Malam',type:'weapon',r:'SSS',price:400000,icon:'sword',stats:{STR:110,AGI:70,PER:40,INT:40},fx:{dmg:35,crit:18,hp:600},eff:'Damage +35%, kritis +18%, Max HP +600.',desc:'Pedang pertama dan terakhir sang Penjaga Malam.'},
 a_sss:{lim:1,n:'Zirah Raja Bayangan',type:'armor',slot:'armor',r:'SSS',price:380000,icon:'armor',stats:{VIT:90,STR:40},fx:{hp:1500,dmg:12},eff:'Max HP +1.500, damage +12%.',desc:'Zirah yang ditempa dari bayangan seratus raja.'},
 r_sss:{lim:1,n:'Cincin Raja Iblis',type:'acc',slot:'ring',r:'SSS',price:360000,icon:'ring',stats:{INT:50,STR:40},fx:{dmg:15,mp:300},eff:'Damage +15%, Max MP +300.',desc:'Cincin milik penguasa iblis pertama.'},
 s_noct:{lim:1,n:'Segel: Nocturne, Naga Malam',type:'special',r:'SSS',price:350000,icon:'paw',use:{pet:'pet_noct'},eff:'Membuka pet Nocturne.',desc:'Naga malam yang hanya patuh pada Pewaris.'}
};
Object.assign(ITEMS,I);
ITEMS.r_demon.icon='necklace';ITEMS.r_demon.slot='neck';ITEMS.r_demon.desc='Kalung ratu iblis dari Kastil Iblis lantai 76.';
ITEMS.n_scarf.icon='scarf';ITEMS.n_red.icon='scarf';
if(ST.eq.ring1==='r_demon')ST.eq.ring1=null;if(ST.eq.ring2==='r_demon')ST.eq.ring2=null;
const normal=Object.keys(I).filter(k=>!I[k].lim);normal.forEach(k=>{if(!SHOP_ORDER.includes(k))SHOP_ORDER.push(k)});
['w_gale','w_ember','a_ice','r_blood','p_rage','s_fox','s_golem','w_void','a_dragon','p_titan','n_fang','r_sovereign'].forEach(k=>NEW_ITEMS.push(k));
Object.assign(PETS,{
 pet_fox:{n:['Rubah Bulan Kecil','Rubah Bulan Perak','Rubah Sembilan Ekor','Rubah Bulan Agung'],r:'B',st:{AGI:4,PER:3},fx:{crit:3},eff:'Peluang kritis +3%.',col:'#cfe9ff'},
 pet_golem:{n:['Golem Batu Kecil','Golem Obsidian','Golem Magma','Golem Raja Gunung'],r:'A',st:{VIT:7,STR:3},fx:{hp:120},eff:'Max HP +120.',col:'#a8b3c7'},
 pet_lynx:{lim:1,n:['Lynx Bayangan','Lynx Kabut','Lynx Malam','Lynx Raja Senyap'],r:'SS',st:{AGI:9,PER:7,STR:4},fx:{crit:8},eff:'Peluang kritis +8%.',col:'#ff5ec8'},
 pet_phoenix:{lim:1,n:['Anak Phoenix','Phoenix Bara','Phoenix Karmin','Phoenix Abadi'],r:'SS+',st:{INT:10,STR:8,VIT:6},fx:{dmg:10,hp:300},eff:'Damage +10%, Max HP +300.',col:'#ff9d3d',fly:1},
 pet_noct:{lim:1,n:['Nocturne Muda','Nocturne Kelam','Nocturne Raja','Nocturne Penjaga Malam'],r:'SSS',st:{STR:14,AGI:12,INT:12,VIT:10},fx:{dmg:18,crit:8,hp:600},eff:'Damage +18%, kritis +8%, Max HP +600.',col:'#ff1e3c',fly:1}
});
try{const D=RIG.DEFS;const al=(a,b)=>{if(D[b]&&!D[a])D[a]=D[b]};
 al('pet_fox','pet_wolf');al('pet_golem','pet_ant');al('pet_lynx','pet_wolf');al('pet_phoenix','pet_drake');al('pet_noct','pet_drake');
 al('sh_goblin','goblin');al('sh_wolf','wolf');al('sh_viper','kasaka');al('sh_orc','orc');al('sh_baran','baran');al('sh_frost','frost');
 al('sh_ss','sh_igris');al('sh_sp','sh_tank');al('sh_sss','sh_beru')}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e))}
Object.assign(SHADOWS,{
 sh_goblin:{n:'Goblin Kelam',r:'C',icon:'ghost',pow:28},
 sh_wolf:{n:'Serigala Besi Kelam',r:'B',icon:'shadow',pow:75},
 sh_viper:{n:'Vipera Kelam',r:'B',icon:'shadow',pow:95},
 sh_orc:{n:'Orc Bertaring Kelam',r:'A',icon:'skull',pow:200},
 sh_baran:{n:'Iblis Abu Kelam',r:'A',icon:'skull',pow:230},
 sh_frost:{n:'Raksasa Es Kelam',r:'A',icon:'knight',pow:250},
 sh_ss:{lim:1,n:'Vargo, Pembelah Langit',r:'SS',icon:'knight',pow:1100},
 sh_sp:{lim:1,n:'Baja, Benteng Abadi',r:'SS+',icon:'shadow',pow:1700},
 sh_sss:{lim:1,n:'Noctis, Raja Bayangan',r:'SSS',icon:'knight',pow:3200}
});
try{const sq={sh_goblin:['a1','a2'],sh_wolf:['a1','a3'],sh_viper:['a2','skill'],sh_orc:['a1','heavy'],sh_baran:['skill','a4'],sh_frost:['heavy','a1'],sh_ss:['a3','a4','a4'],sh_sp:['heavy','a4'],sh_sss:['a1','a2','a3','a4','skill']};Object.assign(SHSEQ,sq);
 const cl={sh_goblin:'#7dff5a',sh_wolf:'#8a5cff',sh_viper:'#5affc8',sh_orc:'#ff5a2a',sh_baran:'#ff7a2a',sh_frost:'#bfeaff',sh_ss:'#ff5ec8',sh_sp:'#ff9d3d',sh_sss:'#ff1e3c'};if(typeof SHCOL!=='undefined')Object.assign(SHCOL,cl)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
POOL.C.push('sh_goblin','p_hp2','p_mp2');POOL.B.push('sh_wolf','sh_viper','w_gale','a_shade','r_flare','n_amulet','e_moon','f_wind','p_sta','s_fox');
POOL.A.push('sh_orc','sh_baran','sh_frost','w_ember','w_moon','a_ice','r_hblood','g_iron','n_ash','p_rage','p_guard','s_golem');POOL.S.push('w_void','a_dragon','r_sovereign','n_fang','p_titan');
window.LPOOL={SSS:['w_sss','a_sss','r_sss','s_noct','sh_sss'],'SS+':['w_sp','n_sp','c_sp','s_phoenix','sh_sp'],SS:['w_ss','a_ss','r_ss','s_lynx','sh_ss'],S:['w_void','a_dragon','r_sovereign','n_fang','p_titan'],A:['w_ember','w_moon','a_ice','r_hblood','sh_orc','s_golem'],B:['p_rage','x_sweep','p_full','m_shess','s_fox']};
window.rollLim=function(){ST.lp=(ST.lp||0)+1;const p=ST.pS=ST.pS||{sss:0,sp:0,ss:0};p.sss++;p.sp++;p.ss++;
 const left=r=>(LPOOL[r]||[]).some(id=>!(ST.got&&ST.got[id]));let r='B';
 if(p.sss>=300&&left('SSS'))r='SSS';else if(p.sp>=100&&left('SS+'))r='SS+';else if(p.ss>=30)r='SS';
 else{const x=Math.random()*100;let a=0;for(const [k,q] of [['SSS',.05],['SS+',.5],['SS',2.5],['S',12],['A',30],['B',54.95]]){a+=q;if(x<a){r=k;break}}}
 if(r==='SSS')p.sss=0;if(r==='SS+'||r==='SSS')p.sp=0;if(r==='SS'||r==='SS+'||r==='SSS')p.ss=0;return r};
window.pickLim=function(r){ST.got=ST.got||{};const order=['SSS','SS+','SS','S','A','B'];let i=order.indexOf(r);for(;i<order.length;i++){const rk=order[i],pool=LPOOL[rk];let c=pool;if(rk==='SSS'||rk==='SS+')c=pool.filter(id=>!ST.got[id]);if(c.length){const id=c[Math.floor(Math.random()*c.length)];if(rk==='SSS'||rk==='SS+')ST.got[id]=1;return {r:rk,id}}}return {r:'B',id:'p_full'}};
window.pullLim=function(n){if(G.running)return;const q=gachaQuote(n,true);
 if(ST.gem<q.gemCost){notify('error','GEM TIDAK CUKUP','Butuh '+fmt(q.gemCost)+' Gem'+(q.useTk?' (selain '+q.useTk+' Tiket)':'')+'.');sfx('denied');return}
 const msg=q.useTk&&q.gemCost?`Gunakan <b style="color:#ffcc33">${q.useTk} Tiket</b> + <b style="color:#ff5ec8">${fmt(q.gemCost)} Gem</b>`:q.useTk?`Gunakan <b style="color:#ffcc33">${q.useTk} Tiket Panggilan</b>`:`Gunakan <b style="color:#ff5ec8">${fmt(q.gemCost)} Gem</b>`;
 confirmBox('GERBANG TERLARANG',`${msg} untuk memanggil <b>x${n}</b> (Edisi Terbatas)?`,()=>{G.lim=true;runGacha(n,q.gemCost,q.useTk)},'PANGGIL')};
{const _vg=VIEWS.gacha,_bg=BIND.gacha;
 VIEWS.gacha=()=>{const qL1=gachaQuote(1,true),qL10=gachaQuote(10,true);const L=`<div class="limHd">— MESIN BARU: EDISI TERBATAS —</div><div class="gbanner lim"><div class="ttl">GERBANG TERLARANG<small>Rate up: Noctis • Kamishvar • Nocturne • Pasukan, senjata & pet limited</small></div><div class="ring r1"></div><div class="ring r2"></div><div class="core"></div></div>
 <div class="limRates"><div><span class="rk rk-SSS">SSS</span><br>0,05%</div><div><span class="rk rk-SS+">SS+</span><br>0,5%</div><div><span class="rk rk-SS">SS</span><br>2,5%</div><div><span class="rk rk-S">S</span><br>12%</div><div><span class="rk rk-A">A</span><br>30%</div><div><span class="rk rk-B">B</span><br>55%</div></div>
 <p class="muted" style="font-size:12px">Pity: SS dijamin tiap 30 (${(ST.pS||{}).ss||0}/30) • SS+ tiap 100 (${(ST.pS||{}).sp||0}/100) • SSS tiap 300 (${(ST.pS||{}).sss||0}/300). Tiap item SSS hanya bisa didapat sekali seumur akun. Tiket dipakai duluan sebelum Gem.</p>
 <div class="row" style="margin:10px 0 18px;justify-content:center;flex-wrap:wrap"><button class="btn" id="gL1">LIMITED x1 • ${qL1.label}</button><button class="btn gold" id="gL10">LIMITED x10 • ${qL10.label}</button></div>`;
 return _vg().replace('<div class="gbanner">',L+'<div class="limHd">— MESIN BIASA —</div><div class="gbanner">')};
 BIND.gacha=()=>{_bg();const a=$('#gL1'),b=$('#gL10');if(a)a.onclick=()=>pullLim(1);if(b)b.onclick=()=>pullLim(10)}}
// ===== batas harian, cooldown, sapu =====
const SWEEP_STA=20;
function dayReset(){if(ST.dayK!==todayK()){ST.dayK=todayK();ST.att={};ST.sw={}}ST.att=ST.att||{};ST.sw=ST.sw||{}}
const cdKey=k=>Math.max(0,Math.ceil(((((ST.cds||{})[k])||0)-Date.now())/1000));
const keyOf=g=>g.mode==='story'?'s:'+g.n:'g:'+(g.gi!=null?g.gi:GATES.indexOf(g));
const _eg=enterGate;

// ===== SISTEM TINGKAT GERBANG (10 tingkat/gerbang) + DUNGEON BREAK =====
const FK=['goblin','wolf','kasaka','orc','baran','frost','antqueen'];
const KR_FK=[0,1,2,3,4,5,6],MN_FK=[0,1,2,3,4,5,6];
const KR_N=['Goblin Pencuri','Anak Serigala Besi','Ular Pasir','Orc Prajurit','Imp Api','Roh Es','Semut Pekerja'];
const MN_N=['Goblin Dukun Bara','Serigala Kabut Gua','Vipera Muda Bermata Dua','Orc Perisai Tulang','Iblis Penjaga Abu','Ksatria Es yang Membeku','Ratu Kawanan Muda'];
window.tierKinds=t=>t<=3?['k','k','m']:t<=6?['k','k','k','m']:t<=9?['k','k','m','m']:['m','m','B'];
window.tierCost=t=>Math.round(6+t*1.6);
window.tierRew=t=>(1+(t-1)*.3)*(t===10?1.5:1);
window.tierAffix=t=>t>=10?'Racun • Regenerasi • Batas waktu • Amukan':t>=7?'Regenerasi musuh • Batas waktu':t>=4?'Lantai racun':'Standar';
const SURGE=[{s:1,r:1,n:''},{s:1.5,r:2,n:'LONJAKAN MANA I'},{s:2,r:2.5,n:'LONJAKAN MANA II'},{s:3,r:4,n:'LONJAKAN MANA III'}];
function tierAff(t){return {poison:(t>=4&&t<=6)||t>=10,regen:t>=7,timer:0,enrage:t>=10}}
const RB=[1,4,8,12,16,20,25],HG=[1,1.25,1.45,1.65,1.85,2.05,2.25],BL=[70,100,125,150,175,200,225];
const refSTR=L=>14+3.8*L,pBR=L=>10+1.7*refSTR(L),dpsR=L=>pBR(L)*10,refHpR=L=>460+74*L;
window.recL=(gi,t)=>RB[gi]+(t-1)*.35;
function buildPlan(g){const t=g.tier||1,gi=g.gi,mode=g.mode||'gate';B.towerTimer=false;let kinds,aff={},L=1,hg=1,lossT=.5,ttk={k:7,m:20,B:45,E:60,T:40};
 if(mode==='break'){kinds=['k','k','k','k','k','E'];aff={city:true};L=RB[gi]+2;hg=HG[gi]*1.2*(g.hpK||1);lossT=BL[gi]*1.3/100;ttk={k:8,E:60}}
 else if(mode==='gate'){kinds=tierKinds(t);aff=tierAff(t);L=recL(gi,t);hg=HG[gi]*Math.pow(1.06,t-1);lossT=BL[gi]*(1+.12*(t-1))/100}
 else if(mode==='story'){let ci=0;try{ci=Math.max(0,CH.findIndex(c=>c.n===g.n))}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}const ch=ci+1;let lv=1;try{lv=CH[ci].lv}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}kinds=ch<=2?['k','B']:ch<=5?['k','k','B']:['k','m','B'];aff={poison:ch>=5&&ch<8,regen:ch>=7,timer:0,enrage:ch>=8};L=lv+1;hg=1.1*(g.hpK||1);lossT=(50+ch*8)/100;ttk={k:7,m:20,B:40}}
 else if(mode==='tower'){const f=+((g.n.match(/Lantai (\d+)/)||[0,1])[1]);const isB=f%10===0||f===99;kinds=f===99||f===100?['B']:isB?['k','k','B']:['T'];const a2=f%5;aff={poison:a2===1&&f>10,regen:a2===2&&f>10,timer:0,enrage:a2===4&&f>30};L=Math.min(40,1+f*.33);hg=f===100?3.85:f===99?3.1:(1+f*.016)*Math.min(2.8,g.hpK||1);lossT=Math.min(1.45,(40+f*.6)/100*Math.pow(Math.min(2.5,g.hpK||1),.35));ttk={k:8,B:f>=99?70:55,T:32};B.towerTimer=(a2===3&&f>20)}
 else kinds=['B'];
 let lv=0;const r=(ST.set&&ST.set.surgeEv===false)?1:Math.random();
 if(mode==='break'){lv=r<.08?2:r<.28?1:0}else if(mode==='gate'){lv=(r<.02&&t>=5)?3:r<.07?2:r<.19?1:0}else if(mode==='story'||mode==='tower'){lv=r<.03?2:r<.1?1:0}
 const sg=SURGE[lv];B.surge=lv>0;B.surgeLv=lv;B.surgeR=sg.r;
 const rel={k:.7,m:1,B:1.3,E:1.3,T:1};let ki=0,mi=0,den=0,secs=0;
 const base=kinds.map(k=>{const tt=(ttk[k]||30)*hg;den+=tt/2.2*.5*rel[k];secs+=tt;return {k,tt}});
 const dA=pBase()*62*pSpd()*(1+fxSum('dmg')/100),dpsEff=Math.pow(dpsR(L),.6)*Math.pow(dA,.4),hEff=Math.pow(refHpR(L),.6)*Math.pow(maxHp(),.4);
 const hit0=lossT*hEff/Math.max(1,den);
 B.plan=base.map(({k,tt})=>{const fk=k==='k'?'kr_'+gi:k==='m'?'mn_'+gi:k==='E'?'el_'+gi:((g.fk&&mode!=='gate'&&mode!=='break'&&!/^bs_/.test(g.fk))?g.fk:'bs_'+gi);
  const bn=mode==='gate'&&t===10?g.boss+' (Boss Dungeon)':k==='E'?g.boss+' (Elite)':g.boss;
  const name=k==='k'?(mode==='gate'||mode==='break'?KR_N[KR_FK[gi]]:'Pengawal '+KR_N[KR_FK[gi]])+' '+(++ki):k==='m'?MN_N[MN_FK[gi]]+(kinds.filter(x=>x==='m').length>1?' '+(++mi):''):bn;
  const fdr=Math.pow(((FD[fk]||{atk:30}).atk||30)/30,.4);
  return {k,fk,name,hp:Math.max(300,Math.round(dpsR(L)*tt*sg.s)),hit:Math.max(2,hit0*rel[k]*fdr*(1+(sg.s-1)*.7))}});
 if(window.NOCTIS_V516&&window.NOCTIS_V516.onPlanBuilt){try{window.NOCTIS_V516.onPlanBuilt(B.plan,g)}catch(e){}}
 if(mode==='gate'&&t>=7)aff.timer=Math.max(240,Math.round(secs*1.8));
 if(mode==='story'&&ci8(g))aff.timer=Math.max(300,Math.round(secs*2));
 if(mode==='tower'&&B.towerTimer)aff.timer=Math.max(200,Math.round(secs*2));
 B.aff=aff;B.planSecs=secs;
 if(lv>0){try{dangerAlert(sg.n+' — STAT x'+sg.s+' • HADIAH x'+sg.r,2400)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}
function ci8(g){try{return CH.findIndex(c=>c.n===g.n)===7}catch(e){return false}}
function spawnWave(i,first){const w=B.plan[i],F=B.F;B.wi=i;B.wave=w.k==='k'?0:2;
 if(B.fk!==w.fk){B.fk=w.fk;B.fd=FD[w.fk];try{RIG.mount(F.cv,w.fk,{flip:true});RIG.act(F.cv,'hide');if(typeof btLayout==='function')btLayout()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
 F.max=F.hp=w.hp;F.k=w.k;F.state='idle';F.heavy=false;F.enr=false;F.stun=0;B.hitBase=w.hit;B.eK=1;B.pend=null;try{const _s=(window.RSCALE||{})[w.k]||1,rm=F.cv._rig;if(rm){rm.o.zoom=_s;rm.sc=null}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 try{bq('btF').className='bch';bq('bfSt').textContent='';bq('bfN').textContent=w.name+' ('+(i+1)+'/'+B.plan.length+')';if(F.home!=null)F.x=F.home}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 if(window.NOCTIS_V516&&window.NOCTIS_V516.onWaveSpawned){try{window.NOCTIS_V516.onWaveSpawned(i,w)}catch(e){}}
 if(i===B.plan.length-1&&window.NOCTIS&&NOCTIS.combat&&NOCTIS.combat.restorePendingWaveObjects)NOCTIS.combat.restorePendingWaveObjects(i);
}
enterGate=function(g){dayReset();
 const was=B.on;_eg(g);
 if(!was&&B.on&&B.g===g){B.surge=false;B.surgeR=1;B.surgeLv=0;B.plan=null;B.wi=0;B.wave=2;B.fd1=0;B.hn=0;B.revUsed=0;B.city=100;B.afxN=-1;B.afxS=-1;B.tm0=null;B.aff=null;B.hitBase=null;B.eK=1;
  PL.lines=[];PL.cnt={};PL.hits=0;PL.crits=0;PL.saved=0;PL.heal=0;if(window.plogDraw)plogDraw();B.bossHp=B.F.max;B.gs0=B.gscale;
  if(!g.mode||['break','story','tower'].includes(g.mode)){buildPlan(g);spawnWave(0,true)}else if(g.mode==='raid'){B.aff={enrage:true}}}};
const _vic=victory;
victory=function(){if(B.over)return;
 if(B.plan&&B.wi<B.plan.length-1&&B.F.hp<=0){killHeal();B.over=true;B.lock=true;B.pend=null;B.gen++;const F=B.F,done=B.wi,nx=B.plan[done+1];
  try{RIG.act(F.cv,'die');spark(F.x,fcy(),B.fd.col,30,10,1.2);sfx('eDie');quake(8,400)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{sys((B.plan[done].k==='k'?'Kroco tumbang. ':'Mini boss tumbang. ')+'Berikutnya: '+nx.name,2200)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  setTimeout(()=>{if(!B.on)return;spawnWave(done+1);
   try{RIG.act(F.cv,'hide');setTimeout(()=>RIG.act(F.cv,'rise',1.5),60);ring(F.x,B.GY,10,F.w*.7,B.fd.col,900);quake(nx.k==='k'?4:8,500);sfx('crack');if(nx.k!=='k')big(nx.name.toUpperCase()+'<small>'+(nx.k==='m'?'MINI BOSS':nx.k==='E'?'ELITE BOSS':'BOSS DUNGEON')+'</small>','#fff',B.fd.col)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
   B.over=false;B.lock=false;F.next=B.now+2000},1700);return}
 killHeal();_vic()};
const _btl2=btLoop;btLoop=function(ts){_btl2(ts);if(!B.on||B.over||!B.started||!B.aff||!B.g)return;const A=B.aff,sec=Math.floor(B.now/1000);
 if(sec!==B.afxS){B.afxS=sec;const F=B.F,el=bq('bfSt');
  if(A.city&&B.plan){const alive=B.plan.length-B.wi;B.city-=alive*.12;if(B.city<=0){B.city=0;try{sys('Kota hancur!',2500)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}defeat();return}}
  if(sec>0&&sec%3===0){if(A.poison){const d=Math.max(1,Math.round(maxHp()*.005));if(ST.hp>d+1){ST.hp-=d;try{num('-'+d,B.P.x,pcy()-B.P.h*.2,'p')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}
   if(A.regen&&F.hp>0&&F.hp<F.max){F.hp=Math.min(F.max,F.hp+Math.round(F.max*.005))}}
  if(A.enrage&&sec>0&&sec%10===0)B.eK=(B.eK||1)*1.02;
  if(A.timer){const left=Math.max(0,A.timer-sec);if(el&&!F.enr)el.textContent='WAKTU '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left<=0){try{sys('Waktu habis!',2500)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}defeat();return}}
  else if(A.city&&el&&!F.enr)el.textContent='KOTA '+Math.round(B.city)+'%'}};
/* closeBattle: patch zoom sudah dilebur ke definisi utama */
const _rl2=rollLoot;rollLoot=function(gi,grade){const R=_rl2(gi,grade);const g=B.g;if(g&&g.tier){ST.gt=ST.gt||{};ST.gs=ST.gs||{};const t=g.tier,key=gi+':'+t,first=t>(ST.gt[gi]||0);const ord='CBAS';if(!ST.gs[key]||ord.indexOf(grade)>ord.indexOf(ST.gs[key]))ST.gs[key]=grade;
  if(first){ST.gt[gi]=t;if(ST.prog&&Array.isArray(ST.prog.gateMax))ST.prog.gateMax[gi]=Math.max(ST.prog.gateMax[gi]||0,t);if(t===10)ST.fclear[gi]=1;const gm=40+t*15;addGem(gm);if(t===3||t===6||t===9){const sb=t===3?30:t===6?45:60;const before=ST.sta||0;ST.sta=Math.min(staMax(),before+sb);R.L.push({ic:'bolt',n:'Bonus Stamina',v:'+'+(ST.sta-before),r:'B',c:'#46f0a0'})}if(t===10){addItem('x_sweep',3);R.L.push({ic:'key',n:'Tiket Sapu',v:'x3',r:'B',c:RC.B})}R.L.push({ic:'gem',n:'Gem (Tamat Tingkat '+t+')',v:'+'+gm,r:'A',c:'#7fd3ff'});
   setTimeout(()=>notify('quest','TINGKAT '+t+' TAMAT',GATES[gi].n+(t===5?' • Kunci Tingkat 6 terbuka!':t<10?' • Tingkat '+(t+1)+' terbuka.':' • Bab '+(gi+1)+' terbuka di CERITA!')),900)}}
 return R};
// ----- UI tingkat -----
const sheet2=id=>{let e=document.getElementById(id);if(e)e.remove();e=document.createElement('div');e.id=id;e.className='shSheet';document.body.appendChild(e);return e};
window.openTierSheet=function(gi,mode){const g=GATES[gi];ST.gt=ST.gt||{};ST.gs=ST.gs||{};
 if(window.NOCTIS&&NOCTIS.prog&&!NOCTIS.prog.isGateUnlocked(gi)){notify('warn','SYARAT '+g.n.toUpperCase(),NOCTIS.prog.getGateReqs(gi).filter(r=>!r.done).map(r=>r.label).join(' • '));sfx('denied');return}
 const e=sheet2('tierSheet');
 const draw=()=>{const cl=Math.max(ST.gt[gi]||0,(ST.prog&&ST.prog.gateMax&&ST.prog.gateMax[gi])||0);ST.gt[gi]=cl;e.innerHTML=`<div class="bd"></div><div class="bx" style="--rc:${g.c}"><div class="hd"><div class="ic">${ico('gem',g.c)}</div><div><b>${g.n}</b> <span class="rk" style="color:${g.c}">${g.r==='R'?'MERAH':g.r+'-RANK'}</span><div class="muted" style="font-size:12px">Boss: ${g.boss} • Tamat ${cl}/10 • ⚡ Energi <b id="tsEn">${Math.floor(ST.sta)}</b>/${staMax()}</div></div></div>
 <div class="muted" style="font-size:12px;margin-bottom:6px">${mode==='sweep'?'SAPU: ulangi tingkat yang sudah tamat dengan 50% hadiah.':'Pilih tingkat. Tingkat baru terbuka setelah tingkat sebelumnya tamat.'}</div>
 ${Array.from({length:10},(_,i)=>{const t=i+1,_tr=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isTierUnlocked(gi,t):{ok:t<=cl+1,why:''},open=_tr.ok,done=t<=cl,k=tierKinds(t),txt=k.map(x=>x==='k'?'Kroco':x==='m'?'Mini Boss':'BOSS').join(' + '),cost=tierCost(t),sc=Math.ceil(cost/2),gr=ST.gs[gi+':'+t];
  const gold=Math.round(g.g*tierRew(t)),ex=Math.round(g.x*tierRew(t));
  const _chM=window.NOCTIS&&NOCTIS.prog&&NOCTIS.prog.CHAPTERS?NOCTIS.prog.CHAPTERS[gi]:null;
  const _tLbl=t===10?('BOSS: '+(_chM?_chM.bossTk10:g.boss)):t===5?('ELITE: '+(_chM?_chM.eliteTk5:MN_N[gi])):'Tingkat '+t;
  return `<div class="tr2 ${open?'':'lk'} ${t===10?'bs':''}"><div class="n">${t}</div><div class="m"><b>${_tLbl}</b>${gr?` <span class="gr">${gr}</span>`:''}<small>${txt} • Lv rek. ${Math.round(recL(gi,t))}</small><small>${fmt(gold)} G • ${fmt(ex)} EXP • ${tierAffix(t)}${t===5?' • Drop Serpihan Bara':''}</small></div>
  <div class="b">${mode==='sweep'?(done?`<button class="btn sm" data-sw2="${t}">SAPU ⚡${sc}</button>`:'<span class="muted">—</span>'):(open?`<button class="btn sm ${t===10||(gi===0&&t===1&&cl===0)?'gold':''}" data-go="${t}">SERBU ⚡${cost}</button>`:`<span class="muted" style="font-size:10px" title="${_tr.why}">🔒 ${t===6?'ELITE 5':'TK '+(t-1)}</span>`)}</div></div>`}).join('')}
 <div class="ab"><button class="btn sm" id="tsMode">${mode==='sweep'?'MODE SERBU':'MODE SAPU'}</button><button class="btn sm" id="tsX">TUTUP</button></div></div>`;
  e.querySelector('.bd').onclick=()=>e.remove();e.querySelector('#tsX').onclick=()=>e.remove();e.querySelector('#tsMode').onclick=()=>{mode=mode==='sweep'?'go':'sweep';draw()};
  e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>startTier(gi,+b.dataset.go));e.querySelectorAll('[data-sw2]').forEach(b=>b.onclick=()=>sweepTier(gi,+b.dataset.sw2))};draw()};
window.startTier=function(gi,t){const g0=GATES[gi];ST.gt=ST.gt||{};
 if(window.NOCTIS&&NOCTIS.prog){
   if(!NOCTIS.prog.isGateUnlocked(gi)){notify('error','GERBANG TERKUNCI',NOCTIS.prog.getGateReqs(gi).filter(r=>!r.done).map(r=>r.label).join(' • '));sfx('denied');return}
   const _ck=NOCTIS.prog.isTierUnlocked(gi,t);
   if(!_ck.ok){notify('warn','TINGKAT TERKUNCI',_ck.why);sfx('denied');return}
 }else if(t>(ST.gt[gi]||0)+1){notify('warn','TERKUNCI','Tamatkan tingkat sebelumnya dulu.');sfx('denied');return}
 if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
 const c=tierCost(t);if(ST.sta<c){notify('warn','ENERGI KURANG','Butuh ⚡'+c+'. Energi pulih +3 tiap menit, atau pakai Tonik Energi.');sfx('denied');return}
 const e=document.getElementById('tierSheet');if(e)e.remove();
 const g=Object.assign({},g0,{tier:t,gi,recL:recL(gi,t),g:Math.round(g0.g*tierRew(t)),x:Math.round(g0.x*tierRew(t)),n:g0.n+' • Tingkat '+t});
 ST.sta-=c;save();enterGate(g);if(!B.on){ST.sta+=c;save()}};
window.sweepTier=function(gi,t){const g=GATES[gi];ST.gt=ST.gt||{};if(t>(ST.gt[gi]||0)){sfx('denied');return}
 const cost=Math.ceil(tierCost(t)/2),tk=(ST.inv.x_sweep||0)>0;if(!tk&&ST.sta<cost){notify('warn','ENERGI KURANG','Butuh ⚡'+cost+' atau 1 Tiket Sapu.');sfx('denied');return}
 if(tk){ST.inv.x_sweep--;if(ST.inv.x_sweep<=0)delete ST.inv.x_sweep}else ST.sta-=cost;
 const gold=Math.round(g.g*tierRew(t)*.5),exp=Math.round(g.x*tierRew(t)*.5);addGold(gold);addExp(exp);
 const it=[['m_core',Math.random()<.5?1+Math.floor(t/4):0],['m_ess',Math.random()<.25?1:0],['m_shess',Math.random()<.04+gi*.01?1:0]].filter(x=>x[1]);it.forEach(([k,q])=>addItem(k,q));ST.clears++;save();
 sfx('coin');sfx('loot','A');notify('reward','SAPU TINGKAT '+t,`${g.n}: +${fmt(gold)} Gold, +${fmt(exp)} EXP${it.length?', '+it.map(([k,q])=>ITEMS[k].n+' x'+q).join(', '):''}. Biaya: ${tk?'1 Tiket Sapu':'⚡'+cost}.`);const e=document.getElementById('tierSheet');if(e){const b=e.querySelector('#tsEn');if(b)b.textContent=Math.floor(ST.sta)}render(false)};
sweepGate=function(i){openTierSheet(i,'sweep')};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#main button[data-g],#main button[data-sw]');if(!b)return;e.stopPropagation();e.preventDefault();if(b.dataset.sw!=null)openTierSheet(+b.dataset.sw,'sweep');else openTierSheet(+b.dataset.g,'go')},true);

const _rl=rollLoot;rollLoot=function(gi,grade){const R=_rl(gi,grade);const g=B.g;const gm={S:1.5,A:1.25,B:1.1,C:1}[grade]||1;
 setTimeout(()=>{try{notify('info','RINCIAN EXP',`EXP ${fmt(R.exp)} = dasar ${g.x} × grade ${grade} (×${gm})${B.surgeLv?' × '+SURGE[B.surgeLv].n+' ('+B.surgeR+')':''}${g.tier?' × tingkat '+g.tier+' ('+tierRew(g.tier).toFixed(2)+')':''}${(ST.pevo||0)>=1?' × bonus job 1,1':''}.`)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},1700);return R};
sweepGate=function(i){return openTierSheet(i,'sweep')};
{const _v=VIEWS.gate;VIEWS.gate=()=>{let h=_v();let c=0;ST.gt=ST.gt||{};
 h=h.replace(/(data-g="(\d+)"[^>]*>)([^<]*)(<\/button>)/g,(m0,a,i,txt,z)=>{const gi=+i,ok=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isGateUnlocked(gi):true,cl=Math.max(ST.gt[gi]||0,(ST.prog&&ST.prog.gateMax&&ST.prog.gateMax[gi])||0);return ok?`${a}PILIH TINGKAT (${cl}/10)${z}`:`${a}🔒 TERKUNCI${z}`});
 h=h.replace(/<p style="font-size:12px;margin:4px 0">Gold [^<]*EXP<\/p>/g,()=>{const i=c++,g=GATES[i];if(!g)return '';
  return `<p style="font-size:11px;margin:4px 0;text-align:left;line-height:1.5"><b style="color:#ffcc33">10 tingkat:</b> 2–3 kroco + mini boss; tingkat 10 = 2 mini boss + boss dungeon<br>Hadiah: Gold ${fmt(g.g)}–${fmt(Math.round(g.g*tierRew(10)))} • EXP ${g.x}–${Math.round(g.x*tierRew(10))} (naik tiap tingkat)<br>Bayangan: ${SHADOWS[GATE_SH[i]].n}<br><span style="color:#ff8a96">Lonjakan Mana I/II/III: stat musuh x1,5/x2/x3, hadiah x2/x2,5/x4</span></p>`});
 const info=`<div class="muted" style="font-size:12px;margin-bottom:8px;border:1px solid #3fb6ff44;padding:6px 8px">⚡ Energi <b>${Math.floor(ST.sta)}</b>/${staMax()} (+3 per menit). Biaya serbu ⚡8–22 per tingkat. SAPU tingkat yang sudah tamat: setengah biaya atau 1 Tiket Sapu (dimiliki ${ST.inv.x_sweep||0}), hadiah 50%.</div>`;
 let m=h.match(/<div class="[^"]*\bgates2\b[^"]*"/);if(!m)m=h.match(/<div class="[^"]*\bgates\b[^"]*"/);if(m)h=h.replace(m[0],info+m[0]);
  else{const p=h.indexOf('GERBANG DUNGEON');if(p>-1){const q=h.indexOf('>',p)+1;h=h.slice(0,q)+info+h.slice(q)}}
  return h}}

NOCTIS.scheduler.every('staRegen',60000,()=>{if(B.on)return;const mm=maxMp();if(typeof clampVitals==='function')clampVitals();if(ST.sta<staMax()||ST.mp<mm){ST.sta=Math.min(staMax(),ST.sta+3);ST.mp=mm;save();try{if(cur==='status'&&!document.getElementById('modal').classList.contains('on'))render(false)}catch(e){window.NOCTIS&&NOCTIS.logError('staRegen',e)}}});
// ===== potion buff/stamina =====
const _ui=useItem;useItem=function(id){const it=ITEMS[id],u=it&&it.use;if(u&&(u.sta||u.buff)){
 if(!(ST.inv[id]>0))return;
 const mh=maxHp(),mm=maxMp(),sm=staMax(),now=Date.now();
 const hpCur=Math.max(0,Math.min(mh,Number(ST.hp)||0)),mpCur=Math.max(0,Math.min(mm,Number(ST.mp)||0)),staCur=Math.max(0,Math.min(sm,Number(ST.sta)||0));
 if(u.sta&&!u.buff&&!u.hp&&!u.mp&&staCur>=sm){sfx('denied');notify('warn','ENERGI SUDAH PENUH',it.n+' tidak digunakan agar tidak terbuang.');return}
 if(u.buff){
  ST.buffB=ST.buffB||{};const k=Object.keys(u.buff.v).sort().join('|'),prev=ST.buffB[k];
  const leftMs=prev&&prev.until>now?prev.until-now:0;
  const buffFresh=leftMs>u.buff.dur*850;
  const hpFull=!u.hp||hpCur>=mh,mpFull=!u.mp||mpCur>=mm,staFull=!u.sta||staCur>=sm;
  if(buffFresh&&hpFull&&mpFull&&staFull){sfx('denied');notify('warn','EFEK MASIH AKTIF',it.n+' masih aktif ('+Math.ceil(leftMs/1000)+' dtk tersisa).');return}
 }
 ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];
 const parts=[];
 if(u.hp){const nh=Math.min(mh,hpCur+(u.hp>=999?mh:u.hp));const d=Math.round(nh-hpCur);ST.hp=nh;if(d>0)parts.push('+'+d+' HP')}
 if(u.mp){const nm=Math.min(mm,mpCur+(u.mp>=999?mm:u.mp));const d=Math.round(nm-mpCur);ST.mp=nm;if(d>0)parts.push('+'+d+' MP')}
 if(u.sta){const ns=Math.min(sm,staCur+u.sta);const d=Math.round(ns-staCur);ST.sta=ns;if(d>0)parts.push('+'+d+' Energi')}
 if(u.buff){ST.buffB=ST.buffB||{};const k=Object.keys(u.buff.v).sort().join('|');ST.buffB[k]=Object.assign({until:now+u.buff.dur*1000},u.buff.v);ST.buff={};for(const kk in ST.buffB){const b=ST.buffB[kk];if(b.until>now){for(const f in b)if(f!=='until')ST.buff[f]=(ST.buff[f]||0)+b[f];else ST.buff.until=Math.max(ST.buff.until||0,b.until)}else delete ST.buffB[kk]}}
 sfx('potion');notify('success','RAMUAN DIGUNAKAN',parts.length?parts.join(' • ')+' • '+it.eff:it.eff);save();render();return}_ui(id)};
// ===== toko: sheet info + beli =====
{const _vs=VIEWS.shop;VIEWS.shop=()=>{window.__shOpen=false;return _vs()};
 const _sp=shopPreview;shopPreview=function(swap,hoverId){if(!hoverId&&ITEMS[SH.sel]&&isGear(SH.sel))SH.qty=1;_sp(swap,hoverId);const pv=$('#pv');if(!pv)return;
  if(!hoverId){if(isGear(SH.sel)){const q=pv.querySelector('.qty');if(q)q.remove()}
   if(window.__shOpen&&innerWidth<=900){pv.classList.add('sheet');const x=document.createElement('button');x.id='pvX';x.textContent='✕ TUTUP';x.onclick=()=>{window.__shOpen=false;pv.classList.remove('sheet');x.remove()};pv.prepend(x)}}};
 document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('#shList .item');if(it){e.stopPropagation();e.preventDefault();try{if(SH.cat==='sell')openShopInfo(it.dataset.id,true);else openShopAct(it.dataset.id)}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}}},true)}
if(ST.v5!==1){ST.v5=1;ST.hp=maxHp();ST.mp=maxMp();save()}
})();
;

/* === script@L6602 === */
(()=>{
const D=RIG.DEFS,SHPx={b1:'#06040c',b2:'#231a3c',metal:'#17112a',metal2:'#30265a',rim:'#8a5cff',eye:'#d9c6ff',back:'#040209'};
const sp=(b,o)=>Object.assign({},b,o);
const shOf=(base,o)=>{const b=D[base];return sp(b,Object.assign({ground:'pool',fx:'shadow'},o))};
const gp=(rim,eye,b2)=>({b1:'#06040c',b2:b2||'#231a3c',metal:'#17112a',metal2:'#30265a',rim,eye,back:'#040209'});
D.sh_goblin=shOf('goblin',{pal:gp('#7dff5a','#e0ffc8','#16261a'),spikes:true,crest:true,weapon:'club',blade:'#7dff5a'});
D.sh_wolf=shOf('wolf',{pal:{b1:'#07050d',b2:'#2a1f45',metal:'#4a3a75',rim:'#8a5cff',eye:'#e2c6ff',back:'#040209'}});
D.sh_viper=shOf('kasaka',{pal:{b1:'#030f0c',b2:'#103a30',rim:'#5affc8',eye:'#d8ffe8',belly:'#2a6a58'}});
D.sh_orc=shOf('orc',{pal:gp('#ff7a2a','#ffd2a0','#2a1a14'),armor:true,blade:'#ff7a2a',skin:'#2a2046',skinHands:'#2a2046',tusk:'#ffd2a0'});
D.sh_baran=shOf('baran',{pal:gp('#ff4a1f','#ffd24d','#2a0a10'),wingCol:'#1a0408'});
D.sh_frost=shOf('frost',{pal:gp('#bfeaff','#ffffff','#14283a'),skinHands:'#14283a',blade:'#bfeaff'});
D.sh_ss=sp(D.sh_igris,{pal:Object.assign({},SHPx,{rim:'#ff5ec8',eye:'#ffd6f4'}),plume:'#ff5ec8',cape:'#3a0a3a',capeRim:'#ff5ec8',blade:'#ff5ec8',k:1.22,wings:'bat',wingCol:'#2a0830',h:255,w:250});
D.sh_sp=sp(D.sh_iron,{pal:Object.assign({},SHPx,{rim:'#ff9d3d',eye:'#fff0c8'}),blade:'#ff9d3d',bulk:1.8,k:1.28,cape:'#2a1000',capeRim:'#ff9d3d',cape2:'#050200',capeLen:140,wings:'bat',wingCol:'#3a1a05',h:260,w:240,acc:{crown:'#ff9d3d'}});
D.sh_sss=sp(D.sh_igris,{pal:Object.assign({},SHPx,{rim:'#ff1e3c',eye:'#ffffff',metal2:'#5a0a18'}),plume:'#ff1e3c',cape:'#1a0306',capeRim:'#ffcc33',capeLen:175,blade:'#ff1e3c',k:1.5,wings:'shadow',acc:{crown:'#ffcc33'},h:290,w:300,paul:14,core:'#ff1e3c',orbs:3});
const pet=(name,base,mod)=>{D[name]=function(o){const ev=o&&o.evo!=null?o.evo:(typeof EVO_OF==='function'?EVO_OF(name):0);const d=D[base].call(D,Object.assign({},o,{evo:ev}));return mod(d,ev)}};
const pl=(b1,b2,rim,eye,metal)=>({b1,b2,rim,eye,metal,back:'#05030a'});
pet('pet_fox','pet_wolf',(d,ev)=>{d.pal=pl('#e8f2ff','#9fb4c8','#cfe9ff','#7fd3ff','#ffffff');d.k=.6+ev*.12;d.fx=[null,'aura','aura','shadow'][ev];d.bloom=22;d.tail=true;return d});
pet('pet_lynx','pet_wolf',(d,ev)=>{d.pal=pl('#12041a','#3a0f4a','#ff5ec8','#ffd6f4','#7a2a8a');d.k=.72+ev*.12;d.h=165;d.fx='shadow';return d});
pet('pet_golem','pet_ant',(d,ev)=>{d.head='giant';d.insect=false;d.wings=null;d.crest=false;d.spikes=false;d.claws=null;d.bulk=1.7;d.k=.62+ev*.12;d.h=220;d.fx=ev>=2?'fire':null;d.weapon=null;d.pal={b1:'#14141a',b2:'#5a5a66',metal:'#8a8a98',metal2:'#b8b8c8',rim:ev>=2?'#ff6a3a':'#a8b3c7',eye:ev>=2?'#ffd24d':'#cfe9ff',back:'#08080c'};d.skinHands='#5a5a66';return d});
pet('pet_phoenix','pet_drake',(d,ev)=>{d.wingCol='#ff5a1a';d.pal={b1:'#2a0a02',b2:'#ff6a1a',metal:'#ffd24d',rim:'#ffcc33',eye:'#ffffff'};d.fx='fire';d.k=.78+ev*.13;d.bloom=30;return d});
pet('pet_noct','pet_drake',(d,ev)=>{d.wingCol='#14030a';d.pal={b1:'#06040c',b2:'#1a0a22',metal:'#ff1e3c',rim:'#ff1e3c',eye:'#ffffff'};d.fx='shadow';d.k=.95+ev*.14;d.h=190;d.w=260;d.bloom=34;d.acc={crown:'#ffcc33'};return d});
// visual equip
const V={
 w_gale:{wt:'dagger'},w_ember:{wt:'sword'},w_moon:{wt:'sword'},w_void:{wt:'dagger'},w_ss:{wt:'great'},w_sp:{wt:'dagger'},w_sss:{wt:'great'},
 a_shade:{vis:{pal:{b2:'#14202e'}}},a_ice:{vis:{pal:{b2:'#2a4a6a',metal:'#a8dcf5'},armor:true,paul:9}},a_dragon:{vis:{pal:{b2:'#3a1008',metal:'#ff8a3a'},armor:true,paul:12,paulSpike:true}},
 a_ss:{vis:{pal:{b2:'#2a0a2a',metal:'#ff5ec8'},armor:true,paul:12,paulSpike:true}},a_sss:{vis:{pal:{b2:'#14030a',metal:'#ff1e3c',metal2:'#ffcc33'},armor:true,paul:14,paulSpike:true,wings:'shadow'}},
 c_sp:{vis:{cape:'#2a0a00',cape2:'#000000',capeRim:'#ff9d3d',capeLen:165}},g_iron:{vis:{glove:'#14141a'}},f_wind:{vis:{boot:'#1a2a3a'}},e_moon:{vis:{acc:{ear:'#cfe9ff'}}}
};
for(const k in V)Object.assign(ITEMS[k],V[k]);
})();
;

/* === script@L6636 === */
(()=>{
const D=RIG.DEFS,sp=(b,o)=>Object.assign({},b,o);
const pal=(b1,b2,rim,eye,metal,metal2)=>({b1,b2,metal:metal||b2,metal2:metal2||rim,rim,eye,back:'#04020a'});
// ===== MODEL BARU: siluet & warna jelas berbeda =====
D.sh_goblin=sp(D.goblin,{ground:'pool',fx:'venom',k:.62,pal:pal('#0a1a06','#6fd24a','#b6ff5a','#ffffaa'),weapon:'club',blade:'#b6ff5a',crest:true,spikes:true,belt:'#1a2e0a'});
D.sh_wolf=sp(D.wolf,{ground:'pool',fx:'shadow',pal:pal('#050818','#2a3fa0','#5aa0ff','#e0f0ff','#4a6ad0','#9fc4ff')});
D.sh_viper=sp(D.kasaka,{ground:'pool',fx:'venom',pal:{b1:'#021a18',b2:'#0fb59a',rim:'#5affea',eye:'#ffffff',belly:'#c8fff2'}});
D.sh_orc=sp(D.orc,{ground:'pool',fx:'fire',k:1.22,bulk:1.7,armor:true,paul:13,paulSpike:true,pal:pal('#1a0602','#a8321a','#ff7a2a','#ffe0a0','#5a1a0a','#ff9a4a'),weapon:'axe',weaponB:'axe',wOffB:-1.35,blade:'#ff8a4a',skin:'#8a2a1a',skinHands:'#8a2a1a'});
D.sh_baran=sp(D.baran,{ground:'pool',fx:'fire',head:'demon',wings:'bat',wingCol:'#0a0206',k:1.15,weapon:'staff',blade:'#ffd24d',pal:pal('#0a0204','#2a0a10','#ffcc33','#ff3a1f','#3a1a08','#ffcc33'),acc:{crown:'#ffcc33'}});
D.sh_frost=sp(D.frost,{ground:'pool',fx:'frost',k:1.38,bulk:1.8,weapon:'icecl',blade:'#eafcff',pal:pal('#0a1a2a','#d8f4ff','#7fe0ff','#ffffff','#a8dcf5','#ffffff'),skinHands:'#d8f4ff',paul:14,paulSpike:true});
// limited: bentuk beda total
D.sh_ss=sp(D.sh_soldier,{k:1.22,bulk:.85,head:'demon',wings:'bat',wingCol:'#4a0a3a',weapon:'spear',wOff:-1.1,blade:'#ff5ec8',fx:'shadow',armor:true,paul:8,paulSpike:true,lean:.2,stance:1.3,hipH:100,
  cape:null,pal:pal('#12020f','#7a1a6a','#ff5ec8','#ffe0f6','#3a0a30','#ff5ec8'),h:260,w:260,acc:{}});
D.sh_sp=sp(D.sh_tank,{k:1.38,bulk:2.1,head:'bear',headFwd:8,armor:true,paul:16,paulSpike:true,shield:true,weapon:'scepter',weaponB:'axe',wOffB:-1.4,blade:'#ff9d3d',stance:1.5,torso:60,hipH:80,
  pal:pal('#140800','#8a4a10','#ff9d3d','#fff0b0','#3a1a05','#ffcc33'),claws:'#ffcc33',h:270,w:250,acc:{crown:'#ff9d3d'},cape:'#2a1000',capeRim:'#ff9d3d',capeLen:110});
D.sh_sss=sp(D.sh_soldier,{k:1.55,head:'hunter',hairStyle:2,hairL:1.4,hairCol:'#ff1e3c',skin:'#d8c0c0',weapon:'sword',blade:'#ff1e3c',weaponB:'sword',wOffB:2.7,fx:'shadow',coat:true,armor:true,paul:14,paulSpike:true,
  cape:'#1a0306',cape2:'#000',capeRim:'#ffcc33',capeLen:190,tatter:true,wings:'shadow',acc:{crown:'#ffcc33'},orbs:3,core:'#ff1e3c',lean:.05,stance:1.5,h:300,w:320,
  pal:{b1:'#06030a',b2:'#2a0610',skin:'#d8c0c0',skin2:'#8a6a6a',hair:'#ff1e3c',metal:'#14080e',metal2:'#ffcc33',rim:'#ff1e3c',eye:'#ffffff',back:'#04010a'}});
const pet=(name,base,mod)=>{D[name]=function(o){const ev=o&&o.evo!=null?o.evo:(typeof EVO_OF==='function'?EVO_OF(name):0);const d=D[base].call(D,Object.assign({},o,{evo:ev}));return mod(d,ev)}};
pet('pet_fox','pet_orb',(d,ev)=>{d.pal=[{b1:'#cfe9ff',b2:'#ffffff',rim:'#7fd3ff',metal:'#ffffff'},{b1:'#c8d8ff',b2:'#e6efff',rim:'#a99bff',metal:'#ffffff'},{b1:'#ffe6f6',b2:'#fff',rim:'#ff9fe0',metal:'#ffffff'},{b1:'#fff2c0',b2:'#fff',rim:'#ffcc33',metal:'#ffffff'}][ev];d.k=.95+ev*.2;d.bloom=44;d.h=150;d.w=150;return d});
pet('pet_lynx','pet_wolf',(d,ev)=>{d.pal=pal('#0a0210','#5a1a6a','#ff5ec8','#ffffff','#9a3aaa','#ffb0ea');d.k=.85+ev*.14;d.h=185;d.w=300;d.fx='shadow';return d});
pet('pet_golem','pet_ant',(d,ev)=>{d.head='giant';d.insect=false;d.wings=null;d.crest=false;d.spikes=false;d.claws=null;d.bulk=2.1;d.k=.6+ev*.13;d.h=230;d.w=220;d.paul=12;d.paulSpike=true;d.fx=ev>=2?'fire':null;d.weapon=null;d.armor=true;d.pal=pal('#1a1a20','#6a6a78','#a8b3c7','#7fe0ff','#4a4a58','#c8c8d8');if(ev>=2){d.pal.rim='#ff6a3a';d.pal.eye='#ffd24d'}d.skinHands='#6a6a78';return d});
pet('pet_phoenix','pet_drake',(d,ev)=>{d.wingCol=['#ff5a1a','#ff7a2a','#ffaa2a','#ffe07a'][ev];d.pal=pal('#2a0802','#ff5a1a','#ffcc33','#ffffff','#ffd24d','#ffffff');d.fx='fire';d.k=.85+ev*.15;d.bloom=36;d.h=170;d.w=250;return d});
pet('pet_noct','pet_drake',(d,ev)=>{d.wingCol='#10020a';d.pal=pal('#05030a','#1a0614','#ff1e3c','#ffffff','#ff1e3c','#ffcc33');d.fx='shadow';d.k=1.1+ev*.16;d.h=220;d.w=300;d.bloom=44;d.acc={crown:'#ffcc33'};return d});
// ===== LORE =====
const LORE={
 w_ss:['Gerhana total terjadi sekali dalam satu abad.','Pandai besi terakhir menempa bilahnya tepat saat bulan menutup matahari.','Sejak itu pedang ini hanya mau diayunkan di bawah langit gelap.'],
 a_ss:['Zirah ini dulu milik ksatria yang menolak tidur.','Ia bertarung tiga hari tiga malam hingga bayangannya sendiri menyatu dengan baja.','Kini zirahnya berdenyut, menunggu napas pemakai baru.'],
 r_ss:['Seekor bayangan pemburu pernah menggigit jari seorang raja.','Raja itu mati, tapi taringnya tertinggal dan membeku menjadi cincin.','Siapa pun yang memakainya akan merasa sedang diawasi dari belakang.'],
 s_lynx:['Di dimensi kelam, ada pemburu yang tak pernah mengeluarkan suara.','Ia memilih pemilik dengan menatap matanya dalam satu kedipan.','Kalau ia mengikutimu, kamu sudah dipilih.'],
 sh_ss:['Vargo dulu menjaga gerbang langit, tombaknya membelah awan.','Ia jatuh ketika gerbang tertutup dan memilih menyerahkan sayapnya pada kegelapan.','Kini ia berdiri di sisimu, menunggu perintah terakhir.'],
 w_sp:['Naga hitam Kamishvar tidak mati oleh pedang manapun.','Ia mencabut kedua taringnya sendiri dan menjadikannya belati bagi yang berani.','Sejak itu, setiap darah yang tumpah menjadi makanan bilahnya.'],
 n_sp:['Raja Es duduk di singgasana selama seribu musim dingin.','Kristal di dadanya adalah satu-satunya hal yang tidak pernah membeku.','Ia melepasnya hanya untuk pewaris yang tidak takut dingin.'],
 c_sp:['Langit pernah retak, dan serpihannya jatuh ke bumi.','Seorang penenun menjahit serpihan itu menjadi satu jubah.','Angin selalu menunduk saat jubah ini berkibar.'],
 s_phoenix:['Phoenix Karmin tidak pernah mati, ia hanya berganti api.','Telurnya terbakar seribu tahun sebelum akhirnya menetas.','Ia menetas hanya untuk seseorang yang tidak takut terbakar.'],
 sh_sp:['Baja adalah benteng terakhir saat kota-kota jatuh.','Setiap serangan yang menghantamnya menjadi lapisan baju baru.','Ia belum pernah roboh, dan tidak berniat memulainya.'],
 w_sss:['Sebelum ada Gerbang, ada seorang penjaga yang berjanji menjaga malam.','Pedangnya ditempa dari cahaya bintang terakhir dan sumpah yang tak pernah dilanggar.','Pedang ini bernama Noctis. Hanya sang raja yang boleh memanggil namanya.'],
 a_sss:['Seratus raja pernah jatuh, bayangannya tidak pernah pergi.','Ditempa menjadi satu zirah, mereka bersumpah melindungi satu pemilik.','Zirah ini tidak dipakai, melainkan dipatuhi.'],
 r_sss:['Raja iblis pertama memerintah dunia dari balik cincin ini.','Ia lenyap, namun kuasanya masih menunggu kepala yang cukup berani.','Memakainya berarti menerima seluruh dosa seorang penguasa.'],
 s_noct:['Naga malam tidur di balik bulan, menunggu satu panggilan.','Ia hanya bangun untuk pewaris yang membawa nama Noctis.','Ketika sayapnya terbuka, malam berhenti berbisik dan mulai menurut.'],
 sh_sss:['Dahulu, ada seorang raja yang menolak mati.','Bayangannya berdiri lebih lama daripada kerajaannya sendiri.','Kini Noctis, Raja Bayangan, berlutut pada satu orang: kamu.']
};
window.__LORE=LORE;for(const k in LORE){const it=ITEMS[k];if(it)it.desc=LORE[k][0]+' '+LORE[k][2]}
// ===== SINEMATIK SS / SS+ / SSS =====
window.mythCine=function(x){return new Promise(res=>{
 const d=x.sh?SHADOWS[x.id]:ITEMS[x.id];const CF={SS:{c:'#ff5ec8',c2:'#7a1a8a',w:'MYTHIC',sub:'[ ORACLE ] ANOMALI TINGKAT SS',st:6,a:1},'SS+':{c:'#ff9d3d',c2:'#ffcc33',w:'TRANSCENDENT',sub:'[ ORACLE ] ENERGI MELAMPAUI BATAS — TINGKAT SS+',st:7,a:1.5},SSS:{c:'#ff1e3c',c2:'#ffcc33',w:'SOVEREIGN',sub:'[ PERINGATAN ] KEHENDAK RAJA TERDETEKSI — TINGKAT SSS',st:8,a:2.2}}[x.r]||{c:'#ff5ec8',c2:'#7a1a8a',w:'MYTHIC',sub:'ANOMALI',st:6,a:1};
 const lore=LORE[x.id]||['Sebuah kekuatan kuno bangkit dari kegelapan.','Ia memilihmu.','Gunakan dengan bijak.'];
 const ov=document.createElement('div');ov.id='myth';ov.style.setProperty('--c',CF.c);ov.style.setProperty('--c2',CF.c2);
 ov.innerHTML=`<div class="rays"></div><canvas class="pc"></canvas><div class="cr"></div><div class="vg"></div><div class="ring"></div><div class="ring" style="animation-delay:.25s"></div>
 <div class="sub">${CF.sub}</div><div class="mw">${CF.w.split('').map((ch,i)=>`<span>${ch}</span>`).join('')}</div>
 <div class="st"><small>${x.r==='SSS'?'KISAH SANG RAJA':'KISAH BENDA INI'}</small><p></p><em>ketuk untuk lanjut</em></div>
 <div class="it"><div class="ic">${x.sh?`<canvas data-rig="${x.id}"></canvas>`:ico(d.icon,CF.c,'#fff')}</div><div class="stars">${'<i>&#9733;</i>'.repeat(CF.st)}</div><b>${d.n}</b><small>${x.sh?'PASUKAN BAYANGAN':(TYPE_NAME[d.type]||'ITEM')} • TINGKAT ${x.r}</small><div class="ef">${x.sh?'Kekuatan dasar '+d.pow+'. '+(d.eff||''):(d.eff||'')}</div><em>ketuk untuk menutup</em></div><div class="fl"></div>`;
 document.body.appendChild(ov);duck&&duck(.06,1.5);
 const cv=ov.querySelector('canvas.pc'),c=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dp;cv.height=innerHeight*dp;
 const P=[];let on=true,stage=0,amp=0;
 const add=n=>{for(let i=0;i<n;i++)P.push({x:Math.random()*cv.width,y:cv.height*(1+Math.random()*.1),vx:(Math.random()-.5)*dp,vy:-(2+Math.random()*8)*dp,l:1,d:.005+Math.random()*.01,s:(1+Math.random()*3)*dp,c:Math.random()<.6?CF.c:Math.random()<.5?CF.c2:'#ffffff'})};
 const boom=n=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(3+Math.random()*18)*dp;P.push({x:cv.width/2,y:cv.height*.44,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.007+Math.random()*.014,s:(1.5+Math.random()*4)*dp,c:Math.random()<.5?CF.c:Math.random()<.5?CF.c2:'#ffffff'})}};
 (function lp(){if(!on)return;requestAnimationFrame(lp);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.globalCompositeOperation='lighter';if(stage>=1)add(stage>=2?7:3);
  for(let i=P.length-1;i>=0;i--){const q=P[i];q.x+=q.vx;q.y+=q.vy;q.vx*=.985;q.vy*=.987;q.l-=q.d;if(q.l<=0){P.splice(i,1);continue}c.fillStyle=hexA(q.c,q.l);c.beginPath();c.arc(q.x,q.y,q.s,0,6.283);c.fill()}
  if(amp>0){ov.style.transform=`translate(${(Math.random()-.5)*amp}px,${(Math.random()-.5)*amp}px)`;amp*=.93;if(amp<.3){amp=0;ov.style.transform=''}}})();
 const W=ms=>new Promise(r=>setTimeout(r,ms));let ended=false;const end=()=>{if(ended)return;ended=true;sfx('close');ov.classList.add('out');setTimeout(()=>{on=false;ov.remove();duck&&duck(1,1.5);res()},600)};
 const tap=()=>new Promise(r=>{const f=()=>{ov.removeEventListener('pointerdown',f);r()};ov.addEventListener('pointerdown',f)});
 (async()=>{
  for(let i=0;i<4;i++){sfx('heartbeat',1.2+i*.2);await W(640-i*110)}
  ov.classList.add('s1');stage=1;sfx('crack');sfx('thunder');amp=18*CF.a;try{vib([120,60,200])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}await W(700);
  if(x.r!=='SS'){try{dangerAlert(x.r==='SSS'?'KEHENDAK RAJA TERDETEKSI':'ENERGI SS+ TERDETEKSI',2200)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
  ov.classList.add('s2');stage=2;sfx('lgRise');sfx('siren');amp=10*CF.a;ov.querySelector('.ring').classList.add('go');await W(x.r==='SSS'?2600:1900);
  const sp2=[...ov.querySelectorAll('.mw span')];for(let i=0;i<sp2.length;i++){sp2[i].classList.add('on');sfx('lgHit',i);amp=10+i*2*CF.a;if(x.r==='SSS')ov.querySelector('.fl').classList.remove('go'),void ov.offsetWidth,ov.querySelector('.fl').classList.add('go');await W(130)}
  ov.querySelector('.mw').classList.add('gl');await W(500);
  ov.classList.add('s4');sfx('boom');sfx('thunder');boom(260*CF.a|0);amp=34*CF.a;shake(null,true);const f=ov.querySelector('.fl');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');ov.querySelectorAll('.ring').forEach(r=>r.classList.add('go'));await W(900);
  ov.querySelector('.mw').style.transition='all .6s';ov.querySelector('.mw').style.top='6%';ov.querySelector('.mw').style.fontSize='clamp(18px,6vw,34px)';ov.querySelector('.sub').style.opacity=0;
  const st=ov.querySelector('.st'),p=st.querySelector('p');st.classList.add('on');
  for(const line of lore){p.textContent='';for(let i=0;i<=line.length;i++){p.textContent=line.slice(0,i);if(i%3==0)sfx('hover');await W(26)}await Promise.race([tap(),W(3200)])}
  st.classList.remove('on');await W(400);
  ov.querySelector('.mw').style.opacity=0;ov.classList.add('s5');sfx('legend');boom(180*CF.a|0);amp=20;
  const it=ov.querySelector('.it');it.classList.add('on');RIG.scan(ov);const rc=ov.querySelector('.ic canvas');if(rc){RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),150)}
  const stl=ov.querySelectorAll('.stars i');for(let i=0;i<stl.length;i++){await W(150);stl[i].classList.add('on');bell(1318*Math.pow(1.122,i),0,.08,1.2,.7)}
  await Promise.race([tap(),W(14000)]);end()})()})};
const _flip9=flipCard;
flipCard=async function(c,x){if(c.classList.contains('flip'))return;if(RORD[x.r]<4||G.skip)return _flip9(c,x);
 const gt=$('#gtext');c.classList.add('tease');sfx('heartbeat',1.4);await gw(600);c.classList.remove('tease');if(G.skip||c.classList.contains('flip'))return _flip9(c,x);await mythCine(x);if(gt){gt.textContent='';gt.className=''}
 if(c.classList.contains('flip'))return;
  c.classList.add('flip');sfx('flip',x.r);const rc=c.querySelector('canvas[data-rig]');if(rc){RIG.scan(c);RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),300)}
 const r=c.getBoundingClientRect();shake(null,true);burst(r.x+r.width/2,r.y+r.height/2,RC[x.r],300);c.classList.add('lgdone');await gw(700)};
// banner gacha limited: showcase
{const _vg=VIEWS.gacha;VIEWS.gacha=()=>{const h=_vg();const sh=`<div class="fx3"><div><div class="ic"><canvas data-rig="sh_sss"></canvas></div>NOCTIS • SSS</div><div><div class="ic">${ico('dagger','#ff9d3d','#fff')}</div>KAMISHVAR • SS+</div><div><div class="ic"><canvas data-rig="pet_noct"></canvas></div>NOCTURNE • SSS</div></div>`;return h.replace('<div class="limRates">',sh+'<div class="limRates">')}}
})();
;

/* === script@L6727 === */
(()=>{
// ===== ikon unik =====
const MAP={"w_gale": "windblade", "w_ember": "flamesword", "w_moon": "katana", "w_void": "voidknife", "w_ss": "eclipseblade", "w_sp": "fangtwin", "w_sss": "noctisblade", "a_shade": "plate", "a_ice": "frostarmor", "a_dragon": "dragonarmor", "a_ss": "eclipsearmor", "a_sss": "kingarmor", "r_flare": "ringflame", "r_hblood": "ringblood", "r_sovereign": "ringsov", "r_ss": "ringfang", "r_sss": "ringking", "n_amulet": "moonpend", "n_fang": "fangneck", "n_sp": "icecrystal", "c_sp": "capecrack", "s_fox": "foxseal", "s_golem": "rockegg", "s_lynx": "lynxeye", "s_phoenix": "feather", "s_noct": "dragoneye"};for(const k in MAP)if(ITEMS[k])ITEMS[k].icon=MAP[k];
const TAU=Math.PI*2,PI=Math.PI;
const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const rg=(h,a)=>{const [r,g,b]=rgb(h);return `rgba(${r},${g},${b},${a})`};
const glw=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rg(col,a));g.addColorStop(1,rg(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const pl=(c,p)=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()};
const fl=(c,f,s,w)=>{c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w||1.2;c.stroke()}};
const lg=(c,x0,y0,x1,y1,a,b)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const el=(c,x,y,rx,ry,rot)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,TAU)};
const D=RIG.DEFS;
const base=(o)=>Object.assign({ground:'circle',gw:40,bloom:20},o);
// ---------- PET ----------
D.pet_fox=function(o){const ev=o&&o.evo!=null?o.evo:EVO_OF('pet_fox');return base({h:170,w:230,k:.8+ev*.12,evo:ev,gw:34,pal:{b1:'#9fb4ff',b2:'#f4f8ff',rim:['#7fd3ff','#a99bff','#ff9fe0','#ffd36a'][ev],eye:'#ff9a3a',metal:'#fff'},bloom:34,draw(c,t,m,A,cf){
  const k=cf.k,P=cf.pal,ev=cf.evo||0,x0=(A.dx||0)*k,y0=-64*k+Math.sin(t*2)*5*k+(A.dy||0),n=[3,5,7,9][ev];
  for(let i=0;i<n;i++){const q=n===1?0:i/(n-1),a=-2.35+q*1.5+Math.sin(t*1.6+i)*.07,L=(66+(i%2?-8:6))*k;const bx=x0-18*k,by=y0+2*k;const ex=bx+Math.cos(a)*L,ey=by+Math.sin(a)*L*.9,cx=bx+Math.cos(a-.5)*L*.55,cy=by+Math.sin(a-.5)*L*.5;
   c.beginPath();c.moveTo(bx,by-6*k);c.quadraticCurveTo(cx,cy-12*k,ex,ey);c.quadraticCurveTo(cx+8*k,cy+12*k,bx,by+8*k);c.closePath();fl(c,lg(c,bx,by,ex,ey,P.b2,rg(P.rim,.5)),rg(P.rim,.7),1);glw(c,ex,ey,12*k,P.rim,.75)}
  c.beginPath();el(c,x0,y0,24*k,14*k,-.08);fl(c,lg(c,x0,y0-14*k,x0,y0+14*k,'#fff',P.b1),P.rim,1.3);
  for(const lx of [-12,10]){c.beginPath();c.moveTo(x0+lx*k,y0+8*k);c.lineTo(x0+(lx+3)*k,y0+22*k+Math.sin(t*3+lx)*1.5*k);c.lineTo(x0+(lx+9)*k,y0+20*k);c.lineTo(x0+(lx+8)*k,y0+8*k);c.closePath();fl(c,'#eaf2ff',P.rim,1)}
  const hx=x0+27*k,hy=y0-12*k;c.beginPath();c.arc(hx,hy,12*k,0,TAU);fl(c,lg(c,hx,hy-12*k,hx,hy+12*k,'#fff','#c9d8ff'),P.rim,1.3);
  for(const s of [-1,1]){pl(c,[[hx+s*3*k,hy-10*k],[hx+s*13*k,hy-34*k+Math.sin(t*4+s)*1.2*k],[hx+s*15*k,hy-8*k]]);fl(c,'#fff',P.rim,1.2);pl(c,[[hx+s*6*k,hy-12*k],[hx+s*12*k,hy-26*k],[hx+s*13*k,hy-11*k]]);fl(c,rg(P.rim,.5))}
  c.beginPath();c.moveTo(hx+9*k,hy+3*k);c.lineTo(hx+22*k,hy+6*k);c.lineTo(hx+9*k,hy+10*k);c.closePath();fl(c,'#fff',P.rim,1);c.fillStyle='#223';c.beginPath();c.arc(hx+21*k,hy+6*k,1.6*k,0,TAU);c.fill();
  const bl=Math.sin(t*1.1)>.96;c.strokeStyle=P.eye;c.lineWidth=2.2*k;c.beginPath();if(bl){c.moveTo(hx+1*k,hy-1*k);c.lineTo(hx+8*k,hy-1*k)}else{c.arc(hx+5*k,hy-1*k,4*k,Math.PI*1.05,Math.PI*1.95)}c.stroke();
  glw(c,hx,hy-9*k,9*k,P.rim,.9);c.strokeStyle='#fff';c.lineWidth=1.6*k;c.beginPath();c.arc(hx,hy-9*k,4*k,.6,TAU-.6);c.stroke();
  for(let i=0;i<8;i++){const a=t*.9+i*.8,r=(30+i*6)*k;glw(c,x0+Math.cos(a)*r,y0-8*k+Math.sin(a*1.3)*r*.5,3.2*k,P.rim,.7)}}})};
D.pet_lynx=function(o){const ev=o&&o.evo!=null?o.evo:EVO_OF('pet_lynx');return base({h:150,w:300,k:.8+ev*.14,evo:ev,fx:'shadow',gw:52,pal:{b1:'#0a0210',b2:'#2a0a3a',rim:'#ff5ec8',eye:'#ffeaff',metal:'#7a2a8a'},bloom:30,draw(c,t,m,A,cf){
  const k=cf.k,P=cf.pal,ev=cf.evo||0,x0=(A.dx||0)*k,y0=-58*k+(A.dy||0),br=Math.sin(t*2.2)*2*k;
  for(let i=0;i<12;i++){const q=i/12;glw(c,x0-60*k-q*50*k,y0-10*k+Math.sin(t*3-q*5)*10*k,(14-q*10)*k,P.rim,.28-q*.2)}
  const tail=[];for(let i=0;i<=14;i++){const q=i/14;tail.push([x0-40*k-q*54*k,y0-8*k-Math.sin(q*3.2)*30*k+Math.sin(t*2.4-q*4)*8*k*q])}
  c.lineCap='round';c.lineJoin='round';for(let w=0;w<2;w++){c.beginPath();c.moveTo(tail[0][0],tail[0][1]);for(const p of tail)c.lineTo(p[0],p[1]);c.strokeStyle=w?P.rim:P.b2;c.lineWidth=(w?3:11)*k;c.stroke()}
  c.beginPath();el(c,x0-4*k,y0+br,38*k,17*k,-.1);fl(c,lg(c,x0,y0-18*k,x0,y0+18*k,P.metal,P.b1),P.rim,1.4);
  for(let i=0;i<5;i++){c.strokeStyle=rg(P.rim,.8);c.lineWidth=2*k;c.beginPath();c.moveTo(x0-24*k+i*9*k,y0-14*k+br);c.lineTo(x0-20*k+i*9*k,y0-2*k+br);c.stroke()}
  const lw=Math.sin(t*2)*2*k;for(const [lx,ph] of [[-26,0],[-12,1.6],[16,.8],[30,2.4]]){const sw=Math.sin(t*2.2+ph)*3*k;c.beginPath();c.moveTo(x0+lx*k,y0+8*k);c.lineTo(x0+(lx+sw)*k*.3,y0+30*k);c.lineTo(x0+lx*k+8*k+sw,y0+34*k);c.lineTo(x0+lx*k+9*k,y0+10*k);c.closePath();fl(c,lg(c,0,y0,0,y0+34*k,P.metal,P.b1),P.rim,1)}
  const hx=x0+44*k,hy=y0-14*k+br;c.beginPath();el(c,hx,hy,15*k,12*k,0);fl(c,lg(c,hx,hy-12*k,hx,hy+12*k,P.metal,P.b1),P.rim,1.4);
  for(const s of [-1,1]){pl(c,[[hx-4*k+s*8*k,hy-9*k],[hx+s*10*k-2*k,hy-30*k],[hx+s*15*k,hy-6*k]]);fl(c,P.b2,P.rim,1.3);c.strokeStyle=P.rim;c.lineWidth=1.6*k;c.beginPath();c.moveTo(hx+s*10*k-2*k,hy-30*k);c.lineTo(hx+s*11*k,hy-40*k);c.stroke()}
  pl(c,[[hx+12*k,hy+8*k],[hx+20*k,hy+14*k],[hx+4*k,hy+16*k],[hx-6*k,hy+14*k]]);fl(c,P.b2,P.rim,1);
  glw(c,hx+6*k,hy-2*k,10*k,P.rim,.9);c.fillStyle=P.eye;c.beginPath();c.moveTo(hx+1*k,hy-2*k);c.quadraticCurveTo(hx+7*k,hy-6*k,hx+12*k,hy-1*k);c.quadraticCurveTo(hx+7*k,hy+2*k,hx+1*k,hy-2*k);c.fill();c.fillStyle='#200';c.beginPath();c.ellipse(hx+7*k,hy-2*k,1.2*k,3*k,0,0,TAU);c.fill();
  c.strokeStyle=rg(P.eye,.7);c.lineWidth=1*k;for(const s of [-1,1]){c.beginPath();c.moveTo(hx+14*k,hy+10*k);c.lineTo(hx+30*k,hy+6*k+s*5*k);c.stroke()}}})};
D.pet_golem=function(o){const ev=o&&o.evo!=null?o.evo:EVO_OF('pet_golem');return base({h:230,w:240,k:.7+ev*.12,evo:ev,gw:44,pal:{b1:'#14141a',b2:'#6a6a78',rim:ev>=2?'#ff6a3a':'#8fe8ff',eye:ev>=2?'#ffd24d':'#bff6ff',metal:'#9a9aa8'},bloom:22,draw(c,t,m,A,cf){
  const k=cf.k,P=cf.pal,ev=cf.evo||0,x0=(A.dx||0)*k,by=(A.dy||0),br=Math.sin(t*1.6)*2*k;
  const rock=(x,y,w,h,col,sd)=>{pl(c,[[x-w/2,y+h*.2],[x-w*.3,y-h/2],[x+w*.2,y-h*.55],[x+w/2,y-h*.1],[x+w*.4,y+h/2],[x-w*.35,y+h*.5]]);fl(c,lg(c,x,y-h/2,x,y+h/2,col,P.b1),P.rim,1.2);c.strokeStyle=rg(P.rim,.5);c.lineWidth=1;c.beginPath();c.moveTo(x-w*.2,y-h*.3);c.lineTo(x+w*.05,y+h*.1);c.lineTo(x-w*.1,y+h*.35);c.stroke()};
  for(const s of [-1,1])rock(x0+s*16*k,by-20*k,22*k,40*k,P.b2);
  rock(x0,by-72*k+br,62*k,56*k,P.b2);
  const fy=Math.sin(t*2)*4*k;for(const s of [-1,1]){rock(x0+s*52*k,by-62*k+fy*s,24*k,26*k,P.metal);c.strokeStyle=rg(P.rim,.4);c.lineWidth=1;c.beginPath();c.moveTo(x0+s*38*k,by-70*k);c.lineTo(x0+s*44*k,by-64*k+fy*s);c.stroke();rock(x0+s*52*k,by-34*k-fy*s,18*k,20*k,P.b2)}
  rock(x0,by-112*k+br,30*k,24*k,P.metal);if(ev>=3)for(let i=-2;i<=2;i++){pl(c,[[x0+i*6*k-3*k,by-122*k+br],[x0+i*6*k,by-140*k+Math.abs(i)*-4*k+br],[x0+i*6*k+3*k,by-122*k+br]]);fl(c,'#ffcc33',P.rim,1)}
  glw(c,x0,by-72*k+br,26*k,P.rim,.55+Math.sin(t*3)*.15);c.strokeStyle=P.eye;c.lineWidth=2*k;c.beginPath();c.arc(x0,by-72*k+br,9*k,0,TAU);c.moveTo(x0-5*k,by-72*k+br);c.lineTo(x0+5*k,by-72*k+br);c.moveTo(x0,by-77*k+br);c.lineTo(x0,by-67*k+br);c.stroke();
  glw(c,x0-6*k,by-112*k+br,5*k,P.eye,.95);glw(c,x0+6*k,by-112*k+br,5*k,P.eye,.95);
  if(ev>=2){c.strokeStyle=rg('#ff6a3a',.9);c.lineWidth=1.6*k;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x0-20*k+i*13*k,by-92*k+br);c.lineTo(x0-14*k+i*12*k,by-60*k+br+Math.sin(t*2+i)*3*k);c.stroke()}}}})};
D.pet_phoenix=function(o){const ev=o&&o.evo!=null?o.evo:EVO_OF('pet_phoenix');return base({h:190,w:290,k:.8+ev*.14,evo:ev,gw:34,pal:{b1:'#3a0a02',b2:'#ff6a1a',rim:'#ffcc33',eye:'#fff',metal:'#ffe07a'},bloom:42,draw(c,t,m,A,cf){
  const k=cf.k,P=cf.pal,ev=cf.evo||0,x0=(A.dx||0)*k,y0=-86*k+Math.sin(t*2.4)*8*k+(A.dy||0),f=Math.sin(t*4.2);
  for(let i=0;i<5;i++){const a=PI*.5+(i-2)*.28+Math.sin(t*2+i)*.1,L=(70+i%2*14+ev*8)*k;const ex=x0-8*k+Math.cos(a)*L*.5-20*k,ey=y0+Math.sin(a)*L;c.beginPath();c.moveTo(x0-12*k,y0+8*k);c.quadraticCurveTo(x0-22*k+(i-2)*14*k,y0+L*.4,ex,ey);c.quadraticCurveTo(x0+(i-2)*14*k,y0+L*.4,x0-6*k,y0+10*k);c.closePath();fl(c,lg(c,x0,y0,ex,ey,'#fff0a0',rg('#ff3a1a',.2)),rg(P.rim,.6),.8);glw(c,ex,ey,9*k,P.b2,.6)}
  for(const s of [-1,1]){for(let i=0;i<6;i++){const q=i/5,ang=-1.25-q*1.3+f*.5*s*(0+1)*(s>0?1:1)-(s>0?0:0);const base=-.35-f*.5;const a=base-q*1.5,L=(78-q*18+ev*8)*k;const sx=x0+4*k,sy=y0-2*k;const ex=sx+Math.cos(a)*L*(s>0?1:-1)*-1*(s>0?-1:1),ey=sy+Math.sin(a)*L;
   if(s>0)continue;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+Math.cos(a)*L*.5-6*k,sy+Math.sin(a)*L*.6-12*k,sx+Math.cos(a)*L,sy+Math.sin(a)*L);c.quadraticCurveTo(sx+Math.cos(a)*L*.5+6*k,sy+Math.sin(a)*L*.4+10*k,sx+3*k,sy+8*k);c.closePath();fl(c,lg(c,sx,sy,sx+Math.cos(a)*L,sy+Math.sin(a)*L,P.b2,rg('#ffe07a',.55)),rg(P.rim,.8),.9)}}
  for(let i=0;i<6;i++){const q=i/5,a=-.35-f*.5-q*1.5+PI,L=(78-q*18+ev*8)*k,sx=x0+8*k,sy=y0-2*k;const ex=sx+Math.cos(a)*L,ey=sy+Math.sin(a)*L;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+Math.cos(a)*L*.5+6*k,sy+Math.sin(a)*L*.6-12*k,ex,ey);c.quadraticCurveTo(sx+Math.cos(a)*L*.5-6*k,sy+Math.sin(a)*L*.4+10*k,sx-3*k,sy+8*k);c.closePath();fl(c,lg(c,sx,sy,ex,ey,P.b2,rg('#ffe07a',.55)),rg(P.rim,.8),.9)}
  c.beginPath();c.moveTo(x0+4*k,y0-12*k);c.quadraticCurveTo(x0+20*k,y0+4*k,x0-4*k,y0+24*k);c.quadraticCurveTo(x0-18*k,y0+4*k,x0+4*k,y0-12*k);fl(c,lg(c,x0,y0-12*k,x0,y0+24*k,'#fff4b0',P.b2),P.rim,1.4);
  const hx=x0+8*k,hy=y0-20*k;c.beginPath();c.arc(hx,hy,10*k,0,TAU);fl(c,lg(c,hx,hy-10*k,hx,hy+10*k,'#fff4b0',P.b2),P.rim,1.3);pl(c,[[hx+8*k,hy-3*k],[hx+22*k,hy+1*k],[hx+8*k,hy+5*k]]);fl(c,'#ffcc33','#fff',1);
  for(let i=0;i<4;i++){const a=-1.9+i*.28;c.beginPath();c.moveTo(hx-2*k,hy-8*k);c.quadraticCurveTo(hx+Math.cos(a)*14*k-8*k,hy-20*k,hx+Math.cos(a)*22*k-10*k+Math.sin(t*5+i)*2*k,hy+Math.sin(a)*26*k-14*k);c.strokeStyle=P.rim;c.lineWidth=2.4*k;c.stroke()}
  glw(c,hx+2*k,hy-2*k,5*k,'#fff',1);c.fillStyle='#2a0600';c.beginPath();c.arc(hx+3*k,hy-2*k,2*k,0,TAU);c.fill();
  glw(c,x0,y0,60*k,P.b2,.28+Math.sin(t*3)*.08);for(let i=0;i<10;i++){const q=(t*.5+i/10)%1;glw(c,x0-50*k+Math.sin(i*5)*40*k,y0+q*90*k,3*k*(1-q),P.rim,1-q)}}})};
D.pet_noct=function(o){const ev=o&&o.evo!=null?o.evo:EVO_OF('pet_noct');return base({h:240,w:330,k:.82+ev*.14,evo:ev,gw:48,pal:{b1:'#06030a',b2:'#1c0a16',rim:'#ff1e3c',eye:'#fff',metal:'#ff1e3c'},bloom:46,draw(c,t,m,A,cf){
  const k=cf.k,P=cf.pal,ev=cf.evo||0,x0=(A.dx||0)*k,y0=-96*k+(A.dy||0),N=26,pts=[];
  for(let i=0;i<N;i++){const q=i/(N-1);pts.push([x0+36*k-q*180*k,y0+Math.sin(t*2.2-q*7)*(16+q*22)*k+q*q*40*k,(15-q*11)*k])}
  const wing=(s)=>{for(let j=0;j<4;j++){const b=pts[4+j*2];c.beginPath();c.moveTo(b[0],b[1]-b[2]);c.quadraticCurveTo(b[0]-20*k,b[1]-60*k-j*8*k+Math.sin(t*3+j)*6*k,b[0]-46*k-j*10*k,b[1]-(30-j*8)*k);c.lineTo(b[0]-6*k,b[1]-b[2]*.4);c.closePath();fl(c,rg('#ff1e3c',.18),rg('#ff1e3c',.7),1)}};wing(1);
  for(let i=N-1;i>=0;i--){const p=pts[i];c.beginPath();c.arc(p[0],p[1],p[2],0,TAU);fl(c,lg(c,p[0],p[1]-p[2],p[0],p[1]+p[2],P.b2,'#030208'),i%2?rg(P.rim,.7):rg(P.rim,.35),1);if(i%2===0){pl(c,[[p[0]-3*k,p[1]-p[2]],[p[0],p[1]-p[2]-9*k+Math.sin(t*5+i)*2*k],[p[0]+3*k,p[1]-p[2]]]);fl(c,P.rim)}c.strokeStyle=rg('#ffcc33',.5);c.lineWidth=1;c.beginPath();c.arc(p[0],p[1]+p[2]*.2,p[2]*.6,.3,PI-.3);c.stroke()}
  const hx=x0+40*k,hy=y0;c.save();c.translate(hx,hy);
  for(let i=0;i<6;i++){const a=-2.4+i*.34;c.beginPath();c.moveTo(-6*k,-10*k);c.quadraticCurveTo(Math.cos(a)*24*k-10*k,Math.sin(a)*24*k-10*k,Math.cos(a)*40*k-14*k+Math.sin(t*4+i)*4*k,Math.sin(a)*40*k-10*k);c.strokeStyle=P.rim;c.lineWidth=3.5*k;c.stroke()}
  c.beginPath();c.moveTo(-14*k,-14*k);c.quadraticCurveTo(10*k,-26*k,34*k,-8*k);c.quadraticCurveTo(44*k,2*k,36*k,10*k);c.quadraticCurveTo(10*k,20*k,-14*k,14*k);c.closePath();fl(c,lg(c,0,-20*k,0,18*k,'#2a0a1c','#050208'),P.rim,1.6);
  for(const s of [1]){c.beginPath();c.moveTo(-2*k,-18*k);c.quadraticCurveTo(-14*k,-44*k,-34*k,-52*k);c.quadraticCurveTo(-22*k,-34*k,-12*k,-14*k);fl(c,'#ffcc33','#fff',1);c.beginPath();c.moveTo(8*k,-20*k);c.quadraticCurveTo(0*k,-46*k,-14*k,-58*k);c.quadraticCurveTo(-4*k,-36*k,2*k,-16*k);fl(c,'#ffcc33','#fff',1)}
  c.strokeStyle='#ffcc33';c.lineWidth=2*k;c.beginPath();c.moveTo(32*k,6*k);c.quadraticCurveTo(52*k+Math.sin(t*3)*6*k,16*k,64*k,6*k+Math.sin(t*3)*8*k);c.moveTo(30*k,0);c.quadraticCurveTo(56*k,-2*k,70*k,-12*k+Math.sin(t*3+1)*6*k);c.stroke();
  glw(c,14*k,-6*k,12*k,'#fff',1);c.fillStyle='#fff';c.beginPath();c.moveTo(6*k,-8*k);c.lineTo(22*k,-10*k);c.lineTo(10*k,-2*k);c.closePath();c.fill();
  glw(c,50*k,26*k+Math.sin(t*3)*4*k,10*k,'#ff1e3c',1);c.fillStyle='#fff';c.beginPath();c.arc(50*k,26*k+Math.sin(t*3)*4*k,4*k,0,TAU);c.fill();c.restore();
  for(let i=0;i<8;i++){const q=(t*.4+i/8)%1;glw(c,x0-q*160*k,y0+Math.sin(i*3+t)*30*k,3*k,'#ff1e3c',1-q)}}})};
// ---------- BAYANGAN LIMITED ----------
const shBase=(o)=>Object.assign({ground:'pool',gw:50,bloom:24,fx:'shadow'},o);
D.sh_ss=shBase({h:290,w:300,pal:{b1:'#12020f',b2:'#5a1252',rim:'#ff5ec8',eye:'#ffeaf8',metal:'#2a0a28'},bloom:32,draw(c,t,m,A,cf){
  const P=cf.pal,x0=(A.dx||0),by=(A.dy||0),f=Math.sin(t*1.8),br=Math.sin(t*2.2)*2,hy=-190+br;
  for(const s of [-1,1]){const bx=s*12,byy=-170+br;for(let j=0;j<5;j++){const a=-1.7+j*.32,L=(120-j*8),w=f*.12+Math.sin(t*1.8+j)*.04;const ex=bx+s*Math.cos(a+w)*L*1.05+s*18,ey=byy+Math.sin(a+w)*L*.9;c.beginPath();c.moveTo(bx,byy);c.lineTo(ex,ey);c.lineTo(bx+s*Math.cos(a+.25)*L*.5,byy+Math.sin(a+.25)*L*.4+20);c.closePath();fl(c,lg(c,bx,byy,ex,ey,'#3a0a38',rg(P.rim,.35)),rg(P.rim,.75),1.1)}}
  const wv=i=>Math.sin(t*2.4+i*.9)*5;c.beginPath();c.moveTo(-24,-176+br);c.lineTo(24,-176+br);c.lineTo(36+wv(0),-70);for(let i=0;i<7;i++)c.lineTo(36-i*12+wv(i),-70+(i%2?-12:14)+Math.abs(wv(i)));c.lineTo(-36+wv(8),-70);c.closePath();fl(c,lg(c,0,-176,0,-50,'#3a0a3a','#06010a'),P.rim,1.4);
  c.beginPath();c.moveTo(-20,-180+br);c.lineTo(20,-180+br);c.lineTo(26,-130);c.lineTo(-26,-130);c.closePath();fl(c,lg(c,0,-180,0,-130,P.metal,'#12020f'),P.rim,1.5);c.strokeStyle=rg(P.rim,.8);c.lineWidth=2;c.beginPath();c.moveTo(-18,-166);c.lineTo(18,-166);c.moveTo(0,-180);c.lineTo(0,-132);c.stroke();
  for(const s of [-1,1]){pl(c,[[s*18,-182+br],[s*46,-188+br],[s*52,-168+br],[s*24,-160+br]]);fl(c,P.metal,P.rim,1.3);pl(c,[[s*42,-188+br],[s*50,-210+br],[s*56,-186+br]]);fl(c,P.rim)}
  c.beginPath();c.moveTo(-14,-198+br);c.quadraticCurveTo(0,-216+br,14,-198+br);c.lineTo(12,-182+br);c.lineTo(-12,-182+br);c.closePath();fl(c,lg(c,0,-216,0,-180,'#3a0a38','#0a0108'),P.rim,1.3);
  for(const s of [-1,1]){c.beginPath();c.moveTo(s*10,-208+br);c.quadraticCurveTo(s*40,-216+br,s*48,-250+br+Math.sin(t*2)*2);c.quadraticCurveTo(s*30,-228+br,s*14,-198+br);fl(c,'#1a0418',P.rim,1.3)}
  glw(c,0,-193+br,16,P.rim,.9);c.fillStyle=P.eye;c.fillRect(-8,-196+br,16,3);
  const sx=44+x0,sy=-150+br,ang=-.14+Math.sin(t*1.4)*.02;c.save();c.translate(sx,sy);c.rotate(ang);c.fillStyle='#2a0a28';c.fillRect(-2,-170,4,330);c.strokeStyle=P.rim;c.lineWidth=1;c.strokeRect(-2,-170,4,330);pl(c,[[0,-232],[10,-170],[0,-176],[-10,-170]]);fl(c,'#fff',P.rim,1.5);glw(c,0,-205,30,P.rim,.65+Math.sin(t*5)*.15);
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,-160+i*10);c.quadraticCurveTo(-24-Math.sin(t*3+i)*10,-150+i*10,-44-Math.sin(t*2+i)*12,-130+i*14);c.strokeStyle=rg(P.rim,.8);c.lineWidth=2;c.stroke()}c.restore();
  for(let i=0;i<10;i++){const q=(t*.35+i/10)%1;glw(c,Math.sin(i*7)*90,-30-q*220,4*(1-q),P.rim,1-q)}}});
D.sh_sp=shBase({h:310,w:300,gw:70,pal:{b1:'#140800',b2:'#7a4510',rim:'#ff9d3d',eye:'#fff0b0',metal:'#3a1a05'},bloom:30,draw(c,t,m,A,cf){
  const P=cf.pal,x0=(A.dx||0),br=Math.sin(t*1.4)*2,by=(A.dy||0);
  const blk=(x,y,w,h,col)=>{c.beginPath();c.rect(x-w/2,y-h,w,h);fl(c,lg(c,x,y-h,x,y,col,'#0a0400'),P.rim,1.5);c.strokeStyle=rg(P.rim,.35);c.lineWidth=1;c.beginPath();c.moveTo(x-w/2+5,y-h+8);c.lineTo(x+w/2-5,y-h+8);c.stroke()};
  blk(-28,-4,44,86,P.metal);blk(28,-4,44,86,P.metal);blk(-28,-84,52,24,'#5a3008');blk(28,-84,52,24,'#5a3008');
  c.beginPath();c.moveTo(-70,-100+br);c.lineTo(70,-100+br);c.lineTo(56,-190+br);c.lineTo(-56,-190+br);c.closePath();fl(c,lg(c,0,-190,0,-100,P.b2,'#150800'),P.rim,2);
  c.strokeStyle=rg(P.rim,.7);c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-60+i*6,-110-i*26+br);c.lineTo(60-i*6,-110-i*26+br);c.stroke()}
  glw(c,0,-146+br,38,P.rim,.65+Math.sin(t*2.6)*.18);c.beginPath();c.arc(0,-146+br,16,0,TAU);fl(c,'#fff0b0',P.rim,2);c.strokeStyle=P.rim;c.lineWidth=2;c.beginPath();c.moveTo(-8,-146+br);c.lineTo(8,-146+br);c.moveTo(0,-154+br);c.lineTo(0,-138+br);c.stroke();
  for(const s of [-1,1]){c.beginPath();c.moveTo(s*60,-190+br);c.lineTo(s*98,-182+br);c.lineTo(s*104,-140+br);c.lineTo(s*66,-132+br);c.closePath();fl(c,lg(c,s*60,-190,s*100,-130,P.b2,'#150800'),P.rim,2);for(let i=0;i<3;i++){pl(c,[[s*(70+i*13),-190+br],[s*(76+i*13),-218-i*8+br],[s*(82+i*13),-188+br]]);fl(c,P.rim,'#fff',1)}}
  c.beginPath();c.rect(-28,-232+br,56,44);fl(c,lg(c,0,-232,0,-188,P.b2,'#1a0a00'),P.rim,2);c.fillStyle='#050200';c.fillRect(-24,-216+br,48,8);glw(c,-10,-212+br,10,P.eye,1);glw(c,10,-212+br,10,P.eye,1);
  for(let i=-2;i<=2;i++){pl(c,[[i*10-4,-232+br],[i*10,-264+br-(2-Math.abs(i))*6],[i*10+4,-232+br]]);fl(c,'#ffcc33','#fff',1)}
  const swv=Math.sin(t*1.4)*2;c.beginPath();c.rect(-130+x0,-210+br,70,180);fl(c,lg(c,-130,-210,-60,-30,'#6a3a0a','#100600'),P.rim,2.5);c.strokeStyle=rg(P.rim,.6);c.lineWidth=2;c.strokeRect(-122+x0,-202+br,54,164);glw(c,-95+x0,-118+br,30,P.rim,.55);c.strokeStyle=P.rim;c.lineWidth=3;c.beginPath();c.moveTo(-95+x0,-170+br);c.lineTo(-95+x0,-66+br);c.moveTo(-120+x0,-118+br);c.lineTo(-70+x0,-118+br);c.stroke();
  c.save();c.translate(92,-120+br);c.rotate(.12+swv*.01);c.fillStyle='#3a1a05';c.fillRect(-3,-70,6,200);pl(c,[[-6,-70],[-60,-100],[-70,-60],[-6,-26]]);fl(c,lg(c,-60,-100,0,-30,'#fff',P.rim),'#fff',1.5);pl(c,[[6,-70],[44,-92],[48,-56],[6,-34]]);fl(c,lg(c,0,-80,44,-40,'#fff',P.rim),'#fff',1.5);c.restore();
  for(let i=0;i<14;i++){const q=(t*.3+i/14)%1;glw(c,Math.sin(i*5)*110,-q*260,3.5*(1-q),P.rim,1-q)}}});
D.sh_sss=shBase({h:340,w:380,gw:80,pal:{b1:'#06030a',b2:'#2a0610',rim:'#ff1e3c',eye:'#ffffff',metal:'#14080e'},bloom:40,draw(c,t,m,A,cf){
  const P=cf.pal,x0=(A.dx||0),br=Math.sin(t*1.6)*2,hy=-250+br;
  c.save();c.translate(0,-170);glw(c,0,0,170,P.rim,.28+Math.sin(t*2)*.06);c.strokeStyle=rg('#ffcc33',.7);c.lineWidth=2;c.beginPath();c.arc(0,-20,130,0,TAU);c.stroke();for(let i=0;i<24;i++){const a=i*TAU/24+t*.25;c.beginPath();c.moveTo(Math.cos(a)*130,-20+Math.sin(a)*130);c.lineTo(Math.cos(a)*152,-20+Math.sin(a)*152);c.stroke()}c.restore();
  for(const s of [-1,1]){for(let j=0;j<7;j++){const a=-1.9+j*.27+Math.sin(t*1.3+j*.5)*.05,L=(150-j*6)*(1+(j===3?.12:0));const bx=s*14,byy=-205+br;const ex=bx+s*Math.cos(a)*L*1.0+s*10,ey=byy+Math.sin(a)*L;c.beginPath();c.moveTo(bx,byy);c.quadraticCurveTo(bx+s*Math.cos(a)*L*.5,byy+Math.sin(a)*L*.5-26,ex,ey);c.quadraticCurveTo(bx+s*Math.cos(a)*L*.55+s*12,byy+Math.sin(a)*L*.5+10,bx,byy+16);c.closePath();fl(c,lg(c,bx,byy,ex,ey,'#1a0610',rg(P.rim,.6)),rg('#ffcc33',.7),1)}}
  const w=i=>Math.sin(t*2-i*.6)*7;c.beginPath();c.moveTo(-30,-212+br);c.lineTo(30,-212+br);c.lineTo(58+w(0),-120);for(let i=0;i<10;i++)c.lineTo(58-i*13+w(i),-24+(i%2?-8:6));c.lineTo(-58+w(11),-120);c.closePath();fl(c,lg(c,0,-212,0,-10,'#1a0408','#020103'),rg('#ffcc33',.8),1.6);
  c.strokeStyle='#ffcc33';c.lineWidth=2.2;c.beginPath();c.moveTo(-32,-212+br);c.lineTo(-56+w(10),-120);c.moveTo(32,-212+br);c.lineTo(56+w(0),-120);c.stroke();
  c.beginPath();c.moveTo(-26,-214+br);c.lineTo(26,-214+br);c.lineTo(32,-148);c.lineTo(-32,-148);c.closePath();fl(c,lg(c,0,-214,0,-148,'#2a0610','#080208'),'#ffcc33',1.6);c.strokeStyle=rg(P.rim,.9);c.lineWidth=2.4;c.beginPath();c.moveTo(-18,-205+br);c.lineTo(0,-170);c.lineTo(18,-205+br);c.moveTo(0,-170);c.lineTo(0,-150);c.stroke();glw(c,0,-176+br,14,P.rim,.9);
  for(const s of [-1,1]){pl(c,[[s*22,-216+br],[s*60,-226+br],[s*70,-196+br],[s*30,-186+br]]);fl(c,'#14080e','#ffcc33',1.6);for(let i=0;i<3;i++){pl(c,[[s*(40+i*10),-224+br-i],[s*(46+i*10),-250-i*9+br],[s*(52+i*10),-222+br-i]]);fl(c,P.rim,'#ffcc33',1)}}
  c.beginPath();c.arc(0,hy+8,17,0,TAU);fl(c,lg(c,0,hy-10,0,hy+26,'#d8c0c0','#6a4a4a'),'#fff',1);
  for(let i=0;i<9;i++){const a=-2.5+i*.32,fl2=Math.sin(t*5+i)*5;c.beginPath();c.moveTo(Math.cos(a)*12,hy+Math.sin(a)*12);c.quadraticCurveTo(Math.cos(a)*30,hy+Math.sin(a)*32-16,Math.cos(a)*38+fl2,hy+Math.sin(a)*46-34-fl2);c.strokeStyle=P.rim;c.lineWidth=5;c.lineCap='round';c.stroke()}
  glw(c,-7,hy+6,9,'#fff',1);glw(c,7,hy+6,9,'#fff',1);c.fillStyle='#fff';c.fillRect(-11,hy+5,8,2.5);c.fillRect(3,hy+5,8,2.5);
  c.beginPath();c.moveTo(-22,hy-8);c.lineTo(-22,hy-30);c.lineTo(-11,hy-16);c.lineTo(0,hy-38);c.lineTo(11,hy-16);c.lineTo(22,hy-30);c.lineTo(22,hy-8);c.closePath();fl(c,lg(c,0,hy-38,0,hy-8,'#fff0a0','#c28a10'),'#fff',1.3);glw(c,0,hy-20,10,'#ff1e3c',.9);
  c.save();c.translate(0,-30);c.fillStyle=lg(c,0,-210,0,150,'#fff','#ff1e3c');pl(c,[[0,-250],[12,-200],[8,60],[0,90],[-8,60],[-12,-200]]);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.fillStyle='#14080e';c.fillRect(-48,-6,96,10);c.strokeStyle='#ffcc33';c.lineWidth=2;c.strokeRect(-48,-6,96,10);pl(c,[[-48,-6],[-72,-30],[-60,12],[-48,4]]);fl(c,'#1a0408','#ffcc33',1.5);pl(c,[[48,-6],[72,-30],[60,12],[48,4]]);fl(c,'#1a0408','#ffcc33',1.5);glw(c,0,-90,26,P.rim,.7+Math.sin(t*4)*.15);c.restore();
  c.fillStyle='#14080e';c.fillRect(-30,-44,18,22);c.fillRect(12,-44,18,22);
  for(let i=0;i<3;i++){const a=t*1.4+i*TAU/3,ox=Math.cos(a)*130,oy=-190+Math.sin(a)*44;glw(c,ox,oy,22,P.rim,.9);c.fillStyle='#fff';c.beginPath();c.arc(ox,oy,5,0,TAU);c.fill()}
  for(let i=0;i<16;i++){const q=(t*.3+i/16)%1;glw(c,Math.sin(i*4)*140,-q*320,4*(1-q),i%2?P.rim:'#ffcc33',1-q)}}});
// ===== SINEMATIK: TIGA SCENE BERBEDA =====
const LORE_=window.__LORE||null;

const FB={
 w_ss:{who:'Seren, Pandai Besi Terakhir',era:'SATU ABAD LALU • BENGKEL PUNCAK HANUL',kind:'smith',pal:['#ff5ec8','#1c0630'],pg:[['Seren menempa pedang itu seorang diri selama sembilan puluh sembilan malam.','moonrise'],['Pada malam keseratus bulan menutup matahari, dan bilahnya menyala merah muda.','eclipse'],['Ia lenyap saat fajar. Pedangnya masih hangat dan menunggu tangan berikutnya.','petals']]},
 a_ss:{who:'Ksatria Tanpa Tidur',era:'TIGA RATUS TAHUN LALU • BENTENG PERBATASAN',kind:'knight',pal:['#ff5ec8','#10061c'],pg:[['Gerbang pertama terbuka tepat di depan bentengnya.','portal'],['Tiga hari tiga malam ia bertahan tanpa sekali pun duduk.','shockwave'],['Ia roboh saat fajar, tetapi zirahnya terus berdiri sendirian.','eclipse']]},
 r_ss:{who:'Raja Haen',era:'ZAMAN KERAJAAN KELAM • AULA TAKHTA',kind:'king',pal:['#ff5ec8','#14061c'],pg:[['Seekor bayangan pemburu menyelinap masuk ke aula sang raja.','lightning'],['Raja Haen merenggut taringnya, dan jarinya digigit hingga ke tulang.','shockwave'],['Ia wafat, tetapi taring itu membeku menjadi cincin yang terus mengawasi.','ice']]},
 s_lynx:{who:'Yera, Pemburu Bisu',era:'DUA RATUS TAHUN LALU • HUTAN KABUT',kind:'huntress',pal:['#ff5ec8','#0c0414'],pg:[['Yera tidak pernah bicara. Ia berburu dengan satu kedipan mata.','moonrise'],['Seekor lynx bayangan menatapnya tanpa suara dari balik kabut.','lightning'],['Sejak kedipan itu, keduanya tak pernah terpisah lagi.','petals']]},
 sh_ss:{who:'Vargo, Penjaga Gerbang Langit',era:'SEBELUM GERBANG TERTUTUP • LANGIT TERAKHIR',kind:'wing',pal:['#ff5ec8','#1c0630'],pg:[['Vargo menjaga gerbang langit dengan tombak yang membelah awan.','skysplit'],['Saat gerbang tertutup, sayap putihnya terbakar habis.','flame'],['Ia memilih bayangan sebagai sayap barunya, dan menunggu seseorang memanggilnya.','moonrise']]},
 w_sp:{who:'Kamishvar, Naga Hitam',era:'ZAMAN NAGA • SERIBU TAHUN LALU',kind:'dragon',pal:['#ff9d3d','#1c0a00'],pg:[['Naga hitam Kamishvar tidak pernah kalah oleh pedang mana pun.','lightning'],['Ia mencabut kedua taringnya sendiri dan menanamkan sumpah di dalamnya.','skysplit'],['Sejak hari itu setiap darah yang tumpah menjadi makanan bilahnya.','shockwave']]},
 n_sp:{who:'Morvak, Raja Es',era:'SERIBU MUSIM DINGIN LALU • SINGGASANA BEKU',kind:'king',pal:['#ff9d3d','#06121c'],pg:[['Sang raja duduk seribu musim dingin tanpa pernah berpindah.','ice'],['Hanya kristal di dadanya yang tidak pernah membeku.','moonrise'],['Ia menyerahkannya hanya pada pewaris yang tak takut dingin.','shockwave']]},
 c_sp:{who:'Lira, Sang Penenun',era:'HARI LANGIT RETAK • LEMBAH PECAHAN',kind:'mage',pal:['#ff9d3d','#14080c'],pg:[['Langit retak dan serpihannya turun seperti hujan ke bumi.','skysplit'],['Lira memunguti pecahan itu dengan tangan telanjang.','meteor'],['Ia menjahitnya menjadi satu jubah, dan angin pun menunduk.','lightning']]},
 s_phoenix:{who:'Arden, Biksu Kuil Api',era:'LIMA RATUS TAHUN LALU • KUIL API',kind:'monk',pal:['#ff9d3d','#1c0600'],pg:[['Telur itu terbakar seribu tahun di atas altar kuil.','flame'],['Arden menjaganya sampai jubahnya habis menjadi abu.','flame'],['Pada fajar terakhir ia menetas, dan seluruh langit ikut terbakar.','skysplit']]},
 sh_sp:{who:'Baja, Benteng Terakhir',era:'SAAT KOTA-KOTA JATUH • GERBANG UTARA',kind:'golem',pal:['#ff9d3d','#140800'],pg:[['Kota demi kota jatuh. Baja tetap berdiri di gerbang utara.','shockwave'],['Setiap serangan yang menghantamnya menjadi lapisan zirah baru.','lightning'],['Ia belum pernah roboh, dan tidak berniat memulainya.','shockwave']]},
 w_sss:{who:'Sang Penjaga Malam',era:'SEBELUM ADA GERBANG • AWAL SEGALANYA',kind:'king',pal:['#ff1e3c','#060208'],pg:[['Dahulu, malam tidak punya penjaga.','moonrise'],['Seorang penjaga menempa pedang dari cahaya bintang terakhir dan sebuah sumpah.','skysplit'],['Pedang itu bernama Noctis. Hanya sang raja yang boleh memanggil namanya.','crown']]},
 a_sss:{who:'Seratus Raja',era:'KEJATUHAN SERATUS KERAJAAN • SATU MALAM',kind:'king',pal:['#ff1e3c','#0a0206'],pg:[['Seratus raja jatuh dalam satu malam yang sama.','lightning'],['Bayangan mereka menolak pergi dan menyatu menjadi baja.','chains'],['Zirah ini tidak dipakai. Ia dipatuhi.','crown']]},
 r_sss:{who:'Raja Iblis Pertama',era:'AWAL MULA KEGELAPAN • JURANG TANPA DASAR',kind:'demon',pal:['#ff1e3c','#0a0206'],pg:[['Raja iblis pertama memerintah dunia dari balik cincin ini.','portal'],['Ia lenyap, namun kuasanya menunggu kepala yang cukup berani.','skysplit'],['Memakainya berarti menanggung seluruh dosa seorang penguasa.','chains']]},
 s_noct:{who:'Nocturne, Naga Malam',era:'DI BALIK BULAN • SEBELUM WAKTU',kind:'dragon',pal:['#ff1e3c','#04020a'],pg:[['Naga malam tidur di balik bulan, menunggu satu panggilan.','moonrise'],['Ia hanya akan bangun untuk satu nama: Noctis.','lightning'],['Ketika sayapnya terbuka, malam berhenti berbisik dan mulai menurut.','skysplit']]},
 sh_sss:{who:'Raja yang Menolak Mati',era:'KERAJAAN YANG LENYAP • TAKHTA KOSONG',kind:'king',pal:['#ff1e3c','#06020a'],pg:[['Seorang raja menolak mati, maka kerajaannya yang mati lebih dulu.','shockwave'],['Bayangannya berdiri lebih lama daripada takhtanya.','chains'],['Kini ia berlutut kepada satu orang saja: kamu.','crown']]}
};
const R_=(a,b)=>a+Math.random()*(b-a);
function fxBolt(ov,col){const cv=document.createElement('canvas');const dp=1,W=innerWidth,H=innerHeight;cv.width=W;cv.height=H;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:9;pointer-events:none';ov.appendChild(cv);const c=cv.getContext('2d');
 const bolt=(x,y,w)=>{c.beginPath();c.moveTo(x,y);while(y<H*.8){x+=R_(-50,50);y+=R_(20,60);c.lineTo(x,y);if(Math.random()<.2){const bx=x,by=y;c.moveTo(bx,by);let X=bx,Y=by;for(let i=0;i<5;i++){X+=R_(-40,40);Y+=R_(15,40);c.lineTo(X,Y)}c.moveTo(x,y)}}c.lineWidth=w;c.stroke()};
 c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,0,W,H);c.strokeStyle=col||'#fff';c.shadowColor=col||'#fff';c.shadowBlur=30;for(let i=0;i<3;i++)bolt(R_(W*.2,W*.8),0,i?2:5);c.strokeStyle='#fff';c.shadowBlur=10;bolt(W/2+R_(-80,80),0,2.5);
 setTimeout(()=>{c.clearRect(0,0,W,H)},90);setTimeout(()=>{c.strokeStyle=col||'#fff';bolt(R_(W*.3,W*.7),0,4)},160);setTimeout(()=>cv.remove(),420);sfx('thunder')}
function fxWave(ov,col,n){for(let i=0;i<(n||2);i++){const d=document.createElement('div');d.className='ring go';d.style.cssText=`z-index:8;border-color:${col};box-shadow:0 0 50px ${col},inset 0 0 50px ${col};animation-delay:${i*.18}s`;ov.appendChild(d);setTimeout(()=>d.remove(),2200)}sfx('boom')}
function figure(c,W,H,t,kind,pal,S){const gx=W/2,gy=H*.72,u=Math.min(W,H)/480,br=Math.sin(t*1.6)*1.5;c.save();c.translate(gx,gy);c.scale(u,u);const col='#030206';c.fillStyle=col;c.strokeStyle=rg(pal[0],.9);c.lineWidth=1.6;
 const wv=i=>Math.sin(t*2-i*.7)*6;
 if(kind==='dragon'){for(const s of [-1,1]){c.beginPath();c.moveTo(s*10,-120);for(let j=1;j<=5;j++)c.lineTo(s*(40+j*34),-190+j*8+Math.sin(t*1.5+j)*10);c.lineTo(s*70,-110);c.closePath();c.fill();c.stroke()}c.beginPath();c.ellipse(0,-90,34,70,0,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(-10,-150);c.quadraticCurveTo(10,-210,40,-200);c.lineTo(30,-186);c.quadraticCurveTo(10,-170,14,-140);c.closePath();c.fill();c.stroke();glw(c,34,-196,8,pal[0],1);c.restore();return}
 if(kind==='wing'){for(const s of [-1,1]){for(let j=0;j<5;j++){c.beginPath();c.moveTo(s*10,-118);c.lineTo(s*(50+j*20),-190+j*14+Math.sin(t*1.4+j)*5);c.lineTo(s*(30+j*8),-100);c.closePath();c.fill();c.stroke()}}}
 c.beginPath();c.moveTo(-20,0);c.lineTo(-16,-80+br);c.lineTo(-24,-112+br);c.lineTo(24,-112+br);c.lineTo(16,-80+br);c.lineTo(20,0);c.closePath();c.fill();c.stroke();
 const capeLong=['king','demon','mage','wing','knight'].includes(kind);if(capeLong){c.beginPath();c.moveTo(-22,-108+br);c.lineTo(22,-108+br);c.lineTo(46+wv(0),0);for(let i=0;i<6;i++)c.lineTo(46-i*18+wv(i),(i%2?-8:6));c.lineTo(-46+wv(7),0);c.closePath();c.fill();c.stroke()}
 if(kind==='monk'||kind==='mage'||kind==='huntress'){c.beginPath();c.moveTo(-24,-100+br);c.quadraticCurveTo(0,-140+br,24,-100+br);c.lineTo(10,-96+br);c.lineTo(-10,-96+br);c.closePath();c.fill();c.stroke()}
 c.beginPath();c.arc(0,-124+br,14,0,TAU);c.fill();c.stroke();glw(c,-5,-125+br,6,pal[0],1);glw(c,5,-125+br,6,pal[0],1);
 if(kind==='king'||kind==='demon'){const hx=kind==='demon'?-1:0;pl(c,[[-16,-136+br],[-18,-160+br],[-8,-146+br],[0,-168+br],[8,-146+br],[18,-160+br],[16,-136+br]]);c.fill();c.strokeStyle='#ffcc33';c.stroke();c.strokeStyle=rg(pal[0],.9);if(kind==='demon'){for(const s of [-1,1]){c.beginPath();c.moveTo(s*10,-134+br);c.quadraticCurveTo(s*34,-150+br,s*26,-182+br);c.stroke()}}}
 if(kind==='knight'||kind==='golem'){pl(c,[[-16,-136+br],[16,-136+br],[20,-120+br],[-20,-120+br]]);c.fill();c.stroke();c.strokeRect(-34,-96,18,52);c.fillRect(-34,-96,18,52);if(kind==='golem'){c.fillRect(-46,-110,92,14);c.strokeRect(-46,-110,92,14)}}
 if(kind==='smith'){c.save();c.translate(26,-70);c.rotate(-.6+Math.sin(t*2)*.3);c.fillRect(-3,0,6,60);c.fillRect(-16,-12,32,16);c.strokeRect(-16,-12,32,16);c.restore()}
 if(kind==='wing'||kind==='huntress'||kind==='mage'||kind==='monk'||kind==='king'||kind==='demon'||kind==='knight'||kind==='golem'){c.beginPath();c.moveTo(30,10);c.lineTo(34,-190);c.lineWidth=3;c.stroke();c.lineWidth=1.6;if(kind==='wing'){pl(c,[[34,-210],[42,-186],[34,-190],[26,-186]]);c.fillStyle=pal[0];c.fill()}else glw(c,34,-194,14,pal[0],.8)}
 c.restore()}
function fbFx(c,W,H,t,fx,q,pal,S,P){const cx=W/2,cy=H*.5,gy=H*.72;
 if(fx==='lightning'){if(!S.nx||t>S.nx){S.nx=t+R_(.35,.9);S.bolts=[{x:R_(W*.2,W*.8),t:t}];S.fl=1;S.amp=Math.max(S.amp||0,18);sfx('thunder')}if(S.fl>0){c.fillStyle=`rgba(255,255,255,${S.fl*.55})`;c.fillRect(0,0,W,H);S.fl-=.12}
  for(const b of S.bolts||[]){if(t-b.t<.18){c.strokeStyle='#fff';c.shadowColor=pal[0];c.shadowBlur=26;c.lineWidth=4;c.beginPath();let x=b.x,y=0;c.moveTo(x,y);while(y<gy){x+=R_(-36,36);y+=R_(18,50);c.lineTo(x,y)}c.stroke();c.shadowBlur=0}}}
 if(fx==='shockwave'){if(!S.nx||t>S.nx){S.nx=t+1.2;S.w=t;S.amp=Math.max(S.amp||0,40);sfx('boom')}const q2=Math.min(1,(t-S.w)/1.4);for(let i=0;i<3;i++){const qq=Math.max(0,q2-i*.12);if(qq<=0)continue;c.strokeStyle=rg(i%2?'#fff':pal[0],1-qq);c.lineWidth=8-i*2;c.beginPath();c.ellipse(cx,gy,qq*W*.8,qq*H*.18,0,0,TAU);c.stroke();c.strokeStyle=rg(pal[0],(1-qq)*.5);c.beginPath();c.arc(cx,gy-40,qq*W*.7,0,TAU);c.stroke()}for(let i=0;i<24;i++){const a=i*TAU/24;c.strokeStyle=rg('#fff',.4*(1-q2));c.beginPath();c.moveTo(cx+Math.cos(a)*q2*W*.2,gy-40+Math.sin(a)*q2*H*.2);c.lineTo(cx+Math.cos(a)*q2*W*.6,gy-40+Math.sin(a)*q2*H*.6);c.stroke()}}
 if(fx==='skysplit'){const o=Math.min(1,q*1.8);const gg=c.createLinearGradient(0,0,0,H);gg.addColorStop(0,rg('#fff',.9));gg.addColorStop(.5,rg(pal[0],.9));gg.addColorStop(1,rg(pal[0],0));c.fillStyle=gg;const sh=o*H*.32;c.fillRect(0,H*.34-sh/2,W,sh);for(let i=0;i<14;i++){const a=-PI+i*PI/13+Math.sin(t+i)*.02;c.strokeStyle=rg('#fff',.5*o);c.lineWidth=2;c.beginPath();c.moveTo(cx,H*.34);c.lineTo(cx+Math.cos(a)*W,H*.34+Math.sin(a)*H);c.stroke()}c.fillStyle='#000';c.fillRect(0,0,W,H*.34-sh/2);c.save();c.globalAlpha=1;c.fillStyle=rg(pal[1],1);c.fillRect(0,0,W,H*.34-sh/2-2);c.restore();if(q<.15){S.amp=Math.max(S.amp||0,50);if(!S.sp){S.sp=1;sfx('crack');sfx('lgRise')}}c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,H*.34-sh/2);for(let x=0;x<=W;x+=24)c.lineTo(x,H*.34-sh/2+R_(-4,4));c.stroke()}
 if(fx==='eclipse'){const R=Math.min(W,H)*.15,mx=cx-(1-Math.min(1,q*2))*R*3;glw(c,cx,H*.3,R*2.2,pal[0],.4);c.beginPath();c.arc(cx,H*.3,R,0,TAU);c.fillStyle='#fff3f9';c.fill();c.beginPath();c.arc(mx,H*.3,R*1.02,0,TAU);c.fillStyle='#02000a';c.fill();if(q>.5){c.strokeStyle=rg('#fff',.9);c.lineWidth=3;c.beginPath();c.arc(cx,H*.3,R*1.03,0,TAU);c.stroke()}}
 if(fx==='moonrise'){const R=Math.min(W,H)*.2,my=H*.55-q*H*.3;glw(c,cx,my,R*2.4,pal[0],.35);c.beginPath();c.arc(cx,my,R,0,TAU);c.fillStyle=lg(c,cx,my-R,cx,my+R,'#fff',rg(pal[0],1));c.fill();c.fillStyle='rgba(0,0,0,.12)';for(const [a,b,r] of [[-.3,-.2,.18],[.25,.1,.12],[-.1,.3,.1]]){c.beginPath();c.arc(cx+a*R,my+b*R,r*R,0,TAU);c.fill()}}
 if(fx==='flame'){for(let i=0;i<46;i++){const x=(i/46)*W,h=H*(.12+.2*Math.abs(Math.sin(t*3+i*1.7)))*Math.min(1,q*3+.3);const g=c.createLinearGradient(0,gy,0,gy-h);g.addColorStop(0,rg('#ffcc33',.9));g.addColorStop(.5,rg(pal[0],.7));g.addColorStop(1,rg('#ff1e3c',0));c.fillStyle=g;c.beginPath();c.moveTo(x-12,gy);c.quadraticCurveTo(x+Math.sin(t*4+i)*12,gy-h*.6,x,gy-h);c.quadraticCurveTo(x+14,gy-h*.5,x+12,gy);c.fill()}S.amp=Math.max(S.amp||0,5)}
 if(fx==='ice'){const n=Math.floor(Math.min(1,q*2.2)*22);for(let i=0;i<n;i++){const x=(i/22)*W+20,h=H*(.1+.14*((i*7)%5)/5)*Math.min(1,q*3);pl(c,[[x-14,gy],[x,gy-h],[x+14,gy]]);fl(c,lg(c,x,gy-h,x,gy,'#fff',rg(pal[0],.6)),'#fff',1.2)}for(let i=0;i<60;i++){c.fillStyle='rgba(255,255,255,.7)';c.fillRect((i*47+t*40*(1+i%3))%W,(i*91+t*60)%H,2,2)}}
 if(fx==='meteor'){if(!S.mt||Math.random()<.2){S.mt=S.mt||[];S.mt.push({x:R_(W*.2,W*1.2),y:-20,v:R_(14,26),l:1})}for(let i=(S.mt||[]).length-1;i>=0;i--){const m=S.mt[i];m.x-=m.v*.7;m.y+=m.v;m.l-=.012;if(m.l<=0||m.y>gy){if(m.y>gy)S.amp=Math.max(S.amp||0,16);S.mt.splice(i,1);continue}const g=c.createLinearGradient(m.x,m.y,m.x+m.v*7*.7,m.y-m.v*7);g.addColorStop(0,'#fff');g.addColorStop(1,rg(pal[0],0));c.strokeStyle=g;c.lineWidth=5;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x+m.v*7*.7,m.y-m.v*7);c.stroke();glw(c,m.x,m.y,20,pal[0],1)}}
 if(fx==='petals'){for(let i=0;i<50;i++){const x=((i*53+t*30)%W),y=((i*97+t*(40+i%5*8))%H);c.fillStyle=rg(pal[0],.6);c.beginPath();c.ellipse(x,y,7,3,t+i,0,TAU);c.fill()}}
 if(fx==='chains'){for(let i=0;i<9;i++){const x=W*(.08+i*.105),sw=Math.sin(t*1.2+i)*18;c.strokeStyle=rg('#ccc',.8);c.lineWidth=4;c.setLineDash([10,6]);c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+sw,gy*.5,x+sw*.4,gy*(.55+.4*Math.min(1,q*2)));c.stroke();c.setLineDash([])}glw(c,cx,gy-100,120,pal[0],.4)}
 if(fx==='portal'){const R=Math.min(W,H)*.28*Math.min(1,q*2+.2);for(let i=0;i<4;i++){c.strokeStyle=rg(i%2?'#fff':pal[0],.9);c.lineWidth=4-i*.6;c.setLineDash(i%2?[6,10]:[]);c.beginPath();c.arc(cx,H*.4,R*(1-i*.17),t*(i%2?-1:1)*(1+i*.4),t*(i%2?-1:1)*(1+i*.4)+TAU*.9);c.stroke()}c.setLineDash([]);glw(c,cx,H*.4,R*1.2,pal[0],.5)}
 if(fx==='crown'){const y=-100+Math.min(1,q*1.8)*(H*.72-190+100),sz=Math.min(W,H)*.09;glw(c,cx,y,sz*3,'#ffcc33',.5);pl(c,[[cx-sz,y+sz*.5],[cx-sz*.9,y-sz*.3],[cx-sz*.4,y],[cx,y-sz*.7],[cx+sz*.4,y],[cx+sz*.9,y-sz*.3],[cx+sz,y+sz*.5]]);fl(c,lg(c,cx,y-sz,cx,y+sz*.5,'#fff7c0','#c28a10'),'#fff',2);if(q>.55&&!S.cw){S.cw=1;S.amp=Math.max(S.amp||0,45);sfx('gong')}}}
async function flashback(K,x){const fb=FB[x.id];if(!fb)return K.story('LEGENDA');const {ov,S,Wt,CF}=K;const W=innerWidth,H=innerHeight;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;opacity:0;transition:opacity .9s';ov.appendChild(cv);const c=cv.getContext('2d');
 const cap=document.createElement('div');cap.style.cssText='position:absolute;left:0;right:0;top:7%;text-align:center;z-index:8;font:700 11px Orbitron;letter-spacing:.3em;color:#fff;text-shadow:0 0 10px '+fb.pal[0]+';opacity:0;transition:opacity .8s;padding:0 14px';cap.innerHTML=`<div style="color:${fb.pal[0]};margin-bottom:6px">${fb.era}</div><div style="font-size:15px;letter-spacing:.14em">${fb.who}</div>`;ov.appendChild(cap);
 const stl=ov.querySelector('.st'),p=stl.querySelector('p');stl.querySelector('small').textContent='KENANGAN PEMEGANG PERTAMA';
 const F={t0:performance.now(),fx:'',pg:0,sto:{}};let run=true,fxStart=performance.now(),amp=0;
 const bg=(t)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,fb.pal[1]);g.addColorStop(.7,'#000');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${.15+.4*Math.abs(Math.sin(t+i))})`;c.fillRect((i*131)%W,(i*71)%(H*.6),1.5,1.5)}
  c.fillStyle='#020104';c.beginPath();c.moveTo(0,H*.72);for(let x=0;x<=W;x+=30)c.lineTo(x,H*.62+Math.sin(x*.013+1)*H*.05+Math.sin(x*.04)*H*.02);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
  c.fillStyle='#010002';c.fillRect(0,H*.72,W,H*.3)};
 (function lp(n){if(!run)return;requestAnimationFrame(lp);const t=(n-F.t0)/1000,q=Math.min(1,(n-fxStart)/4200);F.sto.amp=0;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);bg(t);fbFx(c,W,H,t,F.fx,q,fb.pal,F.sto);figure(c,W,H,t,fb.kind,fb.pal,F.sto);
  c.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);const v=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');c.fillStyle=v;c.fillRect(0,0,W,H);
  if(F.sto.amp>S.amp)S.amp=F.sto.amp;c.fillStyle=`rgba(255,255,255,${.05*Math.random()})`;c.fillRect(0,0,W,H)})(performance.now());
 ov.querySelector('.mw').style.opacity=0;cv.style.opacity=1;cap.style.opacity=1;sfx('whoosh');await Wt(900);stl.classList.add('on');
 for(const [txt,fx] of fb.pg){F.fx=fx;F.sto={};fxStart=performance.now();if(fx==='skysplit')sfx('lgRise');if(fx==='lightning')fxBolt(ov,fb.pal[0]);if(fx==='shockwave')fxWave(ov,fb.pal[0],3);if(fx==='crown')sfx('lgRise');if(fx==='portal')sfx('domain');
  p.textContent='';for(let i=0;i<=txt.length;i++){p.textContent=txt.slice(0,i);if(i%3==0)sfx('hover');await Wt(30)}await Promise.race([K.tap(),Wt(3800)]);}
 stl.classList.remove('on');cap.style.opacity=0;cv.style.opacity=0;K.flash('#fff');fxBolt(ov,CF.c);fxWave(ov,CF.c,2);await Wt(700);run=false;cv.remove();cap.remove()}

function rankCfg(r){return {SS:{c:'#ff5ec8',c2:'#ffb0e8',st:6},'SS+':{c:'#ff9d3d',c2:'#ffe07a',st:7},SSS:{c:'#ff1e3c',c2:'#ffcc33',st:8}}[r]}
function kit(x,cls){const CF=rankCfg(x.r),d=x.sh?SHADOWS[x.id]:ITEMS[x.id];
 const ov=document.createElement('div');ov.id='myth';ov.className='m-'+cls;ov.style.setProperty('--c',CF.c);ov.style.setProperty('--c2',CF.c2);
 ov.innerHTML=`<canvas class="pc" style="z-index:1"></canvas><div class="vg"></div><div class="lbT"></div><div class="lbB"></div><div class="term"></div><div class="mw"></div><div class="nm"></div>
 <div class="st"><small></small><p></p><em>ketuk untuk lanjut</em></div>
 <div class="it"><div class="ic">${x.sh?`<canvas data-rig="${x.id}"></canvas>`:ico(d.icon,CF.c,'#fff')}</div><div class="stars">${'<i>&#9733;</i>'.repeat(CF.st)}</div><b>${d.n}</b><small>${x.sh?'PASUKAN BAYANGAN':(TYPE_NAME[d.type]||'ITEM')} • TINGKAT ${x.r}</small><div class="ef">${x.sh?'Kekuatan dasar '+d.pow+'. Prajurit limited edisi terbatas.':(d.eff||'')}</div><em>ketuk untuk menutup</em></div><div class="fl"></div>`;
 document.body.appendChild(ov);const cv=ov.querySelector('canvas.pc'),dp=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dp;cv.height=H*dp;const c=cv.getContext('2d');
 const S={amp:0,on:true},Wt=ms=>new Promise(r=>setTimeout(r,ms));
 const tap=()=>new Promise(r=>{const f=()=>{ov.removeEventListener('pointerdown',f);r()};ov.addEventListener('pointerdown',f)});
 const tw=(k,to,ms)=>new Promise(r=>{const a=S[k]||0,t0=performance.now();(function f(n){const q=Math.max(0,Math.min(1,(n-t0)/ms));S[k]=a+(to-a)*q;q<1?requestAnimationFrame(f):r()})(t0)});
 const flash=(col)=>{const f=ov.querySelector('.fl');f.style.background=col||'#fff';f.classList.remove('go');void f.offsetWidth;f.classList.add('go')};
 const title=(w,delay,cb)=>{const m=ov.querySelector('.mw');m.innerHTML=w.split('').map(ch=>`<span>${ch}</span>`).join('');return (async()=>{for(const s of m.children){s.classList.add('on');cb&&cb();await Wt(delay)}})()};
 const draw=fn=>{(function lp(n){if(!S.on)return;requestAnimationFrame(lp);const t=n/1000;c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);fn(c,W,H,t,S);if(S.amp>0){ov.style.transform=`translate(${(Math.random()-.5)*S.amp}px,${(Math.random()-.5)*S.amp}px)`;S.amp*=.93;if(S.amp<.3){S.amp=0;ov.style.transform=''}}})(performance.now())};
 const story=async(lbl)=>{const lore=LORE_&&LORE_[x.id]||(window.__LORE||{})[x.id]||['Sebuah kekuatan kuno bangkit.','Ia memilihmu.','Gunakan dengan bijak.'];const st=ov.querySelector('.st'),p=st.querySelector('p');st.querySelector('small').textContent=lbl;st.classList.add('on');
  for(const line of lore){p.textContent='';for(let i=0;i<=line.length;i++){p.textContent=line.slice(0,i);if(i%3==0)sfx('hover');await Wt(24)}await Promise.race([tap(),Wt(3400)])}st.classList.remove('on');await Wt(450)};
 const reveal=async()=>{fxBolt(ov,CF.c);fxWave(ov,CF.c,3);S.amp=40;ov.querySelector('.mw').style.opacity=0;ov.querySelector('.term').style.opacity=0;const it=ov.querySelector('.it');it.classList.add('on');RIG.scan(ov);const rc=ov.querySelector('.ic canvas');if(rc){RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),150)}
  const sl=ov.querySelectorAll('.stars i');for(let i=0;i<sl.length;i++){await Wt(150);sl[i].classList.add('on');bell(1318*Math.pow(1.122,i),0,.08,1.2,.7)}await Promise.race([tap(),Wt(14000)])};
 const end=async()=>{sfx('close');ov.classList.add('out');await Wt(600);S.on=false;ov.remove();duck&&duck(1,1.5)};
 return {ov,c,W,H,S,Wt,tw,flash,title,draw,story,reveal,end,tap,CF,d};
}
// ---- SS : GERHANA (tenang, elegan, sakura) ----
async function sceneSS(x){const K=kit(x,'ss');const {ov,S,Wt,tw,flash,title,draw,story,reveal,end,CF}=K;duck&&duck(.06,1.5);
 const petals=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:Math.random()*6.28,s:.3+Math.random()*.7,w:Math.random()*6}));
 const stars=Array.from({length:90},()=>({x:Math.random(),y:Math.random()*.8,a:Math.random()}));S.cover=0;S.petal=0;S.corona=0;S.flare=0;
 draw((c,W,H,t,S)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05000c');g.addColorStop(1,'#1c0630');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(const s of stars){c.fillStyle=`rgba(255,255,255,${.2+.5*Math.abs(Math.sin(t+s.a*9))})`;c.fillRect(s.x*W,s.y*H,1.6,1.6)}
  const cx=W/2,cy=H*.4,R=Math.min(W,H)*.19;const lit=1-S.cover;
  glw(c,cx,cy,R*(2.6+S.corona*2),CF.c,.18+S.corona*.5);
  if(S.cover>.85){for(let i=0;i<48;i++){const a=i*TAU/48+t*.1,L=R*(1.5+Math.sin(t*2+i)*.35)*(1+S.corona);c.strokeStyle=rg(CF.c2,.25*S.corona);c.lineWidth=2;c.beginPath();c.moveTo(cx+Math.cos(a)*R*1.05,cy+Math.sin(a)*R*1.05);c.lineTo(cx+Math.cos(a)*L,cy+Math.sin(a)*L);c.stroke()}}
  c.beginPath();c.arc(cx,cy,R,0,TAU);c.fillStyle=lg(c,cx-R,cy-R,cx+R,cy+R,'#fff0f8',CF.c);c.fill();
  const mx=cx-(1-S.cover)*R*3.1;c.beginPath();c.arc(mx,cy,R*1.02,0,TAU);c.fillStyle='#04000a';c.fill();c.strokeStyle=rg(CF.c,.5);c.lineWidth=2;c.stroke();
  if(S.cover>.96){c.strokeStyle=rg('#fff',.9*S.corona);c.lineWidth=3;c.beginPath();c.arc(cx,cy,R*1.03,0,TAU);c.stroke();const fx=cx+R*.98,fy=cy-R*.14;glw(c,fx,fy,R*(.5+S.flare),'#fff',.95);c.strokeStyle=rg('#fff',.8);c.lineWidth=2;c.beginPath();c.moveTo(fx-R*(.9+S.flare),fy);c.lineTo(fx+R*(.9+S.flare),fy);c.moveTo(fx,fy-R*.5);c.lineTo(fx,fy+R*.5);c.stroke()}
  if(S.petal>0)for(const p of petals){p.y+=.0016*p.s*S.petal+.0004;p.x+=Math.sin(t*.8+p.w)*.0007;if(p.y>1.05){p.y=-.05;p.x=Math.random()}p.r+=.02;c.save();c.translate(p.x*W,p.y*H);c.rotate(p.r);c.fillStyle=rg(CF.c,.55*Math.min(1,S.petal));c.beginPath();c.ellipse(0,0,6*p.s+3,3*p.s+1.5,0,0,TAU);c.fill();c.restore()}});
 ov.querySelector('.lbT').style.height='10%';ov.querySelector('.lbB').style.height='10%';
 for(let i=0;i<3;i++){sfx('heartbeat',.9);await Wt(1000)}sfx('riser',6);bell(880,0,.1,2,.7);
 const nm=ov.querySelector('.nm');nm.textContent='[ ORACLE ] Gerhana dimulai di atas langit Seoul...';nm.classList.add('on');
 await tw('cover',1,5200);S.amp=6;sfx('boom');flash('#ffd6f4');nm.classList.remove('on');tw('corona',1,1800);tw('flare',.6,2500);
 [1046,1318,1568,2093].forEach((f,i)=>setTimeout(()=>bell(f,0,.1,2.4,.8),i*260));
 await title('MYTHIC',230,()=>sfx('n_info'));tw('petal',1,2000);await Wt(2400);
 ov.querySelector('.mw').style.transition='all .9s';ov.querySelector('.mw').style.top='14%';ov.querySelector('.mw').style.fontSize='clamp(16px,5vw,28px)';
 await flashback(K,x);sfx('levelup');flash('#ff5ec8');S.amp=8;await reveal();await end();duck&&duck(1,1.5)}
// ---- SS+ : LANGIT RETAK (ledakan, retakan, meteor) ----
async function sceneSP(x){const K=kit(x,'sp');const {ov,S,Wt,tw,flash,title,draw,story,reveal,end,CF}=K;duck&&duck(.06,1.5);
 const rnd=(a,b)=>a+Math.random()*(b-a);const cr=[];const mk=(px,py,a,L,dep)=>{if(dep>3)return;const pts=[[px,py]];let X=px,Y=py;const n=7;for(let i=0;i<n;i++){a+=rnd(-.5,.5);X+=Math.cos(a)*L/n;Y+=Math.sin(a)*L/n;pts.push([X,Y])}cr.push({pts,dep});if(dep<3)for(let i=2;i<n;i+=2)if(Math.random()<.7)mk(pts[i][0],pts[i][1],a+rnd(-1.1,1.1),L*.55,dep+1)};
 const W0=innerWidth,H0=innerHeight;for(let i=0;i<9;i++)mk(W0/2,H0*.45,i*TAU/9+rnd(-.2,.2),Math.max(W0,H0)*.5,0);
 const shards=Array.from({length:42},()=>({x:rnd(0,W0),y:rnd(0,H0),a:rnd(0,6.28),s:rnd(30,120),vy:rnd(2,9),vr:rnd(-.1,.1),vx:rnd(-3,3)}));
 const met=[];const emb=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:.4+Math.random()}));S.crack=0;S.shat=0;S.rift=0;S.meteor=0;S.zoom=1;
 draw((c,W,H,t,S)=>{c.save();c.translate(W/2,H*.45);c.scale(S.zoom,S.zoom);c.translate(-W/2,-H*.45);const g=c.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.max(W,H));g.addColorStop(0,S.shat?'#5a2000':'#1c0a00');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(-W,-H,W*3,H*3);
  if(S.rift>0){const rw=S.rift*W*.22,rh=S.rift*H*.62;const gg=c.createRadialGradient(W/2,H*.45,0,W/2,H*.45,rh);gg.addColorStop(0,'#fff');gg.addColorStop(.35,CF.c2);gg.addColorStop(.7,rg(CF.c,.6));gg.addColorStop(1,rg(CF.c,0));c.fillStyle=gg;c.beginPath();c.ellipse(W/2,H*.45,rw,rh,0,0,TAU);c.fill();for(let i=0;i<8;i++){c.strokeStyle=rg('#fff',.5);c.lineWidth=2;c.beginPath();const a=rnd(0,TAU);c.moveTo(W/2,H*.45);c.lineTo(W/2+Math.cos(a)*rh*1.3,H*.45+Math.sin(a)*rh*1.3);c.stroke()}}
  for(const e of emb){e.y-=.0016*e.s*(1+S.rift*2);if(e.y<-.05){e.y=1.05;e.x=Math.random()}glw(c,e.x*W+Math.sin(t+e.s*9)*10,e.y*H,3.5*e.s,i2c(e),.9)}
  function i2c(e){return e.s>.8?CF.c2:CF.c}
  if(S.meteor>0){if(Math.random()<.18*S.meteor)met.push({x:rnd(0,W*1.3),y:-20,v:rnd(10,20),l:1});for(let i=met.length-1;i>=0;i--){const q=met[i];q.x-=q.v*.8;q.y+=q.v;q.l-=.012;if(q.l<=0){met.splice(i,1);continue}const gr=c.createLinearGradient(q.x,q.y,q.x+q.v*7,q.y-q.v*8);gr.addColorStop(0,rg('#fff',q.l));gr.addColorStop(1,rg(CF.c,0));c.strokeStyle=gr;c.lineWidth=4;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x+q.v*7*.8,q.y-q.v*7);c.stroke();glw(c,q.x,q.y,18,CF.c2,q.l)}}
  if(!S.shat&&S.crack>0){for(const k of cr){const n=Math.max(0,Math.min(k.pts.length,Math.ceil(S.crack*k.pts.length*(1+(3-k.dep)*.2))));if(n<2)continue;c.strokeStyle=rg('#fff',.95);c.lineWidth=3.2-k.dep*.7;c.shadowColor=CF.c;c.shadowBlur=14;c.beginPath();c.moveTo(k.pts[0][0],k.pts[0][1]);for(let i=1;i<n;i++)c.lineTo(k.pts[i][0],k.pts[i][1]);c.stroke();c.shadowBlur=0}}
  if(S.shat){for(const s of shards){s.y+=s.vy*S.shat;s.x+=s.vx;s.a+=s.vr;c.save();c.translate(s.x,s.y);c.rotate(s.a);pl(c,[[0,-s.s*.6],[s.s*.5,s.s*.4],[-s.s*.4,s.s*.3]]);fl(c,rg('#220a00',.88),rg(CF.c2,.9),1.6);c.restore()}}
  c.restore()});
 const nm=ov.querySelector('.nm');S.amp=2;sfx('heartbeat',1.3);await Wt(800);sfx('heartbeat',1.5);await Wt(700);
 try{dangerAlert('ENERGI SS+ TERDETEKSI',2600)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}sfx('siren');
 const cr1=tw('crack',1,3200);for(let i=0;i<5;i++){await Wt(560);sfx('crack');S.amp=10+i*6;try{vib([60,40,120])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}await cr1;
 sfx('boom');sfx('thunder');S.amp=60;flash('#fff');S.shat=1;tw('rift',1,1400);tw('zoom',1.35,3000);S.meteor=1;sfx('meteor');setTimeout(()=>sfx('meteor'),500);await Wt(900);
 const m=ov.querySelector('.mw');m.innerHTML='TRANSCENDENT'.split('').map(ch=>`<span class="on">${ch}</span>`).join('');m.classList.add('slam');sfx('boom');sfx('arBoom');S.amp=48;flash(CF.c2);await Wt(2200);
 m.style.transition='all .8s';m.style.top='7%';m.style.fontSize='clamp(16px,5vw,28px)';S.meteor=.4;await flashback(K,x);sfx('thunder');flash('#fff');S.amp=30;await reveal();await end()}
// ---- SSS : TAKHTA RAJA BAYANGAN (terminal, pasukan berlutut, mahkota) ----
async function sceneSSS(x){const K=kit(x,'sss');const {ov,S,Wt,tw,flash,title,draw,story,reveal,end,CF}=K;duck&&duck(.04,1.5);
 const term=ov.querySelector('.term');const line=async(txt,cls,ms)=>{const d=document.createElement('div');if(cls)d.className=cls;term.appendChild(d);for(let i=0;i<=txt.length;i++){d.textContent=txt.slice(0,i);await Wt(ms||18)}};
 const army=Array.from({length:19},(_,i)=>({x:(i+.5)/19,row:i%3,ph:Math.random()*6}));S.army=0;S.eyes=0;S.pillar=0;S.crown=0;S.ring=0;S.red=0;
 draw((c,W,H,t,S)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);if(S.red>0){const g=c.createRadialGradient(W/2,H*.5,0,W/2,H*.5,Math.max(W,H)*.8);g.addColorStop(0,rg('#ff1e3c',.35*S.red));g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,H)}
  for(let y=0;y<H;y+=4){c.fillStyle='rgba(255,30,60,.04)';c.fillRect(0,y,W,1)}
  if(S.pillar>0){const pw=W*.22*S.pillar;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,rg('#fff',.9));g.addColorStop(.5,rg('#ffcc33',.45));g.addColorStop(1,rg('#ff1e3c',.1));c.fillStyle=g;c.fillRect(W/2-pw/2,0,pw,H);glw(c,W/2,H*.7,W*.5*S.pillar,'#ff1e3c',.3)}
  const gy=H*.78;for(const a of army){if(S.army<=0)break;const rise=Math.max(0,Math.min(1,S.army*1.6-a.row*.2-Math.abs(a.x-.5)*.5));if(rise<=0)continue;const X=a.x*W,sc=.6+a.row*.22,Y=gy+a.row*28,h=70*sc,kn=Math.sin(t+a.ph)*1.5;c.save();c.translate(X,Y+(1-rise)*60);c.globalAlpha=rise;c.fillStyle='#050205';c.strokeStyle=rg('#ff1e3c',.5);c.lineWidth=1.2;
   c.beginPath();c.moveTo(-16*sc,0);c.lineTo(-12*sc,-h*.6);c.lineTo(-20*sc,-h*.78+kn);c.lineTo(-8*sc,-h*.9);c.lineTo(8*sc,-h*.9);c.lineTo(20*sc,-h*.78+kn);c.lineTo(12*sc,-h*.6);c.lineTo(16*sc,0);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,-h*1.02+kn,9*sc,0,TAU);c.fill();c.stroke();c.fillRect(-2*sc,-h*.6,4*sc,h*.6);
   if(S.eyes>a.x*1.05-.05){glw(c,-3.5*sc,-h*1.03+kn,7*sc,'#ff1e3c',1);glw(c,3.5*sc,-h*1.03+kn,7*sc,'#ff1e3c',1)}c.restore()}
  if(S.crown>0){const cy=-120+S.crown*(H*.38+120),cx=W/2,sz=Math.min(W,H)*.2;glw(c,cx,cy,sz*1.6,'#ffcc33',.6*S.crown);c.save();c.translate(cx,cy);pl(c,[[-sz,sz*.5],[-sz*.9,-sz*.4],[-sz*.45,sz*.05],[0,-sz*.7],[sz*.45,sz*.05],[sz*.9,-sz*.4],[sz,sz*.5]]);fl(c,lg(c,0,-sz,0,sz*.6,'#fff7c0','#c28a10'),'#fff',3);c.fillStyle=lg(c,0,0,0,sz*.5,'#8a1a10','#ff1e3c');c.fillRect(-sz,sz*.5,sz*2,sz*.22);c.strokeStyle='#fff';c.strokeRect(-sz,sz*.5,sz*2,sz*.22);glw(c,0,-sz*.1,sz*.35,'#ff1e3c',1);c.fillStyle='#ff1e3c';c.beginPath();c.arc(0,-sz*.1,sz*.13,0,TAU);c.fill();c.restore()}
  if(S.ring>0){for(let i=0;i<3;i++){const q=Math.max(0,(S.ring*1.4-i*.2));if(q<=0||q>=1)continue;c.strokeStyle=rg(i%2?'#ffcc33':'#ff1e3c',1-q);c.lineWidth=6;c.beginPath();c.ellipse(W/2,H*.5,q*W*.9,q*H*.45,0,0,TAU);c.stroke()}}});
 try{dangerAlert('KEHENDAK RAJA TERDETEKSI',2800)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}ov.classList.add('tear');setTimeout(()=>ov.classList.remove('tear'),500);sfx('siren');S.amp=14;
 await line(`> ORACLE v${NOCTIS.meta.ver} :: memindai energi...`,'',16);sfx('click');await Wt(300);
 await line('> sumber: PANGGILAN TERLARANG','',16);await Wt(250);
 await line('[ ERROR ] BATAS TINGKAT DIPATAHKAN','er',22);sfx('alarm');ov.classList.add('tear');setTimeout(()=>ov.classList.remove('tear'),350);S.amp=26;await Wt(500);
 await line('[ ERROR ] ANOMALI TAK TERKLASIFIKASI','er',22);sfx('alarm');ov.classList.add('tear');setTimeout(()=>ov.classList.remove('tear'),350);S.amp=30;await Wt(500);
 await line('[ ERROR ] OVERRIDE... 3','er',30);sfx('heartbeat',1.6);await Wt(650);await line('[ ERROR ] OVERRIDE... 2','er',30);sfx('heartbeat',1.8);await Wt(650);await line('[ ERROR ] OVERRIDE... 1','er',30);sfx('heartbeat',2);await Wt(700);
 term.style.transition='opacity .4s';term.style.opacity=0;flash('#000');await Wt(1400);
 S.red=1;sfx('domain');tw('pillar',1,1500);await Wt(900);
 const nm=ov.querySelector('.nm');nm.textContent='SELURUH PASUKAN BERLUTUT';nm.classList.add('on');tw('army',1,3600);tw('eyes',1.1,3600);for(let i=0;i<6;i++){setTimeout(()=>{sfx('sqCall');S.amp=10},i*600)}await Wt(3800);nm.classList.remove('on');
 sfx('lgRise');tw('crown',1,2600);for(let i=0;i<4;i++){setTimeout(()=>sfx('heartbeat',1.8),i*650)}await Wt(2700);
 sfx('boom');sfx('arBoom');sfx('thunder');S.amp=80;flash('#fff');tw('ring',1,1800);setTimeout(()=>{flash('#ff1e3c')},350);
 const m=ov.querySelector('.mw');m.style.top='12%';await title('SOVEREIGN',150,()=>{sfx('lgHit',3);S.amp=36});sfx('gong');await Wt(2400);
 m.style.transition='all .8s';m.style.top='5%';m.style.fontSize='clamp(16px,5vw,28px)';await flashback(K,x);sfx('boom');flash('#ffcc33');S.amp=40;await reveal();await end()}


// ===== 10 ITEM SSS: tiap barang punya scene sendiri =====
const NI={
 h_sss:{lim:1,n:'Helm Penguasa Kegelapan',type:'armor',slot:'head',r:'SSS',price:380000,icon:'helmking',stats:{VIT:60,INT:50,STR:30},fx:{hp:1200,dmg:10,mp:200},eff:'Max HP +1.200, damage +10%, Max MP +200.',desc:'Helm yang ditempa dari bayangan seorang raja yang menolak tunduk.',vis:{acc:{crown:'#ff1e3c'}}},
 n_sss:{lim:1,n:'Kalung Mata Kekosongan',type:'acc',slot:'neck',r:'SSS',price:360000,icon:'voideye',stats:{PER:60,INT:40},fx:{crit:15,dmg:8},eff:'Peluang kritis +15%, damage +8%.',desc:'Mata yang tidak pernah berkedip dan melihat semua yang akan terjadi.'},
 r_sss2:{lim:1,n:'Cincin Segel Waktu',type:'acc',slot:'ring',r:'SSS',price:360000,icon:'ringtime',stats:{AGI:50,INT:40},fx:{crit:12,mp:250,hp:400},eff:'Kritis +12%, Max MP +250, Max HP +400.',desc:'Segel yang menahan jarum waktu agar tidak berputar mundur.'},
 f_sss:{lim:1,n:'Sepatu Pejalan Dimensi',type:'armor',slot:'feet',r:'SSS',price:340000,icon:'bootdim',stats:{AGI:80,VIT:30},fx:{crit:10,hp:500,dmg:6},eff:'Kritis +10%, Max HP +500, damage +6%.',desc:'Setiap langkahnya meninggalkan jejak di dimensi yang berbeda.',vis:{boot:'#14003a'}},
 g_sss:{lim:1,n:'Sarung Tangan Penggenggam Bintang',type:'armor',slot:'hands',r:'SSS',price:340000,icon:'glovestar',stats:{STR:70,PER:30},fx:{dmg:22,crit:6},eff:'Damage +22%, kritis +6%.',desc:'Tangan yang pernah menggenggam sebuah bintang hingga padam.',vis:{glove:'#10002a'}}
};
Object.assign(ITEMS,NI);
Object.assign(SHADOWS,{sh_veyra:{lim:1,n:'Veyra, Ratu Bayangan',r:'SSS',icon:'shadow',pow:3000},sh_zahar:{lim:1,n:'Zahar, Algojo Tanpa Wajah',r:'SSS',icon:'skull',pow:3100}});
ITEMS.a_sss.r='SS+';SHADOWS.sh_sss.r='SS+';SHADOWS.sh_sss.n='Eryx, Raja Bayangan';SHADOWS.sh_sss.pow=2100;
window.LPOOL.SSS=['w_sss','h_sss','n_sss','s_noct','r_sss','r_sss2','f_sss','g_sss','sh_veyra','sh_zahar'];window.LPOOL['SS+']=['w_sp','n_sp','c_sp','s_phoenix','sh_sp','a_sss','sh_sss'];
try{window.__LORE.a_sss=['Seratus raja jatuh dalam satu malam.','Bayangan mereka menolak pergi dan menyatu menjadi baja.','Zirah ini tidak dipakai. Ia dipatuhi.'];window.__LORE.sh_sss=['Dahulu ada raja yang menolak mati.','Bayangannya berdiri lebih lama daripada takhtanya.','Kini Eryx berlutut pada satu orang: kamu.'];Object.assign(window.__LORE,{
 h_sss:['Seorang raja menolak berlutut di hadapan malam.','Bayangannya merayap dan menempa dirinya menjadi sebuah helm.','Siapa pun yang memakainya akan mendengar bisikan seluruh kerajaan yang pernah jatuh.'],
 n_sss:['Di langit ada sebuah mata yang tidak pernah berkedip.','Ia melihat setiap kemungkinan dan menolak semuanya kecuali satu.','Ketika ia menjatuhkan air matanya, jadilah kalung ini.'],
 r_sss2:['Waktu pernah berputar mundur satu kali saja.','Seorang penjaga mengorbankan seluruh usianya untuk menahan jarum itu.','Segelnya kini melingkar di jarimu, dan waktu patuh.'],
 f_sss:['Seorang pengelana ingin melihat ujung dunia.','Ia terus berjalan melewati dimensi demi dimensi dan tak pernah pulang.','Sepatunya masih berjalan, mencari jejak langkah berikutnya.'],
 g_sss:['Sebuah bintang jatuh dan memohon untuk tidak padam.','Sebuah tangan menggenggamnya, dan cahayanya mengalir ke dalam sarung tangan itu.','Sejak itu setiap kepalan membawa sisa bintang yang sekarat.'],
 sh_veyra:['Veyra memerintah kerajaan di dalam cermin hitam.','Ia tidak pernah keluar, sampai seseorang memanggil namanya tiga kali.','Kini ia bangkit dari kegelapan, dan malam adalah jubahnya.'],
 sh_zahar:['Zahar adalah algojo yang wajahnya dibuang oleh kerajaan sendiri.','Lonceng berbunyi sekali untuk setiap kepala yang ia potong.','Lonceng terakhir akan berbunyi untuk musuhmu.']});
 for(const k in NI){ITEMS[k].desc=window.__LORE[k][0]+' '+window.__LORE[k][2]}}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e))}
// model baru
D.sh_veyra=shBase({h:320,w:330,gw:76,pal:{b1:'#080210',b2:'#2a0a4a',rim:'#b56bff',eye:'#f0d8ff',metal:'#14062a'},bloom:36,draw(c,t,m,A,cf){
  const P=cf.pal,br=Math.sin(t*1.5)*2,wv=i=>Math.sin(t*1.8-i*.5)*8;
  for(let i=0;i<9;i++){const a=-2.5+i*.62,L=130+Math.sin(t+i)*14;c.strokeStyle=rg(P.rim,.5);c.lineWidth=3;c.beginPath();c.moveTo(0,-230+br);c.quadraticCurveTo(Math.cos(a)*L*.5,-230+Math.sin(a)*L*.4-30,Math.cos(a)*L,-190+Math.sin(a)*L*.7+wv(i));c.stroke()}
  c.beginPath();c.moveTo(-26,-214+br);c.lineTo(26,-214+br);c.lineTo(48+wv(0),-90);for(let i=0;i<9;i++)c.lineTo(48-i*12+wv(i),-14+(i%2?-10:8));c.lineTo(-48+wv(9),-90);c.closePath();fl(c,lg(c,0,-214,0,0,'#2a0a4a','#05010a'),P.rim,1.6);
  c.strokeStyle=rg(P.rim,.7);c.lineWidth=1.6;c.beginPath();c.moveTo(0,-200+br);c.quadraticCurveTo(-20,-120,-10+wv(2),-20);c.moveTo(0,-200+br);c.quadraticCurveTo(20,-120,10+wv(5),-20);c.stroke();
  c.beginPath();c.moveTo(-22,-216+br);c.lineTo(22,-216+br);c.lineTo(14,-180+br);c.lineTo(-14,-180+br);c.closePath();fl(c,'#14062a',P.rim,1.4);
  c.beginPath();c.arc(0,-236+br,15,0,TAU);fl(c,lg(c,0,-250,0,-222,'#d8c0e8','#6a4a7a'),'#fff',1);
  for(let i=0;i<8;i++){const a=-2.8+i*.4;c.beginPath();c.moveTo(Math.cos(a)*10,-240+br+Math.sin(a)*8);c.quadraticCurveTo(Math.cos(a)*40,-230+Math.sin(a)*30+wv(i),Math.cos(a)*64+wv(i+2),-130+Math.sin(a)*20+wv(i));c.strokeStyle='#0a0412';c.lineWidth=9;c.stroke();c.strokeStyle=rg(P.rim,.5);c.lineWidth=1.4;c.stroke()}
  c.beginPath();c.moveTo(-18,-246+br);c.lineTo(18,-246+br);c.lineTo(14,-232+br);c.lineTo(-14,-232+br);c.closePath();fl(c,'rgba(10,2,20,.75)',P.rim,1);glw(c,-6,-238+br,7,P.eye,1);glw(c,6,-238+br,7,P.eye,1);
  for(let i=-3;i<=3;i++){pl(c,[[i*6-2,-250+br],[i*7,-282+br-(3-Math.abs(i))*6],[i*6+2,-250+br]]);fl(c,'#14062a',P.rim,1.2)}
  c.save();c.translate(54,-80);c.rotate(.08);c.fillStyle='#14062a';c.fillRect(-2,-170,4,250);c.strokeStyle=P.rim;c.strokeRect(-2,-170,4,250);for(let i=0;i<5;i++){c.beginPath();c.ellipse(Math.cos(i*1.26)*12,-178+Math.sin(i*1.26)*12,8,12,i*1.26,0,TAU);fl(c,'#05010a',P.rim,1.4)}glw(c,0,-178,22,P.rim,.7);c.restore();
  for(let i=0;i<14;i++){const q=(t*.3+i/14)%1;glw(c,Math.sin(i*6)*110,-q*300,3.5*(1-q),P.rim,1-q)}}});
D.sh_zahar=shBase({h:330,w:340,gw:80,pal:{b1:'#0a0204',b2:'#3a0a10',rim:'#ff3a3a',eye:'#fff',metal:'#1a0608'},bloom:34,draw(c,t,m,A,cf){
  const P=cf.pal,br=Math.sin(t*1.3)*2,sw=Math.sin(t*1.4)*.04;
  c.beginPath();c.moveTo(-70,-180+br);c.lineTo(70,-180+br);c.lineTo(86+Math.sin(t)*4,-6);for(let i=0;i<8;i++)c.lineTo(86-i*24.5+Math.sin(t*1.5+i)*5,-6+(i%2?-14:6));c.lineTo(-86,-6);c.closePath();fl(c,lg(c,0,-180,0,0,'#2a0608','#030102'),rg(P.rim,.7),1.6);
  for(const s of [-1,1]){pl(c,[[s*40,-186+br],[s*92,-196+br],[s*100,-150+br],[s*46,-140+br]]);fl(c,P.metal,P.rim,1.8);for(let i=0;i<3;i++){pl(c,[[s*(56+i*14),-194+br],[s*(60+i*14),-226-i*8+br],[s*(68+i*14),-192+br]]);fl(c,'#ffcc33','#fff',1)}}
  c.beginPath();c.moveTo(-26,-196+br);c.quadraticCurveTo(0,-250+br,26,-196+br);c.lineTo(20,-176+br);c.lineTo(-20,-176+br);c.closePath();fl(c,'#0a0204',rg(P.rim,.6),1.4);
  c.beginPath();c.ellipse(0,-200+br,14,18,0,0,TAU);fl(c,'#d8d0cc','#fff',1);glw(c,0,-204+br,9,P.rim,1);c.fillStyle='#200';c.beginPath();c.arc(0,-204+br,2.6,0,TAU);c.fill();
  for(let i=0;i<5;i++){const y=-160+i*26;c.strokeStyle='#8a8a92';c.lineWidth=4;c.setLineDash([9,5]);c.beginPath();c.moveTo(-64,y+br);c.quadraticCurveTo(0,y+22+Math.sin(t*2+i)*4,64,y-14+br);c.stroke();c.setLineDash([])}
  c.save();c.translate(96,-130+br);c.rotate(-.18+sw);c.fillStyle='#1a0608';c.fillRect(-3,-120,6,260);c.strokeStyle=P.rim;c.strokeRect(-3,-120,6,260);c.beginPath();c.moveTo(0,-120);c.quadraticCurveTo(-120,-130,-132,-30);c.quadraticCurveTo(-90,-80,0,-90);c.closePath();fl(c,lg(c,-130,-120,0,-60,'#fff','#ff3a3a'),'#fff',2);glw(c,-90,-80,50,P.rim,.5+Math.sin(t*3)*.15);c.restore();
  for(const s of [-1,1]){c.fillStyle='#14080a';c.fillRect(s*34-18,-40,36,40);c.strokeStyle=rg(P.rim,.6);c.strokeRect(s*34-18,-40,36,40)}
  for(let i=0;i<12;i++){const q=(t*.3+i/12)%1;glw(c,Math.sin(i*9)*120,-q*300,3.2*(1-q),P.rim,1-q)}}});
async function say(K,label,txt,ms){const st=K.ov.querySelector('.st'),p=st.querySelector('p');st.querySelector('small').textContent=label;st.classList.add('on');p.textContent='';let skip=false,done=null;const h=()=>{if(done)done();else skip=true};K.ov.addEventListener('pointerdown',h);for(let i=0;i<=txt.length&&!skip;i++){p.textContent=txt.slice(0,i);if(i%3==0)sfx('hover');await K.Wt(26)}p.textContent=txt;await Promise.race([new Promise(r=>done=r),K.Wt(ms||2600)]);K.ov.removeEventListener('pointerdown',h)}
const hide=K=>K.ov.querySelector('.st').classList.remove('on');
const fin=async K=>{hide(K);await K.reveal();await K.end()};
const GRAD=(c,H,a,b,m)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);if(m)g.addColorStop(.7,m);g.addColorStop(1,b);c.fillStyle=g};
const NAME=(K,s,ms)=>{const n=K.ov.querySelector('.nm');n.textContent=s;n.classList.add('on');setTimeout(()=>n.classList.remove('on'),ms||2200)};
// 1 NOCTIS (senjata)
async function scSword(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#ff3a4a');const st=Array.from({length:170},()=>({x:Math.random(),y:Math.random()*.75,a:Math.random()*6,s:Math.random()}));const pt=[];const cr=Array.from({length:14},(_,i)=>({a:-PI*(.08+i*.062),l:.4+Math.random()*.5}));S.star=0;S.forge=0;S.blade=0;S.hit=0;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#02030c','#1a0408','#0a0820');c.fillRect(0,0,W,H);for(const s of st){c.fillStyle=`rgba(255,255,255,${S.star*(.25+.6*Math.abs(Math.sin(t*1.5+s.a)))})`;c.fillRect(s.x*W,s.y*H,1+s.s*1.6,1+s.s*1.6)}
  const cx=W/2,gy=H*.76,L=H*.46,tip=-H*.05+S.blade*(gy+4+H*.05),bw=Math.min(W,H)*.045;glw(c,cx,H*.28,H*.5,'#6a7aff',.14*S.star);
  if(S.forge>0){for(let i=0;i<4;i++)pt.push({x:Math.random()*W,y:Math.random()*H*.7,l:0});const tx=cx,ty=tip-L*.5;for(let i=pt.length-1;i>=0;i--){const p=pt[i];p.l+=.03;p.x+=(tx-p.x)*.07;p.y+=(ty-p.y)*.07;if(p.l>1||Math.hypot(tx-p.x,ty-p.y)<10){pt.splice(i,1);continue}c.strokeStyle=rg('#fff',.85*S.forge);c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-(tx-p.x)*.25,p.y-(ty-p.y)*.25);c.stroke()}}
  c.fillStyle='#04020a';c.fillRect(0,gy,W,H-gy);c.strokeStyle='rgba(255,60,80,.25)';for(let i=0;i<8;i++){c.beginPath();c.moveTo(0,gy+i*i*3);c.lineTo(W,gy+i*i*3);c.stroke()}
  if(S.forge>0){glw(c,cx,tip-L*.5,L*.7,'#ff3a4a',.3*S.forge);const a=Math.min(1,S.forge*S.blade*3+.0);c.globalAlpha=Math.max(.15,Math.min(1,S.blade*2+.15));
   pl(c,[[cx,tip],[cx-bw,tip-L*.74],[cx-bw*.8,tip-L*.84],[cx+bw*.8,tip-L*.84],[cx+bw,tip-L*.74]]);fl(c,lg(c,cx-bw,tip,cx+bw,tip,'#fff','#ff3a4a'),'#fff',2);c.strokeStyle='#ff1e3c';c.lineWidth=3;c.beginPath();c.moveTo(cx,tip-8);c.lineTo(cx,tip-L*.8);c.stroke();
   for(const s of [-1,1]){pl(c,[[cx+s*bw*.8,tip-L*.84],[cx+s*bw*3.6,tip-L*.9],[cx+s*bw*2.8,tip-L*.78],[cx+s*bw*1.4,tip-L*.8]]);fl(c,'#14080e','#ffcc33',2)}
   c.fillStyle='#14080e';c.fillRect(cx-5,tip-L*.98,10,L*.14);c.strokeStyle='#ffcc33';c.strokeRect(cx-5,tip-L*.98,10,L*.14);glw(c,cx,tip-L,18,'#ffcc33',1);c.beginPath();c.arc(cx,tip-L,8,0,TAU);fl(c,'#fff','#ffcc33',2);c.globalAlpha=1}
  if(S.hit>0){for(let i=0;i<3;i++){const q=Math.max(0,S.hit*1.5-i*.18);if(q<=0||q>=1)continue;c.strokeStyle=rg(i%2?'#ffcc33':'#ff3a4a',1-q);c.lineWidth=8-i*2;c.beginPath();c.ellipse(cx,gy,q*W*.9,q*H*.16,0,0,TAU);c.stroke()}for(const k of cr){c.strokeStyle=rg('#ff6a6a',.9);c.lineWidth=3;c.beginPath();c.moveTo(cx,gy);let X=cx,Y=gy;for(let j=1;j<=6;j++){X+=Math.cos(k.a)*S.hit*W*k.l/6*1.2+Math.sin(j*3)*5;Y+=Math.abs(Math.sin(k.a))*S.hit*H*.02*j+2;c.lineTo(X,Y)}c.stroke()}glw(c,cx,gy,W*.5*S.hit,'#ff1e3c',.35*(1-S.hit))}});
 sfx('heartbeat',.9);await tw('star',1,1800);await say(K,'KISAH NOCTIS','Dahulu, malam tidak punya penjaga.',2300);
 S.forge=1;sfx('riser',9);tw('blade',.5,5200);await say(K,'KISAH NOCTIS','Seorang penjaga mengumpulkan cahaya bintang terakhir, lalu menempanya menjadi satu pedang.',3200);
 sfx('lgRise');sfx('siren');S.amp=16;await say(K,'KISAH NOCTIS','Pedang itu bernama Noctis. Hanya sang raja yang boleh memanggil namanya.',2600);hide(K);
 await tw('blade',1,700);sfx('boom');sfx('thunder');sfx('arBoom');S.amp=100;flash('#fff');tw('hit',1,2000);setTimeout(()=>flash('#ff1e3c'),400);await Wt(500);title('NOCTIS',200,()=>{sfx('lgHit',3);S.amp=40});await Wt(2600);await fin(K)}
// 2 HELM
async function scHelm(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#9b2bff');const half=[[0,-132],[30,-124],[52,-100],[62,-60],[58,-18],[46,14],[34,30],[24,50],[10,58],[0,60]];const pts=[...half,...half.slice(0,-1).reverse().map(p=>[-p[0],p[1]])];
 const sp=Array.from({length:120},()=>({a:Math.random()*TAU,r:.3+Math.random()*.7,s:.3+Math.random()}));S.vortex=0;S.helm=0;S.fill=0;S.eye=0;S.tend=0;S.ring=0;
 draw((c,W,H,t,S)=>{c.fillStyle='#030008';c.fillRect(0,0,W,H);const cx=W/2,cy=H*.42,u=Math.min(W,H)/330;
  if(S.vortex>0)for(const p of sp){const a=p.a+t*(.4+p.s)*(1.5-p.r),r=p.r*Math.max(W,H)*.6*(1-S.helm*.35);const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.6;c.fillStyle=rg('#b56bff',S.vortex*(.2+.5*(1-p.r)));c.beginPath();c.arc(x,y,1.5+p.s*1.8,0,TAU);c.fill()}
  glw(c,cx,cy,H*.45*S.vortex,'#6a1bff',.3*S.vortex);
  if(S.tend>0)for(let i=0;i<14;i++){const a=i*TAU/14+t*.2,sx=cx+Math.cos(a)*W*.7,sy=cy+Math.sin(a)*H*.7;c.strokeStyle=rg('#b56bff',.5*S.tend);c.lineWidth=3;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(cx+Math.cos(a+1)*W*.2,cy+Math.sin(a+1)*H*.2,cx+Math.cos(a)*40*u*(1-S.tend*.2),cy+Math.sin(a)*40*u)+0;c.stroke()}
  c.save();c.translate(cx,cy);c.scale(u,u);c.fillStyle='#0a0412';c.beginPath();c.arc(0,-20,40,0,TAU);c.fill();c.fillRect(-16,10,32,50);
  const n=Math.floor(S.helm*(pts.length-1));if(n>0){c.strokeStyle='#d8a8ff';c.lineWidth=3;c.shadowColor='#9b2bff';c.shadowBlur=18;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<=n;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke();c.shadowBlur=0}
  if(S.fill>0){c.globalAlpha=S.fill;pl(c,pts);fl(c,lg(c,0,-130,0,60,'#3a1a6a','#08020f'),'#d8a8ff',2.5);c.fillStyle='#02000a';c.fillRect(-44,-62,88,28);c.strokeStyle='#d8a8ff';c.strokeRect(-44,-62,88,28);c.strokeStyle='#9b2bff';c.lineWidth=2;c.beginPath();c.moveTo(0,-132);c.lineTo(0,-62);c.moveTo(-30,-110);c.lineTo(-48,-70);c.moveTo(30,-110);c.lineTo(48,-70);c.stroke();
   for(let i=-3;i<=3;i++){pl(c,[[i*14-5,-124+Math.abs(i)*4],[i*16,-176+Math.abs(i)*10-(3-Math.abs(i))*8*S.fill],[i*14+5,-124+Math.abs(i)*4]]);fl(c,'#14062a','#d8a8ff',1.5)}c.globalAlpha=1}
  if(S.eye>0){glw(c,-22,-48,22*S.eye,'#ff1e3c',1);glw(c,22,-48,22*S.eye,'#ff1e3c',1);c.fillStyle='#fff';c.fillRect(-30,-51,16*S.eye,5);c.fillRect(14,-51,16*S.eye,5)}c.restore();
  if(S.ring>0){for(let i=0;i<3;i++){const q=Math.max(0,S.ring*1.4-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg(i%2?'#fff':'#9b2bff',1-q);c.lineWidth=7;c.beginPath();c.arc(cx,cy,q*Math.max(W,H)*.8,0,TAU);c.stroke()}}});
 sfx('suck');tw('vortex',1,2400);await say(K,'KISAH SANG HELM','Seorang raja menolak berlutut di hadapan malam.',2400);
 sfx('riser',8);tw('tend',1,3000);tw('helm',1,4600);await say(K,'KISAH SANG HELM','Bayangannya merayap naik, lalu menempa dirinya sendiri menjadi sebuah helm.',3400);
 sfx('crack');tw('fill',1,1400);await Wt(800);S.amp=24;sfx('lgRise');await say(K,'KISAH SANG HELM','Siapa pun yang memakainya akan mendengar bisikan seluruh kerajaan yang pernah jatuh.',3000);hide(K);
 sfx('siren');await tw('eye',1,900);S.amp=60;sfx('boom');sfx('thunder');flash('#fff');tw('ring',1,1800);setTimeout(()=>flash('#9b2bff'),300);await Wt(500);title('PENGUASA KELAM',90,()=>{sfx('lgHit',2);S.amp=30});await Wt(2400);await fin(K)}
// 3 MATA
async function scEye(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#3affd8');S.open=0;S.pup=.5;S.pend=0;S.veins=0;S.fx=0;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#000','#04141a');c.fillRect(0,0,W,H);const cx=W/2,cy=H*.38,ew=Math.min(W*.46,H*.3),eh=ew*.5*S.open;
  glw(c,cx,cy,ew*2,'#3affd8',.18*S.open);if(S.open>.01){c.save();c.beginPath();c.moveTo(cx-ew,cy);c.quadraticCurveTo(cx,cy-eh*2,cx+ew,cy);c.quadraticCurveTo(cx,cy+eh*2,cx-ew,cy);c.closePath();c.clip();const g=c.createRadialGradient(cx,cy,0,cx,cy,ew);g.addColorStop(0,'#e8fffa');g.addColorStop(1,'#7ab8b0');c.fillStyle=g;c.fillRect(cx-ew,cy-eh*2,ew*2,eh*4);
   for(let i=0;i<22;i++){const a=i*TAU/22;c.strokeStyle=rg('#ff3a5a',.35*S.veins);c.lineWidth=1.2;c.beginPath();c.moveTo(cx+Math.cos(a)*ew,cy+Math.sin(a)*eh*2);c.quadraticCurveTo(cx+Math.cos(a)*ew*.6+Math.sin(t+i)*6,cy+Math.sin(a)*eh,cx+Math.cos(a)*ew*.3,cy+Math.sin(a)*eh*.4);c.stroke()}
   const ir=ew*.42,ix=cx+Math.sin(t*.7)*ew*.06*S.fx,iy=cy;const ig=c.createRadialGradient(ix,iy,ir*.2,ix,iy,ir);ig.addColorStop(0,'#000');ig.addColorStop(.35,'#06383a');ig.addColorStop(.8,'#3affd8');ig.addColorStop(1,'#0a2a2a');c.fillStyle=ig;c.beginPath();c.arc(ix,iy,ir,0,TAU);c.fill();for(let i=0;i<40;i++){const a=i*TAU/40;c.strokeStyle=rg('#fff',.25);c.lineWidth=1;c.beginPath();c.moveTo(ix+Math.cos(a)*ir*.4,iy+Math.sin(a)*ir*.4);c.lineTo(ix+Math.cos(a)*ir*.95,iy+Math.sin(a)*ir*.95);c.stroke()}
   c.fillStyle='#000';c.beginPath();c.ellipse(ix,iy,ir*.18*S.pup*2,ir*.7,0,0,TAU);c.fill();glw(c,ix-ir*.3,iy-ir*.3,ir*.18,'#fff',.9);c.restore();c.strokeStyle='#bffff0';c.lineWidth=3;c.shadowColor='#3affd8';c.shadowBlur=14;c.beginPath();c.moveTo(cx-ew,cy);c.quadraticCurveTo(cx,cy-eh*2,cx+ew,cy);c.quadraticCurveTo(cx,cy+eh*2,cx-ew,cy);c.stroke();c.shadowBlur=0}
  if(S.pend>0){const py=-40+S.pend*(H*.88),sw=Math.sin(t*1.7)*18*(1-S.pend*.6);c.strokeStyle='#9ad';c.lineWidth=3;c.setLineDash([9,6]);c.beginPath();c.moveTo(cx,0);c.lineTo(cx+sw,py);c.stroke();c.setLineDash([]);glw(c,cx+sw,py,60,'#3affd8',.7);c.save();c.translate(cx+sw,py);c.beginPath();c.moveTo(0,-26);c.lineTo(24,0);c.lineTo(0,26);c.lineTo(-24,0);c.closePath();fl(c,lg(c,0,-26,0,26,'#e8fffa','#0a5a52'),'#fff',2);c.fillStyle='#000';c.beginPath();c.ellipse(0,0,8,13,0,0,TAU);c.fill();glw(c,-2,-3,4,'#fff',1);c.restore()}});
 sfx('heartbeat',.8);await Wt(700);NAME(K,'ADA YANG MEMBUKA MATANYA...');sfx('lgRise');tw('open',1,3200);await say(K,'KISAH SANG MATA','Di langit ada sebuah mata yang tidak pernah berkedip.',2600);
 tw('veins',1,2000);tw('fx',1,2000);sfx('riser',8);await say(K,'KISAH SANG MATA','Ia melihat setiap kemungkinan, dan menolak semuanya kecuali satu.',3000);
 sfx('siren');tw('pup',1.7,1800);S.amp=16;await say(K,'KISAH SANG MATA','Ketika ia menjatuhkan air matanya, jadilah kalung ini.',2400);hide(K);
 flash('#bffff0');S.amp=40;tw('pend',.62,2400);sfx('whoosh');await Wt(2500);sfx('boom');sfx('thunder');S.amp=90;flash('#fff');await tw('open',0,220);flash('#3affd8');await Wt(300);title('MATA KEKOSONGAN',70,()=>{sfx('lgHit',1);S.amp=24});await Wt(2400);await fin(K)}
// 4 NAGA
async function scDrake(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#ff1e3c');const hist=[];S.moon=0;S.fly=0;S.zoom=0;S.cl=0;const cl=Array.from({length:26},()=>({x:Math.random(),y:Math.random()*.9,w:.2+Math.random()*.4,s:.3+Math.random()}));
 draw((c,W,H,t,S)=>{GRAD(c,H,'#02010a','#0c0418');c.fillRect(0,0,W,H);const cx=W/2,cy=H*.38,R=Math.min(W,H)*.24*(1+S.zoom*.0);glw(c,cx,cy,R*2.4,'#ff1e3c',.22*S.moon);c.beginPath();c.arc(cx,cy,R,0,TAU);c.fillStyle=lg(c,cx,cy-R,cx,cy+R,rg('#ffe8e8',S.moon),rg('#ff6a7a',S.moon));c.fill();
  for(const k of cl){k.x-=.0004*k.s;if(k.x<-.4)k.x=1.2;c.fillStyle=`rgba(10,4,20,${.55*S.cl})`;c.beginPath();c.ellipse(k.x*W,k.y*H,k.w*W,28*k.s,0,0,TAU);c.fill()}
  if(S.fly>0){const s=t*.9*S.fly+.4;let hx=W*(.5+.52*Math.sin(s)),hy=H*(.36+.2*Math.sin(2*s));if(S.zoom>0){hx+=(cx-hx)*S.zoom;hy+=(cy-hy)*S.zoom}hist.unshift([hx,hy]);if(hist.length>420)hist.pop();const sc=1+S.zoom*4.4,N=34;
   for(let i=N;i>=0;i--){const idx=Math.min(hist.length-1,i*9),p=hist[idx];if(!p)continue;const r=(22-i*.55)*sc*Math.min(W,H)/420;c.beginPath();c.arc(p[0],p[1],Math.max(2,r),0,TAU);fl(c,lg(c,p[0],p[1]-r,p[0],p[1]+r,'#2a0a1c','#050208'),rg('#ff1e3c',.7),1.2);if(i%3===0){pl(c,[[p[0]-3*sc,p[1]-r],[p[0],p[1]-r-12*sc],[p[0]+3*sc,p[1]-r]]);fl(c,'#ff1e3c')}}
   const p=hist[0],q=hist[Math.min(hist.length-1,6)],a=Math.atan2(p[1]-q[1],p[0]-q[0]),u=Math.min(W,H)/420*sc;c.save();c.translate(p[0],p[1]);c.rotate(a);c.scale(u,u);glw(c,0,0,60,'#ff1e3c',.6);c.beginPath();c.moveTo(-18,-16);c.quadraticCurveTo(14,-30,46,-8);c.quadraticCurveTo(54,2,46,12);c.quadraticCurveTo(14,24,-18,16);c.closePath();fl(c,lg(c,0,-20,0,20,'#3a0a22','#06020a'),'#ff1e3c',2);for(const s of [-1,1]){c.beginPath();c.moveTo(-4,s*14);c.quadraticCurveTo(-30,s*40,-52,s*30);c.strokeStyle='#ffcc33';c.lineWidth=4;c.stroke()}glw(c,16,-6,12,'#fff',1);c.fillStyle='#fff';c.beginPath();c.moveTo(8,-8);c.lineTo(26,-10);c.lineTo(12,-2);c.fill();c.strokeStyle='#ffcc33';c.lineWidth=2;c.beginPath();c.moveTo(44,6);c.quadraticCurveTo(60,16,72,4);c.stroke();c.restore()}
  if(S.flash2>0){for(let i=0;i<3;i++){const q=Math.max(0,S.flash2*1.5-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg('#ff1e3c',1-q);c.lineWidth=8;c.beginPath();c.arc(cx,cy,q*Math.max(W,H),0,TAU);c.stroke()}}});
 sfx('heartbeat',.8);tw('moon',1,3000);tw('cl',1,2600);await say(K,'KISAH NOCTURNE','Naga malam tidur di balik bulan, menunggu satu panggilan.',2600);
 sfx('lgRise');tw('fly',1,1800);S.amp=10;await say(K,'KISAH NOCTURNE','Ia hanya akan bangun untuk satu nama: Noctis.',2800);
 sfx('siren');sfx('meteor');S.amp=18;await say(K,'KISAH NOCTURNE','Ketika sayapnya terbuka, malam berhenti berbisik dan mulai menurut.',2800);hide(K);
 tw('zoom',1,2400);sfx('whoosh');sfx('riser',6);await Wt(2300);sfx('boom');sfx('thunder');sfx('arBoom');S.amp=110;flash('#fff');tw('flash2',1,1600);await Wt(300);flash('#ff1e3c');title('NOCTURNE',150,()=>{sfx('lgHit',2);S.amp=36});await Wt(2400);await fin(K)}
// 5 CINCIN RAJA IBLIS
async function scDemon(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#ff2a1a');S.red=0;S.rune=0;S.hand=0;S.close=0;S.burst=0;const fire=Array.from({length:40},()=>({x:Math.random(),s:.4+Math.random()}));
 draw((c,W,H,t,S)=>{GRAD(c,H,'#000','#3a0600','#140204');c.fillRect(0,0,W,H);const cx=W/2,cy=H*.4,u=Math.min(W,H)/400;glw(c,cx,H*.7,W*.6,'#ff2a1a',.3*S.red);
  for(const f of fire){const h=H*(.1+.3*Math.abs(Math.sin(t*2+f.x*9)))*f.s*S.red;const g=c.createLinearGradient(0,H,0,H-h);g.addColorStop(0,rg('#ffcc33',.9));g.addColorStop(.5,rg('#ff2a1a',.6));g.addColorStop(1,rg('#ff2a1a',0));c.fillStyle=g;c.beginPath();c.moveTo(f.x*W-16,H);c.quadraticCurveTo(f.x*W+Math.sin(t*3+f.x*20)*14,H-h*.6,f.x*W,H-h);c.quadraticCurveTo(f.x*W+16,H-h*.4,f.x*W+16,H);c.fill()}
  for(let r=0;r<4;r++){const R=(70+r*48)*u*S.rune;if(R<=0)continue;c.strokeStyle=rg(r%2?'#ffcc33':'#ff2a1a',.9);c.lineWidth=2.4;c.setLineDash(r%2?[8,6]:[]);c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.setLineDash([]);c.fillStyle=rg('#ff6a4a',.9);c.font=`${16*u}px serif`;c.textAlign='center';for(let i=0;i<10+r*4;i++){const a=i*TAU/(10+r*4)+t*(r%2?-.4:.4);c.fillText('ᛉᚦᛟᚱᛞᚨ'[i%6],cx+Math.cos(a)*R,cy+Math.sin(a)*R+5)}}
  const hy=H+60-S.hand*(H*.58);c.save();c.translate(cx,hy);c.scale(u*1.5,u*1.5);c.fillStyle='#060102';c.strokeStyle='#ff4a2a';c.lineWidth=1.8;c.beginPath();c.moveTo(-60,120);c.lineTo(-50,40);c.quadraticCurveTo(-60,10,-40,0);c.lineTo(40,0);c.quadraticCurveTo(60,10,50,40);c.lineTo(60,120);c.closePath();c.fill();c.stroke();
  for(let i=0;i<4;i++){const fx=-36+i*24,bend=S.close*(.9+i*.05);c.save();c.translate(fx,2);c.rotate(-.18+i*.12-bend*(.9));c.beginPath();c.moveTo(-8,0);c.lineTo(-7,-52);c.lineTo(0,-84);c.lineTo(7,-52);c.lineTo(8,0);c.closePath();c.fill();c.stroke();c.restore()}
  c.save();c.translate(-54,20);c.rotate(.9-S.close*.5);c.beginPath();c.moveTo(-8,0);c.lineTo(-6,-46);c.lineTo(2,-70);c.lineTo(8,-46);c.lineTo(9,0);c.closePath();c.fill();c.stroke();c.restore();
  glw(c,0,-24,46,'#ff2a1a',.8);c.save();c.translate(0,-30);c.strokeStyle=lgc(c);c.lineWidth=9;c.beginPath();c.arc(0,0,24,0,TAU);c.stroke();pl(c,[[-20,-18],[-24,-52],[-10,-34],[0,-60],[10,-34],[24,-52],[20,-18]]);fl(c,lg(c,0,-60,0,-18,'#fff7c0','#c28a10'),'#fff',1.5);glw(c,0,-30,10,'#ff1e3c',1);c.restore();c.restore();
  if(S.burst>0){c.fillStyle=`rgba(255,40,20,${.4*(1-S.burst)})`;c.fillRect(0,0,W,H);for(let i=0;i<3;i++){const q=Math.max(0,S.burst*1.4-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg(i%2?'#ffcc33':'#ff2a1a',1-q);c.lineWidth=9;c.beginPath();c.arc(cx,cy+60,q*Math.max(W,H),0,TAU);c.stroke()}}
  function lgc(c){return '#ffcc33'}});
 sfx('suck');tw('red',1,2400);sfx('domain');tw('rune',1,3000);await say(K,'KISAH SANG CINCIN','Raja iblis pertama memerintah dunia dari balik cincin ini.',2800);
 sfx('lgRise');tw('hand',1,3200);S.amp=12;await say(K,'KISAH SANG CINCIN','Ia lenyap, namun kuasanya menunggu sebuah kepala yang cukup berani.',3000);
 sfx('siren');sfx('alarm');S.amp=22;await say(K,'KISAH SANG CINCIN','Memakainya berarti menanggung seluruh dosa seorang penguasa.',2800);hide(K);
 tw('close',1,1200);await Wt(1300);sfx('boom');sfx('thunder');sfx('arBoom');S.amp=100;flash('#fff');tw('burst',1,1800);setTimeout(()=>flash('#ff2a1a'),350);await Wt(500);title('RAJA IBLIS',150,()=>{sfx('lgHit',2);S.amp=32});await Wt(2400);await fin(K)}
// 6 CINCIN WAKTU
async function scTime(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#ffd36a');const shards=Array.from({length:26},()=>({a:Math.random()*TAU,r:Math.random(),s:20+Math.random()*50,vr:(Math.random()-.5)*.02}));S.clock=0;S.spin=0;S.crack=0;S.freeze=0;S.rev=0;S.ring=0;S.hand=0;let ang=0,frozen=null;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#02060a','#0a0a1a');c.fillRect(0,0,W,H);const cx=W/2,cy=H*.42,R=Math.min(W,H)*.34*S.clock;ang+=S.spin*.02*(S.rev?-1.6:1);glw(c,cx,cy,R*2,'#ffd36a',.14*S.clock);
  for(let i=0;i<60;i++){const a=i*TAU/60+(S.freeze?0:t*.05*(S.rev?-1:1));c.fillStyle=rg('#ffd36a',.15*S.clock);c.fillRect(cx+Math.cos(a)*R*1.4,cy+Math.sin(a)*R*1.4,2,2)}
  if(R>1){c.strokeStyle='#ffd36a';c.lineWidth=5;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R*.94,0,TAU);c.stroke();for(let i=0;i<60;i++){const a=i*TAU/60,l=i%5?R*.04:R*.09;c.strokeStyle=rg('#ffd36a',.9);c.lineWidth=i%5?1:3;c.beginPath();c.moveTo(cx+Math.cos(a)*R*.94,cy+Math.sin(a)*R*.94);c.lineTo(cx+Math.cos(a)*(R*.94-l),cy+Math.sin(a)*(R*.94-l));c.stroke()}
   c.fillStyle='#ffd36a';c.font=`${R*.16}px serif`;c.textAlign='center';for(let i=0;i<12;i++){const a=i*TAU/12-PI/2;c.fillText('XII I II III IV V VI VII VIII IX X XI'.split(' ')[(i+11)%12],cx+Math.cos(a)*R*.74,cy+Math.sin(a)*R*.74+R*.05)}
   c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=R*.04;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(ang*12-PI/2)*R*.78,cy+Math.sin(ang*12-PI/2)*R*.78);c.stroke();c.strokeStyle='#ffd36a';c.lineWidth=R*.06;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(ang-PI/2)*R*.52,cy+Math.sin(ang-PI/2)*R*.52);c.stroke();c.fillStyle='#ffd36a';c.beginPath();c.arc(cx,cy,R*.06,0,TAU);c.fill()}
  if(S.crack>0){c.strokeStyle='#fff';c.lineWidth=2.4;c.shadowColor='#ffd36a';c.shadowBlur=14;for(let i=0;i<9;i++){const a=i*TAU/9+.3;c.beginPath();c.moveTo(cx,cy);let X=cx,Y=cy;for(let j=1;j<=7;j++){X+=Math.cos(a+Math.sin(j*5+i)*.3)*R*S.crack*.16;Y+=Math.sin(a+Math.sin(j*5+i)*.3)*R*S.crack*.16;c.lineTo(X,Y)}c.stroke()}c.shadowBlur=0}
  if(S.freeze>0){for(const s of shards){const a=s.a+(S.freeze>=1?s.vr*t*10:0),r=R*(.3+s.r*1.3);c.save();c.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.rotate(a*2);pl(c,[[0,-s.s*.6],[s.s*.5,s.s*.4],[-s.s*.4,s.s*.3]]);fl(c,rg('#ffd36a',.25*S.freeze),rg('#fff',.9*S.freeze),1.4);c.restore()}c.fillStyle=`rgba(180,200,255,${.12*S.freeze})`;c.fillRect(0,0,W,H)}
  if(S.ring>0){c.save();c.translate(cx,cy);const q=S.ring;c.globalAlpha=q;c.strokeStyle='url(#x)';c.lineWidth=R*.1;c.strokeStyle='#ffd36a';c.beginPath();c.arc(0,0,R*.34,0,TAU);c.stroke();for(let i=0;i<12;i++){const a=i*TAU/12+t*.6;pl(c,[[Math.cos(a-.12)*R*.34,Math.sin(a-.12)*R*.34],[Math.cos(a)*R*.46,Math.sin(a)*R*.46],[Math.cos(a+.12)*R*.34,Math.sin(a+.12)*R*.34]]);fl(c,'#ffd36a','#fff',1)}glw(c,0,0,R*.5,'#fff',.7);c.restore();for(let i=0;i<3;i++){const qq=Math.max(0,S.ring*1.4-i*.2);if(qq<=0||qq>=1)continue;c.strokeStyle=rg('#ffd36a',1-qq);c.lineWidth=7;c.beginPath();c.arc(cx,cy,qq*Math.max(W,H),0,TAU);c.stroke()}}});
 sfx('heartbeat',.8);tw('clock',1,2600);S.spin=1;sfx('riser',6);await say(K,'KISAH SANG SEGEL','Waktu pernah berputar mundur satu kali saja.',2600);
 S.rev=1;sfx('suck');tw('crack',1,2600);S.amp=8;await say(K,'KISAH SANG SEGEL','Seorang penjaga mengorbankan seluruh usianya untuk menahan jarum itu.',3200);
 sfx('crack');sfx('boom');S.amp=60;flash('#fff');S.spin=0;tw('freeze',1,500);await Wt(900);sfx('gong');await say(K,'KISAH SANG SEGEL','Segelnya kini melingkar di jarimu, dan waktu patuh padamu.',2800);hide(K);
 sfx('lgRise');tw('ring',1,2200);await Wt(2300);sfx('boom');sfx('thunder');S.amp=90;flash('#fff');await Wt(400);title('SEGEL WAKTU',140,()=>{sfx('lgHit',1);S.amp=30});await Wt(2400);await fin(K)}
// 7 SEPATU
async function scBoot(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#6a5aff');const pr=[];S.grid=0;S.speed=0;S.boot=0;S.hit=0;let z=0;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#02000e','#120a40','#06021c');c.fillRect(0,0,W,H);const cx=W/2,hz=H*.46;z+=S.speed*.012;
  for(let k=0;k<5;k++){const y=hz-60-k*30,off=((t*30*S.speed+k*80)%W);c.fillStyle=rg('#6a5aff',.05*S.grid*(5-k));c.fillRect(0,y,W,24+k*8)}
  if(S.grid>0){c.strokeStyle=rg('#8a7aff',.7*S.grid);c.lineWidth=1.4;for(let i=-16;i<=16;i++){c.beginPath();c.moveTo(cx,hz);c.lineTo(cx+i*W*.18,H);c.stroke()}for(let j=0;j<16;j++){const q=((j+z)%16)/16,y=hz+(H-hz)*q*q;c.strokeStyle=rg('#8a7aff',.7*S.grid*q);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
   glw(c,cx,hz,W*.4,'#6a5aff',.4*S.grid);for(let i=0;i<40;i++){const a=Math.random()*TAU,r=Math.random()*W;c.strokeStyle=rg('#fff',.18*S.speed);c.lineWidth=1.2;c.beginPath();c.moveTo(cx+Math.cos(a)*r*.2,hz+Math.sin(a)*r*.12);c.lineTo(cx+Math.cos(a)*r,hz+Math.sin(a)*r*.6);c.stroke()}}
  for(const p of pr){const q=Math.min(1,(t-p.t)/3);const y=hz+(H-hz)*(.05+q*q*.95),sc=.2+q*1.3,x=cx+p.s*(W*.04+q*W*.17);c.save();c.translate(x,y);c.scale(sc,sc*.5);c.fillStyle=rg(p.c,(1-q*.6)*.9);c.beginPath();c.ellipse(0,0,24,52,0,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.restore();if(Math.random()<.2)glw(c,x,y,60*sc,p.c,.4)}
  if(S.boot>0){const by=-H*.5+S.boot*(H*.78),u=Math.min(W,H)/360;c.save();c.translate(cx,by);c.scale(u,u);c.beginPath();c.moveTo(-40,-160);c.lineTo(40,-160);c.lineTo(46,0);c.lineTo(86,24);c.lineTo(88,60);c.lineTo(-60,60);c.lineTo(-56,0);c.closePath();fl(c,lg(c,0,-160,0,60,'#2a1a80','#06021c'),'#a9a0ff',3);c.fillStyle='#a9a0ff';c.fillRect(-60,40,148,12);c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-34,-120+i*30);c.lineTo(36,-120+i*30);c.stroke()}glw(c,0,0,120,'#6a5aff',.6);c.restore()}
  if(S.hit>0){for(let i=0;i<3;i++){const q=Math.max(0,S.hit*1.5-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg(i%2?'#fff':'#6a5aff',1-q);c.lineWidth=8;c.beginPath();c.ellipse(cx,H*.82,q*W,q*H*.2,0,0,TAU);c.stroke()}for(let i=0;i<12;i++){const a=PI+i*PI/11;c.strokeStyle=rg('#a9a0ff',(1-S.hit)*.8);c.lineWidth=3;c.beginPath();c.moveTo(cx,H*.82);c.lineTo(cx+Math.cos(a)*S.hit*W*.6,H*.82+Math.sin(a)*S.hit*W*.14);c.stroke()}}});
 sfx('heartbeat',.8);tw('grid',1,2200);await say(K,'KISAH SANG LANGKAH','Seorang pengelana ingin melihat ujung dunia.',2400);
 tw('speed',1,1600);sfx('riser',8);let tk=0;const iv=setInterval(()=>{tk++;pr.push({t:performance.now()/1000,s:tk%2?-1:1,c:tk%2?'#6a5aff':'#ff5ec8'});sfx('dodge')},420);ov.__t0=0;
 await say(K,'KISAH SANG LANGKAH','Ia terus berjalan melewati dimensi demi dimensi, dan tak pernah pulang.',3600);S.amp=14;
 await say(K,'KISAH SANG LANGKAH','Sepatunya masih berjalan, mencari jejak langkah berikutnya.',2600);clearInterval(iv);hide(K);
 sfx('lgRise');await tw('boot',1,900);sfx('boom');sfx('thunder');sfx('arBoom');S.amp=110;flash('#fff');tw('hit',1,1800);setTimeout(()=>flash('#6a5aff'),350);await Wt(500);title('PEJALAN DIMENSI',90,()=>{sfx('lgHit',2);S.amp=30});await Wt(2400);await fin(K)}
// 8 SARUNG TANGAN
async function scGlove(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#c58bff');const st=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),s:Math.random(),a:Math.random()*6}));S.star=0;S.hand=0;S.fall=0;S.close=0;S.nova=0;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#01000c','#12063a');c.fillRect(0,0,W,H);const cx=W/2,cy=H*.4,u=Math.min(W,H)/380;for(const s of st){const pull=S.nova>0?0:S.fall*.5;const x=s.x*W+(cx-s.x*W)*pull*s.s,y=s.y*H*.8+(cy-s.y*H*.8)*pull*s.s;c.fillStyle=`rgba(255,255,255,${S.star*(.3+.6*Math.abs(Math.sin(t+s.a)))})`;c.fillRect(x,y,1+s.s*2,1+s.s*2)}
  const sy=H*.06+S.fall*(H*.5);if(S.close<.7){glw(c,cx,sy,70*u,'#c58bff',.7*S.star);c.save();c.translate(cx,sy);c.rotate(t*.5);pl(c,Array.from({length:10},(_,i)=>{const r=i%2?14*u:36*u,a=i*TAU/10;return [Math.cos(a)*r,Math.sin(a)*r]}));fl(c,lg(c,0,-36,0,36,'#fff','#c58bff'),'#fff',2);c.restore()}
  const hy=H+40-S.hand*H*.5;c.save();c.translate(cx,hy);c.scale(u*1.6,u*1.6);c.fillStyle='#08001a';c.strokeStyle='#c58bff';c.lineWidth=2;c.beginPath();c.moveTo(-70,140);c.lineTo(-62,50);c.quadraticCurveTo(-72,10,-44,0);c.lineTo(44,0);c.quadraticCurveTo(72,10,62,50);c.lineTo(70,140);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#ffcc33';c.lineWidth=2;c.beginPath();c.moveTo(-64,60);c.lineTo(64,60);c.stroke();
  for(let i=0;i<4;i++){const fx=-42+i*28,len=[70,84,78,62][i],b=S.close*1.35;c.save();c.translate(fx,2);c.rotate(-.12+i*.08-b*.2);c.beginPath();c.moveTo(-10,0);c.lineTo(-9,-len*.55);c.lineTo(-8,-len*.55);c.closePath();c.restore();c.save();c.translate(fx,0);c.rotate(-.1+i*.07-b*.45);c.beginPath();c.rect(-10,-len*.55,20,len*.55);c.fill();c.stroke();c.translate(0,-len*.55);c.rotate(-b*1.25);c.beginPath();c.rect(-9,-len*.5,18,len*.5);c.fill();c.stroke();c.restore()}
  c.save();c.translate(-58,34);c.rotate(.95-S.close*.7);c.beginPath();c.rect(-11,-52,22,52);c.fill();c.stroke();c.restore();
  if(S.close>.6){glw(c,0,-30,50+S.close*80,'#fff',.8*(S.close-.6)/.4)}c.restore();
  if(S.nova>0){const R=S.nova*Math.max(W,H);glw(c,cx,hy-60*u,R*.6,'#fff',.9*(1-S.nova));for(let i=0;i<28;i++){const a=i*TAU/28;c.strokeStyle=rg(i%2?'#fff':'#c58bff',.7*(1-S.nova));c.lineWidth=3;c.beginPath();c.moveTo(cx,hy-60*u);c.lineTo(cx+Math.cos(a)*R,hy-60*u+Math.sin(a)*R);c.stroke()}for(let i=0;i<3;i++){const q=Math.max(0,S.nova*1.4-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg('#c58bff',1-q);c.lineWidth=8;c.beginPath();c.arc(cx,hy-60*u,q*Math.max(W,H),0,TAU);c.stroke()}}});
 sfx('heartbeat',.8);tw('star',1,2000);tw('hand',1,3400);sfx('whoosh');await say(K,'KISAH SANG GENGGAMAN','Sebuah bintang jatuh, dan memohon agar tidak padam.',2800);
 tw('fall',1,4200);sfx('riser',9);await say(K,'KISAH SANG GENGGAMAN','Sebuah tangan terulur, dan cahayanya mengalir ke dalam sarung tangan itu.',3400);
 sfx('lgRise');S.amp=14;await say(K,'KISAH SANG GENGGAMAN','Sejak itu, setiap kepalan membawa sisa bintang yang sekarat.',2600);hide(K);
 await tw('close',1,1200);sfx('boom');sfx('thunder');sfx('arBoom');S.amp=110;flash('#fff');tw('nova',1,2000);setTimeout(()=>flash('#c58bff'),350);await Wt(500);title('PENGGENGGAM BINTANG',60,()=>{sfx('lgHit',2);S.amp=26});await Wt(2500);await fin(K)}
// 9 VEYRA
async function scVeyra(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#b56bff');const def=D.sh_veyra,pet=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),s:.4+Math.random(),r:Math.random()*6}));const rip=[];S.moon=0;S.rise=0;S.mist=0;S.pet=0;S.eye=0;
 draw((c,W,H,t,S)=>{GRAD(c,H,'#03000a','#0c0418');c.fillRect(0,0,W,H);const cx=W/2,gy=H*.8,u=Math.min(W,H)/380;glw(c,cx,H*.2,H*.4,'#b56bff',.22*S.moon);c.beginPath();c.arc(cx,H*.2,Math.min(W,H)*.1,0,TAU);c.fillStyle=rg('#f0e0ff',S.moon);c.fill();
  c.fillStyle='#04010a';c.fillRect(0,gy-H*.04,W,H);c.fillStyle=lg(c,0,gy-H*.04,0,H,'#1a0a2e','#02000a');c.beginPath();c.ellipse(cx,gy+H*.06,W*.7,H*.12,0,0,TAU);c.fill();c.strokeStyle=rg('#b56bff',.6);c.lineWidth=2;c.stroke();
  if(Math.random()<.03*S.moon)rip.push({t:t});for(let i=rip.length-1;i>=0;i--){const q=(t-rip[i].t)/3;if(q>1){rip.splice(i,1);continue}c.strokeStyle=rg('#b56bff',1-q);c.lineWidth=3;c.beginPath();c.ellipse(cx,gy+H*.06,q*W*.6,q*H*.1,0,0,TAU);c.stroke()}
  if(S.rise>0){c.save();c.beginPath();c.rect(0,0,W,gy+H*.04);c.clip();c.translate(cx,gy+H*.04+(1-S.rise)*H*.6);c.scale(u*1.15,u*1.15);glw(c,0,-160,140,'#b56bff',.3*S.rise);def.draw(c,t,{},{dx:0,dy:0},def);c.restore();c.save();c.globalAlpha=.25*S.rise;c.translate(cx,gy+H*.06+(1-S.rise)*H*.6);c.scale(u*1.15,-u*.5);c.beginPath();c.restore()}
  for(let i=0;i<6;i++){const x=(i*.2+t*.01*(i%2?-1:1))%1.2,y=gy-30+Math.sin(t*.5+i)*14;const g=c.createRadialGradient(x*W,y,0,x*W,y,W*.25);g.addColorStop(0,rg('#b56bff',.14*S.mist));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,y-W*.25,W,W*.5)}
  if(S.pet>0)for(const p of pet){p.y+=.0012*p.s;p.x+=Math.sin(t+p.r)*.0006;if(p.y>1.05)p.y=-.05;c.save();c.translate(p.x*W,p.y*H);c.rotate(p.r+t*.5);c.fillStyle=rg('#14022a',.9*S.pet);c.strokeStyle=rg('#b56bff',.8*S.pet);c.beginPath();c.ellipse(0,0,7*p.s+3,3.5*p.s+2,0,0,TAU);c.fill();c.stroke();c.restore()}
  if(S.eye>0){for(let i=0;i<3;i++){const q=Math.max(0,S.eye*1.4-i*.2);if(q<=0||q>=1)continue;c.strokeStyle=rg('#b56bff',1-q);c.lineWidth=7;c.beginPath();c.arc(cx,gy-100,q*Math.max(W,H),0,TAU);c.stroke()}}});
 sfx('heartbeat',.7);tw('moon',1,2400);tw('mist',1,3000);await say(K,'KISAH VEYRA','Veyra memerintah sebuah kerajaan di dalam cermin hitam.',2800);
 sfx('suck');NAME(K,'IA MEMANGGIL NAMANYA TIGA KALI');for(let i=0;i<3;i++){setTimeout(()=>{sfx('gong');S.amp=10},i*900)}tw('rise',1,5000);await say(K,'KISAH VEYRA','Ia tidak pernah keluar, sampai seseorang memanggil namanya tiga kali.',3600);
 tw('pet',1,1500);sfx('lgRise');S.amp=12;await say(K,'KISAH VEYRA','Kini ia bangkit dari kegelapan, dan malam adalah jubahnya.',2800);hide(K);
 sfx('siren');sfx('boom');sfx('thunder');S.amp=90;flash('#fff');tw('eye',1,1800);setTimeout(()=>flash('#b56bff'),300);await Wt(500);title('VEYRA',200,()=>{sfx('lgHit',3);S.amp=30});await Wt(2500);await fin(K)}
// 10 ZAHAR
async function scZahar(x){const K=kit(x,'sss'),{ov,S,Wt,tw,flash,title,draw}=K;ov.style.setProperty('--c','#ff3a3a');const def=D.sh_zahar;const off=document.createElement('canvas');S.moon=0;S.fig=0;S.slash=0;S.split=0;S.walk=0;S.cuts=[];
 draw((c,W,H,t,S)=>{if(off.width!==W){off.width=W;off.height=H}const o=off.getContext('2d');o.clearRect(0,0,W,H);const cx=W/2,gy=H*.8,u=Math.min(W,H)/400;o.fillStyle='#050102';o.fillRect(0,0,W,H);glw(o,cx,H*.3,H*.5,'#ff3a3a',.25*S.moon);o.beginPath();o.arc(cx,H*.3,Math.min(W,H)*.17,0,TAU);o.fillStyle=lg(o,cx,H*.13,cx,H*.47,rg('#ff9a8a',S.moon),rg('#c01010',S.moon));o.fill();
  o.fillStyle='#030001';o.fillRect(0,gy,W,H);for(let i=0;i<6;i++){o.strokeStyle='rgba(255,60,60,.2)';o.beginPath();o.moveTo(0,gy+i*i*3);o.lineTo(W,gy+i*i*3);o.stroke()}
  for(let i=0;i<9;i++){o.strokeStyle='#777';o.lineWidth=3;o.setLineDash([8,5]);o.beginPath();o.moveTo(W*(.06+i*.11),0);o.lineTo(W*(.06+i*.11)+Math.sin(t*1.3+i)*12,H*(.2+.1*(i%3)));o.stroke();o.setLineDash([])}
  if(S.fig>0){o.save();o.globalAlpha=Math.min(1,S.fig*1.5);const sc=u*(.9+S.walk*.7);o.translate(cx,gy+S.walk*H*.12);o.scale(sc,sc);def.draw(o,t,{},{dx:0,dy:0},def);o.restore()}
  c.clearRect(0,0,W,H);if(S.split<=0){c.drawImage(off,0,0)}else{const d=S.split*60;for(const side of [-1,1]){c.save();c.beginPath();if(side<0){c.moveTo(0,0);c.lineTo(W,0);c.lineTo(0,H*.62+0)}else{c.moveTo(W,0);c.lineTo(W,H);c.lineTo(0,H);c.lineTo(0,H*.62)}c.closePath();c.clip();c.translate(side*d*.45,side*d*.9);c.drawImage(off,0,0);c.restore()}c.save();c.beginPath();c.moveTo(0,H*.62);c.lineTo(W,0);c.lineTo(W,0+d*1.8);c.lineTo(0,H*.62+d*1.8);c.closePath();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff');g.addColorStop(1,'#ff3a3a');c.fillStyle=g;c.globalCompositeOperation='lighter';c.fill();c.restore()}
  if(S.slash>0&&S.slash<1){c.strokeStyle='#fff';c.lineWidth=8*(1-S.slash)+2;c.shadowColor='#ff3a3a';c.shadowBlur=30;c.beginPath();c.moveTo(0,H*.62);c.lineTo(W*S.slash,H*.62-(H*.62)*S.slash);c.stroke();c.shadowBlur=0}});
 ov.querySelector('.mw').style.top='14%';sfx('heartbeat',.7);tw('moon',1,2200);await say(K,'KISAH ZAHAR','Zahar adalah algojo yang wajahnya dibuang oleh kerajaannya sendiri.',2800);
 tw('fig',1,2600);for(let i=0;i<3;i++){setTimeout(()=>{sfx('gong');S.amp=14},i*1100)}await say(K,'KISAH ZAHAR','Lonceng berbunyi sekali untuk setiap kepala yang ia potong.',3600);
 sfx('siren');tw('walk',1,2600);S.amp=10;await say(K,'KISAH ZAHAR','Lonceng terakhir akan berbunyi untuk musuhmu.',2600);hide(K);
 sfx('whoosh');await tw('slash',1,260);S.slash=0;sfx('crack');sfx('boom');S.amp=100;flash('#fff');tw('split',1,900);sfx('thunder');await Wt(1000);sfx('arBoom');S.amp=70;setTimeout(()=>flash('#ff3a3a'),200);await Wt(300);title('ZAHAR',230,()=>{sfx('lgHit',3);S.amp=34});sfx('gong');await Wt(2600);await fin(K)}
const SSS_MAP={w_sss:scSword,h_sss:scHelm,n_sss:scEye,s_noct:scDrake,r_sss:scDemon,r_sss2:scTime,f_sss:scBoot,g_sss:scGlove,sh_veyra:scVeyra,sh_zahar:scZahar};

window.mythCine=function(x){return new Promise(async res=>{try{if(x.r==='SS')await sceneSS(x);else if(x.r==='SS+')await sceneSP(x);else if(SSS_MAP[x.id])await SSS_MAP[x.id](x);else await sceneSSS(x)}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e));const o=document.getElementById('myth');if(o)o.remove()}res()})};
})();
;

/* === script@L7194 === */
(()=>{
const ITEM_PASSIVES={
 // SS
 w_ss:{fx:{nthN:8,nthM:2.5},p:[['Tebasan Gerhana','Tiap serangan ke-8 menghasilkan damage x2,5.']]},
 a_ss:{fx:{dr:10,thorns:20},p:[['Kegelapan Total','Damage diterima -10%.'],['Duri Gerhana','Memantulkan 20% damage ke penyerang.']]},
 r_ss:{fx:{steal:4},p:[['Gigitan Bayangan','Menyerap 4% damage menjadi HP.']]},
 // SS+
 w_sp:{fx:{steal:6,exec:10},p:[['Lapar Darah','Menyerap 6% damage menjadi HP.'],['Taring Naga','Musuh dengan HP di bawah 10% langsung dieksekusi (boss 5%).']]},
 n_sp:{fx:{freeze:12},p:[['Beku Abadi','12% peluang membekukan musuh 1,5 detik saat kamu diserang.']]},
 c_sp:{fx:{evade:10},p:[['Retakan Langit','10% peluang menghindari serangan sepenuhnya.']]},
 a_sss:{fx:{shd:20,dr:8},p:[['Kepatuhan Seratus Raja','Kekuatan semua bayangan +20%, damage diterima -8%.']]},
 // S
 w_void:{fx:{evade:6},p:[['Celah Ruang','6% peluang menghindari serangan.']]},
 a_dragon:{fx:{dr:6},p:[['Sisik Naga','Damage diterima -6%.']]},
 r_sovereign:{fx:{shd:10},p:[['Pengikat Gerbang','Kekuatan bayangan +10%.']]},
 n_fang:{fx:{steal:3},p:[['Taring Pemburu','Menyerap 3% damage menjadi HP.']]},
 // SSS
 w_sss:{fx:{nthN:10,nthM:3,shd:25},p:[['Sumpah Penjaga Malam','Tiap serangan ke-10 menghasilkan tebasan x3.'],['Titah Raja','Kekuatan semua bayangan +25%.']]},
 h_sss:{fx:{dr:12,killheal:15,exp:15},p:[['Bisikan Seratus Kerajaan','Setiap musuh tumbang memulihkan 15% HP.'],['Mahkota Kelam','Damage diterima -12%, EXP +15%.']]},
 n_sss:{fx:{evade:12,critd:50},p:[['Mata Takdir','12% peluang menghindari serangan.'],['Kelemahan Terlihat','Damage kritis +50%.']]},
 r_sss:{fx:{rage:35,hpP:-15},p:[['⚠ KUTUKAN PENGUASA','Max HP -15%, namun damage naik hingga +35% makin sedikit HP-mu.'],['Dosa Raja Iblis','Damage +15%, Max MP +300.']]},
 r_sss2:{fx:{revive:50,revstun:1,cdr:20},p:[['Menahan Waktu','Cooldown skill -20%.'],['Putar Balik','Sekali per pertempuran: saat HP 0, pulih 50% HP dan musuh membeku 3,5 detik.']]},
 f_sss:{fx:{spd:25,exp:20,gold:20},p:[['Langkah Dimensi','Kecepatan serang +25%.'],['Pengelana Tanpa Akhir','EXP dan Gold +20%.']]},
 g_sss:{fx:{critd:60,nova:25},p:[['Genggaman Bintang','Damage kritis +60%.'],['Supernova','25% peluang kritis memicu ledakan bintang x3 damage.']]}
};
const statTxt=it=>it.stats?Object.entries(it.stats).map(([k,v])=>k+' +'+v).join(' • '):'';
const fxTxt={dmg:v=>'Damage +'+v+'%',crit:v=>'Kritis +'+v+'%',hp:v=>'Max HP +'+v,mp:v=>'Max MP +'+v};
for(const id in ITEM_PASSIVES){const it=ITEMS[id];if(!it)continue;const P=ITEM_PASSIVES[id];it.fx=Object.assign({},it.fx||{},P.fx);const base=Object.keys(fxTxt).filter(k=>it.fx[k]).map(k=>fxTxt[k](it.fx[k])).join(', ');
 it.eff=(base?base+'. ':'')+P.p.map(([n,d])=>'['+n+'] '+d).join(' ');if(it.lim)it.pas=P.p}
// pet & bayangan
const PP={pet_lynx:{fx:{first:1},p:[['Terkam Senyap','Serangan pertama tiap pertempuran pasti kritis.']]},pet_phoenix:{fx:{revive:40},p:[['Bangkit dari Abu','Sekali per pertempuran, hidup kembali dengan 40% HP.']]},pet_noct:{fx:{steal:6},p:[['Hisap Malam','Menyerap 6% damage menjadi HP.']]},pet_fox:{fx:{},p:[['Berkah Bulan','Peluang kritis +3%.']]},pet_golem:{fx:{dr:4},p:[['Kulit Batu','Damage diterima -4%.']]}};
for(const id in PP){const p=PETS[id];if(!p)continue;p.fx=Object.assign({},p.fx||{},PP[id].fx);const bt=[];['dmg','crit','hp'].forEach(k=>{if(p.fx[k])bt.push(fxTxt[k](p.fx[k]))});p.eff=(bt.length?bt.join(', ')+'. ':'')+PP[id].p.map(([n,d])=>'['+n+'] '+d).join(' ')}
const SS_={sh_ss:{fx:{crit:6,spd:8},p:[['Tombak Langit','Dimiliki: kritis +6%, kecepatan serang +8%.']]},sh_sp:{fx:{dr:8,hp:300},p:[['Benteng Abadi','Dimiliki: damage diterima -8%, Max HP +300.']]},sh_sss:{fx:{shd:12,dmg:6},p:[['Takhta Terakhir','Dimiliki: kekuatan bayangan +12%, damage +6%.']]},
 sh_veyra:{fx:{dr:6,evade:4},p:[['Selubung Ratu','Dimiliki: damage diterima -6%, menghindar +4%. Saat memanggil bayangan: HP pulih 25% dan serangan berikut pasti kritis.']]},
 sh_zahar:{fx:{exec:20,critd:30},p:[['Eksekusi Algojo','Dimiliki: musuh dengan HP di bawah 20% langsung dieksekusi (boss 10%), damage kritis +30%.']]}};
for(const id in SS_){const s=SHADOWS[id];if(!s)continue;s.fx=SS_[id].fx;s.eff=SS_[id].p.map(([n,d])=>'['+n+'] '+d).join(' ')}
const _ds=doShadow;doShadow=function(){const was=B.S&&B.S.on;_ds();if(!was&&B.S&&B.S.on&&ST.shadows.sh_veyra>0&&B.now>=(B.veyraT||0)){B.veyraT=B.now+20000;ST.hp=Math.min(maxHp(),ST.hp+Math.round(maxHp()*.25));B.nextCrit=true;plog('Selubung Ratu','HP +25%, kritis berikut pasti');try{num('SELUBUNG RATU',B.P.x,pcy()-B.P.h*.6,'m');flash('#b56bff',.35,300)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}};
// tampilkan efek di kartu pengungkapan bayangan
})();
;

/* === script@L7237 === */
(()=>{
// ===== kelangkaan: selaraskan statistik =====
const ST_FIX={a_ss:{VIT:60,STR:24},r_ss:{STR:28,AGI:28},w_ss:{STR:56,AGI:34,PER:16},w_sp:{STR:82,AGI:50,PER:26},n_sp:{INT:42,VIT:42},c_sp:{AGI:46,VIT:36},a_sss:{VIT:100,STR:48}};
for(const k in ST_FIX)if(ITEMS[k])ITEMS[k].stats=ST_FIX[k];
// ===== penanda pasif unik =====
const ADDED=['w_gale','w_ember','w_moon','a_shade','a_ice','r_flare','r_blood','r_hblood','n_amulet','n_ash','e_moon','g_iron','f_wind','p_hp2','p_mp2','p_sta','p_rage','p_guard','x_sweep','s_fox','s_golem'];
const isG=id=>ITEMS[id]&&['weapon','armor','acc'].includes(ITEMS[id].type);
window.isUniq=id=>{const it=ITEMS[id];if(!it||!isG(id))return false;if(it.pas||(it.eff&&it.eff.indexOf('[')>=0))return true;if(ADDED.includes(id))return false;return !!it.eff};
window.uqLabel=id=>isUniq(id)?'★ PASIF UNIK':'BONUS';
window.canSell=id=>{const it=ITEMS[id];return !!it&&it.price>0&&it.cur!=='gem'&&!['SSS','SS+'].includes(it.r)};
window.sellOf=id=>{const it=ITEMS[id];if(!it||it.cur==='gem')return 0;const rt={C:.4,B:.4,A:.35,S:.3,SS:.25}[it.r]||.3;return Math.max(1,Math.floor(it.price*rt))};
function decorate(){document.querySelectorAll('[data-id]').forEach(el=>{const id=el.dataset.id;if(!id||!ITEMS[id]||el.querySelector(':scope>.uqTag'))return;if(isUniq(id)){if(getComputedStyle(el).position==='static')el.style.position='relative';el.insertAdjacentHTML('beforeend','<span class="uqTag">★'+(el.classList.contains('item')?' UNIK':'')+'</span>')}})}
setTimeout(decorate,500);
try{const _r0=render;render=function(){const r=_r0.apply(this,arguments);try{decorate()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return r}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
NOCTIS.scheduler.every('decorate',2500,()=>{try{if(!B.on)decorate()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},{runWhileHidden:false});
// ===== sheet BELI / INFO / JUAL =====
const sheet=id=>{let e=document.getElementById(id);if(e)e.remove();e=document.createElement('div');e.id=id;e.className='shSheet';document.body.appendChild(e);return e};
const closeSheets=()=>{['shAct','shInfo'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})};
const inShop=id=>SHOP_ORDER.includes(id);
const head=id=>{const it=ITEMS[id],own=ST.inv[id]||0,eqd=Object.values(ST.eq).includes(id);return `<div class="hd"><div class="ic">${ico(it.icon,it.col||RC[it.r])}</div><div><b>${it.n}</b> <span class="rk rk-${it.r}">${it.r}</span>${isUniq(id)?'<span class="tag" style="color:#ffcc33">★ PASIF UNIK</span>':''}<div class="muted" style="font-size:12px">${TYPE_NAME[it.type]||''}${it.slot?' • '+it.slot.toUpperCase():''} • Dimiliki x${own}${eqd?' (terpasang)':''}</div></div></div>`};
window.openShopAct=function(id){const it=ITEMS[id];if(!it)return;SH.sel=id;SH.qty=1;sfx('click');const own=ST.inv[id]||0,pLbl=typeof curLbl==='function'?curLbl(id):'G';const e=sheet('shAct');e.innerHTML=`<div class="bd"></div><div class="bx" style="--rc:${RC[it.r]}">${head(id)}<div class="muted" style="font-size:13px">${it.eff?(isUniq(id)?'★ ':'')+it.eff:it.desc}</div><div class="ab">${inShop(id)?`<button class="btn ${pLbl==='GEM'?'':'gold'}" data-a="buy">BELI (${fmt(priceOf(id))} ${pLbl})</button>`:''}<button class="btn" data-a="info">INFO</button>${own?`<button class="btn red" data-a="sell" ${canSell(id)?'':'disabled'}>${canSell(id)?'JUAL':'TERIKAT'}</button>`:''}<button class="btn sm" data-a="x">TUTUP</button></div></div>`;
 e.querySelector('.bd').onclick=closeSheets;e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='x'){closeSheets();return}if(a==='buy'){closeSheets();window.__shOpen=true;shopPreview(false);return}openShopInfo(id,a==='sell')})};
window.openShopInfo=function(id,focusSell){const it=ITEMS[id];closeSheets();const own=ST.inv[id]||0,eqd=Object.values(ST.eq).includes(id),maxQ=Math.max(0,own-(eqd?1:0)),e=sheet('shInfo');let q=1;const pLbl=typeof curLbl==='function'?curLbl(id):'G',buyP=it.cur==='gem'?(it.gemPrice||it.price):it.price;
 const stats=it.stats?`<div class="st2">${Object.entries(it.stats).map(([k,v])=>`<span>${k}</span><b>+${v}</b>`).join('')}</div>`:'';
 const cur=/KUTUKAN/.test(it.eff||'');const pas=it.pas?it.pas.map(([n,d])=>`<div class="pas ${/KUTUKAN/.test(n)?'cur':''}"><b>★ ${n}</b>${d}</div>`).join(''):(it.eff?(isUniq(id)?`<div class="pas"><b>★ PASIF UNIK</b>${it.eff}</div>`:`<div class="bonus"><b>BONUS:</b> ${it.eff}</div>`):'');
 const gb=it.fx?Object.entries(it.fx).filter(([k])=>['dmg','crit','hp','mp'].includes(k)).map(([k,v])=>({dmg:'Damage +',crit:'Kritis +',hp:'Max HP +',mp:'Max MP +'}[k])+v+(k==='dmg'||k==='crit'?'%':'')).join(' • '):'';
 const draw=()=>{e.innerHTML=`<div class="bd"></div><div class="bx" style="--rc:${RC[it.r]}">${head(id)}<p style="font-size:14px;margin:6px 0;line-height:1.5">${it.desc||''}</p>${stats}${gb?`<div class="bonus">${gb}</div>`:''}${pas}
  <div class="muted" style="font-size:12px;margin-top:6px">Harga beli: ${fmt(buyP)} ${pLbl} • Harga jual: ${canSell(id)?fmt(sellOf(id))+' G':'<span class="bound">TERIKAT (tidak bisa dijual)</span>'}${it.lim?' • Edisi terbatas (gacha)':''}</div>
  ${own?`<div class="sell" id="sellBox"><b style="font:900 11px Orbitron;letter-spacing:.2em">JUAL</b>${canSell(id)?(maxQ>0?`<div class="q"><button class="btn sm" id="sq-">−</button><b id="sqN">${q}</b><button class="btn sm" id="sq+">+</button><button class="btn sm" id="sqM">MAKS</button><span class="muted" style="margin-left:auto">Total: <b style="color:#ffe39a">${fmt(sellOf(id)*q)} G</b></span></div><button class="btn red" id="sellGo" style="width:100%">JUAL x${q}</button>`:`<p class="muted" style="font-size:13px">${eqd?'Item sedang dipasang. Lepas dulu untuk menjual.':'Tidak ada yang bisa dijual.'}</p>`):`<p class="bound">Item terikat jiwa: tidak bisa dijual atau ditukar.</p>`}</div>`:''}
  <div class="ab">${inShop(id)?`<button class="btn gold" id="infBuy">BELI</button>`:''}${isG(id)&&own?`<button class="btn" id="infEq">${eqd?'LEPAS':'PAKAI'}</button>`:''}<button class="btn sm" id="infX">TUTUP</button></div></div>`;
  e.querySelector('.bd').onclick=closeSheets;e.querySelector('#infX').onclick=closeSheets;const eb=e.querySelector('#infEq');if(eb)eb.onclick=()=>{if(eqd){unequipId(id);sfx('close')}else{equipId(id);sfx('equip')}save();closeSheets();render(false)};const bb=e.querySelector('#infBuy');if(bb)bb.onclick=()=>{closeSheets();window.__shOpen=true;shopPreview(false)};
  const sm=e.querySelector('#sq-');if(sm){sm.onclick=()=>{q=Math.max(1,q-1);draw()};e.querySelector('#sq+').onclick=()=>{q=Math.min(maxQ,q+1);draw()};e.querySelector('#sqM').onclick=()=>{q=maxQ;draw()};
   e.querySelector('#sellGo').onclick=()=>confirmBox('JUAL ITEM',`Jual <b>${q}</b> <b>${it.n}</b> seharga <b style="color:#ffe39a">${fmt(sellOf(id)*q)} G</b>?${it.r==='SS'?'<br><span style="color:#ff8a96">Item rank SS sangat langka.</span>':''}`,()=>{const curOwn=ST.inv[id]||0,eqNow=Object.values(ST.eq).includes(id),avail=Math.max(0,curOwn-(eqNow?1:0));if(q<=0||avail<q){sfx('denied');notify('error','GAGAL MENJUAL','Jumlah item sudah berubah atau sedang dipakai.');closeSheets();render(false);return}ST.inv[id]-=q;if(ST.inv[id]<=0)delete ST.inv[id];addGold(sellOf(id)*q);sfx('coin');notify('reward','TERJUAL','+'+fmt(sellOf(id)*q)+' Gold.');save();closeSheets();render(false)},'JUAL')}};
 draw();if(focusSell)setTimeout(()=>{const s=e.querySelector('#sellBox');if(s)s.scrollIntoView({behavior:'smooth',block:'center'})},120)};
})();
;

/* === script@L7275 === */
(()=>{
let ch=false;
for(const s in (ST.__pend||{})){const id=ST.__pend[s];if(ITEMS[id]){ST.eq[s]=id;ch=true}}ST.__pend={};
for(const k in (ST.__pendSh||{})){if(SHADOWS[k]){ST.shadows[k]=ST.__pendSh[k];ch=true}}ST.__pendSh={};
if(ST.__pendPet&&PETS[ST.__pendPet]){ST.pet=ST.__pendPet;ch=true}delete ST.__pendPet;
for(const s in ST.eq){const id=ST.eq[s];if(id&&!ITEMS[id]){ST.eq[s]=null;ch=true}}
for(const id in ST.inv){if(!ITEMS[id]){delete ST.inv[id];ch=true}}
for(const k in ST.shadows){if(!SHADOWS[k]){delete ST.shadows[k];ch=true}}
if(ST.pet&&!PETS[ST.pet]){ST.pet=null;ch=true}
if(ch){try{save()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}try{const a=document.getElementById('app');if(a&&a.classList.contains('on'))render(false)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
})();
;

/* === script@L7290 === */
(()=>{
const mkI=(id,o)=>{const base=Object.assign({type:'acc',lim:0},o);ITEMS[id]=base};
const E=[
 ['fc_wolfm','Topeng Serigala Besi','acc','face','C',900,'mask','#8b95a8',{PER:2,STR:1},{},'', 'Topeng kasar dari besi tempa. Menutup separuh wajah.',{acc:{mask:'#5a6272'}}],
 ['fc_goggles','Kacamata Pemburu','acc','face','B',4100,'goggles','#7fd3ff',{PER:6,INT:3},{crit:2},'','Lensa bening yang tahan debu gerbang.',{acc:{patch:'#7fd3ff'}}],
 ['fc_visor','Visor Taktis Hitam','acc','face','B',4600,'visor','#ff4d6a',{PER:7,AGI:3},{crit:2},'','Visor ringan dengan garis pembidik merah.',{acc:{patch:'#ff4d6a'}}],
 ['fc_kitsune','Topeng Kitsune Bulan','acc','face','A',12400,'mask','#e8f2ff',{AGI:8,PER:6},{evade:4},'[Ilusi Rubah] 4% peluang menghindari serangan.','Topeng rubah putih yang diwariskan penjaga kuil bulan.',{acc:{mask:'#e8f2ff'}}],
 ['fc_hannya','Topeng Hannya Merah','acc','face','A',13200,'mask','#ff3a4a',{STR:9,VIT:4},{dmg:4,rage:10},'[Murka Hannya] Damage naik hingga +10% saat HP menipis.','Topeng iblis wanita yang tersenyum saat kau terluka.',{acc:{mask:'#a0101c'}}],
 ['fc_void','Topeng Kekosongan','acc','face','S',41000,'mask','#b56bff',{INT:16,PER:12,VIT:8},{steal:3},'[Hisap Kosong] Menyerap 3% damage menjadi HP.','Wajah di baliknya tidak pernah terlihat.',{acc:{mask:'#14062a'}}],
 ['fc_eye','Penutup Mata Penglihat','acc','face','S',40000,'visor','#ffcc33',{PER:20,STR:10},{crit:6,critd:30},'[Mata Naga] Damage kritis +30%.','Satu mata tertutup, satunya melihat titik lemah semua makhluk.',{acc:{patch:'#ffcc33'}}],
 ['c_travel','Jubah Pengelana','armor','cape','C',800,'cape','#9a7a50',{VIT:2},{},'','Jubah lusuh yang sudah melewati ratusan jalan.',{cape:'#5a4a30',cape2:'#14100a',capeRim:'#9a7a50',capeLen:100}],
 ['c_hunter','Jubah Hunter Biru','armor','cape','B',4300,'cape','#4fc3ff',{VIT:6,AGI:3},{},'','Jubah seragam hunter peringkat atas.',{cape:'#1a3a6a',cape2:'#050a14',capeRim:'#4fc3ff',capeLen:115}],
 ['c_shadowc','Jubah Bayangan Tipis','armor','cape','B',4800,'cape','#8a5cff',{AGI:8,VIT:3},{},'','Ringan seperti asap, mengikuti tiap gerakan.',{cape:'#14062a',cape2:'#02000a',capeRim:'#8a5cff',capeLen:125}],
 ['c_flame','Jubah Bara','armor','cape','A',12800,'cape','#ff6a2a',{VIT:10,STR:5},{dmg:4,thorns:10},'[Aura Panas] Memantulkan 10% damage ke penyerang.','Ujungnya selalu membara tanpa pernah terbakar habis.',{cape:'#6a1204',cape2:'#140200',capeRim:'#ff6a2a',capeLen:130}],
 ['c_knight','Mantel Ksatria Emas','armor','cape','A',13400,'cape','#ffcc33',{VIT:14,STR:4},{dr:5},'[Perisai Cahaya] Damage diterima -5%.','Mantel kebesaran ksatria penjaga kerajaan.',{cape:'#5a4a10',cape2:'#100c02',capeRim:'#ffcc33',capeLen:125}],
 ['c_storm','Jubah Badai','armor','cape','S',40000,'cape','#7fe0ff',{AGI:20,VIT:12},{spd:8,evade:5},'[Badai] Kecepatan serang +8%, menghindar 5%.','Berkibar kencang walau tak ada angin.',{cape:'#0a1a3a',cape2:'#02060e',capeRim:'#7fe0ff',capeLen:150}],
 ['c_blood','Jubah Darah Raja','armor','cape','S',42000,'cape','#ff1e3c',{VIT:18,STR:12},{steal:5},'[Darah Raja] Menyerap 5% damage menjadi HP.','Merah bukan karena warna, melainkan karena sejarahnya.',{cape:'#4a0610',cape2:'#0a0204',capeRim:'#ff1e3c',capeLen:150}],
 ['e_stud','Anting Besi Kecil','acc','ear','C',700,'ear','#a8b3c7',{AGI:2},{},'','Anting sederhana dari besi.',{acc:{ear:'#a8b3c7'}}],
 ['e_ruby','Anting Rubi','acc','ear','B',4200,'earcuff','#ff3355',{STR:5,PER:3},{},'','Rubi kecil yang hangat disentuh.',{acc:{ear:'#ff3355'}}],
 ['e_sapph','Anting Safir','acc','ear','B',4300,'hoop','#3fb6ff',{INT:5,PER:3},{mp:30},'','Safir biru laut dalam lingkaran perak.',{acc:{ear:'#3fb6ff'}}],
 ['e_jade','Anting Giok Hijau','acc','ear','A',11800,'hoop','#46f0a0',{VIT:8,AGI:6},{hp:90},'','Giok yang konon menjaga pemakainya dari racun.',{acc:{ear:'#46f0a0'}}],
 ['e_fang','Anting Taring Serigala','acc','ear','A',12200,'earcuff','#cfe9ff',{STR:8,AGI:6},{crit:5,first:1},'[Naluri Serigala] Serangan pertama tiap pertempuran pasti kritis.','Taring serigala putih yang mengendus bahaya.',{acc:{ear:'#cfe9ff'}}],
 ['e_star','Anting Bintang Jatuh','acc','ear','S',39000,'earcuff','#ffe07a',{INT:14,PER:10},{mp:120,nova:8},'[Debu Bintang] 8% peluang kritis memicu ledakan bintang x3 damage.','Serpihan bintang yang jatuh dan belum padam.',{acc:{ear:'#ffe07a'}}],
 ['e_void','Anting Kekosongan','acc','ear','S',41000,'hoop','#b56bff',{AGI:14,PER:12},{evade:6},'[Langkah Kosong] 6% peluang menghindari serangan.','Menggantung di telinga, tak pernah berbunyi.',{acc:{ear:'#b56bff'}}]
];
const BT={dmg:'Damage +',crit:'Kritis +',hp:'Max HP +',mp:'Max MP +'};
for(const [id,n,type,slot,r,price,icon,col,stats,fx,pas,desc,vis] of E){const b=Object.keys(BT).filter(k=>fx[k]).map(k=>BT[k]+fx[k]+(k==='dmg'||k==='crit'?'%':'')).join(', ');
 ITEMS[id]={n,type,slot,r,price,icon,col,stats,fx,vis,desc,eff:(b?b+'. ':'')+pas};if(!ITEMS[id].eff)delete ITEMS[id].eff;if(!Object.keys(fx).length)delete ITEMS[id].fx;
 if(!SHOP_ORDER.includes(id))SHOP_ORDER.push(id);if(POOL[r])POOL[r].push(id);if(['A','S'].includes(r))NEW_ITEMS.push(id)}
// ===== LOG PASIF di battle dihapus sesuai permintaan =====
window.plogDraw=()=>{};
// ===== INFO dari perlengkapan di status/avatar =====
document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('.eq[data-id]');if(q&&q.dataset.id&&ITEMS[q.dataset.id]&&!document.getElementById('shInfo'))openShopInfo(q.dataset.id)});
})();
;

/* === script@L7328 === */
(()=>{const cur=document.querySelector('header .cur');if(cur&&!document.getElementById('enChip')){const e=document.createElement('div');e.className='chip';e.id='enChip';e.innerHTML='<small>⚡</small><b id="enV">'+(typeof staMax==='function'?staMax():100)+'</b>';e.onclick=()=>notify('info','ENERGI','Energi gerbang pulih +3 per menit. Biaya serbu ⚡8–22 per tingkat. Tonik Energi memulihkan 50.');cur.insertBefore(e,cur.firstChild);NOCTIS.scheduler.every('enChip',1000,()=>{const v=document.getElementById('enV');if(v)v.textContent=Math.floor(ST.sta)},{runWhileHidden:false})}})();
;

/* === script@L7332 === */
(()=>{
const D=RIG.DEFS,sp=(b,o)=>Object.assign({},b,o);
const P=(b1,b2,rim,eye,metal,metal2)=>({b1,b2,metal:metal||b2,metal2:metal2||rim,rim,eye,back:'#04020a'});
const hum=(base,k,o)=>sp(base,Object.assign({k,h:Math.round(205*k+14),w:Math.round(150*k+70)},o));
const defs={};
// ===== GERBANG 0 (E): GOBLIN =====
defs.kr_0=sp(hum(D.goblin,.72,{weapon:'club',pal:P('#14260f','#7aa84a','#b6ff5a','#ffe14d'),belt:'#3a2412'}),{h:162,w:140});
defs.mn_0=hum(D.goblin,.85,{weapon:'sword',armor:true,paul:7,cape:'#5a0a0a',cape2:'#14030a',capeRim:'#ff4a3a',capeLen:90,pal:P('#14260f','#5c8a3a','#ff6a3a','#ffe14d','#4a4a58','#9a9aa8')});
defs.bs_0=hum(D.goblin,1.02,{bulk:1.7,weapon:'great',armor:true,paul:12,paulSpike:true,cape:'#3a0a0a',cape2:'#0a0202',capeRim:'#ffcc33',capeLen:130,acc:{crown:'#ffcc33'},pal:P('#101a0a','#4a7a2a','#ffcc33','#ff3a2a','#6a5a1a','#ffcc33')});
// ===== GERBANG 1 (D): SERIGALA =====
defs.kr_1=sp(D.wolf,{pal:P('#14171e','#8b95a8','#9fb4c8','#cfe8ff','#b0bac8')});
defs.mn_1=hum(D.orc,.95,{head:'bear',claws:'#ffd0d0',weapon:null,skinHands:'#5a6272',bulk:1.45,paulSpike:true,paul:9,pal:P('#14171e','#5a6272','#ff3b3b','#ff5050','#8b95a8','#ffd0d0'),fx:'red'});
defs.bs_1=hum(D.orc,1.2,{head:'bear',claws:'#ffffff',weapon:null,bulk:2.0,paulSpike:true,paul:14,spikes:true,cape:'#10141c',cape2:'#05070c',capeRim:'#9fb4c8',capeLen:130,tatter:true,acc:{crown:'#c0c8d8'},pal:P('#0c0f16','#3a4256','#7fd3ff','#ff3b3b','#6a7388','#eaf2ff'),fx:'frost'});
// ===== GERBANG 2 (C): ULAR / NAGA =====
defs.kr_2=sp(D.kasaka,{evo:0,pal:Object.assign(P('#0a1f14','#4a9a52','#9aff6a','#ffe14d'),{belly:'#e8f6b0'})});
defs.mn_2=sp(D.pet_drake({evo:1}),{ground:'red',fx:'venom',h:200,w:230,wingCol:'#1a4a2a',pal:P('#06201c','#2f8f6a','#5affc8','#ffe14d','#9fffcc')});
defs.bs_2=sp(D.kasaka,{evo:3,h:290,w:290,pal:Object.assign(P('#041a14','#1f6a4f','#5affc8','#ff3a2a','#d8f0b0','#ffcc33'),{belly:'#d8f0b0'})});
// ===== GERBANG 3 (B): ORC =====
defs.kr_3=hum(D.orc,.62,{weapon:'club',armor:false,paul:0,paulSpike:false,pal:P('#1a2414','#6f8a3f','#ff7a3a','#ff2a2a')});
defs.mn_3=hum(D.orc,.95,{weapon:'axe',armor:true,shield:true,paul:10,pal:P('#1a2414','#5f7a3a','#ff5a2a','#ff2a2a','#4a4a58','#9a9aa8'),cape:'#3a1408',cape2:'#0a0402',capeRim:'#ff5a2a',capeLen:80});
defs.bs_3=hum(D.orc,1.3,{weapon:'axe',weaponB:'axe',wOffB:-1.35,armor:true,bulk:1.85,paul:15,paulSpike:true,cape:'#2a0a0a',cape2:'#080202',capeRim:'#ff3a1a',capeLen:140,tatter:true,acc:{crown:'#8a8a98'},pal:P('#120c06','#46602a','#ff3a1a','#ffd24d','#2a2a32','#ff8a4a')});
// ===== GERBANG 4 (A): IBLIS =====
defs.kr_4=hum(D.baran,.62,{weapon:null,cape:null,wings:'bat',wingCol:'#5a1a08',pal:P('#2a0a04','#c04a1a','#ffcc33','#fff0a0','#6a2a0a','#ffcc33')});
defs.mn_4=hum(D.baran,1.0,{weapon:'sword',armor:true,paul:9,wings:'bat',wingCol:'#4a0a12',pal:P('#140406','#5a1018','#ff4a1f','#ffd24d','#2a0c10','#ff9a4a')});
defs.bs_4=hum(D.baran,1.3,{weapon:'scepter',armor:true,paul:14,paulSpike:true,wings:'bat',wingCol:'#2a0408',cape:'#2a0408',cape2:'#060102',capeRim:'#ffcc33',capeLen:160,acc:{crown:'#ffcc33'},fx:'fire',pal:P('#0a0204','#2a0a10','#ffcc33','#ff3a1f','#3a1a08','#ffcc33')});
// ===== GERBANG 5 (R): ES =====
defs.kr_5=sp(D.pet_orb({evo:1}),{ground:'red',fx:'frost',pal:P('#0a2a4a','#bfeaff','#7fe0ff','#ffffff','#ffffff')});
defs.mn_5=hum(D.frost,.95,{head:'helm',helmT:'iron',armor:true,weapon:'icecl',shield:true,paul:10,pal:P('#1a3350','#8fc4e6','#7fe0ff','#ffffff','#a8dcf5','#eafcff')});
defs.bs_5=hum(D.frost,1.35,{bulk:2.0,paul:16,paulSpike:true,acc:{crown:'#bfeaff'},cape:'#1a3350',cape2:'#050c14',capeRim:'#eafcff',capeLen:150,pal:P('#0a1a30','#cfe9ff','#ffffff','#7fe0ff','#a8dcf5','#ffffff')});
// ===== GERBANG 6 (S): SERANGGA =====
defs.kr_6=hum(D.antqueen,.5,{abdomen:false,wings:null,crest:false,pal:P('#1a0e06','#8a5a2a','#ffb02e','#ffe14d')});
defs.mn_6=hum(D.antqueen,.82,{abdomen:false,wings:'insect',claws:'#ffd27a',spikes:true,pal:P('#1a0606','#6a1a12','#ff6a2a','#ffcc33')});
defs.bs_6=hum(D.antqueen,1.12,{abdomen:true,wings:'insect',crest:true,acc:{crown:'#ffcc33'},pal:P('#100303','#4a0f0a','#ff3a1a','#ffcc33','#2a0a06','#ffcc33')});
for(let i=0;i<7;i++){const b=defs['bs_'+i];defs['el_'+i]=sp(b,{fx:'red',bloom:34,pal:Object.assign({},b.pal,{rim:'#ff1e3c',eye:'#ffffff'})})}
for(const k in defs)D[k]=defs[k];
// ===== FD (perilaku serangan) =====
const OR=['goblin','wolf','kasaka','orc','baran','frost','antqueen'];
for(let i=0;i<7;i++){const b=FD[OR[i]];if(!b)continue;
 FD['kr_'+i]=sp(b,{moves:[['melee',3],['multi',1]],sz:i===0?.78:(b.sz||1)*.78});
 FD['mn_'+i]=sp(b,{moves:b.moves.slice(),sz:i===0?.82:(b.sz||1)*.94});
 FD['bs_'+i]=sp(b,{moves:b.moves.concat([['melee',1]]),sz:i===0?.92:(b.sz||1)});
 FD['el_'+i]=sp(b,{moves:b.moves.concat([['multi',1]]),sz:i===0?1.02:(b.sz||1)*1.1,col:'#ff1e3c'});
 FOES[i]='bs_'+i}
window.RSCALE={k:.88,m:.96,B:1.02,E:1.12,T:1};
try{['Penjaga Takhta Terkutuk','Fenrir Besi, Penjaga Gua','Vipera Raksasa, Ular Terowongan','Gor-Thak, Panglima Orc','Barzul, Raja Iblis','Raksasa Es Kuno','Ratu Kawanan, Induk Bawah Karang'].forEach((n,i)=>{if(typeof GATES!=='undefined'&&GATES[i])GATES[i].boss=n})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
})();
;

/* === script@L7381 === */
(()=>{
const _va=VIEWS.avatar;
const tab=(t,c)=>`<div class="cbt"><b style="color:${c}">${t}</b>
 <div class="cbr"><span>PARRI</span><em>HINDAR tepat waktu, lalu serang dalam 2,6 dtk</em><i>+120% & terhuyung</i></div>
 <div class="cbr"><span>RIPOSTE</span><em>Parry berhasil</em><i>3 serangan +20%</i></div>
 <div class="cbr"><span>DASH TEBAS</span><em>HINDAR 2x cepat</em><i>+90% & kejar musuh</i></div>
 <div class="cbr"><span>BALAS</span><em>Serang dalam 0,65 dtk setelah hindar</em><i>+35%</i></div>
 <div class="cbr"><span>TEMPO</span><em>Jeda pukulan di bawah 0,48 dtk</em><i>+5% per lapis (maks 5, 7 dgn Rage)</i></div>
 <div class="cbr"><span>GERHANA</span><em>Serangan ke-4 saat Tempo penuh</em><i>+60%</i></div>
 <div class="cbr"><span>UDARA</span><em>Serang saat musuh terhuyung</em><i>+25%</i></div>
 <div class="cbr"><span>WEAVE</span><em>Skill dalam 0,9 dtk setelah kombo ke-3</em><i>+10 MP, +5 ULT</i></div>
 <div class="cbr"><span>RESONANSI</span><em>3 skill berbeda dalam 9 dtk</em><i>2,2x damage, +20 MP</i></div>
 <div class="cbr"><span>SINKRONI</span><em>2+ pasif unik, tiap 12 serangan</em><i>+damage sesuai jumlah pasif</i></div>
 <div class="cbr"><span>DIPATAHKAN</span><em>Boss menepis saat Tempo-mu tinggi</em><i>-5% HP, Tempo hilang</i></div>
</div>`;
const tab2=()=>`<div class="cbt"><b style="color:#b26bff">KOMBO ANTAR SKILL</b>
 <div class="cbr"><span>SILANG BADAI</span><em>Mutilasi lalu Hujan Belati (dalam 7 dtk)</em><i>+50%</i></div>
 <div class="cbr"><span>DOMINASI</span><em>Niat Membunuh lalu Kekuasaan Pewaris</em><i>+30%</i></div>
 <div class="cbr"><span>KILAT KELAM</span><em>Kilat Perak lalu Pertukaran Kelam</em><i>+10% & ULT</i></div>
 <div class="cbr"><span>TEROR WILAYAH</span><em>Ketakutan Naga lalu Wilayah Pewaris</em><i>+40%</i></div>
</div>`;
VIEWS.avatar=()=>_va().replace(/<\/div>\s*$/,'')+`
 <div class="sub" style="margin-top:14px">BUKU KOMBO</div>
 <p class="muted" style="font-size:12px;margin-bottom:8px">Semua rantai serangan, pertahanan, dan pasif. Tekan untuk melipat.</p>
 <details class="cbk" open><summary>KOMBO DASAR & PERTAHANAN</summary>${tab('KOMBO DASAR & PERTAHANAN','#7fd3ff')}</details>
 <details class="cbk"><summary>KOMBO SKILL</summary>${tab2()}</details>
 <details class="cbk"><summary>CATATAN PASIF</summary><div class="cbt"><b style="color:#46f0a0">PASIF & KOMBO</b>
  <div class="cbr"><span>SINKRONI</span><em>Butuh 2 pasif unik terpasang</em><i>tiap 12 serangan</i></div>
  <div class="cbr"><span>RAGE</span><em>Menaikkan batas Tempo</em><i>5 → 7 lapis</i></div>
  <div class="cbr"><span>KILL-HEAL</span><em>Musuh tumbang</em><i>pulih HP</i></div>
  <div class="cbr"><span>FREEZE</span><em>Peluang membekukan</em><i>musuh berhenti 1,5 dtk</i></div>
  <div class="cbr"><span>THORNS</span><em>Kena serangan</em><i>pantulkan damage</i></div>
 </div></details></div>`;
const css=document.createElement('style');css.textContent=`
 .cbk{margin:8px 0;border:1px solid #3fb6ff33;background:rgba(4,10,22,.6)}
 .cbk summary{padding:9px 12px;font:700 12px Rajdhani;letter-spacing:.12em;color:#bfe9ff;cursor:pointer;list-style:none}
 .cbk summary::-webkit-details-marker{display:none}
 .cbk summary:before{content:'▸';margin-right:8px;color:#3fb6ff}
 .cbk[open] summary:before{content:'▾'}
 .cbt{padding:8px 12px 12px}
 .cbt b{display:block;font:800 11px Rajdhani;letter-spacing:.14em;margin-bottom:6px}
 .cbr{display:grid;grid-template-columns:96px 1fr auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #ffffff10;font-size:11.5px}
 .cbr span{font:800 11px Rajdhani;letter-spacing:.08em;color:#eaf6ff}
 .cbr em{font-style:normal;color:#8fa3bd}
 .cbr i{font-style:normal;font:700 11px Rajdhani;color:#ffcc33;text-align:right}
 @media(max-width:420px){.cbr{grid-template-columns:82px 1fr}.cbr i{grid-column:2;text-align:left}}`;
document.head.appendChild(css);
})();
;

/* === script@L7432 === */
(()=>{
const _bi=BIND.inv;
BIND.inv=()=>{
  _bi&&_bi();
  document.querySelectorAll('.slot[data-id]').forEach(s=>{
    const id=s.dataset.id;let t=0,held=false,moved=false;
    const off=()=>{clearTimeout(t);s.removeEventListener('pointermove',mv);s.removeEventListener('pointerup',up);s.removeEventListener('pointercancel',cl)};
    const mv=e=>{moved=true};
    const cl=()=>{off();};
    const up=()=>{try{const mm=$('#miniIt');if(mm)mm.remove()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}if(held){off();return}if(moved){off();return}off();
      const it=ITEMS[id];if(!it)return;
      if(isGear(id)){const eqd=isEq(id);if(eqd){unequipId(id);sfx('close')}else{equipId(id);sfx('equip')}save();render();return}
      if(it.use){useItem(id);return}
      invSel=id;invDetail()};
    s.addEventListener('pointerdown',()=>{held=false;moved=false;t=setTimeout(()=>{held=true;miniInfo(id,s)},430);s.addEventListener('pointermove',mv);s.addEventListener('pointercancel',cl)});
    s.addEventListener('pointerup',up);
  });
};
function miniInfo(id,el){const it=ITEMS[id];if(!it)return;const old=$('#miniIt');if(old)old.remove();
 const r=s=>s.getBoundingClientRect();let b;try{b=r(el)}catch(e){b={left:20,top:120,width:40,bottom:160}}
 const eqd=isEq(id);
 const d=document.createElement('div');d.id='miniIt';
 d.innerHTML=`<b style="color:${RC[it.r]}">${it.n}</b><span class="rk rk-${it.r}">${it.r}</span>
  <div class="mt">${TYPE_NAME[it.type]} • x${ST.inv[id]}</div>
  <p>${it.desc||''}</p>
  ${it.stats?`<div class="ms">${Object.entries(it.stats).map(([k,v])=>k+' +'+v).join(' • ')}</div>`:''}
  ${it.eff?`<div class="me">${isUniq(id)?'★ ':''}${it.eff}</div>`:''}
  <small>${isGear(id)?(eqd?'Ketuk untuk lepas':'Ketuk untuk pakai'):'Tahan untuk info'}</small>`;
 d.style.left=Math.max(8,Math.min(innerWidth-238,b.left-40))+'px';
 d.style.top=Math.min(innerHeight-190,b.bottom+8)+'px';
 document.body.appendChild(d);
 clearTimeout(window.__miniT);window.__miniT=setTimeout(()=>d.remove(),4200);
 sfx('click');
}
const css=document.createElement('style');css.textContent=`
 #miniIt{position:fixed;z-index:9600;width:222px;padding:10px 12px;background:rgba(4,8,18,.97);border:1px solid #3fb6ff55;box-shadow:0 8px 24px #000c;font:600 11.5px/1.45 Rajdhani,sans-serif;color:#dfeaf7;animation:fi .14s}
 #miniIt b{font:800 12.5px Rajdhani;letter-spacing:.02em}
 #miniIt .rk{margin-left:6px;font-size:9px;padding:1px 4px;border:1px solid currentColor}
 #miniIt .mt{color:#7d8fa8;font-size:10px;margin:3px 0 5px}
 #miniIt p{margin:0 0 5px;color:#c7d4e4;font-size:11px}
 #miniIt .ms{color:#46f0a0;margin-bottom:4px}
 #miniIt .me{color:#ffcc33;margin-bottom:4px}
 #miniIt small{color:#6f8098;font-size:10px}
 @keyframes fi{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`;
document.head.appendChild(css);
})();
;

/* === script@L7481 === */
(()=>{
const _bi=BIND.inv;
BIND.inv=()=>{_bi&&_bi();
  const grid=document.querySelector('.grid.inv');if(!grid||document.getElementById('invTabs'))return;
  const bar=document.createElement('div');bar.id='invTabs';bar.className='itabs';
  const cats=[['all','SEMUA'],['w','SENJATA'],['a','ZIRAH'],['x','AKSESORI'],['m','MATERIAL']];
  bar.innerHTML=cats.map(([k,n])=>`<button data-cat="${k}" class="${k==='all'?'on':''}">${n}</button>`).join('');
  grid.parentNode.insertBefore(bar,grid);
  const catOf=id=>{const t=ITEMS[id]&&ITEMS[id].type;if(t==='weapon'||t==='off')return 'w';if(['armor','head','face','ear','neck','cape','hands','feet'].includes(t))return 'a';if(t==='acc'||t==='ring')return 'x';return 'm'};
  const apply=k=>{grid.querySelectorAll('.slot[data-id]').forEach(s=>{s.style.display=(k==='all'||catOf(s.dataset.id)===k)?'':'none'})};
  bar.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{bar.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');sfx('click');apply(b.dataset.cat)});
};
function foldBoxes(){const root=document.querySelector('#main .win')||document.querySelector('.win');if(!root)return;
 const names=['SET BONUS','GALERI CINEMATIC'];
 document.querySelectorAll('#main .sub, .win .sub').forEach(h=>{const t=(h.textContent||'').trim().toUpperCase();
  if(!/^(SET BONUS|PENAMPILAN|WARNA|GAYA RAMBUT|AKSESORIS|KUSTOMISASI)/.test(t))return;
  if(h.closest('details'))return;
  const d=document.createElement('details');d.className='fold';const s=document.createElement('summary');s.textContent=h.textContent.trim();d.appendChild(s);h.parentNode.insertBefore(d,h);
  d.appendChild(h);let n=h.nextElementSibling;while(n&&!n.classList.contains('sub')&&n.tagName!=='DETAILS'){const nx=n.nextElementSibling;d.appendChild(n);n=nx}})}
const _ba=BIND.avatar;BIND.avatar=()=>{_ba&&_ba();setTimeout(foldBoxes,0)};
const css=document.createElement('style');css.textContent=`
 .itabs{display:flex;gap:6px;overflow-x:auto;margin:0 0 8px;padding-bottom:2px}
 .itabs button{flex:0 0 auto;padding:6px 10px;font:700 10.5px Rajdhani;letter-spacing:.08em;background:rgba(6,14,26,.85);border:1px solid #ffffff1f;color:#9fb3c8}
 .itabs button.on{background:linear-gradient(180deg,#1d3550,#0b1a2c);border-color:#3fb6ff;color:#eaf6ff}
 details.fold{margin:8px 0;border:1px solid #ffffff12;background:rgba(4,9,18,.5)}
 details.fold>summary{padding:9px 12px;font:700 12px Rajdhani;letter-spacing:.1em;color:#bfe9ff;cursor:pointer;list-style:none}
 details.fold>summary::-webkit-details-marker{display:none}
 details.fold>summary:before{content:'▸';margin-right:7px;color:#3fb6ff}
 details.fold[open]>summary:before{content:'▾'}
 details.fold>div,details.fold>p{padding:0 12px}`;
document.head.appendChild(css);
})();
;

/* === script@L7517 === */
(()=>{const _bg=BIND.gacha;
BIND.gacha=()=>{_bg&&_bg();
 const b=document.querySelector('.gbanner.lim');if(!b||b.querySelector('.llay'))return;
 const L=document.createElement('div');L.className='llay';
 let h='';
 for(let i=0;i<6;i++)h+='<i class="bolt"></i>';
 const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
 for(let i=0;i<16;i++)h+=`<span class="rune" style="left:${Math.random()*94+3}%;animation-duration:${(3.4+Math.random()*3).toFixed(2)}s;animation-delay:${(Math.random()*4).toFixed(2)}s;font-size:${(10+Math.random()*9).toFixed(0)}px">${R[Math.floor(Math.random()*R.length)]}</span>`;
 for(let i=0;i<22;i++)h+=`<span class="spark" style="left:${Math.random()*96+2}%;bottom:${Math.random()*40}%;animation-duration:${(1.6+Math.random()*2.4).toFixed(2)}s;animation-delay:${(Math.random()*3).toFixed(2)}s"></span>`;
 L.innerHTML=h;b.appendChild(L);
};})();
;

/* === script@L7532 === */
(()=>{const _bg2=BIND.gacha;
BIND.gacha=()=>{_bg2&&_bg2();
 const b=document.querySelector('.gbanner.lim');if(!b)return;
 if(!b.querySelector('.wave')){
  const L=b.querySelector('.llay')||b.appendChild(document.createElement('div'));
  if(!L.className)L.className='llay';
  let h='<i class="rift"></i><i class="wave"></i><i class="wave"></i><i class="wave"></i>';
  for(let i=0;i<18;i++)h+=`<span class="ember" style="left:${Math.random()*96+2}%;animation-duration:${(1.4+Math.random()*1.8).toFixed(2)}s;animation-delay:${(Math.random()*2.5).toFixed(2)}s"></span>`;
  L.insertAdjacentHTML('beforeend',h);
 }
 const fl=document.createElement('div');fl.className='llay';
 b.appendChild(fl);
 if(b.animate)try{b.animate([{filter:'brightness(1)'},{filter:'brightness(1.18)'},{filter:'brightness(.94)'},{filter:'brightness(1.1)'},{filter:'brightness(1)'}],{duration:2600,iterations:Infinity})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
};})();
;

/* === script@L7550 === */
(()=>{const _bg3=BIND.gacha;
BIND.gacha=()=>{_bg3&&_bg3();
 const b=document.querySelector('.gbanner.lim');if(!b)return;
 const L=b.querySelector('.llay');if(!L||L.querySelector('.inb'))return;
 const w=b.clientWidth||300,h=b.clientHeight||300;
 for(let i=0;i<7;i++){const side=i%4,off=10+Math.random()*80;let x,y,a;
  if(side===0){x=off/100*w;y=0;a=-52+Math.random()*34}
  else if(side===1){x=w-off/100*w;y=0;a=18+Math.random()*34}
  else if(side===2){x=0;y=h*.55+Math.random()*40;a=-18+Math.random()*36}
  else{x=w;y=h*.55+Math.random()*40;a=150+Math.random()*40}
  const e=document.createElement('i');e.className='inb';
  e.style.left=x+'px';e.style.top=y+'px';e.style.setProperty('--a',a+'deg');
  e.style.height=(70+Math.random()*90).toFixed(0)+'px';
  e.style.animationDelay=(Math.random()*2.1).toFixed(2)+'s';
  L.appendChild(e)}
};})();
;

/* === script@L7569 === */
(()=>{
const css=document.createElement('style');css.textContent=`
#tScr{position:fixed;inset:0;z-index:130;display:grid;place-items:center;background:
 radial-gradient(circle at 50% 120%,rgba(255,30,50,.22),transparent 55%),
 radial-gradient(circle at 50% 0%,rgba(60,120,255,.12),transparent 50%),#02040a;overflow:hidden;opacity:0;transition:opacity .22s}
#tScr.on{opacity:1}
#tScr:before{content:'';position:absolute;inset:-120px 0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);will-change:transform;animation:tsScan 8s linear infinite;pointer-events:none}
#tScr:after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,transparent 42%,rgba(0,0,0,.9));pointer-events:none}
.tsW{position:relative;z-index:2;text-align:center;width:min(92vw,420px);padding:20px}
.tsL{font:900 clamp(38px,13vw,62px)/.95 Orbitron,sans-serif;letter-spacing:.14em;color:#eaf2ff;
 text-shadow:0 0 18px rgba(255,30,60,.55),0 0 44px rgba(60,120,255,.35);animation:tsGlitch 6s infinite}
.tsL small{display:block;font:700 10px Rajdhani;letter-spacing:.6em;color:#ff5563;margin-top:8px;text-shadow:0 0 10px #ff1030}
.tsT{font:600 11.5px Rajdhani;letter-spacing:.22em;color:#7f93ad;margin:14px 0 22px}
.tsB{display:grid;gap:9px}
.tsBtn{position:relative;padding:13px 16px;background:linear-gradient(90deg,rgba(255,30,60,.1),rgba(10,18,32,.9));border:1px solid #ffffff1f;
 font:800 12.5px Rajdhani;letter-spacing:.18em;color:#dfe9f6;cursor:pointer;transition:.16s;overflow:hidden}
.tsBtn:before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:#ff2038;box-shadow:0 0 12px #ff2038;opacity:.5}
.tsBtn:active,.tsBtn:hover{border-color:#ff2038;color:#fff;background:linear-gradient(90deg,rgba(255,30,60,.24),rgba(10,18,32,.95));transform:translateY(-1px)}
.tsBtn.gold{border-color:#ffcc3355}.tsBtn.gold:before{background:#ffcc33;box-shadow:0 0 12px #ffcc33}
.tsBtn small{display:block;font:600 9.5px Rajdhani;letter-spacing:.06em;color:#8698af;margin-top:3px}
.tsF{position:absolute;bottom:14px;left:0;right:0;text-align:center;font:600 9.5px Rajdhani;letter-spacing:.3em;color:#40536b}
.tsS{position:absolute;top:10px;right:12px;font:700 10px Rajdhani;letter-spacing:.2em;color:#ff5563;opacity:.7}
@keyframes tsScan{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,120px,0)}}
@keyframes tsGlitch{0%,88%,100%{transform:none;opacity:1}89%{transform:translate3d(-3px,1px,0) skewX(-2deg);opacity:.88}91%{transform:translate3d(4px,-2px,0);opacity:.96}93%{transform:none;opacity:1}}
`;
document.head.appendChild(css);
window.__toTitle=()=>{try{mk()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}const I=document.getElementById('intro');if(I){I.style.transition='opacity .22s';I.style.opacity=0;setTimeout(()=>{I.style.display='none';I.style.visibility='hidden';I.style.opacity=1},220)}const d=document.getElementById('tScr');if(d){d.style.display='grid';requestAnimationFrame(()=>d.classList.add('on'))}};
window.__enterDirect=()=>{const ib=document.getElementById('introBtn');if(ib){window.__allowEnter=1;ib.click()}};
const mk=()=>{if(document.getElementById('tScr'))return;
 const d=document.createElement('div');d.id='tScr';
 d.innerHTML=`<div class="tsS">NOCTIS • ${window.__hadSave?'SAVE TERDETEKSI':'AWAL BARU'}</div>
  <div class="tsW">
   <div class="tsL">NOCTIS<small>GERBANG KEGELAPAN</small></div>
   <div class="tsT">SISTEM ORACLE • HUNTER ASSOCIATION</div>
   <div class="tsB">
    ${window.__hadSave?'<button class="tsBtn gold" data-t="cont">LANJUTKAN PERJALANAN<small>Lanjut dari penyimpanan terakhir</small></button>':''}
    <button class="tsBtn" data-t="new">MULAI DARI AWAL<small>Hapus data dan mulai prolog</small></button>
    <button class="tsBtn" data-t="set">PENGATURAN<small>Suara, tema, dan data</small></button>
    <button class="tsBtn" data-t="about">TENTANG<small>Kredit dan versi</small></button>
    <button class="tsBtn" data-t="exit" style="border-color:#ff203866">KELUAR GAME<small>Tutup NOCTIS</small></button>
   </div>
  </div>
  <div class="tsF">TEKAN UNTUK MEMILIH</div>`;
 document.body.appendChild(d);
 requestAnimationFrame(()=>d.classList.add('on'));
 d.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{
   const t=b.dataset.t;sfx('click');
   if(t==='cont'){d.classList.remove('on');setTimeout(()=>{d.style.display='none'},180);
     const I=document.getElementById('intro');if(I){I.style.display='none';I.style.visibility='hidden'}
     try{window.__enterDirect&&window.__enterDirect()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}setTimeout(()=>{try{bootChecks()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},150);return}
   if(t==='new'){confirmBox('MULAI DARI AWAL','Semua progres aktif akan dihapus dan kamu memulai prolog dari nol. Lanjutkan?',()=>setTimeout(()=>confirmBox('KONFIRMASI AKHIR','Data lama tidak bisa dikembalikan kecuali ada cadangan. Benar-benar hapus & mulai ulang?',()=>{try{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:#02040a;display:grid;place-items:center;font:800 13px Rajdhani;letter-spacing:.24em;color:#ff5563';o.textContent='MENGHAPUS DATA...';document.body.appendChild(o)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}window.__noSave=window.__leaving=1;NOCTIS.safeResetSave();location.reload()},'YA, HAPUS & MULAI'),120),'LANJUT');return}
   if(t==='set'){try{window.openTitleSet()}catch(e){(window.NOCTIS&&NOCTIS.logError('warn',e))}return}
   if(t==='exit'){confirmBox('KELUAR GAME','Tutup NOCTIS sekarang? Progres tetap tersimpan.',()=>{setTimeout(()=>confirmBox('KONFIRMASI AKHIR','Yakin ingin keluar dari game?',()=>{try{save()}catch(e){if(window.NOCTIS&&NOCTIS.logError)NOCTIS.logError('exitSave',e)}window.__noSave=window.__leaving=1;const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:grid;place-items:center;font:800 13px Rajdhani;letter-spacing:.26em;color:#ff5563;text-align:center';o.innerHTML='SISTEM DITUTUP<br><small style="color:#8a98ad;letter-spacing:.14em">Sampai jumpa, Hunter.</small>';document.body.appendChild(o);setTimeout(()=>{try{const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.exitApp){A.exitApp();return}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}try{window.close()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}try{history.length>1?history.back():location.replace('about:blank')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},900)},'YA, KELUAR'),120)},'LANJUT');return}
   if(t==='about'){confirmBox('TENTANG NOCTIS','NOCTIS • Gerbang Kegelapan<br>Versi '+NOCTIS.meta.ver+' '+NOCTIS.meta.build+'<br>Semua model, efek, dan suara dibuat prosedural di dalam file ini.',null,'TUTUP');return}
 });
};
mk();
})();
;

/* === script@L7631 === */
(()=>{
const kick=()=>{
 const I=document.getElementById('intro');
 if(I){I.style.display='grid';I.style.visibility='visible';I.style.opacity=1}
 const d=document.getElementById('tScr');if(d){d.style.display='none';d.classList.remove('on')}
 const p=document.getElementById('introTxt');if(p){p.innerHTML='';p.classList.add('boot')}
 const b=document.getElementById('introBtn');if(b){b.style.opacity=0;b.style.display=''}
 window.__bootGo=()=>{try{if(window.__startBoot)window.__startBoot()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}setTimeout(()=>document.documentElement.classList.remove('gate'),20000)};if(window.__tapped)window.__bootGo();
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(kick,220));else setTimeout(kick,220);
window.__kickIntro=kick;
})();
;

/* === script@L7647 === */
(()=>{
const css=document.createElement('style');css.textContent=`
#tSet{position:fixed;inset:0;width:100vw;height:100vh;z-index:140;background:rgba(4,8,16,.97);display:none;overflow:auto;padding:16px 14px 36px;box-shadow:inset 0 0 110px var(--cdim,rgba(63,182,255,.16))}
#tSet.on{display:block;animation:fadeIn .14s}
#tSet .tsw{max-width:440px;margin:0 auto}
#tSet h2{font:900 15px Orbitron;letter-spacing:.2em;color:#eaf2ff;margin:4px 0 12px;display:flex;justify-content:space-between;align-items:center;text-shadow:0 0 12px var(--cglow,rgba(63,182,255,.55))}
#tSet h2 button{font:800 11px Rajdhani;letter-spacing:.14em;padding:7px 12px;border:1px solid var(--c,#3fb6ff);background:var(--cdim,rgba(63,182,255,.14));color:#eaf6ff;cursor:pointer;border-radius:6px}
#tSet .tsec{margin:10px 0;padding:10px 12px;border:1px solid var(--cdim,rgba(63,182,255,.35));background:rgba(8,14,28,.82);box-shadow:0 0 14px var(--cdim,rgba(63,182,255,.1));border-radius:8px}
#tSet .tsec>b{display:block;font:800 11px Rajdhani;letter-spacing:.2em;color:var(--c2,#7fd3ff);margin-bottom:8px}
#tSet details.tfold{margin:10px 0;border:1px solid var(--cdim,rgba(63,182,255,.35));background:rgba(8,14,28,.82);border-radius:8px;overflow:hidden}
#tSet details.tfold>summary{list-style:none;cursor:pointer;padding:10px 12px;font:800 11px Rajdhani;letter-spacing:.2em;color:var(--c2,#7fd3ff);display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,.02)}
#tSet details.tfold>summary::-webkit-details-marker{display:none}
#tSet details.tfold>summary::after{content:'▼';font-size:10px;opacity:.75;transition:transform .15s}
#tSet details.tfold[open]>summary::after{transform:rotate(180deg)}
#tSet details.tfold .tfoldB{padding:2px 12px 10px}
#tSet .trow{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:7px 0;font:600 12.5px Rajdhani;color:#cdd9e8}
#tSet .seg{display:flex;gap:5px;flex-wrap:wrap}
#tSet .seg button{padding:6px 10px;font:700 11px Rajdhani;letter-spacing:.08em;border:1px solid var(--cdim,rgba(63,182,255,.35));background:rgba(12,20,38,.9);color:#9fb3c8;border-radius:5px;cursor:pointer}
#tSet .seg button.on{border-color:var(--c,#3fb6ff);background:var(--cdim,rgba(63,182,255,.22));color:#fff;box-shadow:0 0 8px var(--cglow,rgba(63,182,255,.35))}
#tSet .seg button[disabled]{opacity:.4}
#tSet .th{display:flex;gap:8px;flex-wrap:wrap}
#tSet .th button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;cursor:pointer;transition:transform .12s,border-color .12s}
#tSet .th button.on{border-color:#fff;transform:scale(1.12)}
#tSet input[type=range]{width:150px;accent-color:var(--c,#3fb6ff)}
#tSet textarea{width:100%;background:#070d1a;color:#cfe6ff;border:1px solid var(--cdim,rgba(63,182,255,.4));font:11px monospace;padding:6px;margin:6px 0;min-height:60px;border-radius:5px}
#tSet .tg2{width:44px;height:24px;border-radius:12px;border:1px solid var(--cdim,rgba(63,182,255,.4));background:#0c1424;position:relative;cursor:pointer}
#tSet .tg2:after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#7c8fa8;transition:.14s}
#tSet .tg2.on{background:var(--cdim,rgba(63,182,255,.28));border-color:var(--c,#3fb6ff)}#tSet .tg2.on:after{left:22px;background:var(--c2,#7fd3ff)}
#tScr{contain:layout style paint;will-change:opacity;background:radial-gradient(ellipse at 50% 118%,var(--cdim,rgba(63,182,255,.28)),transparent 58%),radial-gradient(circle at 12% 18%,rgba(40,90,255,.12),transparent 42%),linear-gradient(180deg,#02040a 0%,#040812 55%,#000 100%)!important;transition:opacity .25s!important}
#tScr .tsW:before{border-color:var(--cdim,rgba(63,182,255,.25))!important;box-shadow:0 0 70px var(--cdim,rgba(63,182,255,.15)),inset 0 0 50px rgba(60,120,255,.08)!important}
#tScr .tsL{text-shadow:0 0 18px var(--cglow,rgba(63,182,255,.55)),0 0 44px var(--cdim,rgba(63,182,255,.35))!important}
#tScr .tsL small,#tScr .tsS{color:var(--c2,#7fd3ff)!important;text-shadow:0 0 10px var(--cglow,rgba(63,182,255,.55))!important}
#tScr .tsBtn{background:linear-gradient(90deg,var(--cdim,rgba(63,182,255,.12)),rgba(10,18,32,.9))!important}
#tScr .tsBtn:before{background:var(--c,#3fb6ff)!important;box-shadow:0 0 12px var(--cglow,rgba(63,182,255,.55))!important}
#tScr .tsBtn:hover,#tScr .tsBtn:active{border-color:var(--c,#3fb6ff)!important;background:linear-gradient(90deg,var(--cdim,rgba(63,182,255,.24)),rgba(10,18,32,.95))!important}
`;document.head.appendChild(css);
window.openTitleSet=()=>{
 let el=document.getElementById('tSet');if(el)el.remove();
 el=document.createElement('div');el.id='tSet';
 const s=ST.set;
 const tg=(k,on)=>`<button class="tg2 ${on?'on':''}" data-tk="${k}"></button>`;
 const TH=(typeof THEMES!=='undefined'?THEMES:[['#3fb6ff','Biru Oracle']]);
 const FP=(typeof NOCTIS_FONT_PRESETS!=='undefined'?NOCTIS_FONT_PRESETS:[]);
 const curF=FP.find(x=>x.id===(s.font||'oracle'))||FP[0]||{desc:'Orbitron + Rajdhani'};
 el.innerHTML=`<div class="tsw"><h2><span>PENGATURAN</span><button id="tsClose">TUTUP</button></h2>
  <div class="tsec"><b>TEMA — <span class="themeName" style="color:var(--c)">${(typeof themeNameOf==='function'?themeNameOf(s.theme):s.theme)}</span></b><div class="th">${TH.map(([c,n])=>`<button data-th="${c}" title="${n}" class="${s.theme===c?'on':''}" style="background:${c};box-shadow:0 0 10px ${c}"></button>`).join('')}</div></div>
  <div class="tsec"><b>FONT — <span class="fontDesc" style="color:var(--mut);font-weight:600;letter-spacing:.04em">${curF.desc}</span></b><div class="seg font-seg" style="justify-content:flex-start;max-width:none">${FP.map(f=>`<button data-tfont="${f.id}" class="${(s.font||'oracle')===f.id?'on':''}" style="font-family:${f.disp}">${f.n}</button>`).join('')}</div></div>
  <div class="tsec"><b>GRAFIK</b><div class="trow"><span>Kualitas<br><small class="muted gfxDesc" style="font-size:10px">${(typeof GFXP!=='undefined'&&GFXP[s.gfx]?GFXP[s.gfx]:{desc:''}).desc}</small></span><div class="seg">${[['low','RENDAH'],['med','SEDANG'],['high','TINGGI'],['ultra','ULTRA']].map(([k,n])=>`<button data-gfx="${k}" class="${s.gfx===k?'on':''}">${n}</button>`).join('')}</div></div>
   <div class="trow"><span>Batasi 30 FPS</span>${tg('fps30',s.fps30)}</div><div class="trow"><span>Partikel</span>${tg('particles',s.particles!==false)}</div><div class="trow"><span>Transisi instan</span>${tg('instantUi',!!s.instantUi)}</div></div>
  <details class="tfold"><summary>SUARA</summary><div class="tfoldB"><div class="trow"><span>Musik</span><input type="range" min="0" max="100" value="${Math.round((s.bgm??.45)*100)}" id="tsB"></div>
   <div class="trow"><span>Efek suara</span><input type="range" min="0" max="100" value="${Math.round((s.sfx??.8)*100)}" id="tsS"></div>
   <div class="trow"><span>Musik</span>${tg('muteBgm',!s.muteBgm)}</div><div class="trow"><span>Efek suara</span>${tg('muteSfx',!s.muteSfx)}</div></div></details>
  <details class="tfold"><summary>BAHASA</summary><div class="tfoldB"><div class="seg"><button class="on">BAHASA INDONESIA</button><button disabled>ENGLISH (SEGERA)</button></div></div></details>
  <details class="tfold"><summary>DATA & CADANGAN</summary><div class="tfoldB"><p class="muted" style="font-size:11.5px;margin:0 0 6px">Ekspor untuk cadangan, impor untuk memuat save dari HP lain.</p>
   <textarea id="tsT" placeholder="Kode save muncul atau ditempel di sini"></textarea>
   <div class="seg"><button id="tsE">EKSPOR & SALIN</button><button id="tsD">UNDUH .TXT</button><button id="tsJ">EXPORT JSON</button><button id="tsL">MUAT FILE</button><button id="tsI">IMPOR KODE</button></div></div></details></div>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 try{if(s.theme)applyTheme(s.theme);if(window.applyFont)applyFont(s.font||'oracle')}catch(e){}
 const q=s2=>el.querySelector(s2),qa=s2=>el.querySelectorAll(s2);
 q('#tsClose').onclick=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),window.fastMs?fastMs(120):120);try{sfx('close')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 qa('[data-gfx]').forEach(b=>b.onclick=()=>{s.gfx=b.dataset.gfx;try{applyGfx()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}qa('[data-gfx]').forEach(x=>x.classList.toggle('on',x===b));save();try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}});
 qa('[data-th]').forEach(b=>b.onclick=()=>{s.theme=b.dataset.th;try{applyTheme(s.theme)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}qa('[data-th]').forEach(x=>x.classList.toggle('on',x===b));save();try{sfx('stat')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}});
 qa('[data-tfont]').forEach(b=>b.onclick=()=>{s.font=b.dataset.tfont;try{applyFont(s.font)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}qa('[data-tfont]').forEach(x=>x.classList.toggle('on',x===b));save();try{sfx('tab')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}});
 qa('[data-tk]').forEach(b=>b.onclick=()=>{const k=b.dataset.tk;s[k]=!(k==='particles'?s.particles!==false:s[k]);b.classList.toggle('on');try{if(k==='fps30'||k==='particles'||k==='instantUi')applyGfx();if(k==='muteBgm'||k==='muteSfx')applyMute()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}save();try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}});
 q('#tsB').oninput=e=>{s.bgm=e.target.value/100;try{applyMute()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}save()};
 q('#tsS').oninput=e=>{s.sfx=e.target.value/100;try{applyMute()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}};
 q('#tsS').onchange=()=>{save();try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 const code=()=>'SLSYS1:'+enc();
 q('#tsE').onclick=()=>{const c=code();q('#tsT').value=c;try{navigator.clipboard.writeText(c).then(()=>notify('success','KODE DISALIN','Kode save disalin.'),()=>{})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}try{sfx('n_success')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 q('#tsD').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code()],{type:'text/plain'}));a.download='noctis-save.txt';a.click()}catch(e){q('#tsE').click()}};
 q('#tsJ').onclick=()=>NOCTIS.exportSave();
 const doImport=txt=>{let o;try{const s=String(txt||'').trim();o=NOCTIS.decodeSave(s);if(!o||!o.base||!o.lv)throw 0;o=NOCTIS.migrateSave(o,DEF())}catch(e){NOCTIS.logError('importTitle',e);try{sfx('denied')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}notify('error','KODE TIDAK VALID','Periksa lagi kode save.');return}
  confirmBox('IMPOR DATA','Data dari kode (Level '+o.lv+', '+NOCTIS.escHtml(o.name||'PLAYER')+') akan menggantikan progres saat ini. Lanjutkan?',()=>{for(const k of Object.keys(ST))delete ST[k];Object.assign(ST,o);save();window.__leaving=1;location.reload()},'IMPOR')};
 q('#tsI').onclick=()=>doImport(q('#tsT').value);
 q('#tsL').onclick=()=>NOCTIS.importSave();
};
})();
;

/* === script@L7726 === */
try{applyGfx()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
;

/* === script@L7727 === */
(()=>{
try{
SND.fpscan=()=>{osc({f:380,f2:1900,d:.34,v:.1,type:'sine',rev:.2});osc({f:760,f2:3000,t:.04,d:.3,v:.05,type:'triangle'});nz({ft:'highpass',f:3000,f2:7000,d:.3,v:.035});osc({f:1900,f2:520,t:.17,d:.2,v:.05,type:'sine'})};
SND.fpTick=p=>{osc({f:700+(p||0)*16,d:.05,v:.07,type:'square',lp:3200});osc({f:1400+(p||0)*20,t:.02,d:.04,v:.03,type:'sine'})};SND.fpok=()=>{osc({f:880,d:.12,v:.11,type:'triangle',rev:.3});osc({f:1320,t:.1,d:.22,v:.11,type:'triangle',rev:.4});osc({f:1760,t:.2,d:.5,v:.1,type:'sine',rev:.6});osc({f:110,f2:60,t:.02,d:.35,v:.14,type:'sine'})};
}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
window.__unlockAudio=()=>{try{audioInit();if(AC&&AC.state!=='running')AC.resume();applyMute()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
let g=0;const first=()=>{if(g)return;g=1;window.__unlockAudio();try{setTimeout(()=>{if(AC&&AC.state==='running')bgmStart()},150)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
['pointerdown','touchstart','keydown'].forEach(ev=>document.addEventListener(ev,first,{once:true,passive:true,capture:true}));
// Defer audio unlock to first user gesture (avoids blocking boot frame on mobile/WebView)
})();
;

/* === script@L7740 === */
(()=>{const o=window.openTitleSet;if(!o)return;
window.openTitleSet=()=>{try{window.__unlockAudio&&window.__unlockAudio()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}o();const el=document.getElementById('tSet');if(!el)return;
 try{sfx('open')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 let lt=0;
 el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled){if(b&&b.disabled)try{sfx('denied')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}return}
  try{b.id==='tsClose'?sfx('close'):b.dataset.th?sfx('stat'):b.dataset.gfx?sfx('equip'):b.dataset.tk?sfx('tab'):sfx('click')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}},true);
 el.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&b!==lt){lt=b;try{sfx('hover')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}}},true);
 let ls=0;el.addEventListener('input',e=>{if(e.target.type==='range'){const n=performance.now();if(n-ls>70){ls=n;try{sfx('hover')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}}}},true);
 el.querySelectorAll('textarea').forEach(t=>t.addEventListener('focus',()=>{try{sfx('tab')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}}));
};
})();
;

/* === script@L7755 === */
(()=>{const s=document.getElementById('tapScr');let done=0;
const go=(skipOri)=>{if(done)return;done=1;window.__tapped=1;
 if(!skipOri){try{if(ST&&ST.set&&ST.set.orient&&ST.set.orient!=='auto'&&window.applyOrient)window.applyOrient(true)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
 try{window.__unlockAudio&&window.__unlockAudio()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 const run=()=>{try{sfx('open');bgmStart()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 try{(AC&&AC.state!=='running'&&AC.resume)?AC.resume().then(run,run):run()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 try{navigator.vibrate&&navigator.vibrate(25)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 s.classList.add('out');if(window.__noctisInvalidateOcc)window.__noctisInvalidateOcc();setTimeout(()=>{s.remove();if(window.__noctisInvalidateOcc)window.__noctisInvalidateOcc()},500);
 setTimeout(()=>{try{window.__bootGo&&window.__bootGo()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},250)};
window.__dismissTapScr=go;
s.addEventListener('click',()=>go(false));
})();
;

/* === script@L7770 === */
(()=>{
const MODES=[['auto','OTOMATIS'],['port','TEGAK'],['land','MIRING']];
let _oriSeq=0;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement||document.mozFullScreenElement||document.msFullscreenElement;
const exitFs=()=>{
 const fn=document.exitFullscreen||document.webkitExitFullscreen||document.mozCancelFullScreen||document.msExitFullscreen;
 if(fn&&fsEl())try{return Promise.resolve(fn.call(document)).catch(()=>{})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 return Promise.resolve();
};
const reqFs=()=>{
 const el=document.documentElement;
 const fn=el.requestFullscreen||el.webkitRequestFullscreen||el.mozRequestFullScreen||el.msRequestFullscreen;
 if(!fn)return Promise.reject(new Error('no-fs'));
 try{const r=fn.call(el);return r&&r.then?r:Promise.resolve()}catch(e){return Promise.reject(e)}
};
const syncOriLayout=(showVeil)=>{
 try{
  const instant=!!(ST&&ST.set&&ST.set.instantUi);
  if(showVeil&&!instant){
   let v=document.getElementById('oriVeil');
   if(!v){v=document.createElement('div');v.id='oriVeil';document.body.appendChild(v)}
   v.classList.remove('go');void v.offsetWidth;v.classList.add('go');
   clearTimeout(window.__oriVT);window.__oriVT=setTimeout(()=>{v.classList.remove('go')},160);
  }
 }catch(e){}
 const tick=()=>{try{window.dispatchEvent(new Event('resize'));if(typeof btLayout==='function'&&window.B&&B.on)btLayout();if(typeof applyBtnLayout==='function')applyBtnLayout()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 requestAnimationFrame(tick);setTimeout(tick,40);setTimeout(tick,130);
};
function webOrient(m,fromGesture,seq){
 const so=screen.orientation;
 const isStandalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)||navigator.standalone===true;
 if(m==='auto'){
  try{if(so&&so.unlock)so.unlock()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  const p=window.__oriFs?exitFs():Promise.resolve();
  window.__oriFs=false;
  return p.then(()=>{syncOriLayout(fromGesture);return{ok:true,method:'unlock'}});
 }
 if(!so||typeof so.lock!=='function')return Promise.resolve({ok:false,reason:'unsupported'});
 const want=m==='land'?'landscape':'portrait',wantPri=want+'-primary';
 const tryLock=()=>{
  if(seq!==_oriSeq)return Promise.resolve({ok:false,reason:'aborted'});
  return so.lock(want).then(()=>({ok:true,method:'lock'})).catch(()=>
   seq!==_oriSeq?{ok:false,reason:'aborted'}:so.lock(wantPri).then(()=>({ok:true,method:'lock-primary'})).catch(e=>({ok:false,reason:(e&&e.name)||'denied'}))
  );
 };
 let openedFs=false,p;
 if(!fsEl()&&!isStandalone&&fromGesture){
  p=reqFs().then(()=>{openedFs=true;window.__oriFs=true;return tryLock()}).catch(()=>tryLock());
 }else{
  p=tryLock().then(res=>(!res.ok&&!fsEl()&&fromGesture)?reqFs().then(()=>{openedFs=true;window.__oriFs=true;return tryLock()}).catch(()=>res):res);
 }
 return p.then(res=>{
  if(!res.ok&&openedFs){window.__oriFs=false;exitFs()}
  if(res.ok)syncOriLayout(fromGesture);
  return res;
 });
}
window.applyOrient=(fromGesture)=>{
 const seq=++_oriSeq;
 try{
  const m=(ST.set&&ST.set.orient)||'auto';
  document.body.classList.remove('ori-auto','ori-port','ori-land');
  document.body.classList.add('ori-'+m);
  document.querySelectorAll('[data-ori]').forEach(x=>x.classList.toggle('on',x.dataset.ori===m));
  try{localStorage.setItem('noctis_ori',m)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  if(fromGesture)syncOriLayout(true);
  const C=window.Capacitor,P=C&&C.Plugins&&C.Plugins.ScreenOrientation;
  if(P&&P.lock){
   const p=m==='auto'?(P.unlock?P.unlock():Promise.resolve()):P.lock({orientation:m==='land'?'landscape':'portrait'});
   return Promise.resolve(p).then(()=>{syncOriLayout(false);return{ok:true,method:'capacitor'}}).catch(()=>webOrient(m,fromGesture,seq));
  }
  return webOrient(m,fromGesture,seq);
 }catch(e){return Promise.resolve({ok:false,reason:'error'})}
};
window.__oriRow=()=>{const m=(ST.set&&ST.set.orient)||'auto';return `<div class="trow oriRow"><span>Orientasi layar</span><div class="seg">${MODES.map(([k,n])=>`<button data-ori="${k}" class="${m===k?'on':''}">${n}</button>`).join('')}</div></div>`};
window.__oriBind=root=>{root.querySelectorAll('[data-ori]').forEach(b=>b.onclick=()=>{
 const m=b.dataset.ori;ST.set.orient=m;
 document.querySelectorAll('[data-ori]').forEach(x=>x.classList.toggle('on',x.dataset.ori===m));
 try{sfx('click');save()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 Promise.resolve(applyOrient(true)).then(res=>{
  try{
   if(m==='auto')notify('info','ORIENTASI','Mengikuti putaran HP.');
   else if(res&&res.ok)notify('info','ORIENTASI',m==='port'?'Dikunci tegak.':'Dikunci miring.');
   else notify('warn','ORIENTASI TIDAK DIDUKUNG','Browser/perangkat memblokir kunci otomatis. Putar layar HP manual atau gunakan Chrome/PWA.');
  }catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 });
})};
const css=document.createElement('style');css.textContent=`.oriRow{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:10px 0;flex-wrap:wrap}.oriRow span{font:600 13px Rajdhani}.oriRow .seg{display:flex;gap:5px}.oriRow .seg button{padding:7px 11px;font:700 11px Rajdhani;letter-spacing:.08em;border:1px solid #ffffff2a;background:#08101e;color:#9fb3c8}.oriRow .seg button.on{border-color:var(--c,#3fb6ff);color:#fff;background:rgba(255,255,255,.1)}`;document.head.appendChild(css);
const _v=VIEWS.set;VIEWS.set=()=>{const h=_v();const x='<div class="sub" style="margin-top:14px">ORIENTASI</div>'+window.__oriRow();const i=h.lastIndexOf('<div class="sub" style="margin-top:14px">AKUN</div>');return i>0?h.slice(0,i)+x+h.slice(i):h+x};
const _b=BIND.set;BIND.set=()=>{_b&&_b();try{window.__oriBind(document.querySelector('main')||document)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
const o=window.openTitleSet;if(o)window.openTitleSet=()=>{o();const el=document.getElementById('tSet');if(!el)return;const sec=[...el.querySelectorAll('.tsec')].find(s=>/GRAFIK/.test(s.textContent));const d=document.createElement('div');d.className='tsec';d.innerHTML='<b>ORIENTASI</b>'+window.__oriRow();if(sec)sec.after(d);else el.querySelector('.tsw').appendChild(d);window.__oriBind(d)};
addEventListener('orientationchange',()=>syncOriLayout(true));
try{if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',()=>syncOriLayout(true))}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
try{applyOrient(false)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
})();
;

/* === script@L7868 === */
(()=>{
const css=document.createElement('style');css.textContent=`
body.sk-round .bsk,body.sk-round #btEd .tk.sq,body.sk-round #btEd .tk.skr i{clip-path:none!important;border-radius:50%!important}
body.sk-sq .bsk,body.sk-sq #btEd .tk.sq,body.sk-sq #btEd .tk.skr i{border-radius:4px!important;clip-path:polygon(16% 0,100% 0,100% 84%,84% 100%,0 100%,0 16%)!important}
body.act-round #bt .bbtn,body.act-round #bt .bbtn .cd,body.act-round #btEd .tk.rnd{clip-path:none!important;border-radius:50%!important}
body.act-sq #bt .bbtn,body.act-sq #btEd .tk.rnd{clip-path:none!important;border-radius:12px!important}
body.act-sq #bAtk,body.act-sq #btEd .tk.rnd[data-id="bAtk"]{border-radius:16px!important}
body.act-sq #bt .bbtn .cd{border-radius:inherit!important}
body.skv #btSk{flex-direction:column}
#plogP{display:none!important}
#bt.btcust #btCtl{inset:0!important;right:0!important;bottom:0!important;left:0!important;top:0!important;width:100%!important;height:100%!important;transform:none!important}
#bt.btcust .bbtn{right:auto;bottom:auto}
#bt.btcust #btSk{right:auto;bottom:auto}
#bt.sksplit #btSk{position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;display:block!important;pointer-events:none;gap:0}
#bt.sksplit .bsk{position:absolute;pointer-events:auto}
#btEd{position:fixed;inset:0;z-index:9200;background:#040812;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;font-family:Rajdhani,system-ui,sans-serif}
#btEd .edBg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 28%,#0f203d,#040812 72%)}
#btEd .edGr{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#38bdf888,transparent)}
#btEd .edGuideX,#btEd .edGuideY{position:absolute;pointer-events:none;opacity:0;transition:opacity .12s;z-index:4}
#btEd .edGuideX{top:0;bottom:0;left:50%;width:1px;border-left:1px dashed #38bdf8aa}
#btEd .edGuideY{left:0;right:0;top:50%;height:1px;border-top:1px dashed #38bdf8aa}
#btEd .edGuideX.on,#btEd .edGuideY.on{opacity:1}
#btEd .edMc,#btEd .edMn{position:absolute;border-radius:40% 40% 8px 8px;animation:edSway 2.4s ease-in-out infinite}
#btEd .edMc{background:linear-gradient(180deg,#38bdf855,#0a1932);box-shadow:0 0 24px #38bdf844}
#btEd .edMn{background:linear-gradient(180deg,#818cf855,#18193d);box-shadow:0 0 24px #6366f144;animation-delay:.6s}
@keyframes edSway{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#btEd .edBar{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:12;width:min(96vw,540px);background:rgba(9,18,34,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,.34);border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,.6);overflow:hidden;touch-action:none}
#btEd .edGrip{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:linear-gradient(90deg,rgba(14,32,58,.95),rgba(19,40,70,.95));border-bottom:1px solid rgba(127,211,255,.18);cursor:grab;touch-action:none;color:#bfe6ff;font:800 10px Orbitron,sans-serif;letter-spacing:.14em}
#btEd .edGrip:active{cursor:grabbing}
#btEd .edGrip small{font:700 9px Rajdhani,sans-serif;letter-spacing:.08em;color:#7fb2d9}
#btEd .edBody{padding:7px 8px;display:flex;flex-direction:column;gap:5px}
#btEd .edBar.hide .edBody .edRow.opt{display:none}
#btEd .edRow{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;align-items:center}
#btEd .edLbl{font:800 9px Rajdhani,sans-serif;color:#7fb2d9;letter-spacing:.1em;padding:0 2px}
#btEd button.c{padding:5px 8px;font:800 10px Orbitron,sans-serif;border:1px solid rgba(127,211,255,.28);border-radius:6px;background:rgba(17,33,58,.92);color:#d9ecff;min-width:36px;letter-spacing:.04em;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
#btEd button.c:hover{border-color:#38bdf8;background:rgba(28,54,92,.95)}
#btEd button.c small{display:block;font:700 8px Rajdhani,sans-serif;letter-spacing:.06em;color:#8bbce0;margin-top:1px}
#btEd button.c.on{border-color:#38bdf8;color:#fff;background:rgba(56,189,248,.22);box-shadow:0 0 10px rgba(56,189,248,.25)}
#btEd button.c.go{background:linear-gradient(180deg,#10b981,#059669);border-color:#34d399;color:#031c14}
#btEd button.c.warn{border-color:rgba(251,191,36,.4);color:#fde68a;background:rgba(48,38,14,.55)}
#btEd button.c.lock{background:linear-gradient(180deg,#f59e0b,#d97706);border-color:#fcd34d;color:#1f1300;box-shadow:0 0 10px rgba(245,158,11,.35)}
#btEd button.c.fit{border-color:rgba(99,102,241,.55);color:#c7d2fe;background:rgba(30,41,82,.85)}
#btEd button.c.fit:hover{border-color:#818cf8;background:rgba(49,62,118,.95)}
#btEd .edS{display:flex;align-items:center;gap:5px;background:rgba(12,24,44,.82);border:1px solid rgba(127,211,255,.2);border-radius:7px;padding:3px 7px;font:800 9.5px Rajdhani,sans-serif;letter-spacing:.08em;color:#cfe6ff}
#btEd .edS button{width:24px;height:24px;border:1px solid rgba(127,211,255,.35);border-radius:5px;background:#132645;color:#e6f4ff;font:900 13px Rajdhani,sans-serif;cursor:pointer}
#btEd .edS input{width:76px;accent-color:#38bdf8}
#btEd .edS b{min-width:34px;text-align:right;color:#7fd3ff}
#btEd .tk{box-sizing:border-box;position:absolute;display:grid;place-items:center;border:2px solid #38bdf8;background:radial-gradient(circle at 50% 35%,rgba(56,189,248,.32),rgba(4,12,28,.9) 72%);color:#e6f4ff;font:900 10px Orbitron,sans-serif;letter-spacing:.06em;cursor:grab;box-shadow:0 0 14px rgba(56,189,248,.32);touch-action:none;text-align:center;transform-origin:0 0;z-index:5}
#btEd .tk.locked{cursor:not-allowed;border-style:dashed!important;border-color:rgba(251,191,36,.65)!important;box-shadow:0 0 10px rgba(245,158,11,.18)}
#btEd .tk.drag{cursor:grabbing;box-shadow:0 0 22px #38bdf8;border-color:#7fd3ff;z-index:8}
#btEd .tk.sel{outline:2px solid #fbbf24;outline-offset:3px;z-index:7}
#btEd .tk.rnd{border-radius:50%}
#btEd .tk.sq{border-width:1.5px;clip-path:polygon(16% 0,100% 0,100% 84%,84% 100%,0 100%,0 16%);font-size:9px}
#btEd .tk.skr{display:flex;gap:6px;border:1px dashed #38bdf8aa;background:rgba(56,189,248,.07);padding:0;place-items:unset;align-items:center;box-shadow:none}
#btEd .tk.skr.v{flex-direction:column}
#btEd .tk.skr i{display:block;flex:0 0 auto;border:1.5px solid #38bdf8;background:rgba(56,189,248,.24);clip-path:polygon(16% 0,100% 0,100% 84%,84% 100%,0 100%,0 16%)}
#btEd .tk.opt{display:flex;gap:4px;border:1px dashed #38bdf8aa;background:rgba(56,189,248,.06);padding:0;box-shadow:none;align-items:center;justify-content:center;border-radius:6px}
#btEd .tk.opt span{font:700 9px Orbitron,sans-serif;color:#cfe6ff;background:rgba(8,18,36,.9);border:1px solid rgba(56,189,248,.45);border-radius:4px;padding:3px 5px}
#btEd .tk.hud{display:block;border:1px dashed #38bdf8aa;background:rgba(56,189,248,.06);padding:6px;box-shadow:none;text-align:left;border-radius:8px;padding-top:70px!important}
#btEd .tk.hud .fc{position:absolute;left:0;top:0;width:62px;height:62px;border:1px solid #38bdf8;border-radius:8px;background:#071225;display:grid;place-items:center}
#btEd .tk.hud .hn{font:800 11px Orbitron,sans-serif;color:#fff}#btEd .tk.hud .hn small{font-size:8px;color:#9fb4c8}
#btEd .tk.hud .hb{display:flex;align-items:center;gap:6px;margin-top:5px;font:700 9px Orbitron,sans-serif;color:#cfe6ff}
#btEd .tk.hud .hb u{flex:1;height:7px;background:#0a162a;border:1px solid #ffffff22;display:block}
#btEd .tk.hud .hb u i{display:block;height:100%}
#btEd .tk.top{display:block;border:1px dashed #818cf8aa;background:rgba(99,102,241,.09);padding:4px 8px;box-shadow:none;text-align:left;color:#e0e7ff;font-size:10px;border-radius:6px}
#btEd .tk.top b{display:block;height:11px;margin-top:4px;border:1px solid #818cf8aa;transform:skewX(-14deg);overflow:hidden;background:#0f172a}
#btEd .tk.top b i{display:block;height:100%;background:linear-gradient(90deg,#6366f1,#38bdf8);animation:edHp 7s ease-in-out infinite}
@keyframes edHp{0%{width:100%}60%{width:38%}80%{width:38%}100%{width:100%}}
#btEd .tk.sqz{display:flex;gap:8px;border:1px dashed #a78bfa99;background:rgba(167,139,250,.06);box-shadow:none;padding:0;place-items:unset;align-items:center;border-radius:8px}
#btEd .tk.sqz u{display:block;width:58px;height:58px;border-radius:12px;border:1.5px solid #a78bfa;background:radial-gradient(circle at 50% 35%,rgba(167,139,250,.32),rgba(10,12,28,.85))}
#btEd .tk.cg{display:block;border:1px dashed #fbbf24aa;background:rgba(251,191,36,.06);box-shadow:none;padding:2px;border-radius:6px}
#btEd .tk.cg .cr{display:flex;gap:3px}
#btEd .tk.cg .cr i{font-style:normal;flex:1;border:1px solid #38bdf866;background:rgba(8,18,36,.82);font:700 8px Rajdhani,sans-serif;color:#9fb3c8;padding:2px 0;text-align:center;border-radius:4px}
#btEd .tk.cg .cr i b{display:block;font:900 14px Orbitron,sans-serif;color:#fff}
#btEd .tk.cg u{display:block;height:5px;margin:6px 8px;background:#fbbf24aa}
#btEd .tk.sys{border:1px dashed #7fd3ff99;background:rgba(56,189,248,.06);box-shadow:none;font:600 12px Orbitron,sans-serif;color:#bfe6ff;text-shadow:0 0 8px #38bdf8;white-space:nowrap;border-radius:6px}
`;document.head.appendChild(css);
const BASE=['bAtk','bDodge','bShadow','bUlt','btOpt','btHud','btTop','btSys','btSq','btCg'];
const NAME={bAtk:'SERANG',bDodge:'HINDAR',bShadow:'KELAM',bUlt:'ULT',btOpt:'AUTO/RAMUAN/KABUR',btHud:'HP/MP/ULT',btTop:'NYAWA MUSUH',btSys:'LOG PERTEMPURAN',btSk:'SKILL',btSq:'PASUKAN BAYANGAN',btCg:'COMBO TEBAS 1-4'};
for(let i=0;i<4;i++)NAME['sk'+i]='SKILL '+(i+1);
const ori=()=>innerWidth>innerHeight?'l':'p';
const mode=()=>ST.set.skMode||'h';
const act=()=>BASE.concat(mode()==='split'?['sk0','sk1','sk2','sk3']:['btSk']);
const dm=()=>{const W=innerWidth,H=innerHeight,land=W>H;return{W,H,land,sb:land?44:46,gp:land?5:5}};
const sz=(id,d)=>{const{W,H,land,sb,gp}=d,g=4*sb+3*gp;switch(id){case'bAtk':return[92,92];case'bDodge':return[60,60];case'bShadow':return[56,56];case'bUlt':return[66,66];case'btSk':return mode()==='v'?[sb,g]:[g,sb];case'btOpt':return[250,32];case'btHud':return[land?190:196,154];case'btTop':return[Math.min(W*(land?.34:.92),land?300:560),46];case'btSys':return[Math.min(W-16,260),22];case'btSq':return[190,58];case'btCg':return[180,84]}return[sb,sb]};
function skPlace(r,d,x,y,s,a){const{sb,gp}=d;const v=mode()==='v';if(mode()==='split'){for(let i=0;i<4;i++)r['sk'+i]=[x+(v?0:i*(sb+gp)*s),y+(v?i*(sb+gp)*s:0),s,a]}else r.btSk=[x,y,s,a]}
function makePresetLayout(d,opts){
 opts=opts||{};const{W,H,land,sb,gp}=d,m=8,r={};
 const flip=!!opts.flip,skMode=mode();
 const actS=opts.actS||(land?.80:(W<385?.8:.92));
 const skS=opts.skS||(land?.82:(W<385?.86:.94));
 const hudS=land?.68:(W<385?.78:.86);
 const cgS=land?.66:(W<385?.72:.84);
 const sqS=land?.66:(W<385?.78:.86);
 const optS=land?Math.min(.78,Math.max(.62,(W*.30-12)/250)):Math.min(1,(W-16)/250);
 const fit=(id,x,y,s=1,a=1)=>{const[w,h]=sz(id,d);return[Math.max(m,Math.min(W-m-w*s,x)),Math.max(m,Math.min(H-m-h*s,y)),s,a]};
 const topW=sz('btTop',d)[0],sy=sz('btSys',d),syw=sy[0],syh=sy[1];
 const aw=92*actS,ah=92*actS,dw=60*actS,dh=60*actS,shw=56*actS,shh=56*actS,uw=66*actS,uh=66*actS;
 const skD=sz('btSk',d),gw=skD[0]*skS,gh=skD[1]*skS;
 const hdD=sz('btHud',d),hw=hdD[0]*hudS,hh=hdD[1]*hudS;
 const cw=180*cgS,ch=84*cgS,qw=190*sqS,qh=58*sqS,ow=250*optS,oh=32*optS;
 const mx=(x,w)=>flip?W-x-w:x;
 if(land){
  r.btOpt=fit('btOpt',mx(m,ow),m,optS,1);
  r.btTop=fit('btTop',(W-topW)/2,m,1,1);
  r.btSq=fit('btSq',mx(m,qw),m+oh+6,sqS,1);
  r.btSys=fit('btSys',(W-syw)/2,m+50,1,1);
 }else{
  r.btTop=fit('btTop',(W-topW)/2,m,1,1);
  r.btOpt=fit('btOpt',mx(m,ow),m+46+6,optS,1);
  r.btSq=fit('btSq',mx(m,qw),m+46+6+oh+6,sqS,1);
  r.btSys=fit('btSys',(W-syw)/2,m+46+6+oh+6+qh+6,1,1);
 }
 const ax=W-m-aw,ay=H-m-ah,dx=ax-dw-6,dy=H-m-dh,ux=W-m-uw,uy=ay-uh-6,shx=dx+2,shy=dy-shh-6;
 r.bAtk=fit('bAtk',mx(ax,aw),ay,actS,1);
 r.bDodge=fit('bDodge',mx(dx,dw),dy,actS,1);
 r.bUlt=fit('bUlt',mx(ux,uw),uy,actS,1);
 r.bShadow=fit('bShadow',mx(shx,shw),shy,actS,1);
 if(opts.skRight&&!flip){
  const rgw=skD[0]*skS,rgh=skD[1]*skS;
  const skX=land?Math.max(m+hw+10,dx-rgw-10):W-m-rgw;
  const skY=Math.max(m+84,land?H-m-rgh:Math.min(uy,shy)-rgh-8);
  r.btHud=fit('btHud',mx(m,hw),H-m-hh,hudS,1);
  skPlace(r,d,skX,skY,skS,1);
 }else if(skMode==='v'){
  const skX=mx(m,gw),skY=Math.max(m+84,H-m-gh);
  skPlace(r,d,skX,skY,skS,1);
  const hudX=mx(m+gw+8,hw);
  r.btHud=fit('btHud',hudX,H-m-hh,hudS,1);
  const actLeft=Math.min(dx,shx);
  if(!land&&((!flip&&hudX+hw>actLeft-4)||(flip&&hudX<W-actLeft+4))){
   r.btHud=fit('btHud',mx(m,hw),Math.max(m+176,Math.min(skY,Math.min(uy,shy))-hh-8),hudS,1);
  }
 }else{
  const maxSkW=land?dx-m-10:Math.max(120,dx-m-8);
  const finalSkS=Math.min(skS,maxSkW/skD[0]);
  const fgw=skD[0]*finalSkS,fgh=skD[1]*finalSkS;
  skPlace(r,d,mx(m,fgw),H-m-fgh,finalSkS,1);
  r.btHud=fit('btHud',mx(m,hw),H-m-fgh-8-hh,hudS,1);
 }
 const actTop=Math.min(r.bUlt[1],r.bShadow[1]);
 if(land){
  r.btCg=fit('btCg',mx(W-m-cw,cw),m+2,cgS,1);
 }else{
  let cgY=actTop-ch-8;
  if(opts.skRight&&!flip)cgY=Math.min(cgY,(r.btSk?r.btSk[1]:r.sk0[1])-ch-8);
  r.btCg=fit('btCg',mx(W-m-cw,cw),Math.max(r.btSys[1]+syh+10,cgY),cgS,1);
 }
 return r;
}
const std=d=>makePresetLayout(d);
function clampE(id,p,d){const[w,h]=sz(id,d);p[2]=p[2]||1;p[3]=p[3]==null?1:p[3];p[4]=p[4]||1;p[5]=p[5]||1;p[0]=Math.max(0,Math.min(d.W-w*p[2]*p[4],p[0]));p[1]=Math.max(0,Math.min(d.H-h*p[2]*p[5],p[1]));return p}
const getL=()=>{ST.set.ui=ST.set.ui||{};return ST.set.ui[ori()]};
const applyShapeClasses=()=>{
 const isSkR=ST.set.skShape==='round',isActR=ST.set.actShape!=='sq';
 document.body.classList.toggle('sk-round',isSkR);
 document.body.classList.toggle('sk-sq',!isSkR);
 document.body.classList.toggle('act-round',isActR);
 document.body.classList.toggle('act-sq',!isActR);
};
window.applyBtnLayout=()=>{try{
 applyShapeClasses();
 document.body.classList.toggle('skv',mode()==='v');
 const bt=document.getElementById('bt');if(!bt)return;const L=getL();
 const rm=e=>['left','top','right','bottom','scale','transform-origin','transform','opacity'].forEach(k=>e.style.removeProperty(k));
 const els=[];BASE.forEach(id=>els.push([id,document.getElementById(id)]));
 const sks=[...document.querySelectorAll('#bt #btSk .bsk')].slice(0,4);
 if(!L||!Object.keys(L).length){bt.classList.remove('btcust','sksplit');els.forEach(([i,e])=>e&&rm(e));const g=document.getElementById('btSk');if(g)rm(g);sks.forEach(rm);return}
 bt.classList.add('btcust');
 const split=mode()==='split'&&[0,1,2,3].every(i=>L['sk'+i]);bt.classList.toggle('sksplit',split);
 const g=document.getElementById('btSk');
 if(split){if(g)rm(g);sks.forEach((b,i)=>els.push(['sk'+i,b]))}else{sks.forEach(rm);els.push(['btSk',g])}
 const W=bt.clientWidth||innerWidth,H=bt.clientHeight||innerHeight;
 els.forEach(([id,e])=>{if(!e)return;const p=L[id];if(!p){rm(e);return}
  const s=p[2]||1,kx=p[4]||1,ky=p[5]||1,ex=id==='btHud'?66:0,w=(e.offsetWidth||40)*s*kx,h=((e.offsetHeight||40)+ex)*s*ky;
  const x=Math.max(0,Math.min(W-w,p[0]*W)),y=Math.max(0,Math.min(H-h,p[1]*H))+ex*s*ky;
  const I=(k,v)=>e.style.setProperty(k,v,'important');
  I('left',x+'px');I('top',y+'px');I('right','auto');I('bottom','auto');
  if(id==='btTop'||id==='btSys')I('transform','none');
  e.style.setProperty('scale',(s*kx)+' '+(s*ky));e.style.setProperty('transform-origin','0 0');
  if(id!=='btSys'){const a=p[3]==null?1:p[3];if(a<1)e.style.setProperty('opacity',String(a));else e.style.removeProperty('opacity')}})
}catch(e){(window.NOCTIS&&NOCTIS.logError('warn',e))}};
const _bb=window.btBuild;try{btBuild=function(){const r=_bb.apply(this,arguments);applyBtnLayout();return r}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
const _bs=window.btSkills;try{if(_bs)btSkills=function(){const r=_bs.apply(this,arguments);setTimeout(applyBtnLayout,0);return r}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
addEventListener('resize',()=>setTimeout(applyBtnLayout,60));
NOCTIS.scheduler.every('btnLayout',700,()=>{const bt=document.getElementById('bt');if(bt&&bt.style.display!=='none'){const k=ori()+(ST.set.skShape||'')+(ST.set.actShape||'')+(ST.set.uiLock?'L':'')+mode()+bt.querySelectorAll('#btSk .bsk').length+(document.getElementById('btCg')?'c':'');if(bt.dataset.ul!==k){bt.dataset.ul=k;applyBtnLayout()}}},{runWhileHidden:false});
window.openBtnEditor=()=>{
 const old=document.getElementById('btEd');if(old)old.remove();
 const ed=document.createElement('div');ed.id='btEd';const o=ori();ST.set.ui=ST.set.ui||{};
 const origMode=ST.set.skMode,origShape=ST.set.skShape,origActShape=ST.set.actShape,origLock=!!ST.set.uiLock;
 const d=dm(),{W,H,land,sb,gp}=d;
 let snapOn=false,lockOn=!!ST.set.uiLock;
 ed.innerHTML=`<div class="edBg"></div><div class="edGuideX" id="edGX"></div><div class="edGuideY" id="edGY"></div>
 <div class="edBar" id="edBar">
  <div class="edGrip" id="edGrip"><span>⋮⋮ ATUR TOMBOL • ${land?'MIRING':'TEGAK'}</span><small id="edGripInfo">${lockOn?'TERKUNCI':'GESER PANEL'}</small></div>
  <div class="edBody">
   <div class="edRow">
    <button class="c" id="edTg">LIPAT ▲</button>
    <button class="c ${lockOn?'lock':''}" id="edLk">${lockOn?'TERKUNCI':'KUNCI'}</button>
    <button class="c" id="edSnBtn">SNAP</button>
    <button class="c warn" id="edRs1">RESET 1</button>
    <button class="c" id="edRs">RESET</button>
    <button class="c" id="edNo">BATAL</button>
    <button class="c go" id="edOk">SIMPAN</button>
   </div>
   <div class="edRow opt" id="edPre"></div>
   <div class="edRow opt" id="edSl"></div>
   <div class="edRow opt" id="edSk"></div>
   <div class="edRow opt" id="edAct"></div>
   <div class="edRow opt">
    <div class="edS"><span id="edSn">PILIH TOMBOL</span><button id="edMn">−</button><input type="range" id="edSr" min="50" max="180" step="5" value="100"><button id="edPl">+</button><b id="edSv">100%</b></div>
    <div class="edS"><span>OPASITAS</span><input type="range" id="edAr" min="20" max="100" step="5" value="100"><b id="edAv">100%</b></div>
   </div>
   <div class="edRow opt">
    <div class="edS"><span>LEBAR</span><input type="range" id="edWr" min="50" max="220" step="5" value="100"><b id="edWv">100%</b></div>
    <div class="edS"><span>TINGGI</span><input type="range" id="edHr" min="50" max="220" step="5" value="100"><b id="edHv">100%</b></div>
   </div>
  </div>
 </div>`;
 document.body.appendChild(ed);
 // Draggable control panel (#edBar)
 const bar=ed.querySelector('#edBar'),grip=ed.querySelector('#edGrip');
 const clampBar=()=>{
  const r=bar.getBoundingClientRect();
  const nx=Math.max(4,Math.min(W-r.width-4,r.left));
  const ny=Math.max(4,Math.min(H-r.height-4,r.top));
  bar.style.left=nx+'px';bar.style.top=ny+'px';bar.style.transform='none';
 };
 let pdOn=false,pdX=0,pdY=0,pbX=0,pbY=0;
 grip.addEventListener('pointerdown',e=>{
  const r=bar.getBoundingClientRect();
  bar.style.left=r.left+'px';bar.style.top=r.top+'px';bar.style.transform='none';
  pdOn=true;pdX=e.clientX;pdY=e.clientY;pbX=r.left;pbY=r.top;
  try{grip.setPointerCapture(e.pointerId)}catch(err){}
  e.preventDefault();
 });
 grip.addEventListener('pointermove',e=>{
  if(!pdOn)return;
  const r=bar.getBoundingClientRect();
  const nx=Math.max(4,Math.min(W-r.width-4,pbX+e.clientX-pdX));
  const ny=Math.max(4,Math.min(H-r.height-4,pbY+e.clientY-pdY));
  bar.style.left=nx+'px';bar.style.top=ny+'px';
 });
 const pdEnd=()=>{pdOn=false};
 grip.addEventListener('pointerup',pdEnd);grip.addEventListener('pointercancel',pdEnd);
 grip.addEventListener('dblclick',()=>{bar.style.left='50%';bar.style.top='10px';bar.style.transform='translateX(-50%)'});
 const gx=ed.querySelector('#edGX'),gyEl=ed.querySelector('#edGY');
 // mock battle stage
 const gy=land?H-92:H-215,ph=land?Math.max(150,Math.min(300,H*.5)):Math.max(190,Math.min(380,H*.3));
 const gr=document.createElement('div');gr.className='edGr';gr.style.top=gy+'px';ed.querySelector('.edBg').appendChild(gr);
 const mc=document.createElement('div');mc.className='edMc';mc.style.cssText=`left:${W*(W<560?.24:.3)-ph*.2}px;top:${gy-ph}px;width:${ph*.4}px;height:${ph}px`;
 const mn=document.createElement('div');mn.className='edMn';mn.style.cssText=`left:${W*(W<560?.74:.7)-ph*.27}px;top:${gy-ph*.9}px;width:${ph*.54}px;height:${ph*.9}px`;
 ed.querySelector('.edBg').append(mc,mn);
 let L={};const saved=ST.set.ui[o]||{};const dflt=std(d);
 const fill=()=>{
  act().forEach(id=>{
   if(L[id])return;
   if(saved[id])L[id]=[saved[id][0]*W,saved[id][1]*H,saved[id][2]||1,saved[id][3]==null?1:saved[id][3],saved[id][4]||1,saved[id][5]||1];
   else if(dflt[id])L[id]=dflt[id].slice();
   else{
    const g=L.btSk||(saved.btSk&&[saved.btSk[0]*W,saved.btSk[1]*H,saved.btSk[2]||1,1])||dflt.btSk;
    const i=+id.slice(2),v=mode()==='v';
    L[id]=[g[0]+(v?0:i*(sb+gp)*g[2]),g[1]+(v?i*(sb+gp)*g[2]:0),g[2],g[3]==null?1:g[3],1,1];
   }
  });
  if(mode()!=='split'&&!L.btSk){
   L.btSk=dflt.btSk.slice();
   if(L.sk0){L.btSk[0]=L.sk0[0];L.btSk[1]=L.sk0[1];L.btSk[2]=L.sk0[2]||1;L.btSk[3]=L.sk0[3]==null?1:L.sk0[3]}
  }
 };
 let sel=null,T={},slotSave=false;
 const put=id=>{const t=T[id],p=L[id];if(!t||!p)return;clampE(id,p,d);t.style.left=p[0]+'px';t.style.top=p[1]+'px';t.style.scale=(p[2]*(p[4]||1))+' '+(p[2]*(p[5]||1));t.style.opacity=p[3]==null?1:p[3]};
 const showGuides=(id)=>{
  if(!id||!L[id]){gx.classList.remove('on');gyEl.classList.remove('on');return}
  const[w,h]=sz(id,d),p=L[id],cx=p[0]+w*p[2]*(p[4]||1)/2,cy=p[1]+h*p[2]*(p[5]||1)/2;
  gx.classList.toggle('on',Math.abs(cx-W/2)<10);
  gyEl.classList.toggle('on',Math.abs(cy-H/2)<10);
 };
 const pick=id=>{
  sel=id;Object.values(T).forEach(x=>x.classList.remove('sel'));if(T[id])T[id].classList.add('sel');
  ed.querySelector('#edSn').textContent=NAME[id];
  const v=Math.round(L[id][2]*100),a=Math.round((L[id][3]==null?1:L[id][3])*100);
  ed.querySelector('#edSr').value=v;ed.querySelector('#edSv').textContent=v+'%';
  ed.querySelector('#edAr').value=a;ed.querySelector('#edAv').textContent=a+'%';
  const wv=Math.round((L[id][4]||1)*100),hv=Math.round((L[id][5]||1)*100);
  ed.querySelector('#edWr').value=wv;ed.querySelector('#edWv').textContent=wv+'%';
  ed.querySelector('#edHr').value=hv;ed.querySelector('#edHv').textContent=hv+'%';
 };
 const logs=['PARRY SEMPURNA!','COMBO x5','Goblin menerima 128 damage','SKILL AKTIF: Tebasan Bayangan','Musuh terhuyung!'];let li=0;
 const guardLock=()=>{if(!lockOn)return false;try{sfx('denied');notify('warn','POSISI TERKUNCI','Tekan KUNCI dulu untuk mengubah posisi atau ukuran tombol.')}catch(e){}return true};
 const syncLockUI=()=>{
  const lk=ed.querySelector('#edLk'),gi=ed.querySelector('#edGripInfo');
  if(lk){lk.classList.toggle('lock',lockOn);lk.textContent=lockOn?'TERKUNCI':'KUNCI'}
  if(gi)gi.textContent=lockOn?'TERKUNCI':'GESER PANEL';
  Object.values(T).forEach(t=>t.classList.toggle('locked',lockOn));
  ['#edSr','#edAr','#edWr','#edHr','#edMn','#edPl'].forEach(sel=>{const x=ed.querySelector(sel);if(x)x.disabled=lockOn});
 };
 const mk=id=>{const[w,h]=sz(id,d);const t=document.createElement('div');t.dataset.id=id;t.style.width=w+'px';t.style.height=h+'px';
  if(id==='bAtk'||id==='bDodge'||id==='bShadow'||id==='bUlt'){t.className='tk rnd';t.textContent=NAME[id]}
  else if(id==='btSk'){t.className='tk skr'+(mode()==='v'?' v':'');t.innerHTML=Array.from({length:4},()=>`<i style="width:${sb}px;height:${sb}px"></i>`).join('');t.style.gap=gp+'px'}
  else if(id==='btOpt'){t.className='tk opt';t.innerHTML='<span>AUTO</span><span>RAMUAN</span><span>KABUR</span><span>JEDA</span>'}
  else if(id==='btHud'){t.className='tk hud';t.innerHTML='<div class="fc"><svg viewBox="0 0 24 24" width="34" height="34"><circle cx="12" cy="9" r="5" fill="#7fd3ff55"/><path d="M3 22c1-6 5-8 9-8s8 2 9 8z" fill="#7fd3ff55"/></svg></div><div class="hn">KANG DO-YUN <small>LV 2</small></div><div class="hb"><span>HP</span><u><i style="width:84%;background:#34d399"></i></u></div><div class="hb"><span>MP</span><u><i style="width:100%;background:#38bdf8"></i></u></div><div class="hb"><span>ULT</span><u><i style="width:45%;background:#a78bfa"></i></u></div>'}
  else if(id==='btTop'){t.className='tk top';t.innerHTML='<span><em style="border:1px solid #818cf888;padding:0 4px;margin-right:6px;font-style:normal">E</em>Goblin Pencuri (1/3)</span><b><i></i></b>'}
  else if(id==='btCg'){t.className='tk cg';t.innerHTML='<div class="cr">'+['TEBAS','BALIK','PUTAR','PENUTUP'].map((n,i)=>`<i><b>${i+1}</b>${n}</i>`).join('')+'</div><u></u>'}
  else if(id==='btSq'){t.className='tk sqz';t.innerHTML='<u></u><u></u><u></u>'}
  else if(id==='btSys'){t.className='tk sys';t.textContent=logs[0];t.id='edLog'}
  else{t.className='tk sq';t.textContent=NAME[id].replace('SKILL ','S')}
  ed.appendChild(t);T[id]=t;
  let sx,sy,ox,oy,on=false;
  t.addEventListener('pointerdown',e=>{pick(id);if(lockOn){guardLock();e.preventDefault();return}on=true;try{t.setPointerCapture(e.pointerId)}catch(err){}t.classList.add('drag');sx=e.clientX;sy=e.clientY;ox=L[id][0];oy=L[id][1];e.preventDefault();try{sfx('hover')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}});
  t.addEventListener('pointermove',e=>{if(!on||lockOn)return;let nx=ox+e.clientX-sx,ny=oy+e.clientY-sy;if(snapOn){nx=Math.round(nx/8)*8;ny=Math.round(ny/8)*8}L[id][0]=nx;L[id][1]=ny;put(id);showGuides(id)});
  const end=()=>{on=false;t.classList.remove('drag');gx.classList.remove('on');gyEl.classList.remove('on')};
  t.addEventListener('pointerup',end);t.addEventListener('pointercancel',end);put(id)};
 const build=()=>{Object.values(T).forEach(t=>t.remove());T={};fill();act().forEach(mk);sel=null;ed.querySelector('#edSn').textContent='PILIH TOMBOL';syncLockUI()};
 const logIv=setInterval(()=>{if(!ed.isConnected){clearInterval(logIv);return}const e=document.getElementById('edLog');if(e){li=(li+1)%logs.length;e.textContent=logs[li]}},1400);
 const setS=v=>{if(!sel||guardLock())return;v=Math.max(50,Math.min(180,v));L[sel][2]=v/100;ed.querySelector('#edSr').value=v;ed.querySelector('#edSv').textContent=v+'%';put(sel)};
 const setA=v=>{if(!sel||guardLock())return;v=Math.max(20,Math.min(100,v));L[sel][3]=v/100;ed.querySelector('#edAr').value=v;ed.querySelector('#edAv').textContent=v+'%';put(sel)};
 ed.querySelector('#edSr').oninput=e=>setS(+e.target.value);ed.querySelector('#edAr').oninput=e=>setA(+e.target.value);
 const setK=(i,sl,lb,v)=>{if(!sel||guardLock())return;v=Math.max(50,Math.min(220,v));L[sel][i]=v/100;ed.querySelector(sl).value=v;ed.querySelector(lb).textContent=v+'%';put(sel)};
 ed.querySelector('#edWr').oninput=e=>setK(4,'#edWr','#edWv',+e.target.value);ed.querySelector('#edHr').oninput=e=>setK(5,'#edHr','#edHv',+e.target.value);
 ed.querySelector('#edMn').onclick=()=>setS(Math.round((sel?L[sel][2]:1)*100)-10);ed.querySelector('#edPl').onclick=()=>setS(Math.round((sel?L[sel][2]:1)*100)+10);
 const snBtn=ed.querySelector('#edSnBtn');
 snBtn.onclick=()=>{snapOn=!snapOn;snBtn.classList.toggle('on',snapOn);try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 ed.querySelector('#edLk').onclick=()=>{lockOn=!lockOn;ST.set.uiLock=lockOn;syncLockUI();try{sfx('click');notify('info',lockOn?'POSISI TERKUNCI':'KUNCI DIBUKA',lockOn?'Tombol tidak bisa digeser sampai kunci dibuka.':'Tombol bisa digeser kembali.')}catch(e){}};
 ed.querySelector('#edRs1').onclick=()=>{
  if(guardLock())return;
  if(!sel){try{notify('info','PILIH TOMBOL','Ketuk salah satu tombol dulu untuk mereset.')}catch(e){}return}
  const nd=std(d);
  if(nd[sel])L[sel]=nd[sel].slice();
  else if(sel.startsWith('sk')){const i=+sel.slice(2),g=nd.btSk||nd.sk0;L[sel]=[g[0]+i*(sb+gp)*(g[2]||1),g[1],g[2]||1,g[3]==null?1:g[3],1,1]}
  put(sel);pick(sel);try{sfx('click')}catch(e){}
 };
 // responsive non-overlapping presets
 const PRE=[
  ['STANDAR',()=>makePresetLayout(d)],
  ['KANAN',()=>makePresetLayout(d,{skRight:true,actS:land?.92:.90,skS:land?.88:.88})],
  ['KIDAL',()=>makePresetLayout(d,{flip:true})],
  ['BESAR',()=>makePresetLayout(d,{actS:land?1.0:.98,skS:land?.96:.96})],
  ['KOMPAK',()=>makePresetLayout(d,{actS:.78,skS:.80})]
 ];
 let activePre=-1;
 ed.querySelector('#edPre').innerHTML='<span class="edLbl">PRESET:</span>'+PRE.map((p,i)=>`<button class="c" data-p="${i}">${i+1}<small>${p[0]}</small></button>`).join('')+'<button class="c fit" id="edFit">SESUAIKAN<small>RAPIKAN</small></button>';
 ed.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
  if(guardLock())return;
  activePre=+b.dataset.p;
  const r=PRE[activePre][1]();L={};act().forEach(id=>{if(r[id])L[id]=r[id].slice()});
  build();ed.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b));
  try{sfx('equip')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 });
 ed.querySelector('#edFit').onclick=()=>{
  if(guardLock())return;
  const r=PRE[activePre>=0?activePre:0][1]();L={};act().forEach(id=>{if(r[id])L[id]=r[id].slice()});
  build();ed.querySelectorAll('[data-p]').forEach((x,i)=>x.classList.toggle('on',i===(activePre>=0?activePre:0)));
  try{sfx('n_success');notify('info','PRESET DISESUAIKAN','Semua tombol dirapikan agar tidak tumpang tindih.')}catch(e){}
 };
 // skill mode (1 grup horizontal/vertikal vs terpisah) & shapes (kotak/bulat)
 const MD=[['h','1 GRUP ↔'],['v','1 GRUP ↕'],['split','TERPISAH']];
 const drawSk=()=>{
  const sh=ST.set.skShape==='round'?'round':'sq';
  ed.querySelector('#edSk').innerHTML=
   '<span class="edLbl">SKILL:</span>'+
   MD.map(([k,n])=>`<button class="c ${mode()===k?'on':''}" data-m="${k}">${n}</button>`).join('')+
   '<span class="edLbl" style="margin-left:4px">BENTUK:</span>'+
   [['sq','KOTAK'],['round','BULAT']].map(([k,n])=>`<button class="c ${sh===k?'on':''}" data-sh="${k}">${n}</button>`).join('');
  ed.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{
   ST.set.skShape=b.dataset.sh;applyShapeClasses();drawSk();
   try{sfx('tab')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  });
  ed.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
   if(guardLock())return;
   const prevMode=mode(),nextMode=b.dataset.m;
   if(prevMode===nextMode)return;
   const grp=L.btSk?L.btSk.slice():(L.sk0?[L.sk0[0],L.sk0[1],L.sk0[2]||1,L.sk0[3]==null?1:L.sk0[3],1,1]:null);
   ST.set.skMode=nextMode;
   if(nextMode==='split'){
    const base=grp||std(d).btSk;
    delete L.btSk;
    const isV=prevMode==='v';
    for(let i=0;i<4;i++){
     L['sk'+i]=[base[0]+(isV?0:i*(sb+gp)*base[2]),base[1]+(isV?i*(sb+gp)*base[2]:0),base[2]||1,base[3]==null?1:base[3],1,1];
    }
   }else{
    for(let i=0;i<4;i++)delete L['sk'+i];
    L.btSk=grp||std(d).btSk.slice();
   }
   build();drawSk();
   try{sfx('tab')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  });
 };
 const drawAct=()=>{
  const ash=ST.set.actShape==='sq'?'sq':'round';
  ed.querySelector('#edAct').innerHTML=
   '<span class="edLbl">TOMBOL AKSI (SERANG/HINDAR/KELAM/ULT):</span>'+
   [['sq','KOTAK'],['round','BULAT']].map(([k,n])=>`<button class="c ${ash===k?'on':''}" data-ash="${k}">${n}</button>`).join('');
  ed.querySelectorAll('[data-ash]').forEach(b=>b.onclick=()=>{
   ST.set.actShape=b.dataset.ash;applyShapeClasses();drawAct();
   try{sfx('tab')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  });
 };
 // slots
 const slots=()=>{ST.set.uiSlots=ST.set.uiSlots||{p:[null,null,null],l:[null,null,null]};return ST.set.uiSlots[o]=ST.set.uiSlots[o]||[null,null,null]};
 const out=()=>{const r={};act().forEach(id=>{const p=L[id];if(p)r[id]=[p[0]/W,p[1]/H,p[2],p[3]==null?1:p[3],p[4]||1,p[5]||1]});return r};
 const drawSl=()=>{const S=slots();ed.querySelector('#edSl').innerHTML='<span class="edLbl">SLOT:</span>'+S.map((s,i)=>`<button class="c" data-sl="${i}">${i+1} ${s?'●':'○'}</button>`).join('')+`<button class="c ${slotSave?'on':''}" id="edSv2">${slotSave?'PILIH SLOT...':'SIMPAN SLOT'}</button>`;
  ed.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{if(guardLock())return;const i=+b.dataset.sl,S=slots();if(slotSave){S[i]={mode:mode(),lay:out()};slotSave=false;try{save();sfx('n_success');notify('success','SLOT '+(i+1)+' TERSIMPAN','Tata letak tombol disimpan ke slot '+(i+1)+'.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}drawSl()}else if(S[i]){ST.set.skMode=S[i].mode;L={};const q=S[i].lay;Object.keys(q).forEach(id=>{L[id]=[q[id][0]*W,q[id][1]*H,q[id][2]||1,q[id][3]==null?1:q[id][3],q[id][4]||1,q[id][5]||1]});build();drawSk();try{sfx('equip');notify('info','SLOT '+(i+1)+' DIMUAT','Tata letak dimuat. Tekan SIMPAN untuk memakainya.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}else{try{sfx('denied');notify('warn','SLOT KOSONG','Slot '+(i+1)+' belum berisi. Tekan SIMPAN SLOT dulu.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}});
  ed.querySelector('#edSv2').onclick=()=>{if(guardLock())return;slotSave=!slotSave;drawSl();try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}};
 ed.querySelector('#edTg').onclick=()=>{bar.classList.toggle('hide');ed.querySelector('#edTg').textContent=bar.classList.contains('hide')?'BUKA ▼':'LIPAT ▲';setTimeout(clampBar,0)};
 ed.querySelector('#edOk').onclick=()=>{ST.set.uiLock=lockOn;const cur=out();ST.set.ui[o]=cur;try{save();sfx('n_success');notify('success','TOMBOL DISIMPAN','Tata letak tombol ('+(land?'miring':'tegak')+(lockOn?' • terkunci':'')+') tersimpan.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}ed.remove();applyBtnLayout()};
 ed.querySelector('#edNo').onclick=()=>{ST.set.skMode=origMode;ST.set.skShape=origShape;ST.set.actShape=origActShape;ST.set.uiLock=origLock;ed.remove();applyBtnLayout();try{sfx('close')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 ed.querySelector('#edRs').onclick=()=>{if(guardLock())return;delete ST.set.ui[o];try{save();sfx('click');notify('info','POSISI DIRESET','Tombol kembali ke posisi awal.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}ed.remove();applyBtnLayout()};
 applyShapeClasses();build();drawSk();drawAct();drawSl();
};
window.__btnRow=()=>`<div class="trow oriRow"><span>Tombol battle (posisi, kunci, bentuk)</span><div class="seg"><button data-edit="1">ATUR TOMBOL</button><button data-lock="1" class="${ST.set.uiLock?'on':''}">${ST.set.uiLock?'TERKUNCI':'KUNCI'}</button><button data-reset="1">RESET</button></div></div>`;
window.__btnBind=root=>{root.querySelectorAll('[data-skp]').forEach(b=>b.onclick=()=>{ST.set.skShape=b.dataset.skp;root.querySelectorAll('[data-skp]').forEach(x=>x.classList.toggle('on',x===b));try{save();sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}applyBtnLayout()});
 root.querySelectorAll('[data-skm]').forEach(b=>b.onclick=()=>{ST.set.skMode=b.dataset.skm;root.querySelectorAll('[data-skm]').forEach(x=>x.classList.toggle('on',x===b));try{save();sfx('click');if(b.dataset.skm==='split')notify('info','SKILL TERPISAH','Atur posisi tiap skill lewat ATUR TOMBOL.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}applyBtnLayout()});
 const lk=root.querySelector('[data-lock]');if(lk)lk.onclick=()=>{ST.set.uiLock=!ST.set.uiLock;lk.classList.toggle('on',ST.set.uiLock);lk.textContent=ST.set.uiLock?'TERKUNCI':'KUNCI';try{save();sfx('click');notify('info',ST.set.uiLock?'POSISI TERKUNCI':'KUNCI DIBUKA',ST.set.uiLock?'Tata letak tombol dikunci agar tidak tergeser.':'Tata letak tombol bisa diubah kembali.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}applyBtnLayout()};
 const ed=root.querySelector('[data-edit]');if(ed)ed.onclick=()=>{try{sfx('open')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}openBtnEditor()};
 const rs=root.querySelector('[data-reset]');if(rs)rs.onclick=()=>{if(ST.set.uiLock){try{sfx('denied');notify('warn','POSISI TERKUNCI','Buka kunci dulu sebelum mereset tombol.')}catch(e){}return}const o=ori();if(ST.set.ui)delete ST.set.ui[o];try{save();sfx('click');notify('info','POSISI DIRESET','Tombol kembali ke posisi awal.')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}applyBtnLayout()}};
const _v=VIEWS.set;VIEWS.set=()=>{const h=_v();const x='<div class="sub" style="margin-top:14px">TOMBOL BATTLE</div>'+window.__btnRow();const i=h.lastIndexOf('<div class="sub" style="margin-top:14px">ORIENTASI</div>');return i>0?h.slice(0,i)+x+h.slice(i):h+x};
const _b=BIND.set;BIND.set=()=>{_b&&_b();try{window.__btnBind(document.querySelector('main')||document)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
const o2=window.openTitleSet;if(o2)window.openTitleSet=()=>{o2();const el=document.getElementById('tSet');if(!el)return;const sec=[...el.querySelectorAll('.tsec')].find(s=>/ORIENTASI/.test(s.textContent));const dd=document.createElement('div');dd.className='tsec';dd.innerHTML='<b>TOMBOL BATTLE</b>'+window.__btnRow();if(sec)sec.after(dd);else el.querySelector('.tsw').appendChild(dd);window.__btnBind(dd)};
try{applyBtnLayout()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
})();
;

/* === script@L8293 === */
(()=>{const fit=()=>{try{const r=document.getElementById('btRes');if(!r||!r.classList.contains('on'))return;const w=r.querySelector('.win');if(!w)return;w.style.setProperty('zoom','1','important');const nh=w.offsetHeight,nw=w.offsetWidth;if(!nh)return;const land=innerWidth>innerHeight;const z=Math.min(1,(innerHeight-28)/nh,(innerWidth-28)/nw,land?.8:.95);w.style.setProperty('zoom',String(Math.max(.4,z)),'important');r.scrollTop=0}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
const arm=()=>{const r=document.getElementById('btRes');if(!r){setTimeout(arm,800);return}new MutationObserver(()=>{fit();setTimeout(fit,250);setTimeout(fit,1300)}).observe(r,{attributes:true,childList:true,subtree:false});addEventListener('resize',()=>setTimeout(fit,80))};arm()})();
;

/* === script@L8298 === */
(()=>{
const css=document.createElement('style');css.textContent=`
.stabs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px;position:sticky;top:0;z-index:5;background:linear-gradient(180deg,rgba(3,8,16,.96),rgba(3,8,16,.8));padding:6px 0}
.stabs button{padding:7px 12px;font:800 11px Rajdhani,sans-serif;letter-spacing:.12em;border:1px solid #ffffff2a;background:#08101e;color:#9fb3c8;cursor:pointer}
.stabs button.on{border-color:var(--c,#3fb6ff);color:#fff;background:rgba(63,182,255,.14);box-shadow:0 0 12px var(--cglow,rgba(63,182,255,.35))}
.scat{display:none}.scat.on{display:block;animation:fadeIn .2s;padding-bottom:96px}
.evC{position:relative;margin-top:8px;padding:8px 10px;border:1px solid var(--ec,#3fb6ff)66;background:rgba(255,255,255,.03)}.evC b{font:900 11px Orbitron;letter-spacing:.12em;color:#fff}.evC em{float:right;font:800 10px Orbitron;font-style:normal}.evC small{display:block;margin-top:5px;font:600 12px/1.45 Rajdhani;color:#9fb3c8}
`;document.head.appendChild(css);
const TABS=[['suara','SUARA'],['tampil','TAMPILAN'],['grafik','GRAFIK'],['battle','BATTLE'],['data','DATA & AKUN'],['lain','LAINNYA']];
const mkSub=t=>{const d=document.createElement('div');d.className='sub';d.style.marginTop='14px';d.textContent=t;return d};
const catOf=(el,head,wt)=>{const tx=(el.textContent||'').toUpperCase();
 if(wt==='OPTIMASI BATTLE'||wt==='EFEK BATTLE')return'grafik';
 if(wt==='DATA & KONTROL')return(el.id==='m6bs'||/UKURAN TOMBOL|MODE KIDAL/.test(tx)||el.querySelector&&el.querySelector('#m6bs,#m6Lf'))?'battle':'data';
 if(wt==='GALERI CINEMATIC')return/DUNGEON BREAK/.test(tx)?'battle':'lain';
 if(head==='AUDIO')return'suara';
 if(head==='TAMPILAN'||head==='ORIENTASI')return'tampil';
 if(head==='GRAFIK'){if(el.classList.contains('sub')||/KUALITAS GRAFIK|30 FPS|TAMPILKAN FPS/.test(tx))return'grafik';return'battle'}
 if(head==='SIMPAN & PINDAH DATA'||head==='AKUN')return'data';
 if(head==='TOMBOL BATTLE')return'battle';
 return'lain'};
const _v=VIEWS.set;
VIEWS.set=()=>{const h=_v();const t=document.createElement('div');t.innerHTML=h;
 const B={};TABS.forEach(([k])=>B[k]=[]);const seen={};
 const put=(cat,grp,node,subTitle)=>{const key=cat+'|'+grp;if(subTitle&&!seen[key]){seen[key]=1;B[cat].push(mkSub(subTitle))}B[cat].push(node)};
 let firstWin=true;
 [...t.children].forEach(c=>{
  if(c.classList.contains('win')){const wt=((c.querySelector('.wt span')||{}).textContent||'').trim().toUpperCase();let head='';const isFirst=firstWin;firstWin=false;
   [...c.children].forEach(k=>{if(k.classList.contains('cn')||k.classList.contains('wt'))return;
    if(k.classList.contains('sub'))head=k.textContent.trim().toUpperCase();
    if(isFirst){const cat=catOf(k,head,'');let st=null;if(!k.classList.contains('sub')&&head==='GRAFIK'&&cat==='battle')st='KONTROL & EFEK BATTLE';put(cat,head,k,k.classList.contains('sub')?null:st)}
    else{const cat=catOf(k,head,wt);const ttl=wt==='GALERI CINEMATIC'?null:(cat==='battle'&&wt==='DATA & KONTROL'?'UKURAN & MODE TOMBOL':(wt==='DATA & KONTROL'?'CADANGAN CEPAT':wt));put(cat,wt+head,k,ttl)}})}
  else if(c.children.length||(c.textContent||'').trim())put('lain','x',c,null)});
 
 {const q=document.createElement('div');q.innerHTML='<div class="setrow"><span>Layar pilihan tegak atau miring saat mulai</span><button class="btn sm" id="oriShow">TAMPILKAN</button></div>';B.tampil.push(q.firstChild)}
 B.lain.forEach(n=>{try{if(n.id==='exitGame'||(n.querySelector&&n.querySelector('#exitGame,#exitB2')))n.style.display='none'}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}});
 {const dbkOn=ST.dbk?'<span style="color:#ff6a3a">AKTIF SEKARANG</span>':'<span style="color:#9fb3c8">MENUNGGU</span>';
  const ev=document.createElement('div');ev.innerHTML='<div class="sub" style="margin-top:14px">PANEL EVENT</div>'+
  '<div class="evC" style="--ec:#ff6a3a"><b>DUNGEON BREAK</b><em>'+dbkOn+'</em><small>Gerbang darurat muncul acak di layar utama. Syarat LV 3 ke atas, jeda minimal sekitar 8 menit. Aktif/nonaktif lewat tombol di atas.</small></div>'+
  '<div class="setrow" style="margin-top:10px"><span>Event Lonjakan Mana acak</span><button class="tg '+(ST.set.surgeEv!==false?'on':'')+'" id="tgSurge"></button></div>'+
  '<div class="evC" style="--ec:#b46bff"><b>LONJAKAN MANA</b><em><span style="color:'+(ST.set.surgeEv!==false?'#46f0a0':'#9fb3c8')+'">'+(ST.set.surgeEv!==false?'AKTIF':'MATI')+'</span></em><small>Musuh menguat, hadiah ikut naik. I: stat x1,5, hadiah x2. II: stat x2, hadiah x2,5. III: stat x3, hadiah x4.</small><small>Peluang per masuk: Gerbang 12% / 5% / 2% (III mulai tingkat 5), Dungeon Break 20% / 8%, Cerita dan Menara 7% / 3%.</small></div>'+(window.__evSetHTML?window.__evSetHTML():'');
  const evWrap=document.createElement('details');evWrap.className='fold';evWrap.style.marginTop='12px';
  evWrap.innerHTML='<summary>PANEL EVENT & BONUS ACAK</summary><div style="padding:8px 2px 2px">'+(ev.innerHTML)+'</div>';
  B.battle.push(evWrap)}
 const cur=(TABS.some(x=>x[0]===ST.set.setTab)?ST.set.setTab:'suara');
 const win=document.createElement('div');win.className='win opening';
 win.innerHTML='<i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>PENGATURAN</span></div><div class="stabs">'+TABS.map(([k,n])=>`<button data-stab="${k}" class="${k===cur?'on':''}">${n}</button>`).join('')+'</div>';
 TABS.forEach(([k])=>{const d=document.createElement('div');d.className='scat'+(k===cur?' on':'');d.dataset.cat=k;B[k].forEach(n=>d.appendChild(n));
  // Lipat baris tes notifikasi di SUARA agar tidak memanjang
  if(k==='suara'){[...d.querySelectorAll('.setrow')].forEach(sr=>{if(/Tes notifikasi/i.test(sr.textContent||'')){const fd=document.createElement('details');fd.className='fold';fd.style.marginTop='10px';fd.innerHTML='<summary>TES NOTIFIKASI</summary>';sr.replaceWith(fd);fd.appendChild(sr)}})}
  // Lipat area Ekspor/Impor panjang di DATA & AKUN
  if(k==='data'){const ta=d.querySelector('textarea');if(ta&&ta.parentElement&&ta.parentElement!==d){const grp=ta.parentElement;if(!grp.closest('details')){const fd=document.createElement('details');fd.className='fold';fd.style.marginTop='10px';fd.innerHTML='<summary>EKSPOR & IMPOR DATA</summary>';grp.replaceWith(fd);fd.appendChild(grp)}}}
  win.appendChild(d)});
 return win.outerHTML};
const _b=BIND.set;BIND.set=()=>{_b&&_b();try{const sg=document.getElementById('tgSurge');if(sg)sg.onclick=()=>{ST.set.surgeEv=ST.set.surgeEv===false;save();sfx('click');render()}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}try{const root=document.querySelector('main')||document;root.querySelectorAll('[data-stab]').forEach(b=>b.onclick=()=>{const k=b.dataset.stab;ST.set.setTab=k;root.querySelectorAll('[data-stab]').forEach(x=>x.classList.toggle('on',x===b));root.querySelectorAll('.scat').forEach(x=>x.classList.toggle('on',x.dataset.cat===k));try{sfx('tab');save()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})}catch(e){(window.NOCTIS&&NOCTIS.logError('warn',e))}};
})();
;

/* === script@L8355 === */
(()=>{try{const v=navigator.vibrate&&navigator.vibrate.bind(navigator);if(!v)return;navigator.vibrate=p=>{try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return false;return v(p)}catch(e){return false}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})();
;

/* === script@L8358 === */
(()=>{const KEY='noctis_ori',ASK='noctis_ori_ask',VER='noctis_ori_v',RST='noctis_ori_reset';let pref=null,ask=false,askFlag=false,seen=false,rst=false;try{pref=localStorage.getItem(KEY);askFlag=localStorage.getItem(ASK)==='1';seen=localStorage.getItem(VER)==='2';rst=localStorage.getItem(RST)==='1'}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}ask=askFlag||!seen||rst;
if(!pref&&window.__hadSave&&ST.set.orient&&ST.set.orient!=='auto'){pref=ST.set.orient;try{localStorage.setItem(KEY,pref)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
if(pref){ST.set.orient=pref;try{document.body.classList.remove('ori-auto','ori-port','ori-land');document.body.classList.add('ori-'+pref)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
const s=document.getElementById('tapScr');if(!s)return;
if(pref&&!ask){
 try{window.applyOrient&&window.applyOrient(false)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 try{if(pref==='land'&&innerHeight>innerWidth){const tt=s.querySelector('.tt');if(tt)tt.textContent='KETUK UNTUK MELANJUTKAN • LAYAR AKAN BERPUTAR KE MIRING'}else if(pref==='port'&&innerWidth>innerHeight){const tt=s.querySelector('.tt');if(tt)tt.textContent='KETUK UNTUK MELANJUTKAN • LAYAR AKAN BERPUTAR KE TEGAK'}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 return;
}
try{if(pref&&window.applyOrient)window.applyOrient(false)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
const css=document.createElement('style');css.textContent=`
#tapScr .oriPick{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(2,0,8,.84);padding:12px;overflow:auto}
#tapScr .oriPick h4{margin:0;font:900 15px Orbitron;letter-spacing:.3em;color:#fff;text-shadow:0 0 14px #a855ff;text-align:center}
#tapScr .oriPick p{margin:0;font:600 12px Rajdhani;color:#b9a8d8;letter-spacing:.1em;text-align:center}
#tapScr .oriRow{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
#tapScr .oriCard{position:relative;width:140px;padding:14px 10px;border:1.5px solid #a855ff55;background:rgba(40,10,70,.45);color:#fff;font:900 12px Orbitron;letter-spacing:.2em;display:flex;flex-direction:column;align-items:center;gap:10px;cursor:pointer;transition:.15s}
#tapScr .oriCard.sel{border-color:#46f0a0;background:rgba(30,90,70,.45);box-shadow:0 0 18px #46f0a066}
#tapScr .oriCard .ck{position:absolute;top:6px;right:6px;width:22px;height:22px;border-radius:50%;border:1.5px solid #ffffff55;display:grid;place-items:center;font:900 13px Orbitron;color:transparent}
#tapScr .oriCard.sel .ck{background:#46f0a0;border-color:#46f0a0;color:#03140c}
#tapScr .oriCard i{display:block;border:2px solid #e6d9ff;border-radius:5px;box-shadow:0 0 12px #a855ff}
#tapScr .oriCard i.p{width:22px;height:38px}#tapScr .oriCard i.l{width:38px;height:22px}
#tapScr .oriCard small{font:600 11px Rajdhani;letter-spacing:.06em;color:#b9a8d8}
#tapScr .oriAuto{background:none;border:0;color:#9d8bc4;font:700 11px Rajdhani;letter-spacing:.14em;padding:4px 8px;cursor:pointer}
#tapScr .oriAuto.sel{color:#46f0a0;text-decoration:underline}
#tapScr .oriMem{display:flex;align-items:center;gap:8px;font:700 12px Rajdhani;letter-spacing:.06em;color:#d7c9f2;cursor:pointer}
#tapScr .oriMem b{width:20px;height:20px;border:1.5px solid #ffffff66;display:grid;place-items:center;font:900 13px Orbitron;color:transparent}
#tapScr .oriMem.on b{background:#46f0a0;border-color:#46f0a0;color:#03140c}
#tapScr .oriGo{padding:10px 34px;border:1.5px solid #46f0a0;background:rgba(30,90,70,.55);color:#fff;font:900 13px Orbitron;letter-spacing:.25em;cursor:pointer}
#tapScr .oriGo:disabled{opacity:.35;border-color:#ffffff44;cursor:default}
#tapScr .oriNote{font:600 11.5px Rajdhani;color:#ff9aa6;min-height:14px;text-align:center;max-width:300px}
@media (orientation:landscape) and (max-height:560px){#tapScr .oriPick{gap:7px}#tapScr .oriCard{padding:8px 10px;gap:6px}#tapScr .oriGo{padding:7px 28px}}
`;document.head.appendChild(css);
let sel=pref||'port',mem=false,lastCard=null,lastOk=false;
const box=document.createElement('div');box.className='oriPick';
box.innerHTML='<h4>PILIH TAMPILAN</h4><p>Pilih lalu tekan LANJUT</p><div class="oriRow"><button class="oriCard" data-o="port"><span class="ck">✓</span><i class="p"></i>TEGAK<small>Portrait</small></button><button class="oriCard" data-o="land"><span class="ck">✓</span><i class="l"></i>MIRING<small>Landscape</small></button></div><button class="oriAuto" data-o="auto">OTOMATIS (IKUTI HP)</button><div class="oriNote" id="oriNote"></div><div class="oriMem" id="oriMem"><b>✓</b>Ingat pilihan ini, jangan tanya lagi</div><button class="oriGo" id="oriGo">LANJUT</button>';
['pointerdown','touchstart','mousedown','click'].forEach(ev=>box.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const go=box.querySelector('#oriGo'),memEl=box.querySelector('#oriMem'),note=box.querySelector('#oriNote');
const draw=()=>{box.querySelectorAll('[data-o]').forEach(b=>b.classList.toggle('sel',b.dataset.o===sel));memEl.classList.toggle('on',mem);go.disabled=!sel};
box.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',e=>{
 e.stopPropagation();sel=b.dataset.o;ST.set.orient=sel;draw();note.textContent='';
 try{sfx('click')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}
 if(window.applyOrient){
  Promise.resolve(window.applyOrient(true)).then(res=>{
   lastCard=sel;lastOk=!!(res&&res.ok);
   if(sel!=='auto'&&!lastOk)note.textContent='Browser ini memblokir kunci rotasi otomatis. Putar HP manual jika perlu.';
  });
 }
}));
memEl.addEventListener('click',e=>{e.stopPropagation();mem=!mem;draw();try{sfx('click')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}});
go.addEventListener('click',e=>{
 e.stopPropagation();if(!sel)return;
 const m=sel;ST.set.orient=m;
 try{save()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}
 try{localStorage.setItem(KEY,m);localStorage.setItem(VER,'2');localStorage.removeItem(RST);if(mem)localStorage.removeItem(ASK);else localStorage.setItem(ASK,'1')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}
 if(window.applyOrient&&(lastCard!==m||!lastOk)){try{window.applyOrient(true)}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}}
 box.remove();
 if(window.__dismissTapScr)window.__dismissTapScr(true);
});
draw();s.appendChild(box);
})();
;

/* === script@L8420 === */
(()=>{const fit=()=>{try{const a=document.getElementById('app');if(!a)return;a.style.removeProperty('height');if(!matchMedia('(orientation:landscape) and (max-height:560px)').matches)return;const r=a.getBoundingClientRect();if(r.bottom>innerHeight+2){a.style.setProperty('height','100%','important');const r2=a.getBoundingClientRect();if(r2.bottom>innerHeight+2||r2.height<r.height*.5)a.style.removeProperty('height')}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
fit();addEventListener('resize',()=>setTimeout(fit,60));addEventListener('orientationchange',()=>setTimeout(fit,300));setTimeout(fit,800);setTimeout(fit,2500);})();
;

/* === script@L8424 === */
(()=>{
const KEYS=[['red','Gerbang Merah Terkunci'],['inv','Invasi Monster'],['merch','Pedagang Misterius'],['arise','Hari Bangkit'],['xp','Akhir Pekan EXP Ganda']];
const E=()=>{ST.evt=ST.evt||{};return ST.evt};
const on=k=>!(ST.set&&ST.set.evOn&&ST.set.evOn[k]===false);
const mm=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const now=()=>Date.now();
const act=k=>{const v=E()[k];return v&&v.end>now()?v:null};
const wkend=()=>{const d=new Date().getDay();return d===0||d===6};
const xpOn=()=>on('xp')&&(wkend()||act('xp'));
window.evXpMul=()=>xpOn()?2:1;
window.evAr=p=>(on('arise')&&act('arise'))?Math.min(.98,p+.2):p;
const _ae=addExp;addExp=function(v){try{if(v>0)v=Math.round(v*window.evXpMul())}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return _ae(v)};
const css=document.createElement('style');css.textContent=`
.evC .evb{margin-top:8px;display:flex;gap:8px;flex-wrap:wrap}
.evO{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;padding:6px 8px;border:1px solid #ffffff1f;font:700 12px Rajdhani;color:#e6f6ff}
.evO b{font:800 11px Orbitron;color:#ffcc33}
.evO.sold{opacity:.4}
.evS{display:flex;gap:6px;align-items:center}
`;document.head.appendChild(css);
const gEligible=()=>{try{return GATES.map((g,i)=>i).filter(i=>ST.lv>=GATES[i].lv&&GATES[i].r!=='R')}catch(e){return[]}};
const EVENT_POOL=[['m_core',3,'gold'],['m_ess',2,'gold'],['m_book',1,'gold'],['m_shess',1,'gold'],['m_awk',1,'gem'],['p_hp',3,'gold'],['x_lim',1,'gem']];
const priceOf=(id,q,cur)=>{const it=ITEMS[id]||{};const base=it.price||(cur==='gem'?80:600);return Math.max(10,Math.round(base*q*(cur==='gem'?.8:.6)))};
function spawn(k,force){const ev=E(),t=now();
 if(k==='red'){const g=GATES[5];ev.red={end:t+12*60000,tier:Math.max(3,Math.min(9,3+Math.floor(ST.lv/8)))};ev.lastRed=t;notify('error','GERBANG MERAH TERKUNCI',g.n+' terbuka selama 12 menit. Tanpa denda bila gagal.')}
 else if(k==='inv'){const el=gEligible();if(!el.length)return false;ev.inv={end:t+25*60000,stage:1,gi:el[Math.floor(Math.random()*el.length)]};ev.lastInv=t;notify('error','INVASI MONSTER','Tiga gelombang menyerang kota. Kalahkan semuanya dalam 25 menit.')}
 else if(k==='merch'){const p=EVENT_POOL.slice().sort(()=>Math.random()-.5).slice(0,4).map(([id,q,cur])=>({id,q,cur,p:priceOf(id,q,cur),sold:false}));ev.merch={end:t+10*60000,offers:p};ev.lastMerch=t;notify('quest','PEDAGANG MISTERIUS','Pedagang keliling singgah 10 menit. Harga miring, stok langka. Cek TOKO.')}
 else if(k==='arise'){ev.arise={end:t+20*60000};ev.lastArise=t;notify('quest','HARI BANGKIT','Peluang Bangkit pasukan bayangan +20% selama 20 menit.')}
 else if(k==='xp'){ev.xp={end:t+30*60000};notify('reward','EXP GANDA','EXP x2 selama 30 menit.')}
 try{save();sfx('alarm')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 try{if(cur==='gate'||cur==='shop')render()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return true}
const eligible=k=>{const ev=E(),t=now();if(!on(k))return false;
 if(k==='red')return ST.lv>=6&&!act('red')&&t-(ev.lastRed||0)>30*60000&&Math.random()<.004;
 if(k==='inv')return ST.lv>=10&&!act('inv')&&t-(ev.lastInv||0)>90*60000&&Math.random()<.002;
 if(k==='merch')return ST.lv>=3&&!act('merch')&&t-(ev.lastMerch||0)>40*60000&&Math.random()<.004;
 if(k==='arise')return ST.lv>=5&&!act('arise')&&t-(ev.lastArise||0)>60*60000&&Math.random()<.003;return false};
function redFight(){const R=E().red;if(!R)return;if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}const g=GATES[5];
 startMode({mode:'gate',n:'Gerbang Merah Terkunci',boss:g.boss+' (Terkunci)',r:'R',lv:g.lv,gi:5,tier:R.tier,fk:FOES[5],hpK:1.5,atkK:1.3,c:'#ff3355',
  onWin(grade){E().red=null;const L=giveL([['gold',g.g*3],['gem',250],['m_core',5],['m_shess',2],['m_awk',1],['exp',g.x*3]]);return {L,title:'GERBANG MERAH DITAKLUKKAN',after:()=>{notify('success','GERBANG MERAH','Segel terbuka. Hadiah besar diterima.');cur='gate';render(true)}}}})}
function invFight(){const I=E().inv;if(!I)return;if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}const g=GATES[I.gi],st=I.stage;
 startMode({mode:'break',n:'Invasi Gelombang '+st+'/3: '+g.n,boss:g.boss+' (Pasukan Invasi)',r:g.r,lv:g.lv,gi:I.gi,fk:FOES[I.gi],hpK:1+.25*st,atkK:1+.15*st,c:'#ff8a3a',
  onWin(grade){const sq=(typeof getSq==='function'?getSq().length:0),bonus=1+.1*sq;const fin=st>=3;const list=fin?[['gold',Math.round(g.g*4*bonus)],['gem',200+I.gi*40],['m_core',6],['m_shess',2],['m_awk',1],['exp',Math.round(g.x*3*bonus)]]:[['gold',Math.round(g.g*1.2*st*bonus)],['m_core',1+st],['exp',Math.round(g.x*st*bonus)]];
   const L=giveL(list);if(fin)E().inv=null;else I.stage++;return {L,title:fin?'INVASI DIPUKUL MUNDUR':'GELOMBANG '+st+' SELESAI',after:()=>{notify(fin?'success':'info',fin?'INVASI SELESAI':'GELOMBANG '+st+' SELESAI',fin?'Kota aman. Bonus squad +'+Math.round((bonus-1)*100)+'%.':'Lanjut gelombang '+(st+1)+' dari 3.');cur='gate';render(true)}}}})}
const card=(k)=>{const ev=E();
 if(k==='red'&&act('red')){const R=ev.red;return `<div class="evC" style="--ec:#ff3355"><b>GERBANG MERAH TERKUNCI</b><em><span data-evT="red">${mm(R.end-now())}</span></em><small>${GATES[5].boss} menjaga gerbang (tingkat ${R.tier}). Musuh lebih kuat, hadiah besar, tanpa denda bila gagal.</small><div class="evb"><button class="btn red sm" data-evgo="red">MASUK</button></div></div>`}
 if(k==='inv'&&act('inv')){const I=ev.inv;return `<div class="evC" style="--ec:#ff8a3a"><b>INVASI MONSTER • GELOMBANG ${I.stage}/3</b><em><span data-evT="inv">${mm(I.end-now())}</span></em><small>Pasukan dari ${GATES[I.gi].n} menyerbu. Tamatkan 3 gelombang; hadiah tiap gelombang naik, bonus tambahan per anggota squad.</small><div class="evb"><button class="btn gold sm" data-evgo="inv">HADANG</button></div></div>`}
 if(k==='merch'&&act('merch'))return `<div class="evC" style="--ec:#46f0a0"><b>PEDAGANG MISTERIUS</b><em><span data-evT="merch">${mm(ev.merch.end-now())}</span></em><small>Dagangan diskon. Buka tab TOKO untuk membeli.</small></div>`;
 if(k==='arise'&&act('arise'))return `<div class="evC" style="--ec:#b46bff"><b>HARI BANGKIT</b><em><span data-evT="arise">${mm(ev.arise.end-now())}</span></em><small>Peluang Bangkit pasukan bayangan +20% (ekstraksi di tab Kelam dan setelah battle).</small></div>`;
 if(k==='xp'&&xpOn()){const f=act('xp');return `<div class="evC" style="--ec:#ffcc33"><b>EXP GANDA</b><em>${f?'<span data-evT="xp">'+mm(f.end-now())+'</span>':'AKHIR PEKAN'}</em><small>Semua EXP yang kamu terima dikali 2${f?' selama 30 menit.':' selama Sabtu dan Minggu.'}</small></div>`}
 return ''};
const win=(t,h)=>`<div class="win opening"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>${t}</span></div>${h}</div>`;
const gateHTML=()=>{const h=KEYS.map(([k])=>card(k)).join('');return h?win('EVENT AKTIF',h):''};
const shopHTML=()=>{const M=act('merch');if(!M)return'';const rows=M.offers.map((o,i)=>`<div class="evO ${o.sold?'sold':''}"><span>${(ITEMS[o.id]&&ITEMS[o.id].n)||o.id} x${o.q}</span><b>${fmt(o.p)} ${o.cur==='gem'?'GEM':'GOLD'}</b><button class="btn sm gold" data-evbuy="${i}" ${o.sold?'disabled':''}>${o.sold?'HABIS':'BELI'}</button></div>`).join('');
 return win('PEDAGANG MISTERIUS',`<div class="evC" style="--ec:#46f0a0"><b>DAGANGAN KELILING</b><em><span data-evT="merch">${mm(M.end-now())}</span></em><small>Stok terbatas, tiap barang hanya sekali.</small></div>${rows}`)};
const _vg=VIEWS.gate;VIEWS.gate=()=>{let h='';try{h=gateHTML()}catch(e){(window.NOCTIS&&NOCTIS.logError('warn',e))}return h+_vg()};
const _vs=VIEWS.shop;VIEWS.shop=()=>{let h='';try{h=shopHTML()}catch(e){(window.NOCTIS&&NOCTIS.logError('warn',e))}return h+_vs()};
window.__evSetHTML=()=>'<div class="sub" style="margin-top:14px">EVENT ACAK & BONUS</div>'+KEYS.map(([k,n])=>`<div class="setrow"><span>${n}</span><span class="evS"><button class="tg ${on(k)?'on':''}" data-evt="${k}"></button></span></div>`).join('')+'<p class="muted" style="font-size:11px;margin-top:6px">Hari Bangkit dan Pedagang muncul acak, Gerbang Merah dan Invasi lebih jarang, EXP Ganda otomatis tiap Sabtu dan Minggu.</p>';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-evgo],[data-evbuy],[data-evt]');if(!t)return;
 if(t.dataset.evt){ST.set.evOn=ST.set.evOn||{};ST.set.evOn[t.dataset.evt]=ST.set.evOn[t.dataset.evt]===false;try{save();sfx('click');render()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}return}
 if(t.dataset.evgo==='red'){redFight();return}if(t.dataset.evgo==='inv'){invFight();return}
 if(t.dataset.evbuy!=null){const M=act('merch');if(!M)return;const o=M.offers[+t.dataset.evbuy];if(!o||o.sold)return;const have=o.cur==='gem'?ST.gem:ST.gold;if(have<o.p){notify('error','TIDAK CUKUP',(o.cur==='gem'?'Gem':'Gold')+' kamu kurang.');try{sfx('denied')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}return}
  if(o.cur==='gem')addGem(-o.p);else addGold(-o.p);addItem(o.id,o.q);o.sold=true;save();sfx('coin');notify('reward','DIBELI',((ITEMS[o.id]&&ITEMS[o.id].n)||o.id)+' x'+o.q+' dari Pedagang Misterius.');render()}},true);
NOCTIS.scheduler.every('evtTick',1000,()=>{try{if(!ST||!ST.evt&&!ST.lv)return;const ev=E();let ch=false;
 ['red','inv','merch','arise','xp'].forEach(k=>{if(ev[k]&&ev[k].end<=now()){ev[k]=null;ch=true;if(k==='red'||k==='inv')notify('info','EVENT BERAKHIR',k==='red'?'Gerbang Merah menutup kembali.':'Invasi berakhir.')}});
 document.querySelectorAll('[data-evT]').forEach(el=>{const v=ev[el.dataset.evT];if(v)el.textContent=mm(v.end-now())});
 if(ch){save();if(cur==='gate'||cur==='shop')render()}
 if((window.B&&window.B.on)||typeof busy!=='undefined'&&busy||ST.dbk)return;if(window.onboarding&&onboarding())return;
 const n=['red','inv','merch','arise'].filter(k=>act(k)).length;if(n>=2)return;
 const ks=['merch','arise','red','inv'].sort(()=>Math.random()-.5);for(const k of ks){if(eligible(k)){spawn(k);break}}
}catch(e){window.NOCTIS&&NOCTIS.logError('evtTick',e)}});
})();
;

/* === script@L8496 === */
(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#oriShow');if(!t)return;try{localStorage.setItem('noctis_ori_ask','1');save();sfx('open')}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}
 notify('info','LAYAR PILIHAN','Memuat ulang. Layar pilihan akan muncul.');window.__leaving=1;setTimeout(()=>location.reload(),700)},true)})();
;

/* === script@L8500 === */
{const _lu=levelUp;levelUp=function(){if(document.querySelector('#dlg.on')){setTimeout(levelUp,500);return}return _lu.apply(this,arguments)}}
setTimeout(()=>{try{ST.hp=Math.min(ST.hp,maxHp());ST.mp=Math.min(ST.mp,maxMp())}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},1500);
;

/* === script@L8504 === */
{const _b=BIND.set;BIND.set=function(){_b&&_b.apply(this,arguments);setTimeout(()=>{const f=document.getElementById('cineFold'),cm=document.getElementById('comicFold'),a=document.querySelectorAll('.scat');if(f&&a.length){const lain=document.querySelector('.scat[data-cat="lain"]')||a[a.length-1];if(f.parentElement!==lain)lain.appendChild(f);if(cm&&cm.previousElementSibling!==f)f.after(cm)}},60)}}
;

/* === script@L8508 === */
(()=>{
/* jeda battle */
btBuild();const bt=document.getElementById('bt');
const pz=document.createElement('button');pz.id='pzB';pz.textContent='II JEDA';pz.style.display='none';document.getElementById('btOpt').appendChild(pz);
NOCTIS.scheduler.every('pzVis',400,()=>{pz.style.display=(window.B&&window.B.on)&&!B.over&&!B.paused?'':'none'},{runWhileHidden:false});
pz.onclick=()=>{if(!B.on||B.over||B.paused)return;B.paused=true;const o=document.createElement('div');o.id='pzO';
 o.innerHTML='<b class="orb">PERTARUNGAN DIJEDA</b><button class="btn gold" id="pzGo">LANJUTKAN</button><button class="btn red" id="pzQ">KELUAR BATTLE</button>';bt.appendChild(o);
 o.querySelector('#pzGo').onclick=()=>{o.remove();B.paused=false};
 let sure=false;o.querySelector('#pzQ').onclick=e=>{if(!sure){sure=true;e.target.textContent='YAKIN? KETUK LAGI';return}if(B.g&&(B.g.r==='R'||B.g.mode==='penalty')){notify('error','TIDAK BISA KELUAR','Gerbang Karmin dan Misi Hukuman wajib diselesaikan.');sfx('denied');return}o.remove();B.paused=false;closeBattle();render()}};
/* selanjutnya setelah menang gerbang */
const R=document.getElementById('btRes');
new MutationObserver(()=>{const g=B.g,row=R.querySelector('.rbtns');if(!row||!g||!g.tier||row.querySelector('#rNx')||!row.querySelector('#rAg'))return;
 const n=g.tier<10?[g.gi,g.tier+1]:GATES[g.gi+1]?[g.gi+1,1]:null;if(!n)return;
 const b=document.createElement('button');b.id='rNx';b.className='btn gold';b.textContent='SELANJUTNYA ›';row.prepend(b);
 b.onclick=()=>{b.disabled=true;finishBattle(false);setTimeout(()=>startTier(n[0],n[1]),700)}}).observe(R,{childList:true,subtree:true});
/* tombol kembali: selalu ada di semua menu selain Status */
const hist=[];let last=cur,skip=false;const main=document.getElementById('main');
const put=()=>{if(cur!==last){if(!skip)hist.push(last);last=cur}skip=false;const old=document.getElementById('bkB');
 if(cur==='status'){old&&old.remove();return}if(old&&main.firstChild===old)return;old&&old.remove();
 const k=document.createElement('button');k.id='bkB';k.className='btn sm';k.textContent='‹ KEMBALI';
 k.onclick=()=>{let p=hist.pop();while(p===cur)p=hist.pop();cur=p||'status';skip=true;sfx('tab');render(true)};main.prepend(k)};
const _r=render;render=function(a){_r(a);put()};
new MutationObserver(put).observe(main,{childList:true});
try{if(!sessionStorage.getItem('noctis_v520_hi')){sessionStorage.setItem('noctis_v520_hi','1');setTimeout(()=>{if(!document.querySelector('#intro')||document.querySelector('#intro').style.display==='none')return;},0);NOCTIS.hooks&&NOCTIS.hooks.once&&NOCTIS.hooks.once('welcomeShown',()=>{});}}catch(_){}
})();
;

/* === script@L8535 === */
/* v1.7: notifikasi ditahan selama tutorial tampil */
{const _n=notify,q=[];let t=null;
const flush=()=>{if(document.querySelector('#tut'))return;clearInterval(t);t=null;q.splice(0).forEach((a,i)=>setTimeout(()=>notify(...a),i*600))};
notify=function(...a){if(document.querySelector('#tut')){q.push(a);if(!t)t=setInterval(flush,500);return}return _n.apply(this,a)};}
;

/* === script@L8542 === */
/* ===== v1.7 RAPI: pasif tambahan ===== */
(()=>{
 const MAGIC=['ruler','xchg','dom','dfear'];
 window.__MAGIC=MAGIC;
 const _fx=fxSum;window.fxSum=function(k){let v=_fx.apply(this,arguments);
  try{if(k==='shd'&&ST.eq&&ST.eq.armor==='a_monarch')v+=10}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  return v};
})();
;

/* === script@L8555 === */
/* v1.8: log pasif dihapus sesuai permintaan */
;

/* === script@L8559 === */
/* ===== v1.9: perbaikan audio ===== */
(()=>{
 let duckN=0;
 const _duck=window.duck||duck;
 window.duck=function(v,t){try{duckN++;const r=_duck.apply(this,arguments);
  setTimeout(()=>{duckN=Math.max(0,duckN-1);if(duckN===0&&window.BGM&&window.BGM.gain&&window.AC){const s=(ST.set&&ST.set.bgm)||.45,g=(ST.set&&ST.set.muteBgm)?0:s,now=AC.currentTime;BGM.gain.cancelScheduledValues(now);BGM.gain.setTargetAtTime(g,now,.14)}},Math.max(200,(t||1)*1000));return r}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
 // hover hanya di perangkat dengan kursor
 try{const hasHover=matchMedia('(hover:hover)').matches;if(!hasHover&&window.SND&&SND.hover)SND.hover=function(){}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 // bgm intens untuk pemutar OfflineAudioContext
 try{if(typeof bgmStep==='function'){const _bs2=bgmStep;bgmStep=function(t){const s=BG&&BG.intense;if(s){try{BG.bpm=BG.bpm||98}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}return _bs2.apply(this,arguments)}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
})();
;

/* === script@L8573 === */
/* ===== v2.1: pembersihan partikel & timer ===== */
(()=>{
 // bersihkan partikel hologram saat keluar toko
 const _r=render;window.render=function(){try{const r=_r.apply(this,arguments);if(typeof cur!=='undefined'&&cur!=='shop'&&window.PV&&PV.p)PV.p.length=0;return r}catch(e){return _r.apply(this,arguments)}};
 // daftar timer battle
 /* timer battle ditangani later()/B.tm; setTimeout global dibiarkan normal */
})();
;

/* === script@L8583 === */
/* ===== v4.1: indikator buff & timer quest ===== */
(()=>{
 // indikator buff di battle
 const _bd=document.createElement('div');_bd.id='buffChip';
 _bd.style.cssText='position:fixed;right:8px;top:52px;left:auto;z-index:78;display:none;flex-direction:column;gap:2px;font-size:10px;color:#ffe39a;background:#000a;padding:4px 6px;border:1px solid #ffcc3344;border-radius:6px;pointer-events:none';
 document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(_bd));
 NOCTIS.scheduler.every('buffChip',1000,()=>{try{
  if(!window.B||!B.on){_bd.style.display='none';return}
  const now=Date.now(),out=[];
  if(ST.buffB)for(const k in ST.buffB){const b=ST.buffB[k];if(b.until>now){const s=Math.ceil((b.until-now)/1000);out.push(Object.keys(b).filter(x=>x!=='until').join('+')+' '+s+'s')}else delete ST.buffB[k]}
  if(!Object.keys(ST.buffB||{}).length)ST.buff={};else{const nb={};for(const kk in ST.buffB){const b=ST.buffB[kk];if(b.until>now){for(const f in b)if(f!=='until')nb[f]=(nb[f]||0)+b[f];else nb.until=Math.max(nb.until||0,b.until)}}ST.buff=nb}
  if(ST.buff&&ST.buff.until>now&&!ST.buffB)out.push('BUFF '+Math.ceil((ST.buff.until-now)/1000)+'s');
  _bd.innerHTML=out.join('<br>');_bd.style.display=out.length?'flex':'none';
 }catch(e){NOCTIS.logError('buffChip',e)}},{runWhileHidden:false});
 // timer quest real-time
 NOCTIS.scheduler.every('qTimer',1000,()=>{const e=document.getElementById('qTimer');if(!e)return;const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.max(0,Math.floor((m-n)/1000));e.textContent=String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},{runWhileHidden:false});
})();
;

/* === id="noctis-boundary" === */
/* =====================================================================
   [PONDASI] RENDER ERROR BOUNDARY & HOOK READY
   ===================================================================== */
(()=>{
  try {
    const _r = render;
    window.render = function() {
      try {
        const res = _r.apply(this, arguments);
        if (window.NOCTIS) NOCTIS.hooks.emit('afterRender', typeof cur !== 'undefined' ? cur : '');
        return res;
      } catch (err) {
        if (window.NOCTIS) NOCTIS.logError('render', err);
        try {
          const m = document.getElementById('main');
          if (m) m.innerHTML = '<div style="padding:18px;color:#ff8fa3"><b>Panel gagal dimuat.</b><p style="font-size:12px;color:#9aa7bd">' + (window.NOCTIS ? NOCTIS.escHtml(err && err.message || err) : String(err)) + '</p><button class="btn sm" onclick="render(true)">COBA LAGI</button></div>';
        } catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}
      }
    };
  } catch (e) {
    if (window.NOCTIS) NOCTIS.logError('boundaryInit', e);
  }
  if (window.NOCTIS) NOCTIS.hooks.emit('ready', NOCTIS.meta);
})();
;
