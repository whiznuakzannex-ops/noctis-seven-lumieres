
/* === script@L1981 === */
/* Pemuat font offline: ambil dari folder fonts/ (jika ada), lalu dari internet sekali, simpan di IndexedDB untuk pemakaian offline. */
(function(){
const G='https://fonts.gstatic.com/s/';
const FONTS=[['Orbitron','500','orbitron-500.ttf',G+'orbitron/v35/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyKS6xpg.ttf'],['Orbitron','700','orbitron-700.ttf',G+'orbitron/v35/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1ny_Cmxpg.ttf'],['Orbitron','900','orbitron-900.ttf',G+'orbitron/v35/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nysimxpg.ttf'],
['Rajdhani','500','rajdhani-500.ttf',G+'rajdhani/v17/LDI2apCSOBg7S-QT7pb0EMOs.ttf'],['Rajdhani','600','rajdhani-600.ttf',G+'rajdhani/v17/LDI2apCSOBg7S-QT7pbYF8Os.ttf'],['Rajdhani','700','rajdhani-700.ttf',G+'rajdhani/v17/LDI2apCSOBg7S-QT7pa8FsOs.ttf']];
const okTtf=b=>{if(!b||b.byteLength<5000)return false;const m=new DataView(b).getUint32(0);return m===0x00010000||m===0x4F54544F||m===0x74727565};
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('noctis-fonts',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const get=(db,k)=>new Promise(res=>{try{const q=db.transaction('f').objectStore('f').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}});
const put=(db,k,v)=>{try{db.transaction('f','readwrite').objectStore('f').put(v,k)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
async function one(db,fam,w,file,remote){const key=fam+w;let buf=await get(db,key);
  if(!okTtf(buf)){buf=null;const sources=window.NOCTIS_LOCAL_FONTS===true?['fonts/'+file,remote]:[remote];for(const u of sources){try{const r=await fetch(u);if(!r.ok)continue;const b=await r.arrayBuffer();if(okTtf(b)){buf=b;break}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}if(buf)put(db,key,buf)}
  if(!buf)return false;try{const ff=new FontFace(fam,buf,{weight:w,style:'normal',display:'swap'});await ff.load();document.fonts.add(ff);return true}catch(e){return false}}
(async()=>{let db;try{db=await idb()}catch(e){return}
  const rs=await Promise.all(FONTS.map(f=>one(db,...f)));
  window.NOCTIS_FONTS=rs.filter(Boolean).length;
  if(window.NOCTIS_FONTS){try{var _ap=document.getElementById('app');if(_ap&&_ap.classList.contains('on')&&!(window.__noctisOccluded&&window.__noctisOccluded())&&!(window.B&&window.B.on)&&typeof render==='function')render()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}})();
})();
;

/* === script@L2001 === */
/* =========================================================
   RIG ENGINE — karakter prosedural (Canvas 2D)
   Skeletal rig + IK, verlet cloth, rim-light, partikel aura/asap,
   aksi: atk, hit, die, rise, cast
   ========================================================= */
const RIG=(()=>{
const PI=Math.PI,TAU=PI*2,list=new Set();let TS=1,VT=performance.now(),LT=0,HS=0,HSV=.05,SL=0,SLV=1;
const cl=(v,a,b)=>v<a?a:v>b?b:v,L=(a,b,t)=>a+(b-a)*t,ez=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eo=x=>1-Math.pow(1-x,3);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],off=(a,x,y)=>[a[0]+x,a[1]+y];
const rnd=(a,b)=>a+Math.random()*(b-a);
function rgba(h,a){if(h[0]!=='#')return h;const n=parseInt(h.length===4?h.slice(1).split('').map(x=>x+x).join(''):h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function ik(a,b,l1,l2,dir){const dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.max(.001,Math.min(Math.hypot(dx,dy),l1+l2-.01));const an=Math.atan2(dy,dx);
  const cc=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));const j=[a[0]+Math.cos(an+cc*dir)*l1,a[1]+Math.sin(an+cc*dir)*l1];
  const a2=Math.atan2(b[1]-j[1],b[0]-j[0]);return [j,[j[0]+Math.cos(a2)*l2,j[1]+Math.sin(a2)*l2]]}
function limb(c,a,b,ra,rb){const an=Math.atan2(b[1]-a[1],b[0]-a[0]);c.beginPath();c.arc(a[0],a[1],ra,an+PI/2,an-PI/2);c.arc(b[0],b[1],rb,an-PI/2,an+PI/2);c.closePath()}
function fr(c,fill,rim,w,ra){c.fillStyle=fill;c.fill();if(rim){c.strokeStyle=rgba(rim,(ra==null?.75:ra)*.42);c.lineWidth=w||1.1;c.lineJoin='round';c.stroke()}}
function poly(c,pts,close=true){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(close)c.closePath()}
const SPR={};
function spr(col){if(SPR[col])return SPR[col];const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,rgba(col,1));g.addColorStop(.35,rgba(col,.5));g.addColorStop(1,rgba(col,0));x.fillStyle=g;x.fillRect(0,0,64,64);return SPR[col]=s}
function glow(c,x,y,r,col,a){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a==null?1:a;c.drawImage(spr(col),x-r,y-r,r*2,r*2);c.restore()}
function eye(c,x,y,w,h,col,ang,t,gs){gs=gs||1;const fl=.85+Math.sin(t*9+x)*.08;glow(c,x,y,w*5.5*gs,col,.75*fl);glow(c,x,y,w*2.2*gs,col,gs<1?.6:1);
  c.save();c.translate(x,y);c.rotate(ang||0);c.beginPath();c.ellipse(0,0,w,h,0,0,TAU);c.fillStyle='#fff';c.fill();c.restore()}
/* ---------- partikel ---------- */
function emit(m,x,y,o){const gp=window.GFX?GFX.part:1;if(m.P.length>(m.o.maxP||140)*gp||(gp<1&&Math.random()>gp))return;m.P.push(Object.assign({x,y,vx:rnd(-.3,.3),vy:rnd(-1.2,-.4),r:rnd(3,7),l:1,d:rnd(.012,.024),col:'#8a5cff',lit:true,gr:0,a0:1,grow:0},o))}
function parts(c,m){for(let i=m.P.length-1;i>=0;i--){const p=m.P[i];p.x+=p.vx*TS;p.y+=p.vy*TS;p.vy+=p.gr*TS;p.vx*=.99;p.l-=p.d*TS;if(p.l<=0){m.P.splice(i,1);continue}
  const r=p.r*(p.grow?1+(1-p.l)*p.grow:.4+p.l*.6);c.globalCompositeOperation=p.lit?'lighter':'source-over';c.globalAlpha=Math.min(1,p.l*1.4)*p.a0;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over'}
/* ---------- verlet cloth ---------- */
function chain(m,key,n,len,anc,grav,wind){let ch=m.s[key];
  if(!ch){ch=[];for(let i=0;i<n;i++)ch.push({x:anc[0]-i*len*.3,y:anc[1]+i*len,px:anc[0]-i*len*.3,py:anc[1]+i*len});m.s[key]=ch}
  ch[0].x=anc[0];ch[0].y=anc[1];
  for(let i=1;i<n;i++){const p=ch[i],vx=(p.x-p.px)*.93,vy=(p.y-p.py)*.93;p.px=p.x;p.py=p.y;p.x+=vx+wind*(i/n);p.y+=vy+grav;if(p.y>-1){p.y=-1}}
  for(let it=0;it<4;it++)for(let i=1;i<n;i++){const a=ch[i-1],b=ch[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,df=(d-len)/d;
    if(i===1){b.x-=dx*df;b.y-=dy*df}else{a.x+=dx*df*.5;a.y+=dy*df*.5;b.x-=dx*df*.5;b.y-=dy*df*.5}}
  return ch}
/* ---------- aksi ---------- */
const DUR={atk:.95,hit:.5,die:1.7,rise:2.6,cast:1.3};
/* keyframe aksi: [waktu 0..1, pose]. tr=jejak tebasan, sh=gemetar */
const KF={
 a1:{d:.34,k:[[0,{}],[.22,{dx:-4,lean:-.14,hF:[-16,4],hB:[-14,34]}],[.46,{dx:22,lean:.36,hF:[54,2],hB:[-26,26],tr:1}],[.66,{dx:17,lean:.24,hF:[36,36],hB:[-20,32]}],[1,{}]]},
 a2:{d:.34,k:[[0,{}],[.2,{dx:-2,dy:5,lean:.05,hB:[-22,44],hF:[18,22]}],[.46,{dx:24,dy:-3,lean:.28,hB:[48,-26],hF:[12,40],tr:1}],[.7,{dx:16,lean:.16,hB:[30,-10]}],[1,{}]]},
 a3:{d:.42,k:[[0,{}],[.22,{dx:-6,lean:-.2,dy:2,hF:[-10,-32],hB:[-20,-26]}],[.48,{dx:28,lean:.42,dy:6,hF:[52,30],hB:[46,36],tr:1}],[.72,{dx:22,lean:.3,dy:6,hF:[40,44],hB:[30,48]}],[1,{}]]},
 a4:{d:.68,k:[[0,{}],[.16,{dy:9,lean:-.1,hF:[10,40],hB:[-10,44]}],[.4,{dy:-50,dx:10,lean:-.28,hF:[-6,-50],hB:[-14,-46]}],[.56,{dy:9,dx:36,lean:.58,hF:[50,44],hB:[44,48],tr:1,flash:.35}],[.78,{dy:10,dx:30,lean:.45,hF:[44,46],hB:[38,50]}],[1,{}]]},
 dash:{d:.24,k:[[0,{}],[.3,{lean:.55,dy:7,hF:[-26,30],hB:[-34,24]}],[.8,{lean:.48,dy:5,hF:[-24,32],hB:[-30,26]}],[1,{}]]},
 dodge:{d:.42,k:[[0,{}],[.3,{dx:-30,dy:-20,lean:-.42,hF:[10,10],hB:[-30,10]}],[.7,{dx:-20,dy:5,lean:-.1}],[1,{}]]},
 skill:{d:.66,k:[[0,{}],[.3,{dx:-6,lean:-.16,hF:[-10,10],cast:.6}],[.48,{dx:18,lean:.26,hF:[58,-6],cast:1,tr:1}],[.8,{dx:10,lean:.15,hF:[50,0],cast:.6}],[1,{}]]},
 throw:{d:.36,k:[[0,{}],[.3,{dx:-6,lean:-.22,hF:[-24,-12]}],[.55,{dx:12,lean:.32,hF:[58,-14],tr:1}],[1,{}]]},
 ult:{d:1.6,k:[[0,{}],[.25,{dy:10,lean:.1,hF:[20,40],hB:[-20,40],cast:.5}],[.6,{dy:-14,lean:-.2,hF:[30,-48],hB:[-30,-48],cast:1,flash:.3}],[.85,{dy:-12,lean:-.15,hF:[34,-46],hB:[-32,-46],cast:1}],[1,{}]]},
 heavy:{d:1.2,k:[[0,{}],[.48,{dx:-12,lean:-.3,hF:[-8,-48],hB:[-18,-40],jaw:1,sh:1}],[.62,{dx:-15,lean:-.33,hF:[-10,-50],hB:[-20,-42],jaw:1,sh:1}],[.72,{dx:46,lean:.52,hF:[56,34],hB:[44,40],tr:1,jaw:1}],[.86,{dx:36,lean:.4,hF:[46,40]}],[1,{}]]},
 eatk:{d:.62,k:[[0,{}],[.36,{dx:-8,lean:-.16,hF:[-6,-30],hB:[-14,40],jaw:.6,sh:.4}],[.55,{dx:36,lean:.36,hF:[52,10],hB:[-24,28],tr:1,jaw:1}],[1,{}]]},
 kd:{d:.66,k:[[0,{}],[.14,{dx:-30,dy:4,lean:-.5,flash:1,jaw:1}],[.5,{dx:-22,dy:6,lean:-.35,flash:.2}],[1,{}]]},
 roar:{d:1.1,k:[[0,{}],[.25,{lean:-.32,hF:[30,-30],hB:[-30,-30],jaw:1,sh:.6}],[.8,{lean:-.3,hF:[34,-34],hB:[-34,-34],jaw:1,sh:.6}],[1,{}]]},
 stun:{d:2.4,k:[[0,{}],[.08,{lean:-.22,dy:7,jaw:.4,flash:.5}],[.92,{lean:-.24,dy:7,jaw:.3}],[1,{}]]},
 lift:{d:1.5,k:[[0,{}],[.2,{lean:-.3,flash:.6,jaw:1,hF:[10,-22],hB:[-10,-22],sh:1}],[.9,{lean:-.36,jaw:1,hF:[12,-26],hB:[-12,-26],sh:1}],[1,{}]]}
};
function kfState(m,p,D,A){const K=KF[m.act].k,iF=(D&&D.handF)||[20,40],iB=(D&&D.handB)||[-12,44];let i=0;while(i<K.length-2&&p>K[i+1][0])i++;
  const a=K[i],b=K[i+1],q=cl((p-a[0])/((b[0]-a[0])||1),0,1),e=b[1].tr?eo(q):ez(q),A0=a[1],B0=b[1],g=(o,k)=>o[k]||0;
  for(const k of ['dx','dy','lean','cast','flash','jaw'])A[k]=L(g(A0,k),g(B0,k),e);
  const hf=(o,id)=>o.hF||iF,hb=o=>o.hB||iB;A.hF=[L(hf(A0)[0],hf(B0)[0],e),L(hf(A0)[1],hf(B0)[1],e)];A.hB=[L(hb(A0)[0],hb(B0)[0],e),L(hb(A0)[1],hb(B0)[1],e)];
  A.trail=!!(B0.tr&&q<.98)||!!(A0.tr&&q<.35);const sh=L(g(A0,'sh'),g(B0,'sh'),e);if(sh){A.dx+=Math.sin(p*190)*1.6*sh;A.lean+=Math.sin(p*150)*.02*sh}
  if(A0.tr||B0.tr)A.jaw=Math.max(A.jaw,.6);return A}
function actState(m,now,D){const A={dx:0,dy:0,lean:0,hF:null,hB:null,flash:0,alpha:1,rise:0,trail:false,diss:false,cast:0,jaw:0};
  if(m.dead){A.alpha=0;return A}if(!m.act)return A;
  if(KF[m.act]){const p=(now-m.actT)/1000/(KF[m.act].d/(m.spd||1));if(p>=1){m.act=null;return A}return kfState(m,p,D,A)}
  const p=(now-m.actT)/1000/(DUR[m.act]/(m.spd||1));
  if(p>=1){if(m.act==='die')m.dead=true;m.act=null;return actState(m,now,D)}
  if(m.act==='atk'){A.jaw=Math.sin(p*PI);
    if(p<.32){const w=ez(p/.32);A.dx=-7*w;A.lean=-.12*w;A.hF=[L(14,-6,w),L(48,-30,w)];A.hB=[L(-8,-14,w),L(50,40,w)]}
    else if(p<.55){const s=eo((p-.32)/.23);A.dx=L(-7,30,s);A.lean=L(-.12,.32,s);A.hF=[L(-6,48,s),L(-30,10,s)];A.hB=[L(-14,-24,s),L(40,28,s)];A.trail=true}
    else{const r=ez((p-.55)/.45);A.dx=L(30,0,r);A.lean=L(.32,0,r);A.hF=[L(48,14,r),L(10,48,r)];A.hB=[L(-24,-8,r),L(28,50,r)];A.trail=r<.25}}
  if(m.act==='hit'){const q=1-p;A.dx=-14*eo(q)*q;A.lean=-.32*q;A.flash=q*q;A.jaw=q}
  if(m.act==='die'){A.alpha=1-ez(p);A.dy=p*8;A.lean=-.35*p;A.diss=true;A.flash=p<.15?1-p/.15:0}
  if(m.act==='rise'){const e=eo(cl(p/.72,0,1));A.rise=1-e;A.diss=p<.75;A.lean=-.15*(1-e);if(p>.72)A.flash=Math.max(0,1-(p-.72)/.12)*.5}
  if(m.act==='cast'){const s=Math.sin(p*PI);A.cast=s;A.hF=[L(14,26,s),L(48,-34,s)];A.lean=-.08*s}
  if(m.act==='atk')A.dx*=(m.o.lunge==null?.5:m.o.lunge);
  return A}
/* ---------- tanah ---------- */
function ground(c,t,type,col,gw){c.save();c.scale(1,.26);c.globalCompositeOperation='lighter';
  if(type==='circle'){c.globalAlpha=.9;c.drawImage(spr(col),-gw*1.5,-gw*1.5,gw*3,gw*3);c.strokeStyle=rgba(col,.9);c.lineWidth=2.2;c.setLineDash([10,6,2,6]);c.lineDashOffset=-t*30;c.beginPath();c.arc(0,0,gw,0,TAU);c.stroke();
    c.setLineDash([]);c.lineWidth=1.2;c.strokeStyle=rgba(col,.6);c.beginPath();c.arc(0,0,gw*.78,0,TAU);c.stroke();
    for(let i=0;i<12;i++){const a=i/12*TAU+t*.4;c.beginPath();c.moveTo(Math.cos(a)*gw*.78,Math.sin(a)*gw*.78);c.lineTo(Math.cos(a)*gw*.95,Math.sin(a)*gw*.95);c.stroke()}
    c.strokeStyle=rgba(col,.35);c.beginPath();for(let i=0;i<=6;i++){const a=i/6*TAU*2/1-t*.25;const x=Math.cos(a)*gw*.78,y=Math.sin(a)*gw*.78;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  else if(type==='pool'){c.globalCompositeOperation='source-over';const g=c.createRadialGradient(0,0,0,0,0,gw*1.3);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.6,'rgba(20,0,40,.8)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,gw*1.3,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=rgba(col,.35+Math.sin(t*2)*.15);c.lineWidth=2;c.beginPath();c.arc(0,0,gw*1.05,0,TAU);c.stroke()}
  else{c.globalAlpha=.55;c.drawImage(spr(col),-gw*1.4,-gw*1.4,gw*2.8,gw*2.8);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.ellipse(0,0,gw*.8,gw*.8,0,0,TAU);c.fill()}
  c.restore()}
/* ---------- efek per frame ---------- */
function fxEmit(m,pts,cf,A){const P=cf.pal,fx=cf.fx,pick=()=>pts[Math.floor(Math.random()*pts.length)];const k=cf.k||1;
  if(A.alpha<.05&&!A.diss)return;
  if(fx==='aura'){for(let i=0;i<2;i++){const p=pick();emit(m,p[0]+rnd(-8,8)*k,p[1]+rnd(-6,6)*k,{col:P.rim,r:rnd(5,10)*k,vy:rnd(-2.2,-1),vx:rnd(-.4,.2),d:rnd(.03,.05),a0:.55})}
    if(Math.random()<.25)emit(m,rnd(-30,30)*k,-2,{col:'#ffffff',r:rnd(1,2),vy:rnd(-1.5,-.6),d:.012,a0:.9})}
  if(fx==='shadow'){const p=pick();emit(m,p[0]+rnd(-6,6)*k,p[1]+rnd(-4,4)*k,{col:'#12051f',lit:false,r:rnd(7,13)*k,vy:rnd(-.9,-.3),d:rnd(.012,.02),grow:1.2,a0:.7});
    if(Math.random()<.55){const q=pick();emit(m,q[0]+rnd(-8,8)*k,q[1],{col:P.rim,r:rnd(4,8)*k,vy:rnd(-1.4,-.5),d:rnd(.02,.035),a0:.45})}
    if(Math.random()<.5)emit(m,rnd(-34,34)*k,-1,{col:'#1a0630',lit:false,r:rnd(8,14)*k,vy:rnd(-.5,-.2),d:.015,grow:1,a0:.6})}
  if(fx==='fire'){for(let i=0;i<2;i++){const p=pick();emit(m,p[0]+rnd(-7,7)*k,p[1],{col:Math.random()<.5?'#ff3b1f':'#ffb02e',r:rnd(4,9)*k,vy:rnd(-2,-.8),d:rnd(.03,.05),a0:.6})}}
  if(fx==='frost'){if(Math.random()<.7){const p=pick();emit(m,p[0]+rnd(-12,12)*k,p[1]+rnd(-6,6),{col:'#bfeaff',r:rnd(1.5,3.5)*k,vy:rnd(-.5,.3),vx:rnd(-.6,-.1),d:.012,a0:.9})}
    if(Math.random()<.3)emit(m,rnd(-40,40)*k,-2,{col:'#dff6ff',lit:false,r:rnd(10,18)*k,vy:-.2,d:.01,grow:1,a0:.18})}
  if(fx==='venom'&&Math.random()<.12){const p=pts[0];emit(m,p[0],p[1],{col:'#7dff5a',r:rnd(2,3.5),vy:.2,vx:rnd(-.2,.2),gr:.08,d:.02,a0:1})}
  if(fx==='red'&&Math.random()<.6){const p=pick();emit(m,p[0]+rnd(-6,6)*k,p[1],{col:P.rim,r:rnd(3,6)*k,vy:rnd(-1.2,-.4),d:.03,a0:.4})}
  if(A.diss){for(let i=0;i<5;i++){const p=pick();emit(m,p[0]+rnd(-10,10)*k,p[1]+rnd(-8,8)*k,{col:i%2?'#12051f':P.rim,lit:!!(i%2===0),r:rnd(5,11)*k,vy:rnd(-2.4,-.6),vx:rnd(-.8,.8),d:rnd(.015,.03),grow:i%2?1:0,a0:.8})}}
  if(cf.evo){const ev=cf.evo;if(Math.random()<.25*ev){const p=pick();emit(m,p[0]+rnd(-10,10)*k,p[1]+rnd(-8,8)*k,{col:ev>=4&&Math.random()<.5?'#ffd36a':P.rim,r:rnd(1.5,3)*k,vy:rnd(-2.6,-1),vx:rnd(-.4,.4),d:rnd(.015,.03),a0:1})}
    if(ev>=3&&Math.random()<.35)emit(m,rnd(-36,36)*k,-2,{col:P.rim,r:rnd(8,14)*k,vy:rnd(-2.2,-1),d:.03,a0:.35})}
  if(m.burst){m.burst=false;const p=pts[1]||pts[0];for(let i=0;i<22;i++){const a=rnd(0,TAU),v=rnd(1.5,5);emit(m,p[0],p[1],{col:i%3?'#ffffff':P.rim,r:rnd(1.5,3.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,gr:.05,d:.04,a0:1})}}
  if(m.riseBurst){m.riseBurst=false;for(let i=0;i<60;i++)emit(m,rnd(-50,50)*k,-2,{col:i%2?'#12051f':P.rim,lit:i%2===0,r:rnd(8,18)*k,vy:rnd(-3.5,-.6),vx:rnd(-1,1),d:rnd(.008,.018),grow:1,a0:.8})}
}
function trail(c,m,A,now,col){if(A.trail&&m.tip)m.trail.push({x:m.tip[0],y:m.tip[1],t:now});m.trail=m.trail.filter(p=>now-p.t<200);
  if(m.trail.length<2)return;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=1;i<m.trail.length;i++){const a=m.trail[i-1],b=m.trail[i],q=1-(now-b.t)/200;c.strokeStyle=rgba(col,q*.9);c.lineWidth=2+q*9;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.strokeStyle=rgba('#ffffff',q*.8);c.lineWidth=1+q*2;c.stroke()}
  c.restore()}
/* ---------- humanoid ---------- */
function human(c,t,m,A,cf){
  const P=cf.pal,k=cf.k||1,B=cf.bulk||1;
  const br=Math.sin(t*2.2)*1.5;
  const hip=[A.dx*k,-(cf.hipH||88)*k+br*.5+A.dy];
  const lean=(cf.lean||.04)+A.lean+Math.sin(t*1.3)*.012;
  const ux=Math.sin(lean),uy=-Math.cos(lean),TL=(cf.torso||56)*k;
  const chest=[hip[0]+ux*TL,hip[1]+uy*TL+br*.3];
  const neck=[chest[0]+ux*6*k,chest[1]+uy*6*k];
  const hd=[neck[0]+(3+(cf.headFwd||0))*k,neck[1]-14*k*(cf.headUp||1)];
  const sw=(cf.shW||13)*k*B;
  const sF=[chest[0]+sw*.8,chest[1]+4*k],sB=[chest[0]-sw*.7,chest[1]+2*k];
  const st=(cf.stance||1.2)*k;
  const fF=[15*st+A.dx*.7*k,0],fB=[-13*st+A.dx*.35*k,0];
  const lt=(cf.leg||46)*k;
  const hipF=[hip[0]+5*k*B,hip[1]],hipB=[hip[0]-5*k*B,hip[1]];
  const [kF,aF]=ik(hipF,fF,lt,lt,-1),[kB,aB]=ik(hipB,fB,lt,lt,-1);
  const ua=(cf.arm||29)*k;
  const iF=cf.handF||[20,40],iB=cf.handB||[-12,44];
  const hFo=A.hF||[iF[0]+Math.sin(t*1.7)*1.5,iF[1]+Math.sin(t*2.2)*1.5],hBo=A.hB||[iB[0],iB[1]+Math.sin(t*1.9)*1.5];
  const [eF,wF]=ik(sF,[sF[0]+hFo[0]*k,sF[1]+hFo[1]*k],ua,ua*.95,1),[eB,wB]=ik(sB,[sB[0]+hBo[0]*k,sB[1]+hBo[1]*k],ua,ua*.95,1);
  const J={hip,chest,neck,hd,sF,sB,kF,kB,aF,aB,eF,eB,wF,wB,k,B,lean,TL,ux,uy};m.J=J;
  const gb=c.createLinearGradient(-30*k,-200*k,30*k,0);gb.addColorStop(0,P.b2);gb.addColorStop(1,P.b1);
  if(cf.wings&&!cf.skipWingsInBody&&!m._skipW&&WINGS[cf.wings])WINGS[cf.wings](c,t,m,J,cf,A);
  if(cf.abdomen)abdomen(c,t,J,cf);
  if(cf.cape)cape(c,t,m,J,cf);
  if(cf.weaponB)weapon(c,cf.weaponB,eB,wB,cf,t,m,0);
  arm(c,J,'B',cf,P.back||P.b1);
  if(!cf.robe)leg(c,J,'B',cf,P.back||P.b1);
  if(cf.coat)coat(c,t,m,J,cf);
  if(cf.robe)robe(c,t,m,J,cf,gb);else leg(c,J,'F',cf,gb);
  torso(c,J,cf,gb,t);
  HEADS[cf.head](c,t,m,J,cf,A);if(cf.acc)headAcc(c,t,m,J,cf);
  arm(c,J,'F',cf,gb);
  if(cf.shield)shield(c,J,cf,t);
  if(cf.weapon)weapon(c,cf.weapon,eF,wF,cf,t,m,1,A);
  if(cf.orbs)orbs(c,t,J,cf);
  fxEmit(m,[hd,chest,hip,kF,kB,eF,eB,aF,aB,sF,sB],cf,A);
}
function torso(c,J,cf,fill,t){const {chest,hip,k,B,lean,TL}=J,P=cf.pal;const px=Math.cos(lean),py=Math.sin(lean),ux=J.ux,uy=J.uy;
  const w1=(cf.shW||13)*k*B*1.0,w2=(cf.waist||7.5)*k*B;const Q=(o,a,b)=>[o[0]+px*a+ux*b,o[1]+py*a+uy*b];
  const a=Q(chest,w1,3*k),b=Q(chest,-w1*.95,3*k),d=Q(hip,-w2,-5*k),e=Q(hip,w2,-5*k);
  c.beginPath();c.moveTo(...b);c.quadraticCurveTo(...Q(chest,0,10*k),...a);c.bezierCurveTo(...Q(chest,w1*1.15,-TL*.25),...Q(hip,w2*1.25,TL*.35),...e);c.lineTo(...d);c.bezierCurveTo(...Q(hip,-w2*1.2,TL*.4),...Q(chest,-w1*1.1,-TL*.3),...b);fr(c,fill,P.rim,1.2);
  if(cf.armor){c.save();c.clip();const g=c.createLinearGradient(...Q(chest,-w1,0),...Q(chest,w1,0));g.addColorStop(0,P.metal);g.addColorStop(.7,P.metal2||P.metal);g.addColorStop(1,P.b1);
    c.beginPath();c.moveTo(...Q(chest,-w1*.8,0));c.lineTo(...Q(chest,w1*.9,0));c.lineTo(...Q(chest,w1*.75,-TL*.5));c.lineTo(...Q(chest,w1*.1,-TL*.62));c.lineTo(...Q(chest,-w1*.6,-TL*.5));c.closePath();fr(c,g,P.rim,1.1,.9);
    c.strokeStyle=rgba(P.rim,.5);c.lineWidth=.8;for(let i=1;i<4;i++){c.beginPath();c.moveTo(...Q(hip,-w2,TL*.12*i-2*k));c.lineTo(...Q(hip,w2,TL*.12*i-2*k));c.stroke()}c.restore()}
  if(cf.coat){c.strokeStyle=rgba(P.rim,.9);c.lineWidth=1.1;c.beginPath();c.moveTo(...Q(chest,w1*.35,2*k));c.lineTo(...Q(hip,w2*.5,-6*k));c.stroke();
    c.beginPath();c.moveTo(...Q(chest,-w1*.5,7*k));c.lineTo(...Q(chest,w1*.55,7*k));c.lineTo(...Q(chest,w1*.45,-3*k));c.lineTo(...Q(chest,-w1*.35,-1*k));c.closePath();fr(c,P.b2,P.rim,1)}
  if(cf.belt){c.beginPath();c.moveTo(...Q(hip,-w2*1.05,-3*k));c.lineTo(...Q(hip,w2*1.05,-3*k));c.lineTo(...Q(hip,w2*1.05,-8*k));c.lineTo(...Q(hip,-w2*1.05,-8*k));c.closePath();fr(c,cf.belt,P.rim,.8,.5);glow(c,...Q(hip,w2*.3,-5.5*k),4*k,P.rim,.8)}
  if(cf.core){const p=Q(chest,w1*.2,-TL*.25);glow(c,p[0],p[1],14*k,cf.core,.6+Math.sin(t*3)*.25);glow(c,p[0],p[1],4*k,'#ffffff',.8)}
  if(cf.spikes){c.fillStyle=P.metal||P.b2;for(let i=0;i<4;i++){const p=Q(chest,-w1*(.9-i*.05),-i*TL*.22);poly(c,[off(p,0,-3*k),off(p,-9*k,-1*k),off(p,0,4*k)]);fr(c,P.metal||P.b2,P.rim,.8)}}}
function arm(c,J,s,cf,fill){const {k,B}=J,P=cf.pal,sh=J['s'+s],el=J['e'+s],wr=J['w'+s],th=(cf.limb||1)*B;
  limb(c,sh,el,7.6*k*th,5.4*k*th);fr(c,fill,P.rim,1);limb(c,el,wr,5.6*k*th,(cf.insect?2.5:3.6)*k*th);fr(c,fill,P.rim,1);
  if(cf.armor||cf.paul){c.save();c.beginPath();c.ellipse(sh[0],sh[1]-1*k,(cf.paul||9)*k*B*.95,(cf.paul||9)*k*B*.7,J.lean-.25,0,TAU);const g=c.createLinearGradient(sh[0],sh[1]-10*k,sh[0],sh[1]+6*k);g.addColorStop(0,P.metal2||P.metal||P.b2);g.addColorStop(1,P.b1);fr(c,g,P.rim,1.2,.9);
    if(cf.paulSpike){poly(c,[off(sh,-4*k,-6*k*B),off(sh,-1*k,-16*k*B),off(sh,3*k,-6*k*B)]);fr(c,P.metal||P.b2,P.rim,.9)}c.restore();
    limb(c,[L(el[0],wr[0],.3),L(el[1],wr[1],.3)],wr,5.6*k*th,4.6*k*th);fr(c,P.metal||P.b2,P.rim,1,.8)}
  if(cf.skinHands||cf.claws){const hc=cf.skinHands||P.b2;c.beginPath();c.arc(wr[0],wr[1],4.2*k*th,0,TAU);fr(c,hc,P.rim,.8,.5)}
  else{c.beginPath();c.arc(wr[0],wr[1],3.8*k*th,0,TAU);fr(c,cf.glove||P.b1,P.rim,.8,.6)}
  if(cf.claws){const an=Math.atan2(wr[1]-el[1],wr[0]-el[0]);c.strokeStyle=cf.claws;c.lineWidth=1.6*k;c.lineCap='round';for(let i=-1;i<=1;i++){const a=an+i*.35;c.beginPath();c.moveTo(wr[0]+Math.cos(a)*3*k,wr[1]+Math.sin(a)*3*k);c.quadraticCurveTo(wr[0]+Math.cos(a)*9*k,wr[1]+Math.sin(a)*9*k,wr[0]+Math.cos(a+.5)*13*k,wr[1]+Math.sin(a+.5)*13*k);c.stroke()}glow(c,wr[0],wr[1],8*k,P.rim,.4)}}
function leg(c,J,s,cf,fill){const {k,B,hip}=J,P=cf.pal,kn=J['k'+s],an=J['a'+s],hp=[hip[0]+(s==='F'?5:-5)*k*B,hip[1]],th=(cf.limb||1)*B;
  limb(c,hp,kn,10.5*k*th,6.6*k*th);fr(c,fill,P.rim,1);limb(c,kn,an,6.6*k*th,(cf.insect?2.6:4.2)*k*th);fr(c,fill,P.rim,1);
  if(cf.hoof||cf.insect){poly(c,[off(an,-3*k,-2*k),off(an,7*k,0),off(an,-2*k,1*k)]);fr(c,P.b2,P.rim,.8)}
  else{c.beginPath();c.moveTo(an[0]-5*k*th,an[1]-6*k);c.lineTo(an[0]+3*k*th,an[1]-6*k);c.quadraticCurveTo(an[0]+11*k*th,an[1]-3*k,an[0]+12*k*th,an[1]);c.lineTo(an[0]-6*k*th,an[1]);c.closePath();fr(c,cf.boot||P.b1,P.rim,.9)}
  if(cf.armor){c.beginPath();c.ellipse(kn[0]+1.5*k,kn[1],5.5*k*th,4.5*k*th,0,0,TAU);fr(c,P.metal2||P.metal,P.rim,1,.9);limb(c,[L(kn[0],an[0],.25),L(kn[1],an[1],.25)],[L(kn[0],an[0],.85),L(kn[1],an[1],.85)],5.8*k*th,4.6*k*th);fr(c,P.metal||P.b2,P.rim,.9,.7)}}
function robe(c,t,m,J,cf,fill){const {hip,k,B,kF,kB,aF,aB}=J,P=cf.pal;const sw=Math.sin(t*1.6)*2*k;
  const pts=[off(hip,-11*k*B,-4*k),off(hip,11*k*B,-4*k),[Math.max(aF[0],kF[0])+12*k*B+sw,-1],[aF[0]*.3+aB[0]*.3+sw*.5,-3],[Math.min(aB[0],kB[0])-14*k*B+sw,-1]];
  c.beginPath();c.moveTo(...pts[0]);c.lineTo(...pts[1]);c.quadraticCurveTo(kF[0]+8*k,kF[1],...pts[2]);
  const n=7;for(let i=1;i<=n;i++){const x=L(pts[2][0],pts[4][0],i/n),y=i%2?-6*k:-1;c.lineTo(x,y)}c.quadraticCurveTo(kB[0]-8*k,kB[1],...pts[0]);fr(c,fill,P.rim,1.1);
  c.strokeStyle=rgba(P.rim,.4);c.lineWidth=.8;c.beginPath();c.moveTo(hip[0]+2*k,hip[1]);c.quadraticCurveTo(kF[0],kF[1],aF[0]*.6,-6*k);c.stroke()}
function cape(c,t,m,J,cf){const {sB,sF,k}=J,P=cf.pal,n=8,len=(cf.capeLen||120)*k/(n-1),w=-.12-Math.sin(t*.9)*.08-Math.max(0,m.J.lean)*.3;
  const c1=chain(m,'cp1',n,len,off(sB,-3*k,-2*k),.34*k,w*1.25),c2=chain(m,'cp2',n,len*.94,off(sF,-5*k,-1*k),.34*k,w);
  const g=c.createLinearGradient(0,sB[1],0,0);g.addColorStop(0,cf.cape);g.addColorStop(1,cf.cape2||P.b1);
  c.beginPath();c.moveTo(c1[0].x,c1[0].y);for(let i=1;i<n;i++)c.lineTo(c1[i].x,c1[i].y);
  const tat=cf.tatter?5:0;for(let i=0;i<=tat;i++){const q=i/(tat||1);c.lineTo(L(c1[n-1].x,c2[n-1].x,q),L(c1[n-1].y,c2[n-1].y,q)-(i%2?7*k:0))}
  for(let i=n-1;i>=0;i--)c.lineTo(c2[i].x,c2[i].y);c.closePath();fr(c,g,cf.capeRim||P.rim,1.1,.7)}
function coat(c,t,m,J,cf){const {hip,k}=J,P=cf.pal,n=6,len=11*k,w=-.1-Math.sin(t*1.1)*.07-Math.max(0,J.lean)*.6;
  const c1=chain(m,'ct1',n,len,off(hip,-9*k,-3*k),.3*k,w*1.4),c2=chain(m,'ct2',n,len*.92,off(hip,6*k,-3*k),.3*k,w*.8);
  const g=c.createLinearGradient(0,hip[1],0,0);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);
  c.beginPath();c.moveTo(c1[0].x,c1[0].y);for(let i=1;i<n;i++)c.lineTo(c1[i].x,c1[i].y);for(let i=n-1;i>=0;i--)c.lineTo(c2[i].x,c2[i].y);c.closePath();fr(c,g,P.rim,1.1,.8);
  c.strokeStyle=rgba(P.rim,.35);c.lineWidth=.8;c.beginPath();c.moveTo(L(c1[1].x,c2[1].x,.5),L(c1[1].y,c2[1].y,.5));c.lineTo(L(c1[n-1].x,c2[n-1].x,.4),L(c1[n-1].y,c2[n-1].y,.4));c.stroke()}
function abdomen(c,t,J,cf){const {hip,k}=J,P=cf.pal,p=off(hip,-26*k,-4*k+Math.sin(t*2)*1.5);c.save();c.translate(...p);c.rotate(.35);
  const g=c.createRadialGradient(-4*k,-6*k,2,0,0,26*k);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.ellipse(0,0,26*k,17*k,0,0,TAU);fr(c,g,P.rim,1.2);
  c.strokeStyle=rgba(P.rim,.55);c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(i*8*k,0,3*k,15*k-Math.abs(i)*2*k,0,-PI/2,PI/2);c.stroke()}glow(c,-6*k,0,16*k,P.rim,.35);c.restore()}
const WINGS={
  bat(c,t,m,J,cf){const {sB,k}=J,P=cf.pal,f=Math.sin(t*2.2)*.16,pulse=.86+Math.sin(t*4.1)*.14;const root=off(sB,-3*k,-3*k);
    const rim=P.rim||'#a855f7',base=cf.wingCol||P.b2||'#2e1065',mid=mixC(base,rim,.52);
    c.save();c.globalCompositeOperation='lighter';
    for(const side of [.82,1]){c.save();c.translate(...root);c.scale(side,side);c.rotate(-f*(side<1?.8:1));
      const tips=[[-74*k,-82*k],[-102*k,-34*k],[-90*k,12*k],[-54*k,32*k]];const elb=[-38*k,-60*k];
      c.beginPath();c.moveTo(0,0);c.lineTo(...elb);c.lineTo(...tips[0]);
      for(let i=1;i<tips.length;i++){const a=tips[i-1],b=tips[i];c.quadraticCurveTo((a[0]+b[0])/2+11*k,(a[1]+b[1])/2+4*k,...b)}
      c.quadraticCurveTo(-18*k,26*k,0,8*k);c.closePath();
      const g=c.createLinearGradient(0,0,-98*k,-44*k);
      g.addColorStop(0,rgba(base,.12*pulse));g.addColorStop(.52,rgba(mid,.24*pulse));g.addColorStop(1,rgba(rim,.32*pulse));
      c.fillStyle=g;c.fill();
      c.strokeStyle=rgba(rim,.62*pulse);c.lineWidth=Math.max(.8,1.3*k);c.stroke();
      // Skeletal Susanoo chakra ribs & translucent scanlines
      c.strokeStyle=rgba('#ffffff',.62*pulse);c.lineWidth=Math.max(.9,2*k);c.beginPath();c.moveTo(0,0);c.lineTo(...elb);c.lineTo(...tips[0]);c.stroke();
      c.strokeStyle=rgba(rim,.52*pulse);c.lineWidth=Math.max(.6,1.15*k);c.beginPath();tips.forEach(p=>{c.moveTo(...elb);c.lineTo(...p)});c.stroke();
      c.strokeStyle=rgba(rim,.18*pulse);c.lineWidth=Math.max(.45,.7*k);
      for(let v=.35;v<=.7;v+=.35){c.beginPath();c.moveTo(elb[0]+(tips[0][0]-elb[0])*v,elb[1]+(tips[0][1]-elb[1])*v);for(let i=1;i<tips.length;i++)c.lineTo(elb[0]+(tips[i][0]-elb[0])*v,elb[1]+(tips[i][1]-elb[1])*v);c.stroke()}
      glow(c,elb[0],elb[1],14*k,rim,.32*pulse);c.restore()}
    c.restore()},
  shadow(c,t,m,J,cf){const {sB,k}=J,P=cf.pal,f=Math.sin(t*1.75)*.14,pulse=.86+Math.sin(t*4.4)*.14,root=off(sB,-3*k,-4*k);
    const rim=P.rim||'#b56bff',mid=mixC(cf.wingCol||'#5b21b6',rim,.48),core=mixC('#1e1b4b',rim,.22);
    c.save();c.globalCompositeOperation='lighter';
    for(const sd of [.82,1]){c.save();c.translate(...root);c.scale(sd,sd);c.rotate(-f*sd-.08);
      for(let i=0;i<6;i++){const a=-1.92+i*.26,l=(88+Math.sin(t*2.8+i)*3-i*7)*k,w=(13-i*.8)*k;c.save();c.rotate(a);
        const g=c.createLinearGradient(0,0,l,0);g.addColorStop(0,rgba(core,.10*pulse));g.addColorStop(.45,rgba(mid,.23*pulse));g.addColorStop(.86,rgba(rim,.32*pulse));g.addColorStop(1,rgba('#ffffff',.36*pulse));
        c.beginPath();c.moveTo(0,-w*.2);c.quadraticCurveTo(l*.4,-w*1.12,l*.92,-w*.26);c.lineTo(l,0);c.quadraticCurveTo(l*.56,w*.68,0,w*.24);c.closePath();
        c.fillStyle=g;c.fill();c.strokeStyle=rgba(rim,.58*pulse);c.lineWidth=Math.max(.6,1.1*k);c.stroke();
        c.strokeStyle=rgba('#ffffff',.4*pulse);c.lineWidth=Math.max(.45,.75*k);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.48,-w*.25,l*.95,0);c.stroke();c.restore()}
      c.strokeStyle=rgba(rim,.68*pulse);c.lineWidth=Math.max(1,2.2*k);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-24*k,-40*k,-64*k,-68*k);c.stroke();
      glow(c,-28*k,-34*k,24*k,rim,.28*pulse);c.restore()}
    c.restore()},
  insect(c,t,m,J,cf){const {sB,k}=J,P=cf.pal,f=Math.sin(t*(m.act==='atk'?32:6.5))*.12,pulse=.85+Math.sin(t*4)*.15;const root=off(sB,-3*k,0);
    const rim=P.rim||'#a855f7';
    c.save();c.globalCompositeOperation='lighter';
    [[-.52,72,16],[-.16,58,13],[.28,44,10]].forEach(([a,l,w],i)=>{c.save();c.translate(...root);c.rotate(a+f*(i%2?-1:1)-.58);
      const g=c.createLinearGradient(0,0,-l*k,0);g.addColorStop(0,rgba(rim,.28*pulse));g.addColorStop(.65,rgba(rim,.16*pulse));g.addColorStop(1,rgba('#ffffff',.06*pulse));
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-l*k*.38,-w*k*.95,-l*k,0);c.quadraticCurveTo(-l*k*.42,w*k*.82,0,0);c.closePath();
      c.fillStyle=g;c.fill();c.strokeStyle=rgba(rim,.52*pulse);c.lineWidth=Math.max(.5,.9*k);c.stroke();
      c.strokeStyle=rgba('#ffffff',.28*pulse);c.lineWidth=.55;c.beginPath();c.moveTo(0,0);c.lineTo(-l*k*.94,0);c.moveTo(-l*k*.38,0);c.lineTo(-l*k*.7,-w*k*.32);c.moveTo(-l*k*.46,0);c.lineTo(-l*k*.78,w*k*.28);c.stroke();c.restore()});
    c.restore()}
};
function shield(c,J,cf,t){const {wF,k}=J,P=cf.pal;c.save();c.translate(wF[0]+3*k,wF[1]-10*k);c.rotate(.08);
  const g=c.createLinearGradient(-14*k,-30*k,14*k,30*k);g.addColorStop(0,P.metal2||P.metal);g.addColorStop(1,P.b1);
  c.beginPath();c.moveTo(-15*k,-28*k);c.lineTo(15*k,-28*k);c.quadraticCurveTo(17*k,10*k,0,34*k);c.quadraticCurveTo(-17*k,10*k,-15*k,-28*k);fr(c,g,P.rim,1.6,.95);
  c.beginPath();c.moveTo(-10*k,-22*k);c.lineTo(10*k,-22*k);c.quadraticCurveTo(11*k,8*k,0,25*k);c.quadraticCurveTo(-11*k,8*k,-10*k,-22*k);c.strokeStyle=rgba(P.rim,.5);c.lineWidth=1;c.stroke();
  glow(c,0,-4*k,10*k,P.rim,.5+Math.sin(t*2)*.2);c.fillStyle=rgba(P.rim,.9);poly(c,[[0,-12*k],[5*k,-3*k],[0,8*k],[-5*k,-3*k]]);c.fill();c.restore()}
function weapon(c,type,e,w,cf,t,m,front,A){const P=cf.pal,k=cf.k||1,col=cf.blade||P.rim;
  let ang=Math.atan2(w[1]-e[1],w[0]-e[0])+(front?(cf.wOff||0):(cf.wOffB||0));
  const lens={dagger:30,sword:62,great:92,axe:66,club:48,staff:95,spear:105,scepter:66,claws:0,icecl:62};const we=cf.wEvo||0,len=lens[type]*k*(1+we*.09);
  if(front||cf.weaponB===type)m.tip=[w[0]+Math.cos(ang)*len,w[1]+Math.sin(ang)*len];
  if(we>=1&&Math.random()<.22*we){const u=rnd(.3,1);emit(m,w[0]+Math.cos(ang)*len*u,w[1]+Math.sin(ang)*len*u,{col:we>=4?'#ffd36a':col,r:rnd(1.5,3.5)*k,vy:rnd(-1.6,-.5),vx:rnd(-.3,.3),d:rnd(.03,.05),a0:.9})}
  c.save();c.translate(...w);c.rotate(ang);const blade=(x0,x1,wd,tipW)=>{const g=c.createLinearGradient(0,-wd,0,wd);g.addColorStop(0,'#ffffff');g.addColorStop(.45,col);g.addColorStop(1,rgba(col,.6));
      c.beginPath();c.moveTo(x0,-wd);c.lineTo(x1-wd*2.4,-wd*(tipW||.8));c.lineTo(x1,0);c.lineTo(x1-wd*2.4,wd*(tipW||.8));c.lineTo(x0,wd);c.closePath();c.save();c.shadowColor=col;c.shadowBlur=12*k*(m.sc||1)*(1+(cf.wEvo||0)*.6);fr(c,g,'#ffffff',.6,.6);c.restore();
      c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(col,.8);c.lineWidth=.8;c.beginPath();c.moveTo(x0+2,0);c.lineTo(x1-wd*3,0);c.stroke();c.restore()};
  const hilt=(x0,x1,gw)=>{c.fillStyle='#0b0b12';c.fillRect(x0,-1.8*k,x1-x0,3.6*k);c.beginPath();c.rect(x1-1.5*k,-gw,3*k,gw*2);fr(c,P.metal2||'#2a2f45',col,.8,.8)};
  if(type==='dagger'){
    if(we<=1){hilt(-7*k,4*k,we?6*k:5*k);blade(5*k,len,3.2*k);if(we){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgba(col,.9);c.lineWidth=1.2;c.setLineDash([2,3]);c.beginPath();c.moveTo(8*k,0);c.lineTo(len*.8,0);c.stroke();c.restore()}}
    else if(we===2){hilt(-8*k,4*k,7*k);blade(5*k,len,3.6*k);c.fillStyle=col;for(let i=0;i<5;i++){const x=10*k+i*(len-18*k)/5;poly(c,[[x,-3.4*k],[x+2.5*k,-6.5*k],[x+4*k,-3.2*k]]);c.fill()}glow(c,len*.6,0,14*k,col,.35)}
    else if(we===3){hilt(-8*k,4*k,7*k);const g=c.createLinearGradient(0,-8*k,len,6*k);g.addColorStop(0,'#fff');g.addColorStop(.4,col);g.addColorStop(1,'#300606');
      c.beginPath();c.moveTo(5*k,-3.5*k);c.quadraticCurveTo(len*.6,-12*k,len,-9*k);c.quadraticCurveTo(len*.65,-1*k,len*.55,3*k);c.lineTo(5*k,3.5*k);c.closePath();c.save();c.shadowColor=col;c.shadowBlur=22*k*(m.sc||1);fr(c,g,'#fff',.7,.7);c.restore();
      for(let i=0;i<3;i++)glow(c,len*(.4+i*.22),-5*k-Math.sin(t*9+i)*2*k,(10+i*2)*k,'#ff7a2a',.45);if(Math.random()<.5)emit(m,w[0]+Math.cos(ang)*len*rnd(.3,1),w[1]+Math.sin(ang)*len*rnd(.3,1)-4*k,{col:Math.random()<.5?'#ff3b1f':'#ffb02e',r:rnd(2,4)*k,vy:rnd(-2,-.8),d:.05,a0:.9})}
    else{c.fillStyle='#ffcc33';c.fillRect(-10*k,-2*k,14*k,4*k);c.beginPath();c.moveTo(4*k,-9*k);c.lineTo(8*k,0);c.lineTo(4*k,9*k);c.lineTo(2*k,0);c.closePath();fr(c,'#ffcc33','#fff',.6,.6);
      c.beginPath();c.moveTo(6*k,-4.5*k);c.lineTo(len*.7,-5*k);c.lineTo(len,0);c.lineTo(len*.7,4*k);c.lineTo(6*k,4*k);c.closePath();c.save();c.shadowColor=col;c.shadowBlur=26*k*(m.sc||1);fr(c,'#07030e',col,2.2,1);c.restore();
      c.save();c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineWidth=1.6*k;c.beginPath();c.moveTo(10*k,0);c.lineTo(len*.9,0);c.stroke();c.restore();
      for(let i=0;i<3;i++){const a=t*3+i*2.1;glow(c,len*.5+Math.cos(a)*len*.45,Math.sin(a)*12*k,5*k,i?col:'#ffcc33',.9)}}}
  if(type==='sword'){hilt(-9*k,4*k,7*k);blade(5*k,len,3.6*k);}
  if(type==='great'){hilt(-16*k,5*k,10*k);blade(6*k,len,6*k,.9);c.strokeStyle=rgba('#000000',.5);c.lineWidth=1.4*k;c.beginPath();c.moveTo(10*k,0);c.lineTo(len*.8,0);c.stroke()}
  if(type==='axe'){c.fillStyle='#1a1410';c.fillRect(-14*k,-2*k,len+4*k,4*k);c.strokeStyle=rgba(P.rim,.5);c.lineWidth=.6;c.strokeRect(-14*k,-2*k,len+4*k,4*k);
    const g=c.createLinearGradient(len-20*k,-26*k,len,10*k);g.addColorStop(0,'#ffffff');g.addColorStop(.5,col);g.addColorStop(1,P.b1);
    c.beginPath();c.moveTo(len-18*k,-2*k);c.quadraticCurveTo(len-26*k,-22*k,len-10*k,-30*k);c.quadraticCurveTo(len+4*k,-14*k,len-2*k,-2*k);c.closePath();c.save();c.shadowColor=col;c.shadowBlur=10*k;fr(c,g,'#fff',.6,.5);c.restore();
    c.beginPath();c.moveTo(len-16*k,2*k);c.quadraticCurveTo(len-22*k,16*k,len-10*k,22*k);c.quadraticCurveTo(len,12*k,len-3*k,2*k);c.closePath();fr(c,g,'#fff',.6,.4)}
  if(type==='club'){const g=c.createLinearGradient(0,-8*k,0,8*k);g.addColorStop(0,cf.clubCol||'#6b4a2a');g.addColorStop(1,P.b1);limb(c,[-4*k,0],[len,0],2.5*k,7.5*k);fr(c,g,P.rim,.9,.6);
    c.fillStyle=cf.clubSpike||'#cfd6e0';for(let i=0;i<4;i++){const x=len*(.55+i*.13);poly(c,[[x,-5*k-i*.6*k],[x+2*k,-11*k-i*k],[x+4*k,-5*k-i*.6*k]]);c.fill();poly(c,[[x+2*k,5*k],[x+4*k,11*k],[x+6*k,5*k]]);c.fill()}if(cf.clubGlow)glow(c,len*.8,0,16*k,cf.clubGlow,.7)}
  if(type==='staff'||type==='scepter'){const L0=type==='staff'?-30*k:-8*k;c.strokeStyle='#120c18';c.lineWidth=3*k;c.lineCap='round';c.beginPath();c.moveTo(L0,0);c.lineTo(len-8*k,0);c.stroke();c.strokeStyle=rgba(P.rim,.6);c.lineWidth=.7;c.stroke();
    c.fillStyle=P.metal2||P.b2;poly(c,[[len-14*k,0],[len-4*k,-8*k],[len,-2*k],[len,2*k],[len-4*k,8*k]]);fr(c,P.metal2||P.b2,P.rim,.8);
    const pulse=.7+Math.sin(t*4)*.25+(A&&A.cast?A.cast*1.2:0);glow(c,len+2*k,0,22*k*pulse,col,.85);glow(c,len+2*k,0,7*k,'#ffffff',.9)}
  if(type==='spear'){c.strokeStyle='#15101c';c.lineWidth=2.6*k;c.beginPath();c.moveTo(-30*k,0);c.lineTo(len-16*k,0);c.stroke();blade(len-18*k,len,4*k,1)}
  if(type==='icecl'){limb(c,[-4*k,0],[len,0],3*k,9*k);const g=c.createLinearGradient(0,-9*k,len,9*k);g.addColorStop(0,'#e8fbff');g.addColorStop(1,'#5fb6e8');c.save();c.shadowColor='#bfeaff';c.shadowBlur=14*k;fr(c,g,'#ffffff',.8,.8);c.restore();
    c.fillStyle=rgba('#e8fbff',.9);for(let i=0;i<5;i++){const x=len*(.4+i*.12);poly(c,[[x,-6*k],[x+3*k,-16*k-i*1.5*k],[x+6*k,-6*k]]);c.fill()}}
  c.restore()}
/* ---------- kepala ---------- */
function hornP(c,x0,y0,cx,cy,tx,ty,w,fill,rim){c.beginPath();c.moveTo(x0-w,y0);c.quadraticCurveTo(cx,cy,tx,ty);c.quadraticCurveTo(cx+w*.8,cy+w*1.2,x0+w,y0);c.closePath();fr(c,fill,rim,.9,.8)}
const HEADS={
  hunter(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k,P=cf.pal;
    limb(c,J.neck,[x-1*k,y+7*k],4*k,4*k);fr(c,P.skin2);
    c.fillStyle=P.hair;c.beginPath();c.ellipse(x-2*k,y-3*k,12.5*k,12.5*k,0,0,TAU);c.fill();
    const g=c.createLinearGradient(x-8*k,0,x+12*k,0);g.addColorStop(0,P.skin2);g.addColorStop(1,P.skin);
    c.beginPath();c.moveTo(x-6*k,y-7*k);c.quadraticCurveTo(x+7*k,y-13*k,x+10*k,y-4*k);c.lineTo(x+12*k,y+1.5*k);c.lineTo(x+10*k,y+3*k);c.quadraticCurveTo(x+9.5*k,y+8*k,x+4*k,y+11.5*k);c.quadraticCurveTo(x-3*k,y+12.5*k,x-6*k,y+5*k);c.closePath();fr(c,g,P.rim,.7,.35);
    c.beginPath();c.ellipse(x-3*k,y+1*k,2.2*k,3.2*k,0,0,TAU);fr(c,P.skin2);
    const sw=Math.sin(t*2.5)*1.2*k-Math.max(0,J.lean)*6*k;c.fillStyle=P.hair;
    for(let i=0;i<9;i++){const a=-PI*.98+i*.2,b0=[x-2*k+Math.cos(a-.24)*11*k,y-3*k+Math.sin(a-.24)*11*k],b1=[x-2*k+Math.cos(a+.24)*11*k,y-3*k+Math.sin(a+.24)*11*k],L1=(cf.hairStyle?(18+((i*7)%5)*2):(14+((i*7)%5)*1.3))*k*(cf.hairL||1);
      poly(c,[b0,[x-2*k+Math.cos(a-.38)*L1+sw-(i<4?3*k:0),y-3*k+Math.sin(a-.38)*L1],b1]);c.fill()}
    if(cf.hairStyle===1){const ch=chain(m,'pt',6,7*k,[x-12*k,y-5*k],.25*k,-.45-Math.sin(t*2)*.2-Math.max(0,J.lean)*.8);c.lineCap='round';for(let i=1;i<6;i++){c.strokeStyle=P.hair;c.lineWidth=(6.5-i)*k;c.beginPath();c.moveTo(ch[i-1].x,ch[i-1].y);c.lineTo(ch[i].x,ch[i].y);c.stroke()}c.fillStyle=P.hair}
    if(cf.hairStyle===3){for(let i=0;i<5;i++){const a=-PI*.75+i*.22;poly(c,[[x-2*k+Math.cos(a-.2)*10*k,y-3*k+Math.sin(a-.2)*10*k],[x-2*k+Math.cos(a)*(26+i%2*6)*k+sw,y-3*k+Math.sin(a)*(26+i%2*6)*k],[x-2*k+Math.cos(a+.2)*10*k,y-3*k+Math.sin(a+.2)*10*k]]);c.fill()}}
    for(let i=0;i<(cf.hairStyle===2?2:4);i++){const bx=x+(1+i*2.6)*k,by=y-11*k+i*.6*k;poly(c,[[bx-3*k,by-1*k],[bx+3*k+i*.8*k+sw*.4,by+(8+i*1.5)*k],[bx+3*k,by-2*k]]);c.fill()}
    c.strokeStyle=rgba(P.rim,.55);c.lineWidth=.9;c.beginPath();c.arc(x-2*k,y-3*k,12.8*k,-PI*.95,-PI*.25);c.stroke();
    c.strokeStyle='#0a0a10';c.lineWidth=1.3*k;c.beginPath();c.moveTo(x+3.5*k,y-4.2*k);c.lineTo(x+9.8*k,y-3.4*k);c.stroke();
    c.save();c.globalAlpha*=.55;c.fillStyle=P.skin2;c.beginPath();c.moveTo(x-5*k,y-4*k);c.quadraticCurveTo(x+2*k,y+2*k,x+3*k,y+11.5*k);c.quadraticCurveTo(x-3*k,y+12*k,x-6*k,y+5*k);c.closePath();c.fill();c.restore();c.strokeStyle=rgba(P.skin2,.9);c.lineWidth=.7;c.beginPath();c.moveTo(x+10.5*k,y-1*k);c.lineTo(x+11.6*k,y+1.8*k);c.lineTo(x+10.2*k,y+2.6*k);c.stroke();c.fillStyle='#0a0a12';c.beginPath();c.ellipse(x+7*k,y-1.3*k,2.8*k,1.4*k,-.08,0,TAU);c.fill();eye(c,x+7.3*k,y-1.3*k,1.6*k,.8*k,P.eye,-.08,t,.42);if(m.act==='atk'||m.act==='cast')glow(c,x+7*k,y-1.3*k,16*k,P.eye,.55);
    c.strokeStyle=rgba('#6a4a40',.8);c.lineWidth=.7;c.beginPath();c.moveTo(x+6*k,y+6.5*k);c.lineTo(x+9.5*k,y+6*k);c.stroke()},
  helm(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k*(cf.headS||1),P=cf.pal,ty=cf.helmT||'basic',W=ty==='iron'?1.25:1;
    limb(c,J.neck,[x-1*k,y+6*k],5*k,5*k);fr(c,P.b1,P.rim,.7,.4);
    if(cf.plume){const ch=chain(m,'pl',8,6.5*k,[x-2*k,y-15*k],.1*k,-.6-Math.sin(t*2.3)*.25);c.save();c.lineCap='round';
      for(let i=1;i<ch.length;i++){c.strokeStyle=cf.plume;c.lineWidth=(9-i)*1.35*k;c.beginPath();c.moveTo(ch[i-1].x,ch[i-1].y);c.lineTo(ch[i].x,ch[i].y);c.stroke()}
      for(let i=1;i<ch.length;i+=2)glow(c,ch[i].x,ch[i].y,9*k,cf.plume,.3);c.restore()}
    if(ty==='igris'){poly(c,[[x-5*k,y-6*k],[x-22*k,y-20*k],[x-17*k,y-7*k],[x-24*k,y-5*k],[x-6*k,y+1*k]]);fr(c,P.metal2||P.b2,P.rim,.9,.9)}
    const g=c.createLinearGradient(x-12*k,y-16*k,x+12*k,y+10*k);g.addColorStop(0,P.metal2||P.b2);g.addColorStop(1,P.b1);
    c.beginPath();c.moveTo(x-11*k*W,y+7*k);c.quadraticCurveTo(x-14*k*W,y-17*k*W,x+1*k,y-16*k*W);c.quadraticCurveTo(x+13*k*W,y-14*k*W,x+12.5*k*W,y-1*k);c.lineTo(x+14*k*W,y+8*k);c.lineTo(x+5*k,y+12*k*W);c.lineTo(x-6*k,y+11*k*W);c.closePath();fr(c,g,P.rim,1.2,.9);
    c.strokeStyle=rgba(P.rim,.6);c.lineWidth=1.2*k;c.beginPath();c.moveTo(x-10*k*W,y-6*k);c.quadraticCurveTo(x-3*k,y-17*k*W,x+10*k*W,y-9*k);c.stroke();
    c.fillStyle='#000';if(ty==='iron'){c.fillRect(x+1*k,y-3.5*k,13.5*k*W,3*k);c.fillRect(x+8*k,y-3.5*k,3*k,11*k)}else{poly(c,[[x+1*k,y-3*k],[x+13.5*k*W,y-4*k],[x+13.5*k*W,y-.5*k],[x+2*k,y+.5*k]]);c.fill()}
    eye(c,x+9.5*k,y-2*k,2.2*k,.9*k,P.eye,-.05,t);eye(c,x+4*k,y-1.6*k,1.3*k,.6*k,P.eye,0,t);
    c.strokeStyle=rgba(P.rim,.4);c.lineWidth=.8;c.beginPath();c.moveTo(x-2*k,y+1*k);c.lineTo(x+1*k,y+11*k);c.stroke();
    if(ty==='iron'){hornP(c,x-3*k,y-13*k,x-8*k,y-34*k,x+12*k,y-32*k,3.2*k,P.metal2||P.b2,P.rim);hornP(c,x+6*k,y-14*k,x+6*k,y-28*k,x+18*k,y-26*k,2.2*k,P.b2,P.rim)}},
  bear(c,t,m,J,cf,A){const [x0,y0]=J.hd,k=J.k,P=cf.pal,x=x0+4*k,y=y0+2*k;
    c.fillStyle=P.b2;for(let i=0;i<6;i++){poly(c,[[x-12*k+i*2*k,y-6*k+i*2*k],[x-24*k-i*1.5*k,y-8*k+i*4*k],[x-10*k+i*2*k,y+i*2*k]]);fr(c,P.b2,P.rim,.7,.5)}
    [[x-7*k,y-12*k,5.5*k],[x+3*k,y-14*k,4.5*k]].forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r,0,TAU);fr(c,P.b2,P.rim,1)});
    const g=c.createRadialGradient(x+3*k,y-4*k,2,x,y,16*k);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.ellipse(x,y,15.5*k,13*k,0,0,TAU);fr(c,g,P.rim,1.2);
    c.save();c.translate(x+6*k,y+5*k);c.rotate(A.jaw*.5+Math.sin(t*1.5)*.04);poly(c,[[0,0],[18*k,0],[15*k,6*k],[2*k,7*k]]);fr(c,P.b1,P.rim,.9);c.fillStyle='#e9e2ff';
    for(const fx of [12*k,16*k])poly(c,[[fx-1.5*k,0],[fx,-4.5*k],[fx+1.5*k,0]]),c.fill();c.restore();
    c.beginPath();c.moveTo(x+7*k,y-6*k);c.quadraticCurveTo(x+24*k,y-5*k,x+25*k,y+1*k);c.lineTo(x+22*k,y+5*k);c.lineTo(x+7*k,y+6*k);c.closePath();fr(c,P.b2,P.rim,1);
    c.beginPath();c.ellipse(x+24*k,y-1*k,2.6*k,2*k,0,0,TAU);c.fillStyle='#000';c.fill();c.fillStyle='#e9e2ff';
    for(const fx of [x+13*k,x+19*k])poly(c,[[fx-1.5*k,y+5*k],[fx,y+10*k],[fx+1.5*k,y+5*k]]),c.fill();
    c.strokeStyle='#000';c.lineWidth=2*k;c.beginPath();c.moveTo(x+4*k,y-8*k);c.lineTo(x+14*k,y-5.5*k);c.stroke();
    eye(c,x+10*k,y-4*k,2.4*k,1.2*k,P.eye,-.2,t);eye(c,x+3.5*k,y-4.5*k,1.4*k,.8*k,P.eye,0,t)},
  orc(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k*(cf.headS||1),P=cf.pal,sk=cf.skin||P.b2;
    poly(c,[[x-6*k,y-3*k],[x-19*k,y-7*k],[x-6*k,y+4*k]]);fr(c,sk,P.rim,.9);
    const g=c.createLinearGradient(x-10*k,y-14*k,x+12*k,y+12*k);g.addColorStop(0,sk);g.addColorStop(1,P.b1);
    c.beginPath();c.moveTo(x-10*k,y+6*k);c.quadraticCurveTo(x-13*k,y-14*k,x+2*k,y-14*k);c.quadraticCurveTo(x+12*k,y-12*k,x+12*k,y-3*k);c.lineTo(x+15*k,y+1*k);c.lineTo(x+12*k,y+4*k);
    c.lineTo(x+15*k,y+9*k+A.jaw*3*k);c.lineTo(x+10*k,y+15*k+A.jaw*3*k);c.lineTo(x-3*k,y+14*k);c.closePath();fr(c,g,P.rim,1.1);
    c.fillStyle=cf.tusk||'#efe6c8';[[x+11*k,y+10*k,1],[x+6*k,y+11*k,.7]].forEach(([a,b,s])=>{hornP(c,a,b,a+2*k*s,b-5*k*s,a+3*k*s,b-9*k*s,1.6*k*s,cf.tusk||'#efe6c8',null)});
    c.fillStyle=cf.hairCol||'#120a0a';for(let i=0;i<7;i++){const a=-PI*.92+i*.17,bx=x+Math.cos(a)*12*k,by=y-1*k+Math.sin(a)*13*k;poly(c,[[bx-2*k,by+1*k],[bx+Math.cos(a)*10*k-4*k,by+Math.sin(a)*10*k],[bx+2.5*k,by+1*k]]);fr(c,cf.hairCol||'#120a0a',P.rim,.6,.5)}
    c.fillStyle='#000';poly(c,[[x+2*k,y-6*k],[x+13*k,y-4*k],[x+12*k,y-2*k],[x+2*k,y-3*k]]);c.fill();
    eye(c,x+8.5*k,y-2.6*k,2.2*k,1*k,P.eye,-.1,t);
    c.strokeStyle=rgba(P.rim,.55);c.lineWidth=1*k;c.beginPath();c.moveTo(x+5*k,y+1*k);c.lineTo(x+7*k,y+7*k);c.moveTo(x+8*k,y+1*k);c.lineTo(x+10*k,y+6*k);c.stroke()},
  goblin(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k,P=cf.pal,e=Math.sin(t*3)*1.5*k;
    poly(c,[[x-3*k,y-4*k],[x-27*k,y-15*k+e],[x-6*k,y+5*k]]);fr(c,P.b2,P.rim,1);poly(c,[[x-6*k,y-2*k],[x-20*k,y-10*k+e],[x-7*k,y+2*k]]);c.fillStyle=rgba('#000000',.35);c.fill();
    const g=c.createRadialGradient(x+3*k,y-3*k,1,x,y,12*k);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.ellipse(x+1*k,y,10.5*k,10.5*k,0,0,TAU);fr(c,g,P.rim,1.1);
    poly(c,[[x+6*k,y-4*k],[x+20*k,y+3*k],[x+7*k,y+4*k]]);fr(c,P.b2,P.rim,.9);
    c.fillStyle='#120a06';poly(c,[[x+1*k,y+5.5*k],[x+11*k,y+5*k+A.jaw*2*k],[x+9*k,y+9*k+A.jaw*3*k],[x+3*k,y+8.5*k]]);c.fill();c.fillStyle='#f2e6b8';
    for(let i=0;i<4;i++)poly(c,[[x+3*k+i*2*k,y+5.5*k],[x+4*k+i*2*k,y+7.5*k],[x+5*k+i*2*k,y+5.5*k]]),c.fill();
    c.strokeStyle='#0a0a04';c.lineWidth=1.4*k;c.beginPath();c.moveTo(x+2*k,y-6*k);c.lineTo(x+10*k,y-3.5*k);c.stroke();
    eye(c,x+6.5*k,y-2.2*k,2.6*k,1.6*k,P.eye,.1,t)},
  demon(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k,P=cf.pal;
    hornP(c,x-4*k,y-9*k,x-26*k,y-30*k,x-34*k,y-4*k,4.2*k,'#1a0a08',P.rim);
    limb(c,J.neck,[x-1*k,y+7*k],4.5*k,4.5*k);fr(c,P.b1);
    const g=c.createLinearGradient(x-8*k,0,x+12*k,0);g.addColorStop(0,P.b1);g.addColorStop(1,P.b2);
    c.beginPath();c.moveTo(x-8*k,y-7*k);c.quadraticCurveTo(x+6*k,y-15*k,x+10*k,y-4*k);c.lineTo(x+12*k,y+1*k);c.lineTo(x+10*k,y+3*k);c.lineTo(x+8*k,y+10*k);c.lineTo(x+2*k,y+14*k);c.quadraticCurveTo(x-6*k,y+10*k,x-8*k,y+2*k);c.closePath();fr(c,g,P.rim,1.1);
    c.fillStyle='#0a0303';for(let i=0;i<8;i++){const a=-PI*.95+i*.16;const bx=x-1*k+Math.cos(a)*11*k,by=y-2*k+Math.sin(a)*11*k;poly(c,[[bx-2.5*k,by],[bx+Math.cos(a-.3)*14*k-5*k,by+Math.sin(a-.3)*12*k+5*k],[bx+2.5*k,by]]);c.fill()}
    const gc=c.createLinearGradient(0,y-24*k,0,y-9*k);gc.addColorStop(0,'#fff3c0');gc.addColorStop(1,P.metal2||'#b07a20');
    poly(c,[[x-7*k,y-9*k],[x-6*k,y-17*k],[x-3*k,y-12*k],[x+0*k,y-22*k],[x+3*k,y-12*k],[x+6*k,y-18*k],[x+8*k,y-9*k]]);fr(c,gc,P.rim,.8);glow(c,x,y-14*k,5*k,P.eye,.8);
    hornP(c,x+3*k,y-10*k,x+12*k,y-26*k,x+22*k,y-22*k,2.6*k,'#2a120e',P.rim);
    eye(c,x+7*k,y-1.8*k,2.5*k,1*k,P.eye,-.12,t);c.strokeStyle=rgba(P.rim,.9);c.lineWidth=.9;c.beginPath();c.moveTo(x+5*k,y+6*k);c.lineTo(x+10*k,y+5*k);c.stroke()},
  giant(c,t,m,J,cf,A){const [x,y]=J.hd,k=J.k,P=cf.pal;
    const gi=c.createLinearGradient(0,y-30*k,0,y-8*k);gi.addColorStop(0,'#ffffff');gi.addColorStop(1,'#7fc8ee');
    for(let i=0;i<5;i++){const bx=x-9*k+i*4.5*k,h=(16+(i%2)*9+(i===2?8:0))*k;poly(c,[[bx-2.6*k,y-8*k],[bx+.5*k,y-8*k-h],[bx+2.6*k,y-8*k]]);c.save();c.shadowColor='#bfeaff';c.shadowBlur=10;fr(c,gi,'#ffffff',.6,.8);c.restore()}
    const g=c.createRadialGradient(x+4*k,y-4*k,2,x,y,15*k);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.ellipse(x+2*k,y,13.5*k,13*k,0,0,TAU);fr(c,g,P.rim,1.2);
    const gb=c.createLinearGradient(0,y+4*k,0,y+26*k);gb.addColorStop(0,'#e8fbff');gb.addColorStop(1,'#5fb6e8');
    for(let i=0;i<6;i++){const bx=x-4*k+i*3.2*k,h=(10+((i*5)%4)*3)*k;poly(c,[[bx-2*k,y+5*k],[bx+.8*k,y+5*k+h],[bx+2.2*k,y+5*k]]);fr(c,gb,'#ffffff',.5,.6)}
    c.fillStyle=rgba('#e8fbff',.9);poly(c,[[x+1*k,y-6*k],[x+15*k,y-4*k],[x+14*k,y-2*k],[x+1*k,y-3*k]]);c.fill();
    eye(c,x+9*k,y-1*k,2.6*k,1.1*k,P.eye,0,t);eye(c,x+3*k,y-.5*k,1.6*k,.8*k,P.eye,0,t)},
  ant(c,t,m,J,cf,A){const [x0,y0]=J.hd,k=J.k*(cf.headS||1),P=cf.pal,x=x0+3*k,y=y0;
    c.strokeStyle=P.b2;c.lineWidth=1.3*k;c.lineCap='round';
    for(const s of [0,1]){const sw=Math.sin(t*2.4+s)*3*k;const bx=x+(s?0:-3)*k,by=y-8*k;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx-6*k+sw,by-20*k,bx+12*k+sw,by-26*k+s*4*k);c.stroke();glow(c,bx+12*k+sw,by-26*k+s*4*k,4*k,P.rim,.8)}
    if(cf.crest){c.fillStyle=P.b2;for(let i=0;i<4;i++){poly(c,[[x-6*k+i*2*k,y-6*k],[x-20*k+i*1*k,y-14*k+i*5*k],[x-5*k+i*2*k,y-1*k]]);fr(c,P.b2,P.rim,.7,.7)}}
    c.save();c.translate(x,y);c.rotate(.28);const g=c.createRadialGradient(3*k,-3*k,1,0,0,14*k);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.ellipse(0,0,13.5*k,9.5*k,0,0,TAU);fr(c,g,P.rim,1.2);c.restore();
    const o=.25+A.jaw*.6+Math.sin(t*4)*.06;
    for(const s of [-1,1]){c.save();c.translate(x+10*k,y+6*k);c.rotate(s*o+.25);c.beginPath();c.moveTo(0,-1.5*k);c.quadraticCurveTo(10*k,-3*k*s,14*k,s*2*k);c.quadraticCurveTo(9*k,s*1*k,0,2*k);c.closePath();fr(c,P.b2,P.rim,.9,.9);c.restore()}
    const ge=c.createRadialGradient(x+5*k,y-4*k,0,x+5*k,y-3*k,5*k);ge.addColorStop(0,'#ffffff');ge.addColorStop(.4,P.eye);ge.addColorStop(1,rgba(P.eye,.2));
    glow(c,x+5*k,y-3*k,14*k,P.eye,.7);c.beginPath();c.ellipse(x+5*k,y-3*k,5*k,3.4*k,.3,0,TAU);c.fillStyle=ge;c.fill();
    c.beginPath();c.ellipse(x-1*k,y-4*k,2.4*k,1.8*k,.3,0,TAU);c.fillStyle=rgba(P.eye,.7);c.fill()}
};
/* ---------- serigala ---------- */
function wolf(c,t,m,A,cf){const P=cf.pal,k=cf.k||1,br=Math.sin(t*2.6)*1.2,dx=A.dx*1.3*k,lean=A.lean;
  const S=[20*k+dx,-60*k+br+A.dy],H=[-32*k+dx*.5,-57*k+br*.5+A.dy];
  const g=c.createLinearGradient(0,-90*k,0,0);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);
  const paw=(ft,col,d)=>{c.beginPath();c.ellipse(ft[0]+2.5*k,ft[1]-1.6*k,5*k,2.4*k,0,0,TAU);fr(c,col,P.rim,.8,d)};
  const legF=(sx,fx,col,d)=>{const top=[sx,S[1]+4*k];const [kn,ft]=ik(top,[fx,0],24*k,27*k,1);limb(c,top,kn,8*k,4.5*k);fr(c,col,P.rim,1,d);limb(c,kn,ft,4.5*k,3*k);fr(c,col,P.rim,1,d);paw(ft,col,d)};
  const legB=(hx,fx,col,d)=>{const top=[hx,H[1]+6*k];const [kn,ft]=ik(top,[fx,0],27*k,31*k,-1);limb(c,top,kn,11*k,5*k);fr(c,col,P.rim,1,d);limb(c,kn,ft,4.5*k,3*k);fr(c,col,P.rim,1,d);paw(ft,col,d)};
  legF(S[0]-5*k,S[0]-3*k+dx*.2,P.back,.35);legB(H[0]+5*k,H[0]+3*k,P.back,.35);
  const tl=chain(m,'tail',7,8*k,[H[0]-8*k,H[1]-6*k],-.04*k,-.55-Math.sin(t*2)*.35);c.lineCap='round';
  for(let i=1;i<tl.length;i++){c.strokeStyle=P.b2;c.lineWidth=(11-i)*1.15*k;c.beginPath();c.moveTo(tl[i-1].x,tl[i-1].y);c.lineTo(tl[i].x,tl[i].y);c.stroke()}glow(c,tl[6].x,tl[6].y,8*k,P.rim,.4);
  c.beginPath();c.moveTo(S[0]+8*k,S[1]-14*k);c.quadraticCurveTo((S[0]+H[0])/2,S[1]-8*k,H[0]-2*k,H[1]-10*k);c.quadraticCurveTo(H[0]-17*k,H[1]+2*k,H[0]-4*k,H[1]+15*k);
  c.quadraticCurveTo((S[0]+H[0])/2,S[1]+6*k,S[0]+2*k,S[1]+18*k);c.quadraticCurveTo(S[0]+19*k,S[1]+8*k,S[0]+8*k,S[1]-14*k);fr(c,g,P.rim,1.3);
  for(let i=0;i<9;i++){const q=i/8,x=L(S[0]+6*k,H[0]-2*k,q),y=L(S[1]-14*k,H[1]-10*k,q)-Math.sin(q*PI)*3*k;poly(c,[[x-3*k,y+2*k],[x-7*k,y-6*k-(i%2)*3*k],[x+2*k,y+1*k]]);fr(c,P.b2,P.rim,.7,.7)}
  if(P.metal){const gm=c.createLinearGradient(0,S[1]-14*k,0,S[1]+8*k);gm.addColorStop(0,'#e6ecf5');gm.addColorStop(1,P.metal);c.beginPath();c.ellipse(S[0]+1*k,S[1]-2*k,13*k,9*k,-.2,0,TAU);fr(c,gm,P.rim,1,.8);
    for(let i=0;i<3;i++){const x=L(S[0]-10*k,H[0]+6*k,i/2),y=L(S[1]-10*k,H[1]-8*k,i/2);c.beginPath();c.ellipse(x,y,8*k,4.5*k,-.1,0,TAU);fr(c,gm,P.rim,.8,.7)}}
  legF(S[0]+2*k,S[0]+7*k+dx*.3,g,.9);legB(H[0]-2*k,H[0]-4*k,g,.9);
  const Hd=[S[0]+24*k+A.jaw*6*k,S[1]-16*k+Math.sin(t*1.8)*1.2*k-lean*18*k];
  limb(c,[S[0]+3*k,S[1]-3*k],[Hd[0]-4*k,Hd[1]+2*k],14*k,9*k);fr(c,g,P.rim,1.1);
  c.save();c.translate(...Hd);c.rotate(.08+lean*.4);
  poly(c,[[-7*k,-5*k],[-6*k,-21*k],[1*k,-8*k]]);fr(c,P.b2,P.rim,1);poly(c,[[-1*k,-7*k],[3*k,-20*k],[7*k,-6*k]]);fr(c,P.b2,P.rim,1);
  c.beginPath();c.ellipse(0,0,10*k,8.5*k,0,0,TAU);fr(c,g,P.rim,1.1);
  c.save();c.translate(3*k,3*k);c.rotate(A.jaw*.55+.05);poly(c,[[0,0],[18*k,0],[16*k,4.5*k],[0,6*k]]);fr(c,P.b1,P.rim,.9);c.fillStyle='#f3f3f3';for(const fx of [12*k,16*k])poly(c,[[fx-1.2*k,0],[fx,-3.5*k],[fx+1.2*k,0]]),c.fill();c.restore();
  poly(c,[[4*k,-6*k],[22*k,-2*k],[23*k,1.5*k],[6*k,4*k]]);fr(c,P.b2,P.rim,1);c.beginPath();c.arc(22.5*k,-1.2*k,1.9*k,0,TAU);c.fillStyle='#000';c.fill();
  c.fillStyle='#f3f3f3';for(const fx of [14*k,19*k])poly(c,[[fx-1.2*k,2.5*k],[fx,7*k],[fx+1.2*k,2.5*k]]),c.fill();
  eye(c,8*k,-3.5*k,2.3*k,1*k,P.eye,-.2,t);c.restore();
  m.tip=[Hd[0]+22*k,Hd[1]];
  fxEmit(m,[Hd,S,H,[(S[0]+H[0])/2,S[1]],[S[0],-12*k],[H[0],-12*k]],cf,A)}
/* ---------- ular ---------- */
function snake(c,t,m,A,cf){const P=cf.pal,k=cf.k||1,N=28,pts=[];
  for(let i=0;i<=N;i++){const s=i/N;let x,y;
    if(s<.45){const q=s/.45;x=L(-88,-6,q)*k+Math.sin(q*PI*2+t*1.2)*10*k*(1-q*.3);y=-8*k-Math.sin(q*PI)*4*k}
    else{const q=(s-.45)/.55;x=-6*k+Math.sin(q*PI*1.6+t*1.4)*16*k*(1-q*.5)+q*24*k+A.dx*q*q*1.6*k;y=-8*k-Math.pow(q,1.15)*150*k+A.dy+Math.sin(t*2.2)*2*q*k}
    pts.push([x,y])}
  const rad=i=>{const s=i/N;return (s<.12?L(1.5,12,s/.12):L(12,7,(s-.12)/.88))*k};const Lp=[],Rp=[];
  for(let i=0;i<=N;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(N,i+1)],an=Math.atan2(b[1]-a[1],b[0]-a[0]),r=rad(i);Lp.push([pts[i][0]+Math.cos(an-PI/2)*r,pts[i][1]+Math.sin(an-PI/2)*r]);Rp.push([pts[i][0]+Math.cos(an+PI/2)*r,pts[i][1]+Math.sin(an+PI/2)*r])}
  const g=c.createLinearGradient(-60*k,0,40*k,-150*k);g.addColorStop(0,P.b1);g.addColorStop(1,P.b2);
  c.beginPath();c.moveTo(...Lp[0]);Lp.forEach(p=>c.lineTo(...p));for(let i=N;i>=0;i--)c.lineTo(...Rp[i]);c.closePath();fr(c,g,P.rim,1.3);
  c.strokeStyle=rgba(P.belly,.45);c.lineWidth=.9;for(let i=Math.floor(N*.4);i<N;i++){c.beginPath();c.moveTo(L(Lp[i][0],Rp[i][0],.45),L(Lp[i][1],Rp[i][1],.45));c.lineTo(...Rp[i]);c.stroke()}
  for(let i=3;i<N-1;i+=2)glow(c,pts[i][0],pts[i][1],3.2*k,P.rim,.4);
  const hp=pts[N],pp=pts[N-3],an=Math.atan2(hp[1]-pp[1],hp[0]-pp[0]);
  c.save();c.translate(...pts[N-2]);c.rotate(an+PI/2);const gh=c.createRadialGradient(0,0,2,0,0,20*k);gh.addColorStop(0,P.b2);gh.addColorStop(1,P.b1);
  c.beginPath();c.ellipse(0,6*k,15*k,21*k,0,0,TAU);fr(c,gh,P.rim,1.1);c.strokeStyle=rgba(P.rim,.6);c.lineWidth=1;c.beginPath();c.ellipse(0,6*k,8*k,13*k,0,0,TAU);c.stroke();glow(c,0,2*k,6*k,P.rim,.5);c.restore();
  c.save();c.translate(hp[0],hp[1]);c.rotate(.15+A.lean*.5-A.jaw*.2);
  c.save();c.translate(-4*k,3*k);c.rotate(A.jaw*.7);poly(c,[[0,0],[19*k,0],[16*k,4*k],[0,5*k]]);fr(c,P.b1,P.rim,.9);c.restore();
  poly(c,[[-9*k,-6*k],[14*k,-4.5*k],[21*k,0],[16*k,3*k],[-7*k,4*k]]);fr(c,P.b2,P.rim,1.2);
  c.fillStyle='#f6f6f0';for(const fx of [12*k,16*k]){poly(c,[[fx-1.2*k,2.5*k],[fx,9*k],[fx+1.2*k,2.5*k]]);c.fill()}glow(c,16*k,9*k,3*k,'#7dff5a',.8);
  eye(c,6*k,-2*k,2.4*k,1.3*k,P.eye,-.1,t);c.restore();
  m.tip=[hp[0]+20*k,hp[1]];
  fxEmit(m,[[hp[0]+16*k,hp[1]+9*k],pts[N-6],pts[N-12],pts[8],pts[3]],cf,A)}
/* ---------- aksesoris kepala / wajah / leher ---------- */
function headAcc(c,t,m,J,cf){const A=cf.acc,[x,y]=J.hd,k=J.k*(cf.headS||1),P=cf.pal;if(!A)return;
  if(A.scarf){const n=6,ch=chain(m,'sc',n,9*k,off(J.neck,-3*k,2*k),.28*k,-.5-Math.sin(t*2.1)*.25-Math.max(0,J.lean)*.6);
    c.lineCap='round';c.lineJoin='round';for(let i=1;i<n;i++){c.strokeStyle=A.scarf;c.lineWidth=(7-i*.9)*k;c.beginPath();c.moveTo(ch[i-1].x,ch[i-1].y);c.lineTo(ch[i].x,ch[i].y);c.stroke()}
    c.strokeStyle=rgba(P.rim,.5);c.lineWidth=.8;c.beginPath();c.moveTo(ch[0].x,ch[0].y);for(let i=1;i<n;i++)c.lineTo(ch[i].x,ch[i].y);c.stroke();
    c.beginPath();c.ellipse(J.neck[0]+1*k,J.neck[1]+2*k,8*k,4.5*k,J.lean,0,TAU);fr(c,A.scarf,P.rim,1,.8)}
  if(A.hood){const hc=A.hood;c.beginPath();c.moveTo(x+11*k,y-6*k);c.quadraticCurveTo(x+4*k,y-19*k,x-8*k,y-16*k);c.quadraticCurveTo(x-19*k,y-10*k,x-17*k,y+6*k);
    c.quadraticCurveTo(x-14*k,y+16*k,x-4*k,y+19*k);c.lineTo(x+2*k,y+14*k);c.quadraticCurveTo(x-6*k,y+6*k,x-5*k,y-4*k);c.quadraticCurveTo(x+2*k,y-11*k,x+11*k,y-6*k);c.closePath();
    const g=c.createLinearGradient(x-18*k,y,x+10*k,y);g.addColorStop(0,'#030306');g.addColorStop(1,hc);fr(c,g,P.rim,1.1,.9);
    c.save();c.globalAlpha*=.5;c.fillStyle='#000';c.beginPath();c.moveTo(x+11*k,y-6*k);c.quadraticCurveTo(x+2*k,y-10*k,x-4*k,y-3*k);c.lineTo(x+12*k,y-2*k);c.closePath();c.fill();c.restore()}
  if(A.horns){const hc=A.horns;hornP(c,x-4*k,y-12*k,x-14*k,y-26*k,x-26*k,y-30*k,2.6*k,hc,P.rim);hornP(c,x+3*k,y-13*k,x-2*k,y-28*k,x-12*k,y-36*k,2.4*k,hc,P.rim);glow(c,x-12*k,y-34*k,6*k,P.rim,.5)}
  if(A.crown){const cc=A.crown;c.beginPath();const n=7;for(let i=0;i<=n;i++){const a=-PI*.92+i*(PI*.75/n),r1=13.5*k,r2=(i%2?20:27)*k;const p1=[x-2*k+Math.cos(a)*r1,y-3*k+Math.sin(a)*r1],p2=[x-2*k+Math.cos(a+.05)*r2,y-3*k+Math.sin(a+.05)*r2];if(!i)c.moveTo(...p1);c.lineTo(...p2);c.lineTo(x-2*k+Math.cos(a+PI*.75/n)*r1,y-3*k+Math.sin(a+PI*.75/n)*r1)}c.closePath();
    const g=c.createLinearGradient(0,y-30*k,0,y-10*k);g.addColorStop(0,'#fff2c0');g.addColorStop(.4,cc);g.addColorStop(1,'#1a0d2e');fr(c,g,cc,1,.9);glow(c,x-2*k,y-26*k,10*k,cc,.55+Math.sin(t*3)*.2)}
  if(A.visor){c.save();c.translate(x+6*k,y-1.5*k);c.rotate(-.06);const g=c.createLinearGradient(-8*k,0,8*k,0);g.addColorStop(0,rgba(A.visor,.2));g.addColorStop(.6,A.visor);g.addColorStop(1,'#fff');
    c.beginPath();c.moveTo(-9*k,-2.4*k);c.lineTo(7*k,-3.2*k);c.lineTo(7.5*k,2.2*k);c.lineTo(-9*k,2*k);c.closePath();c.fillStyle=g;c.fill();c.restore();glow(c,x+9*k,y-1.5*k,12*k,A.visor,.7)}
  if(A.mask){const mc=A.mask;c.beginPath();c.moveTo(x+1*k,y+1.5*k);c.lineTo(x+12.5*k,y+1*k);c.lineTo(x+11*k,y+7*k);c.quadraticCurveTo(x+8*k,y+12.5*k,x+3*k,y+12*k);c.quadraticCurveTo(x-1*k,y+8*k,x+1*k,y+1.5*k);c.closePath();
    const g=c.createLinearGradient(x,y,x+12*k,y+12*k);g.addColorStop(0,'#1a0408');g.addColorStop(1,mc);fr(c,g,'#ff6a7a',1,.9);c.fillStyle='#f4e8d8';
    for(let i=0;i<3;i++){const bx=x+(4+i*2.6)*k;poly(c,[[bx,y+6*k],[bx+1.2*k,y+9.5*k],[bx+2.4*k,y+6*k]]);c.fill()}c.strokeStyle=rgba('#ff2a4a',.9);c.lineWidth=.9*k;c.beginPath();c.moveTo(x+3*k,y+3*k);c.lineTo(x+11*k,y+3.4*k);c.stroke()}
  if(A.patch){c.save();c.translate(x+7*k,y-1.3*k);c.strokeStyle=A.patch;c.lineWidth=1.2*k;c.beginPath();c.arc(0,0,3.4*k,0,TAU);c.stroke();c.rotate(t);for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.moveTo(0,-5.5*k);c.lineTo(0,-3.6*k);c.stroke()}c.restore();glow(c,x+7*k,y-1.3*k,10*k,A.patch,.6)}
  if(A.ear){const p=[x-3*k,y+6*k+Math.sin(t*3)*.5*k];c.strokeStyle=A.ear;c.lineWidth=.6*k;c.beginPath();c.moveTo(x-3*k,y+3*k);c.lineTo(...p);c.stroke();c.fillStyle=A.ear;poly(c,[[p[0],p[1]-1*k],[p[0]+1.6*k,p[1]+2*k],[p[0],p[1]+5*k],[p[0]-1.6*k,p[1]+2*k]]);c.fill();glow(c,p[0],p[1]+2*k,7*k,A.ear,.8)}
  if(A.neck){glow(c,J.chest[0]+3*k,J.chest[1]+5*k,9*k,A.neck,.7);c.fillStyle=A.neck;c.beginPath();c.arc(J.chest[0]+3*k,J.chest[1]+5*k,2*k,0,TAU);c.fill()}
}
function orbs(c,t,J,cf){const k=J.k,n=cf.orbs,col=cf.pal.rim;for(let i=0;i<n;i++){const a=t*1.6+i*TAU/n,x=J.chest[0]+Math.cos(a)*30*k,y=J.chest[1]-6*k+Math.sin(a)*10*k;
  c.save();c.globalAlpha*=Math.sin(a)>0?1:.55;c.beginPath();c.arc(x,y,4*k,0,TAU);c.fillStyle='#0b0418';c.fill();c.restore();glow(c,x,y,13*k,col,.75);glow(c,x,y,3*k,'#ffffff',.8)}}
/* ---------- evolusi kelam: berubah wujud ---------- */
function shEvo(D,ev){D=Object.assign({},D);const P=Object.assign({},D.pal);D.pal=P;D.acc=Object.assign({},D.acc||{});
  if(ev>=1){D.paul=D.paul||8;P.eye='#ffffff'}
  if(ev>=2&&!D.cape&&!D.insect){D.cape='#120a22';D.cape2='#050308';D.capeLen=110;D.tatter=true}
  if(ev>=2&&D.head==='helm'&&!D.plume)D.plume='#4a2a9a';
  if(ev>=3){D.k=(D.k||1)*1.07;D.h=D.h*1.07;D.paulSpike=true;if(!D.insect&&!D.claws)D.armor=true;P.rim='#a77bff';P.metal2='#3d2a78'}
  if(ev>=4){D.acc.horns='#140a26';D.core=D.core||'#b48cff';D.orbs=2}
  if(ev>=5){if(!D.wings)D.wings='shadow';P.rim='#c9a0ff';D.capeRim='#ffcc33';D.acc.crown='#ffcc33';D.belt='#3a2a08';D.k*=1.04;D.h*=1.04;D.w=Math.max(D.w,220)}
  return D}
/* ---------- pet ---------- */
function wisp(c,t,m,A,cf){const k=cf.k||1,P=cf.pal,ev=cf.evo||0,y=-60*k+Math.sin(t*2.4)*6*k+(A.dy||0),x=(A.dx||0)*k;
  for(let i=0;i<6;i++){const q=i/6;glow(c,x-14*k*q-Math.sin(t*5+q*6)*4*k,y+8*k*q,(16-q*10)*k,P.rim,.5-q*.07)}
  if(ev>=1){c.save();c.translate(x,y);c.rotate(t*1.2);c.strokeStyle=rgba(P.rim,.8);c.lineWidth=1.2;c.setLineDash([4,5]);c.beginPath();c.ellipse(0,0,24*k,8*k,.3,0,TAU);c.stroke();c.restore()}
  if(ev>=2)for(let i=0;i<3;i++){const a=t*2.2+i*TAU/3;glow(c,x+Math.cos(a)*26*k,y+Math.sin(a)*9*k,7*k,P.metal||'#fff',.9)}
  if(ev>=3){c.save();c.translate(x,y-16*k);c.fillStyle=rgba('#ffcc33',.9);for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.38,r=(i%2?7:11)*k;poly(c,[[Math.cos(a-.1)*4*k,Math.sin(a-.1)*4*k],[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a+.1)*4*k,Math.sin(a+.1)*4*k]]);c.fill()}c.restore();glow(c,x,y-22*k,12*k,'#ffcc33',.6)}
  const g=c.createRadialGradient(x-3*k,y-3*k,1,x,y,13*k);g.addColorStop(0,'#ffffff');g.addColorStop(.35,P.b2);g.addColorStop(1,P.b1);c.beginPath();c.arc(x,y,12*k,0,TAU);fr(c,g,P.rim,1.4,1);
  glow(c,x,y,30*k,P.rim,.55+Math.sin(t*4)*.15);const bl=Math.sin(t*1.3)>.97?.2:1;c.fillStyle='#0a0414';c.beginPath();c.ellipse(x+3*k,y-1*k,1.8*k,2.6*k*bl,0,0,TAU);c.ellipse(x+8*k,y-1*k,1.6*k,2.4*k*bl,0,0,TAU);c.fill();
  m.tip=[x+12*k,y];if(Math.random()<.4)emit(m,x+rnd(-8,8)*k,y+rnd(-8,8)*k,{col:P.rim,r:rnd(2,4)*k,vy:rnd(-1,-.2),vx:rnd(-1.2,-.3),d:.03,a0:.8})}
function drake(c,t,m,A,cf){const k=cf.k||1,P=cf.pal,ev=cf.evo||0,fl=Math.sin(t*5)*.5,y0=-70*k+Math.sin(t*2.5)*5*k+(A.dy||0),x0=(A.dx||0)*k;
  const J={sB:[x0-6*k,y0-6*k],k:k*.85,lean:0};c.save();c.translate(0,0);
  const wingC=cf.wingCol||P.b2;c.save();c.translate(x0-6*k,y0-6*k);c.rotate(-.3-fl*.5);c.beginPath();c.moveTo(0,0);c.lineTo(-30*k,-46*k);c.quadraticCurveTo(-40*k,-20*k,-56*k,-12*k);c.quadraticCurveTo(-34*k,-6*k,-40*k,8*k);c.quadraticCurveTo(-20*k,2*k,0,8*k);c.closePath();
  const g=c.createLinearGradient(0,0,-50*k,-30*k);g.addColorStop(0,wingC);g.addColorStop(1,rgba(wingC,.5));fr(c,g,P.rim,1.1,.9);c.strokeStyle=rgba(P.rim,.6);c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(-30*k,-46*k);c.moveTo(-30*k,-46*k);c.lineTo(-40*k,8*k);c.moveTo(-30*k,-46*k);c.lineTo(-56*k,-12*k);c.stroke();c.restore();
  const tail=[];for(let i=0;i<=8;i++){const q=i/8;tail.push([x0-14*k-q*44*k,y0+4*k+Math.sin(t*3-q*4)*6*k*q+q*10*k])}
  c.beginPath();c.moveTo(tail[0][0],tail[0][1]-6*k);for(const p of tail)c.lineTo(p[0],p[1]-6*k*(1-tail.indexOf(p)/9));for(let i=tail.length-1;i>=0;i--)c.lineTo(tail[i][0],tail[i][1]+5*k*(1-i/9));c.closePath();
  const bg=c.createLinearGradient(0,y0-20*k,0,y0+20*k);bg.addColorStop(0,P.b2);bg.addColorStop(1,P.b1);fr(c,bg,P.rim,1,.8);
  c.beginPath();c.ellipse(x0,y0,20*k,11*k,-.15,0,TAU);fr(c,bg,P.rim,1.2,.9);
  if(ev>=2){c.fillStyle=P.metal||P.b2;for(let i=0;i<4;i++){const px=x0-12*k+i*7*k;poly(c,[[px-3*k,y0-9*k],[px,y0-17*k-i*k],[px+3*k,y0-9*k]]);fr(c,P.metal||P.b2,P.rim,.8)}}
  const nk=[x0+16*k,y0-6*k],hd=[x0+30*k,y0-20*k+Math.sin(t*2)*2*k];limb(c,nk,hd,7*k,6*k);fr(c,bg,P.rim,1,.8);
  c.beginPath();c.moveTo(hd[0]-6*k,hd[1]-6*k);c.quadraticCurveTo(hd[0]+8*k,hd[1]-9*k,hd[0]+18*k,hd[1]+1*k);c.lineTo(hd[0]+16*k,hd[1]+5*k);c.quadraticCurveTo(hd[0]+4*k,hd[1]+8*k,hd[0]-6*k,hd[1]+5*k);c.closePath();fr(c,bg,P.rim,1.1,.9);
  if(ev>=1){hornP(c,hd[0]-3*k,hd[1]-5*k,hd[0]-10*k,hd[1]-14*k,hd[0]-18*k,hd[1]-15*k,2*k,P.metal||'#cfc',P.rim);hornP(c,hd[0]+1*k,hd[1]-6*k,hd[0]-3*k,hd[1]-16*k,hd[0]-10*k,hd[1]-20*k,1.8*k,P.metal||'#cfc',P.rim)}
  if(ev>=3){glow(c,hd[0]-8*k,hd[1]-18*k,10*k,'#ffcc33',.7)}
  eye(c,hd[0]+6*k,hd[1]-1*k,1.6*k,.8*k,P.eye,-.1,t,.5);
  if(ev>=2&&Math.random()<.5)emit(m,hd[0]+18*k,hd[1]+2*k,{col:P.rim,r:rnd(2,5)*k,vx:rnd(.6,1.6),vy:rnd(-.4,.4),d:.04,a0:.8});
  c.save();c.translate(x0+4*k,y0-6*k);c.rotate(-.1+fl*.6);c.beginPath();c.moveTo(0,0);c.lineTo(-24*k,-40*k);c.quadraticCurveTo(-30*k,-16*k,-44*k,-8*k);c.quadraticCurveTo(-26*k,-2*k,-30*k,10*k);c.quadraticCurveTo(-14*k,4*k,0,8*k);c.closePath();fr(c,g,P.rim,1.1,.9);c.restore();
  c.restore();m.tip=[hd[0]+18*k,hd[1]]}

/* ---------- daftar karakter ---------- */
const SHP={b1:'#06040c',b2:'#231a3c',metal:'#17112a',metal2:'#30265a',rim:'#8a5cff',eye:'#d9c6ff',back:'#040209'};
const H=human;
/* ---------- tampilan depan (avatar menghadap layar) ---------- */
function feye(c,x,y,col,s,t,g,ev){const fl=.88+Math.sin(t*6+x)*.1;
  c.save();c.translate(x,y);
  /* aura lembut */
  c.save();c.globalCompositeOperation='lighter';glow(c,0,0,6*g,col,.14*fl);glow(c,s*.6,-.2,3*g,col,.32*fl);
  /* jejak api ungu: melengkung ke atas-luar */
  c.restore();c.save();
  const L=(5+ev*1.8)*g*fl,w1=Math.sin(t*5+x)*1.2;
  for(let j=0;j<2;j++){const gr=c.createLinearGradient(s*3,0,s*(3+L*.8),-L*.95);gr.addColorStop(0,rgba(col,j?.45:.85));gr.addColorStop(1,rgba(col,0));c.fillStyle=gr;
    c.beginPath();c.moveTo(s*2.6,-.9);c.quadraticCurveTo(s*(3+L*.35),-L*.25+w1*.4-j,s*(3+L*.8),-L*.95+w1-j*1.5);c.quadraticCurveTo(s*(3+L*.45),.2-j*.5,s*2.6,.5);c.closePath();c.fill()}
  c.restore();
  /* bentuk mata almond tajam */
  const ex=3.3,top=-1.55,bot=1.05;
  const shape=()=>{c.beginPath();c.moveTo(-s*ex*.9,.35);c.quadraticCurveTo(-s*ex*.2,top-.35,s*ex,top+.55);c.quadraticCurveTo(s*ex*.3,bot+.35,-s*ex*.9,.35);c.closePath()};
  shape();c.fillStyle='#14061f';c.fill();
  c.save();shape();c.clip();
  const ix=s*.35,iy=-.15;const ig=c.createRadialGradient(ix,iy,.05,ix,iy,1.95);ig.addColorStop(0,'#ffffff');ig.addColorStop(.28,'#f3e2ff');ig.addColorStop(.6,col);ig.addColorStop(1,mixC(col,'#1a0530',.6));
  c.fillStyle=ig;c.beginPath();c.arc(ix,iy,1.95,0,TAU);c.fill();
  c.fillStyle='rgba(10,0,20,.55)';c.fillRect(-ex,top-1,ex*2,.75);/* kelam kelopak */
  c.restore();
  c.beginPath();c.ellipse(ix,iy,.32,.75,0,0,TAU);c.fillStyle='rgba(255,255,255,.95)';c.fill();
  /* garis kelopak atas tebal + ekor */
  c.strokeStyle='#05030a';c.lineCap='round';c.lineWidth=.85;c.beginPath();c.moveTo(-s*ex*.95,.25);c.quadraticCurveTo(-s*ex*.2,top-.45,s*ex*1.12,top+.35);c.stroke();
  c.lineWidth=.3;c.strokeStyle='rgba(60,30,70,.45)';c.beginPath();c.moveTo(-s*ex*.3,bot+.1);c.quadraticCurveTo(s*ex*.3,bot+.35,s*ex*.8,.3);c.stroke();
  c.restore()}
function jwHair(c,hy,hc,rim,t,hb){const sw=Math.sin(t*1.3)*.5;
  const hl=mixC(hc,'#4a5a9a',.4),dk='#010103';
  const lock=(x0,y0,x1,y1,tx,ty,bend,col,a)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+tx)/2+bend,(y0+ty)/2-Math.abs(bend)*.3,tx,ty);c.quadraticCurveTo((x1+tx)/2+bend*.6,(y1+ty)/2,x1,y1);c.closePath();
    const g=c.createLinearGradient(x0,y0,tx,ty);g.addColorStop(0,col||hc);g.addColorStop(1,dk);fr(c,g,rim,.5,a==null?.45:a)};
  /* massa belakang besar */
  c.beginPath();c.moveTo(-12,hy+6);c.quadraticCurveTo(-16,hy-4,-14,hy-13);c.quadraticCurveTo(-10,hy-23,0,hy-23.5);c.quadraticCurveTo(10.5,hy-23,14.5,hy-13);c.quadraticCurveTo(16.5,hy-4,12.5,hy+6);
  c.lineTo(10.6,hy-3);c.quadraticCurveTo(10,hy-13.5,0,hy-14);c.quadraticCurveTo(-10,hy-13.5,-10.6,hy-3);c.closePath();
  {const g=c.createLinearGradient(0,hy-24,0,hy+6);g.addColorStop(0,hl);g.addColorStop(.4,hc);g.addColorStop(1,dk);fr(c,g,rim,1,.7)}
  /* jambul atas berantakan, condong ke kanan */
  const T=[[-13,hy-11,-9,hy-18,-16.5+sw,hy-18.5,-1.5],[-9.5,hy-18,-3,hy-21.5,-10+sw,hy-26,-2],[-4,hy-21,2.5,hy-22.5,-1.5+sw,hy-27.5,-1.5],[1.5,hy-22,7.5,hy-20,7+sw,hy-26.5,1.5],[6,hy-20.5,11.5,hy-15,13.5+sw,hy-22.5,2],[10,hy-16.5,13.8,hy-9,17+sw,hy-15,1.5]];
  for(const [a,b,d,e,f,g2,bd] of T)lock(a,b,d,e,f,g2+hb*.4,bd,hl,.22);
  /* helai samping turun nutup telinga, ujung runcing keluar */
  for(const s of [-1,1]){lock(s*10.2,hy-9,s*13.8,hy-6,s*14.2,hy+7+hb*.3,s*1.4,hc,.25);lock(s*9.8,hy-5,s*12.6,hy-2,s*11.4,hy+9+hb*.3,s*.6,hc,.22);lock(s*12.5,hy-11,s*15,hy-5,s*17,hy+2,s*1.5,hc,.22)}
  /* poni: helai besar jatuh ke dahi, ada satu helai di antara mata */
  const BG=[[ 11,hy-15, 7,hy-17.5, 11.4,hy-4, 1.4],[ 7.5,hy-18, 3,hy-19, 6.8,hy-6.8, 1],[ 3.2,hy-19,-1.2,hy-19.2, .8,hy-2.6,-.5],[-.8,hy-19,-5,hy-18.5,-4.4,hy-6.6,-1],[-4.6,hy-18.5,-8.6,hy-17,-8.6,hy-5.4,-1.2],[-8.2,hy-17,-11.8,hy-13.5,-12.2,hy-2.5,-1]];
  for(let i=0;i<BG.length;i++){const [a,b,d,e,f,g2,bd]=BG[i];lock(a,b,d,e,f+sw*.5,g2+hb*(i%2?.3:.5),bd,hc,.3)}
  /* helai kecil di sela */
  for(const [a,b,f,g2] of [[5,hy-16,4,hy-8],[-2.6,hy-17,-2,hy-8.5],[9.4,hy-14,9.6,hy-7.5]])lock(a-1.6,b,a+1.6,b,f,g2+hb*.6,0,hc,.4);
  /* kilau biru-ungu */
  c.save();c.globalAlpha=.4;c.strokeStyle=mixC(hc,'#7a8cff',.55);c.lineWidth=.6;c.lineCap='round';
  for(const [a,b,d,e] of [[-7,hy-19,-9,hy-10],[-2,hy-20.5,-1,hy-11],[3.5,hy-20,5,hy-11],[8.5,hy-17.5,10,hy-9]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+d)/2+1,(b+e)/2,d,e);c.stroke()}
  c.restore()}

function mixC(a,b,u){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*u).toString(16).padStart(2,'0')).join('')}
function FRONT(c,t,m,A,cf){const P=cf.pal,acc=cf.acc||{},ev=cf.evo!=null?cf.evo:0;m.tip=null;
  const br=Math.sin(t*2)*1.3,q=Math.max(A.jaw||0,A.cast||0),sw=Math.sin(t*1.2);
  const Y=v=>v+br*(v<-90?.5:.15)+(A.dy||0)*.3;
  const hip=Y(-96),sh=Y(-150),nk=Y(-158),hy=Y(-177)+q*-2;
  const skin=P.skin||'#e6cbb8',skin2=P.skin2||'#a88a78',coatC=P.b2,shirt='#07080d',pant='#0a0c14',boot=cf.boot||'#06070b',glove=cf.glove||null,rim=P.rim;
  const side=s=>s; // -1 kiri, 1 kanan
  /* sayap kelam */
  if(cf.wings==='shadow'){c.save();for(const s of [-1,1]){for(let i=0;i<6;i++){const a=-.35-i*.2+Math.sin(t*1.4+i*.6)*.05,L=95-i*9;
      const bx=s*10,by=sh+12,tx=bx+s*Math.cos(a)*L,ty=by+Math.sin(a)*L*1.05-10;c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+s*L*.45,by-L*.55,tx,ty);c.quadraticCurveTo(bx+s*L*.5,by-L*.15+i*3,bx,by+12);c.closePath();
      const g=c.createLinearGradient(bx,by,tx,ty);g.addColorStop(0,'#05020a');g.addColorStop(1,rgba(rim,.55));fr(c,g,rim,1,.9)}
    glow(c,s*70,sh-40,40,rim,.25)}c.restore()}
  /* jubah */
  if(cf.cape){const cw=cf.capeLen||120,bot=Y(-150+cw*1.05),pts=[];for(let i=0;i<=10;i++){const u=i/10,x=L(-42,42,u),y=bot+Math.sin(t*2.2+u*7)*4+Math.abs(u-.5)*-14;pts.push([x+Math.sin(t*1.5+u*4)*2,y])}
    c.beginPath();c.moveTo(-22,sh+2);c.quadraticCurveTo(-36,sh+40,pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(cf.tatter&&i%2)c.lineTo((a[0]+b[0])/2,(a[1]+b[1])/2-9);c.lineTo(b[0],b[1])}
    c.quadraticCurveTo(36,sh+40,22,sh+2);c.closePath();const g=c.createLinearGradient(0,sh,0,bot);g.addColorStop(0,cf.cape);g.addColorStop(1,cf.cape2||'#000');fr(c,g,cf.capeRim||rim,1.6,1)}
  /* kaki */
  for(const s of [-1,1]){const h=[s*8,hip+4],kn=[s*10.5,Y(-50)],an=[s*13,-9];limb(c,h,kn,8,6.2);fr(c,pant,rim,1,.5);limb(c,kn,an,6.2,4.6);fr(c,pant,rim,1,.5);
    c.beginPath();c.moveTo(an[0]-s*5.5,-20);c.lineTo(an[0]+s*6,-20);c.quadraticCurveTo(an[0]+s*10,-4,an[0]+s*9,0);c.lineTo(an[0]-s*6.5,0);c.closePath();fr(c,boot,rim,1,.7)}
  /* torso & kemeja */
  c.beginPath();c.moveTo(-23,sh);c.quadraticCurveTo(-25,sh+26,-14,hip);c.lineTo(14,hip);c.quadraticCurveTo(25,sh+26,23,sh);c.quadraticCurveTo(0,sh-5,-23,sh);c.closePath();
  {const g=c.createLinearGradient(0,sh,0,hip);g.addColorStop(0,'#141826');g.addColorStop(1,shirt);fr(c,g,rim,1,.4)}
  if(cf.armor){c.beginPath();c.moveTo(-15,sh+6);c.lineTo(15,sh+6);c.lineTo(12,sh+32);c.lineTo(0,sh+40);c.lineTo(-12,sh+32);c.closePath();const g=c.createLinearGradient(0,sh,0,sh+40);g.addColorStop(0,P.metal2||'#2a3048');g.addColorStop(1,P.metal||'#151827');fr(c,g,rim,1.1,.9);
    c.strokeStyle=rgba(rim,.5);c.lineWidth=.8;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-9+i,sh+44+i*8);c.lineTo(9-i,sh+44+i*8);c.stroke()}}
  /* mantel */
  const hem=Y(cf.coat?-52:-90);
  for(const s of [-1,1]){const sx=s*Math.sin(t*1.1+s)*1.6;c.beginPath();c.moveTo(s*7,nk+4);c.lineTo(s*25,sh-1);c.quadraticCurveTo(s*28,sh+30,s*(cf.coat?27:22)+sx,hem);c.lineTo(s*(cf.coat?12:14)+sx*.5,hem+(cf.coat?4:0));
    c.quadraticCurveTo(s*13,hip-6,s*(cf.armor?15:10),sh+14);c.quadraticCurveTo(s*9,sh+4,s*7,nk+4);c.closePath();const g=c.createLinearGradient(s*25,sh,s*8,sh);g.addColorStop(0,'#05060a');g.addColorStop(1,coatC);fr(c,g,rim,1.2,.8);
    c.beginPath();c.moveTo(s*7,nk+2);c.lineTo(s*15,nk-5);c.lineTo(s*19,sh+6);c.lineTo(s*11,sh+12);c.closePath();fr(c,coatC,rim,1,.9)}
  c.fillStyle=cf.belt||'#0d0f16';c.fillRect(-14,hip-5,28,5.5);c.fillStyle=rgba(rim,.8);c.fillRect(-3,hip-5,6,5.5);
  if(cf.core){glow(c,0,sh+20,22+Math.sin(t*4)*3,cf.core,.9);c.fillStyle='#fff';c.beginPath();c.arc(0,sh+20,2.6,0,TAU);c.fill()}
  /* lengan + senjata */
  const lens={dagger:34,sword:58,great:80,axe:56,club:46,staff:84,spear:90,scepter:58,claws:0,icecl:56},we=cf.wEvo||0;
  for(const s of [-1,1]){const S0=[s*23,sh+3],idle=[s*33,Y(-88)],pose=[-s*12,sh+8],W=[L(idle[0],pose[0],q),L(idle[1],pose[1],q)];
    const E=[L(s*31,s*30,q),L(Y(-118),sh+30,q)];
    limb(c,S0,E,6.4,5.4);fr(c,coatC,rim,1.1,.8);limb(c,E,W,5.4,4.4);fr(c,coatC,rim,1.1,.8);
    const has=s===1?true:!!cf.weaponB,type=s===1?(cf.weapon||'dagger'):(cf.weaponB||'dagger');
    if(has&&lens[type]){const ang=L(Math.PI/2-s*.42,-Math.PI/2-s*.8,q),len=lens[type]*(1+we*.08),col=cf.blade||rim;c.save();c.translate(W[0],W[1]);c.rotate(ang);
      c.fillStyle='#111';c.fillRect(-9,-1.8,9,3.6);c.fillStyle=rgba(col,.9);c.fillRect(-1,-4,2.4,8);
      const g=c.createLinearGradient(0,-3,0,3);g.addColorStop(0,'#fff');g.addColorStop(.5,col);g.addColorStop(1,rgba(col,.5));c.beginPath();c.moveTo(1,-2.8);c.lineTo(len-7,-2);c.lineTo(len,0);c.lineTo(len-7,2);c.lineTo(1,2.8);c.closePath();
      if(window.GFX&&GFX.fastGlow){c.save();c.strokeStyle=rgba(col,.45);c.lineWidth=4.5;c.stroke();c.restore();fr(c,g,'#fff',.5,.6);c.restore();}else{c.save();c.shadowColor=col;c.shadowBlur=12*(m.sc||1)*(1+we*.5);fr(c,g,'#fff',.5,.6);c.restore();c.restore();}
      if(we>=1&&Math.random()<.2*we){const u=Math.random();emit(m,W[0]+Math.cos(ang)*len*u,W[1]+Math.sin(ang)*len*u,{col:we>=4?'#ffd36a':col,r:rnd(1.5,3.2),vy:rnd(-1.4,-.4),d:rnd(.03,.05),a0:.9})}}
    c.beginPath();c.arc(W[0],W[1],4.6,0,TAU);fr(c,glove||skin,rim,1,.6)}
  /* pelindung bahu */
  if(cf.paul)for(const s of [-1,1]){const r=cf.paul*1.25;c.beginPath();c.ellipse(s*24,sh+2,r,r*.72,s*.25,0,TAU);const g=c.createLinearGradient(0,sh-r,0,sh+r);g.addColorStop(0,P.metal2||'#2a3048');g.addColorStop(1,P.metal||'#151827');fr(c,g,rim,1.1,.9);
    if(cf.paulSpike){for(let i=0;i<3;i++){const bx=s*(18+i*5.5);poly(c,[[bx-2.2,sh-r*.5],[bx+s*3,sh-r*.5-9-i*2],[bx+2.2,sh-r*.4]]);fr(c,P.metal2||'#2a3048',rim,.8,.9)}}}
  /* leher & kepala */
  c.fillStyle=skin2;c.fillRect(-4.5,nk-8,9,11);
  if(acc.scarf){c.save();c.lineCap='round';for(const s of [-1,1]){c.strokeStyle=acc.scarf;c.lineWidth=5;c.beginPath();c.moveTo(s*3,nk+2);c.quadraticCurveTo(s*14,nk+18,s*(20+Math.sin(t*2+s)*4),nk+38);c.stroke()}c.restore();c.beginPath();c.ellipse(0,nk,13,5.5,0,0,TAU);fr(c,acc.scarf,rim,1,.8)}
  if(acc.hood){c.beginPath();c.ellipse(0,hy+1,17,19,0,0,TAU);const g=c.createRadialGradient(0,hy,4,0,hy,19);g.addColorStop(0,'#000');g.addColorStop(1,acc.hood);fr(c,g,rim,1.1,.9)}
  const hc=P.hair||'#05060a',hs=cf.hairStyle||0;
  if(hs===3){c.beginPath();c.moveTo(-12,hy-6);c.quadraticCurveTo(-17,hy+12,-15,hy+28+Math.sin(t*1.6)*1.5);c.lineTo(15,hy+28+Math.sin(t*1.6+1)*1.5);c.quadraticCurveTo(17,hy+12,12,hy-6);c.closePath();fr(c,hc,rim,1,.6)}
  c.beginPath();c.moveTo(-10.5,hy-4);c.quadraticCurveTo(-11,hy+8,-6,hy+12);c.quadraticCurveTo(0,hy+16.5,6,hy+12);c.quadraticCurveTo(11,hy+8,10.5,hy-4);c.quadraticCurveTo(10,hy-15,0,hy-15);c.quadraticCurveTo(-10,hy-15,-10.5,hy-4);c.closePath();
  {const g=c.createLinearGradient(-10,0,10,0);g.addColorStop(0,skin2);g.addColorStop(.35,skin);g.addColorStop(.7,skin);g.addColorStop(1,skin2);fr(c,g,rim,.9,.5)}
  c.fillStyle=skin2;for(const s of [-1,1]){c.beginPath();c.ellipse(s*11,hy+1,2,3.4,0,0,TAU);c.fill()}
  /* mata menyala */
  const eg=1+q*.6+(ev>=2?.3:0);for(const s of [-1,1]){c.strokeStyle='#0a0a10';c.lineWidth=1.3;c.beginPath();c.moveTo(s*2,hy-4.2+q*.4);c.lineTo(s*8,hy-5.6);c.stroke();feye(c,s*4.6,hy-1.6,P.eye,s,t,eg,ev)}
  c.strokeStyle=rgba(skin2,.9);c.lineWidth=.8;c.beginPath();c.moveTo(0,hy+1);c.lineTo(-.8,hy+5);c.lineTo(.6,hy+5.4);c.stroke();c.beginPath();c.moveTo(-2.6,hy+9);c.quadraticCurveTo(0,hy+9.6-q,2.6,hy+9);c.stroke();
  if(acc.mask){c.beginPath();c.moveTo(-10,hy+2);c.lineTo(10,hy+2);c.lineTo(8,hy+11);c.quadraticCurveTo(0,hy+17,-8,hy+11);c.closePath();const g=c.createLinearGradient(0,hy,0,hy+16);g.addColorStop(0,'#1a0408');g.addColorStop(1,acc.mask);fr(c,g,'#ff6a7a',1,.9);
    c.fillStyle='#f4e8d8';for(let i=-2;i<=2;i++){poly(c,[[i*3-1.2,hy+7],[i*3,hy+10.5],[i*3+1.2,hy+7]]);c.fill()}}
  /* rambut */
  const hb=Math.sin(t*1.7)*.8;c.beginPath();c.moveTo(-12,hy-1);c.quadraticCurveTo(-14,hy-17,0,hy-19);c.quadraticCurveTo(14,hy-17,12,hy-1);
  if(hs===2){c.lineTo(9,hy-9);c.lineTo(-9,hy-9)}
  else if(hs===1){c.lineTo(9,hy-6);c.quadraticCurveTo(2,hy-9,-8,hy-2);c.lineTo(-10,hy-8)}
  else{c.lineTo(12,hy-1)}
  c.closePath();if(hs!==0){const g=c.createLinearGradient(0,hy-19,0,hy);g.addColorStop(0,hc);g.addColorStop(1,'#000');fr(c,g,rim,1,.8)}
  if(hs===0)jwHair(c,hy,hc,rim,t,hb);
  if(hs===3){for(const s of [-1,1])for(let i=0;i<3;i++){poly(c,[[s*(6+i*2),hy-15+i*3],[s*(16+i*2.5),hy-20+i*6+hb],[s*(9+i*2),hy-10+i*3]]);fr(c,hc,rim,.8,.8)}
    for(let i=0;i<3;i++){poly(c,[[-6+i*5,hy-17],[-3+i*5+hb,hy-25-i%2*3],[0+i*5,hy-17]]);fr(c,hc,rim,.8,.8)}}
  /* aksesoris */
  if(acc.horns)for(const s of [-1,1]){hornP(c,s*6,hy-12,s*14,hy-26,s*20,hy-34,2.4,acc.horns,rim);glow(c,s*20,hy-33,6,rim,.5)}
  if(acc.crown){const cc=acc.crown;c.beginPath();c.moveTo(-11,hy-15);for(let i=0;i<=6;i++){const x=-11+i*22/6;c.lineTo(x,hy-(i%2?21:29)-(i===3?4:0))}c.lineTo(11,hy-15);c.closePath();const g=c.createLinearGradient(0,hy-32,0,hy-15);g.addColorStop(0,'#fff2c0');g.addColorStop(.45,cc);g.addColorStop(1,'#1a0d2e');fr(c,g,cc,1,.9);glow(c,0,hy-27,12,cc,.55+Math.sin(t*3)*.2)}
  if(acc.visor){const g=c.createLinearGradient(-12,0,12,0);g.addColorStop(0,rgba(acc.visor,.4));g.addColorStop(.5,acc.visor);g.addColorStop(1,rgba(acc.visor,.4));c.fillStyle=g;c.beginPath();c.moveTo(-12,hy-5);c.lineTo(12,hy-5);c.lineTo(11,hy+1);c.lineTo(-11,hy+1);c.closePath();c.fill();glow(c,0,hy-2,16,acc.visor,.6)}
  if(acc.patch){c.save();c.translate(4.6,hy-1.6);c.strokeStyle=acc.patch;c.lineWidth=1.1;c.beginPath();c.arc(0,0,3.6,0,TAU);c.stroke();c.rotate(t);for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.moveTo(0,-5.6);c.lineTo(0,-3.8);c.stroke()}c.restore();glow(c,4.6,hy-1.6,10,acc.patch,.6)}
  if(acc.ear)for(const s of [-1,1]){const p=[s*11.5,hy+6+Math.sin(t*3+s)*.5];c.fillStyle=acc.ear;poly(c,[[p[0],p[1]-1],[p[0]+1.5,p[1]+2],[p[0],p[1]+5],[p[0]-1.5,p[1]+2]]);c.fill();glow(c,p[0],p[1]+2,7,acc.ear,.8)}
  if(acc.neck){glow(c,0,sh+8,10,acc.neck,.8);c.fillStyle=acc.neck;c.beginPath();c.arc(0,sh+8,2.2,0,TAU);c.fill()}
  /* orb */
  if(cf.orbs)for(let i=0;i<cf.orbs;i++){const a=t*1.5+i*TAU/cf.orbs,x=Math.cos(a)*40,y=sh+16+Math.sin(a)*9;glow(c,x,y,14,rim,.7);c.fillStyle='#fff';c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill()}
  /* aura */
  if(cf.fx){const n=cf.fx==='shadow'?2:1;for(let i=0;i<n;i++)if(Math.random()<.45){const x=rnd(-30,30),y=rnd(-150,-5);emit(m,x,y,cf.fx==='shadow'?{col:Math.random()<.5?'#5a2a9a':rim,r:rnd(4,9),vy:rnd(-1.3,-.4),vx:rnd(-.3,.3),d:rnd(.012,.02),a0:.55}:{col:rim,r:rnd(2,5),vy:rnd(-1.2,-.5),d:rnd(.015,.03),a0:.7})}}
  if(q>.5&&Math.random()<.5)emit(m,rnd(-20,20),sh+rnd(0,20),{col:cf.blade||rim,r:rnd(2,4),vy:rnd(-2,-1),d:.04})}

const DEFS={
  player(o){o=o||{};const S=typeof ST!=='undefined'?ST:null,av=(S&&S.av)||{},eq=(S&&S.eq)||{},th=(S&&S.set.theme)||'#3fb6ff',pv=o.evo!=null?o.evo:(S&&S.pevo)||0,wid=eq.weapon,
      we=o.wevo!=null?o.wevo:(wid&&S.wevo&&S.wevo[wid])||0,IT=typeof ITEMS!=='undefined'?ITEMS:{};
    const STG=[{rim:'#7d93b0',eye:'#2fe0b8',lean:.17,stance:1.12,fx:null},
      {rim:th,eye:'#7fffe0',lean:.1,stance:1.35,fx:'aura',coat:true,eye:'#2fe0b8'},
      {rim:'#7f7dff',eye:'#34f0c8',lean:.08,stance:1.4,fx:'shadow',coat:true,orbs:3},
      {rim:'#9b6bff',eye:'#34f0c8',lean:.06,stance:1.45,fx:'shadow',coat:true,cape:'#120a22',armor:true,paul:7,orbs:2},
      {rim:'#b56bff',eye:'#5dffd8',lean:.04,stance:1.5,fx:'shadow',coat:true,cape:'#0d0618',armor:true,paul:9,paulSpike:true,wings:'shadow',crown:'#ffcc33',capeRim:'#ffcc33',capeLen:140,core:'#c58bff'}][Math.min(4,pv)];
    const rim=av.aura&&av.aura!=='auto'?av.aura:STG.rim,eyeC=av.eye&&av.eye!=='auto'?av.eye:STG.eye;
    const bc=['#d5dde6','#6fd0ff',wid&&IT[wid]?RC[IT[wid].r]:'#9fe4ff','#ff5a3a','#b26bff'][Math.min(4,we)];
    const skin=av.skin||'#e6cbb8',dk=h=>{const n=parseInt(h.slice(1),16);return '#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*.62).toString(16).padStart(2,'0')).join('')};
    const D={h:205,w:pv>=4?205:150,ground:'circle',gw:44,draw:H,head:'hunter',hairStyle:av.hair||0,hairL:[1,1,.6,1.15][av.hair||0],belt:pv>=4?'#3a2a08':'#0d0f16',
      weapon:wid&&IT[wid]&&IT[wid].wt||'dagger',weaponB:(eq.off||pv>=1)?'dagger':null,wEvo:we,wOff:.25,wOffB:2.85,handF:[24,30],handB:[-16,38],hipH:85,blade:bc,cape2:'#050308',tatter:true,capeLen:STG.capeLen||115,bloom:14+pv*4,
      lean:STG.lean,stance:STG.stance,fx:STG.fx,coat:!!STG.coat,orbs:STG.orbs||0,cape:STG.cape||null,armor:!!STG.armor,paul:STG.paul||0,paulSpike:!!STG.paulSpike,wings:STG.wings||null,capeRim:STG.capeRim||null,core:STG.core||null,
      pal:{b1:'#06070c',b2:av.outfit||'#1e2336',skin,skin2:dk(skin),hair:av.hairCol||'#05060a',rim,eye:eyeC,back:'#05060a',metal:'#151827',metal2:'#2a3048'},acc:{}};
    if(STG.crown&&!eq.head)D.acc.crown=STG.crown;
    for(const sl of ['head','face','neck','armor','hands','feet','cape','off','ear']){const id=eq[sl],v=id&&IT[id]&&IT[id].vis;if(!v)continue;
      for(const kk in v){if(kk==='acc')Object.assign(D.acc,v.acc);else if(kk==='pal')Object.assign(D.pal,v.pal);else D[kk]=v[kk]}}
    if(D.cape&&D.w<170)D.w=170;if(o.front){D.draw=FRONT;D.w=D.wings?235:D.cape?170:150;D.h=222;D.gw=40}return D},
  pet_orb(o){const ev=o&&o.evo!=null?o.evo:typeof EVO_OF==='function'?EVO_OF('pet_orb'):0;
    return {h:130,w:130,ground:'circle',gw:22,draw:wisp,k:.75+ev*.15,evo:ev,bloom:20,pal:[{b1:'#0a2a4a',b2:'#3fb6ff',rim:'#7fd3ff',metal:'#ffffff'},{b1:'#1a0f4a',b2:'#8a7dff',rim:'#a99bff',metal:'#d9c6ff'},{b1:'#2a0638',b2:'#d05aff',rim:'#e08aff',metal:'#ffd6ff'},{b1:'#3a2a08',b2:'#ffd36a',rim:'#ffcc33',metal:'#ffffff'}][ev]}},
  pet_wolf(o){const ev=o&&o.evo!=null?o.evo:typeof EVO_OF==='function'?EVO_OF('pet_wolf'):0;
    return {h:150,w:240,ground:'circle',gw:40,draw:wolf,k:.62+ev*.13,evo:ev,fx:[null,'shadow','fire','frost'][ev],pal:[{b1:'#14171e',b2:'#5a6272',metal:'#8b95a8',rim:'#9fb4c8',eye:'#cfe8ff',back:'#0c0e13'},{b1:'#07050d',b2:'#2a1f45',metal:'#4a3a75',rim:'#8a5cff',eye:'#e2c6ff',back:'#040209'},{b1:'#1a0306',b2:'#5a0f1a',metal:'#ff6a3a',rim:'#ff3b5c',eye:'#ffd24d',back:'#0a0102'},{b1:'#0e1a2e',b2:'#8fc4e6',metal:'#eafcff',rim:'#ffcc33',eye:'#ffffff',back:'#0a1220'}][ev]}},
  pet_drake(o){const ev=o&&o.evo!=null?o.evo:typeof EVO_OF==='function'?EVO_OF('pet_drake'):0;
    return {h:150,w:200,ground:'circle',gw:30,draw:drake,k:.7+ev*.13,evo:ev,wingCol:['#2a4a3a','#1a0d33','#4a0a0a','#120a22'][ev],pal:[{b1:'#0e1a14',b2:'#3a5a48',metal:'#9fffcc',rim:'#5affc8',eye:'#ffe14d'},{b1:'#07050d',b2:'#2a1f45',metal:'#b9a6ff',rim:'#8a5cff',eye:'#ffffff'},{b1:'#1a0306',b2:'#6a1a12',metal:'#ffb02e',rim:'#ff5a2a',eye:'#ffe14d'},{b1:'#06040c',b2:'#231a3c',metal:'#ffcc33',rim:'#c9a0ff',eye:'#ffffff'}][ev]}},
  pet_ant(o){const ev=o&&o.evo!=null?o.evo:typeof EVO_OF==='function'?EVO_OF('pet_ant'):0;
    return {h:215,w:180,ground:'circle',gw:30,draw:H,fx:ev?'shadow':null,k:.55+ev*.11,evo:ev,head:'ant',crest:ev>=1,insect:true,limb:.78,wings:ev>=2?'insect':null,claws:'#eadcff',spikes:ev>=1,hipH:96,lean:.1,waist:5,acc:ev>=3?{crown:'#ffcc33'}:null,
      pal:[{b1:'#1a1206',b2:'#6a5020',rim:'#ffb02e',eye:'#ffe14d',back:'#100a03'},Object.assign({},SHP,{rim:'#9b6bff',eye:'#e2a6ff'}),{b1:'#0a0414',b2:'#3a1a5a',rim:'#d05aff',eye:'#ffd6ff',back:'#05020a',metal:'#2a1040'},Object.assign({},SHP,{rim:'#c9a0ff',eye:'#ffffff'})][ev]}},
  pet_snake(o){const ev=o&&o.evo!=null?o.evo:typeof EVO_OF==='function'?EVO_OF('pet_snake'):0;
    return {h:210,w:200,ox:-16,ground:'circle',gw:36,draw:snake,fx:'venom',k:.5+ev*.13,evo:ev,pal:[{b1:'#06201c',b2:'#2f8f6a',rim:'#5affc8',eye:'#ffe14d',belly:'#d8f0b0'},{b1:'#0a0414',b2:'#3a2a6a',rim:'#a98bff',eye:'#ffd6ff',belly:'#9a8acf'},{b1:'#1a0306',b2:'#8a1a1a',rim:'#ff4a3a',eye:'#ffe14d',belly:'#ffb08a'},{b1:'#1a1406',b2:'#c9a24a',rim:'#ffcc33',eye:'#ffffff',belly:'#fff2c0'}][ev]}},
  sh_soldier:{h:205,w:150,ground:'pool',gw:44,draw:H,fx:'shadow',pal:SHP,head:'helm',armor:true,weapon:'sword',wOff:-1.15,belt:'#0a0714',blade:'#a98bff'},
  sh_elite:{h:215,w:160,ground:'pool',gw:46,draw:H,fx:'shadow',pal:SHP,head:'helm',plume:'#3b2a7a',armor:true,paul:10,weapon:'spear',wOff:-1.5,cape:'#120a22',tatter:true,capeLen:115,belt:'#0a0714',blade:'#b48cff'},
  sh_tank:{h:200,w:180,ground:'pool',gw:56,draw:H,fx:'shadow',pal:SHP,k:1.02,bulk:1.7,lean:.3,hipH:84,head:'bear',headFwd:6,claws:'#e6d6ff',stance:1.2,torso:52},
  sh_iron:{h:235,w:185,ground:'pool',gw:56,draw:H,fx:'shadow',pal:SHP,k:1.1,bulk:1.5,head:'helm',helmT:'iron',armor:true,paul:12,paulSpike:true,shield:true,weaponB:'axe',wOffB:-1.35,belt:'#0a0714',blade:'#b48cff',stance:1.15},
  sh_tusk:{h:230,w:160,ground:'pool',gw:46,draw:H,fx:'shadow',pal:SHP,k:1.05,bulk:1.25,head:'orc',skin:'#2a2046',hairCol:'#120a22',tusk:'#cbb8ff',robe:true,weapon:'staff',wOff:-1.55,blade:'#c99bff',paul:9,handF:[18,40]},
  sh_igris:{h:235,w:215,ground:'pool',gw:50,draw:H,fx:'shadow',pal:Object.assign({},SHP,{eye:'#ffc2cf'}),k:1.1,head:'helm',helmT:'igris',plume:'#d41e3c',armor:true,paul:10,paulSpike:true,cape:'#5a0a18',cape2:'#14030a',capeRim:'#ff4d6a',tatter:true,capeLen:125,weapon:'great',wOff:-1.05,blade:'#ff4d6a',belt:'#14030a'},
  sh_beru:{h:225,w:200,ground:'pool',gw:50,draw:H,fx:'shadow',pal:Object.assign({},SHP,{rim:'#9b6bff',eye:'#e2a6ff'}),k:1.05,head:'ant',crest:true,insect:true,limb:.78,wings:'insect',claws:'#eadcff',spikes:true,hipH:96,lean:.1,waist:5},
  goblin:{h:150,w:120,ground:'red',gw:34,draw:H,fx:'red',pal:{b1:'#14260f',b2:'#5c8a3a',rim:'#ff6a3a',eye:'#ffe14d',back:'#0e1a0b'},k:.68,bulk:1.15,head:'goblin',skinHands:'#5c8a3a',weapon:'club',wOff:-.9,belt:'#3a2412',lean:.16,boot:'#2a1a0e'},
  wolf:{h:110,w:200,ground:'red',gw:60,draw:wolf,fx:'red',pal:{b1:'#14171e',b2:'#5a6272',metal:'#8b95a8',rim:'#ff3b3b',eye:'#ff5050',back:'#0c0e13'}},
  kasaka:{h:200,w:190,ox:-16,ground:'red',gw:56,draw:snake,fx:'venom',pal:{b1:'#06201c',b2:'#2f8f6a',rim:'#5affc8',eye:'#ffe14d',belly:'#d8f0b0'}},
  orc:{h:230,w:180,ground:'red',gw:52,draw:H,fx:'red',pal:{b1:'#1a2414',b2:'#5f7a3a',metal:'#33333a',metal2:'#6a6a78',rim:'#ff5a2a',eye:'#ff2a2a',back:'#10160c'},k:1.12,bulk:1.4,head:'orc',skin:'#5f7a3a',paul:11,paulSpike:true,weapon:'axe',wOff:-1.25,skinHands:'#5f7a3a',belt:'#2a1a10',lean:.12,blade:'#ff8a4a',boot:'#1a120a'},
  baran:{h:250,w:250,ground:'red',gw:56,draw:H,fx:'fire',pal:{b1:'#140406',b2:'#4a1018',metal:'#2a0c10',metal2:'#8a3a1a',rim:'#ff4a1f',eye:'#ffd24d',back:'#0c0204'},k:1.12,head:'demon',wings:'bat',wingCol:'#3a0a12',cape:'#4a0812',cape2:'#0a0204',capeRim:'#ff3b1f',tatter:true,capeLen:120,armor:true,paul:10,paulSpike:true,weapon:'scepter',wOff:-1.45,blade:'#ff5a1f',core:'#ff3b1f'},
  frost:{h:270,w:200,ground:'red',gw:58,draw:H,fx:'frost',pal:{b1:'#1a3350',b2:'#8fc4e6',metal:'#a8dcf5',metal2:'#eafcff',rim:'#bfeaff',eye:'#ffffff',back:'#12263c'},k:1.28,bulk:1.55,head:'giant',weapon:'icecl',wOff:-1.1,skinHands:'#8fc4e6',paul:12,paulSpike:true,lean:.06,boot:'#5f8fb5'},
  antqueen:{h:240,w:230,ground:'red',gw:58,draw:H,fx:'red',pal:{b1:'#1a0606',b2:'#6a1a12',rim:'#ff6a2a',eye:'#ffcc33',back:'#100303'},k:1.12,headS:1.15,head:'ant',crest:true,insect:true,limb:.8,abdomen:true,wings:'insect',claws:'#ffd27a',spikes:true,hipH:96,lean:.08,waist:5}
};
/* ---------- render ---------- */
function draw(m,now,rOpt){const cv=m.cv,r=rOpt||cv.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<-60||r.top>innerHeight+60)return;
  const lite=ST&&ST.set.lite&&document.body.classList.contains('inbt'),dpr=Math.min(lite?1.25:(window.GFX?GFX.dpr:2),devicePixelRatio||1),W=Math.round(r.width*dpr),Hh=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}
  if(!m.b1){m.b1=document.createElement('canvas');m.b2=document.createElement('canvas')}if(m.b1.width!==W||m.b1.height!==Hh){m.b1.width=m.b2.width=W;m.b1.height=m.b2.height=Hh}
  const c=cv.getContext('2d'),x1=m.b1.getContext('2d'),x2=m.b2.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,Hh);
  let D=DEFS[m.kind];if(!D)return;if(typeof D==='function')D=D(m.o);
  const ev=m.o.evo!=null?m.o.evo:(typeof EVO_OF==='function'?EVO_OF(m.kind):0);if(ev)D=Object.assign({},D,{evo:ev,bloom:(D.bloom||16)+ev*6});if(ev&&m.kind.startsWith('sh_'))D=shEvo(D,ev);
  const t=(now-m.t0)/1000,A=actState(m,now,D),fl=m.o.flip?-1:1,rim=D.pal.rim;
  const _isBtU=(cv.id==="btP"||cv.id==="btF"||cv.id==="btSh"||cv.id==="btPet");
  const _pad=(m.o&&m.o.pad)||(_isBtU?(window.__NOCTIS_BT_PAD__||{x:.5,t:.38,b:.28}):null);
  const _px=_pad?_pad.x:0,_pt=_pad?_pad.t:0,_pb=_pad?_pad.b:0;
  const coreW=_pad?W/(1+2*_px):W,coreH=_pad?Hh/(1+_pt+_pb):Hh,coreTop=_pad?coreH*_pt:0,footY=coreTop+coreH*.95;
  m.dpr=dpr;m.pad=_pad;
  const s=Math.min(coreH*.86/D.h,coreW*.9/D.w)*(m.o.zoom||1);m.sc=s;const T=[s*fl,0,0,s,W/2-(D.ox||0)*s*fl,footY];
  c.setTransform(...T);if(D.ground&&!m.o.noGround){if(D.evo>=2)ground(c,-t*.8,'circle',D.evo>=4?'#ffcc33':rim,(D.gw||50)*1.35);ground(c,t,D.ground,rim,D.gw||50)}
  // Draw semi-transparent holographic chakra wings/auras directly on main canvas behind the body (no source-atop darkening or solid rim stickers!)
  if(D.drawBack){c.save();c.setTransform(...T);if(A.rise>0){c.beginPath();c.rect(-2000,-3000,4000,3002);c.clip();c.translate(0,A.rise*D.h*1.1)}c.globalAlpha=Math.max(0,Math.min(1,A.alpha));D.drawBack(c,t,m,A,D);c.restore()}
  else if(D.wings&&!D.skipWingsInBody&&WINGS[D.wings]&&m.J){c.save();c.setTransform(...T);if(A.rise>0){c.beginPath();c.rect(-2000,-3000,4000,3002);c.clip();c.translate(0,A.rise*D.h*1.1)}c.globalAlpha=Math.max(0,Math.min(1,A.alpha));WINGS[D.wings](c,t,m,m.J,D,A);c.restore();m._skipW=true}
  x1.setTransform(1,0,0,1,0,0);x1.globalCompositeOperation='source-over';x1.globalAlpha=1;x1.clearRect(0,0,W,Hh);x1.setTransform(...T);x1.save();
  if(A.rise>0){x1.beginPath();x1.rect(-2000,-3000,4000,3002);x1.clip();x1.translate(0,A.rise*D.h*1.1)}
  D.draw(x1,t,m,A,D);x1.restore();m._skipW=false;
  x1.setTransform(1,0,0,1,0,0);x1.globalCompositeOperation='source-atop';
  const sg=x1.createLinearGradient(0,coreTop,0,coreTop+coreH);sg.addColorStop(0,'rgba(255,255,255,.05)');sg.addColorStop(.55,'rgba(0,0,0,0)');sg.addColorStop(1,D.ground==='pool'?'rgba(0,0,0,.9)':'rgba(0,0,0,.4)');x1.fillStyle=sg;x1.fillRect(0,0,W,Hh);
  if(A.flash>0){x1.fillStyle=`rgba(255,255,255,${A.flash*.85})`;x1.fillRect(0,0,W,Hh)}x1.globalCompositeOperation='source-over';
  // Realistic soft directional ground cast shadow projected from exact character silhouette
  if(D.ground&&!m.o.noGround&&A.rise<0.85){
    const _fy=footY,_slant=m.o.flip?0.34:-0.34;
    if(!m.bSh){m.bSh=document.createElement('canvas');}
    if(m.bSh.width!==W||m.bSh.height!==Hh){m.bSh.width=W;m.bSh.height=Hh;}
    const _xs=m.bSh.getContext('2d');
    _xs.setTransform(1,0,0,1,0,0);_xs.globalCompositeOperation='source-over';_xs.clearRect(0,0,W,Hh);
    _xs.drawImage(m.b1,0,0);_xs.globalCompositeOperation='source-in';
    const _sg=_xs.createLinearGradient(0,_fy,0,_fy-175*s);
    _sg.addColorStop(0,'rgba(2,2,8,0.58)');_sg.addColorStop(.45,'rgba(4,2,12,0.28)');_sg.addColorStop(1,'rgba(0,0,0,0)');
    _xs.fillStyle=_sg;_xs.fillRect(0,0,W,Hh);_xs.globalCompositeOperation='source-over';
    c.save();c.setTransform(1,0,0,1,0,0);
    c.translate(W/2+_slant*-14*s,_fy+2*dpr);c.transform(1,0,_slant,-0.25,0,0);c.translate(-W/2,-_fy);
    c.globalAlpha=Math.max(0,Math.min(1,A.alpha*0.88));c.drawImage(m.bSh,0,0);c.restore();
  }
  x2.setTransform(1,0,0,1,0,0);x2.globalCompositeOperation='source-over';x2.clearRect(0,0,W,Hh);x2.drawImage(m.b1,0,0);x2.globalCompositeOperation='source-in';x2.fillStyle=rim;x2.fillRect(0,0,W,Hh);
  x2.globalCompositeOperation='destination-out';const o=Math.max(1.4,s*1.5);x2.drawImage(m.b1,o*fl,o*.8);x2.globalCompositeOperation='source-over';
  if(lite){const gw=Math.max(1,W>>3),gh=Math.max(1,Hh>>3),gl=m.gl||(m.gl=document.createElement('canvas'));if(gl.width!==gw||gl.height!==gh){gl.width=gw;gl.height=gh}const q=gl.getContext('2d');q.globalCompositeOperation='copy';q.drawImage(m.b1,0,0,gw,gh);q.globalCompositeOperation='source-in';q.fillStyle=rim;q.fillRect(0,0,gw,gh);
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=A.alpha*.55;const e=7*dpr;c.drawImage(gl,-e,-e,W+2*e,Hh+2*e);c.globalAlpha=A.alpha;c.drawImage(m.b1,0,0);c.globalCompositeOperation='lighter';c.drawImage(m.b2,0,0)}
  else{const _isU=!!(window.GFX&&GFX.level==='ultra');c.setTransform(1,0,0,1,0,0);c.globalAlpha=A.alpha;if(window.GFX&&GFX.fastGlow){const gk=_isU?.72:.5,gw=Math.max(1,W*gk|0),gh=Math.max(1,Hh*gk|0);let hl=m.hl;if(!hl){hl=m.hl=document.createElement('canvas');m.hn=0}if(hl.width!==gw||hl.height!==gh){hl.width=gw;hl.height=gh;m.hn=0}if(GFX.bloom>0){const g=hl.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,gw,gh);g.save();g.shadowColor=rgba(rim,_isU?.95:.85);g.shadowBlur=(D.bloom||16)*dpr*GFX.bloom*gk*(_isU?1.15:1);g.shadowOffsetX=gw+100;g.drawImage(m.b1,-gw-100,0,gw,gh);g.restore();c.drawImage(hl,0,0,W,Hh);if(_isU){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=A.alpha*.35;c.drawImage(hl,0,0,W,Hh);c.restore()}}c.drawImage(m.b1,0,0)}else{c.save();c.shadowColor=rgba(rim,.85);c.shadowBlur=(D.bloom||16)*dpr*(window.GFX?GFX.bloom:1);c.drawImage(m.b1,0,0);c.restore()}
  c.globalCompositeOperation='lighter';c.drawImage(m.b2,0,0);c.globalAlpha=A.alpha*(_isU?.85:.6);if(window.GFX&&GFX.fastGlow){c.drawImage(m.b2,0,0)}else{c.save();c.shadowColor=rim;c.shadowBlur=6*dpr;c.drawImage(m.b2,0,0);c.restore()}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.setTransform(...T);
  trail(c,m,A,now,D.blade||rim);parts(c,m)}
let FRC=0;function frame(now){window.__noctisFrameAt=now;if(document.hidden){requestAnimationFrame(frame);return}FRC++;if(window.GFX&&GFX.fps===30&&(FRC&1)){requestAnimationFrame(frame);return}const dt=Math.min(50,LT?now-LT:16);LT=now;const __usrSpd=(document.body.classList.contains("inbt")&&window.__NOCTIS_SPD__)?window.__NOCTIS_SPD__:1;TS=now<HS?HSV:Math.min(now<SL?SLV:1,__usrSpd);VT+=dt*TS;const ih=innerHeight,topOv=window.__noctisTopOverlay?window.__noctisTopOverlay():null,inBt=document.body.classList.contains('inbt'),inCmx=!!(topOv&&topOv.id==='cmx');let cmxIdx=0;for(const m of list){const cv=m.cv;if(!cv.isConnected){list.delete(m);continue}if(topOv&&!topOv.contains(cv))continue;if(inBt&&cv.closest('#main'))continue;if(inCmx&&((cmxIdx++&1)!==(FRC&1)))continue;const q=cv.getBoundingClientRect();if(!q.width||q.bottom<-40||q.top>ih+40)continue;try{draw(m,VT,q)}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e));list.delete(m)}}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function mount(cv,kind,o){if(!cv)return null;let m=cv._rig;if(!m){m={cv};cv._rig=m}
  Object.assign(m,{kind,o:o||{},spd:1,t0:VT-Math.random()*4000,act:null,dead:false,P:[],s:{},trail:[],tip:null});list.add(m);return m}
function act(cv,a,spd){const m=cv&&cv._rig;if(!m)return;m.spd=spd||1;if(a==='reset'){m.act=null;m.dead=false;m.P=[];return}if(a==='hide'){m.dead=true;m.act=null;return}
  m.act=a;m.actT=VT;if(a==='rise'){m.dead=false;m.riseBurst=true}if(a==='hit'||a==='kd')m.burst=true}
function scan(root){(root||document).querySelectorAll('canvas[data-rig]').forEach(cv=>{const ds=cv.dataset,key=ds.rig+'|'+(ds.evo||'')+'|'+(ds.wevo||'')+'|'+(ds.front||'');if(!cv._rig||cv._rkey!==key||!list.has(cv._rig)){const op={flip:ds.flip==='1',zoom:+ds.zoom||1,front:ds.front==='1'};if(ds.evo!=null&&ds.evo!=='')op.evo=+ds.evo;if(ds.wevo!=null&&ds.wevo!=='')op.wevo=+ds.wevo;mount(cv,ds.rig,op);cv._rkey=key}})}
function hitstop(ms,v){HS=Math.max(HS,performance.now()+ms);HSV=v==null?.04:v}
function slow(ms,v){SL=performance.now()+ms;SLV=v}
return {mount,act,scan,DEFS,hitstop,slow,vt:()=>VT,ts:()=>TS,busy:cv=>!!(cv&&cv._rig&&cv._rig.act),_priv:{WINGS,HEADS,KF,chain,eye,feye,glow,fr,poly,limb,rgba,mixC,L,hornP}};
})();
;

/* === script@L2713 === */
"use strict";
/* =========================================================
   AUDIO ENGINE — semua suara dibuat real-time (Web Audio)
   ========================================================= */
const AU={ctx:null};
let AC,MASTER,SFX,BGM,REVS,REVB,NOISE,DLY;
function impulse(sec,decay){const r=AC.sampleRate,len=Math.floor(r*sec),b=AC.createBuffer(2,len,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay)}return b}
function audioInit(){
  if(AC)return;
  const Ctx=window.AudioContext||window.webkitAudioContext;try{AC=new Ctx({latencyHint:'balanced'})}catch(e){AC=new Ctx()}
  MASTER=AC.createGain();MASTER.gain.value=.7;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=12;comp.ratio.value=8;comp.attack.value=.003;comp.release.value=.25;
  MASTER.connect(comp);comp.connect(AC.destination);
  SFX=AC.createGain();SFX.gain.value=ST.set.sfx;SFX.connect(MASTER);
  BGM=AC.createGain();BGM.gain.value=ST.set.bgm;BGM.connect(MASTER);
  DLY=AC.createDelay(2);DLY.delayTime.value=(60/72)*.75;const fb=AC.createGain();fb.gain.value=.38;const dl=AC.createBiquadFilter();dl.type='lowpass';dl.frequency.value=2200;
  DLY.connect(dl);dl.connect(fb);fb.connect(DLY);dl.connect(BGM);
  const len=AC.sampleRate;NOISE=AC.createBuffer(1,len,AC.sampleRate);const nd=NOISE.getChannelData(0);for(let i=0;i<len;i++)nd[i]=Math.random()*2-1;
  applyMute();
  // Defer heavy Convolver impulse synthesis off the tap frame (zero freeze on tap!)
  setTimeout(()=>{if(!AC||REVS)return;try{const c1=AC.createConvolver();c1.buffer=impulse(1.1,2.6);c1.connect(SFX);REVS=c1}catch(e){}},35);
  setTimeout(()=>{if(!AC||REVB)return;try{const c2=AC.createConvolver();c2.buffer=impulse(1.8,2.4);const rb=AC.createGain();rb.gain.value=.8;c2.connect(rb);rb.connect(BGM);REVB=c2}catch(e){}},120);
}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,a,d,v,hold){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+a);if(hold)g.gain.setValueAtTime(Math.max(v,.0002),t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function route(g,o){const bus=o.bus==='bgm';g.connect(bus?BGM:SFX);const rv=bus?REVB:REVS;if(o.rev&&rv){const s=AC.createGain();s.gain.value=o.rev;g.connect(s);s.connect(rv)}if(o.dly&&DLY){const s=AC.createGain();s.gain.value=o.dly;g.connect(s);s.connect(DLY)}}
let VOX=0;const vox=(s,o)=>{VOX++;s.onended=()=>VOX--};
function osc(o){if(!AC||(VOX>=40&&o.bus!=='bgm'))return;const t=o.at!=null?o.at:AC.currentTime+(o.t||0);const s=AC.createOscillator(),g=AC.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.slide||o.d));if(o.det)s.detune.value=o.det;
  let n=s;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(o.lp2,t+o.d);f.Q.value=o.q||.7;s.connect(f);n=f}
  n.connect(g);env(g,t,o.a||.005,o.d,o.v==null?.2:o.v,o.hold);route(g,o);vox(s,o);s.start(t);s.stop(t+o.d+.1);return s}
function nz(o){if(!AC||(VOX>=40&&o.bus!=='bgm'))return;const t=o.at!=null?o.at:AC.currentTime+(o.t||0);const s=AC.createBufferSource();s.buffer=NOISE;s.loop=true;const f=AC.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.slide||o.d));f.Q.value=o.q||1;const g=AC.createGain();s.connect(f);f.connect(g);env(g,t,o.a||.005,o.d,o.v==null?.2:o.v,o.hold);route(g,o);vox(s,o);s.start(t,Math.random()*0.8);s.stop(t+o.d+.1)}
const BELLT={};
function bell(f,t,v,d,rev){if(ST&&ST.set.muteSfx&&!BG.on)return;const bk=Math.round(f)+'|'+(t||0),bn=performance.now();if(bn-(BELLT[bk]||-999)<60)return;BELLT[bk]=bn;[1,2.76,5.4,8.93].forEach((m,i)=>osc({f:f*m,t,d:d/(i+1),v:v/(i+1.4),rev:rev||.5}))}

const SND={
  hover(){osc({f:2600,d:.04,v:.025})},
  click(){osc({f:1500,f2:900,d:.07,v:.12,type:'triangle'});nz({ft:'highpass',f:5000,d:.03,v:.05})},
  tab(){osc({f:700,d:.06,v:.1,type:'triangle'});osc({f:1400,t:.05,d:.1,v:.08,type:'triangle',rev:.2})},
  open(){osc({f:220,f2:880,d:.35,v:.12,type:'sawtooth',lp:1800});nz({f:600,f2:5000,d:.35,v:.07,q:3,rev:.3});osc({f:1760,t:.28,d:.4,v:.06,rev:.5})},
  close(){osc({f:880,f2:200,d:.25,v:.1,type:'sawtooth',lp:1400});nz({f:4000,f2:400,d:.25,v:.05,q:3})},
  // ---- notifikasi berbeda per jenis ----
  n_info(){bell(1318.5,0,.12,1.2,.6);bell(1975.5,.12,.1,1.4,.6)},
  n_success(){[1046,1318,1568].forEach((f,i)=>osc({f,t:i*.07,d:.6,v:.11,type:'triangle',rev:.5}))},
  n_quest(){[523,659,784,1046,1318].forEach((f,i)=>{osc({f,t:i*.09,d:.7,v:.1,type:'triangle',rev:.6});osc({f:f*2,t:i*.09,d:.3,v:.03,rev:.6})});nz({ft:'highpass',f:6000,t:.35,d:.8,v:.04,a:.2,rev:.6})},
  n_warn(){for(let i=0;i<2;i++){osc({f:330,t:i*.22,d:.16,v:.12,type:'square',lp:1400});osc({f:220,t:i*.22,d:.16,v:.1,type:'square',lp:900})}},
  n_error(){osc({f:200,f2:90,d:.35,v:.22,type:'sawtooth',lp:1200});osc({f:203,f2:92,d:.35,v:.15,type:'sawtooth',lp:900});nz({ft:'lowpass',f:600,d:.2,v:.12});osc({f:150,f2:70,t:.18,d:.35,v:.18,type:'square',lp:700})},
  n_reward(){[1568,2093,2637,3136].forEach((f,i)=>osc({f,t:i*.06,d:.5,v:.07,rev:.7}));nz({ft:'highpass',f:7000,d:.6,v:.04,rev:.5})},
  n_level(){SND.levelup()},
  coin(){nz({ft:'highpass',f:6000,d:.08,v:.12});osc({f:1318,d:.15,v:.1,type:'square',lp:4000});osc({f:1976,t:.07,d:.5,v:.1,type:'square',lp:5000,rev:.4});osc({f:2637,t:.14,d:.6,v:.06,rev:.5})},
  denied(){osc({f:160,d:.12,v:.2,type:'square',lp:800});osc({f:120,t:.12,d:.22,v:.2,type:'square',lp:700})},
  equip(){nz({f:7000,f2:2200,d:.45,v:.14,q:6,rev:.4});osc({f:620,d:.5,v:.08,type:'triangle',rev:.4});osc({f:1247,d:.4,v:.05,rev:.4});nz({ft:'lowpass',f:300,d:.12,v:.2})},
  stat(){osc({f:520,f2:1300,d:.18,v:.12,type:'triangle'});osc({f:1560,t:.12,d:.3,v:.06,rev:.4})},
  swish(){nz({ft:'highpass',f:2000,f2:6000,d:.18,v:.12,a:.02})},
  whoosh(){nz({f:300,f2:3000,d:.35,v:.12,q:2,a:.1})},
  slash(){nz({f:5000,f2:1200,d:.2,v:.18,q:4});osc({f:180,f2:60,d:.15,v:.25,type:'triangle'})},
  potion(){for(let i=0;i<6;i++)osc({f:600+Math.random()*900,f2:1200+Math.random()*800,t:i*.06,d:.12,v:.06});osc({f:880,t:.35,d:.8,v:.07,rev:.6});osc({f:1320,t:.42,d:.8,v:.05,rev:.6})},
  gong(){[98,196.5,262,391,523].forEach((f,i)=>osc({f,d:3.5/(1+i*.4),v:.25/(i+1),a:.01,rev:.7}));nz({ft:'lowpass',f:200,d:.6,v:.3})},
  levelup(){const n=[62,66,69,74];n.forEach((m,i)=>{osc({f:mtof(m),t:i*.12,d:.5,v:.11,type:'sawtooth',lp:2400,rev:.4})});
    [62,66,69,74,78].forEach(m=>{osc({f:mtof(m),t:.5,d:2.6,v:.06,type:'sawtooth',lp:3000,lp2:800,a:.05,det:-6,rev:.7});osc({f:mtof(m),t:.5,d:2.6,v:.05,type:'sawtooth',lp:3000,lp2:800,a:.05,det:7,rev:.7})});
    osc({f:mtof(38),t:.5,d:2,v:.3,type:'triangle'});nz({f:400,f2:8000,d:.55,v:.08,q:2,a:.5});nz({ft:'lowpass',f:200,t:.5,d:.8,v:.3});bell(2349,.55,.08,2,.8)},
  arise(){osc({f:55,f2:30,d:2.6,v:.5,type:'sawtooth',lp:400,rev:.6});osc({f:82,f2:41,d:2.6,v:.35,type:'sawtooth',lp:500,det:10,rev:.6});nz({ft:'lowpass',f:3000,f2:200,d:2,v:.25,rev:.6});
    [50,53,57,62].forEach(m=>{osc({f:mtof(m),t:.2,d:2.4,v:.05,type:'sawtooth',lp:1200,a:.4,rev:.9});osc({f:mtof(m),t:.2,d:2.4,v:.05,type:'sawtooth',lp:1200,a:.4,det:12,rev:.9})})},
  fail(){osc({f:300,f2:80,d:1,v:.18,type:'sawtooth',lp:900,rev:.4})},
  // ---- gacha ----
  riser(dur){osc({f:40,f2:160,d:dur,v:.22,a:dur*.6,type:'sawtooth',lp:300,lp2:2400,slide:dur});osc({f:41,f2:162,d:dur,v:.16,a:dur*.6,type:'sawtooth',lp:300,lp2:2000,det:14,slide:dur});nz({f:200,f2:6000,d:dur,v:.12,a:dur*.8,q:3,slide:dur,rev:.3})},
  heartbeat(v){v=v||1;osc({f:70,f2:38,d:.18,v:.6*v,type:'sine'});nz({ft:'lowpass',f:160,d:.08,v:.25*v});osc({f:62,f2:34,t:.17,d:.2,v:.45*v,type:'sine'})},
  crack(){nz({ft:'highpass',f:1500,d:.25,v:.35});nz({f:800,f2:120,d:.6,v:.25,q:2,rev:.5});osc({f:110,f2:40,d:.6,v:.35,type:'triangle'})},
  thunder(){nz({ft:'lowpass',f:4000,f2:80,d:2.2,v:.5,a:.002,rev:.6});osc({f:60,f2:28,d:1.6,v:.5,type:'sine'})},
  siren(){for(let i=0;i<4;i++){osc({f:880,t:i*.36,d:.18,v:.07,type:'square',lp:2600});osc({f:660,t:i*.36+.18,d:.18,v:.07,type:'square',lp:2600})}},
  suck(){nz({f:6000,f2:150,d:.55,v:.25,q:2});osc({f:1200,f2:60,d:.55,v:.14,type:'sawtooth',lp:3000})},
  boom(){osc({f:90,f2:25,d:2.4,v:.9,type:'sine'});osc({f:180,f2:40,d:1,v:.4,type:'triangle'});nz({ft:'lowpass',f:6000,f2:120,d:2.6,v:.55,rev:.8});nz({ft:'highpass',f:3000,d:.15,v:.3})},
  flip(r){nz({ft:'highpass',f:3000,f2:8000,d:.14,v:.08});
    if(r==='C')osc({f:880,d:.3,v:.07,type:'triangle',rev:.3});
    if(r==='B'){osc({f:1046,d:.4,v:.09,type:'triangle',rev:.4});osc({f:1568,t:.06,d:.5,v:.06,rev:.4})}
    if(r==='A'){[784,988,1175,1568].forEach((f,i)=>osc({f,t:i*.05,d:.9,v:.08,type:'triangle',rev:.6}));nz({ft:'lowpass',f:300,d:.2,v:.25})}
    if(r==='S')SND.sreveal()},
  sreveal(){osc({f:55,f2:30,d:1.4,v:.6});nz({ft:'lowpass',f:3000,f2:100,d:1.5,v:.35,rev:.7});
    [62,66,69,73,76,81].forEach((m,i)=>{osc({f:mtof(m),t:.05+i*.04,d:3.5,v:.05,type:'sawtooth',a:.3,lp:3200,lp2:1200,rev:.9,det:-8});osc({f:mtof(m),t:.05+i*.04,d:3.5,v:.05,type:'sawtooth',a:.3,lp:3200,lp2:1200,rev:.9,det:9})});
    for(let i=0;i<14;i++)osc({f:2000+Math.random()*3000,t:.1+i*.07,d:.6,v:.04,rev:.9});bell(1760,.1,.14,3,.9)},
  // ---- BATTLE: player ----
  sl1(){nz({f:7500,f2:1400,d:.12,v:.24,q:5});osc({f:2600,f2:1900,d:.07,v:.035,type:'square',lp:6000})},
  sl2(){nz({f:2200,f2:8500,d:.13,v:.22,q:5});osc({f:1800,f2:2600,d:.07,v:.03,type:'square',lp:6000})},
  sl3(){nz({f:8000,f2:1800,d:.1,v:.2,q:5});nz({f:8000,f2:1200,t:.06,d:.12,v:.22,q:5});osc({f:3100,d:.05,v:.03,type:'square',lp:7000,t:.06})},
  slF(){nz({f:9000,f2:500,d:.32,v:.32,q:3,rev:.4});osc({f:140,f2:38,d:.45,v:.55});osc({f:1400,f2:300,d:.3,v:.05,type:'sawtooth',lp:4000})},
  hitN(){nz({ft:'lowpass',f:900,d:.09,v:.42});osc({f:170,f2:60,d:.12,v:.42});nz({ft:'highpass',f:3200,d:.03,v:.13})},
  hitC(){SND.hitN();osc({f:70,f2:28,d:.55,v:.6});osc({f:2093,d:.6,v:.08,type:'triangle',rev:.5});osc({f:3136,t:.02,d:.5,v:.05,rev:.5});nz({ft:'highpass',f:6000,d:.25,v:.12,rev:.4})},
  hitS(){osc({f:900,f2:200,d:.22,v:.12,type:'sawtooth',lp:3200});nz({f:2200,q:8,d:.16,v:.16});osc({f:210,f2:48,d:.26,v:.45})},
  ctick(n){const f=620*Math.pow(2,Math.min(n,48)/24);osc({f,d:.06,v:.045,type:'triangle'});osc({f:f*1.5,t:.02,d:.05,v:.02})},
  combo(n){osc({f:110,f2:28,d:1.1,v:.75});nz({ft:'highpass',f:4500,d:.7,v:.24,rev:.7});nz({ft:'lowpass',f:4000,f2:200,d:.5,v:.3});
    const ch=n>=50?[71,75,78,83]:n>=25?[69,73,76,81]:[67,71,74,79];ch.forEach(m=>{osc({f:mtof(m),d:1,v:.07,type:'sawtooth',lp:6000,lp2:900,det:-10,rev:.7});osc({f:mtof(m),d:1,v:.06,type:'sawtooth',lp:6000,lp2:900,det:11,rev:.7})});
    [0,1,2,3,4,5].forEach(i=>osc({f:mtof(ch[i%4]+12*(i>3?1:0)+12),t:.04+i*.045,d:.25,v:.05,type:'square',lp:5000,rev:.5}));bell(2637,.05,.11,1.6,.8)},
  dodge(){nz({f:400,f2:3200,d:.22,v:.14,q:2});osc({f:900,f2:420,d:.1,v:.03})},
  pdodge(){osc({f:1500,f2:180,d:1,v:.13,rev:.6});bell(3136,0,.12,2,.9);nz({ft:'highpass',f:8000,f2:1800,d:.9,v:.07,rev:.6});osc({f:95,f2:38,d:.7,v:.4})},
  pHurt(){osc({f:230,f2:110,d:.16,v:.16,type:'square',lp:1200});nz({ft:'lowpass',f:650,d:.16,v:.38});osc({f:95,f2:45,d:.22,v:.42})},
  skCast(){osc({f:300,f2:1300,d:.35,v:.1,type:'sawtooth',lp:2600,rev:.4});nz({f:500,f2:6500,d:.35,v:.11,q:3,rev:.3});bell(1760,.18,.08,1,.6)},
  skMut(){nz({f:9500,f2:2800,d:.06,v:.22,q:6});osc({f:3300,d:.04,v:.05,type:'square',lp:8000})},
  skThrow(){nz({ft:'highpass',f:3000,f2:9000,d:.12,v:.13});osc({f:1200,f2:2400,d:.08,v:.03,type:'triangle'})},
  skPierce(){osc({f:2400,f2:900,d:.05,v:.05,type:'square',lp:5000});nz({ft:'lowpass',f:1200,d:.06,v:.25})},
  skFear(){osc({f:40,d:1.8,v:.5,type:'sawtooth',lp:320,rev:.6});osc({f:41.6,d:1.8,v:.4,type:'sawtooth',lp:320,rev:.6});SND.heartbeat(1.3);setTimeout(()=>SND.heartbeat(1.1),420);
    nz({ft:'lowpass',f:500,f2:90,d:1.6,v:.32,rev:.6});osc({f:1300,f2:180,d:1.3,v:.05,type:'sawtooth',lp:2400,rev:.8});osc({f:1360,f2:170,d:1.3,v:.04,type:'sawtooth',lp:2400,rev:.8})},
  skLift(){osc({f:55,f2:130,d:1.3,v:.3,type:'sawtooth',lp:600,lp2:1600,a:.6});osc({f:56,f2:132,d:1.3,v:.22,type:'sawtooth',lp:600,a:.6,det:14});nz({f:200,f2:2600,d:1.3,v:.13,q:4,a:.9})},
  skSlam(){SND.boom();SND.crack();nz({ft:'highpass',f:2500,d:.3,v:.25})},
  skSummon(){osc({f:58,f2:34,d:1.3,v:.45,type:'sawtooth',lp:420,rev:.6});nz({ft:'lowpass',f:2200,f2:160,d:1.1,v:.32,rev:.5});
    [50,53,57].forEach(m=>{osc({f:mtof(m),d:1.2,v:.05,type:'sawtooth',lp:1300,a:.2,rev:.9});osc({f:mtof(m),d:1.2,v:.05,type:'sawtooth',lp:1300,a:.2,det:12,rev:.9})})},
  shStrike(){nz({f:6000,f2:800,d:.22,v:.26,q:3,rev:.3});osc({f:120,f2:40,d:.3,v:.45,type:'triangle'});osc({f:660,f2:220,d:.2,v:.06,type:'sawtooth',lp:2000})},
  ultStart(){SND.gong();[50,57,62,65,69,74].forEach((m,i)=>{osc({f:mtof(m),t:.1,d:3.2,v:.06,type:'sawtooth',a:.7,lp:1900,rev:.9,det:-9});osc({f:mtof(m),t:.1,d:3.2,v:.05,type:'sawtooth',a:.7,lp:1900,rev:.9,det:10})});
    osc({f:32,d:3,v:.5,a:.4});nz({f:150,f2:7000,d:2.2,v:.16,q:3,a:1.8,slide:2.2,rev:.4})},
  ultWave(){nz({f:400,f2:5000,d:.5,v:.2,q:2,rev:.4});osc({f:180,f2:60,d:.4,v:.3,type:'sawtooth',lp:1200})},
  ultHit(){SND.boom();SND.crack();osc({f:2200,f2:90,d:.9,v:.12,type:'sawtooth',lp:5000,rev:.6});nz({ft:'highpass',f:5000,d:1.2,v:.25,rev:.8});bell(1568,.05,.12,2.5,.9)},
  // ---- BATTLE: musuh ----
  eWarn(){osc({f:1760,d:.1,v:.09,type:'square',lp:4000});osc({f:1760,t:.13,d:.1,v:.09,type:'square',lp:4000});osc({f:78,d:.5,v:.25,type:'sawtooth',lp:300})},
  eClub(){osc({f:230,f2:85,d:.14,v:.38,type:'triangle'});nz({f:420,q:2,d:.12,v:.32});osc({f:950,f2:1500,d:.16,v:.05,type:'sawtooth',lp:3200})},
  eBite(){for(let i=0;i<5;i++)osc({f:85+Math.random()*20,t:i*.05,d:.07,v:.16,type:'sawtooth',lp:520});nz({ft:'highpass',f:2600,t:.26,d:.05,v:.32});osc({f:420,f2:180,t:.26,d:.06,v:.18,type:'square',lp:2000})},
  eHowl(){osc({f:380,f2:720,d:.6,v:.12,rev:.8,type:'triangle'});osc({f:720,f2:470,t:.55,d:.9,v:.12,rev:.8,type:'triangle'});osc({f:384,f2:728,d:.6,v:.06,rev:.8,type:'sawtooth',lp:1600})},
  eSpit(){nz({ft:'highpass',f:4200,d:.45,v:.18,a:.04});osc({f:300,f2:950,t:.12,d:.1,v:.2})},
  eAcid(){nz({f:1300,d:.32,v:.26});for(let i=0;i<6;i++)osc({f:400+Math.random()*900,f2:900+Math.random()*900,t:i*.04,d:.06,v:.05})},
  eSlam(){osc({f:72,f2:28,d:.85,v:.8});nz({ft:'lowpass',f:1600,f2:100,d:1,v:.5,rev:.4});for(let i=0;i<5;i++)nz({f:600+Math.random()*1800,q:3,t:.08+i*.06,d:.05,v:.15})},
  eBolt(){for(let i=0;i<7;i++)nz({ft:'highpass',f:2500+Math.random()*4000,t:i*.035,d:.04,v:.32});osc({f:3200,f2:90,d:.25,v:.1,type:'sawtooth'});SND.thunder()},
  eFire(){nz({ft:'lowpass',f:300,f2:2800,d:.9,v:.38,a:.2,rev:.4});osc({f:62,d:.9,v:.25,type:'sawtooth',lp:420})},
  eIce(){for(let i=0;i<9;i++)osc({f:2800+Math.random()*3600,t:Math.random()*.25,d:.3,v:.045,type:'triangle',rev:.5});nz({ft:'highpass',f:6000,d:.42,v:.22});osc({f:105,f2:48,d:.32,v:.42})},
  eScreech(){osc({f:1800,f2:2500,d:.5,v:.06,type:'sawtooth',lp:6500});osc({f:2200,d:.45,v:.04,type:'square',det:35,lp:6000});nz({f:3200,q:6,d:.5,v:.13});for(let i=0;i<6;i++)nz({ft:'highpass',f:5000,t:.5+i*.04,d:.02,v:.2})},
  eRoar(){osc({f:115,f2:68,d:1.2,v:.32,type:'sawtooth',lp:950,a:.1,rev:.4});osc({f:118,f2:70,d:1.2,v:.26,type:'sawtooth',lp:950,a:.1,det:20});nz({ft:'lowpass',f:850,d:1.2,v:.32,a:.1})},
  eDie(){osc({f:210,f2:38,d:2.1,v:.32,type:'sawtooth',lp:900,rev:.6});nz({ft:'lowpass',f:3200,f2:90,d:2,v:.36,rev:.7});SND.boom()},
  // ---- hasil / evolusi ----
  victory(){[62,66,69,74].forEach((m,i)=>osc({f:mtof(m),t:i*.12,d:.4,v:.1,type:'sawtooth',lp:3000,rev:.4}));[62,66,69,74,78].forEach(m=>{osc({f:mtof(m),t:.5,d:2.4,v:.06,type:'sawtooth',lp:3400,lp2:900,det:-8,rev:.8});osc({f:mtof(m),t:.5,d:2.4,v:.05,type:'sawtooth',lp:3400,lp2:900,det:9,rev:.8})});bell(2349,.5,.1,2.4,.9);osc({f:mtof(38),t:.5,d:2,v:.3,type:'triangle'})},
  defeat(){[50,49,46,45].forEach((m,i)=>osc({f:mtof(m),t:i*.35,d:1.4,v:.09,type:'sawtooth',lp:900,rev:.8}));osc({f:40,d:3,v:.4,type:'sine'})},
  stamp(r){osc({f:85,f2:38,d:.35,v:.7});nz({ft:'lowpass',f:2200,d:.22,v:.42});if(r==='S'||r==='SS')SND.sreveal();else bell(1318,.02,.1,1.2,.6)},
  loot(r){osc({f:2093,f2:3136,d:.15,v:.06});nz({ft:'highpass',f:6000,d:.08,v:.08});if(r==='S'||r==='A')bell(r==='S'?2637:1976,.05,.1,1.2,.8)},
  evoCharge(){SND.riser(2.4);[50,57,62,65].forEach(m=>{osc({f:mtof(m),d:2.6,v:.05,type:'sawtooth',a:1.6,lp:2200,rev:.9,det:-8});osc({f:mtof(m),d:2.6,v:.05,type:'sawtooth',a:1.6,lp:2200,rev:.9,det:9})})},
  evoBurst(){SND.boom();SND.sreveal()},
  cardin(){nz({ft:'highpass',f:1500,f2:5000,d:.12,v:.06})}
};
const SFXT={};
function sfx(name,...a){if(!AC||ST.set.muteSfx)return;const n=performance.now();if(n-(SFXT[name]||0)<50)return;SFXT[name]=n;try{SND[name](...a)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}

/* ---------- BGM prosedural: ambience gelap ala dungeon ---------- */
const BG={on:false,step:0,next:0,timer:null,bpm:72,bar:0,mode:'calm'};
const PROG=[{root:38,pad:[62,65,69]},{root:34,pad:[62,65,70]},{root:31,pad:[62,67,70]},{root:33,pad:[61,64,69]}];
const TENSE=[{root:38,pad:[62,65,68]},{root:37,pad:[61,65,68]},{root:38,pad:[62,65,69]},{root:39,pad:[63,66,70]}];
function bgmStep(t){
  const s=BG.step%16, prog=BG.mode==='tense'?TENSE:PROG, ch=prog[BG.bar%4], spb=60/BG.bpm, bar=spb*4;
  if(s===0){
    ch.pad.forEach(m=>{osc({bus:'bgm',at:t,f:mtof(m),d:bar+1.4,v:.022,a:1.2,hold:bar-1.2,type:'sawtooth',lp:700,lp2:1300,det:-9,rev:.6});osc({bus:'bgm',at:t,f:mtof(m-12),d:bar+1.4,v:.02,a:1.2,hold:bar-1.2,type:'sawtooth',lp:600,det:8,rev:.6})});
    osc({bus:'bgm',at:t,f:mtof(ch.root),d:bar*.95,v:.14,a:.08,hold:bar*.6,type:'sawtooth',lp:260});
    osc({bus:'bgm',at:t,f:mtof(ch.root-12),d:bar*.9,v:.16,a:.05,hold:bar*.5,type:'sine'});
    if(BG.bar%4===0)bell(mtof(ch.pad[2]+24),0,0,0); // placeholder no-op
  }
  // kick / taiko
  if(s===0||s===8||(BG.mode==='tense'&&(s===6||s===14))){osc({bus:'bgm',at:t,f:110,f2:38,d:.45,v:.38,slide:.12});nz({bus:'bgm',at:t,ft:'lowpass',f:200,d:.08,v:.12})}
  if(s===12&&BG.bar%2===1){osc({bus:'bgm',at:t,f:150,f2:90,d:.5,v:.22,type:'triangle',rev:.5});nz({bus:'bgm',at:t,f:500,d:.2,v:.06,rev:.5})}
  // hat
  if(s%4===2)nz({bus:'bgm',at:t,ft:'highpass',f:8000,d:.05,v:.012});
  // arpeggio dengan delay
  if(s%2===0){const seq=[0,2,1,2,0,2,1,0],n=ch.pad[seq[(s/2)%8]]+12;osc({bus:'bgm',at:t,f:mtof(n),d:.5,v:BG.mode==='tense'?.045:.035,type:'triangle',dly:.6,rev:.3})}
  // melodi lead lambat (bar ganjil)
  if(BG.bar%8===3&&s===0)osc({bus:'bgm',at:t,f:mtof(ch.pad[2]+12),d:bar*1.8,v:.03,a:.8,hold:bar,type:'sine',rev:.9,dly:.3});
  BG.step++;if(BG.step%16===0)BG.bar++;
}
function bgmTick(){if(!AC)return;const spb=60/BG.bpm/4;if(BG.next<AC.currentTime){BG.next=AC.currentTime+.05}while(BG.next<AC.currentTime+.5){bgmStep(BG.next);BG.next+=spb}}
function bgmStart(){if(!AC||BG.on||(ST&&ST.set.muteBgm))return;BG.on=true;BG.next=AC.currentTime+.1;BG.timer=setInterval(bgmTick,40)}
function bgmStop(){BG.on=false;clearInterval(BG.timer)}
function duck(v,time){if(!BGM||!AC)return;const t=AC.currentTime,tgt=ST.set.muteBgm?0:ST.set.bgm*v,tc=Math.max(.04,(time||.45)*.35);BGM.gain.cancelScheduledValues(t);BGM.gain.setTargetAtTime(tgt,t,tc)}
function applyMute(){if(!AC)return;SFX.gain.value=ST.set.muteSfx?0:ST.set.sfx;BGM.gain.value=ST.set.muteBgm?0:ST.set.bgm}

/* =========================================================
   SVG ICONS
   ========================================================= */
const RC={C:'#a8b3c7',B:'#4fc3ff',A:'#b46bff',S:'#ffcc33'};
function ico(kind,c,c2){
  c=c||'#3fb6ff';c2=c2||'#fff';const id='g'+Math.random().toString(36).slice(2,8);
  const def=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`;
  const st=`fill="url(#${id})" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"`;
  const P={
    goggles:`<circle cx="20" cy="32" r="12" ${st}/><circle cx="44" cy="32" r="12" ${st}/><circle cx="20" cy="32" r="5" fill="${c2}" opacity=".85"/><circle cx="44" cy="32" r="5" fill="${c2}" opacity=".85"/><path d="M31 31 H33 M8 30 L2 26 M56 30 L62 26" stroke="${c}" stroke-width="3"/>`,
    visor:`<path ${st} d="M4 24 Q32 10 60 24 L56 42 Q32 50 8 42Z"/><path d="M10 33 H54" stroke="${c2}" stroke-width="4"/><path d="M4 24 L0 18 M60 24 L64 18" stroke="${c}" stroke-width="2.5"/>`,
    earcuff:`<path d="M32 4 Q52 12 48 30 Q44 44 32 48" stroke="url(#${id})" stroke-width="5" fill="none"/><path ${st} d="M30 44 L40 54 L30 62 L20 54Z"/><circle cx="46" cy="22" r="4" fill="${c2}"/>`,
    hoop:`<circle cx="32" cy="30" r="20" fill="none" stroke="url(#${id})" stroke-width="5"/><circle cx="32" cy="50" r="6" ${st}/><circle cx="32" cy="8" r="3" fill="${c2}"/>`,

    helmking:`<path ${st} d="M10 38 Q10 12 32 10 Q54 12 54 38 L50 54 H40 L38 42 H26 L24 54 H14Z"/><path d="M10 38 L6 18 L18 26 L22 6 L32 20 L42 6 L46 26 L58 18 L54 38" ${st}/><path d="M18 34 H46" stroke="${c2}" stroke-width="3"/><circle cx="24" cy="34" r="2.5" fill="#ff1e3c"/><circle cx="40" cy="34" r="2.5" fill="#ff1e3c"/>`,
    voideye:`<path d="M10 4 Q32 44 54 4" stroke="url(#${id})" stroke-width="4" fill="none"/><path ${st} d="M4 40 Q32 14 60 40 Q32 66 4 40Z"/><circle cx="32" cy="40" r="11" fill="#03060d" stroke="${c2}" stroke-width="2"/><ellipse cx="32" cy="40" rx="3" ry="9" fill="${c2}"/><path d="M32 8 V14 M16 14 L20 19 M48 14 L44 19" stroke="${c}" stroke-width="2"/>`,
    ringtime:`<circle cx="32" cy="38" r="16" fill="none" stroke="url(#${id})" stroke-width="6"/><circle cx="32" cy="14" r="11" ${st}/><path d="M32 8 V14 L38 17" stroke="#03060d" stroke-width="2.5" fill="none"/><path d="M21 14 H17 M47 14 H43 M32 3 V0" stroke="${c2}" stroke-width="2"/>`,
    bootdim:`<path ${st} d="M16 4 H38 V34 L56 42 Q62 46 60 56 H10 L14 34Z"/><path d="M14 46 H60 M16 14 H38 M16 24 H38" stroke="${c2}" stroke-width="3"/><path d="M4 58 L16 52 M4 50 L12 46" stroke="${c}" stroke-width="2.5" opacity=".7"/><circle cx="46" cy="50" r="3" fill="${c2}"/>`,
    glovestar:`<path ${st} d="M18 58 V30 L14 18 Q14 12 19 14 L22 24 V8 Q22 4 26 4 Q29 4 29 8 V22 V6 Q29 2 33 2 Q36 2 36 6 V22 V8 Q36 4 40 4 Q43 4 43 8 V26 V14 Q43 10 47 10 Q50 10 50 14 V40 Q50 52 44 58Z"/><path d="M32 26 L35 33 L42 33 L36 38 L38 45 L32 41 L26 45 L28 38 L22 33 L29 33Z" fill="${c2}"/>`,

    windblade:`<path ${st} d="M32 2 Q50 14 46 34 Q40 24 34 22 L34 40 H30 L30 22 Q24 24 18 34 Q14 14 32 2Z"/><rect x="26" y="40" width="12" height="4" ${st}/><rect x="29.5" y="44" width="5" height="12" fill="${c}"/><circle cx="32" cy="59" r="3" ${st}/>`,
    flamesword:`<path ${st} d="M32 2 Q40 12 36 20 Q44 18 42 30 Q40 40 36 42 H28 Q24 40 22 30 Q20 18 28 20 Q24 12 32 2Z"/><path d="M32 12 Q36 22 32 36 Q28 22 32 12Z" fill="${c2}" opacity=".85"/><rect x="16" y="42" width="32" height="5" ${st}/><rect x="29.5" y="47" width="5" height="10" fill="${c}"/><circle cx="32" cy="60" r="3" ${st}/>`,
    katana:`<path ${st} d="M50 2 Q56 24 38 44 L32 40 Q46 24 50 2Z"/><path d="M50 2 Q54 20 40 38" stroke="${c2}" fill="none" stroke-width="1.5"/><ellipse cx="31" cy="44" rx="8" ry="3.5" transform="rotate(-35 31 44)" ${st}/><path d="M28 46 L12 62" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    voidknife:`<path ${st} fill-rule="evenodd" d="M32 2 L42 30 L32 44 L22 30Z M32 14 a5 5 0 1 0 .01 0Z"/><circle cx="32" cy="19" r="3" fill="#000"/><rect x="18" y="42" width="28" height="4" ${st}/><rect x="29.5" y="46" width="5" height="10" fill="${c}"/><path d="M32 56 l4 5 -4 3 -4 -3z" ${st}/>`,
    eclipseblade:`<path ${st} d="M34 2 Q60 10 56 36 Q50 54 30 54 Q46 44 46 30 Q46 14 34 2Z"/><circle cx="26" cy="32" r="16" fill="#0a0212" stroke="${c}" stroke-width="2"/><circle cx="26" cy="32" r="22" fill="none" stroke="${c2}" stroke-width="1" stroke-dasharray="2 4" opacity=".8"/><rect x="24" y="48" width="4" height="12" fill="${c}"/>`,
    fangtwin:`<path ${st} d="M10 6 Q40 10 50 44 Q34 30 22 26 Q26 18 10 6Z"/><path ${st} d="M54 6 Q24 10 14 44 Q30 30 42 26 Q38 18 54 6Z" opacity=".92"/><circle cx="32" cy="30" r="5" fill="${c2}"/><path d="M28 34 L32 60 L36 34" stroke="${c}" stroke-width="3" fill="none"/>`,
    noctisblade:`<path ${st} d="M32 0 L38 8 L38 44 L32 50 L26 44 L26 8Z"/><path d="M32 6 V44" stroke="${c2}" stroke-width="2" opacity=".9"/><path ${st} d="M4 40 Q18 30 26 40 L26 46 Q16 40 8 50Z"/><path ${st} d="M60 40 Q46 30 38 40 L38 46 Q48 40 56 50Z"/><rect x="29" y="50" width="6" height="8" fill="${c}"/><path ${st} d="M32 56 l6 4 -6 4 -6 -4z"/><circle cx="32" cy="26" r="3" fill="#fff"/>`,
    plate:`<path ${st} d="M16 8 L26 4 L32 10 L38 4 L48 8 L52 22 L46 26 L46 56 L18 56 L18 26 L12 22Z"/><path d="M32 10 V56 M20 32 H44" stroke="${c2}" stroke-width="1.5" opacity=".7"/>`,
    frostarmor:`<path ${st} d="M12 10 L18 0 L24 8 L32 4 L40 8 L46 0 L52 10 L54 26 L46 28 L46 58 L18 58 L18 28 L10 26Z"/><path d="M32 16 L38 30 L32 44 L26 30Z" fill="${c2}" opacity=".85"/><path d="M20 38 H44" stroke="${c2}" stroke-width="2" opacity=".6"/>`,
    dragonarmor:`<path ${st} d="M10 14 L20 4 L32 12 L44 4 L54 14 L56 28 L46 30 L46 58 L18 58 L18 30 L8 28Z"/><path d="M20 34 q6 6 12 0 q6 6 12 0 M20 44 q6 6 12 0 q6 6 12 0" stroke="${c2}" fill="none" stroke-width="2"/><path d="M26 16 Q32 24 38 16" stroke="${c2}" stroke-width="2" fill="none"/>`,
    eclipsearmor:`<path ${st} d="M12 12 L24 6 L32 12 L40 6 L52 12 L56 28 L46 30 L46 58 L18 58 L18 30 L8 28Z"/><circle cx="32" cy="34" r="12" fill="#0a0212" stroke="${c2}" stroke-width="2"/><circle cx="36" cy="32" r="9" fill="${c}" opacity=".9"/><path d="M12 12 L6 2 M52 12 L58 2" stroke="${c}" stroke-width="3"/>`,
    kingarmor:`<path ${st} d="M4 20 L10 4 L20 14 L26 6 L32 14 L38 6 L44 14 L54 4 L60 20 L50 30 L46 30 L46 58 L18 58 L18 30 L14 30Z"/><path d="M22 20 L32 30 L42 20 M32 30 V58" stroke="${c2}" stroke-width="2.5" fill="none"/><circle cx="32" cy="38" r="5" fill="${c2}"/>`,
    ringflame:`<circle cx="32" cy="40" r="15" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M32 2 Q40 12 36 20 Q32 26 28 20 Q24 12 32 2Z"/>`,
    ringblood:`<circle cx="32" cy="40" r="15" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M32 4 Q42 18 38 24 Q32 30 26 24 Q22 18 32 4Z"/>`,
    ringsov:`<circle cx="32" cy="42" r="14" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M18 22 L32 4 L46 22 L40 28 H24Z"/><circle cx="32" cy="18" r="3" fill="${c2}"/>`,
    ringfang:`<circle cx="32" cy="38" r="15" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M26 4 Q44 6 40 26 Q36 18 30 22Z"/><path ${st} d="M38 4 Q22 8 26 28 Q30 20 36 22Z" opacity=".8"/>`,
    ringking:`<circle cx="32" cy="44" r="13" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M12 24 L8 6 L20 16 L32 2 L44 16 L56 6 L52 24 Q32 32 12 24Z"/><circle cx="32" cy="16" r="4" fill="${c2}"/>`,
    moonpend:`<path d="M10 6 Q32 52 54 6" stroke="url(#${id})" stroke-width="4" fill="none"/><path ${st} d="M38 34 A12 12 0 1 1 28 52 A9 9 0 1 0 38 34Z"/>`,
    fangneck:`<path d="M10 6 Q32 46 54 6" stroke="url(#${id})" stroke-width="4" fill="none"/><path ${st} d="M24 30 Q40 34 36 58 Q32 48 28 48Z"/><path ${st} d="M40 30 Q24 34 28 58 Q32 48 36 48Z" opacity=".7"/>`,
    icecrystal:`<path d="M10 6 Q32 46 54 6" stroke="url(#${id})" stroke-width="4" fill="none"/><path ${st} d="M32 30 L42 44 L32 62 L22 44Z"/><path ${st} d="M20 36 L24 46 L18 52Z M44 36 L40 46 L46 52Z"/><path d="M32 30 V62" stroke="${c2}" opacity=".7"/>`,
    capecrack:`<path ${st} d="M14 4 H50 L58 60 L46 52 L40 62 L32 52 L24 62 L18 52 L6 60Z"/><path d="M32 4 L26 18 L34 26 L24 40 L32 50" stroke="${c2}" stroke-width="2.5" fill="none"/><path d="M26 18 L16 20 M34 26 L44 24" stroke="${c2}" stroke-width="1.5"/>`,
    foxseal:`<path ${st} d="M8 8 L22 18 H42 L56 8 L52 36 Q32 62 12 36Z"/><path d="M22 36 L28 40 M42 36 L36 40" stroke="#03060d" stroke-width="3"/><path d="M28 48 L32 52 L36 48" stroke="${c2}" stroke-width="2" fill="none"/>`,
    rockegg:`<path ${st} d="M32 4 L48 14 L54 34 L46 56 H18 L10 34 L16 14Z"/><path d="M32 4 L28 24 L38 34 L26 46 M16 14 L28 24 M48 14 L38 34" stroke="${c2}" stroke-width="2" fill="none"/><circle cx="34" cy="34" r="4" fill="${c2}"/>`,
    lynxeye:`<path ${st} d="M4 32 Q32 4 60 32 Q32 60 4 32Z"/><path d="M32 12 Q40 32 32 52 Q24 32 32 12Z" fill="#03060d"/><path d="M8 14 L16 24 M56 14 L48 24" stroke="${c}" stroke-width="3"/>`,
    feather:`<path ${st} d="M12 60 Q10 20 40 4 Q54 24 34 52 Q24 56 12 60Z"/><path d="M12 60 Q28 34 40 8" stroke="${c2}" stroke-width="2" fill="none"/><path d="M22 44 L34 40 M26 34 L38 28" stroke="${c2}" stroke-width="1.5"/>`,
    dragoneye:`<circle cx="32" cy="32" r="26" ${st}/><path d="M32 8 Q44 32 32 56 Q20 32 32 8Z" fill="#03060d"/><circle cx="32" cy="32" r="5" fill="${c2}"/><path d="M6 20 L16 26 M58 20 L48 26 M6 44 L16 38 M58 44 L48 38" stroke="${c}" stroke-width="2.5"/>`,

    necklace:`<path d="M10 8 Q32 58 54 8" fill="none" stroke="${c}" stroke-width="3"/><path d="M16 12 Q32 46 48 12" fill="none" stroke="${c2}" stroke-width="1" opacity=".6"/><path ${st} d="M32 44 L41 54 L32 63 L23 54Z"/>`,
    scarf:`<path ${st} d="M10 14 Q32 28 54 14 L54 26 Q32 40 10 26Z"/><path ${st} d="M38 30 L52 60 L40 56 L34 62 L28 32Z"/>`,
    dagger:`<path ${st} d="M32 4 L38 34 L32 40 L26 34 Z"/><rect x="20" y="38" width="24" height="4" ${st}/><rect x="29.5" y="42" width="5" height="12" fill="${c}"/><circle cx="32" cy="57" r="3.5" ${st}/>`,
    sword:`<path ${st} d="M32 2 L36 8 L36 40 L28 40 L28 8 Z"/><path ${st} d="M18 40 h28 l-3 5 h-22z"/><rect x="29.5" y="45" width="5" height="12" fill="${c}"/><path ${st} d="M32 56 l4 4 -4 4 -4 -4z"/>`,
    armor:`<path ${st} d="M14 12 L24 6 Q32 12 40 6 L50 12 L54 26 L46 28 L46 56 L18 56 L18 28 L10 26 Z"/><path d="M32 12 V56 M22 30 H42" stroke="${c}" stroke-width="1.5" fill="none" opacity=".7"/>`,
    robe:`<path ${st} d="M22 6 Q32 14 42 6 L52 20 L48 58 L16 58 L12 20 Z"/><path d="M32 14 L26 58 M32 14 L38 58" stroke="${c}" fill="none" opacity=".7"/><circle cx="32" cy="22" r="3" fill="${c2}"/>`,
    potion:`<path ${st} d="M26 6 h12 v4 h-2 v10 l12 14 q6 12 -4 20 q-12 6 -24 0 q-10 -8 -4 -20 l12 -14 v-10 h-2z"/><path d="M18 38 q14 6 28 0" stroke="${c2}" fill="none" stroke-width="2" opacity=".8"/><circle cx="27" cy="44" r="2.5" fill="#fff" opacity=".8"/>`,
    crystal:`<path ${st} d="M32 4 L48 22 L40 58 L24 58 L16 22 Z"/><path d="M16 22 H48 M32 4 L28 22 L32 58 L36 22 Z" stroke="${c2}" fill="none" opacity=".7"/>`,
    rune:`<rect x="12" y="8" width="40" height="48" rx="6" ${st}/><path d="M24 18 L40 18 L28 32 L40 46 L24 46" stroke="${c2}" stroke-width="3" fill="none"/>`,
    key:`<circle cx="22" cy="22" r="12" ${st}/><circle cx="22" cy="22" r="5" fill="#03060d"/><path ${st} d="M30 30 L54 54 L48 58 L44 54 L40 58 L36 54 L40 50 L26 36Z"/>`,
    box:`<path ${st} d="M8 22 L32 12 L56 22 L56 50 L32 60 L8 50 Z"/><path d="M8 22 L32 32 L56 22 M32 32 V60" stroke="${c2}" fill="none"/><path d="M20 17 L44 27" stroke="${c2}" stroke-width="3"/>`,
    ring:`<circle cx="32" cy="38" r="16" fill="none" stroke="url(#${id})" stroke-width="6"/><path ${st} d="M32 6 L40 16 L32 26 L24 16Z"/>`,
    gem:`<path ${st} d="M14 22 L24 10 H40 L50 22 L32 56 Z"/><path d="M14 22 H50 M24 10 L32 22 L40 10 M32 22 V56" stroke="${c2}" fill="none" opacity=".7"/>`,
    gold:`<circle cx="26" cy="36" r="16" ${st}/><circle cx="38" cy="28" r="16" ${st}/><text x="38" y="34" font-size="16" text-anchor="middle" fill="${c}" font-family="Orbitron" font-weight="900">G</text>`,
    shadow:`<path fill="url(#${id})" stroke="${c}" stroke-width="1.5" d="M32 4 Q46 6 48 22 L50 36 Q54 44 48 50 L44 60 H20 L16 50 Q10 44 14 36 L16 22 Q18 6 32 4Z"/><path d="M22 26 L29 29 M42 26 L35 29" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 4 L24 16 M44 4 L40 16" stroke="${c}" stroke-width="2"/>`,
    ant:`<ellipse cx="32" cy="18" rx="10" ry="9" ${st}/><ellipse cx="32" cy="38" rx="9" ry="12" ${st}/><path d="M24 30 L10 22 M24 40 L8 44 M40 30 L54 22 M40 40 L56 44 M26 10 L18 2 M38 10 L46 2" stroke="${c}" stroke-width="2.5"/><circle cx="28" cy="17" r="2" fill="#f33"/><circle cx="36" cy="17" r="2" fill="#f33"/>`,
    knight:`<path ${st} d="M18 30 Q18 8 32 6 Q46 8 46 30 L46 44 L18 44Z"/><rect x="22" y="24" width="20" height="4" fill="#03060d"/><path d="M32 6 Q40 -2 52 4 Q42 6 40 12" stroke="#ff3355" stroke-width="3" fill="none"/><path ${st} d="M14 44 H50 L44 60 H20Z"/>`,
    player:`<circle cx="32" cy="18" r="10" ${st}/><path ${st} d="M12 60 Q14 34 32 32 Q50 34 52 60Z"/><path d="M26 18 L30 19 M38 18 L34 19" stroke="#9ff" stroke-width="2.5"/>`,
    skull:`<path ${st} d="M32 6 Q52 6 52 28 Q52 38 44 42 V52 H20 V42 Q12 38 12 28 Q12 6 32 6Z"/><circle cx="24" cy="28" r="5" fill="#03060d"/><circle cx="40" cy="28" r="5" fill="#03060d"/>`,
    bolt:`<path ${st} d="M36 4 L14 36 H30 L26 60 L50 26 H34Z"/>`,
    flame:`<path ${st} d="M32 6 C38 18 52 24 52 38 C52 50 43 58 32 58 C21 58 12 50 12 38 C12 28 19 22 24 16 C23 23 28 26 28 20 C28 14 30 9 32 6Z"/><path d="M32 30 C35 36 41 39 41 46 C41 51 37 54 32 54 C27 54 23 51 23 46 C23 40 28 36 32 30Z" fill="${c2}" opacity=".85"/>`,
    eye:`<path ${st} d="M4 32 Q32 6 60 32 Q32 58 4 32Z"/><circle cx="32" cy="32" r="9" fill="#03060d"/><circle cx="32" cy="32" r="4" fill="${c2}"/>`,
    wind:`<path d="M6 22 H40 Q50 22 50 14 Q50 8 44 8 M6 34 H52 Q60 34 60 42 Q60 50 52 50 M6 46 H30" stroke="url(#${id})" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    ghost:`<path ${st} d="M14 58 V28 Q14 8 32 8 Q50 8 50 28 V58 L44 52 L38 58 L32 52 L26 58 L20 52Z"/><circle cx="25" cy="28" r="3.5" fill="#fff"/><circle cx="39" cy="28" r="3.5" fill="#fff"/>`,
    helm:`<path ${st} d="M12 36 Q12 8 32 8 Q52 8 52 36 L48 50 H38 L36 36 H28 L26 50 H16Z"/><path d="M20 30 H44" stroke="${c2}" stroke-width="3"/>`,
    crown:`<path ${st} d="M8 48 L12 18 L24 32 L32 10 L40 32 L52 18 L56 48Z"/><rect x="8" y="48" width="48" height="8" ${st}/><circle cx="32" cy="40" r="4" fill="${c2}"/>`,
    glove:`<path ${st} d="M18 58 V30 L14 18 Q14 12 19 14 L22 24 V8 Q22 4 26 4 Q29 4 29 8 V22 V6 Q29 2 33 2 Q36 2 36 6 V22 V8 Q36 4 40 4 Q43 4 43 8 V26 V14 Q43 10 47 10 Q50 10 50 14 V40 Q50 52 44 58Z"/><path d="M18 46 H46" stroke="${c2}" stroke-width="3"/>`,
    boot:`<path ${st} d="M18 4 H36 V36 L54 44 Q60 48 58 56 H12 L16 36Z"/><path d="M16 48 H58 M18 16 H36" stroke="${c2}" stroke-width="3"/>`,
    mask:`<path ${st} d="M8 20 Q32 4 56 20 Q56 44 32 60 Q8 44 8 20Z"/><path d="M16 26 L28 30 L16 34Z M48 26 L36 30 L48 34Z" fill="#03060d"/><path d="M22 46 Q32 52 42 46" stroke="${c2}" stroke-width="3" fill="none"/><path d="M14 14 L8 2 L22 12 M50 14 L56 2 L42 12" ${st}/>`,
    neck:`<path d="M10 10 Q32 50 54 10" stroke="url(#${id})" stroke-width="5" fill="none"/><path ${st} d="M32 34 L42 46 L32 60 L22 46Z"/>`,
    ear:`<circle cx="32" cy="14" r="6" fill="none" stroke="url(#${id})" stroke-width="4"/><path ${st} d="M32 20 L42 40 L32 60 L22 40Z"/>`,
    paw:`<ellipse cx="32" cy="42" rx="14" ry="12" ${st}/><circle cx="14" cy="26" r="6" ${st}/><circle cx="24" cy="14" r="6" ${st}/><circle cx="40" cy="14" r="6" ${st}/><circle cx="50" cy="26" r="6" ${st}/>`,
    book:`<path ${st} d="M8 10 Q20 6 32 12 Q44 6 56 10 V54 Q44 50 32 56 Q20 50 8 54Z"/><path d="M32 12 V56" stroke="${c2}" stroke-width="2"/><path d="M14 20 H26 M14 28 H26 M38 20 H50 M38 28 H50" stroke="${c2}" stroke-width="2" opacity=".7"/>`,
    core:`<circle cx="32" cy="32" r="20" ${st}/><circle cx="32" cy="32" r="9" fill="${c2}"/><path d="M32 2 V12 M32 52 V62 M2 32 H12 M52 32 H62" stroke="${c}" stroke-width="3"/>`,
    cape:`<path ${st} d="M16 6 H48 L54 58 L44 52 L38 60 L32 52 L26 60 L20 52 L10 58Z"/><path d="M16 6 Q32 18 48 6" stroke="${c2}" stroke-width="3" fill="none"/>`,
    gift:`<rect x="10" y="26" width="44" height="32" ${st}/><rect x="6" y="18" width="52" height="10" ${st}/><path d="M32 18 V58" stroke="${c2}" stroke-width="4"/><path d="M32 18 Q20 4 16 14 Q16 20 32 18 Q44 4 48 14 Q48 20 32 18" stroke="${c}" fill="none" stroke-width="2"/>`
  };
  return `<svg viewBox="0 0 64 64">${def}${P[kind]||P.crystal}</svg>`;
}

/* =========================================================
   DATA
   ========================================================= */
const TYPE_NAME={weapon:'SENJATA',armor:'ARMOR',acc:'AKSESORI',potion:'RAMUAN',mat:'MATERIAL',special:'SPESIAL'};
const ITEMS={
  w_dagger:{n:'Belati Baja Hunter',type:'weapon',r:'C',price:1200,icon:'dagger',stats:{STR:4,AGI:2},desc:'Belati standar dari Asosiasi Hunter. Ringan dan andal untuk dungeon tingkat rendah.'},
  w_kasaka:{n:'Taring Racun Vipera',type:'weapon',r:'B',price:4800,icon:'dagger',stats:{STR:9,AGI:5},eff:'Racun: 8% peluang melumpuhkan musuh selama 2 detik.',desc:'Ditempa dari taring ular raksasa Vipera. Bilahnya masih meneteskan bisa.'},
  w_knight:{n:'Pedang Ksatria Penjaga',type:'weapon',r:'A',price:12500,icon:'sword',stats:{STR:18,VIT:6},eff:'Serangan berat +15%.',desc:'Pedang milik ksatria penjaga kastil iblis. Berat namun mematikan.'},
  w_baruka:{n:'Belati Raja Elf Es Morvak',type:'weapon',r:'A',price:16000,icon:'dagger',stats:{STR:15,AGI:14},fx:{spd:20},eff:'Kecepatan serangan +20%. Bonus set bila dipakai berpasangan.',desc:'Belati dari Morvak, raja elf es. Dingin menusuk sampai ke tulang.'},
  w_kamish:{n:'Murka Drakar',type:'weapon',r:'S',price:48000,icon:'dagger',stats:{STR:35,AGI:22,PER:10},eff:'Damage +8% setelah gelombang 2 atau di mode khusus.',desc:'Ditempa dari taring naga Drakar. Hanya ada sepasang di seluruh dunia.',stock:1},
  a_leather:{n:'Rompi Kulit Serigala',type:'armor',r:'C',price:900,icon:'armor',stats:{VIT:4},desc:'Rompi sederhana dari kulit serigala besi.'},
  a_hunter:{n:'Zirah Asosiasi Hunter',type:'armor',r:'B',price:3900,icon:'armor',stats:{VIT:9,STR:2},desc:'Zirah standar Hunter rank B. Tahan terhadap cakar monster.'},
  a_knight:{n:'Jubah Ksatria Hitam',type:'armor',r:'A',price:13800,icon:'robe',stats:{VIT:16,AGI:6},eff:'Mengurangi damage sihir 12%.',desc:'Jubah gelap yang menyerap cahaya. Dipakai para ksatria malam.'},
  a_monarch:{n:'Jubah Pewaris Malam',type:'armor',r:'S',price:52000,icon:'robe',stats:{VIT:30,INT:15,AGI:12},eff:'Prajurit kelam +10% semua stat. Damage diterima -4%.',desc:'Jubah sang Pewaris. Kelam tunduk pada pemakainya.',stock:1},
  r_mana:{n:'Cincin Batu Mana',type:'acc',r:'B',price:4200,icon:'ring',stats:{INT:10},eff:'Regenerasi MP +2 per tick.',desc:'Cincin bertatahkan batu mana murni.'},
  r_demon:{n:'Kalung Ratu Iblis',type:'acc',r:'A',price:15000,icon:'ring',stats:{INT:14,PER:8},eff:'Konsumsi MP skill -15%.',desc:'Kalung ratu iblis dari Kastil Iblis lantai 76.'},
  p_hp:{n:'Ramuan Pemulih HP',type:'potion',r:'C',price:150,icon:'potion',col:'#ff4d6a',use:{hp:120},eff:'Memulihkan 120 HP.',desc:'Ramuan merah standar. Wajib dibawa ke setiap dungeon.'},
  p_mp:{n:'Ramuan Mana',type:'potion',r:'C',price:160,icon:'potion',col:'#3fb6ff',use:{mp:60},eff:'Memulihkan 60 MP.',desc:'Ramuan biru yang berkilau samar.'},
  p_full:{n:'Ramuan Penghilang Lelah',type:'potion',r:'A',price:1800,icon:'potion',col:'#46f0a0',use:{hp:999999,mp:999999},eff:'Memulihkan seluruh HP dan MP.',desc:'Menghapus lelah seketika. Langka dan berharga.'},
  p_elixir:{n:'Embun Suar',type:'potion',r:'S',price:30000,icon:'potion',col:'#ffcc33',use:{hp:999,mp:999,exp:400},eff:'Pulih penuh dan memberi 400 EXP.',desc:'Elixir legendaris yang bisa menyembuhkan penyakit apa pun.',stock:2},
  m_stone:{n:'Batu Mana Tingkat Tinggi',type:'mat',r:'B',price:2500,icon:'crystal',use:{gem:60},eff:'Kristalkan menjadi 60 Gem.',desc:'Batu mana padat dari inti monster rank B.'},
  m_rune:{n:'Batu Rune: Kitab',type:'mat',r:'A',price:9000,icon:'rune',use:{book:3},eff:'Memberi 3 Kitab Skill.',desc:'Batu rune yang menyimpan rahasia menghilang dari pandangan.',stock:1},
  m_key:{n:'Kunci Dungeon Instan',type:'mat',r:'A',price:7500,icon:'key',use:{key:1},eff:'Hadiah dungeon berikutnya x2.',desc:'Kunci menuju dungeon instan yang hanya bisa dimasuki pemiliknya.'},
  m_ess:{n:'Kristal Esensi Mana',type:'mat',r:'B',price:3500,icon:'crystal',evo:1,eff:'Material evolusi senjata.',desc:'Kristal mana murni dari inti bos dungeon. Dibutuhkan untuk membangkitkan senjata.'},
  m_shess:{n:'Esensi Kelam',type:'mat',r:'A',price:8000,icon:'ghost',evo:1,eff:'Material evolusi prajurit kelam.',desc:'Pecahan jiwa yang tertinggal setelah ekstraksi. Membuat kelam naik pangkat.'},
  m_awk:{n:'Batu Kebangkitan',type:'mat',r:'S',price:26000,icon:'rune',evo:1,eff:'Material evolusi Player.',desc:'Batu langka yang hanya muncul dari bos gerbang tingkat tinggi. Memicu kebangkitan sang Player.'},
  x_box:{n:'Kotak Hadiah Acak',type:'special',r:'B',price:3000,icon:'box',use:{box:1},eff:'Berisi Gold 1.000 – 12.000 atau Gem.',desc:'Tidak ada yang tahu isinya, bahkan Oracle.'},
  x_gem:{n:'Paket 500 Gem',type:'special',r:'A',price:20000,icon:'gem',use:{gem:500},eff:'Langsung menambah 500 Gem.',desc:'Tukar Gold menjadi Gem untuk pemanggilan.'}
};
Object.assign(ITEMS,{
  o_knife:{n:'Belati Kedua Hunter',type:'weapon',slot:'off',r:'C',price:1500,icon:'dagger',stats:{AGI:4},desc:'Belati cadangan untuk tangan kiri. Membuka gaya dua belati.'},
  o_baruka:{n:'Belati Kembar Morvak',type:'weapon',slot:'off',r:'A',price:15500,icon:'dagger',stats:{AGI:12,STR:6},eff:'Bonus set dengan Belati Raja Elf Es Morvak: kecepatan +10%.',desc:'Pasangan dari belati raja elf es.'},
  o_fang:{n:'Taring Kelam Kembar',type:'weapon',slot:'off',r:'S',price:46000,icon:'dagger',stats:{AGI:22,STR:14,PER:6},eff:'Serangan dasar ke-4 memanggil tebasan kelam.',desc:'Taring yang lahir dari kelam sang Pewaris sendiri.'},
  h_hood:{n:'Tudung Hunter Malam',type:'armor',slot:'head',r:'C',price:1100,icon:'helm',stats:{AGI:2,PER:2},vis:{acc:{hood:'#161b2c'}},desc:'Tudung gelap untuk berburu di dungeon tanpa cahaya.'},
  h_visor:{n:'Visor Taktis Asosiasi',type:'armor',slot:'head',r:'B',price:4400,icon:'helm',stats:{PER:8},vis:{acc:{visor:'#3fe0ff'}},eff:'Peluang kritis +3%.',desc:'Visor dengan pemindai mana. Menandai titik lemah musuh.'},
  h_horn:{n:'Tanduk Raja Iblis',type:'armor',slot:'head',r:'A',price:14800,icon:'crown',stats:{STR:10,INT:6},vis:{acc:{horns:'#1a0610'}},desc:'Tanduk yang dipatahkan dari Barzul sang Raja Iblis.'},
  h_crown:{n:'Mahkota Duri Pewaris',type:'armor',slot:'head',r:'S',price:50000,icon:'crown',stats:{STR:12,INT:12,VIT:10},vis:{acc:{crown:'#ffcc33'}},eff:'Semua prajurit kelam +8% kekuatan.',desc:'Mahkota yang hanya mau dipakai oleh penguasa sejati.'},
  fc_oni:{n:'Topeng Oni Gerbang Karmin',type:'acc',slot:'face',r:'A',price:12000,icon:'mask',stats:{STR:8,VIT:4},vis:{acc:{mask:'#7a0a18'}},eff:'Damage ke bos +5%.',desc:'Topeng iblis dari Gerbang Karmin. Senyumnya tidak pernah pudar.'},
  fc_rune:{n:'Lensa Rune Penglihat',type:'acc',slot:'face',r:'B',price:5200,icon:'eye',stats:{PER:7,INT:3},vis:{acc:{patch:'#7fd3ff'}},desc:'Lensa berukir rune yang melihat aliran mana.'},
  e_cry:{n:'Anting Kristal Mana',type:'acc',slot:'ear',r:'B',price:3800,icon:'ear',stats:{INT:6},vis:{acc:{ear:'#7fd3ff'}},desc:'Kristal kecil yang berdenting saat mana mengalir.'},
  e_blood:{n:'Anting Darah Iblis',type:'acc',slot:'ear',r:'A',price:11800,icon:'ear',stats:{STR:6,PER:6},vis:{acc:{ear:'#ff3355'}},desc:'Tetesan darah iblis yang membeku.'},
  n_scarf:{n:'Syal Kelam Berkibar',type:'acc',slot:'neck',r:'B',price:4600,icon:'neck',stats:{AGI:7},vis:{acc:{scarf:'#1d1436'}},desc:'Syal yang terus berkibar walau tidak ada angin.'},
  n_red:{n:'Syal Pemburu Merah',type:'acc',slot:'neck',r:'A',price:12600,icon:'neck',stats:{AGI:10,STR:5},vis:{acc:{scarf:'#7a0a18'}},desc:'Syal merah legenda para pemburu S-Rank.'},
  g_leather:{n:'Sarung Tangan Kulit',type:'armor',slot:'hands',r:'C',price:800,icon:'glove',stats:{STR:2,AGI:1},vis:{glove:'#2a1f18'},desc:'Sarung tangan pemula.'},
  g_gaunt:{n:'Gauntlet Ksatria Merah',type:'armor',slot:'hands',r:'A',price:13200,icon:'glove',stats:{STR:11,VIT:5},vis:{glove:'#5a0a18'},desc:'Gauntlet milik ksatria pengawal Vargo.'},
  f_boot:{n:'Sepatu Lari Hunter',type:'armor',slot:'feet',r:'C',price:900,icon:'boot',stats:{AGI:4},vis:{boot:'#1a1f2e'},desc:'Sepatu ringan untuk kabur dari gerbang yang pecah.'},
  f_shadow:{n:'Sepatu Langkah Kelam',type:'armor',slot:'feet',r:'A',price:14000,icon:'boot',stats:{AGI:14},vis:{boot:'#1a0d33'},eff:'Cooldown menghindar -10%.',desc:'Langkahnya tidak meninggalkan suara.'},
  c_red:{n:'Jubah Compang Gerbang Karmin',type:'armor',slot:'cape',r:'B',price:5000,icon:'cape',stats:{VIT:6,STR:3},vis:{cape:'#5a0a18',cape2:'#14030a',capeRim:'#ff4d6a'},desc:'Robek oleh badai salju di dalam Gerbang Karmin.'},
  c_frost:{n:'Mantel Raja Es',type:'armor',slot:'cape',r:'A',price:14500,icon:'cape',stats:{VIT:10,INT:8},vis:{cape:'#1a3350',cape2:'#0a1626',capeRim:'#bfeaff'},desc:'Mantel dari bulu raksasa es.'},
  c_void:{n:'Jubah Kekosongan',type:'armor',slot:'cape',r:'S',price:49000,icon:'cape',stats:{VIT:18,AGI:12,INT:10},vis:{cape:'#06020c',cape2:'#000000',capeRim:'#b56bff',capeLen:150},eff:'Damage diterima -8%.',desc:'Ditenun dari celah antara dunia dan dimensi kelam.'},
  r_wolf:{n:'Cincin Taring Serigala',type:'acc',slot:'ring',r:'C',price:1300,icon:'ring',stats:{STR:3},desc:'Cincin dari taring serigala besi.'},
  r_blood:{n:'Cincin Darah Iblis',type:'acc',slot:'ring',r:'A',price:13500,icon:'ring',stats:{STR:9,PER:5},eff:'Lifesteal +1%.',desc:'Berdenyut seperti jantung yang masih hidup.'},
  m_core:{n:'Inti Monster',type:'mat',r:'C',price:600,icon:'core',eff:'Material upgrade level senjata, kelam, dan pet.',desc:'Inti mana kecil dari monster. Dasar dari semua penguatan.'},
  m_book:{n:'Kitab Skill',type:'mat',r:'B',price:4200,icon:'book',eff:'Material upgrade skill aktif dan evolusi skill pasif.',desc:'Kitab berisi catatan teknik para Hunter terdahulu.'},
  s_wolf:{n:'Segel: Anak Serigala Kelam',type:'special',r:'B',price:9000,icon:'paw',use:{pet:'pet_wolf'},eff:'Membuka pet Anak Serigala Kelam.',desc:'Segel berisi jiwa serigala muda.',stock:1},
  s_snake:{n:'Segel: Ular Vipera Mini',type:'special',r:'B',price:9500,icon:'paw',use:{pet:'pet_snake'},eff:'Membuka pet Ular Vipera Mini.',desc:'Ular kecil yang lahir dari sisik Vipera.',stock:1},
  s_ant:{n:'Segel: Rakshi Kecil',type:'special',r:'A',price:22000,icon:'paw',use:{pet:'pet_ant'},eff:'Membuka pet Rakshi Kecil.',desc:'Larva serangga yang setia pada sang Raja.',stock:1},
  s_drake:{n:'Segel: Kaisel Muda',type:'special',r:'S',price:60000,icon:'paw',use:{pet:'pet_drake'},eff:'Membuka pet Kaisel Muda.',desc:'Telur wyvern langit. Kelak menjadi tunggangan sang Pewaris.',stock:1}
});
ITEMS.r_mana.slot='ring';ITEMS.r_demon.slot='neck';ITEMS.r_demon.vis={acc:{neck:'#ff3355'}};ITEMS.w_knight.wt='sword';
ITEMS.a_hunter.vis={armor:true};ITEMS.a_knight.vis={armor:true,pal:{metal:'#14101e',metal2:'#2c2244'}};ITEMS.a_monarch.vis={armor:true,paulSpike:true,pal:{metal:'#0d0718',metal2:'#3a2466'}};
TYPE_NAME.pet='PET';
const SLOTS=[['weapon','Senjata','dagger'],['off','Tangan Kiri','dagger'],['head','Kepala','helm'],['face','Wajah','mask'],['ear','Anting','ear'],['neck','Leher','neck'],['armor','Zirah','armor'],['cape','Jubah','cape'],['hands','Tangan','glove'],['feet','Kaki','boot'],['ring1','Cincin I','ring'],['ring2','Cincin II','ring']];
const slotFor=id=>{const it=ITEMS[id];return it.slot||(it.type==='weapon'?'weapon':it.type==='armor'?'armor':'ring')};
const isEq=id=>Object.values(ST.eq).includes(id);
function clampVitals(){try{const mh=maxHp(),mm=maxMp();if(ST.hp>mh)ST.hp=mh;if(ST.mp>mm)ST.mp=mm}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
function equipId(id){const s=slotFor(id);let t=s;if(s==='ring'){if(ST.eq.ring1===id&&(ST.inv[id]||0)<2)return;t=!ST.eq.ring1?'ring1':!ST.eq.ring2?'ring2':'ring1'}ST.eq[t]=id;clampVitals()}
function unequipId(id){for(const s in ST.eq)if(ST.eq[s]===id)ST.eq[s]=null;clampVitals()}
const PETS={
  pet_orb:{n:['Roh Mana Kecil','Roh Mana Berputar','Roh Arcana','Roh Mahkota Surya'],r:'C',st:{INT:3,PER:1},eff:'Regenerasi MP battle +25%. Menembakkan bola mana.',col:'#7fd3ff',fly:1},
  pet_wolf:{n:['Anak Serigala','Serigala Kelam','Serigala Neraka','Fenrir Pewaris'],r:'B',st:{AGI:4,STR:2},eff:'Menerkam musuh. Peluang kritis +4%.',col:'#8a5cff'},
  pet_snake:{n:['Ular Vipera Mini','Ular Kelam','Ular Darah','Naga Sisik Emas'],r:'B',st:{STR:2,PER:4},eff:'Semburan racun yang mengurangi serangan musuh 10%.',col:'#5affc8'},
  pet_ant:{n:['Rakshi Kecil','Rakshi Pelayan','Rakshi Ksatria','Rakshi Sang Pangeran'],r:'A',st:{STR:6,VIT:3},eff:'Mencakar beruntun 3 kali.',col:'#c9a0ff'},
  pet_drake:{n:['Kaisel Muda','Kaisel Kelam','Kaisel Api','Kaisel Raja Langit'],r:'S',st:{STR:5,AGI:5,INT:5},eff:'Menyemburkan api kelam. Ultimate terisi 15% lebih cepat.',col:'#c9a0ff',fly:1}};
const PET_EVO_COST=[[2,8000,0],[4,20000,0],[6,45000,1]];
const petObj=k=>ST.pets[k]||{lv:1,evo:0};
function petBonus(stat){const k=ST.pet;if(!k||!PETS[k]||!ST.pets[k])return 0;const p=ST.pets[k],v=PETS[k].st[stat]||0;return Math.round(v*(1+(p.lv-1)*.1)*(1+p.evo*.6))}
const petPow=()=>{const k=ST.pet;if(!k)return 0;const p=petObj(k);return Math.round((8+Object.values(PETS[k].st).reduce((a,b)=>a+b,0)*2)*(1+(p.lv-1)*.12)*(1+p.evo*.7))};
const lvCost=(lv,ev,base)=>({gold:Math.round(base*(ev+1)*lv),core:1+Math.floor(lv/3)+ev});
const PAS=[
  {id:'will',lv:1,icon:'skull',n:['Tekad Teguh','Tekad Baja','Tekad Sang Pewaris'],d:['Bertahan dengan 1 HP dari serangan mematikan, sekali per battle.','Seperti sebelumnya, lalu memulihkan 25% HP.','Bangkit dengan 40% HP, kebal 2 detik, dan damage +30% selama 8 detik.']},
  {id:'mana',lv:2,icon:'crystal',n:['Aliran Mana','Sungai Mana','Samudra Mana'],d:['Regenerasi MP battle +30%.','Regenerasi MP battle +60%.','Regenerasi MP battle +100%. Skill biaya MP -15%.'],v:[.3,.6,1]},
  {id:'crit',lv:3,icon:'eye',n:['Mata Pemburu','Mata Elang','Mata Pewaris'],d:['Peluang kritis +5%, damage kritis +20%.','Peluang kritis +10%, damage kritis +40%.','Peluang kritis +18%, damage kritis +80%.'],v:[.05,.1,.18],v2:[.2,.4,.8]},
  {id:'swift',lv:4,icon:'wind',n:['Langkah Ringan','Langkah Kelam','Langkah Pewaris'],d:['Jendela kebal menghindar +60 ms.','Jendela kebal +120 ms, cooldown menghindar -20%.','Jendela kebal +200 ms, cooldown -30%. Perfect dodge memicu serangan balik otomatis.'],v:[60,120,200],v2:[0,.2,.3]},
  {id:'vamp',lv:6,icon:'gem',n:['Haus Darah','Pesta Darah','Raja Vampir'],d:['Memulihkan HP sebesar 2% damage.','Memulihkan HP sebesar 4% damage.','Memulihkan HP sebesar 7% damage. Kritis memulihkan 2x lipat.'],v:[.02,.04,.07]}];
const PAS_COST=[null,[3,8000,0],[6,25000,1]];
const pas=id=>(ST.pas&&ST.pas[id])||0;
function pasV(key){const P=id=>PAS.find(x=>x.id===id),st=pas;
  if(key==='crit'){const s=st('crit');return (s?P('crit').v[s-1]:0)+(ST.eq.head==='h_visor'?.03:0)+(ST.pet==='pet_wolf'?.04:0)}
  if(key==='critD'){const s=st('crit');return s?P('crit').v2[s-1]:0}
  if(key==='mana'){const s=st('mana');return (s?P('mana').v[s-1]:0)+(ST.pet==='pet_orb'?.25:0)}
  if(key==='swiftInv'){const s=st('swift');return s?P('swift').v[s-1]:0}
  if(key==='swiftCD'){const s=st('swift');return (s?P('swift').v2[s-1]:0)+(ST.eq.feet==='f_shadow'?.1:0)}
  if(key==='vamp'){const s=st('vamp');return (s?P('vamp').v[s-1]:0)+(ST.eq.ring1==='r_blood'||ST.eq.ring2==='r_blood'?.01:0)}
  return 0}
const SKLV=id=>(ST.sklv&&ST.sklv[id])||1;
const skTier=id=>SKLV(id)>=10?2:SKLV(id)>=5?1:0;
const skMul=id=>1+(SKLV(id)-1)*.12;
const skCost=lv=>({gold:900*lv,book:Math.ceil(lv/2)});
const GFXP={
  low:{dpr:.75,part:.2,bloom:0,fps:30,bgParts:14,shadow:0,emb:8,blur:0,desc:'DPR 0.75x • Tanpa Glow/Blur • 30 FPS'},
  med:{dpr:1.5,part:1.0,bloom:1.0,fps:60,bgParts:60,shadow:1.0,emb:38,blur:1,desc:'DPR 1.5x • Hologram Halus • 60 FPS'},
  high:{dpr:1.5,part:1.0,bloom:1.0,fps:60,bgParts:65,shadow:1,emb:42,blur:1,desc:'DPR 1.5x • Bloom Penuh • 60 FPS'},
  ultra:{dpr:2.0,part:1.6,bloom:1.65,fps:60,bgParts:120,shadow:1.6,emb:75,blur:1,desc:'DPR 2.0x • Ultra Aurora, Konstelasi & Bloom • 60 FPS'}
};
window.applyInstantUi=()=>{try{const on=!!(ST&&ST.set&&ST.set.instantUi);document.body.classList.toggle('instant-ui',on)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
window.fastMs=ms=>(ST&&ST.set&&ST.set.instantUi)?0:ms;
function applyGfx(){const L=(ST&&ST.set&&ST.set.gfx)||'med';const p=GFXP[L]||GFXP.med;window.GFX=Object.assign({},p,{level:L,fps:(ST&&ST.set&&ST.set.fps30)?30:p.fps,fastGlow:true});if(ST&&ST.set&&ST.set.particles===false){GFX.part=0;GFX.bgParts=0;GFX.emb=0}try{document.body.classList.remove('gfx-low','gfx-med','gfx-high','gfx-ultra');document.body.classList.add('gfx-'+L);window.applyInstantUi();if(typeof rs==='function')rs();if(typeof btLayout==='function'&&window.B&&B.on)btLayout();document.querySelectorAll('.gfxDesc').forEach(el=>{el.textContent=p.desc})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
const vib=ms=>{try{if(ST.set.vib!==false&&navigator.vibrate)navigator.vibrate(ms)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};

const SHOP_ORDER=Object.keys(ITEMS);
const NEW_ITEMS=['w_baruka','a_monarch','r_demon'];
const SHADOWS={
  sh_soldier:{n:'Prajurit Kelam',r:'C',icon:'ghost',pow:20},
  sh_elite:{n:'Ksatria Kelam Elit',r:'B',icon:'shadow',pow:60},
  sh_tank:{n:'Benteng',r:'A',icon:'shadow',pow:180},
  sh_iron:{n:'Baja',r:'A',icon:'knight',pow:200},
  sh_tusk:{n:'Gorrak',r:'A',icon:'skull',pow:220},
  sh_igris:{n:'Vargo Sang Ksatria Merah',r:'S',icon:'knight',pow:600},
  sh_beru:{n:'Rakshi Raja Serangga',r:'S',icon:'ant',pow:700}
};
const POOL={S:['sh_igris','sh_beru','w_kamish','a_monarch'],A:['sh_tank','sh_iron','sh_tusk','w_baruka','a_knight','r_demon','w_knight'],B:['sh_elite','w_kasaka','a_hunter','r_mana','m_stone','p_full'],C:['sh_soldier','w_dagger','a_leather','p_hp','p_mp']};
const RATE={S:.02,A:.1,B:.3,C:.58};
const GATES=[
  {r:'E',lv:1,c:'#8fa0b5',n:'Gerbang E • Stasiun Tua',boss:'Penjaga Takhta Terkutuk',g:600,x:40},
  {r:'D',lv:3,c:'#46f0a0',n:'Gua Serigala Besi',boss:'Serigala Besi',g:1200,x:65},
  {r:'C',lv:6,c:'#4fc3ff',n:'Sarang Vipera',boss:'Ular Raksasa Vipera',g:2600,x:100},
  {r:'B',lv:9,c:'#8a7dff',n:'Hutan Orc Bertaring',boss:'Kepala Suku Orc',g:5200,x:150},
  {r:'A',lv:12,c:'#b46bff',n:'Kastil Iblis',boss:'Barzul, Raja Iblis',g:9500,x:220},
  {r:'R',lv:16,c:'#ff3355',n:'Gerbang Karmin',boss:'Raksasa Es',g:14500,x:280},
  {r:'S',lv:20,c:'#ffcc33',n:'Pulau Karang Kabut',boss:'Ratu Kawanan',g:25000,x:380}
];
const DAILY=[{t:'gold',v:2000},{t:'gem',v:100},{t:'item',v:'p_hp',q:5},{t:'gold',v:5000},{t:'item',v:'p_full',q:2},{t:'gem',v:300},{t:'item',v:'x_box',q:3,big:true}];

/* =========================================================
   STATE
   ========================================================= */
ITEMS.x_lim={n:'Tiket Gerbang Terlarang',type:'special',r:'S',price:0,icon:'box',eff:'Satu panggilan gratis di Gerbang Terlarang.',desc:'Tiket panggilan terbatas.'};
const DEF=()=>({name:'KANG DO-YUN',lv:1,exp:0,hp:100,mp:60,gold:500,gem:160,pts:5,
  base:{STR:12,AGI:11,VIT:10,INT:9,PER:10},eq:{weapon:null,off:null,head:null,face:null,ear:null,neck:null,armor:null,cape:null,hands:null,feet:null,ring1:null,ring2:null},av:{hair:0,hairCol:'#05060a',eye:'auto',skin:'#e6cbb8',outfit:'#1e2336',aura:'auto'},pets:{pet_orb:{lv:1,evo:0}},pet:'pet_orb',wlv:{},slv:{},plv:{},sklv:{},pas:{},loadout:['mut','rush','fear','ruler'],
  inv:{p_hp:2,p_mp:1,w_dagger:1},pevo:0,wevo:{},sevo:{},fclear:{},best:{},shadows:{},corpses:0,pity:0,pulls:0,clears:0,buys:0,key:0,
  sold:{},skills:{stealth:false},daily:{push:0,sit:0,squat:0,run:0,claimed:false},qclaim:{},
  login:{day:0,claimed:false},
  set:{bgm:.45,sfx:.8,muteBgm:false,muteSfx:false,particles:true,shakeOn:true,theme:'#3fb6ff',font:'oracle',skipG:false,gfx:'med',fps30:false,instantUi:false,dmgNum:true,vib:true,shakeK:1,showFps:false,orient:'port',autoStat:false}});
let ST;window.__hadSave=(()=>{try{return !!localStorage.getItem(NOCTIS.keys.main)}catch(e){NOCTIS.logError('loadCheck',e);return false}})();
(function loadInitialSave(){
  var primary = null, backup = null;
  try { primary = localStorage.getItem(NOCTIS.keys.main); backup = localStorage.getItem(NOCTIS.keys.backup); }
  catch (e) { NOCTIS.logError('loadCheck', e); }
  function parseSave(raw) { return NOCTIS.migrateSave(NOCTIS.decodeSave(raw), DEF()); }
  function defaultSave() { return NOCTIS.migrateSave(DEF(), DEF()); }
  if (!primary) {
    if (backup) {
      try { ST = parseSave(backup); window.__noctisRecoveredFromBackup = 1; }
      catch (e) { NOCTIS.logError('loadBackup', e); ST = defaultSave(); }
    } else ST = defaultSave();
  } else {
    try { ST = parseSave(primary); }
    catch (e) {
      NOCTIS.logError('loadSave', e);
      try { localStorage.setItem(NOCTIS.keys.corrupt, primary); } catch (x) { NOCTIS.logError('auto', x); }
      window.__noctisProtectBackup = 1;
      if (backup) {
        try { ST = parseSave(backup); window.__noctisRecoveredFromBackup = 1; }
        catch (backupError) { NOCTIS.logError('loadBackup', backupError); ST = defaultSave(); }
      } else ST = defaultSave();
    }
  }
  // Persist the recovered/default state immediately, while preserving the backup.
  if (window.__noctisRecoveredFromBackup || window.__noctisProtectBackup) {
    try { localStorage.setItem(NOCTIS.keys.main, JSON.stringify(ST)); window.__noctisProtectBackup = 0; }
    catch (x) { NOCTIS.logError('saveRecovery', x); }
  }
})();
ST.__pend=ST.__pend||{};ST.__pendSh=ST.__pendSh||{};
for(const s in (ST.eq||{})){const id=ST.eq[s];if(id&&!ITEMS[id]){ST.__pend[s]=id;ST.eq[s]=null}}
for(const k in (ST.shadows||{})){if(!SHADOWS[k]){ST.__pendSh[k]=ST.shadows[k];delete ST.shadows[k]}}
if(ST.pet&&!PETS[ST.pet]){ST.__pendPet=ST.pet;ST.pet=null}
/* ---------- EVOLUSI ---------- */
const PEVO=[
  {n:'Hunter Rank-E',job:'Tidak Ada',lv:1,awk:0,clr:0,gold:0,st:0,d:'Hunter terlemah umat manusia.'},
  {n:'Penjaga Suar',job:'Penjaga Suar',lv:3,awk:0,clr:1,gold:5000,st:3,d:'Dipilih oleh Suar. Membuka mantel Hunter dan skill Hujan Belati.'},
  {n:'Pemanggil Senja',job:'Pemanggil Senja',lv:8,awk:1,clr:3,gold:15000,st:7,d:'Job tersembunyi. Membuka Kekuasaan Pewaris dan panggilan kelam dalam battle.'},
  {n:'Panglima Malam',job:'Night Heir',lv:15,awk:2,clr:8,gold:40000,st:12,d:'Jubah kegelapan terbentuk. Ultimate Pasukan Kelam menjadi jauh lebih kuat.'},
  {n:'Pewaris Malam',job:'Night Heir (Bangkit)',lv:25,awk:4,clr:15,gold:90000,st:20,d:'Kekuatan penuh sang Pewaris. Zirah kelam, aura emas, dan Ultimate Kerajaan Kelam.'}];
const WEVO=['','Bangkit','Terbangun','Ekstrim','Pewaris'];
const WEVO_COST=[[2,4000],[4,9000],[7,20000],[12,45000]];
const SEVO=['Prajurit','Elit','Ksatria','Ksatria Elit','Komandan','Marsekal'];
const SEVO_COST=[[1,3000],[2,7000],[3,15000],[5,30000],[8,60000]];
function EVO_OF(k){if(k==='player')return ST.pevo||0;if(k.startsWith('pet_'))return (ST.pets[k]&&ST.pets[k].evo)||0;return (ST.sevo&&ST.sevo[k])||0}
const wMul=id=>(1+((ST.wevo[id]||0)*.3))*(1+((ST.wlv[id]||1)-1)*.04);
const sPow=k=>Math.round(SHADOWS[k].pow*(1+EVO_OF(k)*.4)*(1+((ST.slv[k]||1)-1)*.05)*(ST.eq.head==='h_crown'?1.08:1)*(1+fxSum('shd')/100));
const SAVE_VER=NOCTIS.meta.saveVer;
const save=()=>{if(window.__noSave)return;try{
 const raw=JSON.stringify(ST);
 const old=localStorage.getItem(NOCTIS.keys.main);
 // Write the new primary first. Only a valid old primary may become the backup.
 localStorage.setItem(NOCTIS.keys.main,raw);
 if(window.__noctisProtectBackup){window.__noctisProtectBackup=0;return}
 if(old&&old!==raw){try{NOCTIS.decodeSave(old);localStorage.setItem(NOCTIS.keys.backup,old)}catch(x){NOCTIS.logError('saveBackup',x)}}
}catch(e){NOCTIS.logError('save',e);try{window.saveFail&&saveFail()}catch(x){NOCTIS.logError('auto',x)}}};
const $=s=>document.querySelector(s);
const fmt=n=>Math.floor(n).toLocaleString('id-ID');
const needExp=()=>100+ST.lv*60;
function fxSum(k){let s=0;try{for(const sl in ST.eq){const id=ST.eq[sl];if(id&&ITEMS[id]&&ITEMS[id].fx&&ITEMS[id].fx[k])s+=ITEMS[id].fx[k]}if(ST.pet&&PETS[ST.pet]&&PETS[ST.pet].fx&&PETS[ST.pet].fx[k])s+=PETS[ST.pet].fx[k];if(ST.buff&&Date.now()<ST.buff.until&&ST.buff[k])s+=ST.buff[k];for(const sk in ST.shadows){if(ST.shadows[sk]>0&&SHADOWS[sk]&&SHADOWS[sk].fx&&SHADOWS[sk].fx[k])s+=SHADOWS[sk].fx[k]}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return s}
const maxHp=()=>{const _p=(window.ST&&ST.prog)||{};const _bf=Math.min(10,_p.baraForge||0)*25;const _mp=_p.moralBab6==='free'?1.08:1;return Math.round((260+tot('VIT')*20+ST.lv*30+fxSum('hp')+_bf)*(1+fxSum('hpP')/100)*_mp)};
const maxMp=()=>60+tot('INT')*6+ST.lv*6+fxSum('mp'); window.staMax=()=>100+Math.min(60,Math.floor(bonus('VIT')/2))+(((ST.pevo||0)>=3)?10:0);
function bonus(k){let b=0;for(const s in ST.eq){const id=ST.eq[s];if(id&&ITEMS[id]&&ITEMS[id].stats&&ITEMS[id].stats[k])b+=Math.round(ITEMS[id].stats[k]*(s==='weapon'||s==='off'?wMul(id):1))}return b+petBonus(k)}
const tot=k=>ST.base[k]+bonus(k)+PEVO[ST.pevo||0].st;
const power=()=>Math.floor(['STR','AGI','VIT','INT','PER'].reduce((a,k)=>a+tot(k)*14,0)+Object.keys(ST.shadows).map(k=>sPow(k)*Math.min(ST.shadows[k],99)).sort((a,b)=>b-a).slice(0,3).reduce((a,v)=>a+v,0)+ST.lv*40+petPow());
function jobName(){return PEVO[ST.pevo||0].job}
function title(){return ST.lv>=10?'Raja Iblis Pembunuh':ST.lv>=5?'Pemburu Serigala':'Si Pemula'}

/* =========================================================
   UI HELPERS
   ========================================================= */
function notify(type,title,msg){
  sfx('n_'+type);
  const ic={info:'!',success:'✓',quest:'Q',warn:'!',error:'×',reward:'+',level:'↑'}[type]||'!';
  const d=document.createElement('div');d.className='ntf '+type;
  d.innerHTML=`<div class="ic">${ic}</div><h5>[ ${title} ]</h5><p>${msg}</p>`;
  $('#notifs').prepend(d);
  const all=$('#notifs').children;if(all.length>2)all[all.length-1].remove();d.onclick=()=>d.remove();
  setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},3400);
}
let mCb=null,mNoCb=null;
function confirmBox(t,p,cb,yes,onNo){$('#mT').textContent=t;$('#mP').innerHTML=p;$('#mYes').textContent=yes||'YA';mCb=cb||null;mNoCb=onNo||null;$('#mNo').style.display=(cb||onNo)?'':'none';$('#modal').classList.add('on');sfx('open')}
$('#mYes').onclick=()=>{$('#modal').classList.remove('on');sfx('click');const f=mCb;mCb=null;mNoCb=null;f&&f()};
$('#mNo').onclick=()=>{const f=mNoCb;mCb=null;mNoCb=null;$('#modal').classList.remove('on');sfx('close');f&&f()};
function shake(el,big){if(!ST.set.shakeOn)return;el=el||document.body;el.classList.remove('shake','shake-big');void el.offsetWidth;el.classList.add(big?'shake-big':'shake')}
function refreshTop(){$('#cGold').textContent=fmt(ST.gold);$('#cGem').textContent=fmt(ST.gem);$('#fName').textContent=ST.name;
  $('#bgmBtn').classList.toggle('on',!ST.set.muteBgm);$('#sfxBtn').classList.toggle('on',!ST.set.muteSfx);
  const dq=document.querySelector('[data-t=quest] .dot');if(dq)dq.classList.toggle('show',questReady());
  const dl=document.querySelector('[data-t=login] .dot');if(dl)dl.classList.toggle('show',!ST.login.claimed);
  const ds=document.querySelector('[data-t=status] .dot');if(ds)ds.classList.toggle('show',ST.pts>0);
}
function animNum(el,from,to,ms){cancelAnimationFrame(el._raf);const t0=performance.now();const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/ms));el.textContent=fmt(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)el._raf=requestAnimationFrame(f)};el._raf=requestAnimationFrame(f)}
function addGold(v){if(!Number.isFinite(v))return;const o=ST.gold;ST.gold+=v;animNum($('#cGold'),o,ST.gold,700)}
function addGem(v){if(!Number.isFinite(v))return;const o=ST.gem;ST.gem+=v;animNum($('#cGem'),o,ST.gem,700)}
function addExp(v){if(!Number.isFinite(v))return;
  ST.exp+=v;let up=0;
  while(ST.exp>=needExp()){ST.exp-=needExp();ST.lv++;ST.pts+=5;up++}
  if(up){ST.hp=maxHp();ST.mp=maxMp();levelUp()}
  save();
}
function levelUp(){sfx('levelup');duck(.2,.3);setTimeout(()=>duck(1,1.5),2800);$('#lvTxt').textContent='LEVEL '+ST.lv+'  •  +5 POIN STAT';const l=$('#lvup');l.classList.remove('on');void l.offsetWidth;l.classList.add('on');burst(innerWidth/2,innerHeight/2,'#ffcc33',90);
  setTimeout(()=>{notify('level','LEVEL UP','Level Anda naik menjadi '+ST.lv+'. Semua HP dan MP dipulihkan.');if(cur==='status')render()},1500)}
function addItem(id,q){if(!id)return;const d=q==null?1:Math.floor(Number(q));if(!Number.isFinite(d)||d===0)return;const n=(ST.inv[id]||0)+d;if(n<=0)delete ST.inv[id];else ST.inv[id]=n}
function giveReward(r){
  if(r.t==='gold'){addGold(r.v);return 'Gold '+fmt(r.v)}
  if(r.t==='gem'){addGem(r.v);return 'Gem '+fmt(r.v)}
  if(r.t==='item'){addItem(r.v,r.q);return ITEMS[r.v].n+' x'+r.q}
}

/* =========================================================
   PARTICLES (background + fx)
   ========================================================= */
const bg=$('#bg'),bx=bg.getContext('2d');let parts=[],bursts=[];
let bgFrc=0,bgLast=0;
function rs(){const dp=Math.min(window.GFX?GFX.dpr:1.5,devicePixelRatio||1,2);bg.width=Math.max(1,Math.round(innerWidth*dp));bg.height=Math.max(1,Math.round(innerHeight*dp));bx.setTransform(dp,0,0,dp,0,0);const want=(window.GFX&&GFX.bgParts!=null)?GFX.bgParts:65;while(parts.length<want)parts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,s:Math.random()*2+.5,v:Math.random()*.5+.15,a:Math.random()});if(parts.length>want)parts.length=want}
addEventListener('resize',rs);rs();
function burst(x,y,c,n){n=Math.ceil(n*(window.GFX?GFX.part:1));for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=Math.random()*7+2;bursts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,c,s:Math.random()*3+1})}}
function bgLoop(now){window.__noctisFrameAt=now;let _ib=!!(window.B&&window.B.on);if(_ib||(window.__noctisOccluded&&window.__noctisOccluded())){requestAnimationFrame(bgLoop);return}
  const tFps=(window.GFX&&GFX.fps)||60;if(tFps<58&&now-bgLast<(1000/tFps-2)){requestAnimationFrame(bgLoop);return}bgLast=now;bgFrc++;
  bx.clearRect(0,0,innerWidth,innerHeight);
  const col=window.__themeCol||'#3fb6ff';
  const shK=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;
  const isU=!!(window.GFX&&GFX.level==='ultra');
  if(isU&&window.__glowSprite){
    const gSp=window.__glowSprite(col),ta=now*.00028,W=innerWidth,H=innerHeight;
    bx.save();bx.globalCompositeOperation='lighter';
    const r1=Math.max(W,H)*.52;
    bx.globalAlpha=.11;bx.drawImage(gSp,W*(.28+Math.sin(ta)*.18)-r1,H*(.32+Math.cos(ta*.7)*.14)-r1,r1*2,r1*2);
    const r2=Math.max(W,H)*.44;
    bx.globalAlpha=.09;bx.drawImage(gSp,W*(.74+Math.cos(ta*.85)*.16)-r2,H*(.68+Math.sin(ta*.6)*.16)-r2,r2*2,r2*2);
    bx.restore();
  }
  if(ST.set.particles&&parts.length){const tm=now*.002,gSp=(shK>=.5&&window.__glowSprite)?window.__glowSprite(col):null;bx.fillStyle=col;
    if(isU){bx.save();bx.globalCompositeOperation='lighter';bx.strokeStyle=col;bx.lineWidth=.8;const cap=Math.min(parts.length,34),maxD2=135*135;bx.beginPath();for(let i=0;i<cap;i++){const a=parts[i];for(let j=i+1;j<cap;j++){const b=parts[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;if(d2<maxD2){bx.moveTo(a.x,a.y);bx.lineTo(b.x,b.y)}}}bx.globalAlpha=.13;bx.stroke();bx.restore()}
    for(const p of parts){p.y-=p.v;p.x+=Math.sin(p.y*.01+p.a*6)*.3;if(p.y<-10){p.y=innerHeight+10;p.x=Math.random()*innerWidth}
      bx.globalAlpha=(isU?.38:.3)+Math.sin(tm+p.a*9)*(isU?.28:.22);if(gSp){const r=p.s*(isU?4.4:shK>=1.4?3.8:2.8);bx.drawImage(gSp,p.x-r,p.y-r,r*2,r*2)}else bx.fillRect(p.x,p.y,p.s,p.s)}}
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.x+=b.vx;b.y+=b.vy;b.vx*=.95;b.vy*=.95;b.vy+=.05;b.l-=.015;if(b.l<=0){bursts.splice(i,1);continue}
    bx.globalAlpha=b.l;if(shK>0&&window.__glowSprite){const gSp=window.__glowSprite(b.c),r=b.s*(2.8+shK*1.1);bx.drawImage(gSp,b.x-r,b.y-r,r*2,r*2)}else{bx.fillStyle=b.c;bx.beginPath();bx.arc(b.x,b.y,b.s,0,7);bx.fill()}}
  bx.globalAlpha=1;
  if(cur==='shop')previewLoop();
  requestAnimationFrame(bgLoop);
}

/* =========================================================
   NAV + RENDER
   ========================================================= */
const TABS=[['status','STATUS'],['avatar','AVATAR'],['quest','QUEST'],['gate','GERBANG'],['story','CERITA'],['tower','MENARA'],['raid','RAID'],['ach','GELAR'],['skill','SKILL'],['shadow','KELAM'],['gacha','SUMMON'],['shop','TOKO'],['evo','EVOLUSI'],['pet','PET'],['inv','INVENTORI'],['login','HARIAN'],['set','PENGATURAN']];
let cur='gate';
$('#nav').innerHTML=TABS.map(([k,n])=>`<button data-t="${k}">${n}<i class="dot"></i></button>`).join('');
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.t===cur)return;cur=b.dataset.t;sfx('tab');setTimeout(()=>sfx('open'),60);render(true)};
function W(title,body){return `<div class="win opening"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>${title}</span></div>${body}</div>`}
function render(anim){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('act',b.dataset.t===cur));
  const v=VIEWS[cur]();$('#main').innerHTML=v;
  if(!anim)$('#main').querySelectorAll('.win.opening').forEach(w=>w.classList.remove('opening'));
  if(anim)$('#main').scrollTop=0;
  (BIND[cur]||(()=>{}))();RIG.scan();document.querySelectorAll('[data-rigtap]').forEach(e=>e.onclick=()=>{const cv=e.tagName==='CANVAS'?e:e.querySelector('canvas');RIG.act(cv,'atk');sfx(Math.random()<.5?'slash':'swish')});
  requestAnimationFrame(()=>document.querySelectorAll('[data-w]').forEach(b=>b.style.width=b.dataset.w+'%'));
  refreshTop();
}

const VIEWS=NOCTIS.pipeline.guardObject('VIEWS',{});const BIND=NOCTIS.pipeline.guardObject('BIND',{});

/* ---------- STATUS ---------- */
VIEWS.status=()=>{
  const st=['STR','AGI','VIT','INT','PER'],nm={STR:'KEKUATAN',AGI:'KELINCAHAN',VIT:'VITALITAS',INT:'KECERDASAN',PER:'PERSEPSI'};
  const slot=(s,l)=>{const id=ST.eq[s];return `<div class="eq" data-id="${id||''}" style="--rc:${id?RC[ITEMS[id].r]:'transparent'};border-color:${id?RC[ITEMS[id].r]:''}">${id?ico(ITEMS[id].icon,RC[ITEMS[id].r]):'<span class="muted" style="font-size:22px">+</span>'}<b>${id?ITEMS[id].n:'Kosong'}</b><span class="muted">${l}</span></div>`};
  return W('STATUS',`
  <div class="prof"><div class="hero" data-rigtap="1"><span class="tag">PLAYER // ${jobName()}</span><canvas data-rig="player" data-front="1"></canvas><span class="tip">ketuk untuk menyerang</span></div>
  <div><div class="orb" style="font-size:18px;font-weight:900">${NOCTIS.escHtml(ST.name)}</div>
  <div class="kv" style="margin-top:6px"><div><span>LEVEL</span><b class="orb">${ST.lv}</b></div><div><span>JOB</span>${jobName()}</div><div><span>GELAR</span>${title()}</div><div><span>KEKUATAN TEMPUR</span><b style="color:#ffe39a">${fmt(power())}</b></div></div></div></div>
  <div class="bars">
   <div><label><span>HP</span><span>${Math.floor(ST.hp)} / ${maxHp()}</span></label><div class="bar hp"><b data-w="${ST.hp/maxHp()*100}"></b></div></div>
   <div><label><span>MP</span><span>${Math.floor(ST.mp)} / ${maxMp()}</span></label><div class="bar mp"><b data-w="${ST.mp/maxMp()*100}"></b></div></div>
   <div><label><span>EXP</span><span>${ST.exp} / ${needExp()}</span></label><div class="bar xp"><b data-w="${ST.exp/needExp()*100}"></b></div></div>
  </div>
  <div class="sub">STAT <span class="muted" style="margin-left:auto;letter-spacing:.1em">POIN TERSEDIA: <b style="color:${ST.pts?'#46f0a0':'inherit'}">${ST.pts}</b></span></div>
  <div class="stats stag">${st.map(k=>`<div class="stat"><div><div class="muted" style="font-size:11px;letter-spacing:.15em">${nm[k]}</div><b>${k}: ${tot(k)}</b>${bonus(k)?`<em>(+${bonus(k)})</em>`:''}</div><button class="plus" data-s="${k}" ${ST.pts?'':'disabled'}>+</button></div>`).join('')}</div>
  <div class="sub">EQUIPMENT</div>
  <div class="eqs">${slot('weapon','SENJATA')}${slot('armor','ZIRAH')}${slot('ring1','CINCIN')}${slot('head','KEPALA')}${slot('cape','JUBAH')}${slot('off','TANGAN KIRI')}</div>
  <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn sm" id="trainBtn">LATIHAN (+EXP)</button><button class="btn sm" id="restBtn">ISTIRAHAT</button></div>`)};
BIND.status=()=>{
  document.querySelectorAll('.plus').forEach(b=>b.onclick=()=>{if(ST.pts<=0)return;ST.pts--;ST.base[b.dataset.s]++;sfx('stat');burst(b.getBoundingClientRect().x+13,b.getBoundingClientRect().y+13,'#46f0a0',14);save();render()});
  $('#trainBtn').onclick=()=>{sfx('slash');addExp(35);notify('info','LATIHAN','Anda memperoleh 35 EXP.');if(!$('#lvup').classList.contains('on'))render()};
  $('#restBtn').onclick=()=>{ST.hp=maxHp();ST.mp=maxMp();sfx('potion');notify('success','PEMULIHAN','HP dan MP dipulihkan sepenuhnya.');save();render()};
};

/* ---------- QUEST ---------- */
const DQ=[['push','Ekspedisi Gerbang',100,25],['sit','Latihan Tempur',100,25],['squat','Kalibrasi Senjata',100,25],['run','Patroli Sektor (km)',10,2.5]];
const QUESTS=[
  {id:'q_dun',n:'Bersihkan 3 Dungeon',k:'clears',need:3,rw:{t:'gold',v:8000},x:150},
  {id:'q_pull',n:'Lakukan 10x Pemanggilan',k:'pulls',need:10,rw:{t:'gem',v:320},x:100},
  {id:'q_buy',n:'Beli 5 item di Toko',k:'buys',need:5,rw:{t:'item',v:'p_full',q:2},x:80},
  {id:'q_hid',n:'[TERSEMBUNYI] Panggil Prajurit Kelam tingkat S',k:'sShadow',need:1,rw:{t:'gem',v:1600},x:500,hidden:true}
];
const qVal=q=>{if(q.k!=='sShadow')return ST[q.k];try{return Object.keys(ST.shadows||{}).some(k=>ST.shadows[k]>0&&SHADOWS[k]&&['S','SS','SS+','SSS'].includes(SHADOWS[k].r))?1:0}catch(e){return 0}};
function questReady(){const dq=DQ.every(([k,,n])=>ST.daily[k]>=n)&&!ST.daily.claimed;return dq||QUESTS.some(q=>!ST.qclaim[q.id]&&qVal(q)>=q.need)}
VIEWS.quest=()=>{
  const allDone=DQ.every(([k,,n])=>ST.daily[k]>=n);
  const left=()=>{const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.floor((m-n)/1000);return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
  return W('QUEST',`
  <div class="quest"><h4><span>Latihan Harian: Jalan Menjadi Kuat</span>${ST.daily.claimed?'<span class="rk rk-B">SELESAI</span>':''}</h4>
  ${DQ.map(([k,n,need])=>{const v=Math.min(ST.daily[k],need);return `<div class="qrow"><span class="${v>=need?'done':''}">${n} [${v}/${need}]</span><div class="bar xp"><b data-w="${v/need*100}"></b></div><button class="plus" data-q="${k}" ${v>=need?'disabled':''}>+</button></div>`}).join('')}
  <div class="penalty">PERINGATAN: Gagal menyelesaikan misi harian akan memindahkan Anda ke <b>ZONA HUKUMAN</b>. Sisa waktu: <b id="qTimer">${left()}</b></div>
  <div class="row" style="margin-top:10px;justify-content:space-between"><span class="muted">Hadiah: Pemulihan penuh, 3 Poin Stat, 120 EXP</span><button class="btn sm gold" id="dqClaim" ${allDone&&!ST.daily.claimed?'':'disabled'}>KLAIM</button></div></div>
  <div class="sub">QUEST LAINNYA</div>
  <div class="stag">${QUESTS.map(q=>{const v=Math.min(qVal(q),q.need),ok=v>=q.need,cl=ST.qclaim[q.id];if(q.hidden&&!ok&&!cl)return `<div class="quest"><h4><span class="muted">[ ??? ] Misi tersembunyi</span></h4><p class="muted" style="font-size:13px">Syarat tidak diketahui.</p></div>`;
   const rw=q.rw.t==='item'?ITEMS[q.rw.v].n+' x'+q.rw.q:(q.rw.t==='gold'?'Gold ':'Gem ')+fmt(q.rw.v);
   return `<div class="quest"><h4><span>${q.n}</span><button class="btn sm ${ok&&!cl?'gold':''}" data-qc="${q.id}" ${ok&&!cl?'':'disabled'}>${cl?'DIKLAIM':'KLAIM'}</button></h4><div class="qrow" style="grid-template-columns:1fr 2fr"><span class="muted">${v}/${q.need}</span><div class="bar mp"><b data-w="${v/q.need*100}"></b></div></div><p class="muted" style="font-size:13px;margin-top:6px">Hadiah: ${rw} • ${q.x} EXP</p></div>`}).join('')}</div>`)};
BIND.quest=()=>{
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const d=DQ.find(x=>x[0]===b.dataset.q);ST.daily[d[0]]=Math.min(d[2],ST.daily[d[0]]+d[3]);sfx('stat');
    if(ST.daily[d[0]]>=d[2])notify('success','PROGRES QUEST',d[1]+' selesai.');if(DQ.every(([k,,n])=>ST.daily[k]>=n))setTimeout(()=>notify('quest','QUEST HARIAN','Semua tugas selesai. Hadiah dapat diklaim.'),500);save();render()});
  $('#dqClaim').onclick=()=>{ST.daily.claimed=true;ST.hp=maxHp();ST.mp=maxMp();ST.pts+=3;notify('quest','QUEST SELESAI','Pemulihan penuh, +3 Poin Stat, +120 EXP.');burst(innerWidth/2,innerHeight/2,'#8a7dff',60);addExp(120);save();render()};
  document.querySelectorAll('[data-qc]').forEach(b=>b.onclick=()=>{const q=QUESTS.find(x=>x.id===b.dataset.qc);ST.qclaim[q.id]=true;const t=giveReward(q.rw);notify('quest','QUEST SELESAI',q.n+' — '+t);addExp(q.x);save();render()});
};

/* ---------- GATES / DUNGEON ---------- */
BIND.gate=()=>document.querySelectorAll('#main [data-g]').forEach(b=>b.onclick=()=>enterGate(GATES[b.dataset.g]));
const FOES=['goblin','wolf','kasaka','orc','baran','frost','antqueen'];
let busy=false;
/* ---------- EVOLUSI ---------- */
let EVSEL=null;
function evoReq(ok,txt){return `<li class="${ok?'ok':'no'}"><i>${ok?'&#10003;':'&#10005;'}</i>${txt}</li>`}
VIEWS.evo=()=>{const pv=ST.pevo||0,P=PEVO[pv],N=PEVO[pv+1];
  let ph=`<div class="evsec"><h3>PLAYER <span class="muted">Tahap ${pv+1}/5</span></h3><div class="evcmp">
    <div class="evc"><canvas data-rig="player" data-front="1" data-evo="${pv}"></canvas><b>${P.n}</b><small>${P.job}</small></div>
    <div class="evar">${N?'&#10148;':''}</div>
    ${N?`<div class="evc nx"><canvas data-rig="player" data-front="1" data-evo="${pv+1}"></canvas><b>${N.n}</b><small>${N.job}</small></div>`:`<div class="evc nx"><b style="color:#ffcc33">TAHAP MAKSIMAL</b><small>Anda adalah Pewaris Malam.</small></div>`}</div>`;
  if(N){const awk=ST.inv.m_awk||0,r=[ST.lv>=N.lv,awk>=N.awk,ST.clears>=N.clr,ST.gold>=N.gold];
    ph+=`<p class="muted evd">${N.d}</p><ul class="evreq">${evoReq(r[0],'Level '+N.lv+' <em>('+ST.lv+')</em>')}${N.awk?evoReq(r[1],'Batu Kebangkitan x'+N.awk+' <em>('+awk+')</em>'):''}${evoReq(r[2],'Dungeon dibersihkan '+N.clr+'x <em>('+ST.clears+')</em>')}${N.gold?evoReq(r[3],'Gold '+fmt(N.gold)):''}</ul>
    <p class="evst">Bonus semua stat: <b>+${P.st}</b> &#10148; <b style="color:#46f0a0">+${N.st}</b></p>
    <button class="btn gold" id="evP" ${r.every(Boolean)?'':'disabled'}>EVOLUSI PLAYER</button>`}
  ph+='</div>';
  const wid=ST.eq.weapon;let wh=`<div class="evsec"><h3>SENJATA</h3>`;
  if(!wid)wh+=`<p class="muted">Pasang senjata dari Inventori terlebih dahulu.</p>`;
  else{const it=ITEMS[wid],ws=ST.wevo[wid]||0,c=WEVO_COST[ws],ess=ST.inv.m_ess||0;
    wh+=`<div class="evcmp"><div class="evc"><canvas data-rig="player" data-front="1" data-wevo="${ws}"></canvas><b style="color:${RC[it.r]}">${it.n}${ws?' +'+ws:''}</b><small>${WEVO[ws]||'Dasar'} • x${wMul(wid).toFixed(1)} stat</small></div>
      <div class="evar">${ws<4?'&#10148;':''}</div>${ws<4?`<div class="evc nx"><canvas data-rig="player" data-front="1" data-wevo="${ws+1}"></canvas><b style="color:${RC[it.r]}">${it.n} +${ws+1}</b><small>${WEVO[ws+1]} • x${(1+(ws+1)*.3).toFixed(1)} stat</small></div>`:`<div class="evc nx"><b style="color:#c58bff">SENJATA PEWARIS</b><small>Bilah berubah ungu.</small></div>`}</div>`;
    if(ws<4)wh+=`<ul class="evreq">${evoReq(ess>=c[0],'Kristal Esensi Mana x'+c[0]+' <em>('+ess+')</em>')}${evoReq(ST.gold>=c[1],'Gold '+fmt(c[1]))}</ul><button class="btn" id="evW" ${ess>=c[0]&&ST.gold>=c[1]?'':'disabled'}>EVOLUSI SENJATA</button>`}
  wh+='</div>';
  const ks=Object.keys(ST.shadows).filter(k=>ST.shadows[k]>0);if(!ks.includes(EVSEL))EVSEL=ks[0];let sh=`<div class="evsec"><h3>PRAJURIT KELAM</h3>`;
  if(!EVSEL)sh+=`<p class="muted">Belum ada kelam. Ekstraksi mayat bos terlebih dahulu.</p>`;
  else{const k=EVSEL,s=SHADOWS[k],se=EVO_OF(k),c=SEVO_COST[se],e=ST.inv.m_shess||0;
    sh+=`<div class="evpick">${ks.map(x=>`<button class="${x===k?'on':''}" data-evs="${x}" style="--rc:${RC[SHADOWS[x].r]}">${SHADOWS[x].n}<small>${SEVO[EVO_OF(x)]}</small></button>`).join('')}</div>
     <div class="evcmp"><div class="evc"><canvas data-rig="${k}" data-evo="${se}"></canvas><b>${SEVO[se]}</b><small>Kekuatan ${sPow(k)}</small></div><div class="evar">${se<5?'&#10148;':''}</div>
     ${se<5?`<div class="evc nx"><canvas data-rig="${k}" data-evo="${se+1}"></canvas><b>${SEVO[se+1]}</b><small>Kekuatan ${Math.round(s.pow*(1+(se+1)*.4))}</small></div>`:`<div class="evc nx"><b style="color:#ffcc33">MARSEKAL</b><small>Peringkat tertinggi.</small></div>`}</div>`;
    if(se<5)sh+=`<ul class="evreq">${evoReq(e>=c[0],'Esensi Kelam x'+c[0]+' <em>('+e+')</em>')}${evoReq(ST.gold>=c[1],'Gold '+fmt(c[1]))}</ul><button class="btn" id="evS" style="border-color:#8a5cff" ${e>=c[0]&&ST.gold>=c[1]?'':'disabled'}>EVOLUSI KELAM</button>`}
  sh+='</div>';
  return W('EVOLUSI',`<p class="muted" style="margin-bottom:10px;font-size:13px">Material didapat dari bos gerbang. Evolusi Player membuka skill battle baru dan mengubah penampilan.</p>${ph}${wh}${sh}`)};
BIND.evo=()=>{
  document.querySelectorAll('[data-evs]').forEach(b=>b.onclick=()=>{EVSEL=b.dataset.evs;sfx('click');render()});
  const P=$('#evP'),Wb=$('#evW'),S=$('#evS');
  if(P)P.onclick=()=>{const N=PEVO[(ST.pevo||0)+1];if(ST.gold<N.gold||(N.awk&&!((ST.inv.m_awk||0)>=N.awk))){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}if(N.awk){ST.inv.m_awk-=N.awk;if(ST.inv.m_awk<=0)delete ST.inv.m_awk}addGold(-N.gold);ST.pevo++;ST.hp=maxHp();ST.mp=maxMp();save();
    evoCine('player',{evo:ST.pevo},N.n,N.job,'#ffcc33')};
  if(Wb)Wb.onclick=()=>{const id=ST.eq.weapon,ws=ST.wevo[id]||0,c=WEVO_COST[ws];if(ST.gold<c[1]||!((ST.inv.m_ess||0)>=c[0])){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}ST.inv.m_ess-=c[0];if(ST.inv.m_ess<=0)delete ST.inv.m_ess;addGold(-c[1]);ST.wevo[id]=ws+1;save();
    evoCine('player',{wevo:ws+1},ITEMS[id].n+' +'+(ws+1),WEVO[ws+1],ws+1>=4?'#c58bff':RC[ITEMS[id].r])};
  if(S)S.onclick=()=>{const k=EVSEL,se=EVO_OF(k),c=SEVO_COST[se];if(ST.gold<c[1]||!((ST.inv.m_shess||0)>=c[0])){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}ST.inv.m_shess-=c[0];if(ST.inv.m_shess<=0)delete ST.inv.m_shess;addGold(-c[1]);ST.sevo[k]=se+1;save();
    evoCine(k,{evo:se+1},SHADOWS[k].n,SEVO[se+1],'#b48cff')}};
function evoCine(kind,o,name,sub,col){busy=true;let d=$('#evoCine');if(!d){d=document.createElement('div');d.id='evoCine';d.innerHTML='<canvas class="ep"></canvas><canvas class="ec"></canvas><div class="et"><small>[ ORACLE ]</small><b>EVOLUSI BERHASIL</b><h2></h2><p></p></div><button class="btn" style="display:none">LANJUT</button>';document.body.appendChild(d)}
  const ep=d.querySelector('.ep'),ec=d.querySelector('.ec'),bt=d.querySelector('button');d.style.setProperty('--ec',col);d.querySelector('h2').textContent=name;d.querySelector('p').textContent=sub;
  d.className='on';bt.style.display='none';const W=innerWidth,H=innerHeight,dp=Math.min(window.GFX?GFX.dpr:2,devicePixelRatio||1);ep.width=W*dp;ep.height=H*dp;const c=ep.getContext('2d');c.setTransform(dp,0,0,dp,0,0);
  const mo=Object.assign({},o);if(kind==='player'&&o.evo!=null)mo.evo=o.evo-1;if(kind==='player'&&o.wevo!=null)mo.wevo=o.wevo-1;if(kind!=='player')mo.evo=o.evo-1;
  RIG.mount(ec,kind,mo);RIG.act(ec,'cast');duck(.2,.3);sfx('evoCharge');
  const cx=W/2,cy=H*.48,ps=[];for(let i=0;i<260;i++){const a=Math.random()*7,r=rr(Math.max(W,H)*.4,Math.max(W,H)*.8);ps.push({a,r,s:rr(.5,1.6),z:rr(1,3)})}
  const t0=performance.now();let burst=false;
  const loop=t=>{const e=(t-t0)/1000;c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';
    if(e<2.4){const k=e/2.4;ps.forEach(p=>{p.r*=1-.018*p.s*(1+k*2);p.a+=.02*p.s;const x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r*.7;c.fillStyle=col;c.globalAlpha=Math.min(1,k*2);c.beginPath();c.arc(x,y,p.z,0,7);c.fill()});
      c.globalAlpha=k*.6;const g=c.createRadialGradient(cx,cy,0,cx,cy,60+k*140);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=1;
      ec.style.filter=`brightness(${1+k*4}) drop-shadow(0 0 ${k*40}px ${col})`;ec.style.transform=`translateX(-50%) scale(${1+Math.sin(e*40)*k*.02})`}
    else if(!burst){burst=true;sfx('evoBurst');d.classList.add('fl');shake(null,true);RIG.mount(ec,kind,o);RIG.act(ec,kind==='player'?'rise':'rise');ec.style.filter='';ec.style.transform='translateX(-50%)';
      ps.length=0;for(let i=0;i<200;i++){const a=Math.random()*7,v=rr(3,14);ps.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1})}
      setTimeout(()=>{d.classList.add('tx');duck(1,1.5)},500);setTimeout(()=>{bt.style.display=''},1600)}
    else{ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.96;p.vy*=.96;p.l-=.012;if(p.l>0){c.globalAlpha=p.l;c.fillStyle=col;c.fillRect(p.x,p.y,3,3)}});c.globalAlpha=1}
    if(d.classList.contains('on'))requestAnimationFrame(loop)};requestAnimationFrame(loop);
  bt.onclick=()=>{sfx('click');d.className='';busy=false;notify('success','EVOLUSI BERHASIL',name+' • '+sub);render()}}

/* ---------- SHADOW ---------- */
VIEWS.shadow=()=>{const ks=Object.keys(ST.shadows);return W('PASUKAN KELAM',`<div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:10px"><span class="muted">Mayat tersedia: <b style="color:#fff">${ST.corpses}</b> • Pasukan: <b style="color:#fff">${ks.reduce((a,k)=>a+ST.shadows[k],0)}</b></span><button class="btn" id="ariseBtn" style="border-color:#8a5cff">BANGKIT (30 MP)</button></div>
  <div class="grid shadows stag">${ks.map(k=>{const s=SHADOWS[k];return `<div class="shd" style="border-color:${RC[s.r]}"><canvas class="rigc" data-rig="${k}" data-rigtap="1"></canvas><div><span class="rk rk-${s.r}">${s.r}</span></div><b>${s.n}</b><p style="font-size:11px;color:#d9c2ff;font-family:Orbitron">${SEVO[EVO_OF(k)]}</p><p class="muted" style="font-size:12px">Jumlah x${ST.shadows[k]} • Kekuatan ${sPow(k)}</p></div>`}).join('')}</div>`)};
BIND.shadow=()=>$('#ariseBtn').onclick=()=>{
  if(ST.corpses<=0){notify('warn','EKSTRAKSI','Tidak ada mayat. Bersihkan dungeon terlebih dahulu.');return}
  if(ST.mp<30){notify('error','MP TIDAK CUKUP','Ekstraksi kelam butuh 30 MP.');return}
  ST.mp-=30;ST.corpses--;const ok=Math.random()<evAr(.65),pool=Math.random()<.15?['sh_tank','sh_iron','sh_tusk']:Math.random()<.4?['sh_elite']:['sh_soldier'],k=pool[Math.floor(Math.random()*pool.length)];
  ariseFx(ok,k,()=>{if(ok){ST.shadows[k]=(ST.shadows[k]||0)+1;notify('success','EKSTRAKSI BERHASIL',SHADOWS[k].n+' bergabung dengan pasukan Anda.')}else notify('error','EKSTRAKSI GAGAL','Jiwa menolak ekstraksi. Mayat hancur.');save();render()});
};

/* =========================================================
   GACHA
   ========================================================= */
window.gachaQuote=function(n,lim){
  const owned=Math.max(0,(ST.inv&&ST.inv.x_lim)|0);
  const useTk=Math.min(owned,n);
  const rem=n-useTk;
  const gemCost=rem<=0?0:lim?(rem===10?4600:rem*(n===10?460:520)):(rem===10?1440:rem*(n===10?144:160));
  const parts=[];if(useTk>0)parts.push(useTk+' TIKET');if(gemCost>0)parts.push(fmt(gemCost)+' GEM');
  return{owned,useTk,rem,gemCost,label:parts.join(' + ')||'GRATIS'};
};
VIEWS.gacha=()=>{
  const q1=gachaQuote(1,false),q10=gachaQuote(10,false);
  return W('PEMANGGILAN',`
 <div class="setrow" style="margin:0 0 10px;padding:8px 12px;border:1px solid var(--cdim);background:rgba(6,16,32,.65);border-radius:8px;flex-wrap:wrap;gap:8px">
  <span>Tiket Panggilan: <b style="color:#ffcc33;font-family:Orbitron">${fmt(q1.owned)}</b></span>
  <span>Gem: <b style="color:#7fd3ff;font-family:Orbitron">${fmt(ST.gem)}</b></span>
  <small class="muted" style="width:100%;font-size:11px">Tiket otomatis diprioritaskan terlebih dahulu sebelum memakai Gem.</small>
 </div>
 <div class="gbanner"><div class="ttl">GERBANG PEMANGGILAN KELAM<small>Rate up: Vargo • Rakshi • Murka Drakar</small></div><div class="ring r1"></div><div class="ring r2"></div><div class="core"></div></div>
 <div class="rates"><div><span class="rk rk-S">S</span><br>2%</div><div><span class="rk rk-A">A</span><br>10%</div><div><span class="rk rk-B">B</span><br>30%</div><div><span class="rk rk-C">C</span><br>58%</div></div>
 <div class="pity"><label class="muted" style="font-size:12px;display:flex;justify-content:space-between"><span>PITY S-RANK DIJAMIN</span><span>${ST.pity}/60</span></label><div class="bar xp"><b data-w="${ST.pity/60*100}"></b></div></div>
 <p class="muted" style="font-size:12px;margin-top:6px">x10 hemat 10% (1.440 Gem) dan menjamin minimal 1 item tingkat A. Tiket dipakai duluan.</p>
 <div class="row" style="margin-top:12px;justify-content:center;flex-wrap:wrap"><button class="btn" id="g1">PANGGIL x1 • ${q1.label}</button><button class="btn gold" id="g10">PANGGIL x10 • ${q10.label}</button></div>`)};
BIND.gacha=()=>{$('#g1').onclick=()=>pull(1);$('#g10').onclick=()=>pull(10)};
const RORD={C:0,B:1,A:2,S:3};
function roll(){ST.pity++;if(ST.pity>=60){ST.pity=0;return 'S'}const r=Math.random();let a=0;for(const k of ['S','A','B','C']){a+=RATE[k];if(r<a){if(k==='S')ST.pity=0;return k}}return 'C'}
let G={running:false,skip:false,res:[],waits:[]};
function gw(ms){return new Promise(r=>{if(G.skip)return r();const t=setTimeout(r,ms);G.waits.push(()=>{clearTimeout(t);r()})})}
let gtIv;const gtext=(t,cls)=>{clearInterval(gtIv);const e=$('#gtext');e.className='gtext '+(cls||'');e.textContent='';let i=0;const iv=gtIv=setInterval(()=>{e.textContent=t.slice(0,++i);if(i%2)sfx('hover');if(i>=t.length)clearInterval(iv)},28)};
function setPC(c){$('#gportal').style.setProperty('--pc',c);GC.col=c;const gp=$('#gportal');if(gp)gp.classList.toggle('red',c==='#ff1e3c'||c==='#ff3355')}
// gacha canvas
const gcv=$('#gcv'),gx=gcv.getContext('2d');const GC={on:false,col:'#3fb6ff',int:0,p:[],bolts:0};
function gResize(){gcv.width=innerWidth*devicePixelRatio;gcv.height=innerHeight*devicePixelRatio;gx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
function gLoop(){if(!GC.on)return;const W2=innerWidth,H=innerHeight,cx=W2/2,cy=H/2;
  gx.fillStyle='rgba(0,0,0,.22)';gx.fillRect(0,0,W2,H);
  const n=Math.floor(GC.int*7);for(let i=0;i<n;i++){const a=Math.random()*7,r=Math.max(W2,H)*.7;GC.p.push({a,r,s:Math.random()*2+1,v:2+Math.random()*3+GC.int*6})}
  gx.shadowBlur=10;gx.shadowColor=GC.col;gx.fillStyle=GC.col;
  for(let i=GC.p.length-1;i>=0;i--){const p=GC.p[i];p.r-=p.v;p.a+=.02+GC.int*.03;if(p.r<20){GC.p.splice(i,1);continue}
    const x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r;gx.globalAlpha=Math.min(1,p.r/200);gx.fillRect(x,y,p.s,p.s*2.5)}
  if(GC.bolts>0){GC.bolts--;if(Math.random()<.5){gx.globalAlpha=1;gx.strokeStyle='#fff6cf';gx.lineWidth=2.5;gx.shadowBlur=25;gx.shadowColor=GC.col;gx.beginPath();const a=Math.random()*7;let x=cx+Math.cos(a)*Math.max(W2,H),y=cy+Math.sin(a)*Math.max(W2,H);gx.moveTo(x,y);for(let k=0;k<12;k++){x+=(cx-x)/(12-k)+(Math.random()-.5)*60;y+=(cy-y)/(12-k)+(Math.random()-.5)*60;gx.lineTo(x,y)}gx.stroke()}}
  gx.globalAlpha=1;gx.shadowBlur=0;requestAnimationFrame(gLoop)}
// runes
$('#runes').innerHTML=Array.from({length:16},(_,i)=>`<span style="transform:rotate(${i*22.5}deg) translateY(-${'calc(min(35vw,180px) + 14px)'}) rotate(0deg)">${'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ'[i]}</span>`).join('');

function pull(n){
  if(G.running)return;const q=gachaQuote(n,false);
  if(ST.gem<q.gemCost){notify('error','GEM TIDAK CUKUP','Butuh '+fmt(q.gemCost)+' Gem'+(q.useTk?' (selain '+q.useTk+' Tiket)':'')+'. Beli Paket Gem di Toko.');return}
  const msg=q.useTk&&q.gemCost?`Gunakan <b style="color:#ffcc33">${q.useTk} Tiket</b> + <b style="color:#9cf">${fmt(q.gemCost)} Gem</b>`:q.useTk?`Gunakan <b style="color:#ffcc33">${q.useTk} Tiket Panggilan</b>`:`Gunakan <b style="color:#9cf">${fmt(q.gemCost)} Gem</b>`;
  confirmBox('PEMANGGILAN',`${msg} untuk memanggil <b>x${n}</b>?`,()=>{G.lim=false;runGacha(n,q.gemCost,q.useTk)},'PANGGIL');
}
async function runGacha(n,cost,tkCost){
  tkCost=tkCost|0;
  if(G.running)return;
  if(tkCost>0&&(ST.inv.x_lim||0)<tkCost){notify('error','TIKET TIDAK CUKUP','Tiket panggilan sudah berubah.');return}
  if(cost>0&&!(ST.gem>=cost)){notify('error','GEM TIDAK CUKUP','Butuh '+fmt(cost)+' Gem.');return}
  if(tkCost>0){ST.inv.x_lim=(ST.inv.x_lim||0)-tkCost;if(ST.inv.x_lim<=0)delete ST.inv.x_lim}
  if(cost>0)addGem(-cost);
  ST.pulls+=n;
  let rk=[];for(let i=0;i<n;i++)rk.push(G.lim?rollLim():roll());
  if(n===10&&!rk.some(r=>RORD[r]>=2)){rk[Math.floor(Math.random()*10)]='A'}
  G.res=rk.map(r=>{let id;if(G.lim){const q=pickLim(r);r=q.r;id=q.id}else{id=POOL[r][Math.floor(Math.random()*POOL[r].length)]}return {r,id,sh:id.startsWith('sh_'),isNew:id.startsWith('sh_')?!ST.shadows[id]:!ST.inv[id]}});
  G.res.forEach(x=>{if(x.sh)ST.shadows[x.id]=(ST.shadows[x.id]||0)+1;else addItem(x.id,1)});save();
  const best=rk.reduce((a,r)=>RORD[r]>RORD[a]?r:a,'C');
  $('#gagain').textContent=(cost===0&&tkCost===0&&n===1&&!G.lim)?'PANGGIL LAGI (BERBAYAR)':'PANGGIL LAGI';
  G.running=true;G.skip=ST.set.skipG;G.waits=[];
  const ov=$('#gov');ov.classList.add('on');ov.style.opacity=0;ov.style.transition='opacity .28s';requestAnimationFrame(()=>ov.style.opacity=1);
  $('#gcards').className='gcards';$('#gcards').innerHTML='';$('#gfoot').classList.remove('on');$('#gtext').textContent='';
  const P=$('#gportal');P.className='gportal';setPC(G.lim?'#c05cff':'#3fb6ff');$('#gstage').style.display='grid';
  gResize();GC.on=true;GC.int=0;GC.p=[];GC.bolts=0;gx.clearRect(0,0,innerWidth,innerHeight);gLoop();
  duck(.12,1);$('#gskip').classList.remove('show');setTimeout(()=>{if(G.running)$('#gskip').classList.add('show')},2200);
  // ---- FASE 1: gerbang terbuka ----
  const tease=best==='B'&&Math.random()<.45; // fake-out
  const charge=RORD[best]>=4?12:best==='S'?9.5:best==='A'?7:tease?6.8:5.4;
  sfx('riser',charge);
  await gw(900);gtext(G.lim?'[ORACLE] Membuka Gerbang Terlarang — Edisi Terbatas...':'[ORACLE] Membuka gerbang pemanggilan...');
  await gw(500);P.classList.add('open');sfx('whoosh');GC.int=.2;if(G.lim){GC.int=.55;GC.bolts=70;sfx('thunder');shake(null,true)}
  // detak jantung
  let hbAlive=true;(async()=>{let iv=1150;while(hbAlive&&!G.skip){sfx('heartbeat',.7+GC.int*.5);P.classList.remove('hb');void P.offsetWidth;P.classList.add('hb');if(GC.int>.5)shake($('#gstage'));await gw(iv);iv=Math.max(330,iv*.9)}})();
  await gw(1800);gtext('[ORACLE] Mengumpulkan energi mana...');GC.int=.4;
  await gw(1700);
  if(RORD[best]>=2||tease){setPC('#b46bff');sfx('crack');shake(null);GC.int=.65;gtext('[ORACLE] Reaksi mana meningkat drastis...');await gw(tease?1300:1600)}
  if(tease){gtext('[ORACLE] ...');GC.int=.3;setPC('#4fc3ff');sfx('fail');await gw(1200)}
  if(RORD[best]>=3){const LR=RORD[best]>=4;gtext(LR?'!! ANOMALI: ENERGI TINGKAT '+best+' TERDETEKSI !!':'!! PERINGATAN: ENERGI TINGKAT S TERDETEKSI !!','warn');sfx('siren');sfx('thunder');setPC(LR?(best==='SSS'?'#ff1e3c':best==='SS+'?'#ff9d3d':'#ff5ec8'):'#ffcc33');if(LR){try{dangerAlert('ENERGI '+best+' TERDETEKSI',2600)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}GC.int=1;GC.bolts=160;shake(null,true);
    await gw(1500);sfx('thunder');shake(null,true);await gw(1300);gtext('[ORACLE] Sesuatu yang luar biasa sedang datang...','gold');await gw(1200)}
  // ---- FASE 2: hening, implode, ledakan ----
  hbAlive=false;GC.int=0;gtext('');
  await gw(250);sfx('suck');P.classList.add('implode');
  await gw(900); // jeda hening — deg-degan
  sfx('boom');const fl=$('#gflash');fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');shake(null,true);
  $('#gstage').style.display='none';GC.bolts=0;$('#gskip').classList.remove('show');
  // ---- FASE 3: kartu ----
  const C=$('#gcards');C.className='gcards on'+(n===1?' single':'');
  C.innerHTML=G.res.map((x,i)=>{const d=x.sh?SHADOWS[x.id]:ITEMS[x.id];return `<div class="gcard r${x.r}" data-i="${i}" style="--rc:${RC[x.r]}"><div class="inr"><div class="bk"></div><div class="f">${x.isNew?'<span class="new">BARU</span>':''}${x.sh?`<canvas data-rig="${x.id}"></canvas>`:ico(d.icon,RC[x.r],'#fff')}<span class="rk rk-${x.r}">${x.r}</span><b>${d.n}</b><span class="muted" style="font-size:10px">${x.sh?'KELAM':TYPE_NAME[d.type]}</span></div></div></div>`}).join('');
  const cards=[...C.children];
  G.skip=false;
  for(const c of cards){c.classList.add('in');sfx('cardin');await gw(n===1?0:110)}
  await gw(700);
  $('#gfoot').classList.add('on');$('#gopen').style.display='';$('#gagain').style.display='none';$('#gclose').style.display='none';
  for(let i=0;i<cards.length;i++){await flipCard(cards[i],G.res[i])}
  finishG();
}
async function flipCard(c,x){
  if(c.classList.contains('flip'))return;
  if(RORD[x.r]>=3&&!G.skip){c.classList.add('tease');sfx('heartbeat',1.2);await gw(600);sfx('heartbeat',1.4);await gw(550);sfx('riser',1.1);await gw(1100);if(RORD[x.r]>=4){sfx('siren');sfx('thunder');await gw(1000)}c.classList.remove('tease')}
  else if(x.r==='A'&&!G.skip){c.classList.add('tease');sfx('heartbeat',.9);await gw(500);c.classList.remove('tease')}
  if(c.classList.contains('flip'))return;
  c.classList.add('flip');sfx('flip',x.r);const rc=c.querySelector('canvas[data-rig]');if(rc){RIG.scan(c);RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),300)}
  const r=c.getBoundingClientRect();
  if(RORD[x.r]>=3){shake(null,true);burst(r.x+r.width/2,r.y+r.height/2,RC[x.r],RORD[x.r]>=4?300:120);if(RORD[x.r]>=4){try{dangerAlert('RANK '+x.r+' DIPANGGIL',1500)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}
  else if(x.r==='A')burst(r.x+r.width/2,r.y+r.height/2,'#b46bff',40);
  await gw(x.r==='C'?320:x.r==='B'?420:650);
}
function finishG(){setTimeout(()=>{const gt=$('#gtext');if(gt)gt.textContent=''},400);
  setTimeout(()=>RIG.scan($('#gcards')),50);
  $('#gopen').style.display='none';$('#gagain').style.display='';$('#gclose').style.display='';
  const best=G.res.reduce((a,x)=>RORD[x.r]>RORD[a]?x.r:a,'C');
  const s=G.res.filter(x=>RORD[x.r]>=3).length;
  setTimeout(()=>notify(RORD[best]>=3?'reward':'success','PEMANGGILAN SELESAI',`${G.res.length} hasil diterima${s?' — termasuk '+s+' tingkat S ke atas':''}. Item masuk ke Inventori.`),300);
}
$('#gskip').onclick=()=>{clearInterval(gtIv);G.skip=true;G.waits.forEach(f=>f());G.waits=[];sfx('click')};
$('#gopen').onclick=()=>{clearInterval(gtIv);$('#gtext').textContent='';G.skip=true;G.waits.forEach(f=>f());G.waits=[];sfx('click');
  const cards=[...$('#gcards').children];cards.forEach((c,i)=>{if(!c.classList.contains('flip')){c.classList.remove('tease');c.classList.add('flip')}});RIG.scan($('#gcards'));
  const best=G.res.reduce((a,x)=>RORD[x.r]>RORD[a]?x.r:a,'C');sfx('flip',best)};
function closeG(again){clearInterval(gtIv);G.lim=false;GC.on=false;G.running=false;G.skip=false;const ov=$('#gov');ov.style.opacity=0;sfx('close');setTimeout(()=>{ov.classList.remove('on');duck(1,.6);if(cur==='gacha')render();refreshTop();if(again)pull(again)},220)}
$('#gclose').onclick=()=>closeG();
$('#gagain').onclick=()=>{const L=G.lim,n=G.res.length;closeG(L?0:n);if(L)setTimeout(()=>pullLim(n),260)};

/* =========================================================
   SHOP — detail + preview real-time
   ========================================================= */
const SH={cat:'all',q:'',sort:'rank',rank:'all',sel:'w_kasaka',qty:1};
const DEAL={id:'w_baruka',off:.3,end:0};
if(!ST.dealEnd||Date.now()-ST.dealEnd>864e5){ST.dealEnd=Date.now()+(2*3600+17*60)*1000;save()}DEAL.end=ST.dealEnd;
const GEM_SHOP={w_kamish:680,a_monarch:720,o_fang:640,h_crown:700,c_void:680,p_elixir:180,m_awk:240,m_key:120,m_rune:140,m_shess:110,s_wolf:160,s_snake:180,s_ant:360,s_drake:850,x_box:60,x_lim:450};
if(ITEMS.x_lim){ITEMS.x_lim.price=450;ITEMS.x_lim.stock=3;ITEMS.x_lim.cur='gem'}
Object.keys(GEM_SHOP).forEach(id=>{if(ITEMS[id]){ITEMS[id].cur='gem';ITEMS[id].gemPrice=GEM_SHOP[id]}});
window.curOf=id=>(ITEMS[id]&&ITEMS[id].cur==='gem')?'gem':'gold';
window.curLbl=id=>curOf(id)==='gem'?'GEM':'G';
const priceOf=id=>{const it=ITEMS[id];const base=curOf(id)==='gem'?(it.gemPrice||it.price):it.price;return Math.round(base*(id===DEAL.id&&Date.now()<DEAL.end?1-DEAL.off:1))};
const stockLeft=id=>ITEMS[id].stock?ITEMS[id].stock-(ST.sold[id]||0):Infinity;
const isGear=id=>['weapon','armor','acc'].includes(ITEMS[id].type);
VIEWS.shop=()=>{
  const cats=[['all','Semua'],['weapon','Senjata'],['armor','Armor'],['acc','Aksesori'],['potion','Ramuan'],['mat','Material'],['special','Spesial'],['gem','💎 Gem'],['uniq','★ Pasif Unik'],['sell','Jual (Milikku)']];
  const d=ITEMS[DEAL.id],dc=curLbl(DEAL.id),dcol=curOf(DEAL.id)==='gem'?'#7fd3ff':'#ffe39a';
  return W('TOKO ORACLE',`
  <div class="deal" id="dealBox" style="--rc:${RC[d.r]}">${ico(d.icon,RC[d.r])}<div><div class="orb" style="font-size:11px;color:var(--rS)">PENAWARAN TERBATAS • -${DEAL.off*100}%</div><b style="font-size:16px">${d.n}</b><div style="font-size:13px"><s class="muted">${fmt(curOf(DEAL.id)==='gem'?d.gemPrice:d.price)}</s> <b style="color:${dcol}">${fmt(priceOf(DEAL.id))} ${dc}</b></div></div><div class="timer" id="dTm"><div class="muted" style="font-size:10px">BERAKHIR</div><span id="dealT">--:--:--</span></div></div>
  <div class="shopwrap">
   <div>
    <div class="filters">${cats.map(([k,n])=>`<button class="ct ${SH.cat===k?'act':''}" data-c="${k}">${n}</button>`).join('')}</div>
    <div class="tools"><input id="shQ" placeholder="Cari item..." value="${SH.q}"><select id="shR"><option value="all">Semua Rank</option>${['S','A','B','C'].map(r=>`<option ${SH.rank===r?'selected':''}>${r}</option>`).join('')}</select><select id="shS"><option value="rank" ${SH.sort==='rank'?'selected':''}>Rank</option><option value="low" ${SH.sort==='low'?'selected':''}>Harga ↑ (Gold dulu)</option><option value="high" ${SH.sort==='high'?'selected':''}>Harga ↓ (Gold dulu)</option><option value="gem_low" ${SH.sort==='gem_low'?'selected':''}>Harga ↑ (Gem dulu)</option><option value="gem_high" ${SH.sort==='gem_high'?'selected':''}>Harga ↓ (Gem dulu)</option></select></div>
    <div class="grid items stag" id="shList"></div>
   </div>
   <div class="preview" id="pv"></div>
  </div>`)};
function shopList(){
  let ids=(SH.cat==='sell'?Object.keys(ST.inv).filter(id=>ITEMS[id]&&ST.inv[id]>0):SHOP_ORDER).filter(id=>{const it=ITEMS[id];return (SH.cat==='all'||SH.cat==='sell'||(SH.cat==='uniq'?isUniq(id):SH.cat==='gem'?curOf(id)==='gem':it.type===SH.cat))&&(SH.rank==='all'||it.r===SH.rank)&&it.n.toLowerCase().includes(SH.q.toLowerCase())});
  const _cg=(id,gemFirst)=>(curOf(id)==='gem')?(gemFirst?0:1):(gemFirst?1:0);
  if(SH.sort==='rank')ids.sort((a,b)=>RORD[ITEMS[b].r]-RORD[ITEMS[a].r]||priceOf(a)-priceOf(b));
  if(SH.sort==='low')ids.sort((a,b)=>SH.cat==='sell'?sellOf(a)-sellOf(b):(_cg(a,false)-_cg(b,false))||(priceOf(a)-priceOf(b)));
  if(SH.sort==='high')ids.sort((a,b)=>SH.cat==='sell'?sellOf(b)-sellOf(a):(_cg(a,false)-_cg(b,false))||(priceOf(b)-priceOf(a)));
  if(SH.sort==='gem_low')ids.sort((a,b)=>SH.cat==='sell'?sellOf(a)-sellOf(b):(_cg(a,true)-_cg(b,true))||(priceOf(a)-priceOf(b)));
  if(SH.sort==='gem_high')ids.sort((a,b)=>SH.cat==='sell'?sellOf(b)-sellOf(a):(_cg(a,true)-_cg(b,true))||(priceOf(b)-priceOf(a)));
  $('#shList').innerHTML=ids.length?ids.map(id=>{const it=ITEMS[id],sl=stockLeft(id),sale=id===DEAL.id,isGem=curOf(id)==='gem',lbl=curLbl(id),origP=isGem?(it.gemPrice||it.price):it.price;return `<div class="item ${SH.sel===id?'sel':''} ${sl<=0?'soldout':''}" data-id="${id}" style="--rc:${RC[it.r]}">${sl<=0?'<span class="tag out">HABIS</span>':sale?'<span class="tag sale">-30%</span>':isGem?'<span class="tag" style="background:#0c2d48;color:#7fd3ff;border:1px solid #38bdf866">GEM</span>':NEW_ITEMS.includes(id)?'<span class="tag new">BARU</span>':''}<span class="rk rk-${it.r}">${it.r}</span>${ico(it.icon,it.col||RC[it.r])}<div class="nm">${it.n}</div><div class="pr" style="${SH.cat!=='sell'&&isGem?'color:#7fd3ff':''}">${SH.cat==='sell'?'Jual '+fmt(sellOf(id))+' G':(sale?`<s>${fmt(origP)}</s>`:'')+fmt(priceOf(id))+' '+lbl}</div><div class="stk">${sl===Infinity?'Stok ∞':'Stok '+Math.max(0,sl)}${ST.inv[id]?' • Dimiliki '+ST.inv[id]:''}</div></div>`}).join(''):'<p class="muted">Tidak ada item yang cocok.</p>';
  document.querySelectorAll('#shList .item').forEach(el=>{
    el.onclick=()=>{if(SH.cat==='sell'){sfx('click');openShopInfo(el.dataset.id,true);return}if(SH.sel!==el.dataset.id){SH.sel=el.dataset.id;SH.qty=1;sfx('click');document.querySelectorAll('#shList .item').forEach(x=>x.classList.toggle('sel',x===el));shopPreview(true)}};
    el.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){sfx('hover');shopPreview(true,el.dataset.id)}};
    el.onmouseleave=()=>{if(matchMedia('(hover:hover)').matches)shopPreview(false)};
  });
}
let pvLast=null;
function shopPreview(swap,hoverId){
  const id=hoverId||SH.sel,it=ITEMS[id],pv=$('#pv');if(!pv)return;
  const rc=it.col||RC[it.r];pv.style.setProperty('--rc',RC[it.r]);
  const isGem=curOf(id)==='gem',lbl=curLbl(id),bal=isGem?ST.gem:ST.gold,cName=isGem?'Gem':'Gold';
  const price=priceOf(id),qty=SH.qty,maxQ=Math.max(0,Math.min(stockLeft(id),price>0?Math.floor(bal/price):99,99));
  const total=price*(hoverId&&hoverId!==SH.sel?1:qty),after=bal-total,can=after>=0&&stockLeft(id)>0;
  let statsHtml='';
  if(it.stats){const slot=slotFor(id),curId=ST.eq[slot==='ring'?'ring1':slot],curS=curId?ITEMS[curId].stats:{};const keys=[...new Set([...Object.keys(it.stats),...Object.keys(curS)])];
    statsHtml=`<div class="sub" style="margin-top:6px">STAT ${curId&&curId!==id?'<span class="muted" style="margin-left:auto;letter-spacing:0;font-family:Rajdhani">vs '+ITEMS[curId].n+'</span>':''}</div><div class="pstats">${keys.map(k=>{const v=it.stats[k]||0,c=curS[k]||0,df=v-c;return `<div class="ps"><span>${k}</span><div class="bar"><b data-w="${Math.min(100,v/40*100)}"></b></div><span class="d">+${v} ${curId!==id&&df?`<span class="${df>0?'up':'dn'}">(${df>0?'▲':'▼'}${Math.abs(df)})</span>`:''}</span></div>`}).join('')}</div>
    <div class="muted" style="font-size:13px">Kekuatan tempur setelah dipakai: <b style="color:#fff">${fmt(power())}</b> → <b class="${powerWith(id)>=power()?'up':'dn'}">${fmt(powerWith(id))}</b></div>`}
  const isHover=hoverId&&hoverId!==SH.sel;
  pv.innerHTML=`<div class="stagebox" style="--rc:${rc}"><canvas id="pcv"></canvas><div class="beam"></div><div class="pedestal"></div><div class="pitem ${swap&&pvLast!==id?'swap':''}">${ico(it.icon,rc)}</div>${isHover?'<span class="rk" style="position:absolute;top:8px;left:8px;color:var(--mut)">PRATINJAU</span>':''}</div>
   <div class="pinfo"><h3>${it.n} <span class="rk rk-${it.r}">${it.r}-RANK</span></h3><div class="type">${TYPE_NAME[it.type]}${isGem?' • <span style="color:#7fd3ff">HARGA GEM</span>':''}${ST.inv[id]?' • DIMILIKI '+ST.inv[id]:''}${isEq(id)?' • <span class="up">TERPASANG</span>':''}</div>
   <p class="desc">${it.desc}</p>${it.eff?`<div class="eff ${isUniq(id)?'uq':''}">${isUniq(id)?'★ PASIF UNIK':'BONUS'}: ${it.eff}</div>`:''}${statsHtml}
   ${isHover?'<p class="muted" style="margin-top:10px;font-size:13px">Ketuk item untuk memilih dan membeli.</p>':`
   <div class="qty"><span class="muted" style="margin-right:auto">Jumlah</span><button id="qm">−</button><input id="qi" type="number" min="1" value="${qty}"><button id="qp">+</button><button class="btn sm" id="qx" style="width:auto">MAX</button></div>
   <div class="sum"><span class="muted">Harga satuan</span><b style="color:${isGem?'#7fd3ff':'#ffe39a'}">${fmt(price)} ${lbl}</b><span class="muted">Total</span><b class="tot" style="color:${isGem?'#7fd3ff':'#ffe39a'}">${fmt(total)} ${lbl}</b><span class="muted">${cName} setelah beli</span><b class="${after<0?'dn':''}">${fmt(after)} ${lbl}</b>${stockLeft(id)!==Infinity?`<span class="muted">Stok tersisa</span><b>${Math.max(0,stockLeft(id))}</b>`:''}</div>
   <div class="pact"><button class="btn ${can?(isGem?'':'gold'):'red'}" id="buyBtn">${stockLeft(id)<=0?'STOK HABIS':can?'BELI':cName.toUpperCase()+' KURANG'}</button>${isGear(id)?`<button class="btn" id="buyEq" ${can?'':'disabled'}>BELI & PAKAI</button>`:''}</div>`}</div>`;
  pvLast=id;PV.col=rc;
  requestAnimationFrame(()=>pv.querySelectorAll('[data-w]').forEach(b=>b.style.width=b.dataset.w+'%'));
  if(isHover)return;
  const updQ=()=>{const t=price*SH.qty,a=bal-t;const qi=$('#qi');if(qi)qi.value=SH.qty;const s=pv.querySelectorAll('.sum b');if(s[1])s[1].textContent=fmt(t)+' '+lbl;if(s[2]){s[2].textContent=fmt(a)+' '+lbl;s[2].className=a<0?'dn':''}};
  window.__updQ=updQ;
  const setQ=v=>{SH.qty=Math.max(1,Math.min(99,v|0||1));sfx('hover');updQ()};
  $('#qm').onclick=()=>setQ(SH.qty-1);$('#qp').onclick=()=>setQ(SH.qty+1);$('#qx').onclick=()=>setQ(Math.max(1,maxQ));
  $('#qi').oninput=e=>{SH.qty=Math.max(1,Math.min(99,e.target.value|0||1));updQ()};
  $('#qi').onchange=()=>shopPreview(false);
  $('#buyBtn').onclick=e=>buy(id,false,e);if($('#buyEq'))$('#buyEq').onclick=e=>buy(id,true,e);
}
function powerWith(id){const it=ITEMS[id];if(!it.stats)return power();const o=Object.assign({},ST.eq);equipId(id);const p=power();ST.eq=o;return p}
function buy(id,eq,ev){
  const it=ITEMS[id];if(!it)return;const price=priceOf(id),isGem=curOf(id)==='gem',cName=isGem?'Gem':'Gold';let q=eq?1:Math.max(1,Math.floor(Number(SH.qty)||1));
  if(stockLeft(id)<=0){notify('warn','STOK HABIS',it.n+' sudah terjual habis.');return}
  if(q>stockLeft(id)){q=stockLeft(id);notify('warn','STOK TERBATAS','Jumlah disesuaikan menjadi '+q+'.')}
  const total=price*q,bal=isGem?ST.gem:ST.gold;
  if(bal<total){notify('error','TRANSAKSI GAGAL',cName+' tidak mencukupi. Kurang '+fmt(total-bal)+' '+curLbl(id)+'.');return}
  confirmBox('KONFIRMASI PEMBELIAN',`Beli <b style="color:${RC[it.r]}">${it.n}</b> x${q}<br>seharga <b style="color:${isGem?'#7fd3ff':'#ffe39a'}">${fmt(total)} ${cName}</b>?`,()=>{
    const curBal=isGem?ST.gem:ST.gold;
    if(curBal<total||stockLeft(id)<q){notify('error','TRANSAKSI GAGAL',cName+' atau stok sudah berubah.');return}
    if(isGem)addGem(-total);else addGold(-total);
    addItem(id,q);ST.buys+=q;if(it.stock)ST.sold[id]=(ST.sold[id]||0)+q;sfx('coin');
    const r=(ev&&ev.target||document.body).getBoundingClientRect(),gEl=$(isGem?'#cGem':'#cGold')||$('#cGold'),g=gEl.getBoundingClientRect();
    for(let i=0;i<8;i++){const c=document.createElement('div');c.className='coinfly';c.style.left=(g.x)+'px';c.style.top=(g.y)+'px';if(isGem)c.style.background='#38bdf8';document.body.appendChild(c);
      setTimeout(()=>{c.style.transform=`translate(${r.x+r.width/2-g.x+(Math.random()-.5)*60}px,${r.y-g.y+(Math.random()-.5)*30}px)`;c.style.opacity=0},i*40);setTimeout(()=>c.remove(),650+i*40)}
    burst(r.x+r.width/2,r.y,RC[it.r],30);
    if(eq){equipId(id);setTimeout(()=>sfx('equip'),220);notify('success','PEMBELIAN & EQUIP',it.n+' dibeli dan langsung dipakai.')}
    else notify('success','PEMBELIAN BERHASIL',it.n+' x'+q+' masuk ke Inventori.');
    SH.qty=1;save();shopList();shopPreview(false);refreshTop();
  },'BELI');
}
let dealIv;function dealTick(){const e=document.getElementById('dealT');if(!e)return;let l=Math.max(0,DEAL.end-Date.now())/1000;const h=Math.floor(l/3600),m=Math.floor(l%3600/60),x=Math.floor(l%60);e.textContent=[h,m,x].map(v=>String(v).padStart(2,'0')).join(':')}
NOCTIS.scheduler.every('dealTick',1000,dealTick,{runWhileHidden:false});
BIND.shop=()=>{
  dealTick();shopList();shopPreview(true);
  document.querySelectorAll('.ct').forEach(b=>b.onclick=()=>{SH.cat=b.dataset.c;sfx('tab');document.querySelectorAll('.ct').forEach(x=>x.classList.toggle('act',x===b));shopList()});
  $('#shQ').oninput=e=>{SH.q=e.target.value;shopList()};
  $('#shR').onchange=e=>{SH.rank=e.target.value;sfx('click');shopList()};
  $('#shS').onchange=e=>{SH.sort=e.target.value;sfx('click');shopList()};
  $('#dealBox').onclick=()=>{SH.sel=DEAL.id;SH.qty=1;SH.cat='all';sfx('click');render();$('#pv').scrollIntoView({behavior:'smooth',block:'center'})};
  $('#pv').onmouseenter=()=>{};
};
// preview canvas aura
const PV={col:'#4fc3ff',p:[]};
function previewLoop(){const c=document.getElementById('pcv');if(!c)return;try{if((window.B&&window.B.on)||cur!=='shop')return}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
 const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1)),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*dpr))c.width=Math.round(w*dpr);if(c.height!==Math.round(h*dpr))c.height=Math.round(h*dpr);const _x=c.getContext('2d');try{_x.setTransform(dpr,0,0,dpr,0,0)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}const x=_x;x.clearRect(0,0,w,h);
  if(Math.random()<.5)PV.p.push({x:w/2+(Math.random()-.5)*120,y:h-30,v:Math.random()*1.2+.4,s:Math.random()*2.5+.5,l:1});
  const _gs=window.__glowSprite?window.__glowSprite(PV.col):null;x.fillStyle=PV.col;
  for(let i=PV.p.length-1;i>=0;i--){const p=PV.p[i];p.y-=p.v;p.l-=.008;p.x+=Math.sin(p.y*.05)*.4;if(p.l<=0){PV.p.splice(i,1);continue}x.globalAlpha=p.l;if(_gs){const r=p.s*2.8;x.drawImage(_gs,p.x-r,p.y-r,r*2,r*2)}else x.fillRect(p.x,p.y,p.s,p.s)}
  x.globalAlpha=1}

/* ---------- INVENTORY ---------- */
let invSel=null;
VIEWS.inv=()=>{const ids=Object.keys(ST.inv).filter(k=>ITEMS[k]&&ST.inv[k]>0).sort((a,b)=>RORD[ITEMS[b].r]-RORD[ITEMS[a].r]);const empty=Math.max(0,24-ids.length);
  return W('INVENTORI',`<p class="muted" style="margin-bottom:10px">Slot: ${ids.length}/48</p><div class="grid inv stag">${ids.map(id=>{const it=ITEMS[id];const eqd=Object.values(ST.eq).includes(id);return `<div class="slot ${invSel===id?'sel':''}" data-id="${id}" style="--rc:${RC[it.r]}">${eqd?'<span class="e">E</span>':''}${ico(it.icon,it.col||RC[it.r])}<span class="q">${ST.inv[id]}</span></div>`}).join('')}${'<div class="slot empty"></div>'.repeat(empty)}</div><div class="invdet" id="invdet"><p class="muted">Pilih item untuk melihat detail.</p></div>`)};
BIND.inv=()=>{document.querySelectorAll('.slot[data-id]').forEach(s=>s.onclick=()=>{invSel=s.dataset.id;sfx('click');document.querySelectorAll('.slot').forEach(x=>x.classList.toggle('sel',x===s));invDetail()});if(invSel&&ST.inv[invSel])invDetail()};
function invDetail(){const id=invSel,it=ITEMS[id];if(!it||!ST.inv[id]){$('#invdet').innerHTML='<p class="muted">Pilih item untuk melihat detail.</p>';return}const eqd=isEq(id);const sell=sellOf(id);
  $('#invdet').innerHTML=`<div class="row" style="align-items:flex-start"><div style="width:64px;flex:0 0 64px;filter:drop-shadow(0 0 8px ${RC[it.r]})">${ico(it.icon,it.col||RC[it.r])}</div><div style="flex:1"><b style="font-size:17px">${it.n}</b> <span class="rk rk-${it.r}">${it.r}</span><div class="muted" style="font-size:12px">${TYPE_NAME[it.type]} • x${ST.inv[id]}</div><p style="font-size:14px;margin:6px 0">${it.desc}</p>${it.stats?`<p style="font-size:13px;color:var(--good)">${Object.entries(it.stats).map(([k,v])=>k+' +'+v).join(' • ')}</p>`:''}${it.eff?`<div class="eff ${isUniq(id)?'uq':''}">${isUniq(id)?'★ PASIF UNIK':'BONUS'}: ${it.eff}</div>`:''}
  <div class="row" style="flex-wrap:wrap;margin-top:8px">${isGear(id)?`<button class="btn sm" id="ivEq">${eqd?'LEPAS':'PAKAI'}</button>`:''}${it.use?'<button class="btn sm" id="ivUse">GUNAKAN</button>':''}<button class="btn sm" id="ivInfo">INFO</button><button class="btn sm red" id="ivSell" ${(eqd||!canSell(id))?'disabled':''}>${canSell(id)?'JUAL ('+fmt(sell)+' G)':'TERIKAT'}</button></div></div></div>`;
  if($('#ivEq'))$('#ivEq').onclick=()=>{if(eqd){unequipId(id);sfx('close');notify('info','EQUIPMENT',it.n+' dilepas.')}else{equipId(id);sfx('equip');notify('success','EQUIPMENT',it.n+' dipakai.')}save();render()};
  if($('#ivUse'))$('#ivUse').onclick=()=>useItem(id);if($('#ivInfo'))$('#ivInfo').onclick=()=>openShopInfo(id);
  $('#ivSell').onclick=()=>confirmBox('JUAL ITEM',`Jual 1 <b>${it.n}</b> seharga <b style="color:#ffe39a">${fmt(sell)} G</b>?`,()=>{if(isEq(id)||!(ST.inv[id]>0)){sfx('denied');notify('error','TIDAK BISA DIJUAL','Item sedang dipakai atau sudah habis.');render();return}ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];addGold(sell);sfx('coin');notify('reward','TERJUAL','+'+fmt(sell)+' Gold.');save();render()},'JUAL');
}
function useItem(id){const it=ITEMS[id];if(!it||!it.use||!(ST.inv[id]>0))return;const u=it.use;
  const mh=maxHp(),mm=maxMp();
  ST.hp=Math.max(0,Math.min(mh,Number(ST.hp)||0));ST.mp=Math.max(0,Math.min(mm,Number(ST.mp)||0));
  const hasOther=!!(u.exp||u.gem||u.book||u.key||u.box||u.sta||u.buff||u.pet);
  if(!hasOther&&!u.skill){
    if(u.hp&&!u.mp&&ST.hp>=mh){sfx('denied');notify('warn','HP SUDAH PENUH',it.n+' tidak digunakan agar tidak terbuang.');return}
    if(u.mp&&!u.hp&&ST.mp>=mm){sfx('denied');notify('warn','MP SUDAH PENUH',it.n+' tidak digunakan agar tidak terbuang.');return}
    if(u.hp&&u.mp&&ST.hp>=mh&&ST.mp>=mm){sfx('denied');notify('warn','HP & MP PENUH',it.n+' tidak digunakan agar tidak terbuang.');return}
  }
  if(u.skill&&ST.skills&&ST.skills[u.skill]&&!hasOther){sfx('denied');notify('info','SUDAH DIPELAJARI','Skill ini sudah aktif di karaktermu.');return}
  ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];
  let gHp=0,gMp=0;
  if(u.hp){const nh=Math.min(mh,ST.hp+(u.hp>=999?mh:u.hp));gHp=Math.round(nh-ST.hp);ST.hp=nh}
  if(u.mp){const nm=Math.min(mm,ST.mp+(u.mp>=999?mm:u.mp));gMp=Math.round(nm-ST.mp);ST.mp=nm}
  if(u.hp||u.mp){const parts=[];if(gHp>0)parts.push('+'+gHp+' HP');if(gMp>0)parts.push('+'+gMp+' MP');sfx('potion');notify('success','RAMUAN DIGUNAKAN',parts.length?parts.join(' • '):it.eff)}
  if(u.gem){addGem(u.gem);sfx('n_reward');notify('reward','GEM DITERIMA','+'+u.gem+' Gem.')}
  if(u.book){addItem('m_book',u.book);notify('quest','BATU RUNE','Kitab Skill +'+u.book+'.')}
  if(u.skill){ST.skills[u.skill]=true;notify('quest','SKILL BARU','Anda mempelajari skill aktif: Siluman.')}
  if(u.key){ST.key+=u.key;notify('info','KUNCI DUNGEON','Hadiah dungeon berikutnya akan berlipat ganda.')}
  if(u.box){const r=Math.random();if(r<.25){addGem(200);sfx('n_reward');notify('reward','KOTAK DIBUKA','Anda mendapatkan 200 Gem.')}else{const g=Math.floor(1000+Math.random()*11000);addGold(g);sfx('coin');notify('reward','KOTAK DIBUKA','Anda mendapatkan '+fmt(g)+' Gold.')}}
  if(u.exp){addExp(u.exp)}
  save();render();
}

/* ---------- LOGIN HARIAN ---------- */
VIEWS.login=()=>{const d=ST.login.day%7;
  return W('HADIAH LOGIN HARIAN',`<p class="muted" style="margin-bottom:12px">Masuk setiap hari untuk menerima hadiah dari Oracle. Hari ke-7 berisi hadiah besar.</p>
  <div class="grid days stag">${DAILY.map((r,i)=>{const got=i<d||(i===d&&ST.login.claimed),today=i===d&&!ST.login.claimed;
    const ic=r.t==='gold'?ico('gold','#ffcc33'):r.t==='gem'?ico('gem','#7fd4ff'):ico(ITEMS[r.v].icon,ITEMS[r.v].col||RC[ITEMS[r.v].r]);
    const lb=r.t==='item'?ITEMS[r.v].n+' x'+r.q:(r.t==='gold'?'Gold ':'Gem ')+fmt(r.v);
    return `<div class="day ${got?'got':''} ${today?'today':''} ${r.big?'big':''}" data-d="${i}"><div class="dn">HARI ${i+1}</div>${ic}<div>${lb}</div></div>`}).join('')}</div>
  <div class="row" style="margin-top:14px;flex-wrap:wrap;justify-content:space-between"><span class="muted">Hari login: <b style="color:var(--c)">${ST.login.day+(ST.login.claimed?1:0)}</b></span>
  <div class="row"><button class="btn gold" id="lgClaim" ${ST.login.claimed?'disabled':''}>${ST.login.claimed?'SUDAH DIKLAIM':'KLAIM HARI INI'}</button></div></div>`)};
BIND.login=()=>{
  const claim=()=>{if(ST.login.claimed)return;const r=DAILY[ST.login.day%7];const lb=giveReward(r);ST.login.claimed=true;save();
    const el=document.querySelector('.day.today');if(el){const b=el.getBoundingClientRect();burst(b.x+b.width/2,b.y+b.height/2,r.big?'#ffcc33':'#7fd4ff',r.big?90:45)}
    if(r.big){sfx('sreveal');shake(null,true)}else sfx('coin');setTimeout(()=>notify('reward','HADIAH LOGIN','Anda menerima '+lb+'.'),250);setTimeout(render,500)};
  $('#lgClaim').onclick=claim;const t=document.querySelector('.day.today');if(t)t.onclick=claim;

};

/* ---------- PENGATURAN ---------- */
const THEMES=[
  ['#3fb6ff','Biru Oracle'],
  ['#9b6bff','Ungu Pewaris'],
  ['#ff3b5c','Merah Gerbang'],
  ['#2ee6a6','Hijau Mana'],
  ['#ffcc33','Emas Rank S'],
  ['#00f5ff','Cyan Neon'],
  ['#ff5ec8','Magenta Astral'],
  ['#ff7a2f','Oranye Ignis'],
  ['#a8ff3e','Hijau Asam'],
  ['#5e8bff','Indigo Badai'],
  ['#ff4da6','Sakura Gelap'],
  ['#c4d7ff','Perak Bulan'],
  ['#ff2e63','Crimson Darah'],
  ['#14b8a6','Teal Abyss'],
  ['#ffd966','Sampanye Ilahi'],
  ['#d946ef','Violet Monarch']
];
const NOCTIS_FONT_PRESETS=[
  {id:'oracle',n:'Oracle',desc:'Orbitron + Rajdhani (Bawaan)',disp:'"Orbitron","Eurostile","Bank Gothic","Arial Black",sans-serif',ui:'"Rajdhani","DIN Alternate","Trebuchet MS",system-ui,sans-serif',gf:['Orbitron','Rajdhani']},
  {id:'cyber',n:'Cyber',desc:'Chakra Petch + Exo 2',disp:'"Chakra Petch","Bahnschrift","Trebuchet MS",sans-serif',ui:'"Exo 2","Segoe UI",Roboto,sans-serif',gf:['Chakra Petch','Exo 2']},
  {id:'monarch',n:'Monarch',desc:'Cinzel + Exo 2 (Dark Fantasy)',disp:'"Cinzel","Palatino Linotype","Georgia",serif',ui:'"Exo 2","Segoe UI",system-ui,sans-serif',gf:['Cinzel','Exo 2']},
  {id:'tactical',n:'Taktis',desc:'Oxanium + Share Tech Mono',disp:'"Oxanium","Trebuchet MS",monospace',ui:'"Share Tech Mono",ui-monospace,"SFMono-Regular",Menlo,monospace',gf:['Oxanium','Share Tech Mono']},
  {id:'arcade',n:'Neon',desc:'Audiowide + Space Grotesk',disp:'"Audiowide","Arial Black",Impact,sans-serif',ui:'"Space Grotesk","Segoe UI",system-ui,sans-serif',gf:['Audiowide','Space Grotesk']},
  {id:'clean',n:'Modern',desc:'Space Grotesk (Minimalis)',disp:'"Space Grotesk","Trebuchet MS",system-ui,sans-serif',ui:'"Space Grotesk","Segoe UI",system-ui,sans-serif',gf:['Space Grotesk']}
];
window.THEMES=THEMES;
window.NOCTIS_FONT_PRESETS=NOCTIS_FONT_PRESETS;
function themeNameOf(c){const f=THEMES.find(x=>x[0].toLowerCase()===String(c||'').toLowerCase());return f?f[1]:c}
function applyFont(id){
  const p=NOCTIS_FONT_PRESETS.find(x=>x.id===id)||NOCTIS_FONT_PRESETS[0];
  const R=document.documentElement.style;
  R.setProperty('--font-disp',p.disp);
  R.setProperty('--font-ui',p.ui);
  try{
    if(document.body){NOCTIS_FONT_PRESETS.forEach(x=>document.body.classList.remove('font-'+x.id));document.body.classList.add('font-'+p.id)}
    document.querySelectorAll('.fontDesc').forEach(el=>{el.textContent=p.desc});
    if(document.fonts&&document.fonts.load&&p.gf){p.gf.forEach(f=>{try{document.fonts.load('700 16px "'+f+'"')}catch(_){}})}
  }catch(e){}
}
window.applyFont=applyFont;
function applyTheme(c){
  if(!c||!/^#[0-9a-f]{6}$/i.test(c))return;
  const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  const R=document.documentElement.style;
  R.setProperty('--c',c);window.__themeCol=c;
  R.setProperty('--c2',`rgb(${Math.min(255,r+72)},${Math.min(255,g+72)},${Math.min(255,b+72)})`);
  R.setProperty('--cbright',`rgb(${Math.min(255,r+125)},${Math.min(255,g+125)},${Math.min(255,b+125)})`);
  R.setProperty('--cglow',`rgba(${r},${g},${b},.55)`);
  R.setProperty('--cdim',`rgba(${r},${g},${b},.28)`);
  R.setProperty('--panel',`rgba(${Math.round(4+r*.035)},${Math.round(10+g*.045)},${Math.round(20+b*.055)},.82)`);
  try{
    const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c);
    document.querySelectorAll('.themeName').forEach(el=>{el.textContent=themeNameOf(c)});
  }catch(e){}
}
window.applyTheme=applyTheme;
VIEWS.set=()=>{const s=ST.set,tg=(k,on)=>`<button class="tg ${on?'on':''}" data-k="${k}"></button>`;
  const curF=NOCTIS_FONT_PRESETS.find(x=>x.id===s.font)||NOCTIS_FONT_PRESETS[0];
  return W('PENGATURAN',`
  <div class="sub">AUDIO</div>
  <div class="setrow"><span>Musik latar (BGM)</span>${tg('muteBgm',!s.muteBgm)}</div>
  <div class="setrow"><span>Volume BGM <b id="vB" class="muted">${Math.round(s.bgm*100)}%</b></span><input type="range" min="0" max="100" value="${s.bgm*100}" id="rB"></div>
  <div class="setrow"><span>Efek suara</span>${tg('muteSfx',!s.muteSfx)}</div>
  <div class="setrow"><span>Volume efek <b id="vS" class="muted">${Math.round(s.sfx*100)}%</b></span><input type="range" min="0" max="100" value="${s.sfx*100}" id="rS"></div>
  <div class="setrow"><span>Tes notifikasi</span><div class="row" style="flex-wrap:wrap;justify-content:flex-end">${['info','success','quest','warn','error','reward'].map(t=>`<button class="btn sm" data-nt="${t}">${t.toUpperCase()}</button>`).join('')}</div></div>
  <div class="sub" style="margin-top:14px">TAMPILAN</div>
  <div class="setrow"><span>Partikel latar</span>${tg('particles',s.particles)}</div>
  <div class="setrow"><span>Getaran layar</span>${tg('shakeOn',s.shakeOn)}</div>
  <div class="setrow"><span>Lewati animasi summon</span>${tg('skipG',s.skipG)}</div>
  <div class="setrow"><span>Gaya font<br><small class="muted fontDesc" style="font-size:10px">${curF.desc}</small></span><div class="font-seg">${NOCTIS_FONT_PRESETS.map(f=>`<button data-font="${f.id}" class="${(s.font||'oracle')===f.id?'on':''}" style="font-family:${f.disp}">${f.n}</button>`).join('')}</div></div>
  <div class="setrow"><span>Warna tema<br><small class="muted themeName" style="font-size:10px">${NOCTIS.escHtml(themeNameOf(s.theme))}</small></span><div class="themes">${THEMES.map(([c,n])=>`<button title="${n}" data-c="${c}" class="${s.theme===c?'act':''}" style="background:${c};box-shadow:0 0 10px ${c}"></button>`).join('')}</div></div>
  <div class="sub" style="margin-top:14px">AKUN</div>
  <div class="setrow"><span>Nama Player</span><input type="text" id="nmI" maxlength="18" value="${String(ST.name).replace(/[&"<>]/g,c=>'&#'+c.charCodeAt(0)+';')}" style="max-width:200px"></div>
  <div class="setrow"><span>Data tersimpan di perangkat ini</span><button class="btn sm red" id="rstB">RESET DATA</button></div>`)};
BIND.set=()=>{
  document.querySelectorAll('.tg').forEach(b=>b.onclick=()=>{const k=b.dataset.k;ST.set[k]=!ST.set[k];b.classList.toggle('on');
    if(k==='muteBgm'){applyMute();if(!ST.set.muteBgm)bgmStart()}if(k==='muteSfx')applyMute();sfx('click');save();refreshTop()});
$('#rB').oninput=e=>{ST.set.bgm=e.target.value/100;$('#vB').textContent=e.target.value+'%';applyMute();save()};
  $('#rS').oninput=e=>{ST.set.sfx=e.target.value/100;$('#vS').textContent=e.target.value+'%';applyMute()};
  $('#rS').onchange=()=>{sfx('click');save()};
  document.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{const t=b.dataset.nt;notify(t,{info:'INFORMASI',success:'BERHASIL',quest:'QUEST SELESAI',warn:'PERINGATAN',error:'GAGAL',reward:'HADIAH'}[t],'Contoh notifikasi Oracle jenis '+t+'.')});
  document.querySelectorAll('[data-font]').forEach(b=>b.onclick=()=>{ST.set.font=b.dataset.font;applyFont(b.dataset.font);sfx('tab');save();document.querySelectorAll('[data-font]').forEach(x=>x.classList.toggle('on',x===b))});
  document.querySelectorAll('.themes button').forEach(b=>b.onclick=()=>{ST.set.theme=b.dataset.c;applyTheme(b.dataset.c);sfx('stat');save();render()});
  $('#nmI').onchange=e=>{const v=e.target.value.replace(/["'<>&]/g,'').trim().slice(0,16);ST.name=(v.length<2?'PLAYER':v).toUpperCase();e.target.value=ST.name;save();sfx('n_success');notify('success','NAMA DIUBAH','Player kini dikenal sebagai '+ST.name+'.');refreshTop()};
  $('#rstB').onclick=()=>confirmBox('RESET DATA','Semua progres aktif dan cadangan utama akan dihapus. Lanjutkan?',()=>setTimeout(()=>confirmBox('KONFIRMASI AKHIR','Tindakan ini tidak dapat dibatalkan. Benar-benar reset semua data dan mulai dari intro?',()=>{window.__noSave=window.__leaving=1;try{NOCTIS.safeResetSave()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}location.reload()},'YA, RESET SEMUA'),120),'LANJUT');
};

/* ---------- HEADER BUTTONS ---------- */
$('#bgmBtn').onclick=()=>{ST.set.muteBgm=!ST.set.muteBgm;applyMute();if(!ST.set.muteBgm)bgmStart();sfx('click');save();refreshTop();if(cur==='set')render()};
$('#sfxBtn').onclick=()=>{ST.set.muteSfx=!ST.set.muteSfx;applyMute();sfx('click');save();refreshTop();if(cur==='set')render()};
document.addEventListener('mouseover',e=>{const b=e.target.closest('.btn,nav button,.item,.slot,.gate');if(b&&b!==window._hv){window._hv=b;sfx('hover')}});

/* ---------- REGEN ---------- */
NOCTIS.scheduler.every('regen',3000,()=>{let ch=false;const mh=maxHp(),mm=maxMp();if(ST.hp<mh){ST.hp=Math.min(mh,ST.hp+2);ch=true}if(ST.mp<mm){ST.mp=Math.min(mm,ST.mp+1+(ST.eq.ring1==='r_mana'||ST.eq.ring2==='r_mana'?2:0));ch=true}
  if(ch&&(cur==='status'||cur==='skill')){const h=document.querySelector('main .bar.hp>b'),m=document.querySelector('main .bar.mp>b');if(h){h.style.width=(ST.hp/mh*100)+'%'}if(m){m.style.width=(ST.mp/mm*100)+'%'}}},{runWhileHidden:false});

/* ---------- INTRO ---------- */
applyTheme(ST.set.theme);
applyFont(ST.set.font||'oracle');
const BOOTLINES=[
 ['> SINKRONISASI GAGAL — kode 0xE7','#ff3355',480],
 ['> koneksi dipulihkan','#46f0a0',200]
];
window.__startBoot=(()=>{let started=false;const _run=()=>{if(started)return;started=true;const p=$('#introTxt');const I=$('#intro');let li=0;
 const addCss=()=>{if(document.getElementById('bootFx'))return;const c=document.createElement('style');c.id='bootFx';c.textContent=`
  #intro.err .win{animation:bootShake .35s steps(2) 3;filter:hue-rotate(-18deg) contrast(1.35)}
  #intro.err:before{background:repeating-linear-gradient(0deg,rgba(255,30,60,.22) 0 2px,transparent 2px 6px)!important;will-change:transform;animation:bootRoll .5s linear infinite!important}
  #introTxt.boot{font-family:ui-monospace,Menlo,monospace;font-size:13.5px!important;letter-spacing:.02em;line-height:1.85;text-align:left;white-space:pre-wrap}
  @keyframes bootRoll{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,24px,0)}}
  @keyframes bootShake{0%{transform:translate(-4px,2px) skewX(-1deg)}50%{transform:translate(5px,-3px) skewX(1.4deg)}100%{transform:translate(-2px,1px)}}`;
  document.head.appendChild(c)};
 addCss();p.classList.add('boot');
 const next=()=>{
  if(li>=BOOTLINES.length){setTimeout(fpGate,250);return}
  const [txt,col,wait]=BOOTLINES[li++];
  const el=document.createElement('div');el.style.color=col;p.appendChild(el);
  if(/GAGAL|retak/.test(txt)){I.classList.add('err');try{sfx('n_error');vib([120,60,120])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}setTimeout(()=>I.classList.remove('err'),900)}
  else try{sfx('click')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  let i=0;const iv=setInterval(()=>{el.textContent=txt.slice(0,++i);if(i%8===0)sfx&&sfx('click');if(i>=txt.length){clearInterval(iv);setTimeout(next,wait)}},18)
 
function fpGate(){const p=$('#introTxt');if(document.getElementById('fpPad'))return;const c=document.createElement('div');c.id='fpPad';
 c.innerHTML=`<div class="fpRing"><i class="fpScan"></i><svg viewBox="0 0 64 64" class="fpSvg"><g fill="none" stroke="#46f0a0" stroke-width="1.6" stroke-linecap="round" opacity=".9">
  <path d="M32 12c-9 0-16 7-16 16v6"/><path d="M32 18c-7 0-11 5-11 11v8"/><path d="M32 24c-4 0-6 3-6 7v9"/>
  <path d="M32 12c9 0 16 7 16 16v6"/><path d="M32 18c7 0 11 5 11 11v8"/><path d="M32 24c4 0 6 3 6 7v9"/>
  <path d="M23 42v6"/><path d="M41 42v6"/><path d="M32 40v12"/></g></svg>
  <div class="fpBar"><b></b></div></div>
 <div class="fpTx"></div>`;
 p.parentNode.insertBefore(c,$('#introBtn'));c.style.opacity=0;c.style.transition='opacity .35s';setTimeout(()=>{c.style.opacity=1},350);
 const b0=$('#introBtn');if(b0)b0.style.display='none';
 const bar=c.querySelector('.fpBar b'),tx=c.querySelector('.fpTx');let pr=0,hold=false,done=false,raf=0;
 tx.textContent='SENTUH SIDIK JARI UNTUK VERIFIKASI';
 const reset=()=>{hold=false;cancelAnimationFrame(raf);if(done)return;pr=0;bar.style.transform='scaleX(0)';c.classList.remove('act');tx.textContent='SENTUH SIDIK JARI UNTUK VERIFIKASI'};
 const loop=()=>{if(!hold||done)return;pr=Math.min(100,pr+3);bar.style.transform='scaleX('+(pr/100)+')';
  if(pr%15===0&&pr<100){try{sfx('fpTick',pr);vib(8)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
  if(pr<40)tx.textContent='MEMINDAI...';else if(pr<80)tx.textContent='MENCOCOKKAN...';else tx.textContent='VERIFIKASI...';
  if(pr>=100){done=true;tx.textContent='AKSES DIBERIKAN';c.classList.add('ok');try{sfx('fpok');vib([50,30,70])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
   setTimeout(()=>{try{const I=$('#intro');I.style.transition='opacity .22s';I.style.opacity=0}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},240);setTimeout(()=>{if(document.getElementById('pro')){document.documentElement.classList.remove('gate');try{$('#intro').style.display='none'}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return}const b=$('#introBtn');if(b){b.style.display='';b.click()}try{const I=$('#intro');setTimeout(()=>{I.style.transition='';I.style.opacity=''},240)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},480);return}
  raf=requestAnimationFrame(loop)};
 c.addEventListener('pointerdown',e=>{if(hold||done)return;try{e.preventDefault()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}hold=true;c.classList.add('act');
  try{window.__unlockAudio();const go=()=>{try{sfx('fpscan');bgmStart()}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}};(AC&&AC.state!=='running'&&AC.resume)?AC.resume().then(go,go):go();vib(18)}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}loop()});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>c.addEventListener(ev,reset));
}
const fpcss=document.createElement('style');fpcss.textContent=`
#fpPad{margin:14px auto 4px;width:min(80vw,240px);text-align:center;user-select:none;-webkit-user-select:none;touch-action:none}
.fpRing{position:relative;width:110px;height:110px;margin:0 auto;border-radius:50%;border:1px solid #46f0a044;
 background:radial-gradient(circle,rgba(70,240,160,.08),transparent 70%);display:grid;place-items:center;transition:.3s}
#fpPad.act .fpRing{border-color:#46f0a0;box-shadow:0 0 26px #46f0a066,inset 0 0 22px #46f0a033}
#fpPad.ok .fpRing{border-color:#ffcc33;box-shadow:0 0 30px #ffcc3366}
.fpSvg{width:62px;height:62px;filter:drop-shadow(0 0 6px #46f0a088);animation:fpPulse 2.4s ease-in-out infinite}
#fpPad.act .fpSvg{animation-duration:.9s}
.fpBar{position:absolute;left:12%;right:12%;bottom:10px;height:3px;background:#ffffff14;overflow:hidden;border-radius:2px}
.fpBar b{display:block;height:100%;width:100%;transform:scaleX(0);transform-origin:left center;will-change:transform;background:linear-gradient(90deg,#46f0a0,#7fd3ff);box-shadow:0 0 10px #46f0a0}
.fpScan{position:absolute;left:14%;right:14%;height:2px;top:16%;background:linear-gradient(90deg,transparent,#46f0a0,#d9fff0,#46f0a0,transparent);box-shadow:0 0 10px #46f0a0;opacity:0;border-radius:2px;will-change:transform}
#fpPad.act .fpScan{opacity:1;animation:fpSweep .55s ease-in-out infinite alternate}
#fpPad.ok .fpScan{opacity:0}
@keyframes fpSweep{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,68px,0)}}
.fpTx{font:700 9.5px Rajdhani;letter-spacing:.16em;color:#7f93ad;margin-top:9px;min-height:12px}
#fpPad.ok .fpTx{color:#ffcc33}
@keyframes fpPulse{0%,100%{opacity:.6;transform:scale(.98)}50%{opacity:1;transform:scale(1.02)}}`;
document.head.appendChild(fpcss);
};setTimeout(next,160)};return _run})();
$('#introBtn').onclick=()=>{try{const f=document.getElementById('fpPad');if(f)f.remove()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}if(!window.__allowEnter&&window.__toTitle){window.__toTitle();return}window.__allowEnter=0;
  audioInit();if(AC.state==='suspended')AC.resume();
  sfx('n_info');sfx('open');
  const I=$('#intro');I.style.transition='opacity .25s';I.style.opacity=0;setTimeout(()=>I.style.display='none',260);
  $('#app').classList.add('on');
  if(!ST.set.muteBgm)setTimeout(bgmStart,500);
  render(true);
  setTimeout(()=>{
    if(!ST.login.claimed)notify('reward','HADIAH HARIAN','Hadiah login hari ini menunggu untuk diklaim.');
    else if(questReady())notify('quest','QUEST','Ada quest yang siap diklaim.');
  },2800);
};

bgLoop();
;
