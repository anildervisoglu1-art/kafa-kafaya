// Ekranlar, kontroller, oyun döngüsü ve çevrim içi eşitleme
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], by=id=>PLAYERS.find(p=>p.id===id);
const store={get(k,d){ try{ const v=localStorage.getItem('kk.'+k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },set(k,v){ try{ localStorage.setItem('kk.'+k,JSON.stringify(v)); }catch(e){} }};
const opt=Object.assign({snd:true,jb:false,size:1,pos:1,swap:false,lay:null,dbg:false,pm:0,ml:0,st:0,tp:-1,sv:0,tus:false,lay2:null,sk:[0,0,0]},store.get('opt',{}));
opt.sk=lookOk(opt.sk);
const A={scr:'home',mode:'quick',me:by(store.get('me','anil'))||PLAYERS[0],opp:by('bilal'),level:store.get('lvl',1),act:0,m:null,live:false,paused:false,lad:store.get('lad',0),side:0};
const stage=$('#stage'), scene=new Scene($('#cv'));

/* --- Sahne boyutu: dokunmatik cihaz dikeyse oyunu yan çevir --- */
let rot=false,SW=0,SH=0;
function layout(){ const w=innerWidth,h=innerHeight,was=rot; rot=h>w&&matchMedia('(pointer:coarse)').matches; SW=rot?h:w; SH=rot?w:h; stage.style.width=SW+'px'; stage.style.setProperty('--u',Math.min(SH/100,SW*.0052)+'px'); stage.style.height=SH+'px'; stage.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'none'; scene.resize(SW,SH,opt.size); $('#ctl').dataset.pos=opt.pos; $('#ctl').dataset.size=opt.size; $('#ctl').style.setProperty('--k',scene.k+'px'); $('#ctl').style.setProperty('--strip',scene.strip+'px'); keysPlace(); if(was!==rot) relAll(); }
/* Tuş yerleri: oyuncu sürüklediyse merkezleri ekran oranı olarak opt.lay'de durur; yoksa CSS'teki yer geçerli */
const KEYS=['kPow','kJump','joy','kSol','kSag','kSut','kAsi'], LAY=()=>opt.tus?'lay2':'lay', slot=k=>opt.swap?({kSut:'kAsi',kAsi:'kSut'})[k]||k:k; // yer değiştirme: iki tuş birbirinin yuvasına geçer
const keyTop=()=>Math.max(62,SH*.2); // tabela ve düğmelerin olduğu üst şerit boş kalır
const keyHit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2+4;
const keyIn=a=>{ a.x=clamp(a.x,a.w/2+2,SW-a.w/2-2); a.y=clamp(a.y,keyTop()+a.h/2,SH-a.h/2-2); };
function keyRects(){ return KEYS.map(k=>{ const e=$('#'+k),z=e.parentNode,j=z.id!=='ctl'; return {k,w:e.offsetWidth,h:e.offsetHeight,x:e.offsetLeft+(j?z.offsetLeft:0)+e.offsetWidth/2,y:e.offsetTop+(j?z.offsetTop:0)+e.offsetHeight/2}; }).filter(a=>a.w>0); }
function keysApart(L){ L.forEach(keyIn); for(let n=0;n<80;n++){ let hit=false; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++){ const a=L[i],b=L[j]; if(!keyHit(a,b)) continue; hit=true; const dx=(a.w+b.w)/2+5-Math.abs(a.x-b.x),dy=(a.h+b.h)/2+5-Math.abs(a.y-b.y),q=dx<dy?'x':'y',s=(a[q]<b[q]?-1:1)*Math.min(dx,dy)/2; a[q]+=s; b[q]-=s; keyIn(a); keyIn(b); } if(!hit) return true; } return false; }
function keyPut(a){ const e=$('#'+a.k),z=$('#joyZone'); let x=a.x-a.w/2,y=a.y-a.h/2;
  if(a.k==='joy'){ const rt=a.x>SW/2,top=Math.min(SH*.26,y); z.style.left=rt?'54%':'0'; z.style.height=SH-top+'px'; joyHome=[x-(rt?z.offsetLeft:0),y-top]; [x,y]=joyHome; } else if(e.parentNode.id==='yonZone'){ x-=e.parentNode.offsetLeft; y-=e.parentNode.offsetTop; }
  e.style.left=x+'px'; e.style.top=y+'px'; e.style.right=e.style.bottom='auto'; }
function keysPlace(){ if($('#ctl').hidden) return; const z=$('#joyZone'); joyHome=null; z.style.left=z.style.height=''; for(const k of KEYS){ const s=$('#'+k).style; s.left=s.top=s.right=s.bottom=''; }
  $('#ctl').classList.toggle('swp',opt.swap&&!opt[LAY()]); if(!opt[LAY()]) return; const L=keyRects(); for(const a of L){ const q=opt[LAY()],n=slot(a.k),p=q[n]||q[{kSut:'kFoot',kAsi:'kHead'}[n]] /* eski Kafa ve Ayak düzeninde kaydedilen yer */; if(p){ a.x=p[0]*SW; a.y=p[1]*SH; } } keysApart(L); L.forEach(keyPut); }
function keysSave(L){ const o=opt[LAY()]||{}; for(const a of L) o[slot(a.k)]=[+(a.x/SW).toFixed(4),+(a.y/SH).toFixed(4)]; opt[LAY()]=o; store.set('opt',opt); }
let joyHome=null;
const loc=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
let rz; const relay=()=>{ clearTimeout(rz); rz=setTimeout(layout,80); }; addEventListener('resize',relay); addEventListener('orientationchange',()=>{ relay(); setTimeout(layout,450); });

/* --- Sürüm: yeni sürüm çıktıysa ana menüdeyken kendiliğinden yenilenir --- */
const VER=+((document.querySelector('script[src*="ui.js"]')||{src:''}).src.match(/v=(\d+)/)||[0,0])[1]; $('#ver').textContent=VER?'Sürüm '+VER:''; let verT=-1e9,verN=0;
async function checkVer(){ if(!VER||Net.inClaude()) return; const n=performance.now();
  try{ if(n-verT>60000){ verT=n; const t=await (await fetch(location.pathname+'?n='+Date.now(),{cache:'no-store'})).text(); verN=+(t.match(/ui\.js\?v=(\d+)/)||[0,0])[1]; }
    if(verN>VER&&A.scr==='home'&&!O.c&&sessionStorage.getItem('yeni')!==String(verN)){ sessionStorage.setItem('yeni',verN); const u=new URL(location.href); u.searchParams.set('g',verN); location.replace(u); } }catch(e){} }

const KON=[['Joystick',"Joystick'i yukarı ya da çapraz yukarı itince zıplarsın. Kısa itiş alçak, uzun itiş yüksek."],['Joystick + Zıpla','Joystick yalnızca koşturur, zıplamak için sağdaki Zıpla tuşuna basarsın.'],['Yön tuşları','Solda ◀ ▶, sağda Zıpla, Şut ve Aşırtma. İkisi de alçak topa ayakla, yüksek topa kafayla vurur. Aşırtma topu yükseltir.']];
const kon=()=>opt.tus?2:opt.jb?1:0, setKon=i=>{ opt.tus=i===2; if(i<2) opt.jb=i===1; applyOpt(); };
/* --- Ekran geçişi --- */
function show(id){ A.scr=id; $('#ask').hidden=true; $$('.scr').forEach(s=>s.hidden=s.id!==id); const g=id==='game'; $('#hud').hidden=!g; $('#ctl').hidden=!g&&id!=='edit'; $('#ctl').classList.toggle('edit',id==='edit'); keysPlace(); $('#dim').className=g?'':id==='edit'?'yer':id==='home'?'home':'full'; if(!g) relAll(); if(id==='home'){ checkVer(); $('#hLadS').textContent=A.lad>=9?'Kupa sende':`${A.lad}/9`; } }
let toastT; function toast(t,alt){ if(!$('#vs').hidden){ A.vsT=[t,alt]; return; } const e=$('#toast'); e.textContent=t; e.style.left=''; e.classList.toggle('alt',!!alt); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),1500); }
const draw=(cv,sp)=>{ const c=cv.getContext('2d'); c.clearRect(0,0,cv.width,cv.height); const k=Math.min(cv.width/sp.width,cv.height/sp.height); c.drawImage(sp,(cv.width-sp.width*k)/2,(cv.height-sp.height*k)/2,sp.width*k,sp.height*k); };
const tap=(el,fn)=>el.addEventListener('click',e=>{ Snd.init(); fn(e); });

const keyArt=p=>{ draw($('#kPow canvas'),headSprite(p,'g',opt.sk[0])); $('#kPow').style.setProperty('--c',p.col); };
/* --- Kartlar ve seçim ekranı --- */
function card(p,sk=[0]){ const k=STAT_KEYS, d=document.createElement('div'); d.className='card'; d.style.setProperty('--c',p.col); d.style.setProperty('--c2',p.col2);
  const it=x=>`<dt>${STAT_NAMES[x]}</dt><dd class="${p.s[x]>=85?'hi':p.s[x]<45?'lo':''}">${p.s[x]}</dd>`;
  d.innerHTML=`<div class="top"><div class="ov">${p.ovr}<small>${p.pos}</small></div><canvas width="260" height="260"></canvas><div class="no">${p.no}</div></div><h3>${p.name}</h3><div class="nk">${p.nick} · ${p.style} tarzı</div>${A.tum?`<dl>${k.slice(0,7).map((x,i)=>it(x)+it(k[i+7])).join('')}</dl>`:`<div class="ana">${[['Kafa','kafa'],['Ayak','ayak'],['Hız','hiz']].map(([n,c])=>`<span>${n}</span><i><u style="width:${p.core[c]}%"></u></i><b>${p.core[c]}</b>`).join('')}</div>`}<button class="tum"><span>${A.tum?'Sade kart':'Tüm puanlar'}</span></button>${A.tum?'':`<div class="pw">${opt.pm<3?`<b>${p.power.n}:</b> ${p.power.d}`:p.desc}</div>`}`;
  d.querySelector('.tum').addEventListener('click',e=>{ e.stopPropagation(); A.tum=!A.tum; renderPick(); }); // kartın kendisi taraf seçer, bu düğme seçmez
  draw(d.querySelector('canvas'),headSprite(p,'n',sk[0])); return d; }
// İki oyuncuyu OVR, arketip ve Kafa/Ayak/Hız barlarıyla karşılaştırır
function compare(el,a,b){ const row=(n,k)=>{ const x=a.core[k],y=b&&b.core[k]; return `<div class="cr"><b class="${b&&x>y?'up':''}">${x}</b><i class="l"><u style="width:${x}%;background:${a.col}"></u></i><span>${n}</span><i><u style="width:${y||0}%;background:${b?b.col:'none'}"></u></i><b class="${b&&y>x?'up':''}">${b?y:'–'}</b></div>`; };
  const hd=p=>p?`<div class="ch"><b>${p.name} <em>${p.ovr}</em></b><small>${p.tag}</small></div>`:'<div class="ch"><b>?</b></div>'; el.innerHTML=`<div class="hd">${hd(a)}${hd(b)}</div>`+row('Kafa','kafa')+row('Ayak','ayak')+row('Hız','hiz'); }
const ladderList=()=>LADDER.filter(i=>i!==A.me.id);
function renderPick(){
  const on=A.mode==='online', la=A.mode==='ladder'; if(la) A.opp=by(ladderList()[Math.min(A.lad,8)]);
  const a=$('#cA'),b=$('#cB'); a.replaceChildren(); b.replaceChildren(); a.className='cardbox'+(A.act?' off':''); b.className='cardbox r'+(A.act||la||on?'':' off');
  const tag=t=>{ const s=document.createElement('span'); s.className='tag'; s.textContent=t; return s; };
  a.append(tag(on&&O.ready?'Sen · hazır':!on&&!la&&A.act?'Sen · değiştir':'Sen'),card(A.me,opt.sk));
  if(on&&!O.pick){ const e=document.createElement('div'); e.className='empty'; e.textContent=O.four?'Karakterini seç, “Tamam”a bas. Sonra odaya dönersin.':'Arkadaşın seçiyor…'; b.append(e); }
  else if(on&&O.four){} else b.append(tag(on?(O.oready?'Arkadaşın · hazır':'Arkadaşın'):la?`${A.lad+1}. maç`:A.act?'Rakip':'Rakip · değiştir'),on?card(O.pick,O.sk):card(A.opp));
  $('#pTitle').textContent=on||la?'Karakterini seç':A.act?'2. Rakibini seç':'1. Karakterini seç'; // hızlı maç iki adım: önce sen, sonra rakip
  $('#pInfo').textContent=on?`Oda kodu ${O.c.code}`:la?(A.lad>=9?'Kupayı kazandın!':'9 rakip, 1 kupa'):POWER_MODES[opt.pm][1];
  if(on&&O.pick) $('#pInfo').textContent=opt.pm>2||O.pm>2?'Güçler kapalı: '+(opt.pm>2?'sen öyle seçtin':'arkadaşın öyle istedi'):`Güç: sen ${POWER_MODES[opt.pm][0]}, arkadaşın ${POWER_MODES[O.pm][0]}`;
  if(on&&O.pick&&(O.ready||O.oready)) $('#pInfo').textContent=O.ready?'Hazırsın, arkadaşın bekleniyor…':'Arkadaşın hazır, seni bekliyor';
  if(on&&O.pick&&!O.ready&&!O.oready&&O.v!==VER) $('#pInfo').textContent=O.v<VER?'Arkadaşında eski sürüm var, oyunu kapatıp açsın':'Sende eski sürüm var, oyunu kapatıp aç';
  $$('#pwr button').forEach((x,i)=>{ x.classList.toggle('on',i===opt.pm); x.setAttribute('role','radio'); x.setAttribute('aria-checked',i===opt.pm); x.disabled=on&&O.ready; });
  // maç türü: hızlı maçta 1. adımda, çevrim içinde zorluğun yerinde; odada yalnızca odayı kuran seçer
  const step1=!on&&!la&&!A.act; $('#mln').hidden=la||(!on&&!step1)||(on&&O.four); $$('#mln button').forEach((x,i)=>{ const v=on?O.ml:opt.ml; x.classList.toggle('on',i===v); x.setAttribute('role','radio'); x.setAttribute('aria-checked',i===v); const mis=on&&O.role!=='host'; x.hidden=mis&&i!==v; x.textContent=mis?'Maç: '+MATCH_MODES[i][0]+' · odayı kuran seçer':MATCH_MODES[i][0]; x.disabled=on&&(O.ready||mis); });
  $('#lvl').hidden=on||step1; $$('#lvl button').forEach(x=>{ x.classList.toggle('on',+x.dataset.l===A.level); x.setAttribute('role','radio'); x.setAttribute('aria-checked',+x.dataset.l===A.level); });
  compare($('#pCmp'),A.me,on?O.pick:A.opp);
  $('#path').innerHTML=la?ladderList().map((_,i)=>`<i class="${i<A.lad?'w':i===A.lad?'now':''}"></i>`).join(''):'';
  const go=$('#pGo'); go.textContent=on&&O.four?'Tamam':on?(O.ready?'Hazırı geri al':'Hazırım'):la&&A.lad>=9?'Baştan başla':!la&&!A.act?'Rakibini seç':'Maça çık'; go.classList.toggle('flat',on&&O.ready);
  $$('#grid button').forEach(x=>{ x.classList.toggle('on',x.dataset.i===A.me.id); x.classList.toggle('op',!on&&!la&&x.dataset.i===A.opp.id&&A.opp!==A.me); });
}
PLAYERS.forEach(p=>{ const b=document.createElement('button'); b.dataset.i=p.id; b.setAttribute('aria-label',p.name); b.style.setProperty('--c',p.col); b.style.setProperty('--c2',p.col2); const c=document.createElement('canvas'); c.width=c.height=170; draw(c,headSprite(p,'n')); b.append(c); $('#grid').append(b);
  tap(b,()=>{ if(A.mode==='online'){ if(O.ready) return; A.me=p; O.c.set({pick:p.id}); } else if(A.mode==='quick'&&A.act) A.opp=p; else A.me=p; store.set('me',A.me.id); renderPick(); }); });
