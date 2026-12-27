
/* === id="noctis-pipeline-bind-1" === */
if(window.NOCTIS&&NOCTIS.pipeline){NOCTIS.pipeline.guardGlobal('render');NOCTIS.pipeline.guardGlobal('useItem');}
;

/* === script@L3858 === */
/* =========================================================
   BATTLE v2 — manual + auto, combo, skill, ultimate
   ========================================================= */
const FD={
  goblin:{hp:1500,atk:11,sz:.69,moves:[['melee',3],['multi',1]],hitS:'eClub',col:'#ff6a3a',tele:'#ff6a3a'},
  wolf:{hp:2800,atk:16,sz:.62,moves:[['melee',3],['multi',2],['roar',1]],hitS:'eBite',roarS:'eHowl',col:'#ff3b3b'},
  kasaka:{hp:5000,atk:23,sz:.95,moves:[['melee',2],['proj',3]],hitS:'eBite',projS:'eSpit',projHit:'eAcid',col:'#7dff5a',pcol:'#7dff5a'},
  orc:{hp:8000,atk:33,sz:1.02,moves:[['melee',3],['wave',2],['roar',1]],hitS:'eClub',waveS:'eSlam',roarS:'eRoar',col:'#ff5a2a'},
  baran:{hp:14000,atk:47,sz:1.12,moves:[['melee',2],['bolt',3],['proj',2]],hitS:'eFire',boltS:'eBolt',projS:'eFire',projHit:'eFire',col:'#ff4a1f',pcol:'#ff7a2a'},
  frost:{hp:11000,atk:41,sz:1.16,moves:[['melee',3],['spikes',3],['roar',1]],hitS:'eSlam',spikeS:'eIce',roarS:'eRoar',col:'#bfeaff'},
  antqueen:{hp:26000,atk:63,sz:1.1,moves:[['multi',3],['proj',2],['melee',2],['roar',1]],hitS:'eScreech',projS:'eSpit',projHit:'eAcid',roarS:'eScreech',col:'#ff6a2a',pcol:'#ffb02e'}
};
const BSK=[
  {id:'mut',n:'Mutilasi',mp:18,cd:7,ev:0,icon:'dagger'},
  {id:'rush',n:'Hujan Belati',mp:14,cd:5,ev:1,icon:'wind'},
  {id:'fear',n:'Niat Membunuh',mp:12,cd:14,ev:0,icon:'eye'},
  {id:'ruler',n:'Kekuasaan Pewaris',mp:30,cd:11,ev:2,icon:'bolt'}
];
const GATE_SH=['sh_goblin','sh_wolf','sh_viper','sh_orc','sh_baran','sh_frost','sh_beru'];
const GATE_EXT=[.7,.6,.5,.42,.35,.3,.25];
const COMBO_T=[10,20,30,50,75,100,150,200,300];
const B={on:false};
const bq=s=>document.getElementById(s);
const rr=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- jam game: ikut hit-stop & slow-mo ---------- */
function later(ms,fn){B.tm.push({t:B.now+ms,fn});}
function btIcon(k,c){return ico(k,c||'#4fc3ff','#fff')}

/* ---------- layout ---------- */
function btLayout(){const W=innerWidth,H=innerHeight;B.W=W;B.H=H;const LS=W>H&&H<560;B.GY=Math.round(H-(LS?84:(W<560?215:200)));
  const basePh=LS?clamp(H*.40,122,215):clamp(Math.min(H*.42,W*.62),190,380);
  const ph=basePh*.86;B.PH=ph;
  const sz=(cv,h,ratio)=>{cv.style.height=h+'px';cv.style.width=Math.round(h*ratio)+'px';return {h,w:Math.round(h*ratio)}};
  const _pDefRaw=RIG.DEFS.player,_pDef=typeof _pDefRaw==='function'?_pDefRaw({}):_pDefRaw;
  const _pDh=(_pDef&&_pDef.h)||205,_pDw=(_pDef&&_pDef.w)||240;
  const _pRatio=clamp((_pDw/_pDh)*.975,1.05,1.52);
  Object.assign(B.P,sz(B.P.cv,ph,_pRatio));
  const D=RIG.DEFS[B.fk],dh=typeof D==='function'?205:D.h,dw=typeof D==='function'?150:D.w;
  const fh=basePh*(LS?Math.min(1.30,B.fd.sz*1.22):B.fd.sz*1.25)*(dh<150?1.5:1);Object.assign(B.F,sz(B.F.cv,fh,Math.max(1.05,dw/dh*1.12)));
  Object.assign(B.S,sz(B.S.cv,ph*(LS?.9:.98),1.05));
  B.P.home=W*(LS?.25:(W<560?.24:.3));B.F.home=W*(LS?.75:(W<560?.74:.7));if(!B.started){B.P.x=B.P.home;B.F.x=B.F.home;B.S.x=B.P.home-(LS?50:60)}
  const fx=bq('btFx'),bg=bq('btBg'),d=Math.min(window.GFX?GFX.dpr:1.5,devicePixelRatio||1,2);for(const c of [fx,bg]){c.width=Math.max(1,Math.round(W*d));c.height=Math.max(1,Math.round(H*d))}
  B.fxc.setTransform(d,0,0,d,0,0);B.bgc.setTransform(d,0,0,d,0,0);B.dpr=d;btBgBuild()}
function place(o){const y=B.GY-o.h*.95+(o.y||0);o.cv.style.transform=`translate(${Math.round(o.x-o.w/2)}px,${Math.round(y)}px)`}
let fcy=()=>B.GY-B.F.h*.42+(B.F.y||0),pcy=()=>B.GY-B.P.h*.45;

/* ---------- latar dungeon ---------- */
function btBgBuild(){const W=B.W,H=B.H,GY=B.GY,c=document.createElement('canvas'),d=B.dpr;c.width=W*d;c.height=H*d;const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
  const col=B.g.c;const sky=x.createLinearGradient(0,0,0,GY);sky.addColorStop(0,'#020208');sky.addColorStop(.6,rgbaH(col,.12));sky.addColorStop(1,rgbaH(col,.28));x.fillStyle=sky;x.fillRect(0,0,W,GY);
  let seed=B.gi*977+13;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let L=0;L<2;L++){x.fillStyle=L?'#05040a':'#0a0912';const n=L?7:11;for(let i=0;i<n;i++){const w=rr(26,60)*(L?1.4:1),px=sr()*W,h=(L?.55:.38)*GY*(.6+sr()*.6);
    x.beginPath();x.moveTo(px,GY);x.lineTo(px,GY-h);for(let j=0;j<5;j++)x.lineTo(px+w*(j+1)/5,GY-h+sr()*18-(j%2)*10);x.lineTo(px+w,GY);x.closePath();x.fill();
    if(!L){x.strokeStyle=rgbaH(col,.12);x.lineWidth=1;x.stroke()}}}
  const fl=x.createLinearGradient(0,GY,0,H);fl.addColorStop(0,'#0b0a14');fl.addColorStop(1,'#000');x.fillStyle=fl;x.fillRect(0,GY,W,H-GY);
  x.strokeStyle=rgbaH(col,.22);x.lineWidth=1;const vx=W/2;for(let i=-14;i<=14;i++){x.beginPath();x.moveTo(vx+i*14,GY);x.lineTo(vx+i*W*.18,H);x.stroke()}
  for(let i=0;i<8;i++){const y=GY+Math.pow(i/8,1.8)*(H-GY);x.globalAlpha=.6-i*.06;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}x.globalAlpha=1;
  const hz=x.createLinearGradient(0,GY-40,0,GY+30);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(.5,rgbaH(col,.35));hz.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=hz;x.fillRect(0,GY-40,W,70);
  const en=(window.GFX&&GFX.emb!=null)?GFX.emb:42;
  B.bgImg=c;B.emb=[];for(let i=0;i<en;i++)B.emb.push({x:Math.random()*W,y:Math.random()*H,r:rr(.6,2.4),v:rr(.2,.9),s:Math.random()*6})}
function rgbaH(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function btBgDraw(t){const x=B.bgc,W=B.W,H=B.H,col=B.g.c;x.clearRect(0,0,W,H);x.drawImage(B.bgImg,0,0,W,H);
  const bl=(window.GFX&&GFX.bloom!=null)?GFX.bloom:1,nRings=bl<=0?0:bl<.7?1:bl>1.2?3:2;
  if(nRings>0){const px=W/2,py=B.GY*.36,R=Math.min(W,H)*.2;x.save();x.globalCompositeOperation='lighter';x.translate(px,py);
  for(let i=0;i<nRings;i++){x.rotate(t*.0003*(i+1));const g=x.createRadialGradient(0,0,R*.2,0,0,R*(1+i*.25));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,rgbaH(col,Math.min(.22,.1*bl)));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(0,0,R*(1+i*.25),R*(.8+i*.2),0,0,Math.PI*2);x.fill()}
  x.restore()}
  if(B.emb.length){x.globalCompositeOperation='lighter';for(const e of B.emb){e.y-=e.v*(B.ts||1);e.x+=Math.sin(t*.001+e.s)*.3;if(e.y<0){e.y=H;e.x=Math.random()*W}x.fillStyle=rgbaH(col,.48+Math.sin(t*.004+e.s)*.3);x.beginPath();x.arc(e.x,e.y,e.r,0,7);x.fill()}}
  x.globalCompositeOperation='source-over';if(B.dark>0){x.fillStyle=`rgba(0,0,0,${B.dark})`;x.fillRect(0,0,W,H)}}

/* ---------- efek ---------- */
const FX=[];
function fx(o){o.t0=B.now;o.life=o.life||400;FX.push(o);return o}
function spark(x,y,col,n,sp,sz){n=Math.ceil(n*(window.GFX?GFX.part:1));for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=rr(.3,1)*(sp||6);fx({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,col,r:rr(1,2.6)*(sz||1),life:rr(300,650),g:.12})}}
function slashArc(x,y,r,a0,a1,col,w,life){fx({k:'arc',x,y,r,a0,a1,col,w:w||14,life:life||260})}
function cut(x,y,len,ang,col,w,life){fx({k:'cut',x,y,len,ang,col,w:w||3,life:life||320})}
function ring(x,y,r0,r1,col,life,sq){fx({k:'ring',x,y,r0,r1,col,life:life||500,sq:sq==null?.3:sq})}
function speed(col,life){fx({k:'speed',col,life:life||450,seed:Math.random()*99})}
function fxDraw(){const c=B.fxc,W=B.W,H=B.H;c.clearRect(0,0,W,H);
  for(const g of B.ghost){const q=1-(B.now-g.t)/260;if(q<=0)continue;c.globalAlpha=q*.45;c.globalCompositeOperation='lighter';c.drawImage(g.img,g.x,g.y,g.w,g.h)}
  B.ghost=B.ghost.filter(g=>B.now-g.t<260);c.globalAlpha=1;
  for(let i=FX.length-1;i>=0;i--){const o=FX[i],p=(B.now-o.t0)/o.life;if(p>=1){FX.splice(i,1);o.end&&o.end();continue}if(p<0)continue;fxOne(c,o,p)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function fxOne(c,o,p){c.save();c.globalCompositeOperation='lighter';const q=1-p;
  if(o.k==='p'){o.x+=o.vx*B.ts;o.y+=o.vy*B.ts;o.vy+=o.g*B.ts;o.vx*=.97;c.globalAlpha=q;c.fillStyle=o.col;c.beginPath();c.arc(o.x,o.y,o.r*(.5+q),0,7);c.fill()}
  else if(o.k==='arc'){const e=1-Math.pow(1-Math.min(1,p*2.2),3),a=o.a0+(o.a1-o.a0)*e,a0=o.a0+(o.a1-o.a0)*Math.max(0,e-.55-p*.4);c.translate(o.x,o.y);
    for(let L=0;L<3;L++){c.beginPath();c.strokeStyle=L===2?`rgba(255,255,255,${q})`:rgbaH(o.col,q*(L?0.9:.35));c.lineWidth=(L===0?o.w*2.2:L===1?o.w:o.w*.3)*(.4+q*.6);c.lineCap='round';c.arc(0,0,o.r,Math.min(a0,a),Math.max(a0,a));c.stroke()}}
  else if(o.k==='cut'){const e=Math.min(1,p*4),l=o.len*e;c.translate(o.x,o.y);c.rotate(o.ang);c.globalAlpha=q;
    const g=c.createLinearGradient(-l/2,0,l/2,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=rgbaH(o.col,.7);c.fillRect(-l/2,-o.w*3*q,l,o.w*6*q);c.fillStyle=g;c.fillRect(-l/2,-o.w*q*.6,l,o.w*1.2*q)}
  else if(o.k==='ring'){const e=1-Math.pow(q,3),r=o.r0+(o.r1-o.r0)*e;c.translate(o.x,o.y);c.scale(1,o.sq);c.strokeStyle=rgbaH(o.col,q);c.lineWidth=10*q+1;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle=`rgba(255,255,255,${q*.8})`;c.lineWidth=2*q;c.stroke()}
  else if(o.k==='speed'){const cx=B.W/2,cy=B.H*.45;c.translate(cx,cy);c.strokeStyle=rgbaH(o.col,q*.6);let s=o.seed;for(let i=0;i<60;i++){s=(s*9301+49297)%233280;const a=s/233280*7,r0=Math.max(B.W,B.H)*(.28+(i%5)*.03);c.lineWidth=1+(i%3);c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.lineTo(Math.cos(a)*r0*2.2,Math.sin(a)*r0*2.2);c.stroke()}}
  else if(o.k==='flash'){c.globalCompositeOperation='source-over';c.fillStyle=o.col;c.globalAlpha=q*(o.a||1);c.fillRect(0,0,B.W,B.H)}
  else if(o.k==='bolt'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1,_fg=window.GFX&&GFX.fastGlow;c.strokeStyle=rgbaH(o.col,q);if(_gs>0&&!_fg){c.shadowColor=o.col;c.shadowBlur=20*_gs}for(let L=0;L<2;L++){c.lineWidth=L?2:(_fg?10:6)*q;c.strokeStyle=L?`rgba(255,255,255,${q})`:rgbaH(o.col,q);c.beginPath();let x=o.x+rr(-30,30),y=-20;c.moveTo(x,y);while(y<o.y){y+=rr(18,40);x+=rr(-26,26);c.lineTo(x,Math.min(y,o.y))}c.stroke()}}
  else if(o.k==='tele'){const pul=.5+Math.sin(B.now*.025)*.5;c.translate(o.x,o.y);c.scale(1,.28);c.strokeStyle=rgbaH(o.col,.5+pul*.5);c.lineWidth=4;c.beginPath();c.arc(0,0,o.r,0,7);c.stroke();c.fillStyle=rgbaH(o.col,.12+p*.25);c.beginPath();c.arc(0,0,o.r*Math.min(1,p*1.05),0,7);c.fill()}
  else if(o.k==='spike'){c.globalCompositeOperation='source-over';const h=o.h*(p<.25?p/.25:1)*(p>.75?(1-p)/.25:1);for(let i=0;i<o.n;i++){const sx=o.x+(i-(o.n-1)/2)*o.sp,hh=h*(1-Math.abs(i-(o.n-1)/2)/o.n);const g=c.createLinearGradient(sx,o.y,sx,o.y-hh);g.addColorStop(0,'#3a7fb5');g.addColorStop(1,'#f2fdff');c.fillStyle=g;c.beginPath();c.moveTo(sx-9,o.y);c.lineTo(sx+rr(-2,2),o.y-hh);c.lineTo(sx+9,o.y);c.closePath();c.fill();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,240,255,.8)';c.stroke();c.globalCompositeOperation='source-over'}}
  else if(o.k==='wave'){const x=o.x0+(o.x1-o.x0)*p;c.translate(x,o.y);for(let i=0;i<6;i++){c.fillStyle=rgbaH(o.col,(1-i/6)*.8);c.beginPath();c.moveTo(-30-i*10,0);c.quadraticCurveTo(-i*6,-(50-i*7)*(.7+Math.sin(p*20+i)*.3),20-i*8,0);c.fill()}spark(x,o.y,o.col,1,4)}
  else if(o.k==='proj'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;const e=p,x=o.x0+(o.x1-o.x0)*e,y=o.y0+(o.y1-o.y0)*e-Math.sin(e*Math.PI)*(o.arc||0),ang=Math.atan2(o.y1-o.y0-Math.cos(e*Math.PI)*Math.PI*(o.arc||0),o.x1-o.x0);
    c.translate(x,y);c.rotate(ang);if(o.dag){if(_gs>0&&!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=14*_gs}c.fillStyle='#fff';c.beginPath();c.moveTo(16,0);c.lineTo(-6,-3.5);c.lineTo(-10,0);c.lineTo(-6,3.5);c.closePath();c.fill();c.fillStyle=rgbaH(o.col,.5);c.fillRect(-40,-2,32,4)}
    else{const g=c.createRadialGradient(0,0,0,0,0,o.r);g.addColorStop(0,'#fff');g.addColorStop(.3,o.col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,o.r,0,7);c.fill();c.fillStyle=rgbaH(o.col,.35);c.beginPath();c.ellipse(-o.r,0,o.r*1.8,o.r*.5,0,0,7);c.fill()}}
  else if(o.k==='crack'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;c.globalCompositeOperation='source-over';c.strokeStyle=rgbaH(o.col,q);c.lineWidth=2;if(_gs>0&&!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=10*_gs}for(const L of o.lines){c.beginPath();c.moveTo(o.x,o.y);for(const pt of L)c.lineTo(o.x+pt[0],o.y+pt[1]);c.stroke()}}
  else if(o.k==='tend'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;c.strokeStyle=rgbaH(o.col,.8*Math.min(1,q*2));c.lineWidth=2.5;if(_gs>0&&!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=14*_gs}for(let i=0;i<5;i++){c.beginPath();c.moveTo(o.x0,o.y0);const mx=(o.x0+B.F.x)/2,my=Math.min(o.y0,fcy())-40-i*14;c.quadraticCurveTo(mx+Math.sin(B.now*.01+i)*20,my,B.F.x+rr(-14,14),fcy()+rr(-30,30));c.stroke()}}
  else if(o.k==='army'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;c.globalCompositeOperation='source-over';for(const s of o.list){const x=s.x0+(B.F.x+40-s.x0)*Math.min(1,Math.max(0,(p-s.d)/(.35))),y=B.GY-s.y;if(p<s.d)continue;const h=s.h;
      c.fillStyle='rgba(8,2,20,.92)';c.beginPath();c.ellipse(x,y-h*.5,h*.18,h*.36,.25,0,7);c.fill();c.beginPath();c.arc(x+h*.06,y-h*.92,h*.1,0,7);c.fill();c.fillRect(x+h*.1,y-h*.7,h*.5,3);
      c.globalCompositeOperation='lighter';c.fillStyle='#d9b8ff';if(_gs>0&&!(window.GFX&&GFX.fastGlow)){c.shadowColor='#8a5cff';c.shadowBlur=10*_gs}c.fillRect(x+h*.1,y-h*.94,h*.07,2.4);c.fillStyle=rgbaH('#8a5cff',.35);c.fillRect(x-h*1.2,y-h*.6,h*1.1,h*.2);c.shadowBlur=0;c.globalCompositeOperation='source-over'}}
  else if(o.k==='crescent'){const _gs=(window.GFX&&GFX.shadow!=null)?GFX.shadow:1;const e=Math.min(1,p*2.5);c.translate(o.x,o.y);c.rotate(o.ang||-.5);c.scale(1,.45);const R=o.r*e;
    c.fillStyle=rgbaH(o.col,q*.9);if(_gs>0&&!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=40*_gs}c.beginPath();c.arc(0,0,R,-1.4,1.4);c.arc(-R*.28,0,R*.9,1.3,-1.3,true);c.closePath();c.fill();
    c.fillStyle=`rgba(255,255,255,${q})`;c.beginPath();c.arc(0,0,R,-1.1,1.1);c.arc(-R*.08,0,R*.95,1.05,-1.05,true);c.closePath();c.fill()}
  c.restore()}
function ghostSnap(o){if(B.ghost.length>8)return;const s=document.createElement('canvas');s.width=o.cv.width;s.height=o.cv.height;s.getContext('2d').drawImage(o.cv,0,0);
  B.ghost.push({img:s,x:o.x-o.w/2,y:B.GY-o.h*.95+(o.y||0),w:o.w,h:o.h,t:B.now})}

/* ---------- angka, teks, kamera ---------- */
function num(txt,x,y,cls){if(ST.set.dmgNum===false&&/^-?[\d.,]+$/.test(txt))return;const d=document.createElement('div');d.className='bn '+(cls||'');d.textContent=txt;d.style.left=(x+rr(-26,26))+'px';d.style.top=(y+rr(-20,10))+'px';bq('btNums').appendChild(d);setTimeout(()=>d.remove(),1600)}
function sys(t,ms){const e=bq('btSys');e.textContent='[ ORACLE ] '+t;e.classList.add('on');clearTimeout(B.sysT);B.sysT=setTimeout(()=>e.classList.remove('on'),ms||1800)}
function big(html,col,glow){const e=bq('btBig');e.innerHTML=html;e.style.color=col||'#fff';e.style.textShadow=`0 0 18px ${glow||col},0 0 50px ${glow||col},4px 4px 0 #000`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function flash(col,a,life){fx({k:'flash',col:col||'#fff',a:a==null?.8:a,life:life||220})}
function quake(a,ms){if(!ST.set.shakeOn)return;a*=(ST.set.shakeK==null?1:ST.set.shakeK);B.sh=Math.max(B.sh,a);B.shT=Math.max(B.shT,B.real+(ms||250))}
function zoom(z,ms,fxX,fxY){B.zT={z0:B.zoom,z1:z,t0:B.real,ms:ms||300};if(fxX!=null){B.zx=fxX;B.zy=fxY}}
function camUpdate(){const cam=bq('btCam');if(B.zT){const k=Math.min(1,(B.real-B.zT.t0)/B.zT.ms),e=1-Math.pow(1-k,3);B.zoom=B.zT.z0+(B.zT.z1-B.zT.z0)*e;if(k>=1)B.zT=null}
  let sx=0,sy=0;if(B.real<B.shT){const a=B.sh*((B.shT-B.real)/300);sx=rr(-a,a);sy=rr(-a,a)}else B.sh=0;
  cam.style.transformOrigin=`${B.zx||B.W/2}px ${B.zy||B.H*.6}px`;cam.style.transform=`translate(${sx}px,${sy}px) scale(${B.zoom})`}
function cutin(name,sub,o){o=o||{};const c=bq('btCut');c.className='on'+(o.sm?' sm':'')+(o.gold?' gold':'');bq('cutS').textContent=sub;bq('cutN').textContent=name;clearTimeout(B.cutT);
  B.cutT=setTimeout(()=>{c.classList.add('out');setTimeout(()=>c.className='',300)},o.ms||(o.sm?900:1300))}

/* ---------- tween (waktu game) ---------- */
function tween(o,k,to,ms,ease){B.tw=B.tw.filter(t=>!(t.o===o&&t.k===k));B.tw.push({o,k,from:o[k]||0,to,t0:B.now,ms:Math.max(1,ms),ease:ease||'out'})}
function twUpdate(){B.tw=B.tw.filter(t=>{const k=Math.min(1,(B.now-t.t0)/t.ms),e=t.ease==='in'?k*k:t.ease==='lin'?k:1-Math.pow(1-k,3);t.o[t.k]=t.from+(t.to-t.from)*e;return k<1})}
const twBusy=(o,k)=>B.tw.some(t=>t.o===o&&t.k===k);

/* ---------- stat player dalam battle ---------- */
const pBase=()=>10+tot('STR')*1.7;
const pSpd=()=>clamp((1+tot('AGI')*.004+fxSum('spd')/100)*((ST.eq&&ST.eq.weapon==='w_baruka'&&ST.eq.off==='o_baruka')?1.1:1),1,2.25);
const pCrit=()=>Math.min(.7,.08+tot('PER')*.004+pasV('crit')+fxSum('crit')/100);
window.PL=window.PL||{lines:[],cnt:{},hits:0,crits:0,saved:0,heal:0};
function plog(n,d){PL.cnt[n]=(PL.cnt[n]||0)+1;PL.lines.unshift(((B.time||0)?'':'')+'• '+n+(d?' — '+d:''));if(PL.lines.length>40)PL.lines.pop();if(window.plogDraw)plogDraw()}
const rageB=()=>{const r=fxSum('rage');return r?r*Math.max(0,1-ST.hp/maxHp()):0};
function bonusDmg(x,label){const F=B.F;if(!F||F.hp<=0)return;x=Math.max(1,Math.round(x));plog(label||'Bonus','+'+fmt(x)+' dmg');F.hp=Math.max(0,F.hp-x);B.dealt+=x;try{num(fmt(x),F.x,fcy()-F.h*.34,'s');if(label)num(label,F.x,fcy()-F.h*.55,'m')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}if(F.hp<=0&&!B.over)try{victory()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
function hitFx(dmg,crit,o){
 o=o||{};if(o.noFx)return;
 /* A hit can carry an arena object even after that object was destroyed. */
 const F=(o.targetEntity&&(o.targetEntity===B.F||o.targetEntity.hp>=0))?o.targetEntity:B.F;if(!F)return;
 const isBoss=F===B.F,fh=F.h||54,fy=()=>isBoss?fcy():(F.y==null?B.GY:F.y-fh*.5);
 PL.hits++;if(crit)PL.crits++;const st=Math.min(15,fxSum('steal'));if(st){const hh=Math.max(1,Math.round(dmg*st/100));ST.hp=Math.min(maxHp(),ST.hp+hh);PL.heal+=hh;if(!B.lsT||B.now-B.lsT>1500){B.lsT=B.now;plog('Lifesteal','+'+hh+' HP (total '+fmt(PL.heal)+')')}}
 B.hn=(B.hn||0)+1;const nN=fxSum('nthN');if(nN&&B.hn%nN===0){bonusDmg(dmg*(fxSum('nthM')-1),'TEBASAN',o);try{quake(8,250);sfx('hitC')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
 if(crit&&fxSum('nova')&&Math.random()*100<fxSum('nova')){bonusDmg(dmg*3,'SUPERNOVA',o);try{flash('#c58bff',.3,300);quake(10,300);sfx('thunder')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
 const ex=fxSum('exec');if(ex&&F.hp>0){const boss=isBoss&&(B.wave>=2||(B.g&&B.g.mode));const exC=boss?Math.min(10,ex/2):Math.min(20,ex);if(F.hp<F.max*exC/100){plog('Eksekusi',isBoss?'musuh HP<'+(boss?ex/2:ex)+'%':'objek HP<'+ex+'%');if(isBoss)F.hp=0;else bonusDmg(F.hp,'EKSEKUSI',o);try{num('EKSEKUSI',F.x,fy()-fh*.5,'m');flash('#ff1e3c',.4,300);sfx('slF')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}}
function hurtFx(d){const F=B.F;if(!F)return;const th=fxSum('thorns');if(th&&F.hp>0){bonusDmg(d*th/100,'PANTUL');if(F.hp<=0&&!B.over)try{victory()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}const fz=fxSum('freeze');if(fz&&Math.random()*100<fz){plog('Beku Abadi','musuh membeku 1,5 dtk');F.next=(F.next||B.now)+1500;try{num('BEKU',F.x,fcy()-F.h*.5,'m');sfx('eIce')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}
function reviveTry(){const rv=Math.min(65,fxSum('revive'));if(!rv||B.revUsed)return false;B.revUsed=1;plog('REVIVE',rv+'% HP'+(fxSum('revstun')?' + musuh beku':''));ST.hp=Math.max(1,Math.round(maxHp()*rv/100));try{big('BANGKIT KEMBALI','#fff','#ffcc33');sfx('arise');flash('#ffcc33',.5,500)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}if(fxSum('revstun')&&B.F){B.F.next=B.now+3500;try{cancelFoe()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}return true}
function killHeal(){const k=fxSum('killheal');if(k){plog('Kill-heal','+'+Math.round(maxHp()*k/100)+' HP');ST.hp=Math.min(maxHp(),ST.hp+Math.round(maxHp()*k/100));try{num('+'+Math.round(maxHp()*k/100),B.P.x,pcy()-B.P.h*.5,'m')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}}
function critRoll(){if(fxSum('first')&&!B.fd1){B.fd1=1;plog('Terkam Senyap','kritis pertama');return true}B.cAcc=(B.cAcc||0)+pCrit();if(B.cAcc>=1){B.cAcc-=1;return true}return false}
const pDef=()=>clamp(tot('VIT')/300,0,.6);
let reach=()=>B.F.w*.26+B.P.w*.16;
const SDUR={1:[.34,.46],2:[.34,.46],3:[.42,.48],4:[.68,.56]};

/* ---------- serangan dasar: combo 4 tahap ---------- */
function doAtk(){if(!B.on||B.lock||B.over)return;
  if(B.now<B.busy){if(B.busy-B.now<400)B.buf=true;return}
  const step=(B.now-B.lastEnd<560&&B.step<4)?B.step+1:1;B.step=step;
  const tx=B.F.x-reach();if(B.P.x<tx-14)dash(B.P,tx,()=>strike(step));else strike(step)}
function dash(o,tx,cb){RIG.act(o.cv,'dash');sfx('dodge');const ms=Math.min(170,60+Math.abs(tx-o.x)*.35);
  ghostSnap(o);later(ms*.33,()=>ghostSnap(o));later(ms*.66,()=>ghostSnap(o));tween(o,'x',tx,ms,'lin');if(o===B.P)B.busy=B.now+ms+40;later(ms,cb)}
function strike(step){const sp=pSpd(),[d,fr]=SDUR[step],ms=d/sp*1000;RIG.act(B.P.cv,'a'+step,sp);
  B.busy=B.now+ms*.8;B.lastEnd=B.now+ms;B.retT=B.now+ms+700;
  if(step===4){tween(B.P,'x',Math.min(B.F.x-reach()*.7,B.P.x+26),ms*.5)}
  later(ms*fr,()=>{if(B.over)return;const x=B.F.x,y=fcy(),r=B.F.h*.34,c=B.bc;
    if(step===1){sfx('sl1');slashArc(x-8,y,r,-2.4,.6,c,14)}
    if(step===2){sfx('sl2');slashArc(x,y+8,r,2.5,-.5,c,14)}
    if(step===3){sfx('sl3');cut(x,y,B.F.h*.8,.75,c,4);later(50,()=>cut(x,y,B.F.h*.8,-.75,c,4))}
    if(step===4){sfx('slF');slashArc(x,y-10,r*1.25,-1.9,1.5,c,22,340);ring(x,B.GY,10,B.F.w*.6,c,520);crackFx(x,B.GY,c);quake(9,280)}
    const tGap=B.now-(B.lastHitT||0);const tCap=fxSum('rage')?7:5;B.tempo=(tGap<480)?Math.min(tCap,(B.tempo||0)+1):1;B.lastHitT=B.now;B.streak=(B.streak||0)+1;
    let m=[1,1.15,1.55,2.7][step-1]*(1+.05*Math.max(0,(B.tempo||1)-1));if(B.F.stun&&B.F.stun>B.now){m*=1.25}if(step===4&&B.tempo>=tCap){m*=1.6;try{big('GERHANA<small>TEMPO PENUH</small>','#fff3c4','#ffcc33');RIG.hitstop(140);flash('#ffcc33',.22,300)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}if(B.balas&&B.now<B.balas){m*=1.35;B.balas=0;try{num('BALAS',x,y-B.F.h*.3,'m')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}if((B.riposte||0)>0){m*=1.2;B.riposte--;try{num('RIPOSTE',x,y-B.F.h*.5,'m')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}const pOn=step===1&&B.parry&&B.now<B.parry;if(pOn){B.parry=0;m*=2.2}hit(pBase()*m,{kind:step===4?'fin':'n',col:c,kd:step===4});if(pOn){parryHit();try{sfx('slF');RIG.hitstop(120);flash('#eaf6ff',.25,260);big('PARRI','#eaf6ff','#46f0a0');F_stun();B.riposte=3;sys('PARRI: damage 2,2x, musuh terhuyung, dan 3 serangan berikutnya +20%.',2200)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
    if(step===3){B.combo3=B.now;later(60,()=>hit(pBase()*.5,{kind:'n',col:c}))}
    let uniq=0;try{const seen={};for(const sl in ST.eq){const id=ST.eq[sl];const it=id&&ITEMS[id];if(it&&it.fx)for(const kk in it.fx){if(!seen[kk]){seen[kk]=1;uniq++}}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
    if(uniq>=2&&B.streak%12===0){later(90,()=>{if(B.over)return;try{sfx('gong');flash('#b26bff',.2,300);big('SINKRONI<small>'+uniq+' PASIF AKTIF</small>','#e3d0ff','#b26bff');hit(pBase()*(.9+uniq*.15),{kind:'s',noSkMul:true,col:'#b26bff'});plog('Sinkroni',uniq+' pasif menyatu')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})}
    if((B.F.k==='B'||B.F.k==='E')&&B.tempo>=4&&Math.random()<.12){later(320,()=>{if(B.over||B.F.hp<=0)return;try{sfx('eWarn');num('DIPATAHKAN',B.P.x,pcy()-B.P.h*.6,'w');B.tempo=0;B.streak=0;const dmg=Math.round(maxHp()*.05);ST.hp=Math.max(1,ST.hp-dmg);RIG.act(B.P.cv,'hit',1.4);sys('Musuh mematahkan kombo! Jaga jarak sebentar.',1600)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})}})}
function F_stun(){try{B.F.stun=B.now+900;B.F.next=Math.max(B.F.next,B.now+1000);cancelFoe()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
function parryHit(){try{hit(pBase()*1.6,{kind:'fin',kd:true,col:'#eaf6ff'});plog('Parry','damage dipantulkan + musuh terhuyung')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
function retreat(){RIG.act(B.P.cv,'dodge',1.25);ghostSnap(B.P);tween(B.P,'x',B.P.home,320);B.step=0}
function crackFx(x,y,col){const lines=[];for(let i=0;i<7;i++){let px=0,py=0,a=rr(-Math.PI,0)*.0+(i<3.5?Math.PI:0),L=[];const dir=i%2?1:-1;for(let j=0;j<5;j++){px+=dir*rr(10,26);py+=rr(-4,6);L.push([px,py])}lines.push(L)}fx({k:'crack',x,y,lines,col,life:1300})}

/* ---------- damage ke musuh ---------- */
function hit(base,o){const F=B.F;if(B.over||F.hp<=0)return;o=o||{};base*=10;
  try{if(B.magic||(o&&o.kind==='s'&&window.__MAGIC&&window.__MAGIC.includes(B.skId)))base*=1+Math.min(.8,tot('INT')*.008);}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{if((ST.eq.weapon==='w_knight')&&o.kind==='fin')base*=1.15;}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{if(ST.eq.weapon==='w_kamish'&&(B.wave>=2||(B.g&&B.g.mode)))base*=1.08;}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{if(ST.eq.weapon==='w_baruka'&&ST.eq.off==='o_baruka'){base*=1.06;if(B.P)B.pairSpd=1.1}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  try{if(ST.eq.weapon==='w_kasaka'&&Math.random()<.08&&(!F.stun||F.stun<B.now)){F.stun=B.now+2000;try{RIG.act(F.cv,'stun')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}plog('Racun Kasaka','musuh terhuyung 2 detik');}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}
  const crit=o.crit||B.nextCrit||critRoll();if(B.nextCrit&&o.kind!=='u')B.nextCrit=false;
  const mult=(1+Math.min(B.combo,200)*.004)*(B.fear>B.now?1.3:1);
  o.crit=crit;const _m7a=(window.ST&&ST.prog&&ST.prog.moralBab7==='accept')?(crit?1.18:1.08):1;const dmg=Math.max(1,Math.round(base*mult*_m7a*(1+(fxSum('dmg')+rageB())/100)*(crit?2+pasV('critD')+fxSum('critd')/100:1)*(B.g&&(B.wave>=2||(B.g&&B.g.mode))&&ST.eq.face==='fc_oni'?1.05:1)*rr(.97,1.03)));F.hp=Math.max(0,F.hp-dmg);B.dealt+=dmg;hitFx(dmg,crit,o);
  const k=o.kind||'n',cls=k==='u'?'u':crit?'c':(k==='s'||k==='sh')?'s':'';num(fmt(dmg),F.x,fcy()-F.h*.18,cls);
  if(o.kd&&F.hp>0&&F.state==='tele'&&!F.heavy){cancelFoe();num('STAGGER',F.x,fcy()-F.h*.45,'m')}
  const armor=F.state==='tele'||F.state==='atk'||F.state==='lift';
  if(F.hp>0&&!armor)RIG.act(F.cv,o.kd?'kd':'hit',o.kd?1:1.7);
  else if(F.cv._rig)F.cv._rig.burst=true;
  const hs={n:40,fin:110,s:50,sh:70,u:0}[k]||40;if(hs)RIG.hitstop(crit?hs+45:hs);
  quake({n:3,fin:10,s:4,sh:6,u:0}[k]+(crit?4:0));
  spark(F.x+rr(-22,22),fcy()+rr(-34,30),o.col||'#fff',crit?22:12,crit?9:6);spark(F.x,fcy(),'#ffffff',6,4,.7);
  if(k==='n')sfx(crit?'hitC':'hitN');else if(k==='fin')sfx('hitC');else if(k==='s'||k==='sh'||k==='u')sfx(crit?'hitC':'hitS');
  if(!armor&&F.hp>0)F.x=Math.min(B.W*.9,F.x+(o.kd?26:5));
  if(!o.noCombo){B.combo++;B.comboT=B.now;B.maxCombo=Math.max(B.maxCombo,B.combo);if(k==='n'||k==='fin')sfx('ctick',B.combo);
    const e=bq('btCombo');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');if(COMBO_T.includes(B.combo))comboBurst(B.combo)}
  B.ult=Math.min(100,B.ult+(k==='u'?0:crit?3.5:k==='s'?1.4:2));
  if(F.hp<=0)victory()}
function comboBurst(n){const col=n>=50?'#ffcc33':n>=20?'#b46bff':'#4fc3ff';sfx('combo',n);RIG.hitstop(170,.02);
  big(`${n} COMBO<small>COMBO BURST</small>`,'#fff',col);speed(col,520);flash(col,.32,380);quake(9,320);zoom(1.08,120,B.F.x,fcy());setTimeout(()=>zoom(1,380),300);
  B.ult=Math.min(100,B.ult+10);
  for(let i=0;i<3;i++)later(140+i*110,()=>{if(B.over)return;cut(B.F.x+rr(-30,30),fcy()+rr(-40,30),B.F.h*1.1,rr(-1.2,1.2),col,4,380);sfx('skMut');hit(pBase()*.7*(1+n/60),{kind:'s',noCombo:true,col})})}
const comboRank=n=>n>=100?'PEWARIS':n>=50?'BRUTAL':n>=30?'SADIS':n>=20?'HEBAT':n>=10?'BAGUS':'';

/* ---------- menghindar ---------- */
function dashSlash(){if(!B.on||B.over||B.lock)return;const tx=B.F.x-reach();B.dodgeCD=B.now+780;B.busy=B.now+380;B.lock=true;sfx('dodge');
  const near=B.now-(B.lastWarn||-9999)<330;
  dash(B.P,Math.max(B.W*.1,tx),()=>{if(B.over){B.lock=false;return}RIG.act(B.P.cv,'a3',1.7);ghostSnap(B.P);const x=B.F.x,y=fcy(),c=B.bc;
    cut(x,y,B.F.h*.9,.8,c,5);later(60,()=>cut(x,y,B.F.h*.9,-.8,'#eaf6ff',4));sfx('sl3');B.step=0;
    if(near){perfectDodge();B.parry=B.now+2600}
    hit(pBase()*1.9,{kind:'fin',col:c});plog('Dash Tebas','serangan kejar +'+Math.round(1.9*100)+'% damage');
    later(220,()=>{B.lock=false;B.retT=B.now+380})});
  tween(B.P,'x',B.P.home,420)}
function doDodge(){if(!B.on||B.over||B.lock||B.now<B.dodgeCD)return;const dTap=B.now-(B.lastTap||-9999);B.lastTap=B.now;
  if(dTap<480&&!B.lock){dashSlash();return}
  B.dodgeCD=B.now+620;B.dodgeT=B.now;B.inv=B.now+420;B.busy=B.now+260;B.buf=false;
  RIG.act(B.P.cv,'dodge',1.15);ghostSnap(B.P);later(70,()=>ghostSnap(B.P));later(140,()=>ghostSnap(B.P));sfx('dodge');
  tween(B.P,'x',Math.max(B.W*.1,B.P.x-80),230);B.retT=B.now+520;B.balas=B.now+650}

/* ---------- skill ---------- */
function useSkill(id){const s=BSK.find(x=>x.id===id);if(!B.on||B.over||B.lock)return;
  if((ST.pevo||0)<s.ev){sys(`${s.n} terkunci. Butuh evolusi ${PEVO[s.ev].n}.`);sfx('denied');return}
  if((B.cds[id]||0)>B.now){sfx('denied');return}
  if(ST.mp<s.mp){sys('MP tidak cukup.');sfx('denied');return}
  ST.mp-=s.mp;B.cds[id]=B.now+s.cd*1000;B.skLog=(B.skLog||[]).filter(o=>B.now-o.t<9000&&o.id!==id);B.skLog.push({id,t:B.now});
  const pairKey=(B.lastSkill&&B.now-(B.lastSkillT||0)<7000)?[B.lastSkill,id].sort().join('+'):'';
  if(pairKey&&!B.pairDone){B.pairDone=B.now+200;
    const PJ={'mut+rush':['Silang Badai',1.5,'#7fd3ff'],'fear+ruler':['Dominasi',1.3,'#b26bff'],'qsil+xchg':['Kilat Kelam',1.1,'#9aff6a'],'dfear+dom':['Teror Wilayah',1.4,'#ff4a1f']}[pairKey];
    if(PJ){later(120,()=>{if(B.over)return;try{sfx('gong');flash(PJ[2],.18,280);big(PJ[0].toUpperCase()+'<small>KOMBO SKILL</small>',PJ[2],'#ffffff');hit(pBase()*PJ[1],{kind:'s',col:PJ[2]});B.ult=Math.min(100,B.ult+6);plog('Kombo Skill',PJ[0])}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})}}
  B.lastSkill=id;B.lastSkillT=B.now;
  if((B.combo3||0)>0&&B.now-B.combo3<900){B.combo3=0;ST.mp=Math.min(maxMp(),ST.mp+10);B.ult=Math.min(100,B.ult+5);try{num('WEAVE',B.P.x,pcy()-B.P.h*.6,'m');plog('Weave','skill setelah kombo ke-3: +10 MP')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
  if(B.skLog.length>=3){B.skLog=[];later(160,()=>{if(B.over)return;sfx('gong');flash('#ffcc33',.3,400);big('RESONANSI<small>TIGA JURUS BERSAMBUNG</small>','#fff3c4','#ffcc33');try{hit(pBase()*2.2,{kind:'fin',col:'#ffcc33'});ST.mp=Math.min(maxMp(),ST.mp+20);B.ult=Math.min(100,B.ult+10);plog('Resonansi','3 skill berbeda: damage + bonus MP')}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}})}
  sfx('skCast');cutin(s.n,'[ SKILL ]',{sm:true});B.lock=true;B.step=0;SK[id]()}
const SK={
  mut(){const go=()=>{const c=B.bc;for(let i=0;i<7;i++)later(i*95,()=>{if(B.over)return;RIG.act(B.P.cv,['a1','a2','a3'][i%3],2.6);ghostSnap(B.P);
      cut(B.F.x+rr(-22,22),fcy()+rr(-B.F.h*.25,B.F.h*.2),B.F.h*rr(.6,.95),rr(-1.4,1.4),c,3);sfx('skMut');hit(pBase()*.55,{kind:'s',col:c})});
    later(7*95+80,()=>{RIG.act(B.P.cv,'a4',1.6);later(230,()=>{if(B.over){B.lock=false;return}const y=fcy();cut(B.F.x,y,B.F.h*1.5,.8,'#ffffff',6,500);cut(B.F.x,y,B.F.h*1.5,-.8,c,6,500);flash('#fff',.35);sfx('slF');quake(12,300);
      hit(pBase()*2.4,{kind:'fin',kd:true,col:c});B.lock=false;B.retT=B.now+500})})};
    const tx=B.F.x-reach();if(B.P.x<tx-14)dash(B.P,tx,go);else go()},
  rush(){const c=B.bc;for(let j=0;j<3;j++)later(j*170,()=>RIG.act(B.P.cv,'throw',1.6));
    for(let i=0;i<9;i++)later(80+i*62,()=>{if(B.over)return;sfx('skThrow');fx({k:'proj',dag:true,x0:B.P.x+24,y0:pcy()-12,x1:B.F.x+rr(-20,20),y1:fcy()+rr(-40,30),arc:rr(-70,70),col:c,life:240,
      end:()=>{if(B.over)return;sfx('skPierce');hit(pBase()*.45,{kind:'s',col:c})}})});
    later(9*62+380,()=>B.lock=false)},
  fear(){RIG.act(B.P.cv,'ult',1.8);sfx('skFear');ring(B.P.x,pcy(),10,B.W*.95,'#ff1e3c',900,1);ring(B.P.x,pcy(),10,B.W*.6,'#ff6a7a',700,1);flash('#ff0022',.3,700);B.dark=.4;
    later(380,()=>{if(B.over)return;cancelFoe();RIG.act(B.F.cv,'stun');B.F.stun=B.now+3000;B.F.next=Math.max(B.F.next,B.now+3300);bq('btF').classList.add('stn');B.fear=B.now+7000;
      num('TAKUT',B.F.x,fcy()-B.F.h*.45,'m');sys('Niat Membunuh: musuh ketakutan. Damage +30% selama 7 detik.',2400)});
    later(800,()=>{B.dark=0;B.lock=false})},
  ruler(){RIG.act(B.P.cv,'skill',.55);sfx('skLift');fx({k:'tend',x0:B.P.x+30,y0:pcy()-6,col:'#b46bff',life:1250});
    later(180,()=>{if(B.over)return;cancelFoe();B.F.state='lift';RIG.act(B.F.cv,'lift');tween(B.F,'y',-B.H*.17,650)});
    later(1000,()=>tween(B.F,'y',0,110,'in'));
    later(1110,()=>{if(B.over){B.lock=false;return}sfx('skSlam');ring(B.F.x,B.GY,20,280,'#b46bff',700);ring(B.F.x,B.GY,10,160,'#ffffff',500);crackFx(B.F.x,B.GY,'#b46bff');
      quake(16,500);flash('#d9b8ff',.5);RIG.hitstop(150);spark(B.F.x,B.GY,'#b46bff',30,10);B.F.state='idle';hit(pBase()*3.4,{kind:'fin',kd:true,col:'#b46bff'});B.F.next=Math.max(B.F.next,B.now+900);B.lock=false})}
};

/* ---------- panggil kelam ---------- */
const SHCOL={sh_igris:'#ff4d6a',sh_beru:'#d0a6ff',sh_tusk:'#c99bff'};
const SHSEQ={sh_igris:['a3','a4'],sh_beru:['a1','a2','a3','a1','a2'],sh_tank:['heavy'],sh_iron:['a1','a4'],sh_tusk:['skill','skill'],sh_elite:['a1','a3'],sh_soldier:['a1','a2']};
function bestShadow(){const ks=Object.keys(ST.shadows).filter(k=>ST.shadows[k]>0);ks.sort((a,b)=>sPow(b)-sPow(a));return ks[0]}
function doShadow(){if(!B.on||B.over||B.lock)return;const k=bestShadow();
  if((ST.pevo||0)<2){sys('Panggil Kelam terkunci. Butuh evolusi Pemanggil Senja.');sfx('denied');return}
  if(!k){sys('Belum punya prajurit kelam.');sfx('denied');return}
  if((B.cds.sh||0)>B.now||B.S.on){sfx('denied');return}if(ST.mp<20){sys('MP tidak cukup.');sfx('denied');return}
  ST.mp-=20;B.cds.sh=B.now+9000;const S=B.S;S.on=true;S.x=Math.max(B.W*.08,B.P.x-B.P.w*.35);S.cv.style.display='';RIG.mount(S.cv,k,{});RIG.act(S.cv,'hide');
  later(20,()=>RIG.act(S.cv,'rise',2.4));sfx('skSummon');big('BANGKIT','#e2ccff','#8a5cff');ring(S.x,B.GY,10,110,'#8a5cff',700);cutin(SHADOWS[k].n,'[ PANGGIL KELAM ]',{sm:true});
  const col=SHCOL[k]||'#a98bff',seq=SHSEQ[k]||['a1','a2'];
  later(1150,()=>{if(B.over){shGone();return}RIG.act(S.cv,'dash');ghostSnap(S);tween(S,'x',B.F.x-reach()*.95,160,'lin');later(80,()=>ghostSnap(S));
    later(170,()=>{seq.forEach((a,i)=>later(i*300,()=>{if(B.over)return;RIG.act(S.cv,a,a==='heavy'?2:1.5);later(a==='heavy'?440:150,()=>{if(B.over)return;sfx('shStrike');
      if(k==='sh_tusk'){fx({k:'proj',x0:S.x+30,y0:pcy()-20,x1:B.F.x,y1:fcy(),r:18,col,life:200,end:()=>{ring(B.F.x,fcy(),5,90,col,400,1);hit(sPow(k)*1.2,{kind:'sh',col})}})}
      else{slashArc(B.F.x,fcy(),B.F.h*.36,a==='a2'?2.4:-2.3,a==='a2'?-.5:.6,col,a==='heavy'||a==='a4'?24:14);hit(sPow(k)*1.1,{kind:'sh',col,kd:a==='a4'||a==='heavy'})}})}));
      later(seq.length*300+420,()=>{RIG.act(S.cv,'die',1.6);later(1000,shGone)})})})}
function shGone(){B.S.on=false;B.S.cv.style.display='none'}

/* ---------- ultimate ---------- */
function doUlt(){if(!B.on||B.over||B.lock||B.ult<100)return;B.ult=0;B.lock=true;cancelFoe();B.F.next=B.now+5200;B.step=0;
  const pv=ST.pevo||0,nSh=Object.values(ST.shadows).reduce((a,b)=>a+b,0),army=pv>=2&&nSh>0,gold=pv>=4,col=gold?'#ffcc33':'#b46bff';
  const name=gold?'Kerajaan Kelam':army?'Pasukan Kelam: BANGKIT':'Tebasan Sang Pemburu';
  duck(.25,.2);sfx('ultStart');RIG.act(B.P.cv,'ult');B.dark=.78;zoom(1.14,700,B.P.x,pcy());cutin(name,'[ ULTIMATE ]',{gold,ms:1300});flash('#000',.6,700);
  later(1350,()=>{zoom(1,300);if(B.over)return;
    if(army){const list=[];const n=8+pv*5+Math.min(10,nSh);for(let i=0;i<n;i++)list.push({x0:-rr(20,320),y:rr(-12,26),h:B.PH*rr(.45,.85),d:rr(0,.45)});fx({k:'army',list,life:1350});sys('BANGKIT. Seluruh pasukan kelam menyerbu.',1600)}
    else{B.P.cv.style.opacity=.15}
    for(let i=0;i<12;i++)later(i*95,()=>{if(B.over)return;cut(B.F.x+rr(-40,40),fcy()+rr(-50,40),B.F.h*rr(.9,1.4),rr(-1.5,1.5),army?'#8a5cff':B.bc,4,360);if(i%2)sfx('ultWave');else sfx('skMut');hit(pBase()*.9,{kind:'s',col:'#8a5cff'})})});
  later(2700,()=>{B.P.cv.style.opacity=1;if(B.over){B.lock=false;B.dark=0;return}RIG.act(B.P.cv,'a4',1.4);
    later(260,()=>{if(B.over){B.lock=false;B.dark=0;return}fx({k:'crescent',x:B.F.x,y:fcy(),r:B.W*.55,ang:-.55,col,life:750});flash('#fff',1,380);sfx('ultHit');RIG.hitstop(260,.02);quake(22,700);speed(col,600);
      ring(B.F.x,B.GY,20,B.W*.7,col,900);crackFx(B.F.x,B.GY,col);B.dark=0;zoom(1.16,90,B.F.x,fcy());setTimeout(()=>zoom(1,450),420);
      hit(pBase()*(10+pv*3),{kind:'u',kd:true,col});B.lock=false;duck(1,1.2);B.retT=B.now+400})})}

/* ---------- AI musuh ---------- */
function cancelFoe(){const F=B.F;try{if(F&&F.cv)F.cv.style.opacity=''}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}B.gen++;B.pend=null;FX.forEach(o=>{if(o.k==='tele'||o.k==='wave'||(o.k==='proj'&&o.foe))o.life=0});if(F.state!=='lift')F.state='idle';F.heavy=false;tween(F,'x',F.home,380)}
function pick(ms){let t=ms.reduce((a,m)=>a+m[1],0),r=Math.random()*t;for(const m of ms){r-=m[1];if(r<=0)return m[0]}return ms[0][0]}
function warn(heavy){B.lastWarn=B.now;num('!',B.F.x,fcy()-B.F.h*.55,'w'+(heavy?' h':''));sfx('eWarn');if(heavy)ring(B.F.x,fcy(),10,B.F.h*.6,'#ff2a4a',500,1)}
function foeAtk(){const F=B.F,fd=B.fd,g=B.gen;
  if(F.hp<F.max*.5&&!F.enr){F.enr=true;bq('btF').classList.add('enr');bq('bfSt').textContent='MENGAMUK';return foeMove('roar',g,true)}
  foeMove(pick(fd.moves),g)}
let fs=()=>B.F.enr?1.3:1;
const eDmg=m=>{const k=(B.g&&B.g.atkK)||1;return (B.hitBase?B.hitBase*(m||1)*(B.eK||1):B.fd.atk*(m||1)*B.gscale*1.35)*k};
function pend(t,dmg,o){const H=Object.assign({t:B.now+t,dmg},o||{});B.pend=H;const g=B.gen;later(t,()=>{if(g!==B.gen)return;resolve(H)})}
function foeEnd(ms,g){later(ms,()=>{if(g!==B.gen)return;const F=B.F;F.state='idle';F.heavy=false;tween(F,'x',F.home,420);F.next=B.now+rr(1500,2500)/fs()})}
function foeMove(mv,g,enrage){const F=B.F,fd=B.fd,s=fs();F.state='tele';
  if(mv==='melee'||mv==='multi'){const heavy=mv==='melee'&&Math.random()<.35;F.heavy=heavy;warn(heavy);
    if(heavy)fx({k:'tele',x:B.P.x,y:B.GY,r:B.P.w*.4,col:'#ff2a4a',life:1000/s});
    const hits=mv==='multi'?3:1;let t=heavy?0:320/s;
    for(let i=0;i<hits;i++){const act=heavy?'heavy':'eatk',sp=heavy?.9*s:(i?1.2:.8)*s,imp=heavy?1.2*.72/sp*1000:.62*.55/sp*1000;
      later(t,()=>{if(g!==B.gen)return;F.state=heavy?'tele':'atk';RIG.act(F.cv,act,sp);later(Math.max(0,imp-150),()=>{if(g!==B.gen)return;F.state='atk';tween(F,'x',B.P.x+reach()*.95,150,'lin')})});
      pend(t+imp,eDmg(heavy?1.8:hits>1?.6:1),{heavy,hitS:fd.hitS,fx:'claw'});t+=imp+(i<hits-1?140/s:0)}
    foeEnd(t+380,g);return}
  warn(false);
  if(mv==='proj'){RIG.act(F.cv,'eatk',.8*s);B.__proj=1;const rel=420/s;later(rel,()=>{if(g!==B.gen)return;F.state='atk';sfx(fd.projS||'eSpit');
      fx({k:'proj',foe:1,x0:F.x-F.w*.18,y0:fcy()-F.h*.15,x1:B.P.x,y1:pcy(),r:16,arc:30,col:fd.pcol||fd.col,life:440})});
    pend(rel+440,eDmg(1.1),{hitS:fd.projHit||fd.hitS,col:fd.pcol,proj:true});foeEnd(rel+700,g);return}
  if(mv==='bolt'||mv==='spikes'){RIG.act(F.cv,'roar',1.3*s);B.__proj=1;const n=mv==='bolt'?2:1;let t=0;
    for(let i=0;i<n;i++){const tx=()=>B.P.x;later(t,()=>{if(g!==B.gen)return;fx({k:'tele',x:B.P.x,y:B.GY,r:B.P.w*.42,col:mv==='bolt'?'#ff4a1f':'#bfeaff',life:900/s})});
      later(t+900/s,()=>{if(g!==B.gen)return;if(mv==='bolt'){fx({k:'bolt',x:tx(),y:B.GY,col:'#ff5a2a',life:320});flash('#ff3b1f',.3,200);sfx(fd.boltS||'eBolt')}
        else{fx({k:'spike',x:tx(),y:B.GY+4,n:7,sp:16,h:B.PH*.55,life:900});sfx(fd.spikeS||'eIce')}quake(7)});
      pend(t+900/s,eDmg(1.3),{hitS:null,heavy:mv==='spikes'});t+=1150/s}
    foeEnd(t+300,g);return}
  if(mv==='wave'){F.heavy=true;RIG.act(F.cv,'heavy',1*s);const imp=1.2*.72/s*1000;
    later(imp,()=>{if(g!==B.gen)return;sfx(fd.waveS||'eSlam');quake(10,350);ring(F.x,B.GY,10,F.w*.6,fd.col,500);crackFx(F.x-20,B.GY,fd.col);fx({k:'wave',x0:F.x-F.w*.2,x1:B.P.x,y:B.GY,col:fd.col,life:460})});
    pend(imp+460,eDmg(1.5),{heavy:true,hitS:null});foeEnd(imp+700,g);return}
  if(mv==='roar'){RIG.act(F.cv,'roar',1);later(260,()=>{if(g!==B.gen)return;sfx(fd.roarS||'eRoar');ring(F.x,fcy()-F.h*.2,10,B.W,fd.col,900,1);quake(9,600);flash('#ff1e3c',.18,400);
      if(enrage){big('MENGAMUK','#ff4d6a','#ff0022');sys(B.g.boss+' mengamuk. Serangannya makin cepat dan kuat.',2400)}});
    pend(420,eDmg(.45),{hitS:null});foeEnd(1100,g)}}

function resolve(p){if(!p||B.over||B.F.hp<=0)return;
  if(B.now<B.inv){if(B.now-B.dodgeT<300)perfectDodge();else num('MISS',B.P.x,pcy()-B.P.h*.3,'m');return}
  pHurt(p.dmg,p)}
function perfectDodge(){B.perfect++;sfx('pdodge');RIG.slow(950,.28);flash('#3fb6ff',.35,500);big('PERFECT<small>MENGHINDAR SEMPURNA</small>','#d6f1ff','#3fb6ff');
  B.ult=Math.min(100,B.ult+15);B.nextCrit=true;B.parry=B.now+2600;ghostSnap(B.P);ring(B.P.x,pcy(),10,140,'#3fb6ff',600,1);B.dodgeCD=B.now;
  try{ST.mp=Math.min(maxMp(),ST.mp+12);num('PARRY SIAP',B.P.x,pcy()-B.P.h*.65,'m');sys('PERFECT DODGE: parry terbuka 2,6 dtk. Serangan berikutnya memantulkan damage.',1800)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
function pHurt(dmg,o){const ev=Math.min(45,fxSum('evade'));
  /* a_knight 12% magic/proj reduction handled once in battle v3 pHurt */
  /* a_monarch & evade handled once in battle v3 pHurt */const d=Math.max(1,Math.round(dmg*(1-pDef())*(1-Math.min(.6,fxSum('dr')/100))*rr(.85,1.15)));if(fxSum('dr'))PL.saved+=Math.round(dmg*(1-pDef())*Math.min(.6,fxSum('dr')/100));ST.hp=Math.max(0,ST.hp-d);B.taken+=d;B.tempo=0;hurtFx(d);
  num('-'+fmt(d),B.P.x,pcy()-B.P.h*.25,'p');RIG.act(B.P.cv,o.heavy?'kd':'hit',o.heavy?1:1.5);if(o.hitS)sfx(o.hitS);sfx('pHurt');quake(o.heavy?13:6,o.heavy?400:250);
  const v=bq('btVig');v.classList.remove('hurt');void v.offsetWidth;v.classList.add('hurt');RIG.hitstop(o.heavy?105:55);spark(B.P.x,pcy(),'#ff2a4a',14,6);
  if(B.combo>=6)num('COMBO -50%',B.P.x,pcy()-B.P.h*.5,'m');B.combo=Math.floor((B.combo||0)*0.5);B.tempo=Math.max(0,(B.tempo||0)-2);B.busy=Math.max(B.busy,B.now+(o.heavy?260:190));B.buf=false;B.step=0;
  if(o.heavy)tween(B.P,'x',Math.max(B.W*.1,B.P.x-50),260);
  if(ST.hp<=0&&reviveTry())return;if(ST.hp<=0)defeat()}

/* ---------- menang / kalah ---------- */
function victory(){if(B.over)return;B.over=true;B.lock=true;B.pend=null;B.gen++;const F=B.F;
  RIG.slow(1500,.22);zoom(1.2,500,F.x,fcy());flash('#fff',.9,600);sfx('eDie');quake(14,600);RIG.act(F.cv,'die');spark(F.x,fcy(),B.fd.col,50,12,1.4);
  sys(B.g.boss+' telah dikalahkan.',3000);B.time=(performance.now()-B.t0)/1000;
  setTimeout(()=>{sfx('victory');zoom(1,700);big('DUNGEON<small>DIBERSIHKAN</small>','#fff','#4fc3ff')},1300);setTimeout(showResults,2900)}
function defeat(){if(B.over)return;B.over=true;B.lock=true;B.gen++;RIG.act(B.P.cv,'die');RIG.slow(1200,.25);sfx('defeat');flash('#000',.7,1200);bq('btCam').style.filter='grayscale(1) brightness(.7)';
  big('ANDA TELAH MATI','#ff4d6a','#ff0022');setTimeout(showDefeat,2300)}
function showDefeat(){const r=bq('btRes');r.innerHTML=`<div class="win"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>PERINGATAN</span></div>
  <p style="text-align:center;font-family:Orbitron;color:#ff4d6a;letter-spacing:.1em;margin:6px 0 10px">[ ORACLE ] HP Anda mencapai 0.</p>
  <p class="muted" style="text-align:center;font-size:13px">Anda bisa bangkit kembali dengan Gem atau mundur dari dungeon tanpa hadiah.</p>
  <div class="rbtns" style="justify-content:center"><button class="btn gold" id="rRev">BANGKIT (150 GEM)</button><button class="btn red" id="rOut">MUNDUR</button></div></div>`;r.classList.add('on');sfx('n_error');
  bq('rRev').onclick=()=>{if(ST.gem<150){sfx('denied');notify('error','GEM TIDAK CUKUP','Butuh 150 Gem untuk bangkit.');return}addGem(-150);ST.hp=maxHp();ST.mp=maxMp();r.classList.remove('on');bq('btCam').style.filter='';
    B.over=false;B.lock=false;RIG.act(B.P.cv,'reset');RIG.act(B.P.cv,'rise',2);sfx('arise');big('BANGKIT','#d6f1ff','#3fb6ff');B.F.next=B.now+2600;B.F.state='idle'};
  bq('rOut').onclick=()=>{ST.hp=Math.max(1,Math.round(maxHp()*.1));closeBattle();notify('warn','MUNDUR','Anda keluar dari dungeon. HP tersisa sedikit, istirahatlah.')}}

function rollLoot(gi,grade){const L=[],g=B.g,gm={S:1.5,A:1.25,B:1.1,C:1}[grade],key=(ST.key>0?2:1)*(B.surgeR||1);if(ST.key>0)ST.key--;
  const gold=Math.round(g.g*gm*key*(1+fxSum('gold')/100)),exp=Math.round(g.x*gm*key*((ST.pevo||0)>=1?1.1:1)*(1+fxSum('exp')/100)*(B.g&&B.g.recL?Math.max(.25,1-.08*Math.max(0,ST.lv-B.g.recL-6)):1));let gem=Math.round((20+gi*15)*(grade==='S'?1.5:1)*(B.surgeR||1)*(B.g&&B.g.tier?1+(B.g.tier-1)*.25:1));
  const first=!ST.fclear[gi];if(first){ST.fclear[gi]=1;gem+=150+gi*60}else gem=Math.round(gem*.5)
  L.push({ic:'gold',n:'Gold',v:'+'+fmt(gold),r:'S',c:'#ffcc33'},{ic:'bolt',n:'EXP',v:'+'+fmt(exp),r:'B',c:'#46f0a0'},{ic:'gem',n:first?'Gem (Pertama)':'Gem',v:'+'+fmt(gem),r:'A',c:'#7fd3ff'});
  const items=[];const add=(id,q)=>{if(q>0)items.push([id,q])};
  add('m_ess',(Math.random()<.5?1:0)+(grade==='S'?1:0));add('m_core',1+Math.floor(gi/2)+Math.floor(((B.g&&B.g.tier)||1)/3)+(grade==='S'?1:0));if(Math.random()<.22+gi*.04)add('m_book',1);
  if(Math.random()<.1+gi*.03)add('m_shess',1);
  if((gi>=4&&first)||(gi>=3&&Math.random()<.03*(gi-2)+(grade==='S'?.05:0)))add('m_awk',1);
  if(Math.random()<(grade==='S'?1:.7)){const tier=gi<=1?'C':gi<=3?'B':gi<=5?'A':(Math.random()<.15?'S':'A');const pool=POOL[tier].filter(x=>!x.startsWith('sh_')&&ITEMS[x]&&(!ITEMS[x].stock||stockLeft(x)>0));if(pool.length)add(pool[Math.floor(Math.random()*pool.length)],1)}
  if(Math.random()<.5)add('p_hp',1+Math.floor(Math.random()*2));
  if(key>1)L.push({ic:'key',n:(B.surge?'Lonjakan Mana':'Kunci Instan'),v:'x'+key,r:'A',c:'#b46bff'});
  items.forEach(([id,q])=>{addItem(id,q);const it=ITEMS[id];L.push({ic:it.icon,n:it.n,v:'x'+q,r:it.r,c:RC[it.r]})});
  return {L,gold,exp,gem,first}}

function showResults(){const gi=B.gi,g=B.g,mh=maxHp();
  const sc=100-(B.taken/mh)*45-Math.max(0,B.time-45)*.5+Math.min(B.maxCombo,120)*.25+B.perfect*4;
  const grade=sc>=95?'S':sc>=75?'A':sc>=55?'B':'C';const gc={S:'#ffcc33',A:'#b46bff',B:'#4fc3ff',C:'#a8b3c7'}[grade];
  const R=rollLoot(gi,grade);addGold(R.gold);addGem(R.gem);ST.clears++;const ob=ST.best[gi];if(!ob||'CBAS'.indexOf(grade)>'CBAS'.indexOf(ob))ST.best[gi]=grade;
  const lv0=ST.lv,e0=ST.exp/needExp();save();
  const k=GATE_SH[gi],ch=evAr(Math.min(.95,(GATE_EXT[gi]||.4)+tot('INT')*.002+((ST.pevo||0)>=2?.1:0)));B.ext={k,left:3,done:false,ch,grade,R};
  const r=bq('btRes');r.innerHTML=`<div class="win" style="position:relative"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>DUNGEON DIBERSIHKAN</span></div>
   <div class="grade" id="rG" style="color:${gc};text-shadow:0 0 20px ${gc},0 0 50px ${gc}">${grade}</div>
   <p class="orb" style="font-size:14px;margin-bottom:4px">${g.n} <span class="rk rk-${g.r==='R'?'A':g.r==='E'||g.r==='D'?'C':g.r}" style="margin-left:6px">${g.r==='R'?'MERAH':g.r+'-RANK'}</span></p>
   <div class="rstats"><span>Waktu</span><b>${B.time.toFixed(1)} dtk</b><span>Combo Maks</span><b>${B.maxCombo}</b><span>Total Damage</span><b>${fmt(B.dealt)}</b><span>Damage Diterima</span><b>${fmt(B.taken)}</b><span>Perfect Dodge</span><b>${B.perfect}</b></div>
   <div class="loot">${R.L.map(x=>`<div class="lt" style="--rc:${x.c}">${ico(x.ic,x.c,'#fff')}<b>${x.n}</b><em>${x.v}</em></div>`).join('')}</div>
   <div class="rexp"><label style="display:flex;justify-content:space-between;font-size:12px"><span class="orb">LV <b id="rLv">${lv0}</b></span><span id="rEx" class="muted">+${fmt(R.exp)} EXP</span></label><div class="bar xp"><b id="rXb" style="width:${e0*100}%;transition:width 1s"></b></div></div>
   <div class="corpse" id="rC"><canvas data-rig="${B.fk}" data-flip="1" style="filter:brightness(.35) saturate(.3)"></canvas><p><b>Mayat ${g.boss}</b><br><span class="muted">Dapat diekstraksi menjadi <b style="color:#d9c2ff">${SHADOWS[k].n}</b>. Peluang ${Math.round(ch*100)}% • Percobaan tersisa <b id="rTry">3</b></span></p><button class="btn" id="rAr" style="border-color:#8a5cff">BANGKIT</button></div>
   <div class="rbtns"><button class="btn" id="rAg" ${ST.hp<20?'disabled':''}>ULANGI</button><button class="btn red" id="rBack">KEMBALI</button></div></div>`;
  r.classList.add('on');RIG.scan(r);
  setTimeout(()=>{bq('rG').classList.add('on');sfx('stamp',grade);quake(8)},500);
  r.querySelectorAll('.lt').forEach((e,i)=>setTimeout(()=>{e.classList.add('on');sfx('loot',R.L[i].r);if(i===0)sfx('coin')},900+i*190));
  const tEx=900+R.L.length*190+200;setTimeout(()=>{const up=(()=>{let e=ST.exp+R.exp,l=ST.lv,n=0;while(e>=100+l*60){e-=100+l*60;l++;n++}return n})();
    bq('rXb').style.width=(up?100:(ST.exp+R.exp)/needExp()*100)+'%';addExp(R.exp);
    setTimeout(()=>{if(!bq('rLv'))return;bq('rLv').textContent=ST.lv;if(up){bq('rXb').style.transition='none';bq('rXb').style.width='0%';void bq('rXb').offsetWidth;bq('rXb').style.transition='width .8s';bq('rXb').style.width=(ST.exp/needExp()*100)+'%';bq('rEx').innerHTML='<b style="color:#ffcc33">LEVEL UP</b>'}},1050)},tEx);
  bq('rAr').onclick=extract;bq('rBack').onclick=()=>finishBattle(false);bq('rAg').onclick=()=>{try{if(B.g&&B.g.tier){const c=tierCost(B.g.tier);if(ST.sta<c){notify('error','ENERGI KURANG','Butuh '+c+' Energi untuk mengulang.');sfx('denied');return}ST.sta-=c;save()}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}finishBattle(true)}}
function extract(){const E=B.ext;if(E.done||E.left<=0||B.extBusy)return;B.extBusy=true;E.left--;const ok=Math.random()<E.ch;
  ariseFx(ok,E.k,()=>{B.extBusy=false;const c=bq('rC');if(!c)return;
    if(ok){E.done=true;const dup=ST.shadows[E.k]>0;ST.shadows[E.k]=(ST.shadows[E.k]||0)+1;if(dup)addItem('m_shess',1);save();
      c.innerHTML=`<canvas data-rig="${E.k}"></canvas><p><b style="color:#d9c2ff">EKSTRAKSI BERHASIL</b><br><span class="muted">${SHADOWS[E.k].n} bergabung dengan pasukan Anda.${dup?' Duplikat: +1 Esensi Kelam.':''}</span></p>`;RIG.scan(c);
      notify('success','EKSTRAKSI BERHASIL',SHADOWS[E.k].n+' bergabung dengan pasukan Anda.')}
    else if(E.left<=0){E.done=true;c.innerHTML=`<p style="text-align:center;width:100%"><b style="color:#ff4d6a">MAYAT HANCUR</b><br><span class="muted">Jiwa menolak tiga kali. Ekstraksi gagal.</span></p>`;sfx('fail')}
    else{bq('rTry').textContent=E.left;notify('error','EKSTRAKSI GAGAL','Jiwa menolak. Sisa percobaan: '+E.left+'.')}})}
function finishBattle(again){const E=B.ext;if(E&&!E.done){ST.corpses++}const g=B.g,grade=E&&E.grade,R=E&&E.R;save();closeBattle();
  if(R)notify('reward','HADIAH DITERIMA',`Peringkat ${grade}. Gold ${fmt(R.gold)}, ${fmt(R.exp)} EXP, ${fmt(R.gem)} Gem, dan material.${E&&!E.done?' Mayat disimpan untuk ekstraksi nanti.':''}`);
  if(again)setTimeout(()=>enterGate(g),700)}

/* ---------- BANGKIT (dipakai di battle & tab kelam) ---------- */
function ariseFx(ok,k,done){duck(.15,.2);sfx('arise');const a=$('#arise'),acv=$('#ariseCv');acv.style.display=ok?'':'none';
  if(ok){RIG.mount(acv,k,{});RIG.act(acv,'hide');setTimeout(()=>RIG.act(acv,'rise'),250)}a.classList.remove('on');void a.offsetWidth;a.classList.add('on');shake(null,true);
  setTimeout(()=>{duck(1,1.5);setTimeout(()=>acv.style.display='none',300);if(!ok)sfx('fail');done&&done()},2600)}

/* ---------- markup ---------- */
function btBuild(){if(bq('bt'))return;const d=document.createElement('div');d.id='bt';
  d.innerHTML=`<div id="btCam"><canvas id="btBg"></canvas><canvas id="btSh" class="bch" style="display:none"></canvas><canvas id="btF" class="bch"></canvas><canvas id="btP" class="bch"></canvas><canvas id="btFx"></canvas><div id="btNums"></div></div>
  <div id="btVig"></div>
  <div id="btTop"><div class="bfName"><span id="bfRk" class="rk">E</span><b id="bfN"></b><i id="bfSt"></i></div><div class="bfBar"><b id="bfLag"></b><b id="bfHp"></b><span id="bfTxt"></span></div></div>
  <div id="btSys"></div>
  <div id="btCombo"><b id="bcN">0</b><span>HIT</span><em id="bcR"></em><i id="bcT"></i></div>
  <div id="btCut"><div class="cb"></div><div class="eyes"><i></i><i></i></div><div class="ct"><small id="cutS"></small><b id="cutN"></b></div></div>
  <div id="btBig"></div>
  <div id="btOpt"><button id="bAuto">AUTO: OFF</button><button id="bPot">RAMUAN</button><button id="bFlee">KABUR</button></div>
  <div id="btHud"><div class="pname" id="bpN"></div>
    <div class="pr"><span>HP</span><div class="pb hp"><b id="bpHp"></b></div><em id="bpHpT"></em></div>
    <div class="pr"><span>MP</span><div class="pb mp"><b id="bpMp"></b></div><em id="bpMpT"></em></div>
    <div class="pr"><span>ULT</span><div class="pb ul"><b id="bpUl"></b></div><em id="bpUlT"></em></div></div>
  <div id="btSk">${BSK.map((s,i)=>`<button class="bsk" data-s="${s.id}" title="${s.n} (${i+1})">${btIcon(s.icon)}<em>${s.mp}</em><i class="cd"></i><i class="cdt"></i></button>`).join('')}</div>
  <div id="btCtl"><button class="bbtn" id="bUlt"><i class="ug"></i><b>ULT</b><span>ULTIMATE</span></button><button class="bbtn" id="bShadow">${btIcon('ghost','#b48cff')}<i class="cd"></i><span>KELAM</span></button>
    <button class="bbtn" id="bDodge">${btIcon('wind','#46f0a0')}<i class="cd"></i><span>HINDAR</span></button><button class="bbtn" id="bAtk">${btIcon('dagger')}<span>SERANG</span></button></div>
  <div id="btHelp">J serang • K hindar • 1-4 skill • Q kelam • L ultimate • A auto</div>
  <div id="btRes"></div>`;
  document.body.appendChild(d);
  const tap=(id,fn)=>{const e=bq(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();audioInit&&AC&&AC.resume&&AC.resume();fn()})};
  tap('bAtk',()=>{B.hold=true;doAtk()});['pointerup','pointerleave','pointercancel'].forEach(t=>bq('bAtk').addEventListener(t,()=>B.hold=false));
  tap('bDodge',doDodge);tap('bShadow',doShadow);tap('bUlt',doUlt);
  d.querySelectorAll('.bsk').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();useSkill(b.dataset.s)}));
  tap('bAuto',()=>{B.auto=!B.auto;ST.set.auto=B.auto;save();sfx('click');bq('bAuto').classList.toggle('on',B.auto);bq('bAuto').textContent='AUTO: '+(B.auto?'ON':'OFF');sys(B.auto?'Mode otomatis aktif.':'Mode manual aktif.')});
  tap('bPot',drink);tap('bFlee',flee);
  addEventListener('keydown',e=>{if(!B.on||e.repeat&&e.key!=='j')return;const k=e.key.toLowerCase();
    if(k==='j'||k===' '){e.preventDefault();doAtk()}else if(k==='k'||k==='shift')doDodge();else if('1234'.includes(k)&&k)useSkill(BSK[+k-1].id);else if(k==='q')doShadow();else if(k==='l'||k==='u')doUlt();else if(k==='a')bq('bAuto').dispatchEvent(new Event('pointerdown'))});
  addEventListener('resize',()=>{if(B.on)btLayout()})}

function drink(){if(!B.on||B.over)return;if((B.potCD||0)>B.now){sfx('denied');return}
  const mh=maxHp(),mm=maxMp();
  ST.hp=Math.max(0,Math.min(mh,Number(ST.hp)||0));ST.mp=Math.max(0,Math.min(mm,Number(ST.mp)||0));
  if(ST.hp>=mh){sys('HP sudah penuh — ramuan tidak digunakan.',1800);sfx('denied');return}
  const id=ST.inv.p_hp>0?'p_hp':ST.inv.p_hp2>0?'p_hp2':ST.inv.p_full>0?'p_full':null;
  if(!id){sys('Tidak ada ramuan HP.');sfx('denied');return}ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];B.potCD=B.now+2500;
  const _hm=(window.ST&&ST.prog&&ST.prog.moralBab1==='share')?1.05:1;
  const rawH=Math.round((id==='p_full'?mh:id==='p_hp2'?420:120)*_hm);
  const nextHp=Math.min(mh,ST.hp+rawH),gained=Math.max(1,Math.ceil(nextHp-ST.hp));ST.hp=nextHp;
  let mpNote='';if(id==='p_full'&&ST.mp<mm){ST.mp=mm;mpNote=' + MP'}
  sfx('potion');num('+'+gained+' HP'+mpNote,B.P.x,pcy()-B.P.h*.3,'m');spark(B.P.x,pcy(),'#46f0a0',20,5);ring(B.P.x,B.GY,10,80,'#46f0a0',500)}
function flee(){if(!B.on||B.over)return;if(B.g.r==='R'){sys('Gerbang Karmin: Anda tidak bisa kabur sampai bos dikalahkan.',2400);sfx('n_warn');return}
  const wasPaused=!!B.paused;B.paused=true;
  confirmBox('KABUR DARI BATTLE','Keluar dari dungeon sekarang? Kamu tidak akan mendapat hadiah dari pertarungan ini.',()=>{B.paused=false;B.over=true;closeBattle();notify('warn','MUNDUR','Anda keluar dari dungeon tanpa hadiah.')},'YA, KABUR',()=>{B.paused=wasPaused})}

/* ---------- masuk gerbang ---------- */
function enterGate(g){
  if(busy||B.on)return;
  if(g.r==='R'){try{dangerAlert('RED GATE TERDETEKSI — RANK S',2200)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}}
  if((!g.mode||g.mode==='gate')&&window.NOCTIS&&NOCTIS.prog){const _gi=g.gi!=null?g.gi:GATES.indexOf(g);if(_gi>0&&!NOCTIS.prog.isGateUnlocked(_gi)){notify('error','GERBANG TERKUNCI',NOCTIS.prog.getGateReqs(_gi).filter(r=>!r.done).map(r=>r.label).join(' • '));sfx('denied');return}}
  if(ST.hp<20){notify('warn','HP RENDAH','HP terlalu rendah. Gunakan ramuan atau istirahat dulu.');return}
  busy=true;btBuild();const gi=g.gi!=null?g.gi:GATES.indexOf(g),fk=g.fk||FOES[gi]||'goblin',fd=FD[fk];
  Object.assign(B,{on:true,started:false,g,gi,fk,fd,tm:[],tw:[],now:0,real:performance.now(),ts:1,gen:0,combo:0,comboT:0,maxCombo:0,ult:0,cds:{},dealt:0,taken:0,perfect:0,
    lock:true,over:false,busy:0,buf:false,lastEnd:-9999,step:0,retT:0,inv:0,dodgeT:-9999,dodgeCD:0,nextCrit:false,fear:0,dark:0,ghost:[],sh:0,shT:0,zoom:1,zT:null,pend:null,hold:false,ext:null,extBusy:false,
    auto:!!ST.set.auto,gscale:clamp(1+(g.lv-ST.lv)*.08,.7,1.6),t0:performance.now()});
  const hp=Math.max(300,Math.round((10+(g.lv||1)*1.35)*10*([45,60,80,100,125,140,190][Math.min(gi,6)])*clamp(1+(g.lv-ST.lv)*.06,.75,1.6)*(g.hpK||1)/50)*50);
  B.P={cv:bq('btP'),y:0};B.F={cv:bq('btF'),y:0,hp,max:hp,state:'idle',next:2600,enr:false,stun:0,heavy:false};B.S={cv:bq('btS')||bq('btSh'),y:0,on:false};
  B.bc=(()=>{const id=ST.eq.weapon,we=id?(ST.wevo[id]||0):0;return we>=4?'#c58bff':id?RC[ITEMS[id].r]:'#9fe4ff'})();
  B.fxc=bq('btFx').getContext('2d');B.bgc=bq('btBg').getContext('2d');FX.length=0;bq('btNums').innerHTML='';bq('btRes').className='';bq('btCam').style.filter='';
  bq('btF').className='bch';bq('bfSt').textContent='';B.S.cv.style.display='none';
  RIG.mount(B.P.cv,'player',{});RIG.mount(B.F.cv,fk,{flip:true});btLayout();B.started=true;B.P.x=B.P.w*-.6;B.S.x=B.P.home-60;
  bq('bfN').textContent=g.boss;const rk=bq('bfRk');rk.className='rk rk-'+(g.r==='R'?'A':g.r==='E'||g.r==='D'?'C':g.r);rk.textContent=g.r==='R'?'MERAH':g.r;
  bq('bpN').innerHTML=`${NOCTIS.escHtml(ST.name)}<small>LV ${ST.lv} • ${jobName()}</small>`;bq('bAuto').classList.toggle('on',B.auto);bq('bAuto').textContent='AUTO: '+(B.auto?'ON':'OFF');
  bq('bFlee').disabled=g.r==='R';bq('bFlee').style.opacity=g.r==='R'?.4:1;
  bq('btSk').querySelectorAll('.bsk').forEach(b=>{const s=BSK.find(x=>x.id===b.dataset.s);b.classList.toggle('lock',(ST.pevo||0)<s.ev)});
  bq('bShadow').classList.toggle('dis',(ST.pevo||0)<2||!bestShadow());
  bq('bt').classList.add('on');BG.mode='tense';sfx('gong');RIG.act(B.F.cv,'hide');
  later(80,()=>{tween(B.P,'x',B.P.home,520);RIG.act(B.P.cv,'dash')});
  later(500,()=>{RIG.act(B.F.cv,'rise',1.5);ring(B.F.x,B.GY,10,B.F.w*.7,fd.col,900);quake(6,600);sfx('crack');big(`${g.boss.toUpperCase()}<small>${g.r==='R'?'GERBANG KARMIN':g.r+'-RANK BOSS'}</small>`,'#fff',fd.col)});
  sys(g.r==='R'?'Gerbang Karmin: tidak ada jalan keluar sampai bos dikalahkan.':g.r==='S'?'Energi mana sangat besar terdeteksi.':'Memasuki '+g.n+'.',2600);
  later(1900,()=>{B.lock=false;sys('Pertarungan dimulai. Serang, hindari, dan gunakan skill.',2000)});
  B.F.next=2600;cancelAnimationFrame(B.raf);B.raf=requestAnimationFrame(btLoop)}
function closeBattle(){try{if(B.F&&B.F.cv&&B.F.cv._rig)B.F.cv._rig.o.zoom=1}catch(x){window.NOCTIS&&NOCTIS.logError('auto',x)}const e=bq('bt');B.on=false;cancelAnimationFrame(B.raf);const ms=window.fastMs?fastMs(200):200;if(ms){e.style.transition='opacity .2s';e.style.opacity=0}
  setTimeout(()=>{e.classList.remove('on');e.style.opacity='';e.style.transition=''},ms);BG.mode='calm';busy=false;save();if(cur==='gate'||cur==='status'||cur==='shadow'||cur==='evo')render()}

/* ---------- loop ---------- */
function btLoop(ts){if(!B.on)return;const dt=Math.min(50,ts-B.real);B.real=ts;B.ts=RIG.ts();B.now+=dt*B.ts;
  const due=B.tm.filter(t=>t.t<=B.now);B.tm=B.tm.filter(t=>t.t>B.now);due.forEach(t=>{try{t.fn()}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e))}});
  twUpdate();const P=B.P,F=B.F;
  if(!B.over&&!B.lock&&B.now>B.retT&&B.now>B.busy&&!twBusy(P,'x')&&Math.abs(P.x-P.home)>6)retreat();
  if(B.buf&&B.now>=B.busy&&!B.lock){B.buf=false;doAtk()}
  if(B.hold&&B.now>=B.busy-60)doAtk();
  if(F.state==='idle'&&!twBusy(F,'x')&&Math.abs(F.x-F.home)>2)F.x+=(F.home-F.x)*.06*B.ts;
  if(F.stun&&F.stun<B.now){F.stun=0;bq('btF').classList.remove('stn')}
  if(!B.over&&B.started&&F.state==='idle'&&B.now>=F.next&&F.stun<B.now&&F.hp>0&&!(B.lock&&B.ultOn))foeAtk();
  if(B.auto)autoAI();
  if(!B.over)ST.mp=Math.min(maxMp(),ST.mp+dt*B.ts/1000*(1+tot('INT')*.03));
  if(B.combo&&B.now-B.comboT>2600)B.combo=0;
  place(P);place(F);if(B.S.on)place(B.S);
  hud();btBgDraw(ts);fxDraw();camUpdate();B.raf=requestAnimationFrame(btLoop)}
function hud(){const F=B.F,P=clamp(F.hp/Math.max(1,F.max)*100,0,100);bq('bfHp').style.width=P+'%';bq('bfLag').style.width=P+'%';bq('bfTxt').textContent=fmt(Math.max(0,F.hp))+' / '+fmt(F.max);
  const mh=maxHp(),mm=maxMp();const hpCur=clamp(ST.hp,0,mh),mpCur=clamp(ST.mp,0,mm);
  bq('bpHp').style.width=(hpCur/mh*100)+'%';bq('bpHpT').textContent=Math.ceil(hpCur)+'/'+mh;bq('bpMp').style.width=(mpCur/mm*100)+'%';bq('bpMpT').textContent=Math.floor(mpCur)+'/'+mm;
  bq('bpUl').style.width=clamp(B.ult,0,100)+'%';bq('bpUlT').textContent=Math.floor(B.ult)+'%';bq('bUlt').querySelector('.ug').style.height=clamp(B.ult,0,100)+'%';const full=B.ult>=100;if(full!==B.ultFull){B.ultFull=full;bq('bUlt').classList.toggle('full',full);if(full){sfx('n_success');sys('Ultimate siap digunakan.')}}
  const cb=bq('btCombo');cb.classList.toggle('on',B.combo>1);if(B.combo>1){bq('bcN').textContent=B.combo;bq('bcR').textContent=comboRank(B.combo);bq('bcT').style.transform=`scaleX(${Math.max(0,1-(B.now-B.comboT)/2600)})`}
  bq('btSk').querySelectorAll('.bsk').forEach(b=>{const s=BSK.find(x=>x.id===b.dataset.s),r=Math.max(0,(B.cds[s.id]||0)-B.now);b.querySelector('.cd').style.height=(r/(s.cd*1000)*100)+'%';b.querySelector('.cdt').textContent=r>0?Math.ceil(r/1000):'';b.classList.toggle('nomp',ST.mp<s.mp)});
  const sr=Math.max(0,(B.cds.sh||0)-B.now);bq('bShadow').querySelector('.cd').style.setProperty('--p',(sr/(B.shCD||9000)*100)+'%');
  const dr=Math.max(0,B.dodgeCD-B.now);bq('bDodge').querySelector('.cd').style.setProperty('--p',(dr/620*100)+'%');
  const pc=(ST.inv.p_hp||0)+(ST.inv.p_hp2||0)+(ST.inv.p_full||0),bp=bq('bPot');bp.textContent='RAMUAN x'+pc;bp.style.opacity=(pc<=0||hpCur>=mh)?'.55':'1'}

/* ---------- AUTO ---------- */
function autoAI(){if(B.over||B.lock||!B.started)return;if(B.now<(B.aiT||0))return;B.aiT=B.now+110;if(B.objs&&B.objs.length&&B.bossShielded){B.targetObj=B.objs[0].id}
  if(B.pend){const t=B.pend.t-B.now;if(!B.pend.thr)B.pend.thr=rr(110,360);if(t>0&&t<B.pend.thr&&B.now>=B.dodgeCD){doDodge();return}if(t>0&&t<420)return}
  if(B.ult>=100){doUlt();return}
  if(Math.random()<.3&&(ST.pevo||0)>=2&&bestShadow()&&(B.cds.sh||0)<B.now&&!B.S.on&&ST.mp>=26){doShadow();return}
  const rdy=loadout().map(id=>BSK.find(x=>x.id===id)).filter(s=>(ST.pevo||0)>=s.ev&&(B.cds[s.id]||0)<B.now&&ST.mp>=s.mp+6);if(rdy.length&&Math.random()<.22){useSkill(rdy[Math.floor(Math.random()*rdy.length)].id);return}
  if(B.now>=B.busy-40)doAtk()}
;

/* === id="noctis-pipeline-bind-2" === */
if(window.NOCTIS&&NOCTIS.pipeline){NOCTIS.pipeline.guardGlobal('hit');NOCTIS.pipeline.guardGlobal('pHurt');NOCTIS.pipeline.guardGlobal('rollLoot');NOCTIS.pipeline.guardGlobal('enterGate');NOCTIS.pipeline.guardGlobal('btLoop');}
;

/* === script@L4369 === */
/* ===== BATTLE v3: skill lv/tier, pasif, pet, combo guide, debug ===== */
BSK.push({id:'qsil',n:'Kilat Perak',mp:20,cd:8,ev:1,icon:'bolt'},{id:'xchg',n:'Pertukaran Kelam',mp:24,cd:10,ev:2,icon:'shadow'},
  {id:'dom',n:'Wilayah Pewaris',mp:40,cd:24,ev:3,icon:'rune'},{id:'dfear',n:'Ketakutan Naga',mp:55,cd:30,ev:4,icon:'skull'});
const SKD={
  mut:{nm:['Mutilasi','Mutilasi: Bangkit','Mutilasi Pewaris'],d:'Tebasan beruntun ke titik vital, ditutup tebasan silang.',t:['7 tebasan + silang','11 tebasan + silang ganda','16 tebasan kelam + Salib Pewaris raksasa']},
  rush:{nm:['Hujan Belati','Badai Belati','Hujan Belati Pewaris'],d:'Melempar belati ke segala arah.',t:['9 belati','16 belati berputar','26 belati + Belati Raksasa meledak']},
  fear:{nm:['Niat Membunuh','Niat Membunuh: Teror','Tatapan Sang Raja'],d:'Melumpuhkan musuh dengan aura membunuh. Damage +30%.',t:['Stun 3 dtk','Stun 4 dtk + damage gelombang','Stun 5 dtk + mata raksasa + damage +45%']},
  ruler:{nm:['Kekuasaan Pewaris','Kekuasaan: Hancurkan','Tangan Sang Pewaris'],d:'Telekinesis: angkat lalu banting musuh.',t:['1 bantingan','2 bantingan','Tekanan gravitasi + 3 bantingan']},
  qsil:{nm:['Kilat Perak','Kilat Perak: Ganda','Kilat Perak Tanpa Kelam'],d:'Menembus musuh secepat kilat, garis tebasan meledak bersamaan.',t:['3 tembusan','5 tembusan','8 tembusan + ledakan petir']},
  xchg:{nm:['Pertukaran Kelam','Pertukaran: Jurang','Gerbang Dimensi Kelam'],d:'Menyatu dengan kelam, muncul dari bawah musuh dengan duri kelam.',t:['1 letusan','2 letusan + tangan kelam','3 letusan + duri raksasa + tebasan bulan']},
  dom:{nm:['Wilayah Pewaris','Wilayah: Kerajaan','Domain Sang Pewaris'],d:'Lingkaran rune raksasa. Damage dan regen MP naik di dalam wilayah.',t:['+40% dmg 10 dtk','+50% dmg 12 dtk','+60% dmg 15 dtk + tebasan kelam otomatis']},
  dfear:{nm:['Ketakutan Naga','Raungan Naga','Murka Naga Hitam'],d:'Raungan sang Pewaris mengguncang dimensi. Stun dan damage masif.',t:['3 gelombang raungan','5 gelombang + petir','Naga kelam + 8 petir + ledakan dimensi']}};
const skName=id=>SKD[id].nm[skTier(id)];
const loadout=()=>{const L=(ST.loadout||[]).filter(id=>BSK.find(s=>s.id===id));return L.length?L.slice(0,4):['mut','rush','fear','ruler']};
const impact=(n)=>{const c=bq('btCam');let i=0;const f=()=>{c.classList.add('imp');setTimeout(()=>{c.classList.remove('imp');if(++i<(n||1))setTimeout(f,60)},55)};f()};
const chroma=ms=>{const c=bq('btCam');c.classList.add('chr');clearTimeout(B.chT);B.chT=setTimeout(()=>c.classList.remove('chr'),ms||300)};
const dmgM=()=>(B.dom>B.now?B.domK:1)*(B.willB>B.now?1.3:1)*(B.fear>B.now&&B.fearK>1.3?1.12:1)*extraDmg();

/* fx baru */
const _fxOne=fxOne;
fxOne=function(c,o,p){const q=1-p;
  if(o.k==='domain'){c.save();c.globalCompositeOperation='lighter';const a=Math.min(1,p*8)*Math.min(1,q*6);c.translate(B.W/2,B.GY);c.scale(1,.26);const R=B.W*.62,t=B.now*.0006;
    c.strokeStyle=rgbaH(o.col,.7*a);if(!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=20}for(const [r,w] of [[1,4],[.82,2],[.55,3]]){c.lineWidth=w;c.beginPath();c.arc(0,0,R*r,0,7);c.stroke()}
    c.save();c.rotate(t);c.beginPath();for(let i=0;i<=6;i++){const an=i*Math.PI*4/6;i?c.lineTo(Math.cos(an)*R*.82,Math.sin(an)*R*.82):c.moveTo(Math.cos(an)*R*.82,Math.sin(an)*R*.82)}c.stroke();c.restore();
    c.save();c.rotate(-t*1.6);c.font='bold 26px Orbitron';c.fillStyle=rgbaH(o.col,.8*a);for(let i=0;i<16;i++){c.save();c.rotate(i/16*Math.PI*2);c.fillText('ᚱᛟᚾᛗᚨᛋᚲᛁ'[i%9],R*.88,0);c.restore()}c.restore();
    const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,rgbaH(o.col,.25*a));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();
    if(Math.random()<.5*(window.GFX?GFX.part:1))fx({k:'p',x:B.W/2+rr(-B.W*.6,B.W*.6),y:B.GY+rr(-10,10),vx:0,vy:-rr(1,3),col:o.col,r:rr(1,2.5),life:900,g:-.02});return}
  if(o.k==='pool'){c.save();c.translate(o.x,o.y);c.scale(1,.22);const R=o.r*Math.min(1,p*4)*(p>.8?q*5:1);const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.7,rgbaH(o.col,.6));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore();return}
  if(o.k==='xcross'){c.save();c.globalCompositeOperation='lighter';c.translate(o.x,o.y);const e=Math.min(1,p*5),L=o.r*e;if(!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=40}
    for(const a of [.78,-.78]){c.save();c.rotate(a);c.fillStyle=rgbaH(o.col,q);c.fillRect(-L,-o.w*q,L*2,o.w*2*q);c.fillStyle=`rgba(255,255,255,${q})`;c.fillRect(-L,-o.w*.3*q,L*2,o.w*.6*q);c.restore()}c.restore();return}
  if(o.k==='line'){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=rgbaH(o.col,q);if(!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=18}c.lineWidth=(o.boom&&B.now>o.boom?10:3)*q+1;c.beginPath();c.moveTo(o.x0,o.y0);
    let x=o.x0,y=o.y0;for(let i=1;i<=8;i++){x=o.x0+(o.x1-o.x0)*i/8;y=o.y0+(o.y1-o.y0)*i/8+(i<8?rr(-6,6):0);c.lineTo(x,y)}c.stroke();c.restore();return}
  if(o.k==='eyes'){c.save();c.globalCompositeOperation='lighter';const a=Math.sin(Math.PI*Math.min(1,p*1.2));c.globalAlpha=a;const cx=B.W/2,cy=B.H*.3;
    for(const s of [-1,1]){c.save();c.translate(cx+s*B.W*.16,cy);c.scale(1,.35);const g=c.createRadialGradient(0,0,0,0,0,B.W*.14);g.addColorStop(0,'#fff');g.addColorStop(.25,o.col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,B.W*.14,0,7);c.fill();c.fillStyle='#000';c.fillRect(-3,-B.W*.1,6,B.W*.2);c.restore()}c.restore();return}
  if(o.k==='dragon'){c.save();c.globalCompositeOperation='source-over';const e=Math.min(1,p*1.6),x=-B.W*.4+(B.W*1.6)*e,y=B.H*.32;c.globalAlpha=Math.min(1,q*3);c.fillStyle='rgba(6,2,14,.92)';if(!(window.GFX&&GFX.fastGlow)){c.shadowColor=o.col;c.shadowBlur=30}
    c.beginPath();c.moveTo(x+120,y);c.quadraticCurveTo(x+40,y-30,x-40,y-90);c.quadraticCurveTo(x-20,y-20,x-160,y-70);c.quadraticCurveTo(x-60,y+10,x-300,y+20);c.quadraticCurveTo(x-60,y+30,x+60,y+30);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.fillStyle=o.col;c.beginPath();c.arc(x+100,y+4,5,0,7);c.fill();c.restore();return}
  _fxOne(c,o,p)};

/* hook stat */
function skCD(s){return s.cd*1000*(1-(SKLV(s.id)-1)*.03)*(1-Math.min(.45,fxSum('cdr')/100))}
function skMP(s){return Math.round(s.mp*(pas('mana')>=3?.85:1)*(ST.eq.neck==='r_demon'?.85:1))}
useSkill=function(id){const s=BSK.find(x=>x.id===id);if(!s||!B.on||B.over||B.lock)return;
  if((ST.pevo||0)<s.ev){sys(`${s.n} terkunci. Butuh evolusi ${PEVO[s.ev].n}.`);sfx('denied');return}
  if((B.cds[id]||0)>B.now){sfx('denied');return}const mp=skMP(s);
  if(ST.mp<mp){sys('MP tidak cukup.');sfx('denied');return}
  ST.mp-=mp;B.cds[id]=B.now+skCD(s);B.skId=id;
  B.skLog=(B.skLog||[]).filter(o=>B.now-o.t<9000&&o.id!==id);B.skLog.push({id,t:B.now});
  const PJ=B.lastSkill&&B.now-(B.lastSkillT||0)<7000&&{'mut+rush':['Silang Badai',1.5,'#7fd3ff'],'fear+ruler':['Dominasi',1.3,'#b26bff'],'qsil+xchg':['Kilat Kelam',1.1,'#9aff6a'],'dfear+dom':['Teror Wilayah',1.4,'#ff4a1f']}[[B.lastSkill,id].sort().join('+')];
  if(PJ)later(120,()=>{if(B.over)return;sfx('gong');flash(PJ[2],.18,280);big(PJ[0].toUpperCase()+'<small>KOMBO SKILL</small>',PJ[2],'#ffffff');hit(pBase()*PJ[1],{kind:'fin',col:PJ[2]});B.ult=Math.min(100,B.ult+6)});
  B.lastSkill=id;B.lastSkillT=B.now;
  if((B.combo3||0)>0&&B.now-B.combo3<900){B.combo3=0;ST.mp=Math.min(maxMp(),ST.mp+10);B.ult=Math.min(100,B.ult+5);num('WEAVE',B.P.x,pcy()-B.P.h*.6,'m')}
  if(B.skLog.length>=3){B.skLog=[];later(600,()=>{if(B.over)return;sfx('gong');flash('#ffcc33',.3,400);big('RESONANSI<small>TIGA JURUS BERSAMBUNG</small>','#fff3c4','#ffcc33');hit(pBase()*2.2,{kind:'fin',col:'#ffcc33'});ST.mp=Math.min(maxMp(),ST.mp+20);B.ult=Math.min(100,B.ult+10)})}
  B.chain=B.now-(B.finT||-9e9)<700;
  if(B.chain){big('SKILL CHAIN<small>DAMAGE +30%</small>','#fff','#ffcc33');sfx('combo',30);flash('#ffcc33',.25,300);B.finT=-9e9}
  sfx('skCast');const T=skTier(id);cutin(skName(id),T===2?'[ SKILL • MAX ]':T?'[ SKILL • TIER II ]':'[ SKILL ]',{sm:T<2,gold:T===2,ms:T===2?1100:undefined});
  if(T===2){chroma(400);RIG.hitstop(120)}B.lock=true;B.step=0;SK[id](T)};
const _hit=hit;
hit=function(base,o){o=o||{};let m=dmgM()*(o.kind==='sh'&&(ST.pevo||0)>=3?1.25:1);if(o.kind==='s'&&!o.noSkMul&&B.skId){m*=skMul(B.skId)*(B.chain?1.3:1);B.chain=false}try{var _pv56=(window.ST&&ST.prog)||{};var _bm56=(_pv56.baraForge||0)*0.03;if(_pv56.moralBab1==='take')_bm56+=0.06;if(_pv56.moralBab6==='break')_bm56+=0.08;/* moralBab7 'accept' applied after crit roll in inner hit() */if(_bm56>0)m*=(1+_bm56)}catch(_){}base*=m;
  const before=B.F?B.F.hp:0;_hit(base,o);const d=before-(B.F?B.F.hp:0);
  const v=pasV('vamp');if(v&&d>0){ST.hp=Math.min(maxHp(),ST.hp+d*v*(o.crit&&pas('vamp')>=3?2:1))}
  if(o.kind==='fin'||o.kind==='u')vib(o.kind==='u'?60:30);else if(o.kind==='s')vib(12)};
const _pHurt=pHurt;
pHurt=function(dmg,o){if(o&&(o.proj||o.bolt||o.spikes||o.wave||o.breath||o.meteor||o.ranged||o.kind==='s')&&ST.eq&&ST.eq.armor==='a_knight')dmg*=.88;
  if(ST.eq.cape==='c_void')dmg*=.92;if(B.F.weak>B.now)dmg*=.9;if(ST.eq.armor==='a_monarch')dmg*=.96;
  const _ev=Math.min(45,fxSum('evade'));if(_ev&&Math.random()*100<_ev){plog('Menghindar','serangan dihindari');try{num('MENGHINDAR',B.P.x,pcy()-B.P.h*.4,'m');sfx('dodge')}catch(_){};return}
  const _drK=1-Math.min(.6,fxSum('dr')/100);
  const d=Math.max(1,Math.round(dmg*(1-pDef())*_drK));
  if(ST.hp-d<=0&&pas('will')&&!B.willUsed){B.willUsed=true;const s=pas('will');ST.hp=s>=3?Math.round(maxHp()*.4):s>=2?Math.round(maxHp()*.25):1;
    big(PAS[0].n[s-1].toUpperCase()+'<small>MENOLAK MATI</small>','#fff','#ff3355');flash('#ff0022',.5,600);sfx('arise');RIG.slow(800,.3);vib(120);
    if(s>=3){B.inv=B.now+2000;B.willB=B.now+8000}ring(B.P.x,pcy(),10,180,'#ff3355',800,1);return}
  vib(o.heavy?90:40);_pHurt(dmg,o)};
const _doDodge=doDodge;
doDodge=function(){if(!B.on||B.over||B.lock||B.now<B.dodgeCD)return;_doDodge();B.dodgeCD=B.now+620*(1-pasV('swiftCD'));B.inv+=pasV('swiftInv')};
const _perfect=perfectDodge;
perfectDodge=function(){_perfect();if(pas('swift')>=3&&!B.over){later(260,()=>{if(B.over||B.lock)return;sys('Langkah Pewaris: serangan balik.');const x=B.F.x,y=fcy();
  ghostSnap(B.P);B.P.x=x-reach();cut(x,y,B.F.h*1.2,.6,'#9fe4ff',5,400);cut(x,y,B.F.h*1.2,-.6,'#fff',5,400);sfx('slF');hit(pBase()*2.2,{kind:'fin',crit:true,kd:true,col:'#9fe4ff'})})}};
const _strike=strike;
strike=function(step){_strike(step);B.cstep=step;B.cT=B.now;if(step===4){B.finT=B.now+SDUR[4][0]/pSpd()*1000*SDUR[4][1];
    if(ST.eq.off==='o_fang')later(380,()=>{if(B.over)return;fx({k:'crescent',x:B.F.x,y:fcy(),r:B.F.h*.7,col:'#b26bff',life:420});hit(pBase()*1.2,{kind:'s',noSkMul:true,col:'#b26bff',noCombo:true})})}};

/* skill set baru (T = tier 0/1/2) */
const near=(cb)=>{const tx=B.F.x-reach();if(B.P.x<tx-14)dash(B.P,tx,cb);else cb()};
const free=(ms)=>later(ms,()=>{B.lock=false;B.retT=B.now+500});
Object.assign(SK,{
  mut(T){const n=[7,11,16][T],c=B.bc;near(()=>{for(let i=0;i<n;i++)later(i*(T?78:95),()=>{if(B.over)return;RIG.act(B.P.cv,['a1','a2','a3'][i%3],2.8);ghostSnap(B.P);
      if(T)B.P.x=B.F.x-reach()+(i%2?30:-10);cut(B.F.x+rr(-26,26),fcy()+rr(-B.F.h*.28,B.F.h*.22),B.F.h*rr(.6,1),rr(-1.5,1.5),i%3?c:'#ffffff',T===2?4:3);if(T===2&&i%4===0)slashArc(B.F.x,fcy(),B.F.h*.4,rr(-3,0),rr(0,3),'#b26bff',10);sfx('skMut');hit(pBase()*.55,{kind:'s',col:c})});
    later(n*(T?78:95)+80,()=>{RIG.act(B.P.cv,'a4',1.6);later(230,()=>{if(B.over){B.lock=false;return}const y=fcy();
      if(T===2){impact(2);fx({k:'xcross',x:B.F.x,y,r:B.W*.6,col:'#b26bff',w:16,life:700});speed('#b26bff',500);quake(20,500)}
      else{cut(B.F.x,y,B.F.h*1.5,.8,'#ffffff',6,500);cut(B.F.x,y,B.F.h*1.5,-.8,c,6,500);if(T)later(120,()=>{cut(B.F.x,y,B.F.h*1.8,0,'#fff',7,500);cut(B.F.x,y,B.F.h*1.8,1.57,c,7,500)})}
      flash('#fff',.4);sfx('slF');if(T===2)sfx('skSlam');quake(12,300);hit(pBase()*[2.4,3,4.2][T],{kind:'fin',kd:true,col:c});free(T?200:0)})})})},
  rush(T){const c=B.bc,n=[9,16,26][T];for(let j=0;j<[3,4,6][T];j++)later(j*150,()=>RIG.act(B.P.cv,'throw',1.8));
    for(let i=0;i<n;i++)later(80+i*(T?42:62),()=>{if(B.over)return;sfx('skThrow');const sx=T?B.P.x+rr(-40,40):B.P.x+24,sy=T?pcy()-rr(10,140):pcy()-12;
      fx({k:'proj',dag:true,x0:sx,y0:sy,x1:B.F.x+rr(-24,24),y1:fcy()+rr(-44,32),arc:rr(-90,90),col:i%5?c:'#fff',life:T?200:240,end:()=>{if(B.over)return;sfx('skPierce');spark(B.F.x,fcy(),c,4,5);hit(pBase()*.45,{kind:'s',col:c})}})});
    const e=80+n*(T?42:62);if(T===2){later(e+80,()=>{if(B.over)return;sys('Belati Raksasa.');fx({k:'proj',x0:B.P.x,y0:-60,x1:B.F.x,y1:fcy(),r:46,col:'#b26bff',life:340,end:()=>{if(B.over)return;impact(1);flash('#fff',.6);ring(B.F.x,B.GY,10,B.W*.7,'#b26bff',800);crackFx(B.F.x,B.GY,'#b26bff');quake(18,500);sfx('skSlam');hit(pBase()*4,{kind:'fin',kd:true,col:'#b26bff'})}})});free(e+500)}else free(e+380)},
  fear(T){RIG.act(B.P.cv,'ult',1.8);sfx('skFear');ring(B.P.x,pcy(),10,B.W*.95,'#ff1e3c',900,1);ring(B.P.x,pcy(),10,B.W*.6,'#ff6a7a',700,1);flash('#ff0022',.3,700);B.dark=.4+T*.15;
    if(T===2){fx({k:'eyes',col:'#ff1e3c',life:1400});chroma(600)}if(T)later(250,()=>{ring(B.P.x,pcy(),10,B.W,'#ff1e3c',800,1);hit(pBase()*1.5*T,{kind:'s',col:'#ff3355',noCombo:true})});
    later(380,()=>{if(B.over)return;cancelFoe();RIG.act(B.F.cv,'stun');const st=[3000,4000,5000][T];B.F.stun=B.now+st;B.F.next=Math.max(B.F.next,B.now+st+300);bq('btF').classList.add('stn');B.fear=B.now+7000;B.fearK=T===2?1.45:1.3;
      num('TAKUT',B.F.x,fcy()-B.F.h*.45,'m');sys(skName('fear')+': musuh lumpuh.',2400)});later(T===2?1300:800,()=>{B.dark=0;B.lock=false})},
  ruler(T){RIG.act(B.P.cv,'skill',.55);sfx('skLift');fx({k:'tend',x0:B.P.x+30,y0:pcy()-6,col:'#b46bff',life:1250+T*900});if(T===2){fx({k:'pool',x:B.F.x,y:B.GY,r:B.W*.4,col:'#b46bff',life:2800});B.dark=.35}
    later(180,()=>{if(B.over)return;cancelFoe();B.F.state='lift';RIG.act(B.F.cv,'lift')});
    const slams=T+1;for(let i=0;i<slams;i++){const t0=180+i*900;later(t0,()=>tween(B.F,'y',-B.H*(.17+i*.04),620));later(t0+820,()=>tween(B.F,'y',0,110,'in'));
      later(t0+930,()=>{if(B.over)return;sfx('skSlam');ring(B.F.x,B.GY,20,280+i*60,'#b46bff',700);ring(B.F.x,B.GY,10,160,'#ffffff',500);crackFx(B.F.x,B.GY,'#b46bff');if(i===slams-1&&T)impact(T);
        quake(14+i*4,500);flash('#d9b8ff',.5);RIG.hitstop(150);spark(B.F.x,B.GY,'#b46bff',30,10);hit(pBase()*(i===slams-1?3.4:1.6),{kind:i===slams-1?'fin':'s',kd:true,col:'#b46bff'})})}
    later(180+slams*900+120,()=>{B.F.state='idle';B.F.next=Math.max(B.F.next,B.now+900);B.dark=0;B.lock=false})},
  qsil(T){const n=[3,5,8][T],c='#9fe4ff',ls=[];RIG.act(B.P.cv,'dash',2);sfx('dodge');
    for(let i=0;i<n;i++)later(i*110,()=>{if(B.over)return;const fromL=i%2===0,x0=fromL?B.F.x-B.F.w*.6:B.F.x+B.F.w*.6,x1=fromL?B.F.x+B.F.w*.6:B.F.x-B.F.w*.6,y0=fcy()+rr(-B.F.h*.3,B.F.h*.25),y1=fcy()+rr(-B.F.h*.3,B.F.h*.25);
      ghostSnap(B.P);B.P.x=clamp(x1,B.W*.08,B.W*.95);RIG.act(B.P.cv,'a3',3);sfx('sl3');ls.push(fx({k:'line',x0,y0,x1,y1,col:c,life:n*110+900}))});
    later(n*110+250,()=>{if(B.over){B.lock=false;return}RIG.act(B.P.cv,'a4',1.4);sys('...');RIG.hitstop(220,.01)});
    later(n*110+520,()=>{if(B.over){B.lock=false;return}impact(T===2?2:1);flash('#e6f8ff',.6,300);sfx('slF');sfx('thunder');quake(14+T*4,400);ls.forEach(l=>{l.boom=B.now;l.life=Math.min(l.life,B.now-l.t0+400)});
      for(let i=0;i<n;i++)later(i*30,()=>{spark(B.F.x+rr(-30,30),fcy()+rr(-40,30),c,10,8);hit(pBase()*.9,{kind:'s',col:c})});
      if(T===2)for(let i=0;i<4;i++)later(120+i*90,()=>{fx({k:'bolt',x:B.F.x+rr(-40,40),y:B.GY,col:c,life:300});hit(pBase()*.8,{kind:'s',col:c})});
      later(n*30+200,()=>{tween(B.P,'x',B.P.home,260);B.lock=false})})},
  xchg(T){const c='#8a5cff';RIG.act(B.P.cv,'cast',1.4);fx({k:'pool',x:B.P.x,y:B.GY,r:120,col:c,life:600});sfx('skSummon');
    later(260,()=>{B.P.cv.style.opacity=.15;ghostSnap(B.P)});later(520,()=>{if(B.over){B.P.cv.style.opacity='';B.lock=false;return}B.P.x=B.F.x-reach();B.P.cv.style.opacity='';RIG.act(B.P.cv,'rise',2);ring(B.P.x,B.GY,8,90,c,400,1)});
    const n=T+1;for(let i=0;i<n;i++)later(650+i*380,()=>{if(B.over)return;fx({k:'pool',x:B.F.x,y:B.GY,r:B.F.w*.7,col:c,life:900});fx({k:'spike',x:B.F.x,y:B.GY,h:B.F.h*(T===2&&i===n-1?1.4:.9),n:7,sp:16,col:c,life:600});
      if(T&&i===0)fx({k:'tend',x0:B.F.x-60,y0:B.GY,col:c,life:900});sfx('crack');quake(10,300);cancelFoe();RIG.act(B.F.cv,'kd');hit(pBase()*1.4,{kind:'s',kd:true,col:c})});
    later(650+n*380+80,()=>{if(B.over){B.lock=false;return}RIG.act(B.P.cv,'a4',1.4);later(200,()=>{fx({k:'crescent',x:B.F.x,y:fcy(),r:B.F.h*(T===2?1.4:.9),col:c,life:500,ang:-.6});if(T===2){impact(1);flash('#d9b8ff',.5)}sfx('slF');hit(pBase()*[2,2.6,3.6][T],{kind:'fin',kd:true,col:c});free(150)})})},
  dom(T){const c='#b26bff',dur=[10,12,15][T]*1000;RIG.act(B.P.cv,'ult',1.2);sfx('thunder');sfx('evoCharge');flash('#2a0a4a',.6,500);quake(10,700);B.dark=.3;
    fx({k:'domain',col:c,life:dur});B.dom=B.now+dur;B.domK=[1.4,1.5,1.6][T];later(350,()=>{big('WILAYAH<small>DAMAGE +'+Math.round((B.domK-1)*100)+'%</small>','#fff',c);ring(B.W/2,B.GY,10,B.W*.62,c,800,.26)});
    if(T===2)for(let t=1500;t<dur;t+=1800)later(t,()=>{if(B.over||B.F.hp<=0)return;cut(B.F.x+rr(-20,20),fcy()+rr(-30,20),B.F.h,rr(-1.4,1.4),c,4,380);sfx('skMut');hit(pBase()*.9,{kind:'sh',col:c,noCombo:true})});
    later(900,()=>{B.dark=0;B.lock=false});later(dur,()=>{if(B.on)sys('Wilayah Pewaris berakhir.')})},
  dfear(T){const c='#ffcc33';cancelFoe();B.F.next=Math.max(B.F.next,B.now+4000);RIG.act(B.P.cv,'ult',.9);sfx('skFear');duck&&duck(.3,.4);B.dark=.75;fx({k:'eyes',col:c,life:1500});chroma(900);
    if(T===2)later(300,()=>fx({k:'dragon',col:'#b26bff',life:1600}));
    const w=[3,5,5][T];for(let i=0;i<w;i++)later(700+i*220,()=>{if(B.over)return;ring(B.P.x,pcy(),10,B.W*1.1,i%2?c:'#ffffff',700,1);sfx('eRoar');quake(16,350);RIG.act(B.F.cv,'stun');hit(pBase()*1.1,{kind:'s',col:c})});
    if(T)for(let i=0;i<(T===2?8:4);i++)later(1300+i*120,()=>{if(B.over)return;fx({k:'bolt',x:B.F.x+rr(-60,60),y:B.GY,col:T===2?'#b26bff':c,life:320});sfx('thunder');hit(pBase()*.9,{kind:'s',col:c})});
    const e=700+w*220+(T?600:200);later(e,()=>{if(B.over){B.lock=false;B.dark=0;return}impact(T===2?3:1);flash('#fff',.8,500);ring(B.F.x,B.GY,10,B.W,c,900);crackFx(B.F.x,B.GY,c);quake(24,700);sfx('skSlam');
      hit(pBase()*[4,5.5,8][T],{kind:'fin',kd:true,col:c});B.F.stun=B.now+2500;bq('btF').classList.add('stn');B.dark=0;free(300)})}});

/* pet dalam battle */
function petInit(){let cv=bq('btPet');if(!cv){cv=document.createElement('canvas');cv.id='btPet';cv.className='bch';bq('btCam').insertBefore(cv,bq('btP'))}
  const k=ST.pet;B.Pt={cv,on:!!(k&&ST.pets[k]),k,y:0,next:3500};if(!B.Pt.on){cv.style.display='none';return}cv.style.display='';
  const h=Math.round(B.PH*.5);cv.style.height=h+'px';cv.style.width=Math.round(h*1.3)+'px';B.Pt.h=h;B.Pt.w=Math.round(h*1.3);RIG.mount(cv,k,{});B.Pt.x=B.P.home-B.P.w*.42;B.Pt.y=PETS[k].fly?-B.PH*.42:0}
function petTick(){const T=B.Pt;if(!T||!T.on||B.over||!B.started)return;T.x+=((B.P.x-B.P.w*.42)-T.x)*.08*B.ts;if(PETS[T.k].fly)T.y=-B.PH*.42+Math.sin(B.now*.004)*8;place(T);
  if(B.now<T.next||B.lock&&B.ultOn)return;T.next=B.now+4800;const p=petObj(T.k),col=PETS[T.k].col,dm=pBase()*(.8+p.lv*.08)*(1+p.evo*.5);RIG.act(T.cv,'atk',1.4);
  later(220,()=>{if(B.over)return;const x0=T.x+20,y0=B.GY-T.h*.5+T.y;
    if(T.k==='pet_ant'){for(let i=0;i<3;i++)later(i*90,()=>{cut(B.F.x+rr(-20,20),fcy()+rr(-30,20),B.F.h*.6,rr(-1.3,1.3),col,3,300);sfx('skMut');hit(dm*.45,{kind:'sh',col,noCombo:true})})}
    else fx({k:'proj',x0,y0,x1:B.F.x,y1:fcy(),r:10+p.evo*5,col,arc:30,life:280,end:()=>{if(B.over)return;ring(B.F.x,fcy(),5,50+p.evo*20,col,400,1);sfx('skPierce');hit(dm,{kind:'sh',col,noCombo:true});if(T.k==='pet_snake')B.F.weak=B.now+4000}});
    if(T.k==='pet_drake')B.ult=Math.min(100,B.ult+4)})}

/* panduan combo */
const CNM=['TEBAS','BALIK','PUTAR','PENUTUP'];
function comboGuide(){let g=bq('btCg');if(!g){g=document.createElement('div');g.id='btCg';g.innerHTML='<div class="cgp">'+CNM.map((n,i)=>`<i data-i="${i+1}"><b>${i+1}</b><span>${n}</span></i>`).join('')+'</div><div class="cgw"><b></b></div><div class="cgt"></div>';bq('bt').appendChild(g)}
  const step=B.cstep||0,since=B.now-(B.lastEnd||-9e9),open=step&&step<4&&since<560&&since>-800;
  g.querySelectorAll('i').forEach(e=>{const i=+e.dataset.i;e.className=(i<=step&&(open||B.now<B.busy||B.now-(B.cT||0)<900)?'on':'')+(i===step+1&&open?' nx':'')});
  const w=g.querySelector('.cgw b');if(open&&since>=0){w.style.transform=`scaleX(${1-since/560})`;w.parentNode.style.opacity=1}else{w.parentNode.style.opacity=step&&since<0?.5:0;w.style.transform='scaleX(1)'}
  const chainOpen=B.now-(B.finT||-9e9)<700&&B.now>=(B.finT||0);const t=g.querySelector('.cgt');t.textContent=chainOpen?'SKILL SEKARANG: CHAIN +30%':open&&since>=0?'TEKAN SERANG LAGI':'';t.classList.toggle('ch',chainOpen);
  const ex=bq('bcX');if(ex){const m=(1+Math.min(B.combo,200)*.004)*dmgM();ex.textContent=B.combo>1?'+'+Math.round((m-1)*100)+'% DMG':''}}
function tutShow(){let t=bq('btTut');if(!t){t=document.createElement('div');t.id='btTut';bq('bt').appendChild(t)}
  t.innerHTML=`<div class="tb"><h3>[ CARA BERTARUNG ]</h3><ol>
  <li><b>SERANG</b> berturut-turut: Tebas &#10148; Tebas Balik &#10148; Putar &#10148; <b>PENUTUP</b>. Tekan lagi saat bar biru di atas tombol masih jalan.</li>
  <li>Setelah <b>PENUTUP</b>, pakai skill dalam 0,7 detik untuk <b style="color:#ffcc33">SKILL CHAIN</b> (+30% damage).</li>
  <li>Lingkaran merah di lantai = musuh mau menyerang. Tekan <b>HINDAR</b> tepat sebelum kena untuk <b>PERFECT DODGE</b>, yang membuka <b>PARRI</b> selama 2,6 dtk.</li><li>Tekan <b>HINDAR dua kali cepat</b> untuk <b>DASH TEBAS</b>: melesat ke musuh dan menebas. Kalau timing-nya pas saat musuh menyerang, langsung jadi parry.</li><li>Tiga skill berbeda dalam 9 dtk memicu <b>RESONANSI</b>: ledakan damage dan MP kembali.</li><li>Serang beruntun tanpa jeda membangun <b>TEMPO</b> sampai 5 lapis (+5% damage per lapis). Setelah menghindar, serangan balasanmu mendapat <b>BALAS</b> +35%.</li><li>Skill yang dipakai tepat setelah kombo ke-3 memicu <b>WEAVE</b>, dan parry yang berhasil memberi 3 serangan <b>RIPOSTE</b> +20%.</li><li>Saat musuh terhuyung, seranganmu +25% (kombo udara). Tempo penuh membuat serangan ke-4 jadi <b>GERHANA</b> +60%.</li><li>Dua pasif unik atau lebih memicu <b>SINKRONI</b> tiap 12 serangan. Tapi hati-hati: boss bisa <b>mematahkan kombo</b> kalau Tempo-mu tinggi.</li>
  <li>Setiap hit menambah COMBO. COMBO 10/20/30/50 memicu COMBO BURST.</li>
  <li>Bar <b>ULT</b> penuh = Ultimate. Pet menyerang otomatis.</li></ol><button class="btn" id="tutOk">MENGERTI</button></div>`;
  t.classList.add('on');B.paused=true;bq('tutOk').onclick=()=>{t.classList.remove('on');B.paused=false;ST.tut=ST.tut&&typeof ST.tut==='object'?ST.tut:{};ST.tut.bt=1;save();sfx('click')}}

/* bangun ulang bar skill sesuai loadout */
function btSkills(){const L=loadout();bq('btSk').innerHTML=L.map((id,i)=>{const s=BSK.find(x=>x.id===id);return `<button class="bsk t${skTier(id)}" data-s="${s.id}" title="${skName(id)} (${i+1})">${btIcon(s.icon,skTier(id)===2?'#ffcc33':undefined)}<em>${skMP(s)}</em><i class="lv">${SKLV(id)}</i><i class="cd"></i><i class="cdt"></i></button>`}).join('');
  bq('btSk').querySelectorAll('.bsk').forEach(b=>{b.classList.toggle('lock',(ST.pevo||0)<BSK.find(x=>x.id===b.dataset.s).ev);b.addEventListener('pointerdown',e=>{e.preventDefault();useSkill(b.dataset.s)})});
  if(!bq('bHelp')){const h=document.createElement('button');h.id='bHelp';h.textContent='?';bq('btOpt').appendChild(h);h.addEventListener('pointerdown',e=>{e.preventDefault();tutShow()})}
  if(!bq('bcX')){const x=document.createElement('u');x.id='bcX';bq('btCombo').appendChild(x)}}
addEventListener('keydown',e=>{if(!B.on)return;const k=e.key;if('1234'.includes(k)&&k){e.stopImmediatePropagation();const L=loadout();if(L[+k-1])useSkill(L[+k-1])}},true);
const _enter=enterGate;
enterGate=function(g){applyGfx();_enter(g);if(!B.on)return;Object.assign(B,{dom:0,domK:1,willUsed:false,willB:0,finT:-9e9,cstep:0,chain:false,skId:null,fearK:1.3});
  btSkills();petInit();if(!ST.tut||ST.tut.bt===0)later(2000,tutShow)};
const _loop=btLoop;
btLoop=function(ts){if(B.paused&&B.on){B.real=ts;B.raf=requestAnimationFrame(btLoop);return}if(B.on&&!B.over){petTick();comboGuide();const ex=pasV('mana')+((ST.pevo||0)>=4?.3:0);if(ex)ST.mp=Math.min(maxMp(),ST.mp+Math.min(50,ts-B.real)*B.ts/1000*(1+tot('INT')*.03)*ex)}_loop(ts)};
const _auto=autoAI;
autoAI=function(){if(B.over||B.lock||!B.started)return;const L=loadout();if(B.now-(B.finT||-9e9)<700&&B.now>=B.finT){const r=L.find(id=>{const s=BSK.find(x=>x.id===id);return (ST.pevo||0)>=s.ev&&(B.cds[id]||0)<B.now&&ST.mp>=skMP(s)});if(r){useSkill(r);return}}_auto()};
;

/* === script@L4542 === */
/* ===== VIEWS v4: avatar, pet, skill, gerbang, evolusi, pengaturan ===== */
const lvBar=(lv)=>`<div class="lvb">${Array.from({length:10},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}<b>LV ${lv}/10</b></div>`;
const coreN=()=>ST.inv.m_core||0;
function upBox(kind,id,lv,ev,base,label){if(lv>=10)return `<p class="evst" style="color:#46f0a0">Level maksimal. Siap untuk evolusi.</p>`;const c=lvCost(lv,ev,base),ok=ST.gold>=c.gold&&coreN()>=c.core;
  return `<div class="upb"><ul class="evreq">${evoReq(coreN()>=c.core,'Inti Monster x'+c.core+' <em>('+coreN()+')</em>')}${evoReq(ST.gold>=c.gold,'Gold '+fmt(c.gold))}</ul><button class="btn sm" data-up="${kind}" data-id="${id}" ${ok?'':'disabled'}>UPGRADE ${label} &#10148; LV ${lv+1}</button><p class="muted" style="font-size:11px;margin-top:4px">Evolusi terbuka di LV 10. Level reset ke 1 setelah evolusi.</p></div>`}
function doUp(kind,id){const map={w:[ST.wlv,()=>ST.wevo[id]||0,600],s:[ST.slv,()=>EVO_OF(id),400],p:[null,()=>petObj(id).evo,500]}[kind];
  const lv=kind==='p'?ST.pets[id].lv:(map[0][id]||1),c=lvCost(lv,map[1](),map[2]);if(ST.gold<c.gold||coreN()<c.core){sfx('denied');return}
  addGold(-c.gold);ST.inv.m_core-=c.core;if(ST.inv.m_core<=0)delete ST.inv.m_core;if(kind==='p')ST.pets[id].lv++;else map[0][id]=lv+1;sfx('stat');sfx('n_success');
  const nm=kind==='w'?ITEMS[id].n:kind==='s'?SHADOWS[id].n:PETS[id].n[petObj(id).evo];notify('level','UPGRADE BERHASIL',nm+' naik ke LV '+(lv+1)+'.');save();render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-up]');if(b&&!b.disabled){doUp(b.dataset.up,b.dataset.id);const r=b.getBoundingClientRect();burst(r.x+r.width/2,r.y,'#46f0a0',24)}});

/* ---------- EVOLUSI: upgrade dulu ---------- */
function gateRep(h,end,fn){const j=h.indexOf(end);if(j<0)return h;const i=h.lastIndexOf('<ul class="evreq">',j);if(i<0)return h;const e=j+end.length;return h.slice(0,i)+fn(h.slice(i,e))+h.slice(e)}
const _vEvo=VIEWS.evo;
VIEWS.evo=()=>{let h=_vEvo();const wid=ST.eq.weapon;
  if(wid){const ws=ST.wevo[wid]||0,wl=ST.wlv[wid]||1;if(ws<4)h=gateRep(h,'EVOLUSI SENJATA</button>',m=>lvBar(wl)+(wl<10?upBox('w',wid,wl,ws,600,'SENJATA'):m))}
  const k=EVSEL;if(k&&SHADOWS[k]){const se=EVO_OF(k),sl=ST.slv[k]||1;if(se<5)h=gateRep(h,'EVOLUSI KELAM</button>',m=>lvBar(sl)+(sl<10?upBox('s',k,sl,se,400,'KELAM'):m))}
  return h};
const _bEvo=BIND.evo;
BIND.evo=()=>{_bEvo();const Wb=$('#evW'),S=$('#evS');if(Wb){const o=Wb.onclick;Wb.onclick=()=>{ST.wlv[ST.eq.weapon]=1;o()}}if(S){const o=S.onclick;S.onclick=()=>{ST.slv[EVSEL]=1;o()}}};

/* ---------- AVATAR ---------- */
const AVC={hairCol:['#05060a','#2b1a10','#6b6f7a','#e8e8f0','#3a1a5a','#7a0a18','#0a2a5a','#c9a24a'],eye:['auto','#3fb6ff','#b26bff','#ff3355','#ffcc33','#46f0a0','#ffffff'],
  skin:['#f2d8c6','#e6cbb8','#d2a98c','#a97a5a','#7a5238','#c9c9d6'],outfit:['#1e2336','#0d0f16','#2a1240','#3a0a14','#123030','#3a3a46'],aura:['auto','#3fb6ff','#b26bff','#ff3355','#ffcc33','#46f0a0','#ffffff']};
const HAIRS=['Runcing','Kuncir','Pendek','Liar Panjang'];
let AVSEL='weapon';
VIEWS.avatar=()=>{const av=ST.av,sw=(k)=>`<div class="sw">${AVC[k].map(c=>`<button data-av="${k}" data-v="${c}" class="${av[k]===c?'on':''}" style="background:${c==='auto'?'conic-gradient(#3fb6ff,#b26bff,#ffcc33,#3fb6ff)':c}">${c==='auto'?'A':''}</button>`).join('')}</div>`;
  const cnt=SLOTS.filter(([s])=>ST.eq[s]).length;
  return W('AVATAR',`<div class="avw">
   <div class="avst"><div class="avbg"></div><canvas class="avp" data-rig="player" data-front="1" data-rigtap="1"></canvas>${ST.pet&&ST.pets[ST.pet]?`<canvas class="avpet ${PETS[ST.pet].fly?'fly':''}" data-rig="${ST.pet}"></canvas>`:''}
    <div class="avinf"><b>${NOCTIS.escHtml(ST.name)}</b><small>${jobName()} • KT ${fmt(power())}</small><small>${cnt}/12 SLOT TERISI</small></div><div class="avbtn"><button class="btn sm" data-anim="a4">SERANG</button><button class="btn sm" data-anim="skill">SKILL</button><button class="btn sm" data-anim="ult">ULT</button></div></div>
   <div class="avcol">
    <div class="sub">PERLENGKAPAN</div>
    <div class="slots">${SLOTS.map(([s,l,ic])=>{const id=ST.eq[s],it=id&&ITEMS[id];return `<button class="slt ${id?'f':''}" data-slot="${s}" style="--rc:${it?RC[it.r]:'#2a3550'}">${ico(it?it.icon:ic,it?RC[it.r]:'#33405e')}<small>${l}</small>${it?`<b>${it.n}</b>`:'<b class="muted">Kosong</b>'}</button>`}).join('')}</div>
    <div class="sub" style="margin-top:12px">TAMPILAN</div>
    <div class="avopt"><span>Gaya rambut</span><div class="hs">${HAIRS.map((n,i)=>`<button class="btn sm ${av.hair===i?'gold':''}" data-av="hair" data-v="${i}">${n}</button>`).join('')}</div></div>
    <div class="avopt"><span>Warna rambut</span>${sw('hairCol')}</div><div class="avopt"><span>Mata</span>${sw('eye')}</div>
    <div class="avopt"><span>Kulit</span>${sw('skin')}</div><div class="avopt"><span>Pakaian</span>${sw('outfit')}</div><div class="avopt"><span>Aura</span>${sw('aura')}</div>
   </div></div>`)};
BIND.avatar=()=>{document.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{const k=b.dataset.av;ST.av[k]=k==='hair'?+b.dataset.v:b.dataset.v;sfx('click');save();render()});
  document.querySelectorAll('[data-anim]').forEach(b=>b.onclick=()=>{const c=$('.avp');if(c){RIG.act(c,b.dataset.anim);sfx(b.dataset.anim==='ult'?'skSummon':'sl1')}const p=$('.avpet');if(p)RIG.act(p,'atk')});
  document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{sfx('open');slotPick(b.dataset.slot)})};
function slotPick(slot){const base=slot.startsWith('ring')?'ring':slot;const ids=Object.keys(ST.inv).filter(id=>ST.inv[id]>0&&ITEMS[id]&&isGear(id)&&slotFor(id)===base);
  let d=$('#slPick');if(!d){d=document.createElement('div');d.id='slPick';document.body.appendChild(d)}const L=SLOTS.find(x=>x[0]===slot)[1],cu=ST.eq[slot];
  d.innerHTML=`<div class="spb"><h3>[ ${L.toUpperCase()} ]</h3><div class="spl">${ids.length?ids.map(id=>{const it=ITEMS[id],eq=cu===id;const st=Object.entries(it.stats||{}).map(([k,v])=>k+' +'+v).join(' • ');
    return `<button class="spi ${eq?'on':''}" data-pk="${id}" style="--rc:${RC[it.r]}">${ico(it.icon,RC[it.r])}<div><b>${it.n}</b><small><span class="rk rk-${it.r}">${it.r}</span> ${st}</small>${it.eff?`<small style="color:#9fe4ff">${it.eff}</small>`:''}</div><em>${eq?'TERPASANG':'PASANG'}</em></button>`}).join(''):`<p class="muted">Belum punya item untuk slot ini. Beli di TOKO atau dapatkan dari gerbang.</p>`}</div>
    <div class="row" style="gap:8px;margin-top:10px">${cu?'<button class="btn sm red" id="spOff">LEPAS</button>':''}<button class="btn sm" id="spX">TUTUP</button><button class="btn sm gold" id="spShop">KE TOKO</button></div></div>`;
  d.classList.add('on');const close=()=>{d.classList.remove('on');sfx('close')};d.onclick=e=>{if(e.target===d)close()};$('#spX').onclick=close;$('#spShop').onclick=()=>{close();cur='shop';render(true)};
  if($('#spOff'))$('#spOff').onclick=()=>{ST.eq[slot]=null;save();close();render()};
  d.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const id=b.dataset.pk;if(slot.startsWith('ring')){const o=slot==='ring1'?'ring2':'ring1';if(ST.eq[o]===id&&(ST.inv[id]||0)<2)ST.eq[o]=null}ST.eq[slot]=id;sfx('equip');notify('success','EQUIPMENT',ITEMS[id].n+' dipasang.');save();d.classList.remove('on');render()})}

/* ---------- PET ---------- */
let PETSEL=null;
VIEWS.pet=()=>{const ks=Object.keys(PETS);if(!PETSEL||!PETS[PETSEL])PETSEL=ST.pet||ks[0];const k=PETSEL,P=PETS[k],own=!!ST.pets[k],p=petObj(k),N=P.n[p.evo+1];
  const seal=Object.keys(ITEMS).find(i=>ITEMS[i].use&&ITEMS[i].use.pet===k);let act='';
  if(!own)act=`<p class="muted">Pet ini terkunci. Dapatkan <b style="color:#fff">${seal?ITEMS[seal].n:'segel'}</b> di Toko lalu gunakan dari Inventori.</p>${seal&&ST.inv[seal]?`<button class="btn gold" data-useseal="${seal}">GUNAKAN SEGEL</button>`:''}`;
  else{act=`${lvBar(p.lv)}${p.lv<10?upBox('p',k,p.lv,p.evo,500,'PET'):''}`;
    if(N){const c=PET_EVO_COST[p.evo],sh=ST.inv.m_shess||0,awk=ST.inv.m_awk||0,r=[p.lv>=10,sh>=c[0],ST.gold>=c[1],awk>=c[2]];
      act+=`<div class="evcmp" style="margin-top:10px"><div class="evc"><canvas data-rig="${k}" data-evo="${p.evo}"></canvas><b>${P.n[p.evo]}</b></div><div class="evar">&#10148;</div><div class="evc nx"><canvas data-rig="${k}" data-evo="${p.evo+1}"></canvas><b>${N}</b></div></div>
       <ul class="evreq">${evoReq(r[0],'Pet LV 10')}${evoReq(r[1],'Esensi Kelam x'+c[0]+' <em>('+sh+')</em>')}${evoReq(r[2],'Gold '+fmt(c[1]))}${c[2]?evoReq(r[3],'Batu Kebangkitan x'+c[2]):''}</ul><button class="btn gold" id="petEvo" ${r.every(Boolean)?'':'disabled'}>EVOLUSI PET</button>`}
    else act+=`<p class="evst" style="color:#ffcc33">Wujud tertinggi tercapai.</p>`;
    act=`<button class="btn ${ST.pet===k?'gold':''}" id="petSet" style="margin-bottom:10px">${ST.pet===k?'PET AKTIF':'JADIKAN PET AKTIF'}</button>`+act}
  const bon=Object.keys(P.st).map(s=>s+' +'+(own?Math.round(P.st[s]*(1+(p.lv-1)*.1)*(1+p.evo*.6)):P.st[s])).join(' • ');
  return W('PET',`<div class="petpick">${ks.map(x=>`<button class="${x===k?'on':''} ${ST.pets[x]?'':'lk'}" data-pet="${x}" style="--rc:${RC[PETS[x].r]}"><canvas data-rig="${x}" data-evo="${petObj(x).evo}"></canvas><small>${ST.pets[x]?PETS[x].n[petObj(x).evo]:'???'}</small>${ST.pet===x?'<i>AKTIF</i>':''}</button>`).join('')}</div>
  <div class="petmain"><div class="petst ${own?'':'lk'}" style="--pc:${P.col}"><canvas data-rig="${k}" data-evo="${p.evo}" data-rigtap="1"></canvas><span class="rk rk-${P.r}">${P.r}-RANK</span></div>
   <div><h3 style="margin:0">${P.n[p.evo]} <span class="muted" style="font-size:12px">Wujud ${p.evo+1}/4</span></h3><p class="muted" style="font-size:13px;margin:4px 0">${P.eff}</p><p style="font-size:13px">Bonus stat: <b style="color:#46f0a0">${bon}</b></p>
   ${own?`<p style="font-size:13px">Kekuatan pet: <b style="color:#ffe39a">${fmt((()=>{const o=ST.pet;ST.pet=k;const v=petPow();ST.pet=o;return v})())}</b></p>`:''}${act}</div></div>`)};
BIND.pet=()=>{document.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{PETSEL=b.dataset.pet;sfx('click');render()});
  if($('#petSet'))$('#petSet').onclick=()=>{ST.pet=PETSEL;sfx('equip');notify('success','PET AKTIF',PETS[PETSEL].n[petObj(PETSEL).evo]+' akan menemani Anda.');save();render()};
  document.querySelectorAll('[data-useseal]').forEach(b=>b.onclick=()=>{useItem(b.dataset.useseal)});
  if($('#petEvo'))$('#petEvo').onclick=()=>{const k=PETSEL,p=ST.pets[k],c=PET_EVO_COST[p.evo];if(ST.gold<c[1]||!((ST.inv.m_shess||0)>=c[0])||(c[2]&&!((ST.inv.m_awk||0)>=c[2]))){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}ST.inv.m_shess-=c[0];if(ST.inv.m_shess<=0)delete ST.inv.m_shess;addGold(-c[1]);if(c[2]){ST.inv.m_awk-=c[2];if(ST.inv.m_awk<=0)delete ST.inv.m_awk}p.evo++;p.lv=1;save();evoCine(k,{evo:p.evo},PETS[k].n[p.evo],'Wujud '+(p.evo+1),PETS[k].col)}};
const _useItem=useItem;
useItem=function(id){const it=ITEMS[id],u=it&&it.use;if(u&&u.pet){if(!(ST.inv[id]>0))return;if(!ST.pets[u.pet]){ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];ST.pets[u.pet]={lv:1,evo:0};sfx('arise');notify('reward','PET BARU',PETS[u.pet].n[0]+' bergabung.');PETSEL=u.pet;save();render();return}
  confirmBox('PET SUDAH DIMILIKI','Kamu sudah memiliki <b>'+PETS[u.pet].n[0]+'</b>. Ubah <b>'+it.n+'</b> menjadi <b style="color:#ffe39a">5.000 Gold</b>?',()=>{if(!(ST.inv[id]>0))return;ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];addGold(5000);sfx('coin');notify('info','SEGEL DITUKAR','Segel diubah menjadi 5.000 Gold.');PETSEL=u.pet;save();render()},'TUKAR');return}_useItem(id)};

/* ---------- SKILL ---------- */
VIEWS.skill=()=>{const L=loadout();
  const act=BSK.map(s=>{const lv=SKLV(s.id),T=skTier(s.id),lk=(ST.pevo||0)<s.ev,c=skCost(lv),books=ST.inv.m_book||0,ok=ST.gold>=c.gold&&books>=c.book,inL=L.includes(s.id),D=SKD[s.id];
    return `<div class="skc t${T} ${lk?'locked':''}"><div class="sic">${ico(s.icon,T===2?'#ffcc33':T?'#b26bff':'#3fb6ff')}</div><div class="skb"><b>${D.nm[T]}</b> <span class="sktier">${['I','II','MAX'][T]}</span>
      <div class="muted" style="font-size:11px">Lv.${lv}/10 • MP ${skMP(s)} • CD ${(skCD(s)/1000).toFixed(1)}s • DMG x${skMul(s.id).toFixed(2)}</div><p style="font-size:12px;margin:3px 0">${D.d}</p>
      <p class="muted" style="font-size:11px">Efek: <b style="color:#e8f6ff">${D.t[T]}</b>${T<2?` &#10148; ${T?'Lv10':'Lv5'}: <span style="color:#ffcc33">${D.t[T+1]}</span>`:''}</p>
      ${lk?`<p style="color:#ff4d6a;font-size:12px">Butuh evolusi ${PEVO[s.ev].n}</p>`:`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${lv<10?`<button class="btn sm" data-skup="${s.id}" ${ok?'':'disabled'}>UPGRADE • ${fmt(c.gold)}G • Kitab x${c.book}</button>`:'<span class="sktier">MAX</span>'}<button class="btn sm ${inL?'gold':''}" data-ld="${s.id}">${inL?'DI SLOT '+(L.indexOf(s.id)+1):'PASANG'}</button></div>`}</div></div>`}).join('');
  const ps=PAS.map(p=>{const st=pas(p.id),can=ST.lv>=p.lv,c=PAS_COST[st],books=ST.inv.m_book||0;let b='';
    if(!st)b=`<button class="btn sm" data-pas="${p.id}" ${can?'':'disabled'}>${can?'PELAJARI':'LV '+p.lv}</button>`;else if(st<3){const ok=books>=c[0]&&ST.gold>=c[1]&&(ST.inv.m_awk||0)>=c[2];b=`<button class="btn sm gold" data-pas="${p.id}" ${ok?'':'disabled'}>EVOLUSI • Kitab x${c[0]} • ${fmt(c[1])}G${c[2]?' • Batu Kebangkitan':''}</button>`}
    return `<div class="skc ps${st}"><div class="sic">${ico(p.icon,['#55627a','#3fb6ff','#b26bff','#ffcc33'][st])}</div><div class="skb"><b>${p.n[Math.max(0,st-1)]}</b> <span class="sktier">${st?'TAHAP '+st:'TERKUNCI'}</span><div class="pstg">${p.n.map((n,i)=>`<i class="${i<st?'on':''}">${n}</i>`).join('')}</div>
      <p style="font-size:12px;margin:3px 0">${p.d[Math.max(0,st-1)]}</p>${st&&st<3?`<p class="muted" style="font-size:11px">Berikutnya: <span style="color:#ffcc33">${p.d[st]}</span></p>`:''}<div style="margin-top:6px">${b}</div></div></div>`}).join('');
  return W('SKILL',`<p class="muted" style="font-size:13px;margin-bottom:8px">Kitab Skill: <b style="color:#fff">${ST.inv.m_book||0}</b> • Gold: <b style="color:#ffcc33">${fmt(ST.gold)}</b>. Skill aktif di-upgrade (Lv5 = Tier II, Lv10 = MAX dengan efek baru). Skill pasif berevolusi.</p>
   <div class="sub">SLOT BATTLE (4)</div><div class="ldo">${[0,1,2,3].map(i=>{const id=L[i],s=id&&BSK.find(x=>x.id===id);return `<div class="lds">${s?ico(s.icon,skTier(id)===2?'#ffcc33':'#3fb6ff'):''}<small>${i+1}. ${s?skName(id):'Kosong'}</small></div>`}).join('')}</div>
   <div class="sub" style="margin-top:12px">SKILL AKTIF</div><div class="stag">${act}</div><div class="sub" style="margin-top:12px">SKILL PASIF</div><div class="stag">${ps}</div>`)};
BIND.skill=()=>{document.querySelectorAll('[data-skup]').forEach(b=>b.onclick=()=>{const id=b.dataset.skup,lv=SKLV(id),c=skCost(lv);if(ST.gold<c.gold||!((ST.inv.m_book||0)>=c.book)){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}addGold(-c.gold);ST.inv.m_book-=c.book;if(ST.inv.m_book<=0)delete ST.inv.m_book;ST.sklv[id]=lv+1;const T0=skTier(id);
    sfx('stat');if(lv+1===5||lv+1===10){sfx('evoBurst');notify('level','SKILL BEREVOLUSI',SKD[id].nm[lv+1===10?2:1]+' terbuka. Efek baru: '+SKD[id].t[lv+1===10?2:1]+'.');shake(null,true)}else notify('success','SKILL UPGRADE',skName(id)+' naik ke Lv.'+(lv+1)+'.');
    const r=b.getBoundingClientRect();burst(r.x+r.width/2,r.y,'#b26bff',30);save();render()});
  document.querySelectorAll('[data-ld]').forEach(b=>b.onclick=()=>{const id=b.dataset.ld;let L=loadout().slice();if(L.includes(id))L=L.filter(x=>x!==id);else{if(L.length>=4)L.shift();L.push(id)}ST.loadout=L;sfx('equip');save();render()});
  document.querySelectorAll('[data-pas]').forEach(b=>b.onclick=()=>{const id=b.dataset.pas,st=pas(id),p=PAS.find(x=>x.id===id);if(st){const c=PAS_COST[st];if(ST.gold<c[1]||!((ST.inv.m_book||0)>=c[0])||(c[2]&&!((ST.inv.m_awk||0)>=c[2]))){sfx('denied');notify('error','TIDAK CUKUP','Gold atau bahan sudah berubah.');return}ST.inv.m_book-=c[0];if(ST.inv.m_book<=0)delete ST.inv.m_book;addGold(-c[1]);if(c[2]){ST.inv.m_awk-=c[2];if(ST.inv.m_awk<=0)delete ST.inv.m_awk}}
    ST.pas[id]=st+1;save();if(st)evoCine('player',{evo:ST.pevo||0},p.n[st],'Skill pasif tahap '+(st+1),['','#3fb6ff','#b26bff','#ffcc33'][st+1]);else{sfx('n_quest');notify('quest','SKILL PASIF',p.n[0]+' dipelajari.');render()}})};

/* ---------- GERBANG ---------- */
const GREC=[400,900,1600,2600,3900,5600,7800];
VIEWS.gate=()=>{const pw=power();return W('GERBANG DUNGEON',`<p class="muted" style="margin-bottom:10px;font-size:13px">Kekuatan tempur Anda: <b style="color:#ffe39a">${fmt(pw)}</b> • Kunci: <b style="color:#fff">${ST.key}</b> • Mayat: <b style="color:#fff">${ST.corpses}</b></p>
  <div class="gates2 stag">${GATES.map((g,i)=>{const _gOpen=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isGateUnlocked(i):ST.lv>=g.lv;const lock=!_gOpen,clr=!!ST.fclear[i],bst=ST.best[i],rec=GREC[i],risk=pw>=rec*1.2?['AMAN','#46f0a0']:pw>=rec*.8?['SEIMBANG','#ffcc33']:['BERBAHAYA','#ff4d6a'];
    const drops=['m_core','m_ess',i>=1?'m_shess':null,i>=2?'m_book':null,i>=4?'m_awk':null].filter(Boolean);
    return `<div class="g2 ${lock?'lock':''} ${clr?'clr':''}" style="--gc:${g.c}"><div class="g2p"><div class="vort"></div><div class="vort v2"></div><canvas data-rig="${FOES[i]}" data-flip="1"></canvas>${lock?`<div class="g2l">TERKUNCI</div>`:''}</div>
     <div class="g2i"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="rk" style="color:${g.c};border-color:${g.c}">${g.r==='R'?'MERAH':g.r+'-RANK'}</span>${clr?'<span class="bdg">DIBERSIHKAN</span>':'<span class="bdg nw">BONUS PERTAMA +'+(150+i*60)+' GEM</span>'}${bst?`<span class="bdg gr">${bst}</span>`:''}</div>
      <b>${g.n}</b><small class="muted">Bos: ${g.boss}</small><small>Rekomendasi KT <b>${fmt(rec)}</b> • <b style="color:${risk[1]}">${risk[0]}</b></small>${lock&&window.NOCTIS&&NOCTIS.prog?`<div class="greq">${NOCTIS.prog.getGateReqs(i).map(r=>`<div class="${r.done?'ok':''}">${r.done?'✓':'○'} ${r.label}</div>`).join('')}</div>`:''}
      <div class="g2r"><span>${ico('gold','#ffcc33')}${fmt(g.g)}</span><span>${ico('bolt','#46f0a0')}${g.x}</span>${drops.map(d=>`<span title="${ITEMS[d].n}">${ico(ITEMS[d].icon,RC[ITEMS[d].r])}</span>`).join('')}</div>
      <button class="btn sm ${g.r==='S'?'gold':g.r==='R'?'red':''}" data-g="${i}" ${lock?'disabled':''}>${lock?'🔒 SYARAT BELUM LENGKAP':'MASUK GERBANG'}</button></div></div>`}).join('')}</div>`)};
BIND.gate=()=>document.querySelectorAll('#main [data-g]').forEach(b=>b.onclick=()=>{const _gi=+b.dataset.g,g=GATES[_gi];const _ok=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isGateUnlocked(_gi):true;if(!_ok||ST.hp<20||busy){enterGate(g);return}
  const d=document.createElement('div');d.className='gwarp';d.style.setProperty('--gc',g.c);d.innerHTML=`<div class="gw1"></div><div class="gw2"></div><b>${g.n.toUpperCase()}</b>`;document.body.appendChild(d);sfx('suck');sfx('gong');shake(null,true);
  setTimeout(()=>{enterGate(g);setTimeout(()=>d.remove(),400);d.classList.add('out')},1100)});

/* ---------- PENGATURAN ---------- */
const _vSet=VIEWS.set;
VIEWS.set=()=>{const s=ST.set,tg=(k,on)=>`<button class="tg tg2 ${on?'on':''}" data-k2="${k}"></button>`;let h=_vSet();
  const gx=`<div class="sub" style="margin-top:14px">GRAFIK</div>
  <div class="setrow"><span>Kualitas grafik<br><small class="muted gfxDesc" style="font-size:10px">${(GFXP[s.gfx]||GFXP.med).desc}</small></span><div class="seg">${[['low','RENDAH'],['med','SEDANG'],['high','TINGGI'],['ultra','ULTRA']].map(([k,n])=>`<button class="${s.gfx===k?'on':''}" data-gfx="${k}">${n}</button>`).join('')}</div></div>
  <div class="setrow"><span>Batasi 30 FPS (hemat baterai)</span>${tg('fps30',s.fps30)}</div>
  <div class="setrow"><span>Transisi instan (tanpa animasi menu)</span>${tg('instantUi',s.instantUi)}</div>
  <div class="setrow"><span>Angka damage</span>${tg('dmgNum',s.dmgNum)}</div>
  <div class="setrow"><span>Getar HP saat terkena hit</span>${tg('vib',s.vib)}</div>
  <div class="setrow"><span>Intensitas guncang <b class="muted" id="vK">${Math.round(s.shakeK*100)}%</b></span><input type="range" min="0" max="200" value="${s.shakeK*100}" id="rK"></div>
  <div class="setrow"><span>Tampilkan FPS</span>${tg('showFps',s.showFps)}</div>
  <div class="setrow"><span>Tutorial battle</span><button class="btn sm" id="tutR">ULANGI TUTORIAL</button></div>`;
  const i=h.lastIndexOf('<div class="sub" style="margin-top:14px">AKUN</div>');return i>0?h.slice(0,i)+gx+h.slice(i):h+gx};
const _bSet=BIND.set;
BIND.set=()=>{_bSet();document.querySelectorAll('[data-k2]').forEach(b=>b.onclick=()=>{const k=b.dataset.k2;ST.set[k]=!ST.set[k];sfx('click');applyGfx();fpsMeter();save();b.classList.toggle('on')});
  document.querySelectorAll('[data-gfx]').forEach(b=>b.onclick=()=>{ST.set.gfx=b.dataset.gfx;applyGfx();sfx('click');save();notify('info','GRAFIK','Kualitas diatur ke '+b.textContent+'.');render()});
  $('#rK').oninput=e=>{ST.set.shakeK=e.target.value/100;$('#vK').textContent=e.target.value+'%';save()};$('#tutR').onclick=()=>{ST.tut={bt:0};ST.tut6=1;save();notify('info','TUTORIAL','Tutorial Oracle dan panduan battle akan diulang.')}};
function fpsMeter(){let e=$('#fpsM');if(!ST.set.showFps){if(e)e.remove();return}if(e)return;e=document.createElement('div');e.id='fpsM';document.body.appendChild(e);let n=0,t=performance.now();const f=x=>{if(!$('#fpsM'))return;n++;if(x-t>=1000){e.textContent=n+' FPS';n=0;t=x}requestAnimationFrame(f)};requestAnimationFrame(f)}
applyGfx();fpsMeter();
;

/* === script@L4673 === */
/* ===== v6: cerita, job, menara, raid, gelar, set, save ===== */
Object.assign(FD,{
  sh_igris:{hp:12000,atk:44,sz:1.02,moves:[['melee',3],['multi',3],['wave',1]],hitS:'eClub',waveS:'eSlam',roarS:'eRoar',col:'#ff3355'},
  sh_iron:{hp:9000,atk:38,sz:1.08,moves:[['melee',3],['wave',2],['roar',1]],hitS:'eSlam',waveS:'eSlam',roarS:'eRoar',col:'#9fb4c8'},
  sh_tusk:{hp:13000,atk:46,sz:1.1,moves:[['proj',3],['bolt',2],['melee',1]],hitS:'eFire',boltS:'eBolt',projS:'eFire',projHit:'eFire',col:'#c99bff',pcol:'#c99bff'},
  sh_beru:{hp:30000,atk:70,sz:1.05,moves:[['multi',4],['melee',2],['proj',1],['roar',1]],hitS:'eScreech',projS:'eSpit',projHit:'eAcid',roarS:'eScreech',col:'#d0a6ff',pcol:'#d0a6ff'}});
const TNAME={goblin:'Goblin',wolf:'Serigala Besi',kasaka:'Vipera',orc:'Orc Bertaring',baran:'Barzul',frost:'Raksasa Es',antqueen:'Ratu Kawanan',sh_igris:'Vargo',sh_iron:'Ksatria Baja',sh_tusk:'Gorrak',sh_beru:'Rakshi'};

/* ---------- JOB ---------- */
const JOBP=[
  {perk:['Tidak ada bonus. Penjaga baru tanpa job.'],how:'Status awal.'},
  {perk:['Semua stat +3','EXP dari gerbang +10%','Membuka skill Hujan Belati dan Kilat Perak','Mantel Hunter dan belati ganda'],how:'Level 3, bersihkan 1 gerbang, dan selesaikan Bab 1 cerita (Suar di Bawah Stasiun).'},
  {perk:['Semua stat +7','Membuka Panggil Kelam dalam battle','Peluang ekstraksi BANGKIT +10%','Membuka Kekuasaan Pewaris dan Pertukaran Kelam'],how:'Level 8 dan selesaikan Misi Ganti Job (Bab 4): kalahkan Vargo Sang Ksatria Merah.'},
  {perk:['Semua stat +12','Damage prajurit kelam +25%','Ultimate Pasukan Kelam','Membuka Wilayah Pewaris'],how:'Level 15 dan selesaikan Bab 6 (Gerbang Karmin).'},
  {perk:['Semua stat +20','Semua damage +15%','Regenerasi MP battle +30%','Membuka Ketakutan Naga dan Ultimate Kerajaan Kelam'],how:'Level 25 dan tamatkan Bab 8 (Raja Serangga).'}];
PEVO[1].story=1;PEVO[2].story=4;PEVO[3].story=6;PEVO[4].story=8;
const storyDone=n=>Math.max((ST.prog&&ST.prog.chapterClear)||0,(ST.story||0))>=n;
function extraDmg(){const pv=ST.pevo||0;return (pv>=4?1.15:1)*setDmg()}

/* ---------- SET ---------- */
const SETS=[
  {id:'night',n:'Set Pemburu Malam',col:'#7fd3ff',items:['h_hood','g_leather','f_boot','a_leather'],b:{2:{AGI:3},4:{AGI:6,PER:4}},dmg:{4:.05},e4:'Damage +5%. Aura biru es.'},
  {id:'red',n:'Set Ksatria Merah',col:'#ff3355',items:['w_knight','g_gaunt','c_red','a_hunter'],b:{2:{STR:6},4:{STR:12,VIT:8}},dmg:{4:.1},e4:'Damage +10%. Aura merah darah.'},
  {id:'demon',n:'Set Raja Iblis',col:'#ff6a3a',items:['w_baruka','o_baruka','h_horn','e_blood'],b:{2:{STR:8,AGI:8},4:{STR:16,AGI:16,PER:6}},dmg:{4:.15},e4:'Damage +15%. Aura api neraka.'},
  {id:'frost',n:'Set Raja Es',col:'#bfeaff',items:['c_frost','e_cry','fc_rune','r_mana'],b:{2:{INT:8},4:{INT:16,VIT:8}},dmg:{4:.1},e4:'Damage +10%. Aura beku.'},
  {id:'monarch',n:'Set Pewaris Malam',col:'#ffcc33',items:['w_kamish','o_fang','h_crown','a_monarch','c_void'],b:{2:{STR:5,AGI:5,VIT:5,INT:5,PER:5},4:{STR:10,AGI:10,VIT:10,INT:10,PER:10},5:{STR:18,AGI:18,VIT:18,INT:18,PER:18}},dmg:{4:.2,5:.3},e4:'4: Damage +20%. 5: Damage +30%, aura emas sang Pewaris.'}];
const setOf=id=>SETS.find(s=>s.items.includes(id));
const setCnt=s=>s.items.filter(id=>isEq(id)).length;
function setB(k){let v=0;for(const s of SETS){const n=setCnt(s);let tb=0;for(const t in s.b)if(n>=+t)tb=+t;if(tb)v+=s.b[tb][k]||0}return v}
function setDmg(){let m=1;for(const s of SETS){const n=setCnt(s);let best=0;for(const t in s.dmg)if(n>=+t)best=Math.max(best,s.dmg[t]);m*=1+best}return m}
const _pDef=RIG.DEFS.player;
RIG.DEFS.player=function(o){const D=_pDef(o);if(typeof ST==='undefined')return D;for(const s of SETS){const n=setCnt(s);if(n>=4){D.pal=Object.assign({},D.pal,{rim:s.col});D.fx=D.fx||'aura';D.bloom=(D.bloom||14)+8;if(s.id==='monarch'&&n>=5){D.capeRim='#ffcc33';D.core='#ffcc33';D.acc=Object.assign({},D.acc,{crown:D.acc&&D.acc.crown||'#ffcc33'})}}}return D};

/* ---------- GELAR / PENCAPAIAN ---------- */
const SS=()=>ST.stats||(ST.stats={maxCombo:0,perfect:0,dmgMax:0,kills:0});
const ownSh=()=>Object.values(ST.shadows).reduce((a,b)=>a+b,0);
const ACH=[
  {id:'weak',n:'Si Pemula',d:'Gelar awal setiap Hunter.',c:()=>1,m:1,b:{},gem:0},
  {id:'clr1',n:'Hunter Pemula',d:'Bersihkan 1 gerbang.',c:()=>ST.clears,m:1,b:{VIT:2},gem:100},
  {id:'wolf',n:'Pemburu Serigala',d:'Kalahkan Serigala Besi.',c:()=>ST.fclear[1]?1:0,m:1,b:{AGI:3},gem:150},
  {id:'clr10',n:'Pembersih Gerbang',d:'Bersihkan 10 gerbang.',c:()=>ST.clears,m:10,b:{STR:3,VIT:3},gem:200},
  {id:'combo50',n:'Tangan Tak Terlihat',d:'Capai 50 combo.',c:()=>SS().maxCombo,m:50,b:{AGI:5},gem:200},
  {id:'perf10',n:'Penari Kelam',d:'Lakukan 10 perfect dodge.',c:()=>SS().perfect,m:10,b:{AGI:3,PER:3},gem:200},
  {id:'job',n:'Pemanggil Senja Tersembunyi',d:'Selesaikan Misi Ganti Job.',c:()=>storyDone(4)?1:0,m:1,b:{INT:6},gem:300},
  {id:'baran',n:'Pembunuh Raja Iblis',d:'Kalahkan Barzul di Kastil Iblis.',c:()=>ST.fclear[4]?1:0,m:1,b:{STR:6,INT:4},gem:300},
  {id:'red',n:'Penyintas Gerbang Karmin',d:'Bersihkan Gerbang Karmin.',c:()=>ST.fclear[5]?1:0,m:1,b:{VIT:8},gem:300},
  {id:'army',n:'Komandan Pasukan',d:'Miliki 5 prajurit kelam.',c:ownSh,m:5,b:{INT:5},gem:250},
  {id:'pets',n:'Penjinak Monster',d:'Miliki 3 pet.',c:()=>Object.keys(ST.pets).length,m:3,b:{PER:5},gem:250},
  {id:'combo150',n:'Badai Belati',d:'Capai 150 combo.',c:()=>SS().maxCombo,m:150,b:{AGI:10},gem:400},
  {id:'perf50',n:'Tak Tersentuh',d:'Lakukan 50 perfect dodge.',c:()=>SS().perfect,m:50,b:{AGI:8,VIT:4},gem:400},
  {id:'tw10',n:'Pendaki Menara',d:'Capai lantai 10 Menara Ujian.',c:()=>ST.tower||0,m:10,b:{STR:4},gem:300},
  {id:'tw50',n:'Pewaris Menara',d:'Capai lantai 50 Menara Ujian.',c:()=>ST.tower||0,m:50,b:{STR:10,VIT:6},gem:800},
  {id:'tw100',n:'Yang Melampaui Batas',d:'Taklukkan lantai 100.',c:()=>ST.tower||0,m:100,b:{STR:20,AGI:20,VIT:20,INT:20,PER:20},gem:3000},
  {id:'raid',n:'Pemburu Raid',d:'Beri 1.000.000 damage di raid.',c:()=>ST.raid?ST.raid.best:0,m:1e6,b:{STR:8,PER:6},gem:500},
  {id:'jeju',n:'Pahlawan Karang Kabut',d:'Bersihkan Pulau Karang Kabut.',c:()=>ST.fclear[6]?1:0,m:1,b:{STR:10,AGI:10},gem:600},
  {id:'heir',n:'Pewaris Malam',d:'Pakai 5 bagian Set Pewaris Malam.',c:()=>setCnt(SETS[4]),m:5,b:{INT:12,STR:12},gem:1000},
  {id:'monarch',n:'Sang Pewaris Malam',d:'Tamatkan semua bab cerita.',c:()=>ST.story||0,m:8,b:{STR:15,AGI:15,VIT:15,INT:15,PER:15},gem:2000}];
const achOk=a=>a.c()>=a.m;
const TT=()=>Array.isArray(ST.titles)?ST.titles:(ST.title?[ST.title]:[]);
function titleB(k){let n=0;for(const id of TT()){const a=ACH.find(x=>x.id===id);n+=a&&a.b[k]||0}return n}
title=function(){const n=TT().map(id=>(ACH.find(x=>x.id===id)||{}).n).filter(Boolean);return n.length?n.join(' • '):'Si Pemula'};
const _bonus=bonus;bonus=function(k){return _bonus(k)+titleB(k)+setB(k)};
function achCheck(){ST.achSeen=ST.achSeen||{};for(const a of ACH)if(!ST.achSeen[a.id]&&achOk(a)){ST.achSeen[a.id]=1;if(a.id!=='weak'){sfx('n_level');notify('level','GELAR BARU','Pencapaian: '+a.n+'. Klaim hadiahnya di menu GELAR.')}save()}}
const _render=render;render=function(a){_render(a);try{achCheck()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};

/* ---------- MODE BATTLE (cerita / menara / raid) ---------- */
function startMode(g){g.c=g.c||'#b46bff';g.g=g.g||0;g.x=g.x||0;enterGate(g)}
function trackBattle(){const s=SS();s.maxCombo=Math.max(s.maxCombo,B.maxCombo);s.perfect+=B.perfect;s.dmgMax=Math.max(s.dmgMax,B.dealt);s.kills++;save()}
const _showRes=showResults;
showResults=function(){trackBattle();if(B.g&&B.g.mode)return modeResults();_showRes()};
function gradeNow(){const sc=100-(B.taken/maxHp())*45-Math.max(0,B.time-45)*.5+Math.min(B.maxCombo,120)*.25+B.perfect*4;return sc>=95?'S':sc>=75?'A':sc>=55?'B':'C'}
function giveL(list){const L=[];for(const [k,v] of list){if(!v)continue;if(k==='gold'){addGold(v);L.push({ic:'gold',n:'Gold',v:'+'+fmt(v),c:'#ffcc33',r:'S'})}else if(k==='gem'){addGem(v);L.push({ic:'gem',n:'Gem',v:'+'+fmt(v),c:'#7fd3ff',r:'A'})}
  else if(k==='exp'){L.push({ic:'bolt',n:'EXP',v:'+'+fmt(v),c:'#46f0a0',r:'B',exp:v})}else{addItem(k,v);const it=ITEMS[k];L.push({ic:it.icon,n:it.n,v:'x'+v,c:RC[it.r],r:it.r})}}return L}
function modeResults(){const g=B.g,grade=B.F.hp<=0?gradeNow():'—',out=g.onWin?g.onWin(grade):{L:[],title:'SELESAI'};const gc={S:'#ffcc33',A:'#b46bff',B:'#4fc3ff',C:'#a8b3c7'}[grade]||'#ff4d6a';
  const ex=out.L.find(x=>x.exp);if(ex)addExp(ex.exp);save();
  const r=bq('btRes');r.innerHTML=`<div class="win" style="position:relative"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>${out.title}</span></div>
   <div class="grade" id="rG" style="color:${gc};text-shadow:0 0 20px ${gc},0 0 50px ${gc}">${grade}</div><p class="orb" style="font-size:14px;margin-bottom:4px">${g.n}</p>
   <div class="rstats"><span>Waktu</span><b>${B.time.toFixed(1)} dtk</b><span>Combo Maks</span><b>${B.maxCombo}</b><span>Total Damage</span><b style="color:#ffcc33">${fmt(B.dealt)}</b><span>Perfect Dodge</span><b>${B.perfect}</b></div>
   ${out.extra||''}<div class="loot">${out.L.map(x=>`<div class="lt" style="--rc:${x.c}">${ico(x.ic,x.c,'#fff')}<b>${x.n}</b><em>${x.v}</em></div>`).join('')||'<p class="muted" style="grid-column:1/-1;text-align:center">Tidak ada hadiah tambahan.</p>'}</div>
   <div class="rbtns">${out.next?`<button class="btn gold" id="rNx">${out.nextT}</button>`:''}<button class="btn" id="rBack">LANJUT</button></div></div>`;
  r.classList.add('on');setTimeout(()=>{bq('rG').classList.add('on');sfx('stamp',grade==='—'?'C':grade);quake(8)},500);
  r.querySelectorAll('.lt').forEach((e,i)=>setTimeout(()=>{e.classList.add('on');sfx('loot',out.L[i].r)},900+i*190));
  bq('rBack').onclick=()=>{closeBattle();out.after&&setTimeout(out.after,450)};if(out.next)bq('rNx').onclick=()=>{closeBattle();setTimeout(out.next,700)}}

/* ---------- CERITA ---------- */
const CH=[
 {n:'Bab 1 • Raja Goblin Kutukan',lv:1,fk:'goblin',boss:'Raja Goblin Kutukan',gi:0,hpK:1.35,rw:[['gold',3000],['gem',200],['m_core',5],['exp',60]],
  a:[['NARASI',null,'Pemukiman goblin di bawah stasiun lama. Anak-anak goblin menggigil dekat api kecil yang dicuri.'],['KANG DO-YUN','player','Aku datang mengambil Nyala Pertama.'],['RAJA GOBLIN','goblin','Kaumku sekarat. Aku hanya menunda kematian mereka.']],
  b:[['ORACLE','sys','Nyala #1 dan Embun Fajar #1 didapat. Evolusi Penjaga Suar terbuka.'],['KANG DO-YUN','player','Satu kunci... bukan, satu nyala telah kembali.']]},
 {n:'Bab 2 • Lorong yang Bernapas',lv:2,fk:'wolf',boss:'Penjaga Ambang',gi:1,hpK:1.25,rw:[['gold',5000],['gem',250],['m_core',6],['p_hp2',2],['exp',90]],
  a:[['NARASI',null,'Terowongan bawah tanah bergetar teratur seperti paru-paru raksasa.'],['ORACLE','sys','Waspadai arah embusan debu. Gunakan tombol zona KIRI / TENGAH / KANAN.'],['PENJAGA AMBANG','wolf','Kau mendengar napas di batu... bukan?']],
  b:[['ORACLE','sys','Nyala #2 dan Embun Fajar #2 didapat. Ingatan masa kecilmu tentang musim panas mulai memudar.'],['KANG DO-YUN','player','Ia menjaga pintu agar tidak retak dari luar.']]},
 {n:'Bab 3 • Sumur Ingatan',lv:4,fk:'kasaka',boss:'Vipera Ingatan',gi:2,hpK:1.3,rw:[['gold',8000],['gem',350],['m_book',2],['w_kasaka',1],['exp',140]],
  a:[['ORACLE','sys','Racun ini memunculkan ilusi orang terdekatmu. Pecahkan ilusi untuk mematahkan perisai boss.'],['ILUSI SEO-AH',null,'Kenapa kau baru datang sekarang, Kak?'],['KANG DO-YUN','player','Diam... itu bukan Seo-ah!']],
  b:[['KANG DO-YUN','player','Buku Resep Tujuh Bahan! Bahan ketujuh... Embun Fajar?'],['MORGATH','morgrath','Hiduplah dengan rasa takut sampai kau mengerti siapa yang kau beri makan.'],['ORACLE','sys','Nyala #3 didapat. Ujian Rank B membuka akses medis Seo-ah.']]},
 {n:'Bab 4 • Takhta Merah Vargo',lv:8,fk:'sh_igris',boss:'Vargo, Ksatria Terakhir',gi:3,hpK:1.25,job:1,rw:[['gold',15000],['gem',500],['m_awk',1],['m_shess',3],['exp',250]],
  a:[['VARGO','sh_igris','Di ruang ini tidak ada bayangan dan tidak ada trik. Angkat pedangmu.'],['KANG DO-YUN','player','Ajari aku berdiri tanpa bersembunyi!']],
  b:[['VARGO','sh_igris','Cukup. Ingat namaku saat kau memanggilku.'],['ORACLE','sys','Nyala #4 didapat. Evolusi Pemanggil Senja terbuka.']]},
 {n:'Bab 5 • Menara yang Tidak Punya Puncak',lv:10,fk:'baran',boss:'Barzul dan Menara Abu',gi:4,hpK:1.3,rw:[['gold',22000],['gem',600],['m_book',3],['r_demon',1],['exp',320]],
  a:[['BARZUL','baran','Ini bukan gerbang. Ini adalah Menara yang kau bantu bangun kembali!'],['ORACLE','sys','Platform runtuh bertahap. Pindahlah ke zona yang masih menyala!']],
  b:[['BARZUL','baran','Api yang aku tahan kini jatuh ke tanganmu.'],['ORACLE','sys','Nyala #5 dan Embun Fajar #5 didapat.']]},
 {n:'Bab 6 • Regu yang Terkubur',lv:12,fk:'frost',boss:'Raksasa Es & Regu Terkubur',gi:5,hpK:1.35,rw:[['gold',30000],['gem',750],['m_awk',1],['c_frost',1],['exp',400]],
  a:[['NARASI',null,'Badai salju membekukan tiga hunter Asosiasi hidup-hidup.'],['ORACLE','sys','Pecahkan Kristal Es untuk melemahkan boss, atau cairkan Hunter Beku untuk bantuan HP!']],
  b:[['MORGATH','morgrath','Dua nyala lagi, Penjaga. Kau hampir lupa warna suara adikmu, bukan?'],['ORACLE','sys','Nyala #6 didapat. Evolusi Panglima Malam terbuka.']]},
 {n:'Bab 7 • Nyala di Bawah Karang',lv:15,fk:'antqueen',boss:'Ratu Kawanan',gi:6,hpK:1.4,rw:[['gold',45000],['gem',950],['m_book',4],['m_shess',5],['exp',550]],
  a:[['YOON SO-RA',null,'Do-yun! Kawanan menjaga lubang laut agar tidak terbuka!'],['ORACLE','sys','Tutup 3 Lubang Sarang sebelum arena dipenuhi kawanan!']],
  b:[['KANG DO-YUN','player','Nyala ketujuh lengkap... tapi kenapa langit tidak menjadi terang?'],['ORACLE','sys','Nyala #7 dan Embun Fajar #7 didapat.']]},
 {n:'Bab 8 • Pembuka Gerbang',lv:15,fk:'oraclesil',boss:'Suar Malam Terbuka',gi:6,hpK:1,rw:[['gold',80000],['gem',2000],['m_awk',2],['exp',900]],
  a:[['ORACLE','sys','Seluruh nyala telah kembali. Terima kasih, Pembuka Gerbang.']],
  b:[['MORGATH','morgrath','Sekarang kau mengerti. Para monster itu bukan pencuri—mereka penjaga.'],['KANG DO-YUN','player','Aku yang membukanya. Aku yang akan menutupnya.'],['ORACLE','sys','Evolusi Pewaris Malam & MENARA FAJAR terbuka!']]}
];

function dialog(lines,done){const nm=x=>String(x).replace(/kang do-?yun|do-yun/gi,()=>String(ST.name||'PLAYER').replace(/[<>&]/g,''));lines=lines.map(([w,r,t])=>[nm(w),r,nm(t)]);let d=$('#dlg');if(!d){d=document.createElement('div');d.id='dlg';document.body.appendChild(d)}let i=-1,typing=null;BG.mode='calm';
  const show=()=>{i++;if(i>=lines.length){d.classList.remove('on');done&&done();return}const [who,rig,t]=lines[i];const sys=rig==='sys';
    d.className='on'+(sys?' sys':'')+(rig==='player'?' me':'');d.innerHTML=`<div class="dbx">${rig&&!sys?`<canvas class="dpt" data-rig="${rig}" ${rig==='player'?'':'data-flip="1"'}></canvas>`:''}<div class="dtx"><b>${sys?'[ ORACLE ]':who}</b><p></p><small>ketuk untuk lanjut</small></div></div><button class="dsk">LEWATI</button>`;
    if(rig&&!sys)RIG.scan(d);sfx(sys?'n_info':'click');const p=d.querySelector('p');let k=0;clearInterval(typing);typing=setInterval(()=>{k++;p.textContent=t.slice(0,k);if(k>=t.length){clearInterval(typing);typing=null}},22);
    d.querySelector('.dsk').onclick=e=>{e.stopPropagation();clearInterval(typing);d.classList.remove('on');done&&done()}};
  d.onclick=()=>{if(typing){clearInterval(typing);typing=null;d.querySelector('p').textContent=lines[i][2];return}show()};show()}
function playChapter(i){const c=CH[i];if(window.NOCTIS&&NOCTIS.prog){const _cr=NOCTIS.prog.isChapterUnlocked(i+1);if(!_cr.ok){notify('error','BAB TERKUNCI',_cr.why);sfx('denied');return}}if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  dialog(c.a,()=>startMode({mode:'story',n:c.n,boss:c.boss,r:'A',lv:c.lv,gi:c.gi,fk:c.fk,hpK:c.hpK||1,atkK:c.atkK||1,c:FD[c.fk].col,
    onWin(grade){const first=((ST.prog&&ST.prog.chapterClear)||0)<=i;if(first){ST.story=i+1;if(ST.prog){ST.prog.chapterClear=Math.max(ST.prog.chapterClear||0,i+1);if(i<7){ST.prog.flameCount=Math.min(7,Math.max(ST.prog.flameCount||0,i+1));ST.prog.dewCount=Math.min(7,Math.max(ST.prog.dewCount||0,i+1));const _ch=window.CHAPTERS&&CHAPTERS[i];if(_ch&&_ch.echoId){ST.echo=ST.echo||{};ST.echo[_ch.echoId]=Object.assign({unlocked:true,named:false,uses:0},ST.echo[_ch.echoId]||{},{unlocked:true})}}}}const L=first?giveL(c.rw):giveL([['gold',Math.round(c.rw[0][1]*.2)],['exp',Math.round(c.rw[c.rw.length-1][1]*.3)]]);
      return {L,title:first?'BAB SELESAI':'BAB DIULANG',after:()=>dialog(c.b,()=>{if(c.job&&first){notify('quest','JOB TERBUKA','Pemanggil Senja tersedia di menu EVOLUSI.');}cur='story';render(true)})}}}))}

/* ---------- MENARA UJIAN ---------- */
const TW_N=['goblin','wolf','kasaka','orc','frost','baran','sh_iron','sh_tusk','sh_igris'];
const TW_B={10:'sh_igris',20:'baran',30:'frost',40:'sh_tusk',50:'antqueen',60:'sh_iron',70:'sh_igris',80:'sh_beru',90:'antqueen',100:'sh_beru'};
const twFoe=f=>TW_B[f]||TW_N[(f-1)%TW_N.length];
const twLv=f=>1+Math.floor(f*.33);
function twRw(f,first){if(!first)return [['gold',120*f],['exp',8+f]];const L=[['gold',400*f],['gem',10+f*2],['m_core',1+Math.floor(f/8)],['exp',20+f*4]];
  if(f%5===0)L.push(['m_book',1+Math.floor(f/25)]);if(f%10===0){L.push(['gem',200+f*6],['m_shess',1+Math.floor(f/30)]);if(f%30===0||f===100)L.push(['m_awk',f===100?3:1])}
  if(f===25)L.push(['s_wolf',1]);if(f===45)L.push(['s_snake',1]);if(f===75)L.push(['s_drake',1]);return L}
function playTower(f){const fk=twFoe(f),boss=!!TW_B[f];if(ST.lv<twLv(f)){notify('error','LEVEL KURANG','Lantai '+f+' butuh Level '+twLv(f)+'.');return}if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  startMode({mode:'tower',n:'Menara Ujian • Lantai '+f,boss:(boss?'Penjaga Lantai ':'')+TNAME[fk]+' • L'+f,r:boss?'S':'B',lv:twLv(f),gi:Math.min(6,Math.floor(f/15)),fk,hpK:(1+f*.03)*(boss?1.5:1),atkK:1+f*.018,c:FD[fk].col,
    onWin(){const first=f>(ST.tower||0);if(first)ST.tower=f;const L=giveL(twRw(f,first));
      return {L,title:first?'LANTAI '+f+' DITAKLUKKAN':'LANTAI '+f+' DIULANG',next:f<100?()=>playTower(f+1):null,nextT:'LANTAI '+(f+1),after:()=>{cur='tower';render(true)}}}})}

/* ---------- RAID MINGGUAN ---------- */
const RAIDB=[['antqueen','Ratu Kawanan Raksasa'],['frost','Raja Es Kuno'],['baran','Barzul Bangkit'],['sh_beru','Rakshi, Raja Serangga'],['sh_igris','Vargo Sang Abadi'],['sh_tusk','Gorrak Shaman Agung']];
const RAID_NPC=[['Arsip Penjaga I — Catatan Lore',4.2e6],['Arsip Penjaga II — Catatan Lore',2.4e6],['Arsip Penjaga III — Catatan Lore',1.2e6]];
const RAID_T=[[1e5,[['gem',150],['m_core',5]]],[5e5,[['gem',300],['m_book',2]]],[1e6,[['gem',600],['m_shess',3]]],[2e6,[['gem',1000],['m_awk',1]]],[4e6,[['gem',2000],['m_awk',2],['m_book',5]]]];
const weekId=()=>Math.floor((Date.now()/864e5+3)/7);
function raidSt(){const w=weekId();if(!ST.raid||ST.raid.week!==w)ST.raid={week:w,best:ST.raid?ST.raid.allBest||ST.raid.best||0:0,wbest:0,tries:3,tier:0,allBest:ST.raid?Math.max(ST.raid.allBest||0,ST.raid.best||0):0};return ST.raid}
const raidBoss=()=>RAIDB[weekId()%RAIDB.length];
function playRaid(){const R=raidSt();if(R.tries<=0){notify('warn','JATAH HABIS','Jatah raid minggu ini habis. Reset setiap Senin.');return}if(ST.lv<5){notify('error','LEVEL KURANG','Raid butuh Level 5.');return}if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  R.tries--;save();const [fk,nm]=raidBoss();
  startMode({mode:'raid',n:'RAID • '+nm,boss:nm,r:'S',lv:1,gi:6,fk,hpK:99999,atkK:1.1,c:FD[fk].col,
    onWin(){const d=B.dealt;R.wbest=Math.max(R.wbest,d);R.allBest=Math.max(R.allBest||0,d);R.best=R.allBest;const L=[];
      while(R.tier<RAID_T.length&&R.wbest>=RAID_T[R.tier][0]){L.push(...giveL(RAID_T[R.tier][1]));R.tier++}L.push(...giveL([['gold',Math.round(d/40)],['exp',60]]));
      const extra=`<div class="rlb"><b>REKOR PRIBADI: ${fmt(d)} DMG</b><div class="me"><span>REKOR MINGGU INI</span><em>${fmt(R.wbest)}</em></div><div><span>REKOR SEPANJANG MASA</span><em>${fmt(R.allBest)}</em></div>${RAID_NPC.map(r=>`<div style="opacity:.75"><span>${NOCTIS.escHtml(r[0])}</span><em>${fmt(r[1])}</em></div>`).join('')}</div>`;
      return {L,extra,title:'RETAKAN MENARA DITUTUP',after:()=>{cur='raid';render(true)}}}})}
const _loop2=btLoop;
btLoop=function(ts){if(B.on&&B.g&&B.g.mode==='raid'&&B.started&&!B.over&&!B.paused){if(B.F&&B.F.hp<B.F.max*.2)B.F.hp=B.F.max;if(!B.raidT0)B.raidT0=B.now;const left=Math.max(0,60000-(B.now-B.raidT0));bq('bfSt').textContent='DAMAGE '+fmt(B.dealt)+' • '+Math.ceil(left/1000)+'d';
    if(left<=0){B.over=true;B.lock=true;B.pend=null;B.gen++;RIG.slow(1200,.25);flash('#fff',.6,500);sfx('gong');big('WAKTU HABIS<small>TOTAL DAMAGE '+fmt(B.dealt)+'</small>','#fff','#ffcc33');B.time=(performance.now()-B.t0)/1000;setTimeout(showResults,2200)}}
  _loop2(ts)};
const _enter2=enterGate;enterGate=function(g){_enter2(g);if(B.on)B.raidT0=0};

/* ---------- VIEWS ---------- */
VIEWS.story=()=>W('CERITA',`<p class="muted" style="font-size:13px;margin-bottom:10px">Ikuti kisah Kang Do-yun dari pemula tak dikenal sampai Pewaris Malam. Beberapa bab menjadi syarat evolusi job.</p>
  <div class="stag">${CH.map((c,i)=>{const done=((ST.prog&&ST.prog.chapterClear)||0)>=i+1||storyDone(i+1),_cr=window.NOCTIS&&NOCTIS.prog?NOCTIS.prog.isChapterUnlocked(i+1):{ok:i<=(ST.story||0),why:'Selesaikan bab sebelumnya.'},open=_cr.ok,lk=!open;
    return `<div class="chc ${done?'done':''} ${lk?'lock':''}" style="--gc:${FD[c.fk].col}"><canvas data-rig="${c.fk}" data-flip="1"></canvas><div class="chi"><small>${c.job?'<span class="bdg nw">QUEST GANTI JOB</span> ':''}${done?'<span class="bdg">SELESAI</span>':''}</small><b>${c.n}</b><p class="muted">Bos: ${c.boss} • Lv ${c.lv}</p>
    <div class="g2r">${c.rw.slice(0,4).map(([k,v])=>`<span>${ico(k==='gold'?'gold':k==='gem'?'gem':k==='exp'?'bolt':ITEMS[k].icon,k==='gold'?'#ffcc33':k==='gem'?'#7fd3ff':k==='exp'?'#46f0a0':RC[ITEMS[k].r])}${k==='gold'||k==='gem'?fmt(v):'x'+v}</span>`).join('')}</div>
    <button class="btn sm ${c.job?'gold':''}" data-ch="${i}" ${lk?'disabled':''}>${!open?_cr.why.toUpperCase():done?'ULANGI':'MULAI'}</button></div></div>`}).join('')}</div>`);
BIND.story=()=>document.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{sfx('open');playChapter(+b.dataset.ch)});
VIEWS.tower=()=>{if(window.NOCTIS&&NOCTIS.prog&&!NOCTIS.prog.isTowerUnlocked().ok){return W('MENARA FAJAR',`<div style="text-align:center;padding:24px 14px"><div class="orb" style="font-size:16px;color:#ffcc33;margin-bottom:8px">🔒 MENARA TERSEGEL</div><p class="muted" style="font-size:13px">${NOCTIS.prog.isTowerUnlocked().why}</p><p class="muted" style="font-size:12px;margin-top:8px">Nyala terkumpul: <b>${(ST.prog&&ST.prog.flameCount)||0}/7</b></p></div>`)}const t=ST.tower||0,nx=Math.min(100,t+1);const fl=[];for(let f=Math.min(100,nx+3);f>=Math.max(1,nx-4);f--)fl.push(f);
  return W('MENARA UJIAN',`<p class="muted" style="font-size:13px;margin-bottom:8px">100 lantai. Musuh makin kuat setiap lantai. Tiap 10 lantai ada Penjaga Lantai dengan hadiah besar. Lantai tertinggi: <b style="color:#ffcc33">${t}</b>/100</p>
   <div class="twbar"><b style="width:${t}%"></b></div><div class="tw">${fl.map(f=>{const boss=!!TW_B[f],done=f<=t,isN=f===nx&&t<100,lk=f>nx;return `<div class="twf ${boss?'boss':''} ${done?'done':''} ${isN?'nx':''} ${lk?'lock':''}">
   <span class="twn">${f}</span><div><b>${boss?'PENJAGA: ':''}${TNAME[twFoe(f)]}</b><small>Lv ${twLv(f)}${f===25||f===45||f===75?' • hadiah segel pet':''}${f%10===0?' • Batu/Esensi':''}</small></div>
   ${done?`<button class="btn sm" data-tw="${f}">ULANGI</button>`:isN?`<button class="btn sm gold" data-tw="${f}">NAIK</button>`:'<span class="muted" style="font-size:11px">TERKUNCI</span>'}</div>`}).join('')}</div>`)};
BIND.tower=()=>document.querySelectorAll('[data-tw]').forEach(b=>b.onclick=()=>{sfx('open');playTower(+b.dataset.tw)});
VIEWS.raid=()=>{const R=raidSt(),[fk,nm]=raidBoss();const nextMon=new Date((weekId()*7-3+7)*864e5);
  return W('RAID • RETAKAN MENARA',`<div class="raidh" style="--gc:${FD[fk].col}"><canvas data-rig="${fk}" data-flip="1"></canvas><div><span class="bdg nw">RETAKAN ENERGI MENARA</span><b>${nm}</b><small>Gema dari retakan Menara Fajar. Bertahan 60 detik dan cetak rekor damage pribadi setinggi mungkin. Bos tidak dapat dibunuh sebelum waktu habis.</small>
   <small>Jatah: <b style="color:#fff">${R.tries}/3</b> • Reset: ${nextMon.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short'})}</small><button class="btn gold" id="rdGo" ${R.tries>0?'':'disabled'}>MULAI RAID</button></div></div>
   <div class="sub" style="margin-top:12px">HADIAH TARGET DAMAGE PRIBADI</div><div class="rtier">${RAID_T.map(([t,L],i)=>`<div class="${i<R.tier?'on':''}"><b>${fmt(t)}</b><small>${L.map(([k,v])=>(k==='gem'?'Gem':ITEMS[k].n)+' x'+v).join(', ')}</small>${i<R.tier?'<em>DIKLAIM</em>':''}</div>`).join('')}</div>
   <div class="sub" style="margin-top:12px">REKOR PRIBADI & ARSIP ASOSIASI LAMA</div><div class="rlb"><div class="me"><span>REKOR MINGGU INI (${NOCTIS.escHtml(ST.name)})</span><em>${fmt(R.wbest)}</em></div><div class="me"><span>REKOR SEPANJANG MASA</span><em>${fmt(R.allBest||R.best||0)}</em></div>${RAID_NPC.map(r=>`<div style="opacity:.78"><span>${NOCTIS.escHtml(r[0])}</span><em>${fmt(r[1])}</em></div>`).join('')}</div>
   <p class="muted" style="font-size:11px;margin-top:6px">Catatan sejarah Asosiasi lama hanyalah tolok ukur lore, bukan peringkat pemain aktif.</p>`)};
BIND.raid=()=>{if($('#rdGo'))$('#rdGo').onclick=()=>{sfx('gong');playRaid()}};
VIEWS.ach=()=>{const done=ACH.filter(achOk).length;ST.achClaim=ST.achClaim||{};
  return W('GELAR & PENCAPAIAN',`<p class="muted" style="font-size:13px;margin-bottom:8px">Gelar aktif: <b style="color:#ffcc33">${title()}</b> • Terbuka ${done}/${ACH.length}. Bisa dipakai maksimal 3 gelar sekaligus (${TT().length}/3), bonus statnya dijumlahkan.</p>
  <div class="stag">${ACH.map(a=>{const v=Math.min(a.c(),a.m),ok=achOk(a),on=TT().includes(a.id),cl=ST.achClaim[a.id]||!a.gem;const bs=Object.entries(a.b).map(([k,x])=>k+' +'+x).join(' • ')||'Tanpa bonus';
   return `<div class="ach ${ok?'ok':''} ${on?'on':''}"><div class="achi">${ico(ok?'crown':'skull',ok?'#ffcc33':'#33405e')}</div><div style="min-width:0"><b>${a.n}</b>${on?' <span class="bdg nw">DIPAKAI</span>':''}<small>${a.d}</small><small style="color:#46f0a0">${bs}</small>
   <div class="achp"><b style="width:${v/a.m*100}%"></b></div><small class="muted">${fmt(v)} / ${fmt(a.m)}</small></div><div class="achb">${ok&&!cl?`<button class="btn sm gold" data-acl="${a.id}">KLAIM ${a.gem} GEM</button>`:''}${ok?`<button class="btn sm" data-ttl="${a.id}">${on?'LEPAS':'PAKAI'}</button>`:''}</div></div>`}).join('')}</div>`)};
BIND.ach=()=>{document.querySelectorAll('[data-acl]').forEach(b=>b.onclick=()=>{const a=ACH.find(x=>x.id===b.dataset.acl);ST.achClaim[a.id]=1;addGem(a.gem);sfx('n_reward');notify('reward','HADIAH PENCAPAIAN','+'+a.gem+' Gem.');save();render()});
  document.querySelectorAll('[data-ttl]').forEach(b=>b.onclick=()=>{const id=b.dataset.ttl;let T=TT().slice();if(T.includes(id)){T=T.filter(x=>x!==id);sfx('close')}else{if(T.length>=3){sfx('denied');notify('warn','GELAR PENUH','Maksimal 3 gelar. Lepas salah satu dulu.');return}T.push(id);sfx('equip')}ST.titles=T;ST.title=T[0]||null;notify('success','GELAR','Aktif: '+title()+'.');save();render()})};

/* ---------- STATUS: kartu JOB ---------- */
const _vStatus=VIEWS.status;
VIEWS.status=()=>{const h=_vStatus(),pv=ST.pevo||0,J=JOBP[pv],N=PEVO[pv+1];
  const card=`<div class="jobc"><div class="sub">JOB: ${PEVO[pv].job.toUpperCase()}</div><ul>${J.perk.map(p=>`<li>${p}</li>`).join('')}</ul>${N?`<p class="muted" style="font-size:12px;margin-top:6px">Job berikutnya: <b style="color:#ffcc33">${N.job}</b>. Cara mendapatkan: ${JOBP[pv+1].how}</p><button class="btn sm gold" id="goEvo">KE EVOLUSI</button>${N.story&&!storyDone(N.story)?` <button class="btn sm" id="goStory">KE CERITA</button>`:''}`:'<p style="color:#ffcc33;font-size:12px">Job tertinggi tercapai.</p>'}</div>`;
  const i=h.indexOf('<div class="sub">STAT');return i>0?h.slice(0,i)+card+h.slice(i):h+card};
const _bStatus=BIND.status;BIND.status=()=>{_bStatus&&_bStatus();if($('#goEvo'))$('#goEvo').onclick=()=>{cur='evo';render(true)};if($('#goStory'))$('#goStory').onclick=()=>{cur='story';render(true)}};

/* ---------- EVOLUSI: syarat cerita ---------- */
const _vEvo2=VIEWS.evo;
VIEWS.evo=()=>{let h=_vEvo2();const N=PEVO[(ST.pevo||0)+1];if(N&&N.story){const ok=storyDone(N.story);const j=h.indexOf('</ul>');if(j>0)h=h.slice(0,j)+evoReq(ok,'Selesaikan '+CH[N.story-1].n+(N.story===4?' <em>(Misi Ganti Job)</em>':''))+h.slice(j);if(!ok)h=h.replace('id="evP" ','id="evP" disabled ')}
  return h.replace('<p class="muted evd">',`<div class="jobc" style="margin:6px 0"><div class="sub" style="font-size:11px">BONUS JOB ${N?N.job.toUpperCase():''}</div><ul>${N?JOBP[(ST.pevo||0)+1].perk.map(p=>`<li>${p}</li>`).join(''):''}</ul></div><p class="muted evd">`)};

/* ---------- AVATAR: set bonus ---------- */
const _vAv=VIEWS.avatar;
VIEWS.avatar=()=>{const h=_vAv(),sets=`<div class="sub" style="margin-top:12px">SET BONUS</div><div class="sets">${SETS.map(s=>{const n=setCnt(s);return `<div class="setc ${n>=2?'on':''}" style="--sc:${s.col}"><b>${s.n} <em>${n}/${s.items.length}</em></b>
  <div class="setit">${s.items.map(id=>`<span class="${isEq(id)?'on':''}" title="${ITEMS[id].n}">${ico(ITEMS[id].icon,isEq(id)?RC[ITEMS[id].r]:'#33405e')}</span>`).join('')}</div>
  <small>${Object.entries(s.b).map(([t,b])=>`<i class="${n>=+t?'on':''}">${t}: ${Object.entries(b).map(([k,v])=>k+'+'+v).join(' ')}</i>`).join('')}</small><small style="color:${n>=4?s.col:'#55627a'}">${s.e4}</small></div>`}).join('')}</div>`;
  const i=h.indexOf('<div class="sub" style="margin-top:12px">TAMPILAN');return i>0?h.slice(0,i)+sets+h.slice(i):h+sets};

/* ---------- SIMPAN / MUAT ---------- */
const _vSet2=VIEWS.set;
VIEWS.set=()=>{const h=_vSet2(),x=`<div class="sub" style="margin-top:14px">SIMPAN & PINDAH DATA</div><p class="muted" style="font-size:12px">Ekspor kode save untuk dipindah ke HP lain atau sebagai cadangan. Tempel kode di kolom lalu tekan IMPOR.</p>
  <textarea id="svT" rows="3" placeholder="Kode save muncul atau ditempel di sini" style="width:100%;background:#070c18;color:#9fe4ff;border:1px solid #2a3a5a;font:11px monospace;padding:6px;margin:6px 0"></textarea>
  <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="svE">EKSPOR & SALIN</button><button class="btn sm gold" id="svI">IMPOR</button><button class="btn sm" id="svD">UNDUH FILE</button></div>`;
  const i=h.lastIndexOf('<div class="sub" style="margin-top:14px">AKUN</div>');return i>0?h.slice(0,i)+x+h.slice(i):h+x};
const enc=()=>NOCTIS.encodeSave(ST).replace(/^SLSYS1:/,'');
const _bSet2=BIND.set;BIND.set=()=>{_bSet2();
  $('#svE').onclick=()=>{const c='SLSYS1:'+enc();$('#svT').value=c;try{navigator.clipboard.writeText(c).then(()=>notify('success','KODE DISALIN','Kode save disalin ke clipboard.'),()=>notify('info','KODE SIAP','Salin manual kode di kolom.'))}catch(e){notify('info','KODE SIAP','Salin manual kode di kolom.')}$('#svT').select();sfx('n_success')};
  $('#svD').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['SLSYS1:'+enc()],{type:'text/plain'}));a.download='noctis-save.txt';if(window.Capacitor){$('#svE').click();return}a.click();sfx('click')};
  $('#svI').onclick=()=>{const v=$('#svT').value.trim();let o;try{o=NOCTIS.decodeSave(v);if(!o||!o.base||!o.lv)throw 0;o=NOCTIS.migrateSave(o,DEF())}catch(e){NOCTIS.logError('importCode',e);sfx('denied');notify('error','KODE TIDAK VALID','Periksa lagi kode save.');return}
    confirmBox('IMPOR DATA','Progres saat ini akan diganti dengan data dari kode (Level '+o.lv+', '+NOCTIS.escHtml(o.name||'PLAYER')+'). Lanjutkan?',()=>{for(const k of Object.keys(ST))delete ST[k];Object.assign(ST,o);save();sfx('n_success');setTimeout(()=>(window.__leaving=1,location.reload()),300)},'IMPOR')}};
;

/* === id="noctis-pipeline-bind-3" === */
if(window.NOCTIS&&NOCTIS.pipeline){NOCTIS.pipeline.guardGlobal('playChapter');}
;

/* === id="noctis-global-bridge" === */
(function(){
  const bridge = (name, get, set) => {
    try {
      if (typeof window[name] !== 'undefined') return;
      Object.defineProperty(window, name, {
        get,
        set: set || undefined,
        configurable: true,
        enumerable: false,
      });
    } catch (e) { window.NOCTIS && NOCTIS.logError('bridge:' + name, e); }
  };
  if (typeof B !== 'undefined') bridge('B', () => B);
  if (typeof BIND !== 'undefined') bridge('BIND', () => BIND);
  if (typeof FD !== 'undefined') {
    if (!FD.oraclesil) FD.oraclesil = { hp: 32000, atk: 68, sz: 1.08, moves: [['bolt', 3], ['proj', 2], ['roar', 1]], hitS: 'eBolt', boltS: 'eBolt', projS: 'eFire', projHit: 'eBolt', roarS: 'eScreech', col: '#bfe9ff', pcol: '#7fd3ff' };
    bridge('FD', () => FD);
  }
  if (typeof ITEMS !== 'undefined') bridge('ITEMS', () => ITEMS);
  if (typeof PETS !== 'undefined') bridge('PETS', () => PETS);
  if (typeof PV !== 'undefined') bridge('PV', () => PV);
  if (typeof SHADOWS !== 'undefined') bridge('SHADOWS', () => SHADOWS);
  if (typeof SND !== 'undefined') bridge('SND', () => SND);
  if (typeof ST !== 'undefined') bridge('ST', () => ST, (v) => { ST = v; });
  if (typeof TNAME !== 'undefined') {
    if (!TNAME.oraclesil) TNAME.oraclesil = 'Suar Malam';
    bridge('TNAME', () => TNAME);
  }
  if (typeof TW_B !== 'undefined') bridge('TW_B', () => TW_B);
  if (typeof VIEWS !== 'undefined') bridge('VIEWS', () => VIEWS);
})();
;

/* === script@L4925 === */
/* ===== v7: auto-upgrade, portal gerbang, tetas telur, legendary ===== */
/* ---------- SFX baru ---------- */
SND.eggShake=function(v){v=v||1;nz({ft:'bandpass',f:900,d:.12,v:.12*v,q:3});osc({f:140,f2:90,d:.12,v:.12*v,type:'triangle'})};
SND.eggCrack=function(){nz({ft:'highpass',f:3000,d:.09,v:.3});nz({ft:'bandpass',f:1800,t:.05,d:.12,v:.22,q:4});osc({f:2600,f2:900,t:.02,d:.1,v:.06,type:'square',lp:4000});bell(1760,.08,.06,.9,.6)};
SND.hatch=function(){SND.boom();[523,659,784,1046,1318,1568].forEach((f,i)=>{osc({f,t:.15+i*.08,d:1.3,v:.09,type:'triangle',rev:.7});osc({f:f*2,t:.15+i*.08,d:.6,v:.03,rev:.7})});nz({ft:'highpass',f:6000,t:.3,d:1.4,v:.06,a:.3,rev:.8})};
SND.lgHit=function(i){osc({f:mtof(38+(i||0)),f2:40,d:.5,v:.4,type:'sine'});nz({ft:'lowpass',f:900,d:.25,v:.35});nz({ft:'highpass',f:5000,d:.12,v:.12});osc({f:mtof(74+(i||0)%5*2),d:.5,v:.05,type:'square',lp:3000,rev:.5})};
SND.lgRise=function(){osc({f:110,f2:880,d:2.2,v:.12,type:'sawtooth',lp:600,lp2:5000,a:1.6,rev:.6});nz({f:300,f2:6000,d:2.2,v:.12,q:1.5,a:1.8,rev:.6});for(let i=0;i<16;i++)osc({f:1200+i*140,t:.6+i*.09,d:.25,v:.03,rev:.8})};
SND.legend=function(){const ch=[[50,57,62,66],[52,59,64,68],[54,61,66,69],[57,64,69,73]];ch.forEach((c,j)=>c.forEach(m=>{osc({f:mtof(m),t:j*.42,d:j===3?3.4:.6,v:.07,type:'sawtooth',lp:2400,a:.03,rev:.8,det:-7});osc({f:mtof(m+12),t:j*.42,d:j===3?3.4:.6,v:.035,type:'square',lp:3000,a:.03,rev:.8,det:6})}));
  for(let i=0;i<10;i++)nz({ft:'lowpass',f:220,t:i*.07,d:.15,v:.25});SND.gong&&setTimeout(()=>SND.gong(),1260);[81,85,88,93].forEach((m,i)=>bell(mtof(m),1.3+i*.12,.09,2.4,.8));nz({ft:'highpass',f:7000,t:1.26,d:2.6,v:.07,a:.4,rev:.9})};

/* ---------- AUTO STAT ---------- */
const AUTO_P={seimbang:['Seimbang',{STR:2,AGI:2,VIT:2,INT:2,PER:2}],serang:['Serangan',{STR:4,AGI:3,PER:2,VIT:1,INT:0}],tahan:['Bertahan',{VIT:4,STR:2,PER:2,AGI:1,INT:1}],sihir:['Sihir',{INT:4,PER:2,AGI:2,VIT:1,STR:1}]};
function autoAlloc(silent){const w=AUTO_P[ST.set.autoP||'seimbang'][1],g={STR:0,AGI:0,VIT:0,INT:0,PER:0};let n=ST.pts;if(n<=0){if(!silent){sfx('denied');notify('warn','TIDAK ADA POIN','Poin stat habis. Naikkan level dulu.')}return}
  while(ST.pts>0){let best=null,bv=1e9;for(const k in w){if(!w[k])continue;const v=(g[k]+1)/w[k];if(v<bv){bv=v;best=k}}g[best]++;ST.base[best]++;ST.pts--}
  const txt=Object.entries(g).filter(e=>e[1]).map(([k,v])=>k+' +'+v).join(', ');save();
  if(!silent){sfx('stat');setTimeout(()=>sfx('n_success'),120);const b=$('#asGo');if(b){const r=b.getBoundingClientRect();burst(r.x+r.width/2,r.y,'#46f0a0',40)}render()}
  notify('level','AUTO STAT',n+' poin dibagi ('+AUTO_P[ST.set.autoP||'seimbang'][0]+'): '+txt+'.')}
const _addExp7=addExp;addExp=function(v){_addExp7(v);if(ST.set.autoStat&&ST.pts>0)autoAlloc(true)};
const _vStat7=VIEWS.status;
VIEWS.status=()=>{const h=_vStat7(),p=ST.set.autoP||'seimbang',box=`<div class="autost"><div class="asc">${Object.entries(AUTO_P).map(([k,v])=>`<button class="chip ${p===k?'on':''}" data-ap="${k}">${v[0]}</button>`).join('')}</div>
  <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><button class="btn sm gold" id="asGo" ${ST.pts?'':'disabled'}>AUTO BAGI ${ST.pts} POIN</button><label class="asw"><input type="checkbox" id="asAuto" ${ST.set.autoStat?'checked':''}> Otomatis tiap naik level</label></div></div>`;
  const i=h.indexOf('<div class="stats stag">');return i>0?h.slice(0,i)+box+h.slice(i):h+box};
const _bStat7=BIND.status;BIND.status=()=>{_bStat7&&_bStat7();document.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{ST.set.autoP=b.dataset.ap;sfx('click');save();render()});
  if($('#asGo'))$('#asGo').onclick=()=>autoAlloc(false);if($('#asAuto'))$('#asAuto').onchange=e=>{ST.set.autoStat=e.target.checked;sfx('click');if(ST.set.autoStat&&ST.pts>0)autoAlloc(false);else save()};
  document.querySelectorAll('.plus').forEach(b=>{let tm=null,iv=null;const stop=()=>{clearTimeout(tm);clearInterval(iv);if(iv){iv=null;save();render()}};
    b.addEventListener('pointerdown',()=>{tm=setTimeout(()=>{iv=setInterval(()=>{if(ST.pts<=0){stop();return}ST.pts--;ST.base[b.dataset.s]++;sfx('stat');const r=b.getBoundingClientRect();burst(r.x+13,r.y+13,'#46f0a0',6);const sp=document.querySelector('.sub b');if(sp)sp.textContent=ST.pts},90)},380)});
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop))})};

/* ---------- AUTO MAX upgrade senjata / kelam / pet ---------- */
function upMax(kind,id){const map={w:[ST.wlv,()=>ST.wevo[id]||0,600],s:[ST.slv,()=>EVO_OF(id),400],p:[null,()=>petObj(id).evo,500]}[kind];
  const getL=()=>kind==='p'?ST.pets[id].lv:(map[0][id]||1),l0=getL();let n=0,gs=0,cs=0;
  while(getL()<10){const lv=getL(),c=lvCost(lv,map[1](),map[2]);if(ST.gold<c.gold||coreN()<c.core)break;addGold(-c.gold);ST.inv.m_core-=c.core;if(ST.inv.m_core<=0)delete ST.inv.m_core;gs+=c.gold;cs+=c.core;if(kind==='p')ST.pets[id].lv++;else map[0][id]=lv+1;n++}
  if(!n){sfx('denied');notify('error','BAHAN KURANG','Gold atau Inti Monster tidak cukup.');return}
  const nm=kind==='w'?ITEMS[id].n:kind==='s'?SHADOWS[id].n:PETS[id].n[petObj(id).evo];sfx('stat');setTimeout(()=>sfx('levelup'),150);
  notify('level','AUTO UPGRADE',`${nm}: LV ${l0} ➤ LV ${getL()} (${n}x). Biaya ${fmt(gs)} Gold, ${cs} Inti.${getL()>=10?' Siap evolusi.':''}`);save();render()}
const _upBox7=upBox;
upBox=function(kind,id,lv,ev,base,label){const h=_upBox7(kind,id,lv,ev,base,label);return h.replace(/(<button class="btn sm" data-up="([a-z])" data-id="([^"]+)" ?([a-z]*)>[^<]*<\/button>)/,(m0,b,k,i,dis)=>`<div class="row" style="gap:6px;flex-wrap:wrap">${b}<button class="btn sm gold" data-upmax="${k}" data-id="${i}" ${dis}>AUTO MAX</button></div>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-upmax]');if(b&&!b.disabled){const r=b.getBoundingClientRect();upMax(b.dataset.upmax,b.dataset.id);burst(r.x+r.width/2,r.y,'#ffcc33',40)}});

/* ---------- AUTO MAX skill ---------- */
function skMax(id,silent){let lv=SKLV(id),n=0;const l0=lv;while(lv<10){const c=skCost(lv);if(ST.gold<c.gold||(ST.inv.m_book||0)<c.book)break;addGold(-c.gold);ST.inv.m_book-=c.book;if(ST.inv.m_book<=0)delete ST.inv.m_book;lv++;n++}ST.sklv[id]=lv;
  if(!silent){if(!n){sfx('denied');notify('error','BAHAN KURANG','Gold atau Kitab Skill tidak cukup.');return 0}const ev=(l0<5&&lv>=5)||(l0<10&&lv>=10);if(ev){sfx('evoBurst');shake(null,true);notify('level','SKILL BEREVOLUSI',SKD[id].nm[skTier(id)]+' terbuka. Efek baru: '+SKD[id].t[skTier(id)]+'.')}
    else{sfx('stat');sfx('n_success')}notify('success','AUTO UPGRADE SKILL',skName(id)+': Lv.'+l0+' ➤ Lv.'+lv+'.');save();render()}return n}
const _vSk7=VIEWS.skill;
VIEWS.skill=()=>{let h=_vSk7();h=h.replace(/(<button class="btn sm" data-skup="([a-z0-9_]+)" ?([a-z]*)>[^<]*<\/button>)/g,(m0,b,id,dis)=>`${b}<button class="btn sm gold" data-skmax="${id}" ${dis}>AUTO MAX</button>`);
  const i=h.indexOf('<div class="sub">SLOT BATTLE');const all=`<div class="row" style="margin-bottom:10px"><button class="btn gold" id="skAll" style="width:100%">UPGRADE SEMUA SKILL OTOMATIS</button></div>`;return i>0?h.slice(0,i)+all+h.slice(i):h};
const _bSk7=BIND.skill;BIND.skill=()=>{_bSk7();document.querySelectorAll('[data-skmax]').forEach(b=>b.onclick=()=>{const r=b.getBoundingClientRect();skMax(b.dataset.skmax);burst(r.x+r.width/2,r.y,'#ffcc33',40)});
  if($('#skAll'))$('#skAll').onclick=()=>{let tot=0;const ok=BSK.filter(s=>(ST.pevo||0)>=s.ev);const before=ok.map(s=>skTier(s.id));for(let r=0;r<10;r++)for(const s of ok){if(SKLV(s.id)>=10)continue;const lv=SKLV(s.id),c=skCost(lv);if(ST.gold>=c.gold&&(ST.inv.m_book||0)>=c.book){addGold(-c.gold);ST.inv.m_book-=c.book;if(ST.inv.m_book<=0)delete ST.inv.m_book;ST.sklv[s.id]=lv+1;tot++}}
    if(!tot){sfx('denied');notify('error','BAHAN KURANG','Tidak ada skill yang bisa di-upgrade.');return}const evd=ok.filter((s,i)=>skTier(s.id)>before[i]);sfx('levelup');if(evd.length){sfx('evoBurst');shake(null,true)}
    notify('level','UPGRADE SEMUA SKILL',tot+' level dinaikkan.'+(evd.length?' Berevolusi: '+evd.map(s=>skName(s.id)).join(', ')+'.':''));const r=$('#skAll').getBoundingClientRect();burst(r.x+r.width/2,r.y,'#b26bff',70);save();render()}};

/* ---------- PORTAL GERBANG ---------- */
const PCOL={E:['#4fc3ff','#1a3aff'],D:['#46f0a0','#00b3a0'],C:['#2fe0ff','#4a5aff'],B:['#c27bff','#5a1aff'],A:['#ff9a3a','#ff2a5a'],S:['#ffd34a','#ff6a1a'],R:['#ff2a3a','#7a0018']};
const _vGate7=VIEWS.gate;
VIEWS.gate=()=>{let h=_vGate7(),i=0;h=h.replace(/<div class="g2 ([^"]*)" style="--gc:[^"]*"><div class="g2p"><div class="vort"><\/div><div class="vort v2"><\/div>/g,(m0,cls)=>{const g=GATES[i++]||GATES[0],pc=PCOL[g.r]||PCOL.E;
  return `<div class="g2 ${cls}" style="--gc:${pc[0]};--gc2:${pc[1]}"><div class="g2p"><canvas class="gport" data-c1="${pc[0]}" data-c2="${pc[1]}" data-rk="${g.r}"></canvas>`});return h};
const GP=new Map();
function gpLoop(now){requestAnimationFrame(gpLoop);try{if((window.B&&window.B.on)||cur!=='gate'||(window.__noctisOccluded&&window.__noctisOccluded()))return}catch(e){if(document.body.classList.contains('inbt'))return;}const ih=innerHeight;document.querySelectorAll('canvas.gport').forEach(cv=>{const r=cv.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>ih)return;
  const d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  let s=GP.get(cv);if(!s){s={p:[],t0:now-Math.random()*5000,bolt:0};GP.set(cv,s)}const t=(now-s.t0)/1000,c=cv.getContext('2d'),c1=cv.dataset.c1,c2=cv.dataset.c2,rk=cv.dataset.rk,hi='SAR'.includes(rk)||rk==='B';
  const cx=W/2,cy=H*.47,R=Math.min(W*.42,H*.36),pu=1+Math.sin(t*2.2)*.04;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='#02030a';c.fillRect(0,0,W,H);
  let g=c.createRadialGradient(cx,cy,0,cx,cy,W);g.addColorStop(0,hexA(c2,.45));g.addColorStop(.5,hexA(c2,.12));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';
  g=c.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.9*pu);g.addColorStop(0,hexA(c1,.55));g.addColorStop(.4,hexA(c1,.18));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,R*1.9*pu,R*2.2*pu,0,0,Math.PI*2);c.fill();
  c.save();c.translate(cx,cy);c.scale(.78,1);for(let a=0;a<5;a++){const rot=t*(1.4+a*.15)+a*1.256;c.strokeStyle=hexA(a%2?c2:c1,.55);c.lineWidth=(2.6-a*.3)*d;c.beginPath();for(let u=0;u<=1;u+=.04){const rr=R*(1-u*.92),an=rot+u*5.2;const x=Math.cos(an)*rr,y=Math.sin(an)*rr;u?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}c.restore();
  c.globalCompositeOperation='source-over';g=c.createRadialGradient(cx,cy,0,cx,cy,R*.78);g.addColorStop(0,'rgba(0,0,0,.97)');g.addColorStop(.55,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,R*.62,R*.8,0,0,Math.PI*2);c.fill();
  const isU=!!(window.GFX&&GFX.level==='ultra');
  c.globalCompositeOperation='lighter';c.save();for(let ring=0;ring<(isU?4:3);ring++){c.strokeStyle=ring===3?hexA(c1,.16):ring===2?hexA('#ffffff',.92):ring===1?c1:hexA(c1,.3);c.lineWidth=(ring===3?13:ring===2?1.2:ring===1?3.2:8.5)*d;c.beginPath();for(let i=0;i<=72;i++){const an=i/72*Math.PI*2,n=Math.sin(an*7+t*5)*.035+Math.sin(an*13-t*7)*.025+Math.sin(an*3+t*2)*.03;const rr=R*(ring===3?1.18:1)*(1+n)*pu;const x=cx+Math.cos(an)*rr*.78,y=cy+Math.sin(an)*rr;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke()}c.restore();
  if(Math.random()<(isU?.85:.6)&&s.p.length<(isU?90:60)){const an=Math.random()*Math.PI*2,rr=R*(1.5+Math.random()*.6);s.p.push({an,rr,v:.006+Math.random()*.01,sz:(1+Math.random()*2)*d,col:Math.random()<.5?c1:'#ffffff'})}
  for(let i=s.p.length-1;i>=0;i--){const p=s.p[i];p.rr*=1-p.v*2.2;p.an+=p.v*3;if(p.rr<R*.5){s.p.splice(i,1);continue}const x=cx+Math.cos(p.an)*p.rr*.78,y=cy+Math.sin(p.an)*p.rr;c.fillStyle=hexA(p.col,Math.min(1,(p.rr-R*.5)/R));c.beginPath();c.arc(x,y,p.sz,0,Math.PI*2);c.fill()}
  if(hi||isU){if(s.bolt<=0&&Math.random()<(rk==='S'||rk==='R'?.04:isU?.022:.015)){s.bolt=8;s.ba=Math.random()*Math.PI*2}if(s.bolt>0){s.bolt--;c.save();c.strokeStyle=hexA('#ffffff',s.bolt/8);c.lineWidth=1.6*d;c.beginPath();let x=cx+Math.cos(s.ba)*R*.8,y=cy+Math.sin(s.ba)*R;c.moveTo(x,y);for(let k=0;k<6;k++){x+=Math.cos(s.ba)*R*.13+(Math.random()-.5)*R*.25;y+=Math.sin(s.ba)*R*.13+(Math.random()-.5)*R*.25;c.lineTo(x,y)}c.stroke();c.restore()}}
  g=c.createRadialGradient(cx,H*.96,0,cx,H*.96,W*.6);g.addColorStop(0,hexA(c1,.5));g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(0,H*.96);c.scale(1,.22);c.translate(0,-H*.96);c.fillStyle=g;c.beginPath();c.arc(cx,H*.96,W*.6,0,Math.PI*2);c.fill();c.restore();c.globalCompositeOperation='source-over'})}
function hexA(h,a){return window.__hexACache?window.__hexACache(h,a):`rgba(${parseInt(h.slice(1),16)>>16&255},${parseInt(h.slice(1),16)>>8&255},${parseInt(h.slice(1),16)&255},${a})`}
requestAnimationFrame(gpLoop);

/* ---------- TETAS TELUR PET ---------- */
function hatchCine(k,done){const pd=PETS[k],col=pd.col,S=pd.r==='S';busy=true;duck&&duck(.15,1);
  const ov=document.createElement('div');ov.id='hatch';ov.innerHTML=`<canvas id="hcv"></canvas><div class="hxT" id="hxT">[ORACLE] Segel pet bereaksi terhadap mana Anda...</div><div class="hxTap" id="hxTap">KETUK TELUR UNTUK MEMBANTU MENETAS</div><div class="hxBar"><b id="hxB"></b></div>
   <div class="hxRes" id="hxRes"><div class="hxRays" style="--pc:${col}"></div><canvas data-rig="${k}"></canvas><span class="rk rk-${pd.r}">${pd.r}</span><small class="hxNew">PET BARU DITEMUKAN</small><b>${pd.n[0]}</b><p class="muted">${pd.eff}</p><button class="btn gold" id="hxOk">LANJUT</button></div><div class="hxFl" id="hxFl"></div>`;document.body.appendChild(ov);
  const cv=ov.querySelector('#hcv'),c=cv.getContext('2d'),d=Math.min(2,devicePixelRatio||1);const rs=()=>{cv.width=innerWidth*d;cv.height=innerHeight*d};rs();
  const cr=[];for(let i=0;i<9;i++){const a=Math.random()*Math.PI*2,pts=[[Math.cos(a)*.55,Math.sin(a)*.6]];for(let j=0;j<5;j++){const l=pts[pts.length-1];pts.push([l[0]+(Math.random()-.5)*.35,l[1]+(Math.random()-.5)*.35])}cr.push({pts,at:i/9*.95})}
  let p=0,t0=performance.now(),last=t0,phase=0,amp=0,stage=0,shards=[],rings=[],fin=false,tapAmp=0;const P=[];
  const egg=(x,y,w,h)=>{c.beginPath();c.moveTo(x,y-h);c.bezierCurveTo(x+w*1.05,y-h,x+w,y+h*.75,x,y+h*.75);c.bezierCurveTo(x-w,y+h*.75,x-w*1.05,y-h,x,y-h);c.closePath()};
  ov.addEventListener('pointerdown',e=>{if(phase!==1)return;p=Math.min(1,p+.07);tapAmp=1;sfx('eggShake',1.4);if(navigator.vibrate)try{navigator.vibrate(18)}catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}});
  sfx('open');setTimeout(()=>sfx('evoCharge'),400);
  function eggLoop(now){if(fin)return;requestAnimationFrame(eggLoop);const dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000;last=now;const W=cv.width,H=cv.height,cx=W/2,cy=H*.46,ew=Math.min(W,H)*.15,eh=ew*1.3;
    if(phase===0&&t>1.3){phase=1;$('#hxTap').classList.add('on')}
    if(phase===1){p=Math.min(1,p+dt*(S?.1:.13));const st=p>=.66?2:p>=.33?1:0;if(st>stage){stage=st;sfx('eggCrack');sfx('heartbeat',1+st*.3);shake(null,st===2);$('#hxT').textContent=st===1?'[ORACLE] Retakan muncul. Kehidupan di dalam bergerak...':'[ORACLE] Energi meluap! Telur akan pecah!';if(st===2)$('#hxT').classList.add('warn')}
      amp=(.15+p*p*1.2)+tapAmp*.8;tapAmp*=.88;if(Math.random()<dt*(2+p*10))sfx('eggShake',.5+p);$('#hxB').style.width=p*100+'%';if(p>=1){phase=2;t2=t;$('#hxTap').classList.remove('on');$('#hxT').textContent='';sfx('suck')}}
    if(phase===2&&t-t2>.75){phase=3;t3=t;sfx('hatch');if(S){sfx('thunder');setTimeout(()=>sfx('thunder'),300)}shake(null,true);const fl=$('#hxFl');fl.classList.add('go');ov.querySelector('.hxBar').style.opacity=0;
      for(let i=0;i<34;i++){const a=Math.random()*Math.PI*2,v=(3+Math.random()*9)*d;shards.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4*d,r:Math.random()*6,vr:(Math.random()-.5)*.4,s:(6+Math.random()*14)*d,l:1})}
      rings.push({r:0,l:1},{r:-60*d,l:1});for(let i=0;i<80;i++){const a=Math.random()*Math.PI*2,v=(2+Math.random()*7)*d;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.01+Math.random()*.02,sz:(2+Math.random()*4)*d,c:Math.random()<.5?col:'#ffffff'})}
      setTimeout(()=>{const r=$('#hxRes');r.classList.add('on');RIG.scan(r);const rc=r.querySelector('canvas[data-rig]');if(rc){RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),200)}sfx('arise');setTimeout(()=>sfx('n_reward'),700)},650)}
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='rgba(2,3,10,.92)';c.fillRect(0,0,W,H);
    let g=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.6);g.addColorStop(0,hexA(col,.25+p*.25));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='lighter';
    c.save();c.translate(cx,cy+eh*1.1);c.scale(1,.3);for(let i=0;i<3;i++){c.strokeStyle=hexA(col,.7-i*.18);c.lineWidth=(2.5-i*.6)*d;c.setLineDash(i===1?[12*d,8*d]:[]);c.lineDashOffset=-t*40*(i%2?1:-1);c.beginPath();c.arc(0,0,ew*(2+i*.55)*(phase>=3?1+Math.min(1.2,(t-t3)*.8):1),0,Math.PI*2);c.stroke()}
    c.setLineDash([]);c.rotate(t*.6);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle=hexA(col,.8);c.fillRect(ew*2.15,-3*d,9*d,6*d)}c.restore();
    const nb=phase>=3?0:6+Math.round(p*10);for(let i=0;i<nb;i++){const a=t*.4+i/nb*Math.PI*2;c.save();c.translate(cx,cy);c.rotate(a);const lg=c.createLinearGradient(0,0,0,-H*.6);lg.addColorStop(0,hexA(col,.25*p+.05));lg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=lg;c.beginPath();c.moveTo(-6*d,0);c.lineTo(-30*d*(1+p),-H*.6);c.lineTo(30*d*(1+p),-H*.6);c.lineTo(6*d,0);c.fill();c.restore()}
    if(phase<3){const dy=phase===0?(1-Math.min(1,t/1.3))*-H*.35:Math.sin(t*2)*4*d,ox=Math.sin(t*46)*amp*6*d,rot=Math.sin(t*31)*amp*.12;
      c.globalCompositeOperation='source-over';c.save();c.translate(cx+ox,cy+dy);c.rotate(rot);
      c.save();c.shadowColor=col;c.shadowBlur=(30+p*60+(phase===2?80:0))*d;egg(0,0,ew,eh);g=c.createLinearGradient(-ew,-eh,ew,eh);g.addColorStop(0,'#2a2f45');g.addColorStop(.5,'#0c0e18');g.addColorStop(1,'#000');c.fillStyle=g;c.fill();c.restore();
      c.save();egg(0,0,ew,eh);c.clip();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){c.strokeStyle=hexA(col,.35+p*.4);c.lineWidth=3*d;c.beginPath();const y=-eh*.4+i*eh*.42;c.moveTo(-ew,y);for(let x=-ew;x<=ew;x+=ew/6)c.lineTo(x,y+Math.sin(x/ew*6+i)*6*d);c.stroke()}
      g=c.createRadialGradient(-ew*.35,-eh*.45,0,-ew*.35,-eh*.45,ew);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-ew,-eh,ew*2,eh*2);
      if(phase===2){c.fillStyle=`rgba(255,255,255,${Math.min(1,(t-t2)/.75)})`;c.fillRect(-ew,-eh,ew*2,eh*2)}c.restore();
      c.globalCompositeOperation='lighter';c.save();c.shadowColor=col;c.shadowBlur=14*d;c.lineJoin='round';for(const k2 of cr){if(p<k2.at)continue;const u=Math.min(1,(p-k2.at)/.2),n=Math.max(2,Math.ceil(k2.pts.length*u));c.strokeStyle='#ffffff';c.lineWidth=(1.6+p*1.6)*d;c.beginPath();k2.pts.slice(0,n).forEach((q,i)=>{const x=q[0]*ew,y=q[1]*eh;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
        const e=k2.pts[n-1];g=c.createRadialGradient(e[0]*ew,e[1]*eh,0,e[0]*ew,e[1]*eh,22*d);g.addColorStop(0,hexA(col,.9));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(e[0]*ew-22*d,e[1]*eh-22*d,44*d,44*d)}c.restore();c.restore()}
    if(phase===1&&Math.random()<.5+p)P.push({x:cx+(Math.random()-.5)*ew*4,y:cy+eh*1.2,vx:0,vy:-(1+Math.random()*3)*d,l:1,d:.012,sz:(1.5+Math.random()*2.5)*d,c:col});
    if(phase===2&&Math.random()<.9){const a=Math.random()*Math.PI*2,r=ew*3;P.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,vx:-Math.cos(a)*6*d,vy:-Math.sin(a)*6*d,l:1,d:.035,sz:3*d,c:'#ffffff'})}
    c.globalCompositeOperation='lighter';for(let i=P.length-1;i>=0;i--){const q=P[i];q.x+=q.vx;q.y+=q.vy;q.vx*=.98;q.vy*=.98;q.l-=q.d;if(q.l<=0){P.splice(i,1);continue}c.fillStyle=hexA(q.c,q.l);c.beginPath();c.arc(q.x,q.y,q.sz,0,Math.PI*2);c.fill()}
    for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.r+=18*d;r.l-=.02;if(r.l<=0){rings.splice(i,1);continue}if(r.r<0)continue;c.strokeStyle=hexA(col,r.l);c.lineWidth=6*d*r.l;c.beginPath();c.ellipse(cx,cy,r.r,r.r*.85,0,0,Math.PI*2);c.stroke()}
    c.globalCompositeOperation='source-over';for(let i=shards.length-1;i>=0;i--){const q=shards[i];q.x+=q.vx;q.y+=q.vy;q.vy+=.35*d;q.r+=q.vr;q.l-=.012;if(q.l<=0){shards.splice(i,1);continue}c.save();c.globalAlpha=q.l;c.translate(q.x,q.y);c.rotate(q.r);c.fillStyle='#151a2a';c.strokeStyle=col;c.lineWidth=1.5*d;c.beginPath();c.moveTo(0,-q.s);c.lineTo(q.s*.7,q.s*.4);c.lineTo(-q.s*.6,q.s*.5);c.closePath();c.fill();c.stroke();c.restore()}}
  let t2=0,t3=0;requestAnimationFrame(eggLoop);
  ov.querySelector('#hxOk').onclick=e=>{e.stopPropagation();fin=true;sfx('close');ov.classList.add('out');setTimeout(()=>{ov.remove();busy=false;done&&done()},450)}}
const _useItem7=useItem;
useItem=function(id){const u=ITEMS[id]&&ITEMS[id].use;if(u&&u.pet&&!ST.pets[u.pet]){if(!(ST.inv[id]>0))return;ST.inv[id]--;if(ST.inv[id]<=0)delete ST.inv[id];ST.pets[u.pet]={lv:1,evo:0};PETSEL=u.pet;save();
  hatchCine(u.pet,()=>{notify('reward','PET BARU',PETS[u.pet].n[0]+' bergabung dengan Anda.');cur='pet';render(true)});return}_useItem7(id)};

/* ---------- LEGENDARY ---------- */
function legendCine(x){return new Promise(res=>{const d=x.sh?SHADOWS[x.id]:ITEMS[x.id],L='LEGENDARY';duck&&duck(.08,1.2);
  const ov=document.createElement('div');ov.id='lgd';ov.innerHTML=`<canvas id="lgcv"></canvas><div class="lgRays"></div><div class="lgPil"></div><div class="lgCrack"></div><div class="lgRune r1"></div><div class="lgRune r2"></div><div class="lgRune r3"></div>
   <div class="lgWord">${L.split('').map((ch,i)=>`<span style="--i:${i}">${ch}</span>`).join('')}</div><div class="lgSub">[ ORACLE ] HADIAH TINGKAT S TERDETEKSI</div>
   <div class="lgItem"><div class="lgIc">${x.sh?`<canvas data-rig="${x.id}"></canvas>`:ico(d.icon,'#ffcc33','#fff')}</div><div class="lgStars">${'<i>&#9733;</i>'.repeat(5)}</div><b>${d.n}</b><small>${x.sh?'PRAJURIT KELAM':TYPE_NAME[d.type]} • TINGKAT S</small><em>ketuk untuk lanjut</em></div><div class="lgFlash"></div>`;
  document.body.appendChild(ov);const cv=ov.querySelector('#lgcv'),c=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dp;cv.height=innerHeight*dp;
  const P=[];let on=true,amp=0,stage=0;const add=n=>{for(let i=0;i<n;i++)P.push({x:cv.width/2+(Math.random()-.5)*cv.width*(stage>=2?1:.25),y:cv.height*(.7+Math.random()*.4),vx:(Math.random()-.5)*1.5*dp,vy:-(2+Math.random()*7)*dp,l:1,d:.006+Math.random()*.012,s:(1+Math.random()*3)*dp,c:Math.random()<.7?'#ffcc33':'#ffffff'})};
  const boom=()=>{for(let i=0;i<160;i++){const a=Math.random()*Math.PI*2,v=(3+Math.random()*14)*dp;P.push({x:cv.width/2,y:cv.height*.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.008+Math.random()*.014,s:(1.5+Math.random()*3.5)*dp,c:Math.random()<.6?'#ffcc33':Math.random()<.5?'#ffffff':'#ff8a3a'})}};
  (function lp(){if(!on)return;requestAnimationFrame(lp);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.globalCompositeOperation='lighter';if(stage>=1)add(stage>=2?5:2);
    for(let i=P.length-1;i>=0;i--){const q=P[i];q.x+=q.vx;q.y+=q.vy;q.vx*=.985;q.vy*=.985;q.l-=q.d;if(q.l<=0){P.splice(i,1);continue}c.fillStyle=hexA(q.c,q.l);c.beginPath();c.arc(q.x,q.y,q.s,0,Math.PI*2);c.fill()}
    if(amp>0){ov.style.transform=`translate(${(Math.random()-.5)*amp}px,${(Math.random()-.5)*amp}px)`;amp*=.92;if(amp<.3){amp=0;ov.style.transform=''}}})();
  const W=ms=>new Promise(r=>setTimeout(r,ms));let ended=false;const end=()=>{if(ended)return;ended=true;sfx('close');ov.classList.add('out');setTimeout(()=>{on=false;ov.remove();res()},500)};
  (async()=>{ov.classList.add('s0');for(let i=0;i<3;i++){sfx('heartbeat',1.3+i*.25);ov.classList.remove('hb');void ov.offsetWidth;ov.classList.add('hb');await W(620-i*120)}
    await W(250);ov.classList.add('s1');stage=1;sfx('crack');sfx('thunder');amp=14;await W(650);
    ov.classList.add('s2');stage=2;sfx('lgRise');sfx('siren');amp=8;await W(2100);
    ov.classList.add('s3');for(let i=0;i<L.length;i++){sfx('lgHit',i);amp=6+i;await W(110)}await W(150);
    ov.classList.add('s4');sfx('boom');sfx('thunder');boom();amp=26;shake(null,true);await W(500);
    ov.classList.add('s5');sfx('legend');RIG.scan(ov);const rc=ov.querySelector('.lgIc canvas');if(rc){RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),100)}
    const st=ov.querySelectorAll('.lgStars i');for(let i=0;i<st.length;i++){await W(160);st[i].classList.add('on');bell(1318*Math.pow(1.122,i),0,.08,1.2,.7)}
    ov.classList.add('s6');ov.onclick=end;await W(4500);end()})()})}
const _flip7=flipCard;
flipCard=async function(c,x){if(c.classList.contains('flip'))return;if(x.r!=='S'||G.skip)return _flip7(c,x);
  const gt=$('#gtext');c.classList.add('tease');sfx('heartbeat',1.2);await gw(650);c.classList.remove('tease');if(G.skip||c.classList.contains('flip'))return _flip7(c,x);await legendCine(x);if(gt){gt.textContent='';gt.className=''}
  c.classList.add('flip');sfx('flip','S');const rc=c.querySelector('canvas[data-rig]');if(rc){RIG.scan(c);RIG.act(rc,'hide');setTimeout(()=>RIG.act(rc,'rise'),300)}
  const r=c.getBoundingClientRect();shake(null,true);burst(r.x+r.width/2,r.y+r.height/2,'#ffcc33',160);c.classList.add('lgdone');await gw(600)};
;

/* === script@L5071 === */
/* ===== m4: squad, arise, boss legenda, penalty, dungeon break, domain, QoL ===== */
/* ---------- SFX baru ---------- */
SND.siren=function(){for(let i=0;i<4;i++){osc({f:620,f2:980,t:i*.5,d:.25,v:.11,type:'sawtooth',lp:2400});osc({f:980,f2:620,t:i*.5+.25,d:.25,v:.11,type:'sawtooth',lp:2400})}};
SND.alarm=function(){for(let i=0;i<6;i++)osc({f:i%2?740:880,t:i*.16,d:.1,v:.13,type:'square',lp:3000})};
SND.vanish=function(){nz({ft:'highpass',f:3000,f2:300,d:.35,v:.18});osc({f:900,f2:120,d:.35,v:.1,type:'sine'})};
SND.breath=function(){nz({ft:'lowpass',f:500,f2:2600,d:1.1,v:.42});osc({f:70,f2:40,d:1.1,v:.25,type:'sawtooth',lp:500})};
SND.meteor=function(){nz({ft:'bandpass',f:2400,f2:300,d:.6,v:.25,q:1});osc({f:400,f2:60,d:.6,v:.15,type:'triangle'})};
SND.arHold=function(p){p=p||0;osc({f:mtof(40+p*24),d:.18,v:.07+p*.1,type:'sawtooth',lp:800+p*3000});nz({ft:'lowpass',f:300+p*1200,d:.15,v:.04+p*.08})};
SND.arBoom=function(){osc({f:55,f2:28,d:1.6,v:.6,type:'sine'});nz({ft:'lowpass',f:1400,f2:80,d:1.4,v:.5});[50,57,62,69].forEach((n,i)=>osc({f:mtof(n),d:2,v:.06,type:'sawtooth',lp:1800,rev:.6,t:.05*i}))};
SND.sqCall=function(){osc({f:180,f2:420,d:.35,v:.12,type:'sawtooth',lp:1500,rev:.4});nz({ft:'bandpass',f:800,f2:2500,d:.3,v:.1})};
SND.domain=function(){osc({f:40,f2:30,d:3,v:.5,type:'sine'});[38,45,50,57,62].forEach((n,i)=>osc({f:mtof(n),t:i*.25,d:2.6-i*.2,v:.08,type:'sawtooth',lp:1200+i*400,rev:.7}));nz({ft:'lowpass',f:200,f2:3000,d:2.2,v:.25});bell(mtof(86),.8,.15,2,.8)};
SND.bossIn=function(){osc({f:45,f2:35,d:1.4,v:.5});nz({ft:'lowpass',f:2000,f2:100,d:1,v:.4});osc({f:mtof(50),d:1.2,v:.08,type:'sawtooth',lp:900,rev:.6});osc({f:mtof(51),d:1.2,v:.08,type:'sawtooth',lp:900,rev:.6})};

/* ---------- RIG baru: boss legenda, kelabang, kelam baru ---------- */
(function(){const D=RIG.DEFS,H=D.sh_soldier.draw,SP=D.sh_soldier.pal;
  D.boss_igris=Object.assign({},D.sh_igris,{ground:'red',fx:'red',capeRim:'#ff6a7a',pal:{b1:'#1a0408',b2:'#4a0a16',metal:'#2a0c12',metal2:'#8a1a2a',rim:'#ff3355',eye:'#ffd0d8',back:'#0a0204'}});
  D.baruka={h:240,w:200,ground:'red',gw:50,draw:H,fx:'frost',pal:{b1:'#0a1a24',b2:'#2f5a70',metal:'#a8dcf5',metal2:'#eafcff',rim:'#7fe0ff',eye:'#ffffff',back:'#06121a',skin:'#cfeaf2',skin2:'#8fbccc',hair:'#eafcff'},k:1.08,head:'hunter',hairStyle:3,hairL:1.2,
    skin:'#bfe4ee',skinHands:'#bfe4ee',hairCol:'#eafcff',weapon:'dagger',weaponB:'dagger',wOff:-1.2,cape:'#16384a',cape2:'#050c12',capeRim:'#7fe0ff',tatter:true,capeLen:120,paul:9,belt:'#0a1a24',blade:'#bff4ff',lean:.12,stance:1.2};
  D.sh_baruka=Object.assign({},D.baruka,{ground:'pool',fx:'shadow',pal:Object.assign({},SP,{rim:'#7fd8ff',eye:'#e6fbff',skin:'#2a2046',skin2:'#160f2a',hair:'#1a1430'}),skin:'#2a2046',skinHands:'#2a2046',hairCol:'#1a1430',cape:'#120a22',capeRim:'#7fd8ff',blade:'#9fe8ff'});
  D.boss_beru=Object.assign({},D.sh_beru,{ground:'red',fx:'red',pal:Object.assign({},D.sh_beru.pal,{b1:'#14040a',b2:'#3a0a1c',rim:'#ff3b5c',eye:'#ffe14d',back:'#0a0205'})});
  const dk=typeof D.pet_drake==='function'?D.pet_drake({evo:2}):D.pet_drake;
  D.kamish=Object.assign({},dk,{h:175,w:250,k:1.25,ground:'red',gw:72,fx:'fire',wingCol:'#3a0606',pal:{b1:'#1a0306',b2:'#5a0f12',metal:'#ffb02e',rim:'#ff4a1f',eye:'#ffe14d',back:'#0a0102'}});
  const dk3=typeof D.pet_drake==='function'?D.pet_drake({evo:3}):D.pet_drake;
  D.sh_kamish=Object.assign({},dk3,{h:175,w:250,k:1.2,ground:'pool',gw:64,fx:'shadow',wingCol:'#120a22',pal:{b1:'#06040c',b2:'#231a3c',metal:'#b9a6ff',rim:'#8a5cff',eye:'#e2c6ff',back:'#040209'}});
  D.antares=Object.assign({},D.baran,{h:280,k:1.22,wingCol:'#2a0404',cape:'#3a0606',cape2:'#0a0102',capeRim:'#ffcc33',crown:'#ffcc33',pal:{b1:'#120204',b2:'#360608',metal:'#1a0204',metal2:'#c9a24a',rim:'#ffb02e',eye:'#ffe14d',back:'#0a0102'}});
  function gl(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
  function centi(c,t,m,A,cf){const P=cf.pal,N=15,pts=[],ln=(A.dx||0),jw=A.jaw||0,ez=v=>v*v*(3-2*v);
    for(let i=0;i<N;i++){const u=i/(N-1);let x,y;
      if(u<.42){const v=u/.42;x=60+(8-60)*v;y=-128+(-16+128)*ez(v)}else{const v=(u-.42)/.58;x=8+(-128-8)*v;y=-14}
      const w=Math.sin(t*3.2-u*9);x+=(u<.42?Math.sin(t*1.8)*5*(1-u/.42):0)+ln*(1-u)*1.4;y+=(u<.42?w*3:w*2.2)-(A.dy||0)*(1-u);pts.push([x,y,(1-u*.5)*15])}
    /* kaki */
    c.lineCap='round';for(let i=N-1;i>=1;i--){const [x,y,r]=pts[i],ph=t*9+i*1.3,gnd=y>-40;
      for(const s of [-1,1]){c.strokeStyle=s<0?'#2a120a':'#4a1e10';c.lineWidth=2.6;c.beginPath();c.moveTo(x,y+r*.3);
        if(gnd){const fx=x+s*6+Math.sin(ph+(s>0?Math.PI:0))*7;c.quadraticCurveTo(x+s*10,y-r*.9,fx,0)}else{c.quadraticCurveTo(x+s*14,y+r*.6,x+s*10+Math.sin(ph)*4,y+r*1.6)}c.stroke();
        c.strokeStyle=P.rim;c.globalAlpha=.35;c.lineWidth=.8;c.stroke();c.globalAlpha=1}}
    /* badan */
    for(let i=N-1;i>=0;i--){const [x,y,r]=pts[i];c.beginPath();c.ellipse(x,y,r*1.05,r*.82,0,0,Math.PI*2);const g=c.createRadialGradient(x-r*.3,y-r*.4,1,x,y,r*1.1);g.addColorStop(0,P.b2);g.addColorStop(1,P.b1);c.fillStyle=g;c.fill();
      c.strokeStyle=P.rim;c.lineWidth=1.1;c.stroke();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.beginPath();c.arc(x,y,r*.7,-2.6,-.5);c.stroke();
      if(i%2===0){c.fillStyle='#ffd27a';c.globalAlpha=.6;c.beginPath();c.arc(x,y-r*.55,1.6,0,Math.PI*2);c.fill();c.globalAlpha=1}}
    /* kepala */
    const [hx,hy]=pts[0];c.save();c.translate(hx+6,hy-2);
    for(const s of [-1,1]){c.strokeStyle='#3a160a';c.lineWidth=1.6;c.beginPath();c.moveTo(4,s*-6);c.quadraticCurveTo(28,s*-22-Math.sin(t*4+s)*6,46,s*-14+Math.sin(t*3)*5);c.stroke()}
    c.beginPath();c.ellipse(4,0,17,13,0,0,Math.PI*2);const hg=c.createRadialGradient(0,-4,1,4,0,18);hg.addColorStop(0,'#8a3a1a');hg.addColorStop(1,P.b1);c.fillStyle=hg;c.fill();c.strokeStyle=P.rim;c.lineWidth=1.3;c.stroke();
    const op=.25+jw*.6+Math.sin(t*5)*.08;for(const s of [-1,1]){c.save();c.rotate(s*op);c.beginPath();c.moveTo(14,s*4);c.quadraticCurveTo(32,s*10,34,s*-2);c.quadraticCurveTo(26,s*3,16,s*.5);c.closePath();c.fillStyle='#e8d0a0';c.fill();c.strokeStyle='#ff8a3a';c.lineWidth=.8;c.stroke();c.restore()}
    for(const [ex,ey] of [[10,-6],[13,-2],[10,4]]){gl(c,ex,ey,7,P.eye,.8);c.fillStyle='#fff3b0';c.beginPath();c.arc(ex,ey,1.5,0,Math.PI*2);c.fill()}
    c.restore()}
  D.centipede={h:175,w:290,ox:-10,ground:'red',gw:80,draw:centi,fx:'red',pal:{b1:'#2a0e06',b2:'#9a4a1a',rim:'#ff8a3a',eye:'#ffd24d',back:'#120402'}};
})();
Object.assign(SHADOWS,{sh_baruka:{n:'Morvak Sang Elf Es',r:'S',icon:'shadow',pow:650},sh_kamish:{n:'Drakar Naga Kelam',r:'S',icon:'skull',pow:950}});
Object.assign(FD,{
  boss_igris:{hp:30000,atk:70,sz:1.05,moves:[['melee',2],['blitz',3],['vanish',2],['roar',1]],hitS:'eClub',col:'#ff3355'},
  baruka:{hp:36000,atk:78,sz:1.05,moves:[['blitz',3],['vanish',3],['spikes',2],['melee',1]],hitS:'eIce',spikeS:'eIce',col:'#7fe0ff'},
  boss_beru:{hp:48000,atk:90,sz:1.05,moves:[['multi',3],['blitz',2],['devour',1],['proj',2],['roar',1]],hitS:'eBite',projS:'eSpit',projHit:'eAcid',roarS:'eScreech',col:'#ff3b5c',pcol:'#ff6a8a'},
  kamish:{hp:70000,atk:110,sz:1.2,moves:[['breath',3],['melee',2],['meteor',2],['roar',1]],hitS:'eFire',roarS:'eRoar',col:'#ff4a1f',pcol:'#ff7a2a'},
  antares:{hp:100000,atk:130,sz:1.12,moves:[['meteor',3],['summonx',2],['blitz',2],['breath',1],['roar',1]],hitS:'eFire',roarS:'eRoar',col:'#ffb02e',pcol:'#ff5a1f'},
  centipede:{hp:6000,atk:22,sz:.95,moves:[['melee',3],['multi',2],['proj',1]],hitS:'eBite',projS:'eSpit',projHit:'eAcid',col:'#ff8a3a',pcol:'#c8ff5a'}});

/* ---------- gerakan musuh baru ---------- */
const XMV={
  blitz(g){const F=B.F,fd=B.fd,s=fs();F.state='tele';warn(false);ring(F.x,fcy(),10,F.h*.5,fd.col,400,1);let t=420/s;
    for(let i=0;i<5;i++){const j=i;later(t,()=>{if(g!==B.gen)return;F.state='atk';RIG.act(F.cv,'eatk',1.9*s);tween(F,'x',B.P.x+reach()*.9,90,'lin');
        later(120,()=>{if(g!==B.gen)return;slashArc(B.P.x,pcy(),B.P.h*.3,j%2?2.3:-2.3,j%2?-.5:.6,fd.col,12)})});
      pend(t+150,eDmg(.42),{hitS:fd.hitS,fx:'claw'});t+=300/s}
    foeEnd(t+300,g)},
  vanish(g){const F=B.F,fd=B.fd,s=fs();F.state='tele';sfx('vanish');F.cv.style.transition='opacity .22s';F.cv.style.opacity=0;spark(F.x,fcy(),fd.col,18,6);
    const ap=650/s;later(ap,()=>{if(g!==B.gen)return;F.x=B.P.x+reach()*.8;F.cv.style.opacity=1;sfx('vanish');warn(true);fx({k:'tele',x:B.P.x,y:B.GY,r:B.P.w*.45,col:'#ff2a4a',life:700});RIG.act(F.cv,'heavy',1.3*s);F.heavy=true});
    pend(ap+680,eDmg(1.7),{heavy:true,hitS:fd.hitS});foeEnd(ap+1000,g)},
  breath(g){const F=B.F,fd=B.fd,s=fs();F.state='tele';F.heavy=true;RIG.act(F.cv,'roar',1*s);warn(true);fx({k:'tele',x:B.P.x,y:B.GY,r:B.P.w*.85,col:'#ff4a1f',life:1100/s});sys(B.g.boss+' menarik napas panjang. Hindari semburannya.',1600);
    const st=1100/s;later(st,()=>{if(g!==B.gen)return;sfx('breath');flash('#ff5a1f',.25,500);quake(9,800);
      for(let i=0;i<16;i++)later(i*50,()=>{if(g!==B.gen)return;fx({k:'proj',foe:1,x0:F.x-F.w*.25,y0:fcy()-F.h*.2,x1:B.P.x+rr(-30,30),y1:pcy()+rr(-40,40),r:rr(14,24),arc:rr(-20,20),col:i%3?fd.pcol||fd.col:'#ffe14d',life:300})})});
    pend(st+260,eDmg(2.1),{heavy:true,hitS:null});foeEnd(st+1100,g)},
  meteor(g){const F=B.F,fd=B.fd,s=fs();F.state='tele';RIG.act(F.cv,'roar',1.2*s);warn(false);let t=0;
    for(let i=0;i<3;i++){later(t,()=>{if(g!==B.gen)return;fx({k:'tele',x:B.P.x,y:B.GY,r:B.P.w*.45,col:fd.col,life:850/s});sfx('meteor')});
      later(t+600/s,()=>{if(g!==B.gen)return;fx({k:'proj',foe:1,x0:B.P.x+rr(-90,90),y0:-60,x1:B.P.x,y1:B.GY-10,r:26,col:fd.pcol||fd.col,life:250})});
      later(t+850/s,()=>{if(g!==B.gen)return;ring(B.P.x,B.GY,10,130,fd.col,500);crackFx(B.P.x,B.GY,fd.col);quake(10,300);flash('#ff7a2a',.2,200);sfx(fd.hitS||'eFire')});
      pend(t+850/s,eDmg(1.15),{hitS:null});t+=1000/s}
    foeEnd(t+200,g)},
  devour(g){const F=B.F,fd=B.fd;F.state='tele';RIG.act(F.cv,'roar',1);sfx(fd.roarS||'eRoar');const h=Math.round(F.max*.05);
    later(400,()=>{if(g!==B.gen)return;F.hp=Math.min(F.max,F.hp+h);num('+'+fmt(h),F.x,fcy()-F.h*.4,'m');spark(F.x,fcy(),'#46f0a0',26,7);ring(F.x,fcy(),10,F.w*.6,'#46f0a0',600,1);sys(B.g.boss+' memangsa mana di sekitar. HP pulih.',1800)});
    pend(450,eDmg(.3),{hitS:null});foeEnd(1100,g)},
  summonx(g){const F=B.F,fd=B.fd;F.state='tele';RIG.act(F.cv,'roar',1);warn(false);sys('Pasukan '+B.g.boss+' muncul dari api.',1600);
    for(let i=0;i<3;i++){const t=500+i*480;later(t-300,()=>{if(g!==B.gen)return;fx({k:'proj',foe:1,x0:B.W+40,y0:B.GY-rr(30,120),x1:B.P.x,y1:pcy(),r:18,arc:rr(-60,60),col:fd.col,life:320});sfx('vanish')});pend(t,eDmg(.55),{hitS:fd.hitS})}
    foeEnd(500+3*480+200,g)}};
const _fm8=foeMove;foeMove=function(mv,g,en){if(XMV[mv])return XMV[mv](g);return _fm8(mv,g,en)};
/* cancelFoe: patch opacity sudah dilebur ke definisi utama */
/* ---------- SQUAD: 3 prajurit kelam ---------- */
const SQK={
  sh_soldier:{n:'Formasi Tombak',d:'3 tusukan beruntun ke titik lemah.',cd:12,mp:10,col:'#a98bff'},
  sh_elite:{n:'Tusukan Penembus',d:'Armor musuh pecah: damage tim +25% selama 8 dtk.',cd:16,mp:14,col:'#b48cff'},
  sh_tank:{n:'Raungan Beruang',d:'Stun 2 dtk + perisai yang menahan 1 serangan.',cd:18,mp:16,col:'#c9a0ff'},
  sh_iron:{n:'Benteng Baja',d:'Damage yang kamu terima -50% selama 8 dtk.',cd:20,mp:16,col:'#9fb4ff'},
  sh_tusk:{n:'Hujan Api Hitam',d:'6 bola api + membakar musuh 5 dtk.',cd:16,mp:18,col:'#c99bff'},
  sh_igris:{n:'Tebasan Merah Darah',d:'8 tebasan kilat + tebasan bulan merah.',cd:18,mp:22,col:'#ff4d6a'},
  sh_beru:{n:'Pemangsa Raja',d:'Cakar beruntun + pulihkan 25% HP kamu.',cd:22,mp:22,col:'#d0a6ff'},
  sh_baruka:{n:'Tarian Es',d:'Bekukan musuh 3 dtk + duri es.',cd:20,mp:20,col:'#7fd8ff'},
  sh_kamish:{n:'Napas Naga Hitam',d:'Semburan api kelam masif.',cd:28,mp:30,col:'#8a5cff'}};
const sqInfo=k=>SQK[k]||{n:'Serbuan Kelam',d:'Serangan kelam.',cd:14,mp:12,col:'#a98bff'};
function getSq(){const own=Object.keys(ST.shadows).filter(k=>ST.shadows[k]>0&&SHADOWS[k]);
  if(!Array.isArray(ST.squad)){ST.squad=own.sort((a,b)=>sPow(b)-sPow(a)).slice(0,3)}
  ST.squad=ST.squad.filter((k,i,a)=>own.includes(k)&&a.indexOf(k)===i).slice(0,3);return ST.squad}
const sqDm=(k,m)=>sPow(k)*m*(1+(ST.pevo||0)*.12);
function sqSize(Q){const dr=Q.k==='sh_kamish',h=Math.round(B.PH*(dr?.78:.9)),r=dr?1.45:1.05;Q.cv.style.height=h+'px';Q.cv.style.width=Math.round(h*r)+'px';Q.h=h;Q.w=Math.round(h*r)}
function sqInit(){if(!B.on)return;const cam=bq('btCam');
  for(let i=0;i<3;i++)if(!bq('btQ'+i)){const c=document.createElement('canvas');c.id='btQ'+i;c.className='bch';c.style.display='none';cam.insertBefore(c,bq('btP'))}
  if(!bq('btSq')){const d=document.createElement('div');d.id='btSq';bq('bt').appendChild(d)}
  const lockd=(ST.pevo||0)<2;B.Q=getSq().map((k,i)=>({i,k,cv:bq('btQ'+i),x:0,y:0,on:false}));for(let i=0;i<3;i++)bq('btQ'+i).style.display='none';B.Q.forEach(sqSize);
  Object.assign(B,{shCD:30000,armBrk:0,guard:0,shieldN:0,mdom:0,burnT:0});bq('bt').classList.remove('mdom');
  const sq=bq('btSq');sq.innerHTML=lockd||!B.Q.length?'':B.Q.map(Q=>{const s=SHADOWS[Q.k],q=sqInfo(Q.k);return `<button class="sqb" data-i="${Q.i}" style="--c:${q.col}">${ico(s.icon,q.col,'#fff')}<em>${q.mp}</em><span>${s.n.split(' ')[0]}</span><i class="cd"></i><i class="cdt"></i></button>`}).join('');
  sq.querySelectorAll('.sqb').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();sqUse(+b.dataset.i)}));
  bq('bShadow').classList.toggle('dis',lockd||!B.Q.length);const sp=bq('bShadow').querySelector('span');if(sp)sp.textContent=B.Q.length>1?'SERBU':'KELAM'}
function sqUse(i,free){if(!B.on||B.over||!B.Q)return false;const Q=B.Q[i];if(!Q)return false;const q=sqInfo(Q.k),key='q'+i;
  if((ST.pevo||0)<2){sys('Squad terkunci. Butuh evolusi Pemanggil Senja.');sfx('denied');return false}
  if(Q.on||B.F.hp<=0){if(!free)sfx('denied');return false}
  if(!free){if((B.cds[key]||0)>B.now){sfx('denied');return false}if(ST.mp<q.mp){sys('MP tidak cukup.');sfx('denied');return false}ST.mp-=q.mp}
  B.cds[key]=B.now+q.cd*1000*(B.mdom>B.now?.5:1);if(ST.shadows.sh_veyra>0&&B.now>=(B.veyraT||0)){B.veyraT=B.now+20000;ST.hp=Math.min(maxHp(),ST.hp+Math.round(maxHp()*.25));B.nextCrit=true;plog('Selubung Ratu','HP +25%, kritis berikut pasti')}
  Q.on=true;Q.x=clamp(B.P.x-34-i*30,B.W*.06,B.W);Q.y=0;Q.cv.style.display='';Q.cv.style.opacity='';RIG.mount(Q.cv,Q.k,{});RIG.act(Q.cv,'hide');
  later(20,()=>RIG.act(Q.cv,'rise',2.4));sfx('sqCall');ring(Q.x,B.GY,10,100,q.col,650);if(!free)cutin(q.n,'[ '+SHADOWS[Q.k].n.toUpperCase()+' ]',{sm:true});
  num(q.n.toUpperCase(),Q.x,B.GY-Q.h*.9,'m');vib(25);
  const done=()=>{RIG.act(Q.cv,'die',1.6);later(900,()=>{Q.on=false;Q.cv.style.display='none'})};
  later(650,()=>{if(B.over){done();return}try{(SQR[Q.k]||SQR.def)(Q,q.col,done)}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e));done()}});return true}
function sqGo(Q,fn,back){RIG.act(Q.cv,'dash');ghostSnap(Q);tween(Q,'x',B.F.x-reach()*(back||(.92+Q.i*.1)),160,'lin');later(180,fn)}
const SQR={
  def(Q,c,done){sqGo(Q,()=>{['a1','a2'].forEach((a,j)=>later(j*280,()=>{if(B.over)return;RIG.act(Q.cv,a,1.6);later(140,()=>{sfx('shStrike');slashArc(B.F.x,fcy(),B.F.h*.36,j?2.4:-2.3,j?-.5:.6,c,14);hit(sqDm(Q.k,1),{kind:'sh',col:c})})}));later(800,done)})},
  sh_soldier(Q,c,done){sqGo(Q,()=>{for(let j=0;j<3;j++)later(j*250,()=>{if(B.over)return;RIG.act(Q.cv,j%2?'a2':'a1',1.7);later(130,()=>{sfx('shStrike');cut(B.F.x,fcy()+rr(-20,20),B.F.h*.8,rr(-.2,.2),c,4,300);hit(sqDm(Q.k,1.1),{kind:'sh',col:c})})});later(950,done)})},
  sh_elite(Q,c,done){sqGo(Q,()=>{RIG.act(Q.cv,'heavy',1.6);later(460,()=>{if(B.over){done();return}sfx('slF');cut(B.F.x,fcy(),B.F.w*1.6,0,'#ffffff',6,450);cut(B.F.x,fcy(),B.F.w*1.6,0,c,4,500);quake(9,300);
      hit(sqDm(Q.k,2.6),{kind:'sh',col:c,kd:true});B.armBrk=B.now+8000;num('ARMOR PECAH',B.F.x,fcy()-B.F.h*.5,'m');sys('Armor musuh pecah. Damage tim +25% selama 8 detik.',2000)});later(1100,done)},1.05)},
  sh_tank(Q,c,done){sqGo(Q,()=>{RIG.act(Q.cv,'roar',1.2);later(260,()=>{if(B.over){done();return}sfx('eRoar');ring(Q.x,fcy(),10,B.W*.6,c,800,1);quake(10,500);cancelFoe();const F=B.F;F.stun=B.now+2000;F.next=Math.max(F.next,B.now+2300);bq('btF').classList.add('stn');
      B.shieldN=1;ring(B.P.x,pcy(),20,90,'#9fe4ff',700,1);num('PERISAI',B.P.x,pcy()-B.P.h*.45,'m');hit(sqDm(Q.k,.9),{kind:'sh',col:c})});later(1300,done)})},
  sh_iron(Q,c,done){RIG.act(Q.cv,'dash');tween(Q,'x',B.P.x+B.P.w*.32,200,'lin');later(240,()=>{RIG.act(Q.cv,'skill',1);sfx('stamp','A');B.guard=B.now+8000;num('BENTENG BAJA',B.P.x,pcy()-B.P.h*.45,'m');sys('Benteng Baja: damage diterima -50% selama 8 detik.',2000);
      for(let s=0;s<8;s++)later(s*1000,()=>{if(B.on&&B.guard>B.now)ring(B.P.x,pcy(),30,B.P.w*.5,c,700,1)})});later(1500,done)},
  sh_tusk(Q,c,done){RIG.act(Q.cv,'skill',.8);for(let j=0;j<6;j++)later(150+j*130,()=>{if(B.over)return;sfx('skThrow');fx({k:'proj',x0:Q.x+20,y0:B.GY-Q.h*.9,x1:B.F.x+rr(-25,25),y1:fcy()+rr(-40,30),r:16,arc:rr(-80,-20),col:c,life:330,
      end:()=>{if(B.over)return;ring(B.F.x,fcy(),5,70,c,350,1);hit(sqDm(Q.k,.55),{kind:'sh',col:c})}})});
    later(1100,()=>{B.burnT=B.now+5000;num('TERBAKAR',B.F.x,fcy()-B.F.h*.5,'m');for(let s=1;s<=5;s++)later(s*1000,()=>{if(!B.on||B.over||B.F.hp<=0)return;spark(B.F.x,fcy(),c,12,5);hit(sqDm(Q.k,.25),{kind:'sh',col:c,noCombo:true})})});later(1500,done)},
  sh_igris(Q,c,done){sqGo(Q,()=>{for(let j=0;j<8;j++)later(j*105,()=>{if(B.over)return;RIG.act(Q.cv,['a1','a2','a3'][j%3],2.6);ghostSnap(Q);cut(B.F.x+rr(-20,20),fcy()+rr(-B.F.h*.25,B.F.h*.2),B.F.h*rr(.6,.95),rr(-1.4,1.4),c,3);sfx('skMut');hit(sqDm(Q.k,.55),{kind:'sh',col:c})});
      later(8*105+120,()=>{if(B.over){done();return}RIG.act(Q.cv,'a4',1.5);later(220,()=>{fx({k:'crescent',x:B.F.x,y:fcy(),r:B.F.h*1.1,col:c,life:520,ang:-.6});flash('#ff4d6a',.35,300);sfx('slF');quake(12,400);hit(sqDm(Q.k,2.2),{kind:'sh',col:c,kd:true})})});later(8*105+900,done)})},
  sh_beru(Q,c,done){sqGo(Q,()=>{for(let j=0;j<6;j++)later(j*130,()=>{if(B.over)return;RIG.act(Q.cv,j%2?'a2':'a1',2.4);slashArc(B.F.x,fcy(),B.F.h*.36,j%2?2.4:-2.3,j%2?-.5:.6,c,16);sfx('eBite');hit(sqDm(Q.k,.5),{kind:'sh',col:c})});
      later(6*130+150,()=>{if(B.over){done();return}const h=Math.round(maxHp()*.25);ST.hp=Math.min(maxHp(),ST.hp+h);num('+'+h+' HP',B.P.x,pcy()-B.P.h*.3,'m');spark(B.P.x,pcy(),'#46f0a0',24,6);ring(B.P.x,B.GY,10,90,'#46f0a0',600);sfx('potion')});later(6*130+700,done)})},
  sh_baruka(Q,c,done){sqGo(Q,()=>{RIG.act(Q.cv,'a3',1.4);later(200,()=>{if(B.over){done();return}sfx('eIce');cancelFoe();const F=B.F;F.stun=B.now+3000;F.next=Math.max(F.next,B.now+3300);bq('btF').classList.add('stn','frz');setTimeout(()=>{const e=bq('btF');e&&e.classList.remove('frz')},3000);
      fx({k:'spike',x:B.F.x,y:B.GY+4,n:8,sp:16,h:B.F.h*.8,col:'#bfeaff',life:900});flash('#bfeaff',.3,300);num('BEKU',B.F.x,fcy()-B.F.h*.5,'m');if(window.NOCTIS_STATUS){NOCTIS_STATUS.apply('foe','freeze',3200);NOCTIS_STATUS.apply('foe','stun',3000);}hit(sqDm(Q.k,1.4),{kind:'sh',col:c});
      for(let j=0;j<4;j++)later(300+j*140,()=>{if(B.over)return;RIG.act(Q.cv,j%2?'a2':'a1',2.2);cut(B.F.x+rr(-20,20),fcy()+rr(-30,20),B.F.h*.8,rr(-1.2,1.2),'#e6fbff',3);hit(sqDm(Q.k,.45),{kind:'sh',col:c})})});later(1300,done)})},
  sh_kamish(Q,c,done){tween(Q,'x',B.W*.1,240);RIG.act(Q.cv,'roar',.9);sfx('eRoar');later(450,()=>{if(B.over){done();return}sfx('breath');flash('#8a5cff',.3,500);quake(12,1100);
      for(let j=0;j<22;j++)later(j*55,()=>{if(B.over)return;fx({k:'proj',x0:Q.x+Q.w*.35,y0:B.GY-Q.h*.55,x1:B.F.x+rr(-30,30),y1:fcy()+rr(-50,40),r:rr(14,26),arc:rr(-20,20),col:j%3?c:'#e2c6ff',life:300});if(j%4===0)later(300,()=>{if(!B.over)hit(sqDm(Q.k,.75),{kind:'sh',col:c})})});
      later(1300,()=>{if(B.over)return;ring(B.F.x,fcy(),10,B.W*.5,c,700);spark(B.F.x,fcy(),c,30,10);hit(sqDm(Q.k,1.8),{kind:'sh',col:c,kd:true})})});later(2000,done)}};
/* SERBU: panggil ketiganya */
doShadow=function(){if(!B.on||B.over||B.lock)return;if((ST.pevo||0)<2){sys('Panggil Kelam terkunci. Butuh evolusi Pemanggil Senja.');sfx('denied');return}
  if(!B.Q||!B.Q.length){sys('Squad kosong. Atur di menu KELAM.');sfx('denied');return}
  if((B.cds.sh||0)>B.now){sfx('denied');return}if(ST.mp<35){sys('MP tidak cukup (35 MP).');sfx('denied');return}
  ST.mp-=35;B.cds.sh=B.now+B.shCD*(B.mdom>B.now?.5:1);big('SERBU<small>PASUKAN KELAM</small>','#e2ccff','#8a5cff');cutin('Pasukan Kelam: Serbu','[ SQUAD ]',{sm:true});sfx('skSummon');vib([30,40,30]);
  B.Q.forEach((Q,i)=>later(i*380,()=>sqUse(i,true)))};
const _bl8=btLayout;btLayout=function(){_bl8();if(B.Q)B.Q.forEach(sqSize)};
const _eg8=enterGate;enterGate=function(g){_eg8(g);try{sqInit()}catch(e){(window.NOCTIS&&NOCTIS.logError('runtime',e))}};
extraDmg=(function(o){return function(){return o()*(B.on&&B.armBrk>B.now?1.25:1)*(B.on&&B.mdom>B.now?1.5:1)}})(extraDmg);
const _ph8=pHurt;pHurt=function(d,o){if(B.shieldN>0){B.shieldN--;num('DITAHAN',B.P.x,pcy()-B.P.h*.3,'m');ring(B.P.x,pcy(),20,90,'#9fe4ff',500,1);sfx('stamp','B');return}
  if(B.guard>B.now)d*=.5;vib(o&&o.heavy?[60,30,60]:35);return _ph8(d,o)};
const _ai8=autoAI;autoAI=function(){if(B.Q&&!B.over&&!B.lock&&B.started&&Math.random()<.04){const r=B.Q.filter(Q=>!Q.on&&(B.cds['q'+Q.i]||0)<B.now&&ST.mp>=sqInfo(Q.k).mp+8);if(r.length&&(ST.pevo||0)>=2){sqUse(r[Math.floor(Math.random()*r.length)].i);return}}_ai8()};
const _lp8=btLoop;btLoop=function(ts){_lp8(ts);if(!B.on)return;
  if(B.Q)B.Q.forEach(Q=>{if(Q.on)place(Q)});const sq=bq('btSq');
  if(sq&&B.Q)sq.querySelectorAll('.sqb').forEach(b=>{const Q=B.Q[+b.dataset.i];if(!Q)return;const q=sqInfo(Q.k),r=Math.max(0,(B.cds['q'+Q.i]||0)-B.now);b.querySelector('.cd').style.height=Math.min(100,r/(q.cd*1000)*100)+'%';b.querySelector('.cdt').textContent=r>0?Math.ceil(r/1000):'';b.classList.toggle('nomp',ST.mp<q.mp);b.classList.toggle('act',Q.on)});
  if(B.mdom){if(B.now>B.mdom){B.mdom=0;bq('bt').classList.remove('mdom');sys('Wilayah Sang Pewaris berakhir.')}else if(!B.over)ST.mp=Math.min(maxMp(),ST.mp+.06*B.ts)}
  const gd=bq('btP');gd.classList.toggle('grd',B.guard>B.now||B.shieldN>0)};
addEventListener('keydown',e=>{if(!B.on)return;const i='zxc'.indexOf(e.key.toLowerCase());if(i>=0)sqUse(i)});

/* ---------- PEWARIS DOMAIN: ultimate tahap Night Heir ---------- */
function domainFx(done){const d=document.createElement('div');d.id='mdomFx';d.innerHTML=`<div class="mdE"><i></i><i></i></div><div class="mdR"></div><div class="mdT"><small>[ ULTIMATE: OTORITAS PEWARIS ]</small><b>${['WILAYAH','SANG PEWARIS'].map((w,j)=>'<em style="display:block;font-style:normal;white-space:nowrap">'+w.split('').map((c,i)=>`<span style="animation-delay:${1.15+(i+j*7)*.035}s">${c===' '?'&nbsp;':c}</span>`).join('')+'</em>').join('')}</b></div>`;
  document.body.appendChild(d);duck&&duck(.25,.3);sfx('domain');vib([80,60,200]);requestAnimationFrame(()=>d.classList.add('on'));
  setTimeout(()=>{d.classList.add('out');setTimeout(()=>{d.remove();done&&done()},450)},2700)}
const _du8=doUlt;doUlt=function(){if(!B.on||B.over||B.lock||B.ult<100)return;if((ST.pevo||0)<3||B.mdom>B.now)return _du8();
  B.lock=true;cancelFoe();B.F.next=B.now+99999;domainFx(()=>{if(!B.on){return}B.mdom=B.now+15000;bq('bt').classList.add('mdom');B.lock=false;B.F.next=B.now+4000;flash('#8a5cff',.6,500);
    sys('Wilayah Sang Pewaris: damage +50%, cooldown squad setengah, MP pulih cepat selama 15 detik.',3000);_du8()})};
/* ---------- BANGKIT: tahan untuk membangkitkan ---------- */
ariseFx=function(ok,k,done){const d=document.createElement('div');d.id='ah';
  d.innerHTML=`<canvas class="ahfx"></canvas><div class="aht">[ ORACLE ] EKSTRAKSI KELAM<small>${SHADOWS[k]?SHADOWS[k].n:''}</small></div><div class="ahc"><canvas class="ahr" data-k="${k}"></canvas></div>
  <div class="ahw"></div><div class="ahres"></div><button class="ahb"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="bg"/><circle cx="50" cy="50" r="44" class="pg"/></svg><b>BANGKIT</b><small>TAHAN</small></button>`;
  document.body.appendChild(d);const cv=d.querySelector('.ahr'),fxc=d.querySelector('.ahfx'),btn=d.querySelector('.ahb'),pg=d.querySelector('.pg'),x=fxc.getContext('2d');
  RIG.mount(cv,k,{});duck&&duck(.2,.3);sfx('heartbeat',1);requestAnimationFrame(()=>d.classList.add('on'));
  let hold=false,p=0,last=performance.now(),stage=0,tick=0,P=[],fin=false,t0=last;const C=2*Math.PI*44;pg.style.strokeDasharray=C;pg.style.strokeDashoffset=C;
  const dn=e=>{e.preventDefault();hold=true;btn.classList.add('h');try{AC&&AC.resume&&AC.resume()}catch(_){window.NOCTIS&&NOCTIS.logError('auto',_)}};const up=()=>{hold=false;btn.classList.remove('h')};
  btn.addEventListener('pointerdown',dn);['pointerup','pointerleave','pointercancel'].forEach(t=>btn.addEventListener(t,up));
  const W0=()=>{const r=d.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);if(fxc.width!==Math.round(r.width*dp)){fxc.width=r.width*dp;fxc.height=r.height*dp}x.setTransform(dp,0,0,dp,0,0);return r};
  function ariseLoop(now){if(!d.isConnected)return;const dt=Math.min(50,now-last);last=now;const r=W0(),Wd=r.width,Hd=r.height;
    if(!fin){const auto=now-t0>2500?dt/5200:0;p=Math.max(0,Math.min(1,p+(hold?dt/1700:-dt/4000)+auto));pg.style.strokeDashoffset=C*(1-p);
      tick+=dt;if(tick>120&&(hold||p>.05)){tick=0;sfx('arHold',p);if(p>.3)vib(10)}
      d.style.setProperty('--p',p.toFixed(3));const sh=p*p*7;d.querySelector('.ahc').style.transform=`translate(${(Math.random()-.5)*sh}px,${(Math.random()-.5)*sh}px)`;
      if(p>=1){fin=true;boom()}}
    x.clearRect(0,0,Wd,Hd);const n=fin?0:Math.round(2+p*9);for(let i=0;i<n;i++)P.push({x:Wd/2+(Math.random()-.5)*Wd*.55,y:Hd*.72+Math.random()*30,vx:(Math.random()-.5)*.4,vy:-(.6+Math.random()*1.8)*(1+p*2),r:4+Math.random()*16,l:1});
    x.globalCompositeOperation='lighter';P=P.filter(o=>(o.l-=.012)>0);for(const o of P){o.x+=o.vx+(Wd/2-o.x)*.004*p;o.y+=o.vy;const g=x.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);g.addColorStop(0,`rgba(150,90,255,${.35*o.l})`);g.addColorStop(1,'rgba(40,0,80,0)');x.fillStyle=g;x.beginPath();x.arc(o.x,o.y,o.r,0,7);x.fill()}
    x.globalCompositeOperation='source-over';requestAnimationFrame(ariseLoop)}
  requestAnimationFrame(ariseLoop);
  function boom(){btn.classList.add('gone');const w=d.querySelector('.ahw');w.innerHTML='BANGKIT'.split('').map((c,i)=>`<span style="animation-delay:${i*.07}s">${c}</span>`).join('');w.classList.add('on');
    sfx('arBoom');sfx('arise');vib([120,50,200]);shake&&shake(null,true);d.classList.add('flash');burst&&burst(innerWidth/2,innerHeight*.5,'#8a5cff',70);
    for(let i=0;i<60;i++)P.push({x:innerWidth/2,y:innerHeight*.55,vx:(Math.random()-.5)*14,vy:(Math.random()-.5)*14,r:8+Math.random()*24,l:1});
    setTimeout(()=>{const res=d.querySelector('.ahres');
      if(ok){d.classList.add('ok');RIG.act(cv,'hide');setTimeout(()=>RIG.act(cv,'rise',1.1),60);res.innerHTML=`<b>EKSTRAKSI BERHASIL</b><small>${SHADOWS[k]?SHADOWS[k].n:''} bangkit sebagai prajurit kelam.</small>`;sfx('n_success');setTimeout(()=>sfx('legend'),300)}
      else{d.classList.add('fail');res.innerHTML=`<b>JIWA MENOLAK</b><small>Kelam tidak menjawab panggilan.</small>`;sfx('fail')}
      res.classList.add('on');setTimeout(close,ok?2600:1900)},900)}
  function close(){d.classList.add('out');duck&&duck(1,1.2);setTimeout(()=>{d.remove();done&&done()},450)}};

/* ---------- BOSS LEGENDA ---------- */
const NB=[
  {id:'igris',n:'Vargo Sang Ksatria Merah',t:'Komandan Ksatria Kastil Iblis',lv:10,fk:'boss_igris',r:'A',c:'#ff3355',hpK:1.3,atkK:1.1,sh:'sh_igris',ch:.55,pat:'Tebasan kilat 5x dan menghilang lalu muncul di belakangmu.',
    rw:[['gold',30000],['gem',600],['m_awk',1],['m_shess',3],['exp',400]],intro:[['VARGO','boss_igris','...'],['KANG DO-YUN','player','Kita bertemu lagi, Penjaga Gerbang. Kali ini aku datang untuk bertarung, bukan meminta.'],['ORACLE','sys','Vargo mencabut pedangnya.']]},
  {id:'baruka',n:'Morvak, Raja Elf Es',t:'Pewaris Hutan Salju',lv:14,fk:'baruka',r:'A',c:'#7fe0ff',hpK:1.35,atkK:1.15,sh:'sh_baruka',ch:.45,pat:'Sangat cepat. Menghilang, tusukan beruntun, dan duri es dari tanah.',
    rw:[['gold',45000],['gem',800],['m_awk',1],['m_book',3],['exp',550]],intro:[['MORVAK','baruka','Manusia... langkahmu terlalu berisik untuk hutanku.'],['KANG DO-YUN','player','Kau memang cepat. Tapi aku tahu pola napasmu.'],['ORACLE','sys','Peringatan: musuh dengan kelincahan ekstrem.']]},
  {id:'beru',n:'Rakshi, Raja Serangga',t:'Predator Pulau Karang Kabut',lv:18,fk:'boss_beru',r:'S',c:'#ff3b5c',hpK:1.5,atkK:1.2,sh:'sh_beru',ch:.4,pat:'Cakar beruntun, memangsa untuk memulihkan HP, dan meludah asam.',
    rw:[['gold',70000],['gem',1200],['m_awk',2],['m_shess',5],['exp',800]],intro:[['RAKSHI','boss_beru','KIEEEEEK! Mangsa... kuat!'],['KANG DO-YUN','player','Kau terlalu berbahaya dibiarkan. Aku akan menahanmu di sini.'],['ORACLE','sys','Peringatan: musuh bisa memulihkan diri. Tekan terus.']]},
  {id:'kamish',n:'Drakar, Naga Bencana',t:'Bencana Pertama Umat Manusia',lv:24,fk:'kamish',r:'S',c:'#ff4a1f',hpK:1.7,atkK:1.3,sh:'sh_kamish',ch:.3,pat:'Semburan api (wajib menghindar) dan hujan meteor 3x.',
    rw:[['gold',120000],['gem',2000],['m_awk',3],['w_kamish',1],['exp',1200]],intro:[['NARASI',null,'Langit memerah. Naga yang pernah menewaskan lima hunter rank nasional turun dari awan.'],['KAMISH','kamish','GRRRAAAAH!'],['KANG DO-YUN','player','Jadi ini yang dulu membuat kota-kota kosong.'],['ORACLE','sys','Peringatan: Bencana tingkat nasional.']]},
  {id:'antares',n:'Zorath, Pewaris Kehancuran',t:'Raja Para Naga',lv:30,fk:'antares',r:'S',c:'#ffb02e',hpK:2,atkK:1.45,sh:null,ch:0,pat:'Hujan meteor, memanggil pasukan naga, tebasan kilat, dan napas api.',
    rw:[['gold',300000],['gem',5000],['m_awk',5],['a_monarch',1],['exp',2500]],intro:[['ZORATH','antares','Panglima Malam... akhirnya kita bertemu.'],['KANG DO-YUN','player','Akhir ceritamu kutulis di sini, Zorath.'],['ZORATH','antares','Aku adalah akhir dari semua cahaya!'],['ORACLE','sys','Peringatan: Pewaris terdeteksi. Seluruh kekuatan diizinkan.']]}];
function nbOpen(i){const b=NB[i];return ST.lv>=b.lv&&(i===0||(ST.nb&&ST.nb[NB[i-1].id]))}
function bossIntro(b,done){const d=document.createElement('div');d.className='bint';d.style.setProperty('--c',b.c);
  d.innerHTML=`<div class="biS"></div><canvas data-rig="${b.fk}" data-flip="1"></canvas><div class="biT"><small>[ BOSS LEGENDA ]</small><b>${b.n}</b><em>${b.t}</em></div>`;document.body.appendChild(d);RIG.scan(d);
  sfx('bossIn');vib([100,60,100]);shake&&shake(null,true);requestAnimationFrame(()=>d.classList.add('on'));setTimeout(()=>{d.classList.add('out');setTimeout(()=>{d.remove();done()},400)},2600)}
function playNB(i){const b=NB[i];if(!nbOpen(i)){notify('error','TERKUNCI','Butuh Level '+b.lv+(i?' dan kalahkan '+NB[i-1].n+' dulu.':'.'));return}if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  dialog(b.intro,()=>bossIntro(b,()=>startMode({mode:'boss',n:b.n,boss:b.n,r:b.r,lv:b.lv,gi:6,fk:b.fk,hpK:b.hpK,atkK:b.atkK,c:b.c,
    onWin(grade){ST.nb=ST.nb||{};const first=!ST.nb[b.id];ST.nb[b.id]=(ST.nb[b.id]||0)+1;const L=first?giveL(b.rw):giveL([['gold',Math.round(b.rw[0][1]*.25)],['gem',Math.round(b.rw[1][1]*.15)],['m_shess',2],['exp',Math.round(b.rw[b.rw.length-1][1]*.3)]]);
      return {L,title:first?'BOSS LEGENDA TUMBANG':'BOSS DIKALAHKAN',after:()=>{if(!b.sh){notify('quest','PEWARIS DIKALAHKAN','Zorath telah jatuh. Suar Malam bersinar penuh.');cur='gate';render(true);return}
        const ch=evAr(Math.min(.95,b.ch+tot('INT')*.002));dialog([['ORACLE','sys','Mayat '+b.n+' dapat diekstraksi. Peluang '+Math.round(ch*100)+'%.']],()=>{const ok=Math.random()<ch;
          ariseFx(ok,b.sh,()=>{if(ok){const dup=ST.shadows[b.sh]>0;ST.shadows[b.sh]=(ST.shadows[b.sh]||0)+1;if(dup)addItem('m_shess',2);notify('success','EKSTRAKSI BERHASIL',SHADOWS[b.sh].n+' bergabung. Atur di squad menu KELAM.')}else notify('error','EKSTRAKSI GAGAL','Jiwa menolak. Coba kalahkan lagi.');save();cur='gate';render(true)})})}}}})))}

/* ---------- MISI HUKUMAN ---------- */
function penaltyAlarm(){ST.penalty=0;try{save()}catch(e){window.NOCTIS&&NOCTIS.logError('penaltyAlarm',e)}notify('info','SUAR MALAM','Tidak ada hukuman push-up di versi Tujuh Nyala.')}
// Diperbaiki (F-09): playPenalty() lama dihapus karena tidak pernah dipanggil.
const todayK=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dayCheck(){const t=todayK();if(!ST.rday){ST.rday=t;save();return}if(ST.rday===t)return;
  const miss=!ST.daily.claimed;ST.rday=t;ST.daily={push:0,sit:0,squat:0,run:0,claimed:false};if(ST.login&&ST.login.claimed){ST.login.day++;ST.login.claimed=false}save();
  // Diperbaiki (F-05): satu siklus resmi tiket Gerbang Terlarang setiap 3 hari
  try{const d=Math.floor(Date.now()/864e5);if(ST.tkDay==null)ST.tkDay=d;if(d-ST.tkDay>=3){const got=Math.floor((d-ST.tkDay)/3);ST.tkDay+=got*3;ST.inv.x_lim=(ST.inv.x_lim||0)+got;notify('reward','TIKET PANGGILAN','Tiket Gerbang Terlarang +'+got+' (tiap 3 hari).')}}catch(e){if(window.NOCTIS&&NOCTIS.logError)NOCTIS.logError('tkDay',e);}
  notify('info','HARI BARU','Misi harian diatur ulang.')}

/* ---------- DUNGEON BREAK ---------- */
function dbkSpawn(force){if(!force&&window.onboarding&&onboarding()||ST.dbk||busy||B.on)return;const ok=GATES.map((g,i)=>i).filter(i=>ST.lv>=GATES[i].lv&&GATES[i].r!=='R');if(!ok.length)return;
  const gi=ok[Math.floor(Math.random()*ok.length)];ST.dbk={gi,end:Date.now()+5*60000};ST.dbkLast=Date.now();save();
  const f=document.createElement('div');f.className='dbkF';f.innerHTML=`<b>DUNGEON BREAK</b><small>${GATES[gi].n} pecah. Monster keluar ke kota.</small>`;document.body.appendChild(f);setTimeout(()=>f.remove(),3200);
  sfx('alarm');setTimeout(()=>sfx('siren'),400);vib([200,80,200,80,400]);notify('error','DUNGEON BREAK','Gerbang '+GATES[gi].n+' pecah. Hadang dalam 5 menit atau kota diserang.');if(cur==='gate')render()}
function dbkFight(){const D=ST.dbk;if(!D)return;const g=GATES[D.gi];if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  startMode({mode:'break',n:'Dungeon Break: '+g.n,boss:g.boss+' (Mengamuk)',r:g.r,lv:g.lv,gi:D.gi,fk:FOES[D.gi],hpK:1.4,atkK:1.25,c:'#ff3355',
    onWin(grade){ST.dbk=null;const L=giveL([['gold',g.g*3],['gem',150+D.gi*40],['m_core',3+D.gi],['m_shess',1],['exp',g.x*2]]);return {L,title:'KOTA DISELAMATKAN',after:()=>{notify('success','DUNGEON BREAK DITANGANI','Warga selamat. Asosiasi Hunter memberi hadiah ganda.');cur='gate';render(true)}}}})}
NOCTIS.scheduler.every('dbkTick',1000,()=>{if(!ST)return;const D=ST.dbk;if(D){const l=D.end-Date.now(),e=document.getElementById('dbkT');
    if(l<=0&&!B.on){const loss=Math.min(Math.round(ST.gold*.1),30000);addGold(-loss);ST.dbk=null;save();sfx('n_error');notify('error','KOTA DISERANG','Monster Dungeon Break merusak kota. Denda Asosiasi: -'+fmt(loss)+' Gold.');if(cur==='gate')render()}
    else if(e){const s=Math.max(0,Math.ceil(l/1000));e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}}
  if(!ST.dbk&&!busy&&!B.on&&ST.lv>=3&&Date.now()-(ST.dbkLast||0)>8*60000&&Math.random()<.02&&ST.set.dbk!==false)dbkSpawn()},{runWhileHidden:false});

/* ---------- HADIAH OFFLINE ---------- */
const sqPow=()=>getSq().reduce((a,k)=>a+sPow(k),0);
function offlineCheck(forceMin,preview){const now=Date.now(),last=ST.seen||now;let min=forceMin||Math.min(480,Math.floor((now-last)/60000));if(!preview)ST.seen=now;const fresh=!(min<5||(ST.pevo||0)<2&&!forceMin);if(!fresh&&!ST.ofp){save();return}
  const R=preview?{}:ST;if(fresh){const pw=Math.max(20,sqPow()),o=R.ofp||{min:0,gold:0,exp:0,core:0};
    const m=Math.min(min,Math.max(0,480-o.min));o.min+=m;o.gold+=Math.round(m*(15+pw*.35));o.exp+=Math.round(m*(1+ST.lv*.25));o.core=Math.floor(o.min/40);R.ofp=o}
  if(!preview)save();const {gold,exp,core}=R.ofp;min=R.ofp.min;document.querySelectorAll('.ofm').forEach(e=>e.remove());
  const d=document.createElement('div');d.className='ofm';d.innerHTML=`<div class="win"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="wt"><span>LAPORAN PASUKAN</span></div>
   <p class="muted" style="text-align:center;font-size:13px">Selama Anda pergi <b style="color:#fff">${min>=60?Math.floor(min/60)+' jam '+(min%60)+' menit':min+' menit'}</b>, squad kelam berburu di dungeon.</p>
   <div class="ofsq">${getSq().map(k=>`<canvas data-rig="${k}"></canvas>`).join('')}</div>
   <div class="loot" style="grid-template-columns:repeat(3,1fr)"><div class="lt on" style="--rc:#ffcc33">${ico('gold','#ffcc33','#fff')}<b>Gold</b><em>+${fmt(gold)}</em></div><div class="lt on" style="--rc:#46f0a0">${ico('bolt','#46f0a0','#fff')}<b>EXP</b><em>+${fmt(exp)}</em></div><div class="lt on" style="--rc:#4fc3ff">${ico(ITEMS.m_core.icon,'#4fc3ff','#fff')}<b>${ITEMS.m_core.n}</b><em>x${core}</em></div></div>
   <div class="rbtns" style="justify-content:center"><button class="btn" id="ofA">KLAIM</button><button class="btn gold" id="ofB">KLAIM x2 (50 GEM)</button></div></div>`;
  document.body.appendChild(d);RIG.scan(d);requestAnimationFrame(()=>d.classList.add('on'));sfx('n_reward');
  let done=false;const claim=m=>{if(done||!ST.ofp)return;done=true;ST.ofp=null;addGold(gold*m);addExp(exp*m);if(core)addItem('m_core',core*m);save();d.classList.remove('on');setTimeout(()=>d.remove(),300);sfx('coin');notify('reward','HADIAH OFFLINE',`+${fmt(gold*m)} Gold, +${fmt(exp*m)} EXP${core?', +'+core*m+' Inti Mana':''}.`);render()};
  if(preview){d.querySelector('#ofB').remove();const x=d.querySelector('#ofA');x.textContent='TUTUP PRATINJAU';x.onclick=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),300)};return}
  d.querySelector('#ofA').onclick=()=>claim(1);d.querySelector('#ofB').onclick=()=>{if(done)return;if(ST.gem<50){sfx('denied');notify('error','GEM KURANG','Butuh 50 Gem.');return}addGem(-50);claim(2)}}
NOCTIS.scheduler.every('autoSave',30000,()=>{if(ST){ST.seen=Date.now();save()}},{runWhileHidden:false});addEventListener('pagehide',()=>{if(ST){ST.seen=Date.now();save()}});
document.addEventListener('visibilitychange',()=>{if(!ST)return;if(document.hidden){ST.seen=Date.now();save()}else if(!busy&&!B.on){offlineCheck();dayCheck()}});
let __bootDone=false;
function bootChecks(){if(__bootDone)return;const app=document.getElementById('app');if(!app||!app.classList.contains('on'))return;__bootDone=true;setTimeout(()=>{dayCheck();offlineCheck()},1600)}

/* ---------- getar notifikasi ---------- */
notify=(function(o){const P={error:[80,50,80],warn:[60,40,60],success:[30,30,60],reward:[40,30,40,30,90],quest:[50,40,120]};return function(t,a,b){vib(P[t]||25);return o(t,a,b)}})(notify);
/* ---------- VIEW: squad di menu Kelam ---------- */
const _vSh8=VIEWS.shadow;
VIEWS.shadow=()=>{const sq=getSq(),own=Object.keys(ST.shadows).filter(k=>ST.shadows[k]>0&&SHADOWS[k]).sort((a,b)=>sPow(b)-sPow(a)),lk=(ST.pevo||0)<2;
  const sl=[0,1,2].map(i=>{const k=sq[i];if(!k)return `<div class="sqc empty" data-sqs="${i}"><b>SLOT ${i+1} KOSONG</b><small>Ketuk prajurit di bawah</small></div>`;const q=sqInfo(k),s=SHADOWS[k];
    return `<div class="sqc" data-sqs="${i}" style="--c:${q.col}"><span class="sqn">${i+1}</span><canvas data-rig="${k}"></canvas><span class="rk rk-${s.r}">${s.r}</span><b>${s.n}</b><em>${q.n}</em><small>${q.d}</small><small class="muted">CD ${q.cd} dtk • ${q.mp} MP • KT ${fmt(sPow(k))}</small></div>`}).join('');
  return W('SQUAD TEMPUR',`<p class="muted" style="font-size:12px;margin-bottom:10px">Pilih 3 prajurit kelam yang ikut bertarung. Saat battle, tombol squad ada di kiri atas (keyboard Z X C) dan tombol <b style="color:#d9c2ff">SERBU</b> memanggil ketiganya sekaligus.</p>
   ${lk?'<p class="sqlock">Squad aktif di battle setelah evolusi Pemanggil Senja.</p>':''}<div class="sqs">${sl}</div>
   <div class="row" style="justify-content:space-between;margin:12px 0 8px"><span class="sub" style="margin:0">PILIH ANGGOTA</span><button class="btn sm" id="sqAuto">OTOMATIS (TERKUAT)</button></div>
   <div class="sqpick">${own.map(k=>{const s=SHADOWS[k],q=sqInfo(k),on=sq.includes(k);return `<button class="sqp ${on?'on':''}" data-sqp="${k}" style="--c:${q.col}"><span class="rk rk-${s.r}">${s.r}</span><b>${s.n}</b><small>${q.n}</small>${on?'<i>SQUAD '+(sq.indexOf(k)+1)+'</i>':''}</button>`}).join('')}</div>`)+_vSh8()};
const _bSh8=BIND.shadow;BIND.shadow=()=>{_bSh8&&_bSh8();
  document.querySelectorAll('[data-sqp]').forEach(b=>b.onclick=()=>{const k=b.dataset.sqp,sq=getSq();const i=sq.indexOf(k);
    if(i>=0)sq.splice(i,1);else if(sq.length<3)sq.push(k);else{sq[2]=k;notify('info','SQUAD','Slot 3 diganti dengan '+SHADOWS[k].n+'.')}ST.squad=sq;sfx(i>=0?'click':'sqCall');save();render()});
  document.querySelectorAll('[data-sqs]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sqs,sq=getSq();if(sq[i]){sq.splice(i,1);ST.squad=sq;sfx('click');save();render()}});
  const a=$('#sqAuto');if(a)a.onclick=()=>{ST.squad=null;getSq();sfx('sqCall');notify('success','SQUAD','3 prajurit terkuat dipilih otomatis.');save();render()}};

/* ---------- VIEW: gerbang (dungeon break, sapu, boss legenda) ---------- */
function sweepGate(i){const g=GATES[i];if(!ST.fclear[i]){sfx('denied');return}if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  ST.hp=Math.max(1,ST.hp-Math.round(maxHp()*.08));const gold=Math.round(g.g*.8),exp=Math.round(g.x*.8);addGold(gold);addExp(exp);const it=[['m_core',1+Math.floor(i/2)],['m_ess',Math.random()<.5?1:0],['m_shess',Math.random()<.2+i*.05?1:0]].filter(x=>x[1]);it.forEach(([k,q])=>addItem(k,q));ST.clears++;save();
  sfx('coin');sfx('loot','A');notify('reward','SAPU BERSIH',`${g.n}: +${fmt(gold)} Gold, +${fmt(exp)} EXP${it.length?', '+it.map(([k,q])=>ITEMS[k].n+' x'+q).join(', '):''}.`);render()}
const _vGate8=VIEWS.gate;
VIEWS.gate=()=>{let h=_vGate8();
  h=h.replace(/(<button class="btn sm[^"]*" data-g="(\d+)"[^>]*>[^<]*<\/button>)/g,(m0,b,i)=>ST.fclear[+i]&&ST.lv>=GATES[+i].lv?`<div class="row" style="gap:6px">${b}<button class="btn sm sw" data-sw="${i}">SAPU</button></div>`:b);
  const D=ST.dbk,top=D?`<div class="dbkB"><div class="dbkA"></div><div><b>DUNGEON BREAK</b><p>${GATES[D.gi].n} pecah. ${GATES[D.gi].boss} mengamuk di kota.</p><small>Sisa waktu <b id="dbkT">5:00</b> • Hadiah x2 • Gagal: denda 10% Gold</small></div><button class="btn red" id="dbkGo">HADANG</button></div>`:'';
  const nb=W('BOSS LEGENDA',`<p class="muted" style="font-size:12px;margin-bottom:10px">Musuh terkenal dengan pola serangan unik dan cutscene. Kalahkan untuk mengekstraksi mereka jadi prajurit kelam.</p><div class="nbl">${NB.map((b,i)=>{const op=nbOpen(i),cnt=ST.nb&&ST.nb[b.id]||0;
    return `<div class="nbc ${op?'':'lock'}" style="--c:${b.c}"><div class="nbp"><canvas data-rig="${b.fk}" data-flip="1"></canvas>${op?'':`<div class="g2l">TERKUNCI<small>LV ${b.lv}${i?' • kalahkan '+NB[i-1].n.split(',')[0].split(' ')[0]:''}</small></div>`}</div>
     <div class="nbi"><span class="rk" style="color:${b.c};border-color:${b.c}">${b.r}-RANK</span>${cnt?`<span class="bdg">DIKALAHKAN x${cnt}</span>`:''}<b>${b.n}</b><small class="muted">${b.t}</small><small>Pola: ${b.pat}</small>${b.sh?`<small style="color:#d9c2ff">Ekstraksi: ${SHADOWS[b.sh].n} (${Math.round(b.ch*100)}%)</small>`:'<small style="color:#ffcc33">Hadiah: Armor Pewaris</small>'}
     <button class="btn sm ${b.r==='S'?'gold':''}" data-nb="${i}" ${op?'':'disabled'}>${op?'TANTANG':'TERKUNCI'}</button></div></div>`}).join('')}</div>`);
  return top+h+nb};
const _bGate8=BIND.gate;BIND.gate=()=>{_bGate8&&_bGate8();document.querySelectorAll('[data-sw]').forEach(b=>b.onclick=e=>{e.stopPropagation();sweepGate(+b.dataset.sw)});
  document.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>playNB(+b.dataset.nb));const g=$('#dbkGo');if(g)g.onclick=dbkFight};

/* ---------- VIEW: quest (bersih — tanpa hukuman push-up) ---------- */
ST.penalty=0;

/* ---------- VIEW: pengaturan (galeri cinematic) ---------- */
const _vSet8=VIEWS.set;
VIEWS.set=()=>{
  let base='';try{base=_vSet8()}catch(e){base=''}
  return base+W('GALERI CINEMATIC',
    '<p class="muted" style="font-size:12px;margin-bottom:10px">Putar ulang semua cinematic kapan saja, termasuk tampilan gacha SS, SS+, dan SSS.</p>'+
    '<details class="fold" id="cineFold"><summary>BUKA GALERI CINEMATIC</summary><div class="cgal">'+
    CINELIST.map(([k,n,c])=>'<button class="cg" data-cine="'+k+'" style="--c:'+c+'"><i></i>'+n+'</button>').join('')+
    '</div></details>'+
    '<div class="setrow" style="margin-top:12px"><span>Event Dungeon Break acak</span><button class="tg '+(ST.set.dbk!==false?'on':'')+'" id="tgDbk"></button></div>'+
    '<div class="setrow" style="margin-top:14px"><span>Keluar dari permainan</span><button class="btn sm red" id="exitB">KELUAR</button></div>');
};
window.playCine=function(k){confirmBox('PUTAR CINEMATIC','Putar ulang adegan ini?',()=>{if(k.indexOf('m:')===0){const [,id,r]=k.split(':');try{mythCine({id,r,sh:id.indexOf('sh_')===0})}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return}try{if(k==='legend')legendCine({id:'w_kamish',r:'S'});else if(k==='hatch')hatchCine('pet_drake',()=>{});else if(k==='arise')ariseFx(true,'sh_igris',()=>{});else if(k==='arisef')ariseFx(false,'sh_tusk',()=>{});else if(k==='domain')domainFx();else if(k==='penalty')penaltyAlarm();else if(k==='offline'){}else if(k==='boss'){}else if(k==='break'){}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},'PUTAR')};
const CINELIST=[['legend','Gacha Legendary','#ffcc33'],['hatch','Penetasan Telur','#46f0a0'],['arise','BANGKIT Berhasil','#b46bff'],['arisef','BANGKIT Gagal','#8a7dff'],['domain','Wilayah Pewaris','#b26bff'],['break','Dungeon Break','#ff6a3a'],['boss','Intro Boss','#ff4a1f'],['offline','Laporan Pasukan','#4fc3ff'],['m:w_ss:SS','SS • Pedang Gerhana','#ff5ec8'],['m:a_ss:SS','SS • Zirah Gerhana','#ff5ec8'],['m:r_ss:SS','SS • Cincin Taring','#ff5ec8'],['m:s_lynx:SS','SS • Lynx Bayangan','#ff5ec8'],['m:sh_ss:SS','SS • Vargo','#ff5ec8'],['m:w_sp:SS+','SS+ • Kamishvar','#ff9d3d'],['m:n_sp:SS+','SS+ • Kalung Raja Es','#ff9d3d'],['m:c_sp:SS+','SS+ • Jubah Langit Retak','#ff9d3d'],['m:s_phoenix:SS+','SS+ • Phoenix Karmin','#ff9d3d'],['m:sh_sp:SS+','SS+ • Baja','#ff9d3d'],['m:a_sss:SS+','SS+ • Zirah Raja Bayangan','#ff9d3d'],['m:sh_sss:SS+','SS+ • Eryx','#ff9d3d'],['m:w_sss:SSS','SSS • Noctis','#ff1e3c'],['m:h_sss:SSS','SSS • Helm Kegelapan','#ff1e3c'],['m:n_sss:SSS','SSS • Kalung Mata','#ff1e3c'],['m:s_noct:SSS','SSS • Nocturne','#ff1e3c'],['m:r_sss:SSS','SSS • Cincin Raja Iblis','#ff1e3c'],['m:r_sss2:SSS','SSS • Cincin Waktu','#ff1e3c'],['m:f_sss:SSS','SSS • Sepatu Dimensi','#ff1e3c'],['m:g_sss:SSS','SSS • Sarung Bintang','#ff1e3c'],['m:sh_veyra:SSS','SSS • Veyra','#ff1e3c'],['m:sh_zahar:SSS','SSS • Zahar','#ff1e3c']];
const _bSet8=BIND.set;BIND.set=()=>{try{_bSet8&&_bSet8()}catch(e){(window.NOCTIS&&NOCTIS.logError('setBind',e))};const cf=$('#cineFold');if(cf){let ok=false;cf.addEventListener('toggle',()=>{if(cf.open&&!ok){ok=true;cf.open=false;confirmBox('GALERI CINEMATIC','Putar ulang cinematic? Suara akan berbunyi keras. Lanjutkan?',()=>{ok=true;cf.open=true},'BUKA')}})}
  const ex=$('#exitB');if(ex)ex.onclick=()=>{sfx('click');confirmBox('KELUAR','Keluar ke layar judul? Progres tetap tersimpan.',()=>{confirmBox('KONFIRMASI AKHIR','Yakin ingin keluar sekarang?',()=>{save();window.__noSave=window.__leaving=1;location.reload()},'YA, KELUAR')},'LANJUT');};
  document.querySelectorAll('[data-cine]').forEach(b=>b.onclick=()=>{const k=b.dataset.cine;sfx('click');
    if(!b.dataset.ok){confirmBox('PUTAR CINEMATIC','Putar ulang adegan ini? Suara akan berbunyi. Lanjutkan?',()=>{b.dataset.ok='1';b.click();delete b.dataset.ok},'PUTAR');return}
    if(k.indexOf('m:')===0){const [,id,r]=k.split(':');mythCine({id,r,sh:id.indexOf('sh_')===0});return}
    if(k==='legend')legendCine({id:'w_kamish',r:'S'});else if(k==='hatch')hatchCine('pet_drake',()=>{});else if(k==='arise')ariseFx(true,'sh_igris',()=>{});else if(k==='arisef')ariseFx(false,'sh_tusk',()=>{});
    else if(k==='domain')domainFx();else if(k==='penalty'){const old=ST.penalty;penaltyAlarm();ST.penalty=old;save();setTimeout(()=>{const g=$('#penGo');if(g)g.textContent='TUTUP (MODE GALERI)',g.onclick=()=>{const p=$('#pen');p.classList.add('out');setTimeout(()=>p.remove(),400)}},50)}
    else if(k==='break'){const f=document.createElement('div');f.className='dbkF';f.innerHTML='<b>DUNGEON BREAK</b><small>Contoh peringatan. Tidak ada event yang dibuat.</small>';document.body.appendChild(f);setTimeout(()=>f.remove(),3200);sfx('alarm');setTimeout(()=>sfx('siren'),400);vib([200,80,200])}
    else if(k==='boss')bossIntro(NB[3],()=>{});else if(k==='offline')offlineCheck(90,true)});
  const t=$('#tgDbk');if(t)t.onclick=()=>{ST.set.dbk=ST.set.dbk===false;save();sfx('click');render()}};
;

/* === script@L5398 === */
/* ===== m5: navigasi ringkas + default Do-yun ===== */
(function(){
  HAIRS[0]='Do-yun (Default)';
  if(!ST.mig10){ST.av.hair=0;ST.av.hairCol='#05060a';ST.av.eye='auto';ST.mig10=1;save()}
  const GR=[['char','KARAKTER',[['status','STATUS'],['avatar','AVATAR'],['skill','SKILL'],['evo','EVOLUSI'],['ach','GELAR'],['rank','RANK']]],
    ['fight','TEMPUR',[['gate','GERBANG'],['story','CERITA'],['tower','MENARA'],['raid','RAID']]],
    ['army','PASUKAN',[['shadow','KELAM'],['pet','PET'],['pvp','UJI FORMASI']]],
    ['shop','SUMBER DAYA',[['gacha','SUMMON'],['shop','TOKO'],['inv','INVENTORI']]],
    ['daily','HARIAN',[['quest','QUEST'],['login','HADIAH LOGIN']]]];
  const gOf=k=>(GR.find(g=>g[2].some(x=>x[0]===k))||[null])[0];const last={};
  const nav=$('#nav');nav.classList.add('nv2');
  nav.innerHTML=`<div class="gn">${GR.map(([g,n])=>`<button data-g="${g}">${n}<i class="dot"></i></button>`).join('')}</div><div class="sn">${GR.map(([g,,L])=>L.map(([k,n])=>`<button data-t="${k}" data-pg="${g}">${n}<i class="dot"></i></button>`).join('')).join('')}</div>`;
  nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;let k=b.dataset.t;
    if(b.dataset.g){const g=GR.find(x=>x[0]===b.dataset.g);k=last[g[0]]||g[2][0][0];if(gOf(cur)===g[0])k=g[2][0][0]===cur?cur:k}
    if(!k||k===cur)return;cur=k;sfx('tab');setTimeout(()=>sfx('open'),60);render(true)};
  /* tombol pengaturan di bar atas */
  const sb=$('#sfxBtn');if(sb&&!$('#setBtn')){const b=document.createElement('button');b.className='iconbtn';b.id='setBtn';b.title='Pengaturan';
    b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
    sb.after(b);b.onclick=()=>{if(cur==='set')return;cur='set';sfx('tab');render(true)}}
  const sync=()=>{const g=cur==='set'?null:gOf(cur);if(g)last[g]=cur;
    nav.querySelectorAll('.gn button').forEach(b=>{b.classList.toggle('act',b.dataset.g===g);
      b.querySelector('.dot').classList.toggle('show',[...nav.querySelectorAll(`.sn [data-pg="${b.dataset.g}"] .dot`)].some(d=>d.classList.contains('show')))});
    nav.querySelectorAll('.sn button').forEach(b=>{b.style.display=b.dataset.pg===g?'':'none'});
    nav.querySelector('.sn').style.display=g?'':'none';
    const sB=$('#setBtn');if(sB)sB.classList.toggle('act',cur==='set')};
  const _rt=refreshTop;refreshTop=function(){_rt.apply(this,arguments);sync()};
  /* tombol reset tampilan default di avatar */
  const _va=VIEWS.avatar;VIEWS.avatar=()=>_va().replace('<span>Gaya rambut</span>','<span>Gaya rambut <button class="btn sm gold" id="avDef" style="margin-left:6px">DEFAULT DO-YUN</button></span>');
  const _ba=BIND.avatar;BIND.avatar=()=>{_ba&&_ba();const d=$('#avDef');if(d)d.onclick=e=>{e.stopPropagation();Object.assign(ST.av,{hair:0,hairCol:'#05060a',eye:'auto',skin:'#e6cbb8'});sfx('n_success');notify('success','AVATAR','Tampilan dikembalikan ke default Kang Do-yun.');save();render()}};
  render();
})();
;

/* === script@L5432 === */
/* ===== m6: gelar x3, auto equip, close-up, kamera, rank, ekspresi, musik, PvP, PWA ===== */
(function(){
const M6={hurt:0,atk:0,sig:'',eyeOn:false};window.M6=M6;
const RK=[{k:'E',c:'#a8b3c7',lv:1},{k:'D',c:'#7ee0a0',lv:4,fl:3},{k:'C',c:'#4fc3ff',lv:7,fl:8},{k:'B',c:'#6f8cff',lv:11,fl:16},{k:'A',c:'#b46bff',lv:15,fl:30},{k:'S',c:'#ffcc33',lv:20,fl:50},{k:'S+',c:'#ff5a8a',lv:30,fl:80,re:1,n:'RE-AWAKENING'}];
ST.hr=Math.min(RK.length-1,ST.hr||0);if(['Sung Jin-'+'Woo','Raka '+'Arya'].includes(ST.name))ST.name='Kang Do-yun';if(ST.autoEq===undefined)ST.autoEq=true;
if(!Array.isArray(ST.titles)){ST.titles=ST.title&&ST.title!=='weak'?[ST.title]:[]}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const rkName=i=>RK[i].re?'S+ RE-AWAKENING':'RANK '+RK[i].k;
const rkBadge=i=>`<span class="m6rk" style="color:${RK[i].c}">${RK[i].re?'S+ RE-AWAKENING':RK[i].k}</span>`;

/* ---------- AUTO EQUIP ---------- */
function autoEquip(silent){const before=JSON.stringify(ST.eq),cand={};
  for(const id of Object.keys(ST.inv)){if(!(ST.inv[id]>0))continue;const it=ITEMS[id];if(!it||!it.stats)continue;(cand[slotFor(id)]=cand[slotFor(id)]||[]).push(id)}
  const sc=id=>id?Object.values(ITEMS[id].stats||{}).reduce((a,b)=>a+b,0):0;
  for(let pass=0;pass<2;pass++){
    for(const sl of ['weapon','off','head','face','ear','neck','armor','cape','hands','feet']){let best=ST.eq[sl],bp=power();
      for(const id of cand[sl]||[]){ST.eq[sl]=id;const p=power();if(p>bp||(p===bp&&sc(id)>sc(best))){best=id;bp=p}}ST.eq[sl]=best||null}
    for(const sl of ['ring1','ring2']){const other=sl==='ring1'?'ring2':'ring1';let best=ST.eq[sl],bp=power();
      for(const id of cand.ring||[]){if(ST.eq[other]===id&&ST.inv[id]<2)continue;ST.eq[sl]=id;const p=power();if(p>bp){best=id;bp=p}}ST.eq[sl]=best||null}}
  const ch=before!==JSON.stringify(ST.eq);if(ch){save();if(!silent){sfx('equip');notify('success','AUTO EQUIP','Equipment terkuat di inventori dipasang. KT '+fmt(power()))}}else if(!silent)notify('info','AUTO EQUIP','Equipment sudah yang terkuat.');return ch}
window.autoEquip=autoEquip;
const _r6=render;render=function(a){try{if(ST.autoEq&&!B.on){const sg=Object.keys(ST.inv).filter(k=>ITEMS[k]&&ST.inv[k]>0).sort().join(',');if(sg!==M6.sig){M6.sig=sg;if(autoEquip(true))setTimeout(()=>notify('success','AUTO EQUIP','Item terkuat dipasang otomatis.'),50)}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}_r6(a)};
const _vi=VIEWS.inv;VIEWS.inv=()=>_vi().replace('<div class="grid inv stag">',`<div class="m6ae"><button class="btn sm gold" id="m6AE">AUTO EQUIP SEKARANG</button><button class="btn sm" id="m6AT">AUTO SAAT ITEM BARU: ${ST.autoEq?'ON':'OFF'}</button></div><div class="grid inv stag">`);
const _bi=BIND.inv;BIND.inv=()=>{_bi&&_bi();const a=$('#m6AE'),b=$('#m6AT');if(a)a.onclick=()=>{autoEquip(false);render()};if(b)b.onclick=()=>{ST.autoEq=!ST.autoEq;save();sfx('click');render()}};

/* ---------- CLOSE-UP MATA ---------- */
function drawEye(c,W,H,p,col){c.fillStyle='#050308';c.fillRect(0,0,W,H);
  const g0=c.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*.7);g0.addColorStop(0,'#2a2030');g0.addColorStop(1,'#030206');c.fillStyle=g0;c.fillRect(0,0,W,H);
  const z=1+p*1.5,u=Math.min(W,H*1.5)*.34;c.save();c.translate(W/2,H/2);c.scale(z,z);
  c.fillStyle='#0a060e';for(let i=0;i<9;i++){c.beginPath();const x=-u*1.6+i*u*.4;c.moveTo(x,-u*1.9);c.lineTo(x+u*.5,-u*1.9);c.lineTo(x+u*.12+((i%2)*u*.2),-u*.55-(i%3)*u*.12);c.fill()}
  c.strokeStyle='#07040b';c.lineWidth=u*.16;c.lineCap='round';c.beginPath();c.moveTo(-u*1.05,-u*.62);c.quadraticCurveTo(0,-u*.98,u*1.05,-u*.55);c.stroke();
  const o=Math.min(1,.35+p*2.2),eh=u*.5*o;
  c.save();c.beginPath();c.moveTo(-u,0);c.quadraticCurveTo(0,-eh*1.9,u,u*.02);c.quadraticCurveTo(0,eh*1.15,-u,0);c.closePath();c.clip();
  c.fillStyle='#d9d4e4';c.fillRect(-u,-u,u*2,u*2);
  const ir=u*.5,gr=c.createRadialGradient(0,0,ir*.1,0,0,ir);gr.addColorStop(0,'#fff');gr.addColorStop(.25,col);gr.addColorStop(1,'#2a0a55');
  c.shadowColor=col;c.shadowBlur=u*.5*(.4+p);c.fillStyle=gr;c.beginPath();c.arc(0,0,ir,0,7);c.fill();c.shadowBlur=0;
  c.fillStyle='#10051f';c.beginPath();c.ellipse(0,0,ir*.17,ir*.62,0,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(-ir*.35,-ir*.35,ir*.15,0,7);c.fill();c.beginPath();c.arc(ir*.3,ir*.3,ir*.07,0,7);c.fill();
  c.restore();
  c.strokeStyle='#050308';c.lineWidth=u*.09;c.beginPath();c.moveTo(-u,0);c.quadraticCurveTo(0,-eh*1.9,u,u*.02);c.stroke();
  c.restore();
  c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const y=H/2+(i-7)*H*.06,l=W*(.1+p*.5)*((i*37%10)/10+.3);c.fillStyle=hexA(col,.16*p);c.fillRect(W/2-l/2,y,l,1.5)}
  const wl=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.5*p);wl.addColorStop(0,hexA(col,.35*p));wl.addColorStop(1,'transparent');c.fillStyle=wl;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
  c.fillStyle='#000';c.fillRect(0,0,W,H*.1);c.fillRect(0,H*.9,W,H*.1);
  if(p>.9){c.fillStyle=`rgba(255,255,255,${(p-.9)*7})`;c.fillRect(0,0,W,H)}}
function eyeCloseup(col,ms,done){if(M6.eyeOn){done&&done();return}M6.eyeOn=true;const d=document.createElement('div');d.id='m6eye';const cv=document.createElement('canvas');d.appendChild(cv);document.body.appendChild(d);
  const dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr/1.5;cv.height=innerHeight*dpr/1.5;const c=cv.getContext('2d'),t0=performance.now();requestAnimationFrame(()=>d.classList.add('on'));
  let end=false;const fin=()=>{if(end)return;end=true;d.classList.remove('on');setTimeout(()=>{d.remove();M6.eyeOn=false},150);done&&done()};d.onclick=fin;
  (function lp(){if(end)return;const p=Math.min(1,(performance.now()-t0)/ms);drawEye(c,cv.width,cv.height,p,col);if(p>=1){fin();return}requestAnimationFrame(lp)})()}
const EYEC=()=>(ST.av&&ST.av.eye&&ST.av.eye!=='auto')?ST.av.eye:'#34f0c8';
const _ar=ariseFx;ariseFx=function(ok,k,done){if(!ok){return _ar(ok,k,done)}eyeCloseup('#34f0c8',950,()=>_ar(ok,k,done))};
const _du=doUlt;doUlt=function(){const was=B.on&&!B.over&&!B.lock&&B.ult>=100;_du.apply(this,arguments);if(was&&B.lock&&(ST.pevo||0)<3){M6.atk=performance.now();eyeCloseup(EYEC(),1150)}};

/* ---------- KAMERA TEMPUR ---------- */
const bigFoe=()=>B.g&&(['A','S','R'].includes(B.g.r)||/bos|boss|penjaga|raja|ratu/i.test(B.g.boss||''));
const _hit=hit;hit=function(base,o){o=o||{};const r=_hit.call(this,base,o);try{if(o.crit&&B.on&&!B.over&&!B.zT&&B.zoom<1.05){zoom(1.1,55,B.F.x,fcy());setTimeout(()=>{if(B.on&&!B.over)zoom(1,260)},140)}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return r};
const _vic=victory;victory=function(){if(B.over)return;_vic.apply(this,arguments);try{RIG.slow(2300,.1);zoom(1.5,450,B.F.x,fcy());quake(16,700);setTimeout(()=>{if(B.on)zoom(1,700)},1900)}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
const _wn=warn;warn=function(h){_wn.apply(this,arguments);try{if(h&&B.on&&bigFoe()){quake(9,1000);if(!B.zT){zoom(1.06,500,B.F.x,fcy());setTimeout(()=>{if(B.on&&!B.over&&B.zoom<1.1)zoom(1,450)},1100)}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}};
const _ph=pHurt;pHurt=function(d,o){M6.hurt=performance.now();const r=_ph.apply(this,arguments);try{if(o&&o.heavy){quake(20,550)}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return r};
const _st=strike;strike=function(){M6.atk=performance.now();return _st.apply(this,arguments)};
const _us=useSkill;useSkill=function(){M6.atk=performance.now();return _us.apply(this,arguments)};

/* ---------- EKSPRESI WAJAH ---------- */
function drawFace(cv,ex,t){const c=cv.getContext('2d'),S=cv.width;c.clearRect(0,0,S,S);c.save();c.scale(S/64,S/64);
  const sk=(ST.av&&ST.av.skin)||'#e6cbb8',hc=(ST.av&&ST.av.hairCol)||'#05060a',ec=EYEC();
  c.fillStyle='#0a0a14';c.fillRect(0,0,64,64);c.fillStyle='#14172a';c.fillRect(0,57,64,7);c.fillStyle=sk;c.fillRect(27,48,10,10);
  c.fillStyle=sk;c.beginPath();c.moveTo(15,26);c.quadraticCurveTo(14,50,32,57);c.quadraticCurveTo(50,50,49,26);c.quadraticCurveTo(32,10,15,26);c.fill();
  c.fillStyle=hc;c.beginPath();c.moveTo(11,31);c.lineTo(10,14);c.lineTo(20,8);c.lineTo(32,3);c.lineTo(46,8);c.lineTo(54,15);c.lineTo(53,31);c.lineTo(49,24);c.lineTo(44,17);c.lineTo(36,21);c.lineTo(30,15);c.lineTo(22,21);c.lineTo(17,24);c.closePath();c.fill();
  const P={idle:{o:.8,a:.4,by:25},atk:{o:.55,a:3,by:25.5},hurt:{o:0,a:-1,by:25},win:{o:0,a:-.5,by:23.5},dying:{o:.4,a:-3,by:25}}[ex];
  for(const s of [-1,1]){const x=32+s*10,y=32;
    c.strokeStyle=hc;c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(x-s*5,P.by+P.a);c.lineTo(x+s*6,P.by-P.a*.9);c.stroke();
    if(ex==='win'){c.strokeStyle='#0a0a10';c.lineWidth=1.8;c.beginPath();c.arc(x,y+2,4.5,Math.PI*1.1,Math.PI*1.9);c.stroke()}
    else if(ex==='hurt'){c.strokeStyle='#0a0a10';c.lineWidth=1.8;c.beginPath();c.moveTo(x-s*4,y-2);c.lineTo(x+s*3,y+1);c.lineTo(x-s*4,y+3);c.stroke()}
    else{const h=3.6*P.o;c.save();c.beginPath();c.ellipse(x,y,5.6,Math.max(.6,h),0,0,7);c.clip();c.fillStyle='#ece8f2';c.fillRect(x-7,y-5,14,10);
      c.shadowColor=ec;c.shadowBlur=ex==='atk'?7:3;c.fillStyle=ec;c.beginPath();c.arc(x,y,3,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#12051f';c.beginPath();c.arc(x,y,1.3,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-1.6,y-1.8,1.2,1.2);c.restore();
      c.strokeStyle='#0a0a10';c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,5.6,Math.max(.6,h),0,Math.PI,Math.PI*2);c.stroke()}}
  c.strokeStyle='#5a2a2a';c.fillStyle='#3a0a12';c.lineWidth=1.4;
  if(ex==='idle'){c.beginPath();c.moveTo(27,46);c.lineTo(37,46);c.stroke()}
  else if(ex==='atk'){c.beginPath();c.ellipse(32,46.5,4.5,3.2+Math.sin(t*30)*.5,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(28.5,43.7,7,1.4)}
  else if(ex==='hurt'){c.strokeStyle='#2a0a0a';c.beginPath();c.moveTo(26,47);for(let i=0;i<6;i++)c.lineTo(26+i*2.4,47+(i%2?-1.6:1.6));c.stroke();c.fillStyle='#8ad8ff';c.beginPath();c.arc(50,22,1.6,0,7);c.fill()}
  else if(ex==='win'){c.beginPath();c.moveTo(26,45);c.quadraticCurveTo(33,50,40,43);c.stroke();c.fillStyle='#ffe28a';for(let i=0;i<3;i++){const a=t*3+i*2.1,x=32+Math.cos(a)*26,y=30+Math.sin(a)*20;c.fillRect(x-1,y-1,2,2)}}
  else if(ex==='dying'){c.beginPath();c.moveTo(28,48);c.quadraticCurveTo(32,45,36,48);c.stroke();c.strokeStyle='#c01030';c.lineWidth=1.6;c.beginPath();c.moveTo(37,47);c.lineTo(38,54);c.moveTo(21,14);c.lineTo(23,32);c.stroke();c.fillStyle=`rgba(120,0,20,${.18+.12*Math.sin(t*8)})`;c.fillRect(0,0,64,64)}
  if(ex==='atk'){c.fillStyle='rgba(255,40,60,.14)';c.fillRect(0,0,64,64)}
  if(ex==='hurt'){c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,0,64,64)}
  c.restore()}
function exprNow(){const n=performance.now(),F=B.F;if(B.over&&F&&F.hp<=0)return 'win';if(B.over)return 'dying';if(n-M6.hurt<550)return 'hurt';if(ST.hp/maxHp()<.25)return 'dying';if(n-M6.atk<650)return 'atk';return 'idle'}
NOCTIS.scheduler.every('m6face',90,()=>{try{
  if(!B.on){if(BG.bpm!==72)BG.bpm=72;BG.intense=false;return}
  const hud=bq('btHud');let cv=$('#m6face');if(hud&&!cv){cv=document.createElement('canvas');cv.id='m6face';cv.width=cv.height=124;hud.appendChild(cv)}
  if(cv){const ex=exprNow();cv.classList.toggle('dying',ex==='dying');drawFace(cv,ex,performance.now()/1000)}
  const dom=B.mdom>B.now||B.dom>B.now,low=!B.over&&B.F&&B.F.hp/B.F.max<.3,hot=!B.over&&(low||dom);
  BG.intense=hot;BG.bpm=hot?(dom?108:98):72;const bt=bq('bt');bt.classList.toggle('m6hot',!!low);bt.classList.toggle('m6dom',!!dom&&hot)
}catch(e){window.NOCTIS&&NOCTIS.logError('m6face',e)}});
const _bs=bgmStep;bgmStep=function(t){const s=BG.step%16,ch=(BG.mode==='tense'?TENSE:PROG)[BG.bar%4],spb=60/BG.bpm;_bs(t);
  if(!BG.intense)return;
  if(s%4===0)osc({bus:'bgm',at:t,f:120,f2:40,d:.3,v:.3,slide:.1});
  nz({bus:'bgm',at:t,ft:'highpass',f:7000,d:.04,v:s%2?.03:.05});
  osc({bus:'bgm',at:t,f:mtof(ch.root),d:spb*.9,v:.1,type:'sawtooth',lp:520});
  const a=[0,1,2,1][s%4];osc({bus:'bgm',at:t,f:mtof(ch.pad[a]+24),d:spb*.8,v:.04,type:'square',lp:2600,dly:.4});
  if(s===12||s===14)osc({bus:'bgm',at:t,f:180,f2:90,d:.2,v:.18,type:'triangle'})};

/* ---------- RANK HUNTER ---------- */
function rankCine(from,to){const R=RK[to],d=document.createElement('div');d.id='m6cine';
  d.innerHTML=`<div><div class="l" style="color:${R.c};text-shadow:0 0 40px ${R.c},0 0 90px ${R.c}">${R.k}</div><small>${R.re?'KEBANGKITAN KEMBALI':'RANK HUNTER NAIK'}</small><div class="t" id="m6t"></div></div>`;
  const go=()=>{document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));sfx('levelup');setTimeout(()=>sfx('gong'),500);vib&&vib([60,40,160]);
    const lines=R.re?['[ SISTEM ] Kehendak Pewaris terdeteksi.','[ SISTEM ] Batas Rank S telah runtuh.','[ SISTEM ] Re-Awakening: kekuatan sejati dibangunkan.']:['[ SISTEM ] Ujian rank dinyatakan LULUS.','Rank Hunter: '+RK[from].k+'  →  '+R.k];
    let i=0;const tt=$('#m6t');(function nx(){if(i>=lines.length){setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),500)},1600);return}tt.textContent=lines[i++];sfx('click');setTimeout(nx,1500)})()};
  if(R.re)eyeCloseup('#ff5a8a',1300,go);else go()}
window.__NOCTIS_M6__={RK,rankCine};
const examFoe=i=>twFoe(RK[i].fl);
function startExam(i){const R=RK[i];if(window.NOCTIS&&NOCTIS.prog){const _er=NOCTIS.prog.isExamUnlocked(i);if(!_er.ok){notify('error','UJIAN TERKUNCI',_er.why);sfx('denied');return}}
  if(ST.lv<(R.lv||1)){notify('error','LEVEL KURANG','Butuh minimal Level '+R.lv+' untuk Ujian Rank '+R.k+'.');sfx('denied');return}
  if(R.re&&((ST.story||0)<8||(ST.tower||0)<60)){notify('error','SYARAT BELUM LENGKAP','Tamatkan semua bab cerita dan capai lantai 60 Menara.');return}
  if(ST.hp<20){notify('warn','HP RENDAH','Pulihkan HP dulu.');return}
  const fk=examFoe(i);startMode({mode:'exam',n:'Ujian Rank '+R.k,boss:'Penguji Rank '+R.k,r:i>=4?'S':i>=2?'A':'B',lv:R.lv,gi:Math.min(6,i+1),fk,hpK:1+i*.35,atkK:1+i*.12,c:R.c,
    onWin(){const old=ST.hr;if(ST.hr<=i-1)ST.hr=i;if(ST.prog)ST.prog.examPass=Math.max(ST.prog.examPass||0,i);const first=old!==ST.hr;const L=giveL(first?[['gold',4000*i*i],['gem',150*i+(R.re?3000:0)],['exp',200*i]]:[['gold',800*i]]);
      return {L,title:first?'RANK '+R.k+' TERCAPAI':'UJIAN DIULANG',after:()=>{cur='rank';render(true);if(first)setTimeout(()=>{const fn=(window.__NOCTIS_M6__&&window.__NOCTIS_M6__.rankCine)||rankCine;fn(old,i)},300)}}}})}
VIEWS.rank=()=>{const h=ST.hr,N=RK[h+1];
  return W('RANK HUNTER',`<div style="text-align:center;padding:10px"><div class="orb" style="font-size:64px;color:${RK[h].c};text-shadow:0 0 24px ${RK[h].c}">${RK[h].k}</div><small class="muted">${rkName(h)}</small></div>
  <p class="muted" style="font-size:13px">Naik rank lewat ujian khusus melawan Penguji. Tiap rank memberi +2 semua stat dan menambah 1 slot pasukan di PvP (maks 5). Gerbang rank B butuh Rank D, rank A butuh Rank C, rank S butuh Rank B, Gerbang Karmin butuh Rank D.</p>
  <div class="m6rl">${RK.map((r,i)=>{const done=i<=h,nxt=i===h+1;return `<div class="${i===h?'cur':done?'done':''}"><b class="big" style="color:${r.c}">${r.k}</b><div>${r.re?'Re-Awakening':'Hunter Rank '+r.k}<small>${i===0?'Rank awal':'Level '+r.lv+(r.re?' • semua bab cerita • Menara lantai 60':'')+' • ujian Penguji'}</small></div>${nxt?(window.NOCTIS&&NOCTIS.prog&&!NOCTIS.prog.isExamUnlocked(i).ok?`<em class="bt muted" style="font-size:10px">${NOCTIS.prog.isExamUnlocked(i).why}</em>`:`<button class="btn sm gold bt" data-exam="${i}">UJIAN</button>`):done?'<em class="bt" style="color:#46f0a0">LULUS</em>':'<em class="bt muted">TERKUNCI</em>'}</div>`}).join('')}</div>`)};
BIND.rank=()=>document.querySelectorAll('[data-exam]').forEach(b=>b.onclick=()=>{sfx('gong');startExam(+b.dataset.exam)});
const _vs=VIEWS.status;VIEWS.status=()=>_vs().replace('<div><span>GELAR</span>',`<div><span>RANK HUNTER</span>${rkBadge(ST.hr)}</div><div><span>GELAR</span>`);
const _rt=refreshTop;refreshTop=function(){_rt.apply(this,arguments);const f=$('#fName');if(f)f.textContent=ST.name+' ['+RK[ST.hr].k+']'};

/* ---------- PVP KELAM ---------- */
const wkKey=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toISOString().slice(0,10)};
function pv(){if(!ST.pvp||ST.pvp.wk!==wkKey())ST.pvp={wk:wkKey(),pts:0,w:0,l:0,st:0,claim:0};return ST.pvp}
const PV_T=[[100,[['gold',20000],['gem',100]]],[300,[['gold',60000],['gem',250]]],[600,[['gold',150000],['gem',500],['m_core',2]]],[1000,[['gold',300000],['gem',900]]],[1600,[['gold',600000],['gem',1800]]]];
const NAMES=['Kageyama','Hana_S','Reiji','Vex','Mirae','DarkLord99','Ryuu','Selene','Taro','Nova','Kuro','Aiko'];
function mySquad(){const u=[];const ks=Object.keys(ST.shadows).filter(k=>ST.shadows[k]>0&&SHADOWS[k]).sort((a,b)=>sPow(b)-sPow(a));for(const k of ks)for(let i=0;i<ST.shadows[k]&&u.length<Math.min(5,2+ST.hr);i++)u.push({n:SHADOWS[k].n,pow:sPow(k)});
  u.unshift({n:ST.name,pow:Math.round(ST.lv*14+tot('STR')*4+tot('AGI')*2)});return u}
function foeSquad(me){const k=Math.min(1.15,.96+pv().pts*.00009),keys=Object.keys(SHADOWS);return me.map((u,i)=>({n:NAMES[Math.floor(Math.random()*NAMES.length)]+"'s "+SHADOWS[keys[Math.floor(Math.random()*keys.length)]].n,pow:Math.max(10,Math.round(u.pow*k*rr(.8,1.2)))}))}
function simPvp(A,Bq){const mk=u=>u.map(x=>({n:x.n,hp:x.pow*9+100,max:x.pow*9+100,atk:x.pow*1.1+8}));const a=mk(A),b=mk(Bq),fr=[];let turn=0;
  const snap=(msg)=>fr.push({a:a.map(x=>x.hp),b:b.map(x=>x.hp),msg});snap('PERTARUNGAN DIMULAI');
  while(a.some(x=>x.hp>0)&&b.some(x=>x.hp>0)&&turn<400){const side=turn%2?b:a,opp=turn%2?a:b,live=side.filter(x=>x.hp>0),tg=opp.filter(x=>x.hp>0);const at=live[Math.floor(turn/2)%live.length],t=tg[Math.floor(Math.random()*tg.length)];const cr=Math.random()<.15,dm=Math.round(at.atk*rr(.7,1.3)*(cr?1.7:1));t.hp=Math.max(0,t.hp-dm);snap(`${at.n} → ${t.n} -${fmt(dm)}${cr?' KRITIS':''}${t.hp<=0?' • TUMBANG':''}`);turn++}
  return {fr,win:a.some(x=>x.hp>0)}}
function playPvp(){const me=mySquad(),foe=foeSquad(me),r=simPvp(me,foe),o=document.createElement('div');o.id='m6pvp';
  const col=(u,hp,en)=>u.map((x,i)=>`<div class="u ${hp[i]<=0?'dead':''}">${x.n}<br><small>KT ${fmt(x.pow)}</small><i style="width:${hp[i]/(x.pow*9+100)*100}%"></i></div>`).join('');
  o.innerHTML=`<div class="orb" style="text-align:center">PVP KELAM</div><div class="cols"><div id="pA"></div><div class="en" id="pB"></div></div><div class="lg" id="pL"></div><button class="btn" id="pX" style="display:none">TUTUP</button>`;document.body.appendChild(o);sfx('gong');
  let i=0;(function step(){const f=r.fr[i];$('#pA').innerHTML='<b>SQUAD ANDA</b>'+col(me,f.a);$('#pB').innerHTML='<b style="color:#ff4d6a">LAWAN</b>'+col(foe,f.b);$('#pL').textContent=f.msg;if(i>0)sfx('hitN');
    if(++i<r.fr.length){setTimeout(step,i<4?600:260);return}
    const P=pv();let d;if(r.win){d=30+Math.min(20,P.st*5);P.pts+=d;P.w++;P.st++;addGold(5000+me.length*1500);sfx('n_success')}else{d=-15;P.pts=Math.max(0,P.pts-15);P.l++;P.st=0;sfx('fail')}
    save();$('#pL').innerHTML=`<b style="color:${r.win?'#46f0a0':'#ff4d6a'};font-size:20px">${r.win?'MENANG':'KALAH'}</b> • ${d>0?'+':''}${d} poin`;const x=$('#pX');x.style.display='';x.onclick=()=>{o.remove();render()}})()}
// Diperbaiki (F-09): tampilan PvP lama dihapus karena sudah digantikan Uji Formasi di modul f4.

/* ---------- PASANG KE HP ---------- */
addEventListener('beforeinstallprompt',e=>e.preventDefault());
if('serviceWorker' in navigator&&window.NOCTIS_PWA===true&&/^https?:/.test(location.protocol)&&!window.Capacitor){fetch('sw.js',{method:'HEAD'}).then(r=>{if(r.ok)return navigator.serviceWorker.register('sw.js')}).catch(e=>{if(window.NOCTIS&&NOCTIS.logError)NOCTIS.logError('sw',e)});}

/* ---------- NAMA & FOTO PROFIL ---------- */
const initial=()=>(ST.name||'?').trim().charAt(0).toUpperCase();
const avHtml=(cls)=>{const pfp=NOCTIS.safeProfileImage(ST.pfp);return pfp?`<img class="${NOCTIS.escHtml(String(cls||''))}" src="${NOCTIS.escHtml(pfp)}" alt="">`:NOCTIS.escHtml(initial())};
function renameModal(){if($('#m6nm'))return;const d=document.createElement('div');d.id='m6nm';
  d.innerHTML=`<div><b class="orb">GANTI NAMA</b><input id="m6in" maxlength="16" value="${NOCTIS.escHtml(ST.name||'')}" placeholder="2-16 karakter"><small class="muted" id="m6er" style="color:#ff4d6a"></small><div class="r"><button class="btn sm" id="m6c">BATAL</button><button class="btn sm gold" id="m6s">SIMPAN</button></div></div>`;
  document.body.appendChild(d);const inp=$('#m6in');inp.focus();inp.select();
  const ok=()=>{const v=inp.value.trim().replace(/\s+/g,' ');if(v.length<2||v.length>16){$('#m6er').textContent='Nama harus 2-16 karakter.';sfx('denied');return}
    if(!/^[\p{L}\p{N} _.\-']+$/u.test(v)){$('#m6er').textContent='Hanya huruf, angka, spasi, - _ . \'';sfx('denied');return}
    ST.name=v;save();d.remove();sfx('n_success');notify('success','NAMA DIUBAH','Selamat datang, '+v+'.');render()};
  $('#m6s').onclick=ok;$('#m6c').onclick=()=>d.remove();inp.onkeydown=e=>{if(e.key==='Enter')ok();if(e.key==='Escape')d.remove()};d.onclick=e=>{if(e.target===d)d.remove()}}
function pickPhoto(){const f=document.createElement('input');f.type='file';f.accept='image/*';
  f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;if(!/^image\//.test(file.type)){notify('error','FILE SALAH','Pilih file gambar.');return}
    const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{const S=160,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),m=Math.min(im.width,im.height);
      x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);URL.revokeObjectURL(url);ST.pfp=c.toDataURL('image/jpeg',.85);save();sfx('equip');notify('success','FOTO PROFIL','Foto profil diperbarui.');render()};
    im.onerror=()=>{URL.revokeObjectURL(url);notify('error','GAGAL','Gambar tidak bisa dibaca.')};im.src=url};f.click()}
const _vs2=VIEWS.status;VIEWS.status=()=>_vs2().replace('<div class="prof">',`<div class="m6pf"><div class="m6av" id="m6Av" title="Ganti foto">${avHtml()}</div><div><b class="orb" style="font-size:16px">${NOCTIS.escHtml(ST.name)}</b><small class="muted" style="display:block">${rkBadge(ST.hr)}</small><div class="bts"><button class="btn sm" id="m6Rn">GANTI NAMA</button><button class="btn sm" id="m6Ph">FOTO PROFIL</button>${ST.pfp?'<button class="btn sm" id="m6Pd">HAPUS FOTO</button>':''}</div></div></div><div class="prof">`);
const _bs2=BIND.status;BIND.status=()=>{_bs2&&_bs2();const a=$('#m6Rn'),b=$('#m6Ph'),c=$('#m6Av'),d=$('#m6Pd');if(a)a.onclick=()=>{sfx('click');renameModal()};if(b)b.onclick=()=>{sfx('click');pickPhoto()};if(c)c.onclick=()=>{sfx('click');pickPhoto()};if(d)d.onclick=()=>{ST.pfp=null;save();sfx('close');render()}};
const _rt2=refreshTop;refreshTop=function(){_rt2.apply(this,arguments);const f=$('#fName');if(!f)return;let a=$('#m6TopAv');const pfp=NOCTIS.safeProfileImage(ST.pfp);if(pfp){if(!a){a=document.createElement('img');a.id='m6TopAv';a.className='m6topav';f.before(a)}if(a.src!==pfp)a.src=pfp}else if(a)a.remove()};

/* ---------- OPTIMASI BATTLE (pengatur kualitas otomatis) ---------- */
const GV={lv:0,run:false};ST.set.perf=ST.set.perf||'auto';
function govApply(){applyGfx();const g=GFX,l=GV.lv;if(l>=1){g.part*=.6;g.bloom*=.6}if(l>=2){g.part=Math.min(g.part,.3);g.bloom*=.4;g.dpr=Math.min(g.dpr,1.5)}if(l>=3){g.part=.2;g.bloom=0;g.dpr=1}}
function govStart(){if(GV.run)return;GV.run=true;GV.lv=ST.set.perf==='auto'?(GV.mem||0):0;if(GV.lv)govApply();let last=performance.now(),acc=0,n=0,t0=last,warm=1600;
  (function f(now){if(!B.on){GV.run=false;GV.mem=Math.max(0,GV.lv-1);if(GV.lv){GV.lv=0;applyGfx()}return}
    const dt=now-last;last=now;if(dt<250){acc+=dt;n++}
    if(ST.set.perf==='auto'&&now-t0>warm&&n>20){const fps=1000/(acc/n),tg=GFX.fps===30?30:60;if(fps<tg*.82&&GV.lv<3){GV.lv++;govApply();warm=1200}acc=0;n=0;t0=now}
    else if(now-t0>warm&&n>20){acc=0;n=0;t0=now}
    requestAnimationFrame(f)})(last)}
NOCTIS.scheduler.every('inbtCls',300,()=>{try{const on=!!(window.B&&window.B.on);document.body.classList.toggle('inbt',on);if(on)govStart()}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}},{runWhileHidden:false});
const _vset3=VIEWS.set;VIEWS.set=()=>_vset3()+W('OPTIMASI BATTLE',`<p class="muted" style="font-size:12px;margin-bottom:8px">Mode otomatis menurunkan efek glow, partikel, dan resolusi efek hanya saat FPS turun, lalu mengembalikannya setelah battle. Pilih MATI kalau mau kualitas penuh terus.</p><button class="btn ${ST.set.perf==='auto'?'gold':''}" id="m6pf1">OTOMATIS</button> <button class="btn ${ST.set.perf!=='auto'?'gold':''}" id="m6pf2">MATI (KUALITAS PENUH)</button>`);
const _bset3=BIND.set;BIND.set=()=>{_bset3&&_bset3();const a=$('#m6pf1'),b=$('#m6pf2');if(a)a.onclick=()=>{ST.set.perf='auto';save();sfx('click');render()};if(b)b.onclick=()=>{ST.set.perf='off';save();sfx('click');render()}};
M6.f={mySquad,startExam,rankCine,exprNow,playPvp};
/* ---------- PERK RANK, DATA, KONTROL, TUTORIAL ---------- */
const GR_NEED={E:0,D:0,C:0,B:1,A:2,R:1,S:3};
const _eg6=enterGate;enterGate=function(g){try{if(!g.mode||g.mode==='gate'){const n=GR_NEED[g.r]||0;if(ST.hr<n){notify('error','RANK KURANG','Gerbang rank '+(g.r==='R'?'Karmin':g.r)+' butuh Hunter Rank '+RK[n].k+'. Ambil ujiannya di tab RANK.');sfx('denied');return}}}catch(e){window.NOCTIS&&NOCTIS.logError('auto',e)}return _eg6.apply(this,arguments)};
const _bn6=bonus;bonus=function(k){return _bn6(k)+(['STR','AGI','VIT','INT','PER'].includes(k)?ST.hr*2:0)};
function exportSave(){const bl=new Blob([JSON.stringify(ST)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='noctis-save-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600);notify('success','EKSPOR SAVE','File save diunduh. Simpan di tempat aman.')}
function importSave(){const f=document.createElement('input');f.type='file';f.accept='.json,.txt,application/json,text/plain';f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const raw=NOCTIS.decodeSave(String(r.result||''));if(typeof raw.lv!=='number'||!raw.inv)throw 0;const x=NOCTIS.migrateSave(raw,DEF());
  confirmBox('IMPOR SAVE','Progres sekarang diganti dengan isi file ('+NOCTIS.escHtml(x.name||'?')+' • Level '+x.lv+'). Lanjutkan?',()=>{for(const k of Object.keys(ST))delete ST[k];Object.assign(ST,x);save();window.__leaving=1;location.reload()},'GANTI')}catch(e){NOCTIS.logError('importFile',e);notify('error','FILE TIDAK VALID','Bukan file save yang benar.')}};r.readAsText(file)};f.click()}
NOCTIS.exportSave=exportSave;
NOCTIS.importSave=importSave;
function applyCtl(){const s=ST.set||{},scale=NOCTIS.safeButtonScale(s.btnScale);document.documentElement.style.setProperty('--bs',scale/100);document.body.classList.toggle('lefty',!!s.lefty)}
applyCtl();
const TUT=[['SELAMAT DATANG','Mulai dari GERBANG E Tingkat 1 untuk mengikuti alur Tujuh Nyala, lalu CERITA, UJI RANK, dan MENARA FAJAR. Pulihkan HP sebelum masuk.'],['RANK HUNTER','Buka KARAKTER > RANK untuk ujian naik rank. Tiap rank memberi +2 semua stat dan membuka Gerbang berikutnya.'],['EQUIPMENT & GELAR','Di INVENTORI, tombol AUTO EQUIP memasang item terkuat. Di GELAR kamu bisa memakai sampai 3 gelar sekaligus.'],['PROFIL','Di STATUS kamu bisa ganti nama dan foto profil dari galeri HP.'],['BATTLE','Tahan SERANG untuk combo, HINDAR untuk menghindar, dan isi bar ULT untuk jurus pamungkas. AUTO bisa dinyalakan kalau capek.'],['UJI FORMASI & DATA','Menu PASUKAN > UJI FORMASI untuk simulasi squad melawan formasi ujian berhadiah sekali klaim. Di PENGATURAN ada Arsip Komik Visual & ekspor/impor save.']];

const _vset4=VIEWS.set;VIEWS.set=()=>_vset4()+W('DATA & KONTROL',`
<label class="muted" style="font-size:12px;display:block">Ukuran tombol battle: <b id="m6bsv">${NOCTIS.safeButtonScale(ST.set.btnScale)}%</b></label><input type="range" id="m6bs" min="80" max="130" step="5" value="${NOCTIS.safeButtonScale(ST.set.btnScale)}" style="width:100%;margin:6px 0 12px">
<button class="btn sm ${ST.set.lefty?'gold':''}" id="m6Lf">MODE KIDAL: ${ST.set.lefty?'ON':'OFF'}</button><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" id="m6Ex">EXPORT JSON</button><button class="btn sm" id="m6Im">IMPOR FILE</button></div>`);
const _bset4=BIND.set;BIND.set=()=>{_bset4&&_bset4();const g=id=>$(id);if(g('#m6Tu'))g('#m6Tu').onclick=()=>{ST.tut={bt:0};ST.tut6=1;save();notify('info','TUTORIAL','Tutorial Oracle dan panduan battle akan diulang.')};
  if(g('#m6bs'))g('#m6bs').oninput=e=>{ST.set.btnScale=+e.target.value;$('#m6bsv').textContent=e.target.value+'%';applyCtl()};if(g('#m6bs'))g('#m6bs').onchange=()=>save();
  if(g('#m6Lf'))g('#m6Lf').onclick=()=>{ST.set.lefty=!ST.set.lefty;applyCtl();save();sfx('click');render()};if(g('#m6Ex'))g('#m6Ex').onclick=NOCTIS.exportSave;if(g('#m6Im'))g('#m6Im').onclick=NOCTIS.importSave};
M6.f.simPvp=simPvp;M6.f.foeSquad=foeSquad;

render(true);
})();

document.addEventListener('contextmenu',e=>{const t=e.target;if(t&&t.closest&&t.closest('input,textarea,[contenteditable]'))return;if(t&&t.closest&&t.closest('canvas,#bt,#gstage,#pad,.btn,.skB,.eq,.nav'))e.preventDefault()});

{const _v=VIEWS.set;VIEWS.set=()=>_v()+'<div style="text-align:center;padding:14px;opacity:.5;font-size:12px;user-select:none">NOCTIS • v'+NOCTIS.meta.ver+' '+NOCTIS.meta.build+'</div><div style="text-align:center;margin-bottom:10px"><button class="btn sm red" id="exitGame">KELUAR GAME</button></div>';
document.addEventListener('click',e=>{if(e.target.id==='exitGame')askExit()})}

/* tombol Back Android: tutup jendela / kembali ke Status dulu, baru keluar */
{let armed=false,leaving=false;
window.askExit=()=>confirmBox('KELUAR GAME','Progres disimpan otomatis. Yakin mau keluar?',()=>setTimeout(()=>confirmBox('KONFIRMASI TERAKHIR','Benar-benar keluar dari game sekarang?',()=>{save();leaving=true;window.__leaving=1;
  const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(A&&A.exitApp){A.exitApp();return}
  if(armed){armed=false;history.back()}else history.back();
  setTimeout(()=>{window.close();setTimeout(()=>{leaving=false;window.__leaving=0;notify('info','SIAP DITUTUP','Progres tersimpan. Tutup tab atau aplikasi ini.')},300)},400)},'YA, KELUAR'),300),'LANJUT');
addEventListener('beforeunload',e=>{try{if(typeof save==='function')save();if(window.NOCTIS_SLOTS&&typeof NOCTIS_SLOTS.saveAuto==='function')NOCTIS_SLOTS.saveAuto(true)}catch(err){window.NOCTIS&&NOCTIS.logError('unloadSave',err)}if(!window.__leaving&&!window.__noSave&&window.ST){e.preventDefault();e.returnValue=''}});
const arm=()=>{if(!armed&&!leaving){history.pushState({noctis:1},'');armed=true}};
addEventListener('pointerup',arm,true);
addEventListener('popstate',()=>{armed=false;if(leaving){history.back();return}const m=document.getElementById('modal'),n=document.getElementById('m6nm');
  if(m&&m.classList.contains('on'))document.getElementById('mNo').click();
  else if(n)n.remove();
  else if(B.on)notify('info','BATTLE BERLANGSUNG','Pakai tombol KABUR untuk keluar.');
  else if(cur!=='status')document.querySelector('#nav [data-t="status"]').click();
  else askExit();
  arm()})}
;
