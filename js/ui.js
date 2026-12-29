// Ekranlar, kontroller, oyun döngüsü ve çevrim içi eşitleme
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], by=id=>PLAYERS.find(p=>p.id===id);
const store={get(k,d){ try{ const v=localStorage.getItem('kk.'+k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },set(k,v){ try{ localStorage.setItem('kk.'+k,JSON.stringify(v)); }catch(e){} }};
const opt=Object.assign({snd:true,jb:false,size:1,pos:1,swap:false,lay:null,dbg:false,pm:0,ml:0,st:0,sv:0},store.get('opt',{}));
const A={scr:'home',mode:'quick',me:by(store.get('me','anil'))||PLAYERS[0],opp:by('bilal'),level:store.get('lvl',1),act:0,m:null,live:false,paused:false,lad:store.get('lad',0),side:0};
const stage=$('#stage'), scene=new Scene($('#cv'));

/* --- Sahne boyutu: dokunmatik cihaz dikeyse oyunu yan çevir --- */
let rot=false,SW=0,SH=0;
function layout(){ const w=innerWidth,h=innerHeight,was=rot; rot=h>w&&matchMedia('(pointer:coarse)').matches; SW=rot?h:w; SH=rot?w:h; stage.style.width=SW+'px'; stage.style.setProperty('--u',Math.min(SH/100,SW*.0052)+'px'); stage.style.height=SH+'px'; stage.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'none'; scene.resize(SW,SH,opt.size); $('#ctl').dataset.pos=opt.pos; $('#ctl').dataset.size=opt.size; $('#ctl').style.setProperty('--k',scene.k+'px'); $('#ctl').style.setProperty('--strip',scene.strip+'px'); keysPlace(); if(was!==rot) relAll(); }
/* Tuş yerleri: oyuncu sürüklediyse merkezleri ekran oranı olarak opt.lay'de durur; yoksa CSS'teki yer geçerli */
const KEYS=['kFoot','kHead','kPow','kJump','joy'], slot=k=>opt.swap?({kFoot:'kHead',kHead:'kFoot'})[k]||k:k; // yer değiştirme: iki tuş birbirinin yuvasına geçer
const keyTop=()=>Math.max(62,SH*.2); // tabela ve düğmelerin olduğu üst şerit boş kalır
const keyHit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2+4;
const keyIn=a=>{ a.x=clamp(a.x,a.w/2+2,SW-a.w/2-2); a.y=clamp(a.y,keyTop()+a.h/2,SH-a.h/2-2); };
function keyRects(){ const z=$('#joyZone'); return KEYS.map(k=>{ const e=$('#'+k),j=k==='joy'; return {k,w:e.offsetWidth,h:e.offsetHeight,x:e.offsetLeft+(j?z.offsetLeft:0)+e.offsetWidth/2,y:e.offsetTop+(j?z.offsetTop:0)+e.offsetHeight/2}; }).filter(a=>a.w>0); }
function keysApart(L){ L.forEach(keyIn); for(let n=0;n<80;n++){ let hit=false; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a=L[i],b=L[j]; if(!keyHit(a,b)) continue; hit=true; const dx=(a.w+b.w)/2+5-Math.abs(a.x-b.x),dy=(a.h+b.h)/2+5-Math.abs(a.y-b.y),q=dx<dy?'x':'y',s=(a[q]<b[q]?-1:1)*Math.min(dx,dy)/2; a[q]+=s; b[q]-=s; keyIn(a); keyIn(b); } if(!hit) return true; } return false; }
function keyPut(a){ const e=$('#'+a.k),z=$('#joyZone'); let x=a.x-a.w/2,y=a.y-a.h/2;
  if(a.k==='joy'){ const rt=a.x>SW/2,top=Math.min(SH*.26,y); z.style.left=rt?'54%':'0'; z.style.height=SH-top+'px'; joyHome=[x-(rt?z.offsetLeft:0),y-top]; [x,y]=joyHome; }
  e.style.left=x+'px'; e.style.top=y+'px'; e.style.right=e.style.bottom='auto'; }
function keysPlace(){ if($('#ctl').hidden) return; const z=$('#joyZone'); joyHome=null; z.style.left=z.style.height=''; for(const k of KEYS){ const s=$('#'+k).style; s.left=s.top=s.right=s.bottom=''; }
  $('#ctl').classList.toggle('swp',opt.swap&&!opt.lay); if(!opt.lay) return; const L=keyRects(); for(const a of L){ const p=opt.lay[slot(a.k)]; if(p){ a.x=p[0]*SW; a.y=p[1]*SH; } } keysApart(L); L.forEach(keyPut); }
function keysSave(L){ const o=opt.lay||{}; for(const a of L) o[slot(a.k)]=[+(a.x/SW).toFixed(4),+(a.y/SH).toFixed(4)]; opt.lay=o; store.set('opt',opt); }
let joyHome=null;
const loc=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
let rz; const relay=()=>{ clearTimeout(rz); rz=setTimeout(layout,80); }; addEventListener('resize',relay); addEventListener('orientationchange',()=>{ relay(); setTimeout(layout,450); });

/* --- Sürüm: yeni sürüm çıktıysa ana menüdeyken kendiliğinden yenilenir --- */
const VER=+((document.querySelector('script[src*="ui.js"]')||{src:''}).src.match(/v=(\d+)/)||[0,0])[1]; $('#ver').textContent=VER?'Sürüm '+VER:''; let verT=-1e9,verN=0;
async function checkVer(){ if(!VER||Net.inClaude()) return; const n=performance.now();
  try{ if(n-verT>60000){ verT=n; const t=await (await fetch(location.pathname+'?n='+Date.now(),{cache:'no-store'})).text(); verN=+(t.match(/ui\.js\?v=(\d+)/)||[0,0])[1]; }
    if(verN>VER&&A.scr==='home'&&!O.c&&sessionStorage.getItem('yeni')!==String(verN)){ sessionStorage.setItem('yeni',verN); const u=new URL(location.href); u.searchParams.set('g',verN); location.replace(u); } }catch(e){} }

/* --- Ekran geçişi --- */
function show(id){ A.scr=id; $('#ask').hidden=true; $$('.scr').forEach(s=>s.hidden=s.id!==id); const g=id==='game'; $('#hud').hidden=!g; $('#ctl').hidden=!g&&id!=='edit'; $('#ctl').classList.toggle('edit',id==='edit'); keysPlace(); $('#dim').className=g||id==='edit'?'':id==='home'?'home':'full'; if(!g) relAll(); if(id==='home'){ checkVer(); $('#hLadS').textContent=A.lad>=9?'Kupa sende':`${A.lad}/9`; } }
let toastT; function toast(t){ const e=$('#toast'); e.textContent=t; e.style.left=''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),1500); }
const draw=(cv,sp)=>{ const c=cv.getContext('2d'); c.clearRect(0,0,cv.width,cv.height); const k=Math.min(cv.width/sp.width,cv.height/sp.height); c.drawImage(sp,(cv.width-sp.width*k)/2,(cv.height-sp.height*k)/2,sp.width*k,sp.height*k); };
const tap=(el,fn)=>el.addEventListener('click',e=>{ Snd.init(); fn(e); });

/* --- Kartlar ve seçim ekranı --- */
function card(p){ const k=STAT_KEYS, d=document.createElement('div'); d.className='card'; d.style.setProperty('--c',p.col); d.style.setProperty('--c2',p.col2);
  const it=x=>`<dt>${STAT_NAMES[x]}</dt><dd class="${p.s[x]>=85?'hi':p.s[x]<45?'lo':''}">${p.s[x]}</dd>`;
  d.innerHTML=`<div class="top"><div class="ov">${p.ovr}<small>${p.pos}</small></div><canvas width="260" height="260"></canvas><div class="no">${p.no}</div></div><h3>${p.name}</h3><div class="nk">${p.nick} · ${p.style} tarzı</div><dl>${k.slice(0,7).map((x,i)=>it(x)+it(k[i+7])).join('')}</dl><div class="pw">${opt.pm<3?`<b>${p.power.n}:</b> ${p.power.d}`:p.desc}</div>`;
  draw(d.querySelector('canvas'),headSprite(p,'n')); return d; }