tap($('#cA'),()=>{ A.act=0; renderPick(); }); tap($('#cB'),()=>{ if(A.mode==='quick'){ A.act=1; renderPick(); } });
$$('#lvl button').forEach(b=>tap(b,()=>{ A.level=+b.dataset.l; store.set('lvl',A.level); renderPick(); }));
MATCH_MODES.forEach(([n],i)=>{ const b=document.createElement('button'); b.textContent=n; $('#mln').append(b); tap(b,()=>{ const on=A.mode==='online'; if(on&&(O.ready||O.role!=='host')) return; opt.ml=i; store.set('opt',opt); if(on&&O.c){ O.ml=i; O.c.set({ml:[i,++O.mln]}); } renderPick(); if(!on) $('#pInfo').textContent=MATCH_MODES[i][1]; }); });
POWER_MODES.forEach(([n],i)=>{ const b=document.createElement('button'); b.textContent=n; $('#pwr').append(b); tap(b,()=>{ if(A.mode==='online'&&O.ready) return; opt.pm=i; store.set('opt',opt); if(A.mode==='online'&&O.c) O.c.set({pm:i}); renderPick(); }); });
tap($('#pGo'),()=>{ if(A.mode==='online'){ if(O.ready) setReady(false); else openPrep(); return; } if(A.mode==='ladder'&&A.lad>=9){ A.lad=0; store.set('lad',0); renderPick(); return; } if(A.mode==='quick'&&!A.act){ A.act=1; renderPick(); return; } openPrep(); });
/* Maç öncesi hazırlık: özel güç, zıplama, tuşlar. saha ve gol sevinci. Karakter seçiminden sonra her maçtan önce çıkar; rövanşta çıkmaz. */
const myBall=()=>ballOf(opt.tp,opt.st);
function openPrep(){ if(!thumbs){ thumbs=1; $$('#hSt canvas').forEach((cv,i)=>stageThumb(cv,i)); $$('#hTp canvas').forEach((cv,i)=>{ const c=cv.getContext('2d'); c.drawImage(ballSprite(i),0,0,96,96); c.drawImage(ballShade(),0,0,96,96); }); } pv.f=null; renderPrep(); show('prep'); requestAnimationFrame(preview); }
// Üç kontrol düzeni: 0 joystick, 1 joystick + zıpla tuşu, 2 yön tuşları (şut tuşu kafa/ayağı kendi seçer)
let thumbs=0,prepTab=0; const pv={s:new Scene($('#hCel'),true),f:null,t:0,l:0};
function stageThumb(cv,i){ const q=new Scene(cv); q.vh=520; q.vw=W; q.gy=400; q.stg=i; q.t=3; const c=q.c,k=cv.width/W; c.setTransform(k,0,0,cv.height/360,0,-150*cv.height/360); buildStage(520,400,.2,i).forEach(L=>c.drawImage(L,-PAD,0,W+PAD*2,520)); q.weather(i,0,W,520); }
// Seçilen gol sevincini kendi karakterinle gösterir
function preview(n){ if(A.scr!=='prep') return; requestAnimationFrame(preview); if(prepTab!==1) return; const q=pv.s,c=q.c,dt=Math.min(.05,(n-pv.l)/1000||0); pv.l=n; if(!pv.f||pv.f.def!==A.me||pv.f.sk!==opt.sk){ pv.f=new Fighter(A.me,0); pv.f.sk=opt.sk; pv.f.x=W/2; pv.f.y=0; pv.f.ground=true; pv.t=0; }
  pv.t=(pv.t+dt)%2.1; q.t+=dt; q.sv=[opt.sv,0]; q.goalA={t:pv.t+.1,h:''}; const k=q.cv.height/238; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,q.cv.width,q.cv.height); c.setTransform(k,0,0,k,q.cv.width/2-(W/2+(opt.sv===3?110:0))*k,q.cv.height-22*k);
  c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(pv.f.x+q.cx[0],6,42,8,0,0,7); c.fill(); q.fighter({state:'goal',lastGoal:0,f:[pv.f,pv.f],score:[1,0]},pv.f,dt,{}); }
function renderPrep(){ const p=A.me,on=A.mode==='online',pm=opt.pm,off=pm>2||(on&&(O.four?offBy()>=0:O.pick&&O.pm>2)); draw($('#prep canvas'),headSprite(p,'g',opt.sk[0])); $('#prep .box').style.setProperty('--c',p.col);
  $('#hPow').textContent=p.power.n; $('#hDesc').textContent=p.power.d; $('#hHowTo').textContent=off?'Bu maçta güçler kapalı'+(pm>2?'.':', arkadaşın öyle seçti.'):p.power.h; $('#hPmT').textContent=POWER_MODES[pm][1];
  const seg=(id,v)=>$$(id+' button').forEach((b,i)=>{ b.classList.toggle('on',i===v); b.setAttribute('aria-pressed',i===v); }); seg('#hPm',pm);
  seg('#hTab',prepTab); $('#hV').hidden=prepTab!==0; $('#hC').hidden=prepTab!==1; const mis=on&&O.role!=='host'; seg('#hSt',on?O.st:opt.st); seg('#hTp',on?O.tp:myBall()); $$('#hSt button,#hTp button').forEach(b=>b.disabled=mis); seg('#hSv',opt.sv); $('#hStT').textContent=mis?'Sahayı ve topu odayı kuran seçer.':on?'Odayı sen kurdun: saha ve top herkeste böyle olur.':'Yalnızca görüntü değişir, oyun hepsinde aynı.'; $('#hOk').textContent=on?'Tamam, hazırım':'Tamam, maça çık'; $('#hInfo').textContent=on&&O.four?'':on?(O.oready?'Arkadaşın hazır, seni bekliyor':'Arkadaşın da hazırlanıyor'):''; }
{ const mk=(id,l,fn)=>l.forEach((t,i)=>{ const b=document.createElement('button'); b.textContent=t; $(id).append(b); tap(b,()=>{ fn(i); renderPrep(); }); });
  mk('#hPm',POWER_MODES.map(q=>q[0]),i=>{ opt.pm=i; applyOpt(); if(A.mode==='online'&&O.c) O.c.set({pm:i}); });
  mk('#hTab',['Saha ve top','Sevinç','Tuşlar'],i=>{ if(i===2) openKeys(); else prepTab=i; }); mk('#hSv',CELEBS,i=>{ opt.sv=i; pv.t=0; store.set('opt',opt); if(A.mode==='online'&&O.c) O.c.set({sv:i}); });
  const oda=()=>{ store.set('opt',opt); if(A.mode==='online'&&O.c){ O.st=opt.st; O.tp=myBall(); O.c.set({st:[O.st,++O.stn,O.tp]}); } }; mk('#hSt',STAGES,i=>{ opt.st=i; if(i===3) opt.tp=-1; oda(); }); mk('#hTp',BALLS,i=>{ opt.tp=i; oda(); }); $$('#hTp button').forEach(b=>{ const c=document.createElement('canvas'); c.width=c.height=96; b.prepend(c); }); $$('#hSt button').forEach(b=>{ const c=document.createElement('canvas'); c.width=192; c.height=96; b.prepend(c); }); }
tap($('#hOk'),()=>{ applyOpt(); if(A.mode!=='online'){ start(); return; } if(!O.c) return; if(O.four){ lobby(); setReady(); return; } show('pick'); setReady(); });
let openKeys=()=>{}; const editEnd=()=>{ const b=A.from; A.from=''; if(b==='prep') openPrep(); else if(b==='lob') lobby(); else if(b==='pick'){ show(b); renderPick(); } else if(b==='online'||b==='home') show(b); else openSets(A.live); };
tap($('#hQuick'),()=>{ A.mode='quick'; A.act=0; show('pick'); renderPick(); }); tap($('#hLadder'),()=>{ A.mode='ladder'; A.act=0; show('pick'); renderPick(); });
tap($('#hHow'),()=>show('how')); tap($('#hSet'),()=>{ A.back=''; openSets(false); }); $$('.ayar').forEach(b=>tap(b,()=>openKeys())); /* Tuşlar ekranı menüden, seçimden ve oda ekranlarından açılır */ tap($('#hOnline'),()=>{ A.mode='online'; oMenu(); show('online'); Net.warm(); });
$$('.back').forEach(b=>tap(b,()=>{ if(A.scr==='edit'){ editEnd(); return; } if(A.scr==='look'){ lookEnd(); return; } if(A.scr==='prep'){ show('pick'); renderPick(); return; } if(A.scr==='pick'&&A.mode==='online'&&O.four){ lobby(); return; } if(A.scr==='pick'&&A.mode==='quick'&&A.act){ A.act=0; renderPick(); return; } if(A.scr==='sets'&&A.live){ resume(); return; } if(A.scr==='sets'&&A.back){ const b=A.back; A.back=''; if(b==='lob') lobby(); else { show(b); if(b==='pick') renderPick(); } return; } if(A.mode==='online'&&O.c){ askQuit(); return; } O.tok++; show('home'); }));

/* --- Görünüm: şapka, kıyafet, krampon. Yalnızca süs; arkadaşın da görür --- */
let lookTab=0; const lv={s:new Scene($('#gPrev'),true),f:null,t:0,l:0};
function openLook(){ A.back2=A.scr; show('look'); renderLook(); lv.f=null; requestAnimationFrame(lookPrev); }
function renderLook(){ $$('#gTab button').forEach((b,i)=>{ b.classList.toggle('on',i===lookTab); b.setAttribute('aria-pressed',i===lookTab); }); $('#gAd').textContent=A.me.name; const g=$('#gGrid'); g.replaceChildren(); g.style.gridTemplateColumns=`repeat(${Math.ceil(LOOKS[lookTab][1].length/2)},minmax(0,1fr))`;
  LOOKS[lookTab][1].forEach((t,i)=>{ const b=document.createElement('button'),c=document.createElement('canvas'); c.width=c.height=150; draw(c,lookTab===0?headSprite(A.me,'n',i):lookTab===1?shirtSprite(A.me,i):bootSprite(A.me,i)); b.append(c,t); const on=opt.sk[lookTab]===i; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
    tap(b,()=>{ opt.sk=opt.sk.slice(); opt.sk[lookTab]=i; store.set('opt',opt); if(A.mode==='online'&&O.c){ O.c.set({sk:opt.sk}); if(O.four&&O.role==='host') pub(); } const y=g.scrollTop; renderLook(); g.scrollTop=y; }); g.append(b); }); }
function lookPrev(n){ if(A.scr!=='look') return; requestAnimationFrame(lookPrev); const q=lv.s,c=q.c,dt=Math.min(.05,(n-lv.l)/1000||0); lv.l=n; if(!lv.f||lv.f.def!==A.me||lv.f.sk!==opt.sk){ lv.f=new Fighter(A.me,0); lv.f.sk=opt.sk; lv.f.x=W/2; }
  q.t+=dt; const k=q.cv.height/225; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,q.cv.width,q.cv.height); c.setTransform(k,0,0,k,q.cv.width/2-W/2*k,q.cv.height-16*k); c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(W/2,6,44,8,0,0,7); c.fill(); q.fighter({state:'play',f:[lv.f,lv.f],score:[0,0]},lv.f,dt,{}); }
