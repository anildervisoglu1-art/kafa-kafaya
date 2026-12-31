/* Bir parmak yön tuşunda basılıyken öteki parmak her tuşa basar: hiçbir dokunuş boşa gitmemeli.
   node test/ikiparmak.js (127.0.0.1:8123 açık olmalı) */
const {chromium}=require('playwright');let kotu=0,top=0;(async()=>{const b=await chromium.launch();
await Promise.all([[844,390],[568,320],[390,844]].map(async([w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>{kotu++;console.log('HATA',e.message)});await p.addInitScript(()=>localStorage.setItem('kk.kontrol','1'));await p.goto('http://127.0.0.1:8123/');await p.waitForTimeout(700);const cd=await c.newCDPSession(p);
for(const s of ['#hQuick','#pGo','#pGo','#hOk']){await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(250)}await p.waitForTimeout(4200);
await p.evaluate(()=>{window.D={};for(const e of document.querySelectorAll('#hud button,#ctl button')){const n=e.id;for(const t of ['pointerdown','pointerup','click'])e.addEventListener(t,()=>{D[n+t]=(D[n+t]||0)+1})}});
const yer=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},s);
const T=(type,L)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:L.map(([x,y,id])=>({x,y,id}))});
const tus=await p.evaluate(()=>[...document.querySelectorAll('#hud button,#ctl button')].filter(e=>e.getClientRects().length).map(e=>'#'+e.id));
for(const joy of [false,true])for(const s of tus)for(let k=0;k<4;k++){const scr=await p.evaluate(()=>{const A=KK.A;if(A.scr==='sets')document.querySelector('#zGo').click();A.m.time=80;A.m.f.forEach(f=>{f.stun=0});return A.scr});const j=await yer('#joy'),q=await yer(s);if(!q||!j){kotu++;console.log(w,s,'yok');continue}
await p.evaluate(()=>{D={}});if(joy){await T('touchStart',[[...j,1]]);await T('touchMove',[[j[0]+(h>w?0:30),j[1]+(h>w?30:0),1]])}
const J=joy?[[j[0]+(h>w?0:30),j[1]+(h>w?30:0),1]]:[];await T('touchStart',[...J,[...q,2]]);await p.waitForTimeout(45);await T('touchEnd',joy?[[...q,2]]:[]);await p.waitForTimeout(90);
const r=await p.evaluate(s=>({d:D[s+'pointerdown']|0,u:D[s+'pointerup']|0,c:D[s+'click']|0,scr:KK.A.scr,x:KK.inp.x}),s.slice(1));top++;
const ok=s==='#bPause'?r.scr==='sets':s==='#gFull'?r.c===1:r.d===1&&r.u===1;if(!ok){kotu++;console.log(w,'KALDI',joy?'joystick basılı':'tek parmak',s,JSON.stringify(r))}if(joy&&s!=='#bPause'&&!(r.x>.2)){kotu++;console.log(w,'KALDI joystick bırakıldı',s,r.x)}
if(joy)await T('touchEnd',[]);await p.waitForTimeout(k%2?450:60)}
// parmak joystick'te kalmışken menü düğmeleri: Devam, ayar, Rövanş, Ana menü; tek dokunuş tek tıklama
const j=[60,h/2];const bas=async(s,ad,sart)=>{await p.waitForTimeout(250);const q=await yer(s);if(!q){kotu++;console.log(w,'KALDI',ad,'yok');return}await p.evaluate(s=>{window.TS=0;document.querySelector(s).addEventListener('click',()=>TS++)},s);await T('touchStart',[[...j,1]]);await T('touchStart',[[...j,1],[...q,2]]);await p.waitForTimeout(45);await T('touchEnd',[[...q,2]]);await p.waitForTimeout(150);const r=await p.evaluate(()=>[TS,KK.A.scr]);await T('touchEnd',[]);top++;if(r[0]!==1||!r[1].match(sart)){kotu++;console.log(w,'KALDI iki parmak',ad,r.join())}};
await p.evaluate(()=>{if(KK.A.scr==='sets')document.querySelector('#zGo').click()});await p.waitForTimeout(100);await bas('#bPause','Duraklat','sets');await bas('#zGo','Devam','game');
for(const [s,ad,sart] of [['#eAgain','Rövanş','game'],['#eHome','Ana menü','home']]){await p.evaluate(()=>{KK.A.m.giris=0;KK.A.m.score=[4,1];KK.A.m.state='play';KK.A.m.time=.03});await p.waitForFunction(()=>KK.A.scr==='end',null,{timeout:15000});await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#adam').click());await bas(s,ad,sart)}
console.log(w,'denenen tuşlar',tus.join(' '))}));console.log('dokunuş',top,kotu?'KALAN '+kotu:'HEPSİ GEÇTİ');process.exit(kotu?1:0)})()