// İki oyuncuyu OVR, arketip ve Kafa/Ayak/Hız barlarıyla karşılaştırır
function compare(el,a,b){ const row=(n,k)=>{ const x=a.core[k],y=b&&b.core[k]; return `<div class="cr"><b class="${b&&x>y?'up':''}">${x}</b><i class="l"><u style="width:${x}%;background:${a.col}"></u></i><span>${n}</span><i><u style="width:${y||0}%;background:${b?b.col:'none'}"></u></i><b class="${b&&y>x?'up':''}">${b?y:'–'}</b></div>`; };
  const hd=p=>p?`<div class="ch"><b>${p.name} <em>${p.ovr}</em></b><small>${p.tag}</small></div>`:'<div class="ch"><b>?</b></div>'; el.innerHTML=`<div class="hd">${hd(a)}${hd(b)}</div>`+row('Kafa','kafa')+row('Ayak','ayak')+row('Hız','hiz'); }
const ladderList=()=>LADDER.filter(i=>i!==A.me.id);
function renderPick(){
  const on=A.mode==='online', la=A.mode==='ladder'; if(la) A.opp=by(ladderList()[Math.min(A.lad,8)]);
  const a=$('#cA'),b=$('#cB'); a.replaceChildren(); b.replaceChildren(); a.className='cardbox'+(A.act?' off':''); b.className='cardbox r'+(A.act||la||on?'':' off');
  const tag=t=>{ const s=document.createElement('span'); s.className='tag'; s.textContent=t; return s; };
  a.append(tag(on&&O.ready?'Sen · hazır':!on&&!la&&A.act?'Sen · değiştir':'Sen'),card(A.me));
  if(on&&!O.pick){ const e=document.createElement('div'); e.className='empty'; e.textContent='Arkadaşın seçiyor…'; b.append(e); }
  else b.append(tag(on?(O.oready?'Arkadaşın · hazır':'Arkadaşın'):la?`${A.lad+1}. maç`:A.act?'Rakip':'Rakip · değiştir'),card(on?O.pick:A.opp));
  $('#pTitle').textContent=on||la?'Karakterini seç':A.act?'2. Rakibini seç':'1. Karakterini seç'; // hızlı maç iki adım: önce sen, sonra rakip
  $('#pInfo').textContent=on?`Oda kodu ${O.c.code}`:la?(A.lad>=9?'Kupayı kazandın!':'9 rakip, 1 kupa'):POWER_MODES[opt.pm][1];
  if(on&&O.pick) $('#pInfo').textContent=opt.pm>2||O.pm>2?'Güçler kapalı: '+(opt.pm>2?'sen öyle seçtin':'arkadaşın öyle istedi'):`Güç: sen ${POWER_MODES[opt.pm][0]}, arkadaşın ${POWER_MODES[O.pm][0]}`;
  if(on&&O.pick&&(O.ready||O.oready)) $('#pInfo').textContent=O.ready?'Hazırsın, arkadaşın bekleniyor…':'Arkadaşın hazır, seni bekliyor';
  if(on&&O.pick&&!O.ready&&!O.oready&&O.v!==VER) $('#pInfo').textContent=O.v<VER?'Arkadaşında eski sürüm var, oyunu kapatıp açsın':'Sende eski sürüm var, oyunu kapatıp aç';
  $$('#pwr button').forEach((x,i)=>{ x.classList.toggle('on',i===opt.pm); x.setAttribute('role','radio'); x.setAttribute('aria-checked',i===opt.pm); x.disabled=on&&O.ready; });
  // maç türü: hızlı maçta 1. adımda, çevrim içinde zorluğun yerinde; odada ortaktır, son değiştirenin seçimi geçer
  const step1=!on&&!la&&!A.act; $('#mln').hidden=la||(!on&&!step1); $$('#mln button').forEach((x,i)=>{ const v=on?O.ml:opt.ml; x.classList.toggle('on',i===v); x.setAttribute('role','radio'); x.setAttribute('aria-checked',i===v); x.disabled=on&&(O.ready||O.oready); });
  $('#lvl').hidden=on||step1; $$('#lvl button').forEach(x=>{ x.classList.toggle('on',+x.dataset.l===A.level); x.setAttribute('role','radio'); x.setAttribute('aria-checked',+x.dataset.l===A.level); });
  compare($('#pCmp'),A.me,on?O.pick:A.opp);
  $('#path').innerHTML=la?ladderList().map((_,i)=>`<i class="${i<A.lad?'w':i===A.lad?'now':''}"></i>`).join(''):'';
  const go=$('#pGo'); go.textContent=on?(O.ready?'Hazırı geri al':'Hazırım'):la&&A.lad>=9?'Baştan başla':!la&&!A.act?'Rakibini seç':'Maça çık'; go.classList.toggle('flat',on&&O.ready);
  $$('#grid button').forEach(x=>{ x.classList.toggle('on',x.dataset.i===A.me.id); x.classList.toggle('op',!on&&!la&&x.dataset.i===A.opp.id&&A.opp!==A.me); });
}
PLAYERS.forEach(p=>{ const b=document.createElement('button'); b.dataset.i=p.id; b.setAttribute('aria-label',p.name); b.style.setProperty('--c',p.col); b.style.setProperty('--c2',p.col2); const c=document.createElement('canvas'); c.width=c.height=170; draw(c,headSprite(p,'n')); b.append(c); $('#grid').append(b);
  tap(b,()=>{ if(A.mode==='online'){ if(O.ready) return; A.me=p; O.c.set({pick:p.id}); } else if(A.mode==='quick'&&A.act) A.opp=p; else A.me=p; store.set('me',A.me.id); renderPick(); }); });
tap($('#cA'),()=>{ A.act=0; renderPick(); }); tap($('#cB'),()=>{ if(A.mode==='quick'){ A.act=1; renderPick(); } });
$$('#lvl button').forEach(b=>tap(b,()=>{ A.level=+b.dataset.l; store.set('lvl',A.level); renderPick(); }));
MATCH_MODES.forEach(([n],i)=>{ const b=document.createElement('button'); b.textContent=n; $('#mln').append(b); tap(b,()=>{ const on=A.mode==='online'; if(on&&(O.ready||O.oready)) return; opt.ml=i; store.set('opt',opt); if(on&&O.c){ O.ml=i; O.c.set({ml:[i,++O.mln]}); } renderPick(); if(!on) $('#pInfo').textContent=MATCH_MODES[i][1]; }); });
POWER_MODES.forEach(([n],i)=>{ const b=document.createElement('button'); b.textContent=n; $('#pwr').append(b); tap(b,()=>{ if(A.mode==='online'&&O.ready) return; opt.pm=i; store.set('opt',opt); if(A.mode==='online'&&O.c) O.c.set({pm:i}); renderPick(); }); });
tap($('#pGo'),()=>{ if(A.mode==='online'){ if(O.ready) setReady(false); else openPrep(); return; } if(A.mode==='ladder'&&A.lad>=9){ A.lad=0; store.set('lad',0); renderPick(); return; } if(A.mode==='quick'&&!A.act){ A.act=1; renderPick(); return; } openPrep(); });
/* Maç öncesi hazırlık: özel güç, zıplama, tuşlar. saha ve gol sevinci. Karakter seçiminden sonra her maçtan önce çıkar; rövanşta çıkmaz. */
function openPrep(){ if(!thumbs){ thumbs=1; $$('#hSt canvas').forEach((cv,i)=>stageThumb(cv,i)); } pv.f=null; renderPrep(); show('prep'); requestAnimationFrame(preview); }
let thumbs=0,prepTab=0; const pv={s:new Scene($('#hCel'),true),f:null,t:0,l:0};
function stageThumb(cv,i){ const q=new Scene(cv); q.vh=520; q.vw=W; q.gy=400; q.stg=i; q.t=3; const c=q.c,k=cv.width/W; c.setTransform(k,0,0,cv.height/360,0,-150*cv.height/360); buildStage(520,400,.2,i).forEach(L=>c.drawImage(L,-PAD,0,W+PAD*2,520)); q.weather(i,0,W,520); }
// Seçilen gol sevincini kendi karakterinle gösterir
function preview(n){ if(A.scr!=='prep') return; requestAnimationFrame(preview); if(prepTab) return; const q=pv.s,c=q.c,dt=Math.min(.05,(n-pv.l)/1000||0); pv.l=n; if(!pv.f||pv.f.def!==A.me){ pv.f=new Fighter(A.me,0); pv.f.x=W/2; pv.f.y=0; pv.f.ground=true; pv.t=0; }
  pv.t=(pv.t+dt)%2.1; q.t+=dt; q.sv=[opt.sv,0]; q.goalA={t:pv.t+.1,h:''}; const k=q.cv.height/238; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,q.cv.width,q.cv.height); c.setTransform(k,0,0,k,q.cv.width/2-(W/2+(opt.sv===3?110:0))*k,q.cv.height-22*k);
  c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(pv.f.x+q.cx[0],6,42,8,0,0,7); c.fill(); q.fighter({state:'goal',lastGoal:0,f:[pv.f,pv.f],score:[1,0]},pv.f,dt,{}); }