LOOKS.forEach(([n],i)=>{ const b=document.createElement('button'); b.textContent=n; $('#gTab').append(b); tap(b,()=>{ lookTab=i; renderLook(); $('#gGrid').scrollTop=0; }); });
const lookEnd=()=>{ const b=A.back2||'home'; if(b==='pick'){ show(b); renderPick(); } else show('home'); }; tap($('#gOk'),lookEnd); $$('.gor').forEach(b=>tap(b,openLook));
/* --- Ayarlar / duraklatma --- */
function openSets(p){ $('#sT').textContent=p?'Mola':'Ayarlar'; $('#pzRow').hidden=!p; $('#dbgRow').hidden=p; $('#oSnd').checked=opt.snd; $('#oDbg').checked=opt.dbg; macYer(); show('sets'); }
const applyOpt=()=>{ store.set('opt',opt); Snd.set(opt.snd); $$('#joy .up').forEach(e=>e.hidden=opt.jb); const T=opt.tus; $('#joyZone').hidden=T; $('#yonZone').hidden=!T; $('#kJump').hidden=!T&&!opt.jb; $('#ctl').classList.toggle('jj',!T&&!opt.jb); keysPlace(); $('#dbg').hidden=!opt.dbg; };
for(const [i,k] of [['#oSnd','snd'],['#oDbg','dbg']]) $(i).addEventListener('change',e=>{ opt[k]=e.target.checked; applyOpt(); });
const SEG={swap:['#oSwap',['Şut','Aşırtma']],kon:['#oKon',KON.map(k=>k[0])],size:['#oSize',['Küçük','Büyük','Çok büyük']],pos:['#oPos',['Kenarda','İçeride','Daha içeride']]};
const segs=()=>{ for(const k in SEG) $$(SEG[k][0]+' button').forEach((b,i)=>{ const on=i===(k==='kon'?kon():+opt[k])&&!(k==='pos'&&opt[LAY()]); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); };
for(const k in SEG) SEG[k][1].forEach((t,i)=>{ const b=document.createElement('button'); b.textContent=t; $(SEG[k][0]).append(b); tap(b,()=>{ if(k==='kon') setKon(i); else opt[k]=k==='swap'?!!i:i; if(k==='pos') opt[LAY()]=null; applyOpt(); layout(); segs(); }); });
/* Tuşlar ekranı: seçenekler üstte, gerçek tuşlar altta canlı durur; sürükleyerek yerleştirilir */
{ const ctl=$('#ctl'); let g=null; const stop=e=>{ if(A.scr!=='edit') return false; e.preventDefault(); e.stopImmediatePropagation(); return true; };
  tap($('#oEdit'),()=>openKeys()); const giz=v=>{ $('#edit').classList.toggle('giz',v); $('#eGiz').textContent=v?'Seçenekler':'Gizle'; }; openKeys=()=>{ A.from=A.scr; if(!A.live){ keyArt(A.me); $('#kPow').hidden=false; } giz(false); show('edit'); segs(); }; tap($('#eGiz'),()=>giz(!$('#edit').classList.contains('giz')));
  tap($('#eReset'),()=>{ opt[LAY()]=null; opt.swap=false; opt.size=opt.pos=1; applyOpt(); layout(); segs(); });
  ctl.addEventListener('pointerdown',e=>{ if(!stop(e)||g) return; const el=e.target.closest('.key,#joy,.yon'); if(!el) return; const L=keyRects(),a=L.find(q=>q.k===el.id),[x,y]=loc(e); g={id:e.pointerId,L,a,el,dx:a.x-x,dy:a.y-y,x0:a.x,y0:a.y}; el.classList.add('mv'); $('#edit').classList.add('sur'); try{ el.setPointerCapture(e.pointerId); }catch(_){} },true);
  ctl.addEventListener('pointermove',e=>{ if(!stop(e)||!g||e.pointerId!==g.id) return; const [x,y]=loc(e); g.a.x=x+g.dx; g.a.y=y+g.dy; keyIn(g.a); keyPut(g.a); g.el.classList.toggle('bad',g.L.some(b=>b!==g.a&&keyHit(g.a,b))); },true);
  const end=e=>{ if(!g||e.pointerId!==g.id) return; if(A.scr==='edit') stop(e); const q=g; g=null; q.el.classList.remove('mv','bad'); $('#edit').classList.remove('sur'); setTimeout(segs); if(Math.hypot(q.a.x-q.x0,q.a.y-q.y0)<3){ keysPlace(); return; } if(keysApart(q.L)) keysSave(q.L); keysPlace(); }; // üst üste binen tuşlar kendiliğinden ayrılır; sığmazsa eski yerine döner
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
function pause(){ if(A.scr!=='game'||!A.live) return; A.paused=true; if(A.mode==='online'&&O.c&&!A.izle) O.c.set({hold:true}); relAll(); openSets(true); Snd.hush(); } // çevrim içinde iki tarafta da durur
function resume(){ A.paused=false; if(A.mode==='online'&&O.c) O.c.set({hold:false}); show('game'); waiting(); yerSoyle(); last=performance.now(); }
tap($('#bPause'),pause); tap($('#zGo'),resume); tap($('#zQuit'),askQuit);
// Karşılıklı oyunda yanlışlıkla çıkılmasın: arkadaş bağlıyken önce sorar. Tek başına oyunda ve bağlantı zaten koptuysa sormaz.
function askQuit(){ const go=()=>{ if(A.mode==='online') quitOnline(); leave(); }; if(A.mode!=='online'||!O.on||O.gone){ go(); return; }
  $('#askP').textContent=O.four?(O.role==='host'?'Odayı sen kurdun. Çıkarsan maç herkes için biter.':A.live&&!A.izle?'Yerine bot geçer, arkadaşların devam eder.':'Odadan çıkarsın.'):A.live?'Maç biter, arkadaşınla bağlantın kopar.':'Odadan çıkarsın, arkadaşınla bağlantın kopar.'; $('#ask').hidden=false; }
tap($('#askNo'),()=>{ $('#ask').hidden=true; }); tap($('#askYes'),()=>{ $('#ask').hidden=true; if(A.mode==='online') quitOnline(); leave(); });
function leave(){ A.vsK=''; A.live=false; A.ended=false; A.paused=false; A.m=null; attract(); show('home'); Snd.hush(); }

/* --- Kontroller --- */
const inp={x:0,down:false,jump:false,foot:false,head:false,power:false,flat:false,lob:false}, cnt=[0,0,0,0,0,0,0,0], keys={};
let yonEnd=()=>{}; let joyId=null,joyC=[0,0],joyY=[],joyTop=0,joyE=0,up=false; const joy=$('#joy'),knob=$('#knob'),zone=$('#joyZone');
const other={foot:'head',head:'foot',flat:'lob',lob:'flat'}; // Kafa ile Ayak birlikte basılamaz: ilk basılan geçerli
const press=k=>{ if(inp[other[k]]) return false; if(!inp[k]){ inp[k]=true; cnt[ACTS.indexOf(k)]++; } return true; };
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
for(const [i,k] of [['#kPow','power'],['#kJump','jump'],['#kSut','flat'],['#kAsi','lob']]){ const b=$(i); b.addEventListener('pointerdown',e=>{ e.preventDefault(); Snd.init(); try{ b.setPointerCapture(e.pointerId); }catch(_){} if(press(k)) b.classList.add('dn'); }); for(const t of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(t,()=>{ inp[k]=false; b.classList.remove('dn'); }); }
/* Yön tuşları: parmak kaldırmadan birinden öbürüne kayabilir. Tuşların arası ve çevresi de sayılır */
{ const z=$('#yonZone'),L=$('#kSol'),R=$('#kSag'); let id=null; const mid=e=>e.offsetLeft+e.offsetWidth/2;
  const go=e=>{ const [x,y]=loc(e),vert=Math.abs(mid(L)-mid(R))<L.offsetWidth*.6, d=vert?((y-z.offsetTop)<(L.offsetTop+R.offsetTop+L.offsetHeight)/2)===(L.offsetTop<R.offsetTop)?-1:1:x-z.offsetLeft<(mid(L)+mid(R))/2?-1:1; const s=mid(L)>mid(R)&&!vert?-d:d; inp.x=s; L.classList.toggle('dn',s<0); R.classList.toggle('dn',s>0); };
  yonEnd=()=>{ id=null; inp.x=0; L.classList.remove('dn'); R.classList.remove('dn'); };
  z.addEventListener('pointerdown',e=>{ if(id!==null||A.scr==='edit') return; e.preventDefault(); Snd.init(); id=e.pointerId; try{ z.setPointerCapture(id); }catch(_){} go(e); });
  z.addEventListener('pointermove',e=>{ if(e.pointerId===id) go(e); }); for(const t of ['pointerup','pointercancel','lostpointercapture']) z.addEventListener(t,e=>{ if(e.pointerId===id) yonEnd(); }); }
function relAll(){ joyEnd(); yonEnd(); for(const k of ACTS) inp[k]=false; $$('.key').forEach(b=>b.classList.remove('dn')); for(const k in keys) keys[k]=false; }
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'d',KeyS:'d',KeyX:'foot',KeyL:'foot',KeyZ:'head',KeyK:'head',KeyC:'power',KeyJ:'power'}, kmap=c=>{ const k=KM[c]; return ({foot:'flat',head:'lob'})[k]||k; };
addEventListener('keydown',e=>{ if(e.code==='Escape'){ A.scr==='edit'?editEnd():A.scr==='game'?pause():A.scr==='sets'&&A.live&&resume(); return; } const k=kmap(e.code); if(!k||A.scr!=='game') return; e.preventDefault(); Snd.init(); if(e.repeat) return; keys[k]=true; if(k==='l'||k==='r') inp.x=(keys.r?1:0)-(keys.l?1:0); else if(k==='d') inp.down=true; else press(k); });
addEventListener('keyup',e=>{ const k=kmap(e.code); if(!k) return; keys[k]=false; if(k==='l'||k==='r') inp.x=(keys.r?1:0)-(keys.l?1:0); else if(k==='d') inp.down=false; else inp[k]=false; });
for(const t of ['contextmenu','gesturestart','gesturechange','gestureend','dblclick','selectstart']) document.addEventListener(t,e=>{ if(!(e.target.closest&&e.target.closest('#resim img'))) e.preventDefault(); },{passive:false});
// Yakınlaştırma yok: iPhone çift dokunuşta ve basılı tutunca büyütür. Oyun alanında dokunuşun tarayıcı davranışı tümden kapanır;
// menülerde yalnızca hızlı ikinci dokunuş yakalanır, düğme yine çalışır.
const menuTap=e=>e.target.closest&&e.target.closest('button:not(.key):not(.pow),label,a,input,.cardbox,#adam,#resim img');
// Ekranda ikinci parmak varken tarayıcı düğmeye tıklama göndermez (başparmak joystick'te kalmış olabilir): o parmakların tıklamasını biz veririz.
const cok=new Set();
document.addEventListener('touchstart',e=>{ if(e.touches.length>1) for(const c of e.touches) cok.add(c.identifier); else cok.clear(); if(e.cancelable&&(e.touches.length>1||!menuTap(e))) e.preventDefault(); },{passive:false});
let lastTap=0; document.addEventListener('touchend',e=>{ const dbl=e.timeStamp-lastTap<400; lastTap=e.timeStamp; if(!e.cancelable) return; for(const c of e.changedTouches){ const t=menuTap(c); if(t&&!t.matches('button,.cardbox,#adam')&&!dbl&&!cok.has(c.identifier)) continue; /* düğme, tarayıcının tıklama kararını beklemeden parmak kalkınca çalışır */ e.preventDefault(); const u=t&&document.elementFromPoint(c.clientX,c.clientY); if(u&&t.contains(u)) t.click(); } },{passive:false});
 document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

/* --- Maç --- */
let last=performance.now();
const field=w=>{ if(W!==w){ setW(w); scene.resize(SW,SH,opt.size); } else setW(w); /* dev kale kalmasın */ }; // 2'ye 2'de saha daha geniş
const hatOf=i=>{ const f=A.m&&A.m.f[i]; return f&&f.sk?f.sk[0]:0; };
const two=(cv,a,b,ex='n',i=0)=>{ const c=cv.getContext('2d'),n=cv.width,put=(d,h,x,y,w)=>{ const q=headSprite(d,ex,h),t=w*q.height/q.width; c.drawImage(q,x,y+w-t,w,t); }; c.clearRect(0,0,n,n); if(A.m&&A.m.f.length>4){ put(A.m.f[i+4].def,hatOf(i+4),n*.44,0,n*.56); put(b,hatOf(i+2),0,n*.04,n*.56); if(A.m.f.length>6) put(A.m.f[i+6].def,hatOf(i+6),n*.44,n*.42,n*.56); put(a,hatOf(i),A.m.f.length>6?0:n*.2,n*.36,n*.64); return; } put(b,hatOf(i+2),n*.36,0,n*.64); put(a,hatOf(i),0,n*.28,n*.72); };
function begin(a,b,o,st=opt.st,sv=[opt.sv,PLAYERS.indexOf(b)%4],sk=[opt.sk],tp=myBall()){ A.izle=false; stage.classList.remove('izleyici'); $('#izl').hidden=true; $('#adam').hidden=true; izKapat(); kz.sifir(); scene.tp=tp; field(EN(o.mates?o.mates.length+2:2)); A.m=new Match(a,b,o); A.m.f.forEach((p,i)=>{ p.sk=lookOk(sk[i]); }); scene.reset(); scene.isit(A.m); scene.tags=o.mates?A.m.f.map(p=>p.def.name):null; $('#sb').classList.toggle('four',!!o.mates); $('#sb').classList.toggle('six',!!o.mates&&o.mates.length>2); $('#sb').classList.toggle('sekiz',!!o.mates&&o.mates.length>4); scene.setStage(st); scene.sv=sv; A.live=true; A.yer=A.side>>1; A.paused=false; A.ended=false; A.best=null; relAll(); const cs=$$('.face'); cs[0].style.transform=''; draw(cs[0],headSprite(a,'n',hatOf(0))); draw(cs[1],headSprite(b,'n',hatOf(1))); cs[1].style.transform='scaleX(-1)'; if(o.mates){ two(cs[0],a,o.mates[0],'n',0); two(cs[1],b,o.mates[1],'n',1); }
  $$('.side .nm b').forEach((e,i)=>e.textContent=(i?b:a).name+(o.mates?'\n'+o.mates.filter((_,k)=>(k&1)===i).map(q=>q.name).join('\n'):'')); const me=A.m.f[A.side].def; keyArt(me); $('#kPow span').innerHTML='<i></i><i></i><i></i>'; $('#ping').setAttribute('class','lk0'); O.lk=undefined; O.snAt=0;
  H={}; $('#kPow').hidden=!A.m.o.powers; $$('.bar.pw').forEach((e,i)=>e.hidden=!A.m.o.powers||(!!o.mates&&i!==(A.side&1))); $$('.bar.st').forEach((e,i)=>e.hidden=!!o.mates&&i!==(A.side&1)); show('game'); $('#toast').classList.remove('on'); vsKapat(); vsAc(A.m); if(A.m.o.goals) toast(A.m.o.goals+' GOL ATAN KAZANIR',1); last=performance.now(); seen=cnt.slice(); }
function start(){ A.side=0; scene.me=0; const lv=A.mode==='ladder'?Math.min(2,Math.max(0,A.level-1+Math.floor(A.lad/4))):A.level; begin(A.me,A.opp,{...MATCH_MODES[A.mode==='quick'?opt.ml:0][2],golden:true,powers:opt.pm<3,modes:[opt.pm,opt.pm]}); A.m.ai[1]=new Brain(lv); A.m.onStep=()=>feed(A.m.f[0]); }
let seen=[0,0,0,0,0,0,0,0];
function feed(p){ // tuşlar → oyuncu (kısa dokunuş hiç kaybolmaz)
  const i=p.in; i.x=inp.x; i.down=inp.down; ACTS.forEach((k,n)=>{ if(cnt[n]>seen[n]){ if(p.prev[k]) i[k]=false; else { i[k]=true; seen[n]=cnt[n]; } } else i[k]=k==='jump'?inp.jump:false; }); }
function attract(){ field(1280); scene.tags=null; const r=()=>PLAYERS[Math.random()*10|0]; let a=r(),b=r(); while(b===a) b=r(); A.m=new Match(a,b,{duration:999}); A.m.ai=[new Brain(1),new Brain(1)]; scene.reset(); scene.setStage(opt.st); scene.tp=myBall(); scene.sv=[a,b].map(p=>PLAYERS.indexOf(p)%4); }
function sounds(e){ switch(e.t){ case 'foot': Snd.kick(e.v); if(benim(e)) buzz(12); break; case 'head': Snd.kick(e.v); if(benim(e)) buzz(12); break; case 'post': if(Snd.post(e.v,e.sp)) toast('DİREK!'); break; case 'whistle': if(A.m.isGolden||!(A.m.score[0]+A.m.score[1])) Snd.whistle(); break; /* yalnızca maç başında; her golden sonra çalmaz */ case 'end': Snd.whistle(true); toast(e.sv?'KURTARDI! MAÇ BİTTİ':'MAÇ BİTTİ!'); break;
  case 'goal': $('#toast').classList.remove('on'); buzz([40,40,80]); { const p=A.m.f[e.p].def,g=goalText(e,p); Snd.goal(!!g&&g.r>=4); /* uzaktan, röveşata, vole, aşırtma, direkten */ } break; case 'power': if((e.k==='ters'||e.k==='ikna')&&e.q===A.side&&!A.izle){ toast(e.k==='ikna'?'TOPTAN KAÇ!':'YÖNLERİN TERS!'); $('#toast').style.left=e.s&1?'34%':'66%'; /* güç afişinin karşısı */ buzz([30,30,30]); } break; case 'super': Snd.kick(1200); buzz(60); break; case 'rush': setTimeout(()=>A.live&&toast('SON 15 SANİYE!'),Math.max(0,...scene.ban.map(b=>b?1250-b.t*1000:0))); break; case 'late': toast('SON TOP! GİRERSE GOL'); break; case 'golden': toast('ALTIN GOL · 15 SANİYE',1); break; case 'ko': if(A.izle){ toast(A.m.f[e.s].def.name+' BAYILDI!'); break; } toast(e.s===A.side?'BAYILDIN!':(e.s&1)===(A.side&1)?'ARKADAŞIN BAYILDI!':A.m.f.length>2?'RAKİP BAYILDI!':'BAYILTTIN!'); if(e.s===A.side) buzz(80); break; case 'block': toast('BLOK!'); break; case 'bot': toast(A.m.f[e.s].def.name+' ÇIKTI, YERİNE BOT GEÇTİ'); break; case 'don': toast(A.m.f[e.s].def.name+' GERİ DÖNDÜ'); break; } }
const buzz=v=>{ try{ navigator.vibrate&&navigator.vibrate(v); }catch(e){} };
let H={}; const setT=(k,sel,v)=>{ if(H[k]!==v){ H[k]=v; $(sel).textContent=v; } };
const bars=$$('.bar.pw i,.bar.st i'), pw=[bars[0],bars[2]], sb=[bars[1],bars[3]];
function hud(m){ const me=m.f[A.side];
  if(m.o.powers){ const n=m.left(me); if(H.left!==n){ H.left=n; $$('#kPow span i').forEach((e,i)=>e.className=i<n?'':'x'); $('#kPow').classList.toggle('bos',n===0); } } // kalan hak
  const k=scene.sc,sbE=$('#sb'),under=m.state==='play'&&(scene.gy+m.ball.y)*k<sbE.offsetHeight+18&&Math.abs(m.ball.x-W/2)*k<sbE.offsetWidth/2+14; if(H.u!==under){ H.u=under; sbE.style.opacity=under?.35:1; } // top tabelanın arkasındaysa tabela saydamlaşır
  const gd=m.isGolden; if(H.gd!==gd){ H.gd=gd; sbE.classList.toggle('altin',gd); $('#kPow').hidden=!m.o.powers||gd; } // altın golde güç yok, tuşu da görünmez
  const rv=me.rev>0; if(H.rv!==rv){ H.rv=rv; $('#ctl').classList.toggle('revd',rv); }
  const arm=me.armed>0; if(H.arm!==arm){ H.arm=arm; for(const q of ['#kSut','#kAsi']){ $(q).classList.toggle('arm',arm); $(q).style.setProperty('--c',me.def.col); } }
  setT('a','#s0',m.score[0]); setT('b','#s1',m.score[1]); const gl=m.o.goals,t=gl?Math.floor(m.time):Math.ceil(m.time),tx=`${t/60|0}:${String(t%60).padStart(2,'0')}`; if(H.t!==tx){ $('#tm').textContent=H.t=tx; $('#tm').className=m.isGolden?'gold':!gl&&t<=15?'hot':''; }
  m.f.forEach((p,j)=>{ if(m.f.length>2&&j!==A.side) return; const i=j&1,P=p.power>=1?1:Math.min(.98,Math.round(p.power*50)/50),S=Math.round(p.stam*50)/50; if(H['p'+i]!==P){ H['p'+i]=P; pw[i].style.transform=`scaleX(${P})`; pw[i].parentNode.classList.toggle('full',P>=1); if(j===A.side){ const k=$('#kPow'); k.style.setProperty('--p',P); k.classList.toggle('rdy',p.power>=1); } } if(H['s'+i]!==S){ H['s'+i]=S; sb[i].style.transform=`scaleX(${S})`; sb[i].parentNode.classList.toggle('low',S<.3); } }); }
function debug(m){ const b=m.ball,a=m.ai[1-A.side]; $('#dbg').textContent=`top ${Math.round(Math.hypot(b.vx,b.vy))} px/sn · falso ${b.spin.toFixed(0)} · son donma ${Math.round((m.lastStop||0)*1000)} ms`+(a?` · rakip: ${{savun:'savunma',hucum:'hücum',hava:'hava topu'}[a.mode]}, panik %${Math.round(a.panic*100)}`:''); }
function finish(m){ A.live=false; A.ended=true; if(O.four&&O.kp&&A.mode==='online'){ if(O.role==='host') for(const t of [60,200,500,1200]) setTimeout(()=>{ if(A.m===m) netHost(m,performance.now(),true); },t); kupaBitti(m); return; } if(O.four&&O.role==='host') setTimeout(()=>{ if(O.four&&!A.live&&A.m===m){ yerYaz(m); pub(); } },1300);
  if(A.mode==='online'&&O.role==='host') for(const t of [60,200,500,1200]) setTimeout(()=>{ if(A.m===m) netHost(m,performance.now(),true); },t); // son paket kaybolursa misafir sonucu yine görsün
  const s=A.side&1,me=m.score[s],op=m.score[1-s],w=me>op?1:me<op?-1:0; let n='';
  if(A.mode==='ladder'){ if(w>0){ A.lad++; store.set('lad',A.lad); n=A.lad>=9?'Bütün mahalleyi yendin. Kupa senin!':`Sıradaki rakip: ${by(ladderList()[A.lad]).name}`; } else n=w?'Bu rakibi geçmeden kupa yok.':'Altın golde de bozulmadı. Geçmek için kazanman gerek.'; }
  $('#eT').textContent=A.mode==='ladder'&&A.lad>=9&&w>0?'Şampiyon!':w>0?'Kazandın!':w<0?'Kaybettin':'Berabere'; $('#eS').textContent=`${m.score[0]} - ${m.score[1]}`; $('#eN').textContent=n; tablo(m);
  $('#eAgain').textContent=A.mode==='ladder'?(w>0?(A.lad>=9?'Ana menü':'Sonraki maç'):'Tekrar dene'):'Rövanş'; $('#eAgain').disabled=false; const cur=m; setTimeout(()=>{ if(A.m===cur&&A.ended){ show('end'); again4(); adamAc(cur); } },1500); }
/* --- Maç tablosu, oylama ve maçın adamı --- */
const adKucuk=n=>n[0]+n.slice(1).toLocaleLowerCase('tr'), NEDEN=['GOLLERİYLE TAŞIDI','OYUNU KURDU','KALEYİ KAPATTI','GÜCÜNÜ KONUŞTURDU','SAHADA DEVLEŞTİ'];
function tablo(m){ const tk=m.f.length>2; $('#end').classList.toggle('sekiz',m.f.length>6); $$('#eTab .tk2').forEach((e,sd)=>{ const F=m.f.filter(p=>p.side===sd),K=tk?[0,1,2]:[0,2],T=e.querySelector('table'),en=k=>Math.max(...F.map(p=>m.say[p.i][k])); T.replaceChildren();
    const h=T.insertRow(); h.innerHTML=`<th>${sd?'Sağ':'Sol'} ${tk?'takım':'taraf'}</th>`+K.map(k=>`<th>${['Gol','Asist','Blok'][k]}</th>`).join('');
    F.forEach(p=>{ const r=T.insertRow(),a=r.insertCell(),c=document.createElement('canvas'); c.width=c.height=120; draw(c,headSprite(p.def,'n',hatOf(p.i))); a.append(c,p.def.name); if(p.i===A.side) a.className='ben'; K.forEach(k=>{ const d=r.insertCell(),v=m.say[p.i][k]; d.textContent=v; if(tk&&v>0&&v===en(k)) d.className='en'; }); });
    const g=m.guz[sd],o=g&&m.f[g[1]],t=g&&(GOALS[g[2]]?GOALS[g[2]].a||o.def.power.n:'normal gol'); e.querySelector('p').innerHTML=g?'<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.400 4.800L18.300 22 12 18l-6.300 4 1.700-7.600L2 9.600 9 9z" fill="#ffd93b"/></svg>En güzel gol: <b></b>':'Gol yok'; if(g) e.querySelector('b').textContent=(tk?adKucuk(o.def.name)+', ':'')+t.toLocaleLowerCase('tr')+(g[2]==='uzak'&&!tk?', '+Math.round(g[3])+' metre':''); }); }
const ad={cv:$('#adam canvas'),q:null}; let oyT=0;
function adamAc(m){ $('#end').append($('#adam')); $('#aGo').textContent='Maç tablosu'; Object.assign(ad,{m,mid:O.mid,a:m.adam(),sec:null,bas:0}); if(!ad.oylar||ad.oylar.mid!==O.mid) ad.oylar={mid:O.mid}; $('#aGo').classList.remove('ust'); $('#oyla').hidden=true; clearInterval(oyT); const p=m.f[ad.a.i]; sahne((c,w,h,f,t)=>adamCiz(c,w,h,f,p,{ad:NEDEN[ad.a.n]},t),'Maçın adamı '+adKucuk(p.def.name)+'!',c=>adamCiz(c,880,1120,adamFon(scene,880,1120),p,{ad:NEDEN[ad.a.n],dik:1},2.25),880,1120);
  $('#eGol').hidden=!kz.gol; $('#eAn').hidden=!kz.anSec(); $('#eAn span').textContent=kz.an?kz.an.ad:''; $('#eOy').hidden=!(A.mode==='online'&&O.four&&O.c&&O.in4&&O.in4.filter(x=>x).length>1); $('#eOy').disabled=false; $('#eOy').textContent='Oyla'; if(ad.son&&ad.son[0]===ad.mid) oyGoster(); }
/* Oylama: isteyen basar. Bir kişiye kupa, bir kişiye kırık kupa; kendine verilmez. Herkes oylayınca ya da ilk oydan 20 saniye sonra sonuç herkeste açılır */
const secmen=()=>O.in4.map((id,i)=>id&&O.L.some(q=>q&&q.pid===id&&!q.gone&&!q.out)?i:-1).filter(i=>i>=0); // maçtaki sıra; odadaki yerler maç içinde yer değişince kayabilir
tap($('#eOy'),()=>{ ad.sec=[]; oyCizim(); $('#oyla').hidden=false; }); tap($('#oyX'),()=>{ $('#oyla').hidden=true; }); tap($('#oyYok'),()=>oySec(-1));
function oyCizim(){ const m=ad.m,k=ad.sec.length; $('#oyla').classList.toggle('kotu',k>0); $('#oyla h2').textContent=k?'Kırık kupa kime?':'Kupa kime?'; $('#oyT').textContent=k?'Maçın kötüsünü seç':'Maçın iyisini seç'; $('#oyYok').hidden=!k; const G=$('#oyG'); G.replaceChildren(); G.style.setProperty('--n',m.f.length/2);
  [...m.f].sort((a,b)=>a.side-b.side||a.i-b.i).forEach(p=>{ const b=document.createElement('button'),c=document.createElement('canvas'); c.width=c.height=160; draw(c,headSprite(p.def,k?'s':'h',hatOf(p.i))); b.append(c,p.def.name); b.dataset.i=p.i; if(p.side) b.className='sg2'; b.disabled=p.i===A.side||ad.sec[0]===p.i; const n=p.i===A.side?'sen':ad.sec[0]===p.i?'kupayı verdin':''; if(n){ const s=document.createElement('small'); s.textContent=n; b.append(s); } tap(b,()=>oySec(p.i)); G.append(b); }); }
function oySec(i){ if(!ad.sec||ad.sec.length>1) return; ad.sec.push(i); if(ad.sec.length<2){ oyCizim(); return; } $('#oyla').hidden=true; $('#eOy').disabled=true; $('#eOy').textContent='Oyun alındı'; if(O.role==='host') oyGel(A.side,[ad.mid,...ad.sec]); else if(O.c) O.c.set({oy:[ad.mid,...ad.sec]}); }
// ev sahibi oyları toplar ve sayar
function oyGel(k,d){ if(k<0||!Array.isArray(d)||d[0]!==O.mid||A.live||!A.ended) return; if(!ad.oylar||ad.oylar.mid!==O.mid) ad.oylar={mid:O.mid}; if(ad.oylar[k]) return; const n=O.n,x=v=>{ v=v|0; return v>=0&&v<n&&v!==k?v:-1; }; ad.oylar[k]=[x(d[1]),x(d[2])]; if(!ad.bas){ ad.bas=performance.now(); clearInterval(oyT); oyT=setInterval(oyBak,300); } O.c.set({oyk:[O.mid,k]}); oyHaber([O.mid,k]); oyBak(); }
function oyBak(){ if(A.live||!O.c||!ad.bas||ad.mid!==O.mid||(ad.son&&ad.son[0]===ad.mid)){ if(A.live||!O.c) clearInterval(oyT); return; } if(!secmen().every(i=>ad.oylar[i])&&performance.now()-ad.bas<20000) return; clearInterval(oyT);
  const say=j=>{ const n=ad.m.f.map(()=>0); for(const i of ad.m.f.keys()) if(ad.oylar[i]&&ad.oylar[i][j]>=0) n[ad.oylar[i][j]]++; return n; },en=(n,d,yok)=>{ const x=Math.max(...n.map((v,i)=>i===yok?0:v)); return x?[n.map((v,i)=>v===x&&i!==yok?i:-1).filter(i=>i>=0).sort((a,b)=>d*(ad.a.P[b]-ad.a.P[a])||a-b)[0],x]:[-1,0]; };
  const a=en(say(0),1,-1),b=en(say(1),-1,a[0]),R=[ad.mid,...a,...b]; O.c.set({oys:R}); oySonuc(R); }
function oySonuc(d){ if(!Array.isArray(d)||d[0]!==O.mid||(ad.son&&ad.son[0]===d[0])) return; ad.son=d; if(ad.m&&ad.mid===O.mid&&A.scr==='end') oyGoster(); }
function oyHaber(d){ if(!Array.isArray(d)||d[0]!==O.mid||d[1]===A.side||A.scr!=='end'||!ad.m||ad.mid!==O.mid||$('#eOy').disabled||ad.hb===d[0]) return; ad.hb=d[0]; if(!O.ready) $('#eN').textContent=adKucuk(ad.m.f[clamp(d[1]|0,0,O.n-1)].def.name)+' oyladı, sen de oyla!'; }
function oyGoster(){ const m=ad.m,[,a,x,b,y]=ad.son; $('#oyla').hidden=true; $('#eOy').disabled=true; $('#eOy').textContent='Oylandı'; const P=m.f[a],K=m.f[b]; if(!P&&!K) return; izKapat(); const C=(c,w,h,f,t)=>oyCiz(c,w,h,f,P,x,K,y,t); $('#aGo').classList.add('ust'); sahne(C,(P?'Kupa '+adKucuk(P.def.name):'')+(P&&K?', ':'')+(K?'kırık kupa '+adKucuk(K.def.name):'')+'!',c=>C(c,1200,720,adamFon(scene,1200,720),3.1),1200,720); }
function sahne(ciz,yazi,resim,w,h){ const kos=$('#adam').hidden; Object.assign(ad,{ciz,yazi,resim,rw:w,rh:h,t:0,l:0,fon:null,png:null}); $('#adam').hidden=false; if(kos) requestAnimationFrame(adamKare); setTimeout(()=>{ if(ad.resim===resim) resimYap(); },900); }
function adamKare(n){ if($('#adam').hidden||(A.scr!=='end'&&A.scr!=='kupa')) return; requestAnimationFrame(adamKare); const d=Math.min(window.devicePixelRatio||1,2),w=Math.round(SW*d),h=Math.round(SH*d),v=ad.cv; if(v.width!==w||v.height!==h||!ad.fon){ v.width=w; v.height=h; ad.fon=adamFon(scene,w,h); } ad.t+=ad.l?Math.min(.05,(n-ad.l)/1000):0; ad.l=n; ad.ciz(v.getContext('2d'),w,h,ad.fon,scene.rm?3:ad.t); }
tap($('#adam'),()=>{ $('#adam').hidden=true; });
// Gruba giden resim: önceden hazırlanır ki dokununca paylaşma penceresi hemen açılsın
function resimYap(){ const v=document.createElement('canvas'); v.width=ad.rw; v.height=ad.rh; ad.resim(v.getContext('2d')); ad.url=v.toDataURL('image/png'); v.toBlob(b=>{ ad.png=b; },'image/png'); }
tap($('#ePay'),()=>gonder());
async function gonder(){ if(!ad.png) resimYap(); const t=ad.yazi+' '+HOME; if(window.KKApp&&KKApp.resim){ KKApp.resim(ad.url.split(',')[1],t); return; }
  try{ const f=ad.png&&new File([ad.png],'macin-adami.png',{type:'image/png'}); if(f&&navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],text:t}); return; } }catch(e){ if(e.name==='AbortError') return; }
  $('#resim img').src=ad.url; $('#resim p').textContent=/KafaKafayaApp/.test(navigator.userAgent)?'Göndermek için yeni uygulamayı kur ya da ekran görüntüsü al.':'Resme basılı tut, kaydet ya da gönder.'; $('#resim').hidden=false; }
tap($('#resim button'),()=>{ $('#resim').hidden=true; });
/* --- Tekrar: son 9 saniye saklanır; güzel gol ya da çekişmeli an olunca o parça kesilip tutulur --- */
const HR=1/30, kz={F:[],E:[],T:0,son:-1,bek:[],aday:[],gol:null,an:null,
  sifir(){ Object.assign(this,{F:[],E:[],T:0,son:-1,bek:[],aday:[],gol:null,an:null}); },
  kare(m,dt){ this.T+=dt; if(this.T-this.son<HR) return; this.son=this.T; const s=m.save(); s.sc=s.sc.slice(); delete s.oy; delete s.gz; this.F.push([this.T,s]); while(this.F[0][0]<this.T-9) this.F.shift(); while(this.E.length&&this.E[0][0]<this.T-9) this.E.shift(); this.bek=this.bek.filter(b=>{ if(this.T<b.t+.95) return true; this.kes(b); return false; }); },
  olay(e,m){ if(m.state==='end'&&e.t!=='goal') return; this.E.push([this.T,{...e}]);
    if(e.t==='goal'&&!e.own){ const g=GOALS[e.h],p=(g?g.r:0)+(e.d||0)/100; if(!this.gol0||this.gol0.m!==m||p>this.gol0.p){ this.gol0={m,p}; this.bek=this.bek.filter(b=>b.k!=='gol'); this.bek.push({k:'gol',t:this.T,bas:this.T-3.6,p}); } }
    if(['goal','blok','post','foot','head'].includes(e.t)) this.bak(e,m); },
  // Maçın anı: son 5 saniyedeki kurtarış, direk, kapışma ve paslaşmaya puan verir
  bak(e,m){ const L=this.E.filter(a=>a[0]>this.T-5).map(a=>a[1]),n=t=>L.filter(a=>a.t===t).length,bl=n('blok'),di=n('post'),v=L.filter(a=>a.t==='foot'||a.t==='head'),V=v.length,iki=[0,1].every(s=>v.filter(a=>(a.s&1)===s).length>2),pas=v.filter(a=>a.pas).length,g=e.t==='goal'&&!e.own;
    const p=[[bl>1?bl*3+di:0,'Peş peşe kurtarış'],[iki&&V>7?V*.7+di*1.5+bl:0,'Karambol'],[g&&pas?4+pas*2.2:0,'Takım oyunu'],[di>1?di*2.5:0,'Direkler sallandı']].sort((a,b)=>b[0]-a[0])[0]; if(p[0]<4) return;
    const x=this.bek.find(b=>b.k==='an'&&this.T-b.t<3); if(x){ if(p[0]>=x.p) Object.assign(x,{p:p[0],ad:p[1],t:this.T,bas:Math.max(x.bas,this.T-6)}); } else this.bek.push({k:'an',p:p[0],ad:p[1],t:this.T,bas:this.T-4.6}); },
  kes(b){ const q={...b,F:this.F.filter(a=>a[0]>=b.bas),E:this.E.filter(a=>a[0]>=b.bas&&a[0]<=b.t+.9)}; if(q.F.length<20) return; if(b.k==='gol') this.gol=q; else { this.aday.push(q); this.aday.sort((a,c)=>c.p-a.p); this.aday.length=Math.min(3,this.aday.length); } },
  anSec(){ const g=this.gol; return this.an=this.aday.find(a=>!g||Math.abs(a.t-g.t)>2.5)||null; } };