function renderPrep(){ const p=A.me,on=A.mode==='online',pm=opt.pm,off=pm>2||(on&&O.pick&&O.pm>2); draw($('#prep canvas'),headSprite(p,'g')); $('#prep .box').style.setProperty('--c',p.col);
  $('#hPow').textContent=p.power.n; $('#hDesc').textContent=p.power.d; $('#hHowTo').textContent=off?'Bu maçta güçler kapalı'+(pm>2?'.':', arkadaşın öyle seçti.'):p.power.h; $('#hPmT').textContent=POWER_MODES[pm][1];
  const seg=(id,v)=>$$(id+' button').forEach((b,i)=>{ b.classList.toggle('on',i===v); b.setAttribute('aria-pressed',i===v); }); seg('#hPm',pm); seg('#hJb',+opt.jb); seg('#hSize',opt.size); seg('#hSwap',+opt.swap);
  $('#hJbT').textContent=opt.jb?'Sağdaki Zıpla tuşuna basarsın, joystick yalnızca koşturur.':"Joystick'i yukarı ya da çapraz yukarı itince zıplarsın. Kısa itiş alçak, uzun itiş yüksek."; seg('#hTab',prepTab); $('#hV').hidden=prepTab!==0; $('#hK').hidden=prepTab!==1; seg('#hSt',on?O.st:opt.st); seg('#hSv',opt.sv); $('#hStT').textContent=on?'Saha ikinizde de aynı olur, son seçen belirler.':'Yalnızca görüntü değişir, top hepsinde aynı.'; $('#hOk').textContent=on?'Tamam, hazırım':'Tamam, maça çık'; $('#hInfo').textContent=on?(O.oready?'Arkadaşın hazır, seni bekliyor':'Arkadaşın da hazırlanıyor'):''; }
{ const mk=(id,l,fn)=>l.forEach((t,i)=>{ const b=document.createElement('button'); b.textContent=t; $(id).append(b); tap(b,()=>{ fn(i); renderPrep(); }); });
  mk('#hPm',POWER_MODES.map(q=>q[0]),i=>{ opt.pm=i; applyOpt(); if(A.mode==='online'&&O.c) O.c.set({pm:i}); }); mk('#hJb',["Joystick'te",'Sağda tuş'],i=>{ opt.jb=!!i; applyOpt(); }); mk('#hSize',['Küçük','Büyük','Çok büyük'],i=>{ opt.size=i; applyOpt(); layout(); }); mk('#hSwap',['Kafa','Ayak'],i=>{ opt.swap=!!i; applyOpt(); });
  mk('#hTab',['Saha ve sevinç','Tuşlar'],i=>{ prepTab=i; }); mk('#hSv',CELEBS,i=>{ opt.sv=i; pv.t=0; store.set('opt',opt); if(A.mode==='online'&&O.c) O.c.set({sv:i}); });
  mk('#hSt',STAGES,i=>{ opt.st=i; store.set('opt',opt); if(A.mode==='online'&&O.c){ O.st=i; O.c.set({st:[i,++O.stn]}); } }); $$('#hSt button').forEach(b=>{ const c=document.createElement('canvas'); c.width=192; c.height=96; b.prepend(c); }); }
tap($('#hOk'),()=>{ applyOpt(); if(A.mode!=='online'){ start(); return; } if(!O.c) return; show('pick'); setReady(); });
const editEnd=()=>{ if(A.from==='prep'){ A.from=''; openPrep(); } else openSets(A.live); };
tap($('#hQuick'),()=>{ A.mode='quick'; A.act=0; show('pick'); renderPick(); }); tap($('#hLadder'),()=>{ A.mode='ladder'; A.act=0; show('pick'); renderPick(); });
tap($('#hHow'),()=>show('how')); tap($('#hSet'),()=>{ openSets(false); }); tap($('#hOnline'),()=>{ A.mode='online'; oMenu(); show('online'); Net.warm(); });
$$('.back').forEach(b=>tap(b,()=>{ if(A.scr==='edit'){ editEnd(); return; } if(A.scr==='prep'){ show('pick'); renderPick(); return; } if(A.scr==='pick'&&A.mode==='quick'&&A.act){ A.act=0; renderPick(); return; } if(A.scr==='sets'&&A.live){ resume(); return; } if(A.mode==='online'&&O.c){ askQuit(); return; } O.tok++; show('home'); }));