const iz={q:null};
function izBasla(q,ad1){ if(!q||A.scr!=='end') return; const m=ad.m,mm=new Match(m.f[0].def,m.f[1].def,{...m.o,mates:m.o.mates}); mm.remote=mm.mute=true; mm.f.forEach((p,i)=>p.sk=m.f[i].sk); setW(EN(m.f.length)); scene.reset(); scene.tags=null; Object.assign(iz,{q,mm,t:q.F[0][0],k:0,e:0,m}); $('#end').classList.add('iz'); $('#izle').hidden=false; $('#izA').textContent=ad1; $('#dim').className=''; }
function izKapat(){ if(!iz.q) return; iz.q=null; $('#end').classList.remove('iz'); $('#izle').hidden=true; if(A.scr==='end') $('#dim').className='full'; scene.reset(); setW(W); }
function izKare(dt){ const {q,mm}=iz,F=q.F; const yv=q.k==='gol'&&iz.t>q.t-.7&&iz.t<q.t+.25?.38:1; iz.t+=dt*yv; while(iz.k<F.length-2&&F[iz.k+1][0]<=iz.t) iz.k++; const a=F[iz.k],b=F[iz.k+1],u=clamp((iz.t-a[0])/(b[0]-a[0]),0,1); mm.load(a[1]); mm.t=iz.t; if(mm.o.cilgin) mm.surpriz();
  const ara=(o,x,y)=>{ if(Math.hypot(x[0]-o.x,x[1]-o.y)<130){ o.x+=(x[0]-o.x)*u; o.y+=(x[1]-o.y)*u; } }; mm.f.forEach((p,i)=>{ const n=b[1].f[i][0]; ara(p,n); for(const [k,j] of [['kT',KTI],['hT',KTI+1]]) if(p[k]>=0&&n[j]>p[k]) p[k]+=(n[j]-p[k])*u; }); const D=(o,n)=>{ ara(o,n); o.rot+=(n[5]-o.rot)*u; }; D(mm.ball,b[1].b); mm.ek.forEach((e,i)=>{ const n=(b[1].ek||[])[i]; if(n) D(e,n[0]); });
  while(iz.e<q.E.length&&q.E[iz.e][0]<=iz.t){ const e=q.E[iz.e++][1]; if(e.t==='end'||e.t==='reset') continue; if(e.t==='goal') mm.lastGoal=e.s; scene.event(e,mm); if(e.t==='foot'||e.t==='head') Snd.kick(e.v); if(e.t==='goal') Snd.goal(false); }
  scene.draw(mm,dt*yv,{}); if(iz.t>=F[F.length-1][0]) izKapat(); }
const KTI=FK.indexOf('kT');
tap($('#eGol'),()=>izBasla(kz.gol,'EN GÜZEL GOL')); tap($('#eAn'),()=>izBasla(kz.an,kz.an.ad.toLocaleUpperCase('tr'))); tap($('#izG'),izKapat); tap($('#izB'),()=>{ const {q}=iz; izKapat(); izBasla(q,$('#izA').textContent); });
tap($('#eAgain'),()=>{ if(A.mode==='online'){ const v=!O.ready; $('#eAgain').textContent=v?'Vazgeç':'Rövanş'; $('#eN').textContent=v?(O.four?'Arkadaşların bekleniyor…':'Arkadaşın bekleniyor…'):O.oready?'Arkadaşın rövanş istiyor!':''; setReady(v); again4(); return; } if(A.mode==='ladder'){ if(A.lad>=9){ leave(); return; } A.opp=by(ladderList()[A.lad]); } start(); });
tap($('#ePick'),()=>{ if(A.mode==='online'&&O.c){ O.ready=false; O.c.set({ready:false}); if(O.four){ attract(); pub(); lobby(); return; } } attract(); A.act=0; show('pick'); renderPick(); }); tap($('#eHome'),askQuit);

/* --- Çevrim içi --- */
const O={sk:[0,0,0],c:null,pick:null,ready:false,oready:false,doc:{},tok:0};
function oMenu(m){ const go=Net.inClaude(); $('#oGo').hidden=!go; $('#oMenu').hidden=go; $('#oWait').hidden=true; if(m) oWait(m,'',' '); }
function oWait(m,code,sub){ $('#oMenu').hidden=true; $('#oWait').hidden=false; $('#oShare').hidden=true; $('#oMsg').textContent=m; $('#oCode').textContent=code; $('#oSub').textContent=sub||''; }
const ERR={yok:'Bu kodda açık oda yok. Rakamı arkadaşından tekrar iste. Olmazsa ikiniz de sayfayı yenileyin.',nat:'Oda bulundu ama iki telefon birbirine bağlanamadı. Biriniz Wi-Fi ile mobil veri arasında geçiş yapıp tekrar denesin.',dolu:'Bütün odalar dolu. Biraz sonra tekrar dene.',claude:'Çevrim içi oyun bu sayfada açılamadı. Claude hesabınla giriş yapıp tekrar dene.',ag:'Sunucuya bağlanılamadı. İnternetini kontrol et.'};
async function connect(role,code,till=0,again){ // till: davet linkiyle gelen, oda açılana dek bu ana kadar dener
  const tok=++O.tok; Object.assign(O,{pick:null,ready:false,oready:false,doc:{},mid:0,ml:role==='host'?opt.ml:0,mln:role==='host'?1:0,st:role==='host'?opt.st:0,tp:role==='host'?myBall():0,stn:role==='host'?1:0,sv:0,role}); if(!again) oWait(role==='host'?'Oda açılıyor…':'Bağlanılıyor…',role==='host'?'':code,'');
  const h={onOpen(){ if(tok!==O.tok) return; O.gone=O.cik=0; waiting(); if(!O.on){ O.on=true; A.side=role==='host'?0:1; scene.me=A.side; O.c.set({pick:A.me.id,pm:opt.pm,ready:false,mid:O.mid,ml:[O.ml,O.mln],st:[O.st,O.stn,O.tp],sv:opt.sv,sk:opt.sk,v:VER,away:false,hold:false,cik:0}); if(role==='host'){ show('pick'); renderPick(); } else O.giris=true; } }, // misafir, odanın türünü ilk belgeden öğrenir
    onGone(f){ if(tok!==O.tok||!O.on||O.cik) return; O.gone=performance.now()||1; $('#ask').hidden=true; over(A.scr==='game'||A.scr==='sets'?'Bağlantı koptu, arkadaşın bekleniyor…':O.four?'Odayı kuran arkadaşın ayrıldı.':'Arkadaşın odadan ayrıldı.'); },
    onBusy(){ if(tok!==O.tok) return; quitOnline(); show('online'); oWait('Bu odada başka bir maç var.','',''); setTimeout(()=>A.scr==='online'&&!O.c&&oMenu(),2200); },
    onDoc(d){ if(tok===O.tok) onDoc(d); }};
  try{ const c=await (role==='host'?Net.host(h):Net.join(code,h)); if(tok!==O.tok){ c.close(); return; } O.c=c; O.on=false; if(role==='host') { oWait('Arkadaşına bu kodu söyle',c.code,'Arkadaşın oyunu açar, “Arkadaşınla oyna”ya basar ve bu rakama dokunur. Sen bu ekranda bekle.'); $('#oShare').hidden=false; } }
  catch(e){ if(tok!==O.tok) return; if(performance.now()<till){ oWait('Arkadaşının odası aranıyor…',code,'Arkadaşın oyunda bu rakamı görüyor olmalı. Oda açılınca kendiliğinden girersin.'); setTimeout(()=>{ if(tok===O.tok&&A.scr==='online') connect(role,code,till,1); },1200); return; } oWait(ERR[e.message]||ERR.ag,'',''); setTimeout(()=>{ if(tok===O.tok&&A.scr==='online') oMenu(); },2800); } }
// Karşı taraf yüzünden bekleme: uygulamadan çıktı ya da oyunu durdurdu. Kendi menüm açıkken üstünü kapatmaz.
function waiting(){ const t=!A.live||O.gone?'':O.four&&O.hold&&O.why?(A.paused?'':O.why):O.away?'Arkadaşın uygulamadan çıktı, bekleniyor…':O.hold&&!A.paused?'Arkadaşın oyunu durdurdu, bekleniyor…':''; if(t) over(t); else if(!O.gone) $('#over').hidden=true; }
function over(t,b='Çık'){ $('#over').hidden=false; $('#over p').textContent=t; $('#over>button').textContent=b; macYer(); } tap($('#over>button'),askQuit);
function quitOnline(){ O.tok++; if(O.c) O.c.set({cik:1}); O.four=false; O.kupa=0; O.kp=null; clearInterval(kupaT); O.giris=false; if(O.c) O.c.close(); O.c=null; O.on=false; O.gone=0; O.hold=O.away=false; $('#over').hidden=true; }
// Karşılıklı oyun tek adreste: Claude sayfası üyelik istediği için oradan yönlendirilir
const HOME='https://anildervisoglu1-art.github.io/kafa-kafaya/';
const copy=async t=>{ try{ await navigator.clipboard.writeText(t); toastBtn('Kopyalandı'); }catch(e){ toastBtn(t); } };
function toastBtn(t){ const b=$('#oShare'),o=$('#oCopy'); for(const x of [b,o]){ if(x.offsetParent){ const p=x.dataset.t||(x.dataset.t=x.textContent); x.textContent=t; setTimeout(()=>x.textContent=p,1800); } } }
const roomUrl=()=>(location.protocol==='https:'?location.origin+location.pathname:HOME)+'?oda='+O.c.code;
tap($('#oShare'),()=>{ if(!O.c) return; const url=roomUrl(); if(navigator.share) navigator.share({title:'Kafa Kafaya',text:'Kafa Kafaya oynayalım! Oda '+O.c.code,url}).catch(e=>{ if(e.name!=='AbortError') copy(url); }); else copy(url); });
tap($('#oCopy'),()=>copy(HOME));
tap($('#oHost'),()=>connect('host')); tap($('#oHost4'),()=>connect4(4)); tap($('#oHost6'),()=>connect4(6)); tap($('#oHost8'),()=>connect4(8)); tap($('#oKupa'),()=>connect4(8,1)); [...'1234567890'].forEach(n=>{ const b=document.createElement('button'); b.textContent=n; $('#oPad').append(b); tap(b,()=>connect('guest',n,performance.now()+20000)); });
function setReady(v=true){ if(!O.c) return; O.ready=v; O.c.set({ready:v,pick:A.me.id,pm:opt.pm,mid:O.mid}); if(O.four){ if(O.role==='host') pub(); if(A.scr==='lob') renderLob(); return; } if(A.scr==='pick') renderPick(); tryStart(); }
// Odanın sahası ve topu: yalnızca odayı kurandan gelir
function odaSt(d){ if(!Array.isArray(d.st)) return false; const v=clamp(d.st[0]|0,0,3),n=d.st[1]|0,t=clamp(d.st[2]|0,0,4); if(n<O.stn||(v===O.st&&n===O.stn&&t===O.tp)) return false; O.st=v; O.stn=n; O.tp=t; return true; }
function onDoc(d){ if(O.role==='guest'){ if(d.dort){ guest4(d); return; } if(O.giris){ O.giris=false; show('pick'); renderPick(); } }
  if(d.cik){ if(!O.cik){ O.cik=1; O.gone=performance.now()||1; relAll(); $('#ask').hidden=true; over(A.live?'Arkadaşın maçtan çıktı.':'Arkadaşın odadan çıktı.','Ana menü'); } return; } // bilerek çıkan beklenmez
  if(O.cik){ O.cik=O.gone=0; waiting(); } // aynı kodla geri geldi
  const p=by(d.pick),pm=clamp(d.pm|0,0,3),ch=p&&(p!==O.pick||pm!==O.pm),or=!!d.ready&&d.mid===O.mid; if(p){ O.pick=p; O.pm=pm; } const rc=or!==O.oready; O.oready=or; { const aw=!!d.away,ho=!!d.hold; if(aw!==!!O.away||ho!==!!O.hold){ const was=O.hold&&!ho; O.away=aw; O.hold=ho; if(A.live){ relAll(); waiting(); if(was&&!A.paused) toast('DEVAM!'); } } }
  let mc=false; if(O.role==='guest'&&Array.isArray(d.ml)){ const v=clamp(d.ml[0]|0,0,3),n=d.ml[1]|0; if(n>=O.mln&&(n>O.mln||v!==O.ml)){ O.ml=v; O.mln=n; mc=true; } }
  if(p&&O.v!==(d.v|0)){ O.v=d.v|0; mc=true; }
  if(O.role==='guest'&&odaSt(d)) mc=true; O.sv=clamp(d.sv|0,0,3); { const k=lookOk(d.sk); if(''+k!==''+O.sk){ O.sk=k; mc=true; } }
  if((ch||rc||mc)&&A.scr==='pick') renderPick(); if(A.scr==='prep') renderPrep(); if(rc&&A.scr==='end'&&!O.ready) $('#eN').textContent=or?'Arkadaşın rövanş istiyor!':'';
  if(O.role==='host'){ if(d.inp) O.inp=d.inp; tryStart(); }
  else { const g=d.match; if(g&&typeof g==='object'&&g.id>O.mid&&by(g.a)&&by(g.b)){ O.mid=g.id; startNet(g); } if(d.snap&&d.snap.mid===O.mid) O.snap=d.snap; } }
function tryStart(){ if(O.role!=='host'||!O.ready||!O.oready||!O.pick) return; const g={id:O.mid+1,seed:Math.random()*2**31|0,pw:opt.pm<3&&O.pm<3?[opt.pm,O.pm]:0,ml:O.ml,st:O.st,tp:O.tp,sv:[opt.sv,O.sv],sk:[opt.sk,O.sk],a:A.me.id,b:O.pick.id}; O.mid=g.id; O.c.set({match:g}); startNet(g); }
function startNet(g){ O.ready=O.oready=false; O.c.set({ready:false,hold:false,mid:g.id}); O.snap=null; O.inp=null; O.sent=0; O.log=[]; O.lastEv=0; O.own=[]; O.ownT=0; O.hist=new Map(); O.tick=0; O.rs=[0,0,0,0,0,0,0,0]; O.since=0; O.k=0; O.rtt=0; O.lastSnap=0; A.act=0;
  begin(by(g.a),by(g.b),{...MATCH_MODES[clamp(g.ml|0,0,3)][2],seed:g.seed,golden:true,powers:Array.isArray(g.pw),modes:Array.isArray(g.pw)?g.pw.map(v=>clamp(v|0,0,2)):[0,0]},clamp(g.st|0,0,3),[0,1].map(i=>clamp((g.sv||[])[i]|0,0,3)),g.sk||[],clamp(g.tp|0,0,4)); const m=A.m;
  if(O.role==='host') m.onStep=()=>{ feed(m.f[0]); const r=O.inp,i=m.f[1].in; if(!r||r.m!==g.id) return; if(r.k!==O.k){ O.k=r.k; O.since=0; } else O.since++; const u=packU(r); i.x=u.x; i.down=u.down; ACTS.forEach((k,n)=>{ const c=+r.c[n]||0; if(c>O.rs[n]){ if(m.f[1].prev[k]) i[k]=false; else { i[k]=true; O.rs[n]=c; } } else i[k]=k==='jump'?u.jump:false; }); };
  else guestSim(m);
  waiting(); }
// Misafir: kendi oyuncusunu hemen yürütür, ötekilerin yeni vuruşunu uydurmaz
const quiet=(m,ben=A.side)=>{ for(const p of m.f) if(p.i!==ben){ const q=p.in; q.foot=q.head=q.power=q.flat=q.lob=false; } };
function guestSim(m){ m.remote=true; m.onStep=()=>{ const p=m.f[A.side]; feed(p); O.hist.set(++O.tick,packIn(p.in)); O.hist.delete(O.tick-240); quiet(m); }; O.c0=cnt.slice(); }
const benim=e=>!A.izle&&e.s===A.side; // izleyenin kendi oyuncusu yoktur
const packU=r=>unpackIn([r.x,r.f]);

/* --- 2'ye 2, 3'e 3 ve 4'e 4: 4, 6 ya da 8 kişi (O.n) tek odada. Ev sahibi maçı yürütür; boş yerlere bot geçer --- */
// O.L (ev sahibi): dört yer. Sıra 0 ve 2 sol takım, 1 ve 3 sağ takım. O.lob: herkese giden özet [kimlik, karakter, güç düzeni, durum] (0 seçiyor, 1 hazır, 2 koptu)
const D4={golden:true}, slotOf=pid=>O.lob.findIndex(q=>q&&q[0]===pid), offBy=()=>O.lob.findIndex(q=>q&&q[2]>2);
async function connect4(n,kupa=0){
  const tok=++O.tok; Object.assign(O,{four:true,cl:0,kupa,kp:null,pick:null,ready:false,oready:false,mid:0,ml:0,mln:1,st:opt.st,tp:myBall(),stn:1,role:'host',n,lob:Array(n).fill(null),L:[{pid:Net.pid,me:1},...Array(n-1).fill(null)],why:'',v:VER}); oWait('Oda açılıyor…','','');
  const ok=()=>tok===O.tok, find=id=>O.L.find(q=>q&&q.pid===id);
  try{ const c=await Net.host4({ onOpen(id){ if(!ok()) return; const q=find(id); if(q){ q.gone=0; pub(); } }, onGone(id){ if(!ok()) return; const q=find(id); if(q){ q.gone=performance.now()||1; pub(); } }, onDoc(id,d){ if(ok()) host4Doc(id,d); } },n);
    if(!ok()){ c.close(); return; } O.c=c; O.on=true; O.gone=0; A.side=0; pub(); lobby(); }
  catch(e){ if(!ok()) return; O.four=false; oWait(ERR[e.message]||ERR.ag,'',''); setTimeout(()=>{ if(ok()&&A.scr==='online') oMenu(); },2800); } }
function host4Doc(id,d){ let i=O.L.findIndex(q=>q&&q.pid===id);
  if(d.cik){ if(i>=0){ if(A.live&&O.in4&&O.in4.includes(id)) toBot(i); O.L[i]=null; } O.c.drop(id); pub(); return; }
  if(i<0){ i=A.live&&O.in4&&O.in4.includes(id)&&!O.L[O.in4.indexOf(id)]?O.in4.indexOf(id):O.L.indexOf(null); if(i<0) return; O.L[i]={pid:id,yn:0,rs:[0,0,0,0,0,0,0,0],k:0,since:0}; }
  const q=O.L[i], was=JSON.stringify([q.pick,q.pm,q.ready,q.v,q.hold,q.away,q.sk]); q.pick=by(d.pick)?d.pick:'anil'; q.pm=clamp(d.pm|0,0,3); q.sv=clamp(d.sv|0,0,3); q.sk=lookOk(d.sk); q.v=d.v|0; q.ready=!!d.ready&&d.mid===O.mid; q.hold=!!d.hold; if(!!d.away!==!!q.away) q.away=d.away?performance.now()||1:0; q.inp=d.inp; let ch=was!==JSON.stringify([q.pick,q.pm,q.ready,q.v,q.hold,q.away,q.sk]);
  if(Array.isArray(d.yer)&&d.yer[1]>q.yn){ q.yn=d.yer[1]|0; const t=d.yer[0]|0; if(A.live){ if(d.yer[2]===O.mid&&O.in4&&O.in4[i]===id&&(t&1)===(i&1)) yerVer(i,t>>1); } else if(!A.live&&!q.ready&&t>=0&&t<O.n&&yerOk(i,t)){ O.L[i]=O.L[t]; O.L[t]=q; ch=true; } }
  oyGel(O.in4?O.in4.indexOf(id):-1,d.oy); if(ch) pub(); }
// Başlama yeri: boş yere geçilir; hazır olmayan takım arkadaşıyla yer değiştirilir
const YERT=n=>n>6?['Santra','Orta','Savunma','Kale']:n>4?['Santra','Orta','Kale']:['Santra','Kale'], YER=n=>YERT(n).map(t=>t.toLocaleUpperCase('tr')), yerOk=(a,b)=>a!==b&&(!O.lob[b]||((a&1)===(b&1)&&O.lob[b][3]===0));
// Odanın özetini herkese gönderir; herkes hazırsa maçı başlatır
function pub(){ if(!O.c||O.role!=='host') return; O.lob=O.L.map(q=>q?q.me?[q.pid,A.me.id,opt.pm,O.ready?1:0,VER,opt.sk]:[q.pid,q.pick,q.pm,q.gone?2:q.ready?1:0,q.v,q.sk]:null); O.c.set({lob:O.lob,cl:O.cl,ku:O.kupa,st:[O.st,O.stn,O.tp],v:VER,oyn:A.live?1:0}); if(A.scr==='lob') renderLob(); again4(); start4(false); }
// 2'ye 2 maç sonu: rövanşa hazır olanların adı yazar
function again4(){ if(!O.four||A.scr!=='end'||O.ready) return; const l=O.lob.filter(q=>q&&q[3]===1&&q[0]!==Net.pid).map(q=>by(q[1]).name); $('#eN').textContent=l.length?l.join(', ')+(l.length>1?' rövanş bekliyor!':' rövanş istiyor!'):''; }
const on4=()=>O.lob.filter(q=>q&&q[3]!==2), all4=()=>on4().every(q=>q[3]===1);
function start4(force){ if(A.live||O.role!=='host'||!all4()) return; if(O.kupa){ if(force) kupaKur(); return; } const n=on4().length; if(!force&&n<O.n&&!(O.mid&&A.scr!=='lob')) return; // rövanşta kalanlar hazırsa beklemeden başlar
  const live=O.L.map(q=>q&&(q.me||!q.gone)?q:null), used=live.filter(Boolean).map(q=>q.me?A.me.id:q.pick), free=PLAYERS.map(p=>p.id).filter(i=>!used.includes(i)).sort(()=>Math.random()-.5);
  const g={id:O.mid+1,seed:Math.random()*2**31|0,cl:O.cl,st:O.st,tp:O.tp,pid:live.map(q=>q?q.pid:0),p:live.map(q=>q?q.me?A.me.id:q.pick:free.pop()),pw:offBy()>=0?0:live.map(q=>q?q.me?opt.pm:q.pm:0),sv:live.map((q,i)=>q?q.me?opt.sv:q.sv:i),sk:live.map(q=>q?q.me?opt.sk:q.sk:0)};
  O.c.set({match:g,oyn:1}); startNet4(g); }
function netSifir(g){ O.ready=O.oready=false; O.hold=false; O.why=''; if(O.role==='host') for(const q of O.L) if(q){ q.ready=false; q.out=0; q.rs=[0,0,0,0,0,0,0,0]; q.k=q.since=0; q.inp=null; }
  O.c.set({ready:false,hold:false,mid:g.id}); Object.assign(O,{snap:null,inp:null,sent:0,log:[],lastEv:0,own:[],ownT:0,hist:new Map(),tick:0,rtt:0,lastSnap:0}); }
// Ev sahibinde maç: botlar, kendi tuşları (izlemiyorsa) ve uzaktaki oyuncuların tuşları
function evSahibi(m,g,i){ m.f.forEach((_,k)=>{ if(!g.pid[k]) m.ai[k]=new Brain(1); }); m.onStep=()=>{ if(i>=0) feed(m.f[i]); O.L.forEach((q,k)=>{ if(q&&!q.me&&!q.out&&k!==i&&O.in4[k]===q.pid&&m.f[k]) far(m.f[k],q,g.id); }); }; pub(); }
function startNet4(g){ if(g.ku!=null){ kupaMac(g); return; } const i=g.pid.indexOf(Net.pid); O.mid=g.id; O.in4=g.pid; if(i<0){ O.ready=false; O.c.set({ready:false,mid:g.id}); if(A.scr==='lob') renderLob(); return; }
  A.side=i; scene.me=i; netSifir(g); const pw=Array.isArray(g.pw);
  begin(by(g.p[0]),by(g.p[1]),{...D4,duration:g.cl?240:180,cilgin:!!g.cl,seed:g.seed,powers:pw,modes:pw?g.pw.map(v=>clamp(v|0,0,2)):[0,0,0,0,0,0,0,0],mates:g.p.slice(2).map(by)},clamp(g.st|0,0,3),g.sv.map(v=>clamp(v|0,0,3)),g.sk||[],clamp(g.tp|0,0,4)); const m=A.m;
  if(O.role==='host') evSahibi(m,g,i); else guestSim(m);
  waiting(); }
// Misafirin tuşları ev sahibinde: kısa dokunuş sayaçla gelir, kaybolmaz
function far(p,q,id){ const r=q.inp,i=p.in; if(!r||r.m!==id) return; if(r.k!==q.k){ q.k=r.k; q.since=0; } else q.since++; const u=packU(r); i.x=u.x; i.down=u.down; ACTS.forEach((k,n)=>{ const c=+r.c[n]||0; if(c<q.rs[n]) q.rs[n]=c; if(c>q.rs[n]){ if(p.prev[k]) i[k]=false; else { i[k]=true; q.rs[n]=c; } } else i[k]=k==='jump'?u.jump:false; }); }
function toBot(i){ const m=A.m; if(!A.live||m.ai[i]) return; const b=m.f[i].in; b.x=0; b.down=b.jump=b.foot=b.head=b.power=b.flat=b.lob=false; m.ai[i]=new Brain(1); m.emit('bot',{s:i}); }
// Ev sahibi her karede: kim durdurdu, kim koptu; 12 saniye dönmeyenin yerine bot geçer, dönünce yerini geri alır
function watch4(now){ if(O.role!=='host') return; let w='',wi=-1; O.L.forEach((q,i)=>{ if(!q||q.me) return; const t=q.gone||q.away;
    if(!A.live){ if(q.gone&&now-q.gone>15000){ O.L[i]=null; O.c.drop(q.pid); pub(); } return; } if(O.in4[i]!==q.pid) return;
    if(q.out){ if(!t){ q.out=0; A.m.ai[i]=null; A.m.emit('don',{s:i}); } return; } if(t&&now-t>12000){ q.out=1; toBot(i); return; }
    const n=A.m.f[i].def.name,w0=w; if(!w) w=q.gone?n+' koptu, bekleniyor…':q.away?n+' uygulamadan çıktı, bekleniyor…':q.hold?n+' oyunu durdurdu, bekleniyor…':''; if(w!==w0) wi=i; });
  if(A.live&&(w!==O.why||wi!==O.whyI)){ O.why=w; O.whyI=wi; O.c.set({dur:w,durI:wi}); hold4(!!w); } }