/* --- Ayarlar / duraklatma --- */
function openSets(p){ $('#sT').textContent=p?'Mola':'Ayarlar'; $('#pzRow').hidden=!p; $('#oSnd').checked=opt.snd; $('#oJb').checked=opt.jb; $('#oSwap').checked=opt.swap; segs(); $('#oDbg').checked=opt.dbg; show('sets'); }
const applyOpt=()=>{ store.set('opt',opt); Snd.set(opt.snd); $('#joy .up').hidden=opt.jb; $('#kJump').hidden=!opt.jb; $('#ctl').classList.toggle('jj',!opt.jb); $('#dbg').hidden=!opt.dbg; };
for(const [i,k] of [['#oSnd','snd'],['#oJb','jb'],['#oSwap','swap'],['#oDbg','dbg']]) $(i).addEventListener('change',e=>{ opt[k]=e.target.checked; applyOpt(); });
const SEG={size:['#oSize',['Küçük','Büyük','Çok büyük']],pos:['#oPos',['Kenarda','İçeride','Daha içeride']]};
const segs=()=>{ for(const k in SEG) $$(SEG[k][0]+' button').forEach((b,i)=>{ const on=i===opt[k]&&!(k==='pos'&&opt.lay); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); };
for(const k in SEG) SEG[k][1].forEach((t,i)=>{ const b=document.createElement('button'); b.textContent=t; $(SEG[k][0]).append(b); tap(b,()=>{ opt[k]=i; if(k==='pos') opt.lay=null; applyOpt(); layout(); segs(); }); });
/* Tuşları sürükleyerek yerleştirme */
{ const ctl=$('#ctl'); let g=null; const stop=e=>{ if(A.scr!=='edit') return false; e.preventDefault(); e.stopImmediatePropagation(); return true; };
  const open=()=>{ A.from=A.scr==='prep'?'prep':''; if(!A.live){ draw($('#kHead canvas'),headSprite(A.me,'g')); draw($('#kFoot canvas'),bootSprite(A.me)); draw($('#kPow canvas'),headSprite(A.me,'g')); $('#kPow').style.setProperty('--c',A.me.col); $('#kPow').hidden=false; } show('edit'); }; tap($('#oEdit'),open); tap($('#hEdit'),open);
  tap($('#eReset'),()=>{ opt.lay=null; opt.swap=false; applyOpt(); keysPlace(); }); tap($('#eSwap'),()=>{ opt.swap=!opt.swap; applyOpt(); keysPlace(); });
  ctl.addEventListener('pointerdown',e=>{ if(!stop(e)||g) return; const el=e.target.closest('.key,#joy'); if(!el) return; const L=keyRects(),a=L.find(q=>q.k===el.id),[x,y]=loc(e); g={id:e.pointerId,L,a,el,dx:a.x-x,dy:a.y-y,x0:a.x,y0:a.y}; el.classList.add('mv'); try{ el.setPointerCapture(e.pointerId); }catch(_){} },true);
  ctl.addEventListener('pointermove',e=>{ if(!stop(e)||!g||e.pointerId!==g.id) return; const [x,y]=loc(e); g.a.x=x+g.dx; g.a.y=y+g.dy; keyIn(g.a); keyPut(g.a); g.el.classList.toggle('bad',g.L.some(b=>b!==g.a&&keyHit(g.a,b))); },true);
  const end=e=>{ if(!g||e.pointerId!==g.id) return; if(A.scr==='edit') stop(e); const q=g; g=null; q.el.classList.remove('mv','bad'); if(Math.hypot(q.a.x-q.x0,q.a.y-q.y0)<3){ keysPlace(); return; } if(keysApart(q.L)) keysSave(q.L); keysPlace(); }; // üst üste binen tuşlar kendiliğinden ayrılır; sığmazsa eski yerine döner
  for(const t of ['pointerup','pointercancel','lostpointercapture']) ctl.addEventListener(t,end,true); }
/* Tam ekran: tarayıcı izin veriyorsa doğrudan; iPhone'da yalnızca Ana Ekran'a eklenince olur */
const root=document.documentElement, fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement, fsReq=root.requestFullscreen||root.webkitRequestFullscreen, fsCan=!!fsReq&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const alone=/KafaKafayaApp/.test(navigator.userAgent)||navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||(matchMedia('(display-mode:fullscreen)').matches&&!fsEl());
async function full(){
  if(!fsCan){ $('#fsTip').hidden=false; return; }
  try{ if(fsEl()){ await (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; } await fsReq.call(root); try{ await screen.orientation.lock('landscape'); }catch(e){} }
  catch(e){ if(A.scr!=='game') $('#fsTip').hidden=false; } }
const fsShow=()=>{ $('#bFull').hidden=alone; $('#gFull').hidden=alone||!fsCan; $$('.fs').forEach(b=>b.classList.toggle('in',!!fsEl())); relay(); };
for(const t of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(t,fsShow);
tap($('#bFull'),full); tap($('#gFull'),full); tap($('#fsTip button'),()=>{ $('#fsTip').hidden=true; }); fsShow();
function pause(){ if(A.scr!=='game'||!A.live) return; A.paused=true; if(A.mode==='online'&&O.c) O.c.set({hold:true}); relAll(); openSets(true); Snd.hush(); } // çevrim içinde iki tarafta da durur
function resume(){ A.paused=false; if(A.mode==='online'&&O.c) O.c.set({hold:false}); show('game'); waiting(); last=performance.now(); }
$('#bPause').addEventListener('pointerup',e=>{ e.preventDefault(); Snd.init(); setTimeout(pause); }); tap($('#zGo'),resume); tap($('#zQuit'),askQuit);
// Karşılıklı oyunda yanlışlıkla çıkılmasın: arkadaş bağlıyken önce sorar. Tek başına oyunda ve bağlantı zaten koptuysa sormaz.
function askQuit(){ const go=()=>{ if(A.mode==='online') quitOnline(); leave(); }; if(A.mode!=='online'||!O.on||O.gone){ go(); return; }
  $('#askP').textContent=A.live?'Maç biter, arkadaşınla bağlantın kopar.':'Odadan çıkarsın, arkadaşınla bağlantın kopar.'; $('#ask').hidden=false; }
tap($('#askNo'),()=>{ $('#ask').hidden=true; }); tap($('#askYes'),()=>{ $('#ask').hidden=true; if(A.mode==='online') quitOnline(); leave(); });
function leave(){ A.live=false; A.ended=false; A.paused=false; A.m=null; attract(); show('home'); Snd.hush(); }

/* --- Kontroller --- */
const inp={x:0,down:false,jump:false,foot:false,head:false,power:false}, cnt=[0,0,0,0], keys={};
let joyId=null,joyC=[0,0],joyY=[],joyTop=0,joyE=0,up=false; const joy=$('#joy'),knob=$('#knob'),zone=$('#joyZone');
const other={foot:'head',head:'foot'}; // Kafa ile Ayak birlikte basılamaz: ilk basılan geçerli
const press=k=>{ if(inp[other[k]]) return false; if(!inp[k]){ inp[k]=true; cnt[['jump','foot','head','power'].indexOf(k)]++; } return true; };
function joySet(x,y){ const R=joy.offsetWidth*.42||50, now=performance.now();
  // Zıplama yalnızca parmak bilerek yukarı itilince olur. Baş parmak sağa sola giderken yay çizer ve zamanla yukarı kayar; ikisi de zıplama sayılmaz:
  // yukarı hareket yana hareketten belirgin büyük olmalı, koşarken yavaş kaymada joystick'in ortası parmağı izler.
  const w0=joyY.length?joyY[joyY.length-1][0]:now; joyY.push([now,y,x]); while(joyY.length>1&&now-joyY[0][0]>240) joyY.shift(); if(up) joyTop=Math.min(joyTop,y);
  let dx=x-joyC[0],dy=y-joyC[1]; const d=Math.hypot(dx,dy); if(d>R*1.25){ joyC[0]+=dx*(1-R*1.25/d); if(dy>0) joyC[1]+=dy*(1-R*1.25/d); dx=x-joyC[0]; dy=y-joyC[1]; placeJoy(); }
  if(!up&&!opt.jb&&dy<0&&-dy<Math.abs(dx)*.75&&Math.abs(dx)>R*.45){ const e=dy*(1-Math.exp(-Math.min(60,now-w0)/260)); joyC[1]+=e; joyE-=e; dy-=e; placeJoy(); }
  else if(dy>0&&joyE>0){ const e=Math.min(dy,joyE); joyC[1]+=e; joyE-=e; dy-=e; placeJoy(); } // parmak inince orta da ilk yerine iner, yoksa aşırtma sanılır
  const n=Math.min(1,R/(Math.hypot(dx,dy)||1)); dx*=n; dy*=n;
  knob.style.transform=`translate(${dx}px,${dy}px)`; const nx=dx/R,ny=dy/R; inp.x=Math.abs(nx)<.2?0:Math.sign(nx)*Math.min(1,(Math.abs(nx)-.2)/.4+.35); inp.down=ny>.45&&ny>Math.abs(nx)*.55;
  if(opt.jb) return; // zıplama sağdaki tuşta
  if(!up){ let lo=joyY[0]; for(const q of joyY) if(q[1]>=lo[1]) lo=q; const rise=lo[1]-y,side=Math.abs(x-lo[2]); const turn=(lo[2]-joyC[0])*(x-lo[2])<0&&Math.abs(lo[2]-joyC[0])>R*.45; /* yön değiştiriyor */ let xs=0,still=0; for(const q of joyY){ const e=Math.abs(x-q[2]); xs=Math.max(xs,e); if(now-q[0]<=60) still=Math.max(still,e); }
    if((rise>R*.42&&rise>side*(turn?1.7:.76)&&ny<-.2)||(ny<-.62&&Math.abs(nx)<-ny*.75&&xs<R*.45)||(ny<-.55&&Math.abs(nx)<-ny*1.3&&still<R*.22&&now-joyY[0][0]>60)){ // son satır: parmak çapraz yukarıda durunca da zıplar
       up=true; joyTop=y; press('jump'); } }
  else if(y-joyTop>R*.26||ny>-.15){ up=false; inp.jump=false; joyY=[[now,y,x]]; } }
function placeJoy(){ joy.style.left=joyC[0]-zone.offsetLeft-joy.offsetWidth/2+'px'; joy.style.top=joyC[1]-zone.offsetTop-joy.offsetHeight/2+'px'; joy.style.bottom='auto'; }
function joyEnd(){ joyId=null; up=false; inp.x=0; inp.down=false; inp.jump=false; knob.style.transform=''; joy.style.left=joyHome?joyHome[0]+'px':''; joy.style.top=joyHome?joyHome[1]+'px':''; joy.style.bottom=joyHome?'auto':''; }
zone.addEventListener('pointerdown',e=>{ if(joyId!==null) return; Snd.init(); joyId=e.pointerId; try{ zone.setPointerCapture(joyId); }catch(_){} const [x,y]=loc(e),r=joy.offsetWidth/2; joyC=[clamp(x,r*.9,SW-r*.9),Math.min(SH-r*1.02,y)]; placeJoy(); joyY=[]; joyE=0; joySet(x,y); });
zone.addEventListener('pointermove',e=>{ if(e.pointerId===joyId) joySet(...loc(e)); });
for(const t of ['pointerup','pointercancel','lostpointercapture']) zone.addEventListener(t,e=>{ if(e.pointerId===joyId) joyEnd(); });
for(const [i,k] of [['#kFoot','foot'],['#kHead','head'],['#kPow','power'],['#kJump','jump']]){ const b=$(i); b.addEventListener('pointerdown',e=>{ e.preventDefault(); Snd.init(); try{ b.setPointerCapture(e.pointerId); }catch(_){} if(press(k)) b.classList.add('dn'); }); for(const t of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(t,()=>{ inp[k]=false; b.classList.remove('dn'); }); }
function relAll(){ joyEnd(); for(const k of ['jump','foot','head','power']) inp[k]=false; $$('.key').forEach(b=>b.classList.remove('dn')); for(const k in keys) keys[k]=false; }
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'d',KeyS:'d',KeyX:'foot',KeyL:'foot',KeyZ:'head',KeyK:'head',KeyC:'power',KeyJ:'power'};
addEventListener('keydown',e=>{ if(e.code==='Escape'){ A.scr==='edit'?editEnd():A.scr==='game'?pause():A.scr==='sets'&&A.live&&resume(); return; } const k=KM[e.code]; if(!k||A.scr!=='game') return; e.preventDefault(); Snd.init(); if(e.repeat) return; keys[k]=true; if(k==='l'||k==='r') inp.x=(keys.r?1:0)-(keys.l?1:0); else if(k==='d') inp.down=true; else press(k); });
addEventListener('keyup',e=>{ const k=KM[e.code]; if(!k) return; keys[k]=false; if(k==='l'||k==='r') inp.x=(keys.r?1:0)-(keys.l?1:0); else if(k==='d') inp.down=false; else inp[k]=false; });
for(const t of ['contextmenu','gesturestart','gesturechange','gestureend','dblclick','selectstart']) document.addEventListener(t,e=>e.preventDefault(),{passive:false});
// Yakınlaştırma yok: iPhone çift dokunuşta ve basılı tutunca büyütür. Oyun alanında dokunuşun tarayıcı davranışı tümden kapanır;
// menülerde yalnızca hızlı ikinci dokunuş yakalanır, düğme yine çalışır.
const menuTap=e=>e.target.closest&&e.target.closest('button:not(.key):not(.pow),label,a,input,.cardbox');
document.addEventListener('touchstart',e=>{ if(e.cancelable&&(e.touches.length>1||!menuTap(e))) e.preventDefault(); },{passive:false});
let lastTap=0; document.addEventListener('touchend',e=>{ const t=menuTap(e),dbl=e.timeStamp-lastTap<400; lastTap=e.timeStamp; if(!e.cancelable) return; if(!t) e.preventDefault(); else if(dbl){ e.preventDefault(); const c=e.changedTouches[0],u=c&&document.elementFromPoint(c.clientX,c.clientY); if(u&&t.contains(u)) t.click(); } },{passive:false});
 document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

/* --- Maç --- */
let last=performance.now();
function begin(a,b,o,st=opt.st,sv=[opt.sv,PLAYERS.indexOf(b)%4]){ A.m=new Match(a,b,o); scene.reset(); scene.setStage(st); scene.sv=sv; A.live=true; A.paused=false; A.ended=false; A.best=null; relAll(); const cs=$$('.face'); cs[0].style.transform=''; draw(cs[0],headSprite(a,'n')); draw(cs[1],headSprite(b,'n')); cs[1].style.transform='scaleX(-1)';
  $$('.side .nm b').forEach((e,i)=>e.textContent=(i?b:a).name); const me=A.side?b:a; draw($('#kHead canvas'),headSprite(me,'g')); draw($('#kFoot canvas'),bootSprite(me)); draw($('#kPow canvas'),headSprite(me,'g')); $('#kPow').style.setProperty('--c',me.col); $('#kPow span').innerHTML='<i></i><i></i><i></i>'; $('#ping').hidden=A.mode!=='online';
  H={}; $('#kPow').hidden=!A.m.o.powers; $$('.bar.pw').forEach(e=>e.hidden=!A.m.o.powers); show('game'); $('#toast').classList.remove('on'); if(A.m.o.goals) toast(A.m.o.goals+' GOL ATAN KAZANIR'); last=performance.now(); seen=cnt.slice(); }
function start(){ A.side=0; scene.me=0; const lv=A.mode==='ladder'?Math.min(2,Math.max(0,A.level-1+Math.floor(A.lad/4))):A.level; begin(A.me,A.opp,{...MATCH_MODES[A.mode==='quick'?opt.ml:0][2],golden:true,powers:opt.pm<3,modes:[opt.pm,opt.pm]}); A.m.ai[1]=new Brain(lv); A.m.onStep=()=>feed(A.m.f[0]); }
let seen=[0,0,0,0];
function feed(p){ // tuşlar → oyuncu (kısa dokunuş hiç kaybolmaz)
  const i=p.in; i.x=inp.x; i.down=inp.down; ['jump','foot','head','power'].forEach((k,n)=>{ if(cnt[n]>seen[n]){ if(p.prev[k]) i[k]=false; else { i[k]=true; seen[n]=cnt[n]; } } else i[k]=k==='jump'?inp.jump:false; }); }
function attract(){ const r=()=>PLAYERS[Math.random()*10|0]; let a=r(),b=r(); while(b===a) b=r(); A.m=new Match(a,b,{duration:999}); A.m.ai=[new Brain(1),new Brain(1)]; scene.reset(); scene.setStage(opt.st); scene.sv=[a,b].map(p=>PLAYERS.indexOf(p)%4); }
function sounds(e){ switch(e.t){ case 'foot': Snd.kick(e.v); if(e.s===A.side) buzz(12); break; case 'head': Snd.kick(e.v); if(e.s===A.side) buzz(12); break; case 'post': if(Snd.post(e.v,e.sp)) toast('DİREK!'); break; case 'whistle': if(A.m.isGolden||!(A.m.score[0]+A.m.score[1])) Snd.whistle(); break; /* yalnızca maç başında; her golden sonra çalmaz */ case 'end': Snd.whistle(true); toast(e.sv?'KURTARDI! MAÇ BİTTİ':'MAÇ BİTTİ!'); break;
  case 'goal': $('#toast').classList.remove('on'); Snd.goal(); buzz([40,40,80]); { const p=A.m.f[e.s].def,g=goalText(e,p); if(g){ if(!A.best||g.r>A.best.r) A.best={r:g.r,t:p.name+' · '+g.a}; } } break; case 'power': if(e.k==='ters'&&e.s!==A.side){ toast('YÖNLERİN TERS!'); $('#toast').style.left=e.s?'34%':'66%'; /* güç afişinin karşısı */ buzz([30,30,30]); } break; case 'super': Snd.kick(1200); buzz(60); break; case 'rush': setTimeout(()=>A.live&&toast('SON 15 SANİYE!'),scene.banner?Math.max(0,1250-scene.banner.t*1000):0); break; case 'late': toast('SON TOP! GİRERSE GOL'); break; case 'golden': toast('ALTIN GOL · 15 SANİYE'); break; case 'ko': toast(e.s===A.side?'BAYILDIN!':'BAYILTTIN!'); if(e.s===A.side) buzz(80); break; case 'block': toast('BLOK!'); break; } }
const buzz=v=>{ try{ navigator.vibrate&&navigator.vibrate(v); }catch(e){} };
let H={}; const setT=(k,sel,v)=>{ if(H[k]!==v){ H[k]=v; $(sel).textContent=v; } };
const bars=$$('.bar.pw i,.bar.st i'), pw=[bars[0],bars[2]], sb=[bars[1],bars[3]];
function hud(m){ const me=m.f[A.side];
  if(m.o.powers){ const n=m.left(me); if(H.left!==n){ H.left=n; $$('#kPow span i').forEach((e,i)=>e.className=i<n?'':'x'); $('#kPow').classList.toggle('bos',n===0); } } // kalan hak
  const k=scene.S/Math.min(devicePixelRatio||1,2),sbE=$('#sb'),under=m.state==='play'&&(scene.gy+m.ball.y)*k<sbE.offsetHeight+18&&Math.abs(m.ball.x-W/2)*k<sbE.offsetWidth/2+14; if(H.u!==under){ H.u=under; sbE.style.opacity=under?.35:1; } // top tabelanın arkasındaysa tabela saydamlaşır
  const rv=me.rev>0; if(H.rv!==rv){ H.rv=rv; $('#ctl').classList.toggle('revd',rv); }
  const arm=me.armed>0; if(H.arm!==arm){ H.arm=arm; for(const q of ['#kHead','#kFoot']){ $(q).classList.toggle('arm',arm); $(q).style.setProperty('--c',me.def.col); } }
  setT('a','#s0',m.score[0]); setT('b','#s1',m.score[1]); const gl=m.o.goals,t=gl?Math.floor(m.time):Math.ceil(m.time),tx=`${t/60|0}:${String(t%60).padStart(2,'0')}`; if(H.t!==tx){ $('#tm').textContent=H.t=tx; $('#tm').className=m.isGolden?'gold':!gl&&t<=15?'hot':''; }
  m.f.forEach((p,i)=>{ const P=p.power>=1?1:Math.min(.98,Math.round(p.power*50)/50),S=Math.round(p.stam*50)/50; if(H['p'+i]!==P){ H['p'+i]=P; pw[i].style.transform=`scaleX(${P})`; pw[i].parentNode.classList.toggle('full',P>=1); if(i===A.side){ const k=$('#kPow'); k.style.setProperty('--p',P); k.classList.toggle('rdy',p.power>=1); } } if(H['s'+i]!==S){ H['s'+i]=S; sb[i].style.transform=`scaleX(${S})`; sb[i].parentNode.classList.toggle('low',S<.3); } }); }
function debug(m){ const b=m.ball,a=m.ai[1-A.side]; $('#dbg').textContent=`top ${Math.round(Math.hypot(b.vx,b.vy))} px/sn · falso ${b.spin.toFixed(0)} · son donma ${Math.round((m.lastStop||0)*1000)} ms`+(a?` · rakip: ${{savun:'savunma',hucum:'hücum',hava:'hava topu'}[a.mode]}, panik %${Math.round(a.panic*100)}`:''); }
function finish(m){ A.live=false; A.ended=true;
  if(A.mode==='online'&&O.role==='host') for(const t of [60,200,500,1200]) setTimeout(()=>{ if(A.m===m) netHost(m,performance.now(),true); },t); // son paket kaybolursa misafir sonucu yine görsün
  const s=A.side,me=m.score[s],op=m.score[1-s],w=me>op?1:me<op?-1:0; let n='';
  if(A.mode==='ladder'){ if(w>0){ A.lad++; store.set('lad',A.lad); n=A.lad>=9?'Bütün mahalleyi yendin. Kupa senin!':`Sıradaki rakip: ${by(ladderList()[A.lad]).name}`; } else n=w?'Bu rakibi geçmeden kupa yok.':'Altın golde de bozulmadı. Geçmek için kazanman gerek.'; }
  $('#eT').textContent=A.mode==='ladder'&&A.lad>=9&&w>0?'Şampiyon!':w>0?'Kazandın!':w<0?'Kaybettin':'Berabere'; $('#eS').textContent=`${m.score[0]} - ${m.score[1]}`; $('#eN').textContent=n; $('#eB').textContent=A.best?A.best.t:''; $('#eB').parentNode.hidden=!A.best;
  const [a,b]=m.stats,tp=Math.round(a.poss)+Math.round(b.poss)||1,rows=[['Şut',a.shots,b.shots],['Kafa',a.heads,b.heads],['Kurtarış',a.saves,b.saves],['Alan hâkimiyeti','%'+Math.round(Math.round(b.poss)/tp*100),'%'+(100-Math.round(Math.round(b.poss)/tp*100))]]; $('#eTab').innerHTML=rows.map(r=>`<tr><td>${r[1]}</td><td>${r[0]}</td><td>${r[2]}</td></tr>`).join('');
  compare($('#eCmp'),m.f[0].def,m.f[1].def);
  const cs=$$('#end canvas'); [0,1].forEach(i=>draw(cs[i],headSprite(m.f[i].def,m.score[i]>m.score[1-i]?'h':m.score[i]<m.score[1-i]?'s':'n'))); cs[1].style.transform='scaleX(-1)';
  $('#eAgain').textContent=A.mode==='ladder'?(w>0?(A.lad>=9?'Ana menü':'Sonraki maç'):'Tekrar dene'):'Rövanş'; $('#eAgain').disabled=false; const cur=m; setTimeout(()=>{ if(A.m===cur&&A.ended){ show('end'); } },1500); }
tap($('#eAgain'),()=>{ if(A.mode==='online'){ const v=!O.ready; $('#eAgain').textContent=v?'Vazgeç':'Rövanş'; $('#eN').textContent=v?'Arkadaşın bekleniyor…':O.oready?'Arkadaşın rövanş istiyor!':''; setReady(v); return; } if(A.mode==='ladder'){ if(A.lad>=9){ leave(); return; } A.opp=by(ladderList()[A.lad]); } start(); });
tap($('#ePick'),()=>{ if(A.mode==='online'&&O.c){ O.ready=false; O.c.set({ready:false}); } attract(); A.act=0; show('pick'); renderPick(); }); tap($('#eHome'),askQuit);

/* --- Çevrim içi --- */
const O={c:null,pick:null,ready:false,oready:false,doc:{},tok:0};
function oMenu(m){ const go=Net.inClaude(); $('#oGo').hidden=!go; $('#oMenu').hidden=go; $('#oWait').hidden=true; if(m) oWait(m,'',' '); }
function oWait(m,code,sub){ $('#oMenu').hidden=true; $('#oWait').hidden=false; $('#oShare').hidden=true; $('#oMsg').textContent=m; $('#oCode').textContent=code; $('#oSub').textContent=sub||''; }
const ERR={yok:'Bu kodda açık oda yok. Rakamı arkadaşından tekrar iste. Olmazsa ikiniz de sayfayı yenileyin.',nat:'Oda bulundu ama iki telefon birbirine bağlanamadı. Biriniz Wi-Fi ile mobil veri arasında geçiş yapıp tekrar denesin.',dolu:'Bütün odalar dolu. Biraz sonra tekrar dene.',claude:'Çevrim içi oyun bu sayfada açılamadı. Claude hesabınla giriş yapıp tekrar dene.',ag:'Sunucuya bağlanılamadı. İnternetini kontrol et.'};
async function connect(role,code,till=0,again){ // till: davet linkiyle gelen, oda açılana dek bu ana kadar dener
  const tok=++O.tok; Object.assign(O,{pick:null,ready:false,oready:false,doc:{},mid:0,ml:role==='host'?opt.ml:0,mln:role==='host'?1:0,st:role==='host'?opt.st:0,stn:role==='host'?1:0,sv:0,role}); if(!again) oWait(role==='host'?'Oda açılıyor…':'Bağlanılıyor…',role==='host'?'':code,'');
  const h={onOpen(){ if(tok!==O.tok) return; O.gone=0; waiting(); if(!O.on){ O.on=true; A.side=role==='host'?0:1; scene.me=A.side; O.c.set({pick:A.me.id,pm:opt.pm,ready:false,mid:O.mid,ml:[O.ml,O.mln],st:[O.st,O.stn],sv:opt.sv,v:VER}); show('pick'); renderPick(); } },
    onGone(f){ if(tok!==O.tok||!O.on) return; O.gone=performance.now()||1; $('#ask').hidden=true; over(A.scr==='game'||A.scr==='sets'?'Bağlantı koptu, arkadaşın bekleniyor…':'Arkadaşın odadan ayrıldı.'); },
    onBusy(){ if(tok!==O.tok) return; quitOnline(); show('online'); oWait('Bu odada başka bir maç var.','',''); setTimeout(()=>A.scr==='online'&&!O.c&&oMenu(),2200); },
    onDoc(d){ if(tok===O.tok) onDoc(d); }};
  try{ const c=await (role==='host'?Net.host(h):Net.join(code,h)); if(tok!==O.tok){ c.close(); return; } O.c=c; O.on=false; if(role==='host') { oWait('Arkadaşına bu kodu söyle',c.code,'Arkadaşın oyunu açar, “Arkadaşınla oyna”ya basar ve bu rakama dokunur. Sen bu ekranda bekle.'); $('#oShare').hidden=false; } }
  catch(e){ if(tok!==O.tok) return; if(performance.now()<till){ oWait('Arkadaşının odası aranıyor…',code,'Arkadaşın oyunda bu rakamı görüyor olmalı. Oda açılınca kendiliğinden girersin.'); setTimeout(()=>{ if(tok===O.tok&&A.scr==='online') connect(role,code,till,1); },1200); return; } oWait(ERR[e.message]||ERR.ag,'',''); setTimeout(()=>{ if(tok===O.tok&&A.scr==='online') oMenu(); },2800); } }
// Karşı taraf yüzünden bekleme: uygulamadan çıktı ya da oyunu durdurdu. Kendi menüm açıkken üstünü kapatmaz.
function waiting(){ const t=!A.live||O.gone?'':O.away?'Arkadaşın uygulamadan çıktı, bekleniyor…':O.hold&&!A.paused?'Arkadaşın oyunu durdurdu, bekleniyor…':''; if(t) over(t); else if(!O.gone) $('#over').hidden=true; }
function over(t){ $('#over').hidden=false; $('#over p').textContent=t; } tap($('#over button'),askQuit);
function quitOnline(){ O.tok++; if(O.c) O.c.close(); O.c=null; O.on=false; O.gone=0; O.hold=O.away=false; $('#over').hidden=true; }
// Karşılıklı oyun tek adreste: Claude sayfası üyelik istediği için oradan yönlendirilir
const HOME='https://anildervisoglu1-art.github.io/kafa-kafaya/';
const copy=async t=>{ try{ await navigator.clipboard.writeText(t); toastBtn('Kopyalandı'); }catch(e){ toastBtn(t); } };
function toastBtn(t){ const b=$('#oShare'),o=$('#oCopy'); for(const x of [b,o]){ if(x.offsetParent){ const p=x.dataset.t||(x.dataset.t=x.textContent); x.textContent=t; setTimeout(()=>x.textContent=p,1800); } } }
const roomUrl=()=>(location.protocol==='https:'?location.origin+location.pathname:HOME)+'?oda='+O.c.code;
tap($('#oShare'),()=>{ if(!O.c) return; const url=roomUrl(); if(navigator.share) navigator.share({title:'Kafa Kafaya',text:'Kafa Kafaya oynayalım! Oda '+O.c.code,url}).catch(e=>{ if(e.name!=='AbortError') copy(url); }); else copy(url); });
tap($('#oCopy'),()=>copy(HOME));
tap($('#oHost'),()=>connect('host')); [...'1234567890'].forEach(n=>{ const b=document.createElement('button'); b.textContent=n; $('#oPad').append(b); tap(b,()=>connect('guest',n,performance.now()+20000)); });
function setReady(v=true){ if(!O.c) return; O.ready=v; O.c.set({ready:v,pick:A.me.id,pm:opt.pm,mid:O.mid}); if(A.scr==='pick') renderPick(); tryStart(); }
function onDoc(d){ const p=by(d.pick),pm=clamp(d.pm|0,0,3),ch=p&&(p!==O.pick||pm!==O.pm),or=!!d.ready&&d.mid===O.mid; if(p){ O.pick=p; O.pm=pm; } const rc=or!==O.oready; O.oready=or; { const aw=!!d.away,ho=!!d.hold; if(aw!==!!O.away||ho!==!!O.hold){ const was=O.hold&&!ho; O.away=aw; O.hold=ho; if(A.live){ relAll(); waiting(); if(was&&!A.paused) toast('DEVAM!'); } } }
  let mc=false; if(Array.isArray(d.ml)){ const v=clamp(d.ml[0]|0,0,2),n=d.ml[1]|0; if(n>O.mln||(n===O.mln&&O.role==='guest'&&v!==O.ml)){ O.ml=v; O.mln=n; mc=true; } }
  if(p&&O.v!==(d.v|0)){ O.v=d.v|0; mc=true; }
  if(Array.isArray(d.st)){ const v=clamp(d.st[0]|0,0,3),n=d.st[1]|0; if(n>O.stn||(n===O.stn&&O.role==='guest'&&v!==O.st)){ O.st=v; O.stn=n; mc=true; } } O.sv=clamp(d.sv|0,0,3);
  if((ch||rc||mc)&&A.scr==='pick') renderPick(); if(A.scr==='prep') renderPrep(); if(rc&&A.scr==='end'&&!O.ready) $('#eN').textContent=or?'Arkadaşın rövanş istiyor!':'';
  if(O.role==='host'){ if(d.inp) O.inp=d.inp; tryStart(); }
  else { const g=d.match; if(g&&typeof g==='object'&&g.id>O.mid&&by(g.a)&&by(g.b)){ O.mid=g.id; startNet(g); } if(d.snap&&d.snap.mid===O.mid) O.snap=d.snap; } }
function tryStart(){ if(O.role!=='host'||!O.ready||!O.oready||!O.pick) return; const g={id:O.mid+1,seed:Math.random()*2**31|0,pw:opt.pm<3&&O.pm<3?[opt.pm,O.pm]:0,ml:O.ml,st:O.st,sv:[opt.sv,O.sv],a:A.me.id,b:O.pick.id}; O.mid=g.id; O.c.set({match:g}); startNet(g); }
function startNet(g){ O.ready=O.oready=false; O.c.set({ready:false,hold:false,mid:g.id}); O.snap=null; O.inp=null; O.sent=0; O.log=[]; O.lastEv=0; O.own=[]; O.ownT=0; O.hist=new Map(); O.tick=0; O.rs=[0,0,0,0]; O.since=0; O.k=0; O.rtt=0; O.lastSnap=0; A.act=0;
  begin(by(g.a),by(g.b),{...MATCH_MODES[clamp(g.ml|0,0,2)][2],seed:g.seed,golden:true,powers:Array.isArray(g.pw),modes:Array.isArray(g.pw)?g.pw.map(v=>clamp(v|0,0,2)):[0,0]},clamp(g.st|0,0,3),[0,1].map(i=>clamp((g.sv||[])[i]|0,0,3))); const m=A.m;
  if(O.role==='host') m.onStep=()=>{ feed(m.f[0]); const r=O.inp,i=m.f[1].in; if(!r||r.m!==g.id) return; if(r.k!==O.k){ O.k=r.k; O.since=0; } else O.since++; const u=packU(r); i.x=u.x; i.down=u.down; ['jump','foot','head','power'].forEach((k,n)=>{ const c=+r.c[n]||0; if(c>O.rs[n]){ if(m.f[1].prev[k]) i[k]=false; else { i[k]=true; O.rs[n]=c; } } else i[k]=k==='jump'?u.jump:false; }); };
  else { m.remote=true; m.onStep=()=>{ const p=m.f[1]; feed(p); O.hist.set(++O.tick,packIn(p.in)); O.hist.delete(O.tick-240); const q=m.f[0].in; q.foot=q.head=q.power=false; }; O.c0=cnt.slice(); }
  waiting(); }
const packU=r=>unpackIn([r.x,r.f]);
const OWN=new Set(['jump','swing','foot','head','power','super','land']);
function netHost(m,now,force){ if(!O.c||(!force&&m.state!=='end'&&now-O.sent<O.c.rate)) return; O.sent=now; const s=m.save(); s.mid=O.mid; s.ack=O.k?O.k+Math.min(O.since,14):0; s.ev=O.log.slice(-8); s.e=O.inp?O.inp.e:0; O.c.set({snap:s}); }
function netGuest(m,now){
  if(now-O.sent>=O.c.rate){ O.sent=now; O.c.set({inp:{m:O.mid,k:O.tick,x:Math.round(inp.x*100)/100,f:packIn(inp)[1],c:cnt.map((v,i)=>v-O.c0[i]),e:Math.round(now)}}); }
  const s=O.snap; if(!s) return; O.snap=null; if(s.n<=O.lastSnap) return; O.lastSnap=s.n; if(s.e){ const r=now-s.e; O.rtt=O.rtt?O.rtt*.9+r*.1:r; }
  const pos=()=>[[m.f[0].x,m.f[0].y],[m.f[1].x,m.f[1].y],[m.ball.x,m.ball.y]], old=pos(), st=m.state;
  m.mute=true; try{ m.load(s); const from=s.ack?Math.max(s.ack,O.tick-72):O.tick; for(let t=from+1;t<=O.tick;t++){ const h=O.hist.get(t); if(h) m.f[1].in=unpackIn(h); m.step(STEP); const q=m.f[0].in; q.foot=q.head=q.power=false; } }catch(e){ console.warn('eşitleme',e); } m.mute=false;
  pos().forEach((p,i)=>{ const o=scene.off[i]; o[0]+=old[i][0]-p[0]; o[1]+=old[i][1]-p[1]; if(Math.hypot(...o)>230||m.state!==st) o[0]=o[1]=0; });
  for(const e of s.ev||[]) if(e.id>O.lastEv){ O.lastEv=e.id; if(!(e.s===1&&OWN.has(e.t))||(HIT.has(e.t)&&lateHit())) handle(e,m); }
}
// Misafirin kendi vuruşu: tahminle hemen gösterilir. Düzeltme yüzünden aynı hamle iki kez çıkmasın, tahminde kaçan vuruş da ev sahibinin onayıyla duyulsun.
const HIT=new Set(['foot','head','super']);
function ownHit(){ const n=performance.now(); if(n-O.ownT<260) return false; O.ownT=n; O.own.push(n); return true; }
function lateHit(){ const n=performance.now(); O.own=O.own.filter(t=>n-t<900); if(O.own.length){ O.own.shift(); return false; } if(n-O.ownT<260) return false; O.ownT=n; return true; }
function handle(e,m){ if(e.t==='power'||e.t==='super'||e.t==='foot'||e.t==='head'||e.t==='goal'||e.t==='swing'||e.t==='ready'){ if(e.s!==0&&e.s!==1) return; } scene.event(e,m); if(A.live||e.t==='end') sounds(e); if(e.t==='end'&&A.live) finish(m); }

/* --- Döngü --- */
function step(now){ const dt=clamp((now-last)/1000,0,.05); last=now; const m=A.m; const on=A.mode==='online'&&A.live;
  const hold=A.paused||(on&&(O.gone||O.away||O.hold)); if(on&&O.gone&&now-O.gone>25000){ quitOnline(); leave(); return; }
  if(m){ if(!hold) m.update(dt); const evs=m.ev; m.ev=[];
    if(on&&O.role==='host'){ for(const e of evs){ if(e.t!=='swing'&&e.t!=='land'){ const c={}; for(const k in e) c[k]=typeof e[k]==='number'?Math.round(e[k]*10)/10:e[k]; O.log.push(c); } } if(O.log.length>30) O.log.splice(0,10); netHost(m,now); evs.forEach(e=>handle(e,m)); }
    else if(on){ evs.forEach(e=>{ if(e.s===1&&OWN.has(e.t)&&(!HIT.has(e.t)||ownHit())) handle(e,m); }); netGuest(m,now); }
    else evs.forEach(e=>handle(e,m));
    if(m.state==='end'&&!A.live&&!A.ended&&A.scr!=='end') attract();
    const p=m.f[A.side], sight=A.live?Math.max(0,(p.st.gorus-25)/75)*.85:0;
    if(A.scr!=='pick'&&A.scr!=='online'&&A.scr!=='how'||A.fr++%6===0) scene.draw(m,hold?0:dt,{sight,marker:A.scr==='game'}); if(A.scr==='game'){ hud(m); if(opt.dbg&&A.fr++%4===0) debug(m); if(on&&O.role==='guest') setT('g','#ping',Math.round(O.rtt)+' ms'); } }
}
A.fr=0; const loop=t=>{ requestAnimationFrame(loop); try{ step(t); }catch(e){ if(!A.err){ A.err=1; console.error(e); } } };
document.addEventListener('visibilitychange',()=>{ if(O.c) O.c.set({away:document.hidden}); if(document.hidden){ relAll(); if(A.live&&A.mode!=='online') pause(); Snd.hush(); } else { last=performance.now(); Snd.wake(); if(O.c&&O.c.wake) O.c.wake(); if(A.scr==='home') checkVer(); } });
for(const t of ['pointerup','touchend']) addEventListener(t,()=>Snd.wake(),{passive:true});
applyOpt(); layout(); attract(); show(store.get('kontrol',0)?'home':'ctlsel');
for(const [id,v] of [['#cJoy',false],['#cBtn',true]]) tap($(id),()=>{ opt.jb=v; applyOpt(); store.set('kontrol',1); show('home'); });
{ const k=new URLSearchParams(location.search).get('oda'); if(/^\d$/.test(k||'')&&!Net.inClaude()){ try{ const u=new URL(location.href); u.searchParams.delete('oda'); history.replaceState(null,'',u); }catch(e){} A.mode='online'; oMenu(); show('online'); connect('guest',k,performance.now()+90000); } } // davet linki
 requestAnimationFrame(loop);
if(document.fonts&&document.fonts.load) Promise.all(['italic 800','italic 700','600','700'].map(w=>document.fonts.load(w+' 40px "Barlow Condensed"','AaĞğİıŞşÇçÖöÜü'))).then(()=>scene.build()).catch(()=>{});
window.KK={A,O,scene,inp,cnt,Net}; // test ve hata ayıklama
}