function hold4(h){ const was=O.hold; O.hold=h; relAll(); waiting(); if(was&&!h&&!A.paused&&A.live&&!yerSoyle()) toast('DEVAM!'); }
function guest4(d){ if(O.giris||!O.four){ O.giris=false; { const n=Array.isArray(d.lob)&&[6,8].includes(d.lob.length)?d.lob.length:4; Object.assign(O,{four:true,n,lob:Array(n).fill(null),why:'',yn:0,kupa:d.ku?1:0,kp:null}); } lobby(); }
  if(d.cik){ O.gone=O.gone||performance.now()||1; $('#ask').hidden=true; over('Odayı kuran arkadaşın çıktı, oda kapandı.'); return; }
  if(d.kp!==undefined&&JSON.stringify([d.kp,d.ksn,!!d.oyn])!==O.kpJ){ O.kpJ=JSON.stringify([d.kp,d.ksn,!!d.oyn]); const was=O.kp; O.kp=d.kp||null; O.ksn=d.ksn|0; O.oyn=!!d.oyn; if(!O.kp){ if(was&&!A.live){ $('#adam').hidden=true; attract(); lobby(); } } else if(!A.live&&(!was||was.k!==O.kp.k||O.kp.bit||A.scr==='kupa'||A.scr==='lob')) kupaAc(); }
  oySonuc(d.oys); oyHaber(d.oyk); if(odaSt(d)&&A.scr==='prep') renderPrep();
  if(Array.isArray(d.lob)&&d.lob.length===O.n&&JSON.stringify(d.lob)!==JSON.stringify(O.lob)){ O.lob=d.lob; if(A.scr==='lob') renderLob(); again4(); } if(O.v!==(d.v|0)||O.oyn!==!!d.oyn||O.cl!==(d.cl?1:0)){ O.v=d.v|0; O.oyn=!!d.oyn; O.cl=d.cl?1:0; if(A.scr==='lob') renderLob(); }
  const g=d.match; if(g&&typeof g==='object'&&g.id>O.mid&&Array.isArray(g.p)&&g.p.length===(g.ku!=null?2:O.n)&&g.p.every(by)&&Array.isArray(g.pid)&&Array.isArray(g.sv)){ if(d.oyn) startNet4(g); else O.mid=g.id; } yerAl(d.yr);
  const w=d.away?'Odayı kuran uygulamadan çıktı, bekleniyor…':d.hold?'Odayı kuran oyunu durdurdu, bekleniyor…':d.dur||'', mine=w===d.dur&&d.durI===A.side&&!A.izle?'':w; /* durduran benim; ada bakılmaz, aynı karakteri iki kişi seçebilir */ if(A.live&&mine!==O.why){ O.why=mine; hold4(!!mine); }
  if(d.snap&&d.snap.mid===O.mid) O.snap=d.snap; }
/* --- Dostlar Kupası: 8 kişi, eleme usulü. Maçlar 1'e 1 ve sırayla oynanır, ötekiler izler; boş yerlere bot geçer.
   O.kp (herkese giden durum): E: 8 katılan [kimlik, karakter], S: 7 maçın sonucu [gol, gol, kazananın sırası] ya da 0, k: sıradaki maç, bit: bitti --- */
const TUR=k=>k<4?'Çeyrek final':k<6?'Yarı final':'Final', kupaCift=(kp,k)=>k<4?[k*2,k*2+1]:(k<6?[(k-4)*2,(k-4)*2+1]:[4,5]).map(j=>kp.S[j]?kp.S[j][2]:-1);
const kupaAyni=()=>{ const l=O.lob.filter(q=>q&&q[3]!==2).map(q=>q[1]); return l.find((v,i)=>l.indexOf(v)!==i); };
let kupaT=0;
function kupaKur(){ if(O.role!=='host'||A.live||O.kp||!all4()||kupaAyni()) return; const L=O.L.filter(q=>q&&(q.me||!q.gone)).map(q=>q.me?[q.pid,A.me.id,opt.sk,opt.sv,opt.pm]:[q.pid,q.pick,q.sk,q.sv,q.pm]).sort(()=>Math.random()-.5);
  const bos=PLAYERS.map(p=>p.id).filter(i=>!L.some(q=>q[1]===i)).sort(()=>Math.random()-.5), yer=[0,4,2,6,1,5,3,7],E=Array(8); yer.forEach((y,i)=>{ E[y]=L[i]||[0,bos.pop(),[0,0,0],i%4,0]; }); // gerçek oyuncular ağacın dört köşesine dağılır
  O.kx=E; O.kp={no:(O.kpNo=(O.kpNo||0)+1),E:E.map(q=>q.slice(0,2)),S:[0,0,0,0,0,0,0],k:0,bit:0}; O.ready=false; for(const q of O.L) if(q) q.ready=false; O.c.set({ready:false}); kupaSira(); }
const kupaGonder=sn=>{ O.ksn=sn; O.c.set({kp:O.kp,ksn:sn}); if(A.scr==='kupa') renderKupa(); };
// Sıradaki maç: iki bot eşleştiyse (final değilse) sonucu hemen hesaplanır, yoksa geri sayımla başlar
function kupaSira(){ const kp=O.kp; clearInterval(kupaT); if(!kp||!O.c) return; const k=kp.S.findIndex(q=>!q); if(k<0) return; kp.k=k; const [a,b]=kupaCift(kp,k),bot=i=>!O.L.some(q=>q&&q.pid===O.kx[i][0]&&!q.gone);
  kupaGonder(8); kupaAc(); if(k<6&&bot(a)&&bot(b)){ kupaHesap(kp,k,a,b); return; }
  let sn=8; kupaT=setInterval(()=>{ if(O.kp!==kp||!O.c){ clearInterval(kupaT); return; } if(document.hidden) return; sn--; kupaGonder(sn); if(sn<=0){ clearInterval(kupaT); kupaBasla(k,a,b); } },1000); }
function kupaHesap(kp,k,a,b){ const m=new Match(by(O.kx[a][1]),by(O.kx[b][1]),{duration:60,golden:true,powers:true}); m.mute=true; m.ai=[new Brain(1),new Brain(1)]; const adim=()=>{ if(O.kp!==kp||!O.c) return; for(let i=0;i<900&&m.state!=='end';i++) m.step(STEP); if(m.state!=='end'){ setTimeout(adim,16); return; } kupaSonuc(k,m); setTimeout(()=>{ if(O.kp===kp) kupaSira(); },900); }; setTimeout(adim,300); }
function kupaSonuc(k,m){ const kp=O.kp,[a,b]=kupaCift(kp,k),[x,y]=m.score,P=m.adam().P; kp.S[k]=[x,y,x>y||(x===y&&P[0]>=P[1])?a:b,x===y?1:0]; if(k===6) kp.bit=1; } // altın golde de bozulmazsa maçın adamı olan geçer
function kupaBasla(k,a,b){ const X=[O.kx[a],O.kx[b]],bul=x=>x[0]?O.L.find(q=>q&&q.pid===x[0]&&!q.gone):null,Q=X.map(bul),ote=O.L.filter(q=>q&&!Q.includes(q)); // iki oyuncu odanın ilk iki yerine alınır: ev sahibinin tuş ve yoklama kodu aynen işler
  const L=Q.map(q=>q||null); for(let i=0;i<2;i++) if(!L[i]&&ote.length>6) L[i]=ote.pop(); while(L.length<8) L.push(ote.shift()||null); O.L=L;
  const pw=X.every(x=>x[4]<3),g={id:O.mid+1,ku:k,seed:Math.random()*2**31|0,st:O.st,tp:O.tp,pid:[...Q.map(q=>q?q.pid:0),0,0,0,0,0,0],p:X.map(x=>x[1]),pw:pw?X.map(x=>x[4]):0,sv:X.map(x=>x[3]),sk:X.map(x=>x[2])}; O.c.set({match:g,oyn:1}); startNet4(g); }
function kupaMac(g){ const i=g.pid.indexOf(Net.pid),k=clamp(g.ku|0,0,6); O.mid=g.id; O.in4=g.pid; A.side=Math.max(0,i); scene.me=A.side; netSifir(g); const pw=Array.isArray(g.pw);
  begin(by(g.p[0]),by(g.p[1]),{duration:k===6?90:60,golden:true,seed:g.seed,powers:pw,modes:pw?g.pw.map(v=>clamp(v|0,0,2)):[0,0]},clamp(g.st|0,0,3),g.sv.map(v=>clamp(v|0,0,3)),g.sk||[],clamp(g.tp|0,0,4)); const m=A.m; A.izle=i<0; stage.classList.toggle('izleyici',A.izle); $('#izl').hidden=!A.izle; $('#izl').textContent='İzliyorsun · '+TUR(k); if(!A.izle) toast(TUR(k).toLocaleUpperCase('tr'),1);
  if(O.role==='host') evSahibi(m,g,i); else if(i>=0) guestSim(m); else { m.remote=true; m.onStep=()=>quiet(m,-1); O.c0=cnt.slice(); }
  waiting(); }
// Maç bitti: ev sahibi sonucu yazar; herkes kupa ağacına döner
function kupaBitti(m){ const kp=O.kp; if(O.role==='host'&&kp){ kupaSonuc(kp.k,m); O.c.set({oyn:0}); setTimeout(()=>{ if(O.kp!==kp||!O.c||A.live) return; if(kp.bit){ kupaGonder(0); kupaAc(); } else kupaSira(); },2200); } else setTimeout(()=>{ if(A.m===m&&!A.live&&O.kp) kupaAc(); },2200); }
function kupaAc(){ if(A.live||!O.kp) return; A.ended=true; if(A.scr!=='kupa') show('kupa'); renderKupa(); const kp=O.kp; if(kp.bit&&O.kpGor!==kp.no){ O.kpGor=kp.no; const [x,y,w]=kp.S[6],q=kp.E[w],p={def:by(q[1]),sk:lookOk(O.kx&&O.role==='host'?O.kx[w][2]:(O.lob.find(l=>l&&l[0]===q[0]&&q[0])||[])[5])},Z={unvan:'ŞAMPİYON',ust:'FİNAL',ad:x+' - '+y,tek:1}; store.set('kupa',q[1]); $('#kupa').append($('#adam')); $('#aGo').classList.remove('ust'); $('#aGo').textContent='Kupa tablosu'; Snd.goal(true);
    sahne((c,w1,h,f,t)=>adamCiz(c,w1,h,f,p,Z,t),'Dostlar Kupası şampiyonu '+adKucuk(p.def.name)+'!',c=>adamCiz(c,880,1120,adamFon(scene,880,1120),p,{...Z,ad:'DOSTLAR KUPASI',dik:1},2.25),880,1120); } }
function renderKupa(){ const kp=O.kp; if(!kp) return; $('#kInfo').textContent=(A.sonK=store.get('kupa',''))&&by(A.sonK)?'Kupanın sahibi: '+by(A.sonK).name:''; const G=$('#kTab'); G.replaceChildren(); for(let k=0;k<7;k++){ const d=document.createElement('div'),s=kp.S[k],C=kupaCift(kp,k); d.className='km k'+k+(!kp.bit&&kp.k===k?' simdi':''); C.forEach((e,j)=>{ const r=document.createElement('div'),q=e>=0&&kp.E[e]; if(q){ const c=document.createElement('canvas'),b=document.createElement('b'),i=document.createElement('i'); c.width=c.height=90; draw(c,headSprite(by(q[1]),s?(s[2]===e?'h':'s'):'n',0)); b.textContent=by(q[1]).name; i.textContent=s?s[j]:''; r.append(c,b); if(!q[0]){ const u=document.createElement('small'); u.textContent='bot'; r.append(u); } r.append(i); if(q[0]===Net.pid) r.classList.add('ben'); if(s) r.classList.add(s[2]===e?'gec':'ele'); } d.append(r); }); G.append(d); }
  const [a,b]=kupaCift(kp,kp.k),ad=e=>e>=0?by(kp.E[e][1]).name:'?',ben=e=>e>=0&&kp.E[e][0]===Net.pid; const s6=kp.S[6]; $('#kSoz').textContent=kp.bit?'Şampiyon '+by(kp.E[s6[2]][1]).name+'!':TUR(kp.k)+': '+ad(a)+' - '+ad(b)+(O.oyn&&O.role!=='host'?' oynanıyor':' · '+Math.max(0,O.ksn|0))+(ben(a)||ben(b)?' · Sıra sende!':''); $('#kSoz').classList.toggle('sen',!kp.bit&&(ben(a)||ben(b))); $('#kPay').hidden=!kp.bit; $('#kYeni').hidden=!(kp.bit&&O.role==='host'); $('#kBek').hidden=!(kp.bit&&O.role!=='host'); }
tap($('#kYeni'),()=>{ if(O.role!=='host'||!O.kp||!O.kp.bit) return; O.kp=null; $('#adam').hidden=true; O.c.set({kp:0}); attract(); pub(); lobby(); }); tap($('#kPay'),()=>gonder());
/* Oda ekranı: iki takım, dört yer. Boş yere dokunan o takıma geçer */
function lobby(){ show('lob'); renderLob(); }
function renderLob(){ if(!O.four||!O.c) return; const me=slotOf(Net.pid), host=O.role==='host', n=on4().length; if(me>=0&&!A.live) A.side=me; $('#lCode').textContent=O.c.code; $('#lob h2').textContent=O.n>6?"4'e 4":O.n>4?"3'e 3":"2'ye 2"; $('#lob').classList.toggle('six',O.n>4); $('#lob').classList.toggle('sekiz',O.n>6); $('#lob').classList.toggle('kup',!!O.kupa); if(O.kupa) $('#lob h2').textContent='Dostlar Kupası';
  $$('#lob .slot').forEach(b=>{ const i=+b.dataset.s; b.hidden=i>=O.n; if(i>=O.n) return; const q=O.lob[i],p=q&&by(q[1]),c=b.querySelector('canvas'); b.classList.toggle('me',i===me); b.classList.toggle('bos',!q); b.classList.toggle('hz',!!q&&q[3]===1); b.disabled=i===me?false:!!q||O.ready||!!O.kupa||(O.oyn&&!host); b.querySelector('em').textContent=YER(O.n)[i>>1];
    c.getContext('2d').clearRect(0,0,c.width,c.height); if(p) draw(c,headSprite(p,q[3]===1?'h':'n',lookOk(q[5])[0])); b.style.setProperty('--c',p?p.col:'#3a2c78'); b.querySelector('b').textContent=p?p.name+(i===me?' (sen)':''):'Boş yer'; b.querySelector('small').textContent=!q?(O.ready||O.kupa?'Bot oynar':'Buraya geç'):q[4]!==VER?'Sürümü farklı, oyunu kapatıp açsın':['Seçiyor…','Hazır','Bağlantı koptu'][q[3]]; });
  { const b=$('#lCil'); b.hidden=!!O.kupa; b.querySelectorAll('button').forEach((e,i)=>{ const v=i===(O.cl?1:0); e.classList.toggle('on',v); e.setAttribute('aria-pressed',v); e.disabled=!host; }); } // odayı kuran seçer, herkes görür
  const off=offBy(); $('#lInfo').textContent=O.oyn&&!host?'Maç sürüyor, bitince katılırsın':off>=0?'Güçler kapalı: '+(off===me?'sen öyle seçtin':by(O.lob[off][1]).name+' öyle seçti'):n<O.n?`${n}/${O.n} kişi. Boş yerlere bot geçer`:'Herkes geldi';
  $('#lYer').hidden=O.ready||me<0||!!O.kupa; $$('#lYer button').forEach((b,k)=>{ const i=k*2+(me&1); b.hidden=k*2>=O.n; if(b.hidden) return; b.textContent=YERT(O.n)[k]; b.classList.toggle('on',i===me); b.setAttribute('aria-pressed',i===me); b.disabled=i!==me&&(!yerOk(me,i)||(O.oyn&&!host)); });
  const go=$('#lGo'); go.textContent=O.ready?'Hazırı geri al':'Karakterini seç'; go.classList.toggle('flat',O.ready); $('#lStart').hidden=!(host&&(n<O.n||O.kupa)&&all4()); if(O.kupa){ const y=kupaAyni(),s=by(store.get('kupa','')); $('#lStart').textContent='Kupayı başlat'; $('#lStart').disabled=!!y; $('#lInfo').textContent=y?by(y).name+' iki kez seçildi, biri değiştirsin':`${n}/8 kişi. Boş yerlere bot geçer`+(s?' · Kupanın sahibi '+s.name:''); } else { $('#lStart').textContent='Botlarla başlat'; $('#lStart').disabled=false; } $('#lWait').textContent=!O.ready?'':host&&n<O.n&&all4()?'':n<O.n&&!host?'Odayı kuranın başlatması bekleniyor…':'Diğerlerinin hazır olması bekleniyor…'; }
const yerGec=i=>{ if(O.ready||A.live) return; const k=slotOf(Net.pid); if(k<0||!yerOk(k,i)) return; if(O.role==='host'){ const q=O.L[i]; O.L[i]=O.L[k]; O.L[k]=q; pub(); } else { O.yn=(O.yn||0)+1; O.c.set({yer:[i,O.yn+Date.now()%1e9]}); } };
// Maç içinde (mola): herkes başlama yerini değiştirebilir, sıradaki santrada geçerli olur. Kararı ev sahibi verir, yerler herkese yr ile gider
function yerVer(i,k){ const m=A.m; if(!A.live||!m.yerSec(m.f[i],k)) return; O.c.set({yr:[O.mid,m.f.map(p=>p.yer)]}); macYer(); }
function yerAl(yr){ const m=A.m; if(!A.live||!Array.isArray(yr)||yr[0]!==O.mid||!Array.isArray(yr[1])||yr[1].length!==m.f.length) return; let ch=false; m.f.forEach((p,i)=>{ const k=clamp(yr[1][i]|0,0,m.f.length/2-1); if(p.yer!==k){ m.yerKoy(p,k); ch=true; } }); if(ch) macYer(); }
function macYer(){ const m=A.m,on=A.live&&O.four&&O.c&&!O.gone&&m&&m.f.length>2; $$('.myer').forEach(e=>{ e.hidden=!on; if(!on) return; const T=YERT(m.f.length),ben=m.f[A.side]; e.querySelectorAll('button').forEach((b,k)=>{ b.hidden=k>=T.length; if(b.hidden) return; const o=m.f.find(q=>q!==ben&&q.side===ben.side&&q.yer===k),me=ben.yer===k; b.innerHTML=T[k]+'<small></small>'; b.lastChild.textContent=me?'sen':o?o.def.name:''; b.classList.toggle('on',me); b.setAttribute('aria-pressed',me); }); }); }
function yerSoyle(){ const m=A.m; if(!A.live||m.f.length<3||A.yer===m.f[A.side].yer) return false; A.yer=m.f[A.side].yer; toast('YERİN ARTIK '+YER(m.f.length)[A.yer]); return true; }
$$('.myer').forEach(e=>e.querySelectorAll('button').forEach((b,k)=>tap(b,()=>{ if(!A.live||!O.c||A.m.f[A.side].yer===k) return; if(O.role==='host') yerVer(A.side,k); else { O.yn=(O.yn||0)+1; O.c.set({yer:[k*2+(A.side&1),O.yn+Date.now()%1e9,O.mid]}); } })));
// maç bitince odadaki yerler de maçtaki son yerlere göre dizilir, rövanş oradan başlar
function yerYaz(m){ const L=O.L.slice(); m.f.forEach((p,i)=>{ L[p.yer*2+p.side]=O.L[i]; }); O.L=L; }
$$('#lYer button').forEach((b,k)=>tap(b,()=>yerGec(k*2+(slotOf(Net.pid)&1))));
$$('#lob .slot').forEach(b=>tap(b,()=>{ const i=+b.dataset.s; if(i===slotOf(Net.pid)){ if(!O.ready&&!A.live) $('#lGo').click(); } else if(!O.lob[i]) yerGec(i); }));
tap($('#lGo'),()=>{ if(O.ready){ setReady(false); return; } show('pick'); renderPick(); }); tap($('#lStart'),()=>start4(true));
$$('#lCil button').forEach((b,i)=>tap(b,()=>{ if(O.role!=='host'||A.live) return; O.cl=i; pub(); })); tap($('#lShare'),()=>$('#oShare').click());

const OWN=new Set(['jump','swing','foot','head','power','super','land']);
function netHost(m,now,force){ if(!O.c||(!force&&m.state!=='end'&&now-O.sent<O.c.rate)) return; O.sent=now; const s=m.save(); s.mid=O.mid; s.ack=O.k?O.k+Math.min(O.since,14):0; s.ev=O.log.slice(-8); s.e=O.inp?O.inp.e:0; if(O.four){ s.ak=O.L.map(q=>q&&q.k?[q.k+Math.min(q.since,14),q.inp?q.inp.e:0]:0); } O.c.set({snap:s}); }
// Bağlantı işareti: yalnızca internet zayıfken küçük kırmızı wifi. Bir anlık sıçramada yanıp sönmesin diye 1,2 sn aynı kalan durum gösterilir
function link(now){ const mis=O.role==='guest'; let r=mis?O.rtt:O.four?Math.max(0,...O.L.map((q,k)=>q&&!q.me&&!q.out&&q.inp&&O.in4[k]===q.pid?q.inp.r|0:0)):O.inp?O.inp.r|0:0; if(mis&&!O.hold&&!A.paused&&A.m.state!=='end'&&O.snAt&&now-O.snAt>900) r=999;
  const v=r<320?0:2; if(v!==O.lkN){ O.lkN=v; O.lkT=now; } if(O.lk===undefined||(v!==O.lk&&now-O.lkT>1200)){ O.lk=v; $('#ping').setAttribute('class','lk'+v); } }
function netGuest(m,now){
  if(!A.izle&&now-O.sent>=O.c.rate){ O.sent=now; O.c.set({inp:{m:O.mid,k:O.tick,x:Math.round(inp.x*100)/100,f:packIn(inp)[1],c:cnt.map((v,i)=>v-O.c0[i]),e:Math.round(now),r:Math.round(O.rtt)}}); }
  const s=O.snap; if(!s) return; O.snap=null; if(s.n<=O.lastSnap) return; O.lastSnap=s.n; if(m.giris>0) m.giris=0; /* odayı kuran başladı */ O.snAt=now; if(O.four){ const a=(!A.izle&&(s.ak||[])[A.side])||[0,0]; s.ack=a[0]; s.e=a[1]; } if(s.e){ const r=now-s.e; O.rtt=O.rtt?O.rtt*.9+r*.1:r; }
  const pos=()=>[...m.f.map(p=>[p.x,p.y]),[m.ball.x,m.ball.y]],nf=m.f.length, old=pos(), eko=m.ek.map(e=>[e.x,e.y]), st=m.state;
  m.mute=true; try{ m.load(s); const from=s.ack?Math.max(s.ack,O.tick-72):O.tick; for(let t=from+1;t<=O.tick;t++){ const h=O.hist.get(t); if(h) m.f[A.side].in=unpackIn(h); m.step(STEP); quiet(m); } }catch(e){ console.warn('eşitleme',e); } m.mute=false;
  eko.forEach((q,i)=>{ const e=m.ek[i]; if(!e) return; const f=e.of||(e.of=[0,0]); f[0]+=q[0]-e.x; f[1]+=q[1]-e.y; if(Math.hypot(...f)>230||m.state!==st) f[0]=f[1]=0; });
  pos().forEach((p,i)=>{ const o=scene.off[i===nf?8:i]; o[0]+=old[i][0]-p[0]; o[1]+=old[i][1]-p[1]; if(Math.hypot(...o)>230||m.state!==st) o[0]=o[1]=0; });
  for(const e of s.ev||[]) if(e.id>O.lastEv){ O.lastEv=e.id; if(!(benim(e)&&OWN.has(e.t))||(HIT.has(e.t)&&lateHit())) handle(e,m); }
}
// Misafirin kendi vuruşu: tahminle hemen gösterilir. Düzeltme yüzünden aynı hamle iki kez çıkmasın, tahminde kaçan vuruş da ev sahibinin onayıyla duyulsun.
const HIT=new Set(['foot','head','super']);
function ownHit(){ const n=performance.now(); if(n-O.ownT<260) return false; O.ownT=n; O.own.push(n); return true; }
function lateHit(){ const n=performance.now(); O.own=O.own.filter(t=>n-t<900); if(O.own.length){ O.own.shift(); return false; } if(n-O.ownT<260) return false; O.ownT=n; return true; }
function handle(e,m){ if(e.t==='power'||e.t==='super'||e.t==='foot'||e.t==='head'||e.t==='goal'||e.t==='swing'||e.t==='ready'){ if(!m.f[e.s]) return; if(e.t==='goal'&&!m.f[e.p]) e.p=e.s; } scene.event(e,m); if(A.scr==='game') kz.olay(e,m); if(A.live||e.t==='end') sounds(e); if(e.t==='end'&&A.live) finish(m); }

/* --- Maça giriş: iki taraf karşı karşıya. Maç bu sırada hiç ilerlemez (m.giris); aynı kadroyla rövanşta çıkmaz.
   Ekran dokunuşu almaz: joystick'e basan parmak joystick'e gider, yalnızca giriş kapanır. --- */
const GIRIS=2;
function vsAc(m){ const ad=m.f.map(p=>p.def.id).join(); if(A.vsK===ad) return; A.vsK=ad; m.giris=GIRIS; A.vsT=null;
  const n=m.f.length/2; $$('#vs>div').forEach((d,s)=>{ d.className='n'+n; d.replaceChildren(...m.f.filter(p=>p.side===s).map(p=>{ const f=document.createElement('figure'),c=document.createElement('canvas'),b=document.createElement('b'); c.width=c.height=n>1?300:440; draw(c,headSprite(p.def,'g',p.sk[0])); b.textContent=p.def.name; if(p.i===A.side&&!A.izle) b.className='ben'; f.append(c,b); return f; })); });
  const v=$('#vs'); v.classList.remove('son'); v.hidden=false; }
function vsKapat(){ const v=$('#vs'); if(v.hidden) return; v.hidden=true; if(A.vsT&&A.scr==='game') toast(...A.vsT); A.vsT=null; }
document.addEventListener('pointerdown',()=>{ if($('#vs').hidden) return; if(A.mode!=='online'&&A.m) A.m.giris=0; vsKapat(); },true);

/* --- Döngü --- */
function step(now){ const dt=clamp((now-last)/1000,0,.05); last=now; if(O.four&&O.c) watch4(now); const m=A.m; const on=A.mode==='online'&&A.live;
  const seyir=on&&A.izle&&O.role==='host', hold=(!seyir&&(A.paused||A.scr==='edit'))||(on&&(O.gone||O.away||O.hold)); if(on&&O.gone&&now-O.gone>25000){ quitOnline(); leave(); return; }
  if(m&&m.giris>0&&!hold) m.giris-=dt; if(!$('#vs').hidden){ if(A.scr!=='game'||!m||!(m.giris>0)) vsKapat(); else if(m.giris<.22) $('#vs').classList.add('son'); }
  if(m){ if(!hold&&!(m.giris>0)) m.update(dt); const evs=m.ev; m.ev=[];
    if(on&&O.role==='host'){ for(const e of evs){ if(e.t!=='swing'&&e.t!=='land'){ const c={}; for(const k in e) c[k]=typeof e[k]==='number'?Math.round(e[k]*10)/10:e[k]; O.log.push(c); } } if(O.log.length>30) O.log.splice(0,10); netHost(m,now); evs.forEach(e=>handle(e,m)); }
    else if(on){ evs.forEach(e=>{ if(benim(e)&&OWN.has(e.t)&&(!HIT.has(e.t)||ownHit())) handle(e,m); }); netGuest(m,now); }
    else evs.forEach(e=>handle(e,m));
    if(m.state==='end'&&!A.live&&!A.ended&&A.scr!=='end') attract();
    if(A.scr==='game'&&!hold&&!(m.giris>0)) kz.kare(m,dt); if(iz.q){ if(A.scr==='end'){ izKare(dt); return; } izKapat(); }
    const p=m.f[A.side], sight=A.live?Math.max(0,(p.def.s.gorus-25)/75)*.85*(A.izle?0:1):0;
    if((A.scr==='end'||A.scr==='kupa')&&!$('#adam').hidden) return; // sahne üstünü tamamen kaplar
    if(A.scr!=='pick'&&A.scr!=='lob'&&A.scr!=='online'&&A.scr!=='look'&&A.scr!=='how'||A.fr++%6===0) scene.draw(m,hold?0:dt,{sight,marker:A.scr==='game'&&!A.izle}); if(A.scr==='game'){ hud(m); if(opt.dbg&&A.fr++%4===0) debug(m); if(on) link(performance.now()); } }
}
A.fr=0; const loop=t=>{ requestAnimationFrame(loop); try{ step(t); }catch(e){ if(!A.err){ A.err=1; console.error(e); } } };
document.addEventListener('visibilitychange',()=>{ if(O.c) O.c.set({away:document.hidden}); if(document.hidden){ relAll(); if(A.live&&A.mode!=='online') pause(); Snd.hush(); } else { last=performance.now(); Snd.wake(); if(O.c&&O.c.wake) O.c.wake(); if(A.scr==='home') checkVer(); } });
for(const t of ['pointerup','touchend']) addEventListener(t,()=>Snd.wake(),{passive:true});
/* ilk açılıştaki resimler: zıplayan oyuncu */ $$('#ctlsel .rs canvas').forEach(v=>{ const c=v.getContext('2d'),b=bootSprite(PLAYERS[2]); c.drawImage(b,52,132,84,58); c.drawImage(b,86,138,84,58); c.drawImage(headSprite(PLAYERS[2],'h'),12,-14,176,176); });
applyOpt(); layout(); attract(); show(store.get('kontrol',0)?'home':'ctlsel');
for(const [id,v] of [['#cJoy',0],['#cBtn',1],['#cYon',2]]) tap($(id),()=>{ setKon(v); store.set('kontrol',1); show('home'); });
{ const k=new URLSearchParams(location.search).get('oda'); if(/^\d$/.test(k||'')&&!Net.inClaude()){ try{ const u=new URL(location.href); u.searchParams.delete('oda'); history.replaceState(null,'',u); }catch(e){} A.mode='online'; oMenu(); show('online'); connect('guest',k,performance.now()+90000); } } // davet linki
 requestAnimationFrame(loop);
if(document.fonts&&document.fonts.load) Promise.all(['italic 800','italic 700','600','700'].map(w=>document.fonts.load(w+' 40px "Barlow Condensed"','AaĞğİıŞşÇçÖöÜü'))).then(()=>scene.build()).catch(()=>{});
window.KK={A,O,scene,inp,cnt,Net,kz,vsAc}; // test ve hata ayıklama
}
