// Mekaniklerin otomatik denetimi: node test/mekanik.js
const {Match,Brain,PHY,W,GOAL_X,GOAL_H,BR,STEP}=require('../js/engine.js'),{PLAYERS,core}=require('../js/data.js');
const by=i=>PLAYERS.find(p=>p.id===i); let bad=0; const ok=(n,c,v)=>{ if(!c) bad++; console.log((c?'GEÇTİ  ':'KALDI  ')+n+'  →  '+v); };
const M=(a='anil',b='bilal',o={})=>{ const m=new Match(by(a),by(b),{seed:7,...o}); m.state='play'; m.ball.x=W/2; m.f[1].x=W-200; return m; };
const run=(m,t,f)=>{ for(let i=0;i<Math.round(t/STEP);i++){ f&&f(i*STEP); m.step(STEP); } };
const clone=(a,k,v)=>{ const s={...by(a).s,[k]:v}; return {...by(a),s,core:core(s)}; };
{ // 1. tampon
  const tr=lead=>{ const m=M(); m.ball.y=-400; m.ball.x=900; const p=m.f[0]; p.y=-200; p.ground=false; let land=Math.sqrt(400/PHY.G_PLAYER),j=0; run(m,.6,t=>{ p.in.jump=t>=land-lead; }); return m.ev.some(e=>e.t==='jump'); };
  ok('Yere inmeden 0,11 sn önce basınca zıplar',tr(.11),tr(.11)); ok('0,20 sn önce basınca zıplamaz',!tr(.2),!tr(.2));
  const m=M(); m.f[0].in.foot=true; m.step(STEP); ok('Tuş tepkisi aynı fizik adımında',m.f[0].kT>=0,'8 ms içinde');
  const g=M(),h=M(); h.f[0].y=-2000; h.f[0].ground=false; g.f[0].in.x=h.f[0].in.x=1; run(g,.1);run(h,.1); ok('Hava kontrolü kısıtlı ama var',h.f[0].vx>60&&h.f[0].vx<g.f[0].vx*.7,`yer ${g.f[0].vx|0}, hava ${h.f[0].vx|0}`); }
{ // 2. top
  const m=M(); m.ball.y=-300; m.ball.vy=0; let mn=0,hit=0; m.f[0].x=200; run(m,1.6,()=>{ if(m.ev.some(e=>e.t==='bounce')) mn=Math.min(mn,m.ball.y); }); ok('Sekme sönümlenir (%70 hız = %49 yükseklik)',Math.abs(-mn-BR)/282>.42&&(-mn-BR)/282<.55,((-mn-BR)/282*100|0)+'%');
  const cv=s=>{ const m=M(); m.f[0].x=200; Object.assign(m.ball,{x:300,y:-200,vx:800,vy:-200,spin:s}); run(m,.4); return m.ball.y; }; ok('Falso yörüngeyi büker',cv(25)>cv(0)+10&&cv(-25)<cv(0)-10,`üst ${cv(25)|0}, düz ${cv(0)|0}, geri ${cv(-25)|0}`);
  const hit2=(k,y,id='burakcan',low)=>{ const m=M(id); const p=m.f[0]; p.x=500; p.y=y; p.ground=y===0; const [hx,hy]=p.hc(); Object.assign(m.ball,k==='foot'?{x:p.x+45,y:p.y-32}:{x:hx+58,y:hy-20}); m.ball.vx=-500; p.in[k]=true; let n=0; while(!m.ev.some(e=>e.t===k)&&n++<20) m.step(STEP); const b=m.ball,st=m.stop; let f=0; const x0=b.x; const v=Math.hypot(b.vx,b.vy),a=Math.atan2(-b.vy,b.vx),sp=b.spin; while(m.stop>0){ m.step(STEP); f++; } return {v,a,st,sp,frozen:b.x===x0||f>0,x:b.x}; };
  const av=(k,y,id)=>{ const r=[]; for(let i=0;i<1;i++) r.push(hit2(k,y,id)); return r[0]; };
  const F=av('foot',0),H=av('head',0),V=av('foot',-60); ok('Ayak daha sert ve alçak, kafa daha dik',F.v>H.v&&F.a<H.a-.2,`ayak ${F.v|0}@${(F.a*57.3)|0}°, kafa ${H.v|0}@${(H.a*57.3)|0}°`);
  ok('Vole ekstra hız ve falso',V.v>F.v*1.1&&Math.abs(V.sp)>Math.abs(F.sp)*1.8,`hız ${V.v|0}/${F.v|0}, falso ${V.sp|0}/${F.sp|0}`); ok('Kafa hit-stop 40-60 ms',H.st>=.04&&H.st<=.06,(H.st*1000|0)+' ms');
  { const m=M(); const p=m.f[0]; m.stop=.05; p.in.foot=true; m.step(STEP); p.in.foot=false; run(m,.08); ok('Donma sırasında basılan tuş kaybolmaz',p.kT>=0,p.kT>=0); }
  { const m=M(); Object.assign(m.ball,{x:900,y:-GOAL_H-4,vx:900,vy:-60}); m.f[1].x=600; run(m,.6); const e=m.ev.find(e=>e.t==='post'); ok('Direkten geri döner',e&&m.ball.vx<0,e?`çarpma ${e.v|0}, dönüş ${m.ball.vx|0}`:'yok'); } }
{ // 3. kart
  const f=(k,v,g)=>g(new Match(clone('anil',k,v),by('bilal'),{seed:1}).f[0]); for(const [k,n,g] of [['hiz','Hız → azami hız',p=>p.maxV],['hiz','Hız → ivme',p=>p.acc],['cevik','Çeviklik → zıplama yüksekliği',p=>p.jumpV**2/2/PHY.G_PLAYER],['sut','Şut → ayak vuruşu',p=>p.shot],['guc','Güç → kafa vuruşu',p=>p.headP]]) ok(n,f(k,95,g)>f(k,35,g)*1.05,`35: ${f(k,35,g)|0}, 95: ${f(k,95,g)|0}`); }
ok('Kafa/Ayak/Hız hiçbir oyuncuda 35 altına inmez',PLAYERS.every(p=>Math.min(...Object.values(p.core))>=35),PLAYERS.map(p=>`${p.name} ${Object.values(p.core).join('/')} ${p.tag}`).join(' · '));
{ // 4. akış
  const m=M(); let r=0; m.goal(0); m.ev=[]; while(!m.ev.some(e=>e.t==='reset')&&r<5){ m.update(1/60); r+=1/60; } ok('Gol sevinci 2 sn',Math.abs(r-2)<.12,r.toFixed(2)+' sn'); 
  const g=M('anil','bilal',{golden:true}); g.time=.01; g.ball.y=-300; g.step(STEP); g.step(STEP); ok('Beraberlikte 15 sn altın gol',g.isGolden&&g.time===15&&g.state==='kick',g.time); run(g,1.5); g.goal(1); run(g,2); ok('Altın gol maçı bitirir',g.state==='end'&&g.score[1]===1,g.state);
  const z=M('anil','bilal',{golden:true}); z.isGolden=true; z.time=.01; run(z,.05); ok('Altın golde gol yoksa berabere biter',z.state==='end',z.state);
  const t=M(); t.time=16; t.ball.y=-400; run(t,2.2); ok('Son 15 sn geri sayım',t.rush()&&t.ev.some(e=>e.t==='rush')&&t.ev.filter(e=>e.t==='tick').length>=2,'rush + tick');
  const s=M(); s.f[0].x=560; s.f[1].x=720; Object.assign(s.ball,{x:640,y:-BR,vx:0,vy:0}); let T=0; while(!s.ev.some(e=>e.t==='free')&&T<4){ s.f[0].in.x=1; s.f[1].in.x=-1; s.step(STEP); T+=STEP; } ok('İki oyuncu arasında sıkışma çözülür',T<4,T.toFixed(2)+' sn');
  const c=M(); Object.assign(c.ball,{x:40,y:-GOAL_H-50,vx:0,vy:0}); c.f[1].x=900; T=0; while(c.ball.x<GOAL_X+40&&T<5){ c.step(STEP); T+=STEP; } ok('Kale üstünde kalan top sahaya döner',T<5,T.toFixed(2)+' sn'); }
{ // adalet
  let e=0,pw=0; for(let i=0;i<6;i++){ const m=new Match(PLAYERS[i],PLAYERS[9-i],{seed:i}); m.ai=[new Brain(2),new Brain(0)]; while(m.state!=='end'){ m.step(STEP); e+=m.ev.filter(x=>['power','super','ready'].includes(x.t)).length; m.ev.length=0; pw=Math.max(pw,m.f[0].power,m.f[1].power); } } ok('Normal maçta kimseye özel güç verilmez',e===0&&pw===0,e+' güç olayı');
  const m=M('anil','anil',{powers:true}); m.f[0].x=150; m.f[1].x=W-150; run(m,3); const hit=m.stats[0].shots+m.stats[1].shots; ok('Güçler açıkken bile durarak dolmaz',hit===0&&m.f[0].power===0&&m.f[1].power===0,m.f[0].power+'/'+m.f[1].power);
  const a=M('kerem','kerem'),v=k=>['maxV','acc','jumpV','shot','headP','mass'].map(q=>a.f[k][q]).join(); a.score=[0,5]; a.time=10; ok('Aynı kart, aynı fizik: skor ve süre değiştirmez',v(0)===v(1)&&a.pressure(a.f[0])===a.pressure(a.f[1]),'eşit'); }
{ // kafa-ayak uyumu
  const at=(bx,by,keys,n=40)=>{ const m=M(); const p=m.f[0],b=m.ball; p.x=560; m.f[1].x=1150; Object.assign(b,{x:p.x+bx*PHY.BODY,y:Math.min(-BR,by*PHY.BODY),vx:0,vy:0}); const h=[]; for(let i=0;i<n;i++){ keys(p.in,i); m.step(STEP); for(const e of m.ev) if(e.s===0&&(e.t==='foot'||e.t==='head')) h.push(e.t); m.ev.length=0; } return h.join(); };
  ok('Yerdeki topa ayak vurur, kafa vuramaz',at(66,-18,i=>{i.foot=true;})==='foot'&&at(66,-18,i=>{i.head=true;})==='',at(66,-18,i=>{i.foot=true;}));
  ok('Baş hizasındaki topa kafa vurur',at(66,-105,i=>{i.head=true;},12)==='head',at(66,-105,i=>{i.head=true;},12));
  ok('Tam tepedeki topa kafa hemen vurur',at(8,-164,i=>{i.head=true;},4)==='head',at(8,-164,i=>{i.head=true;},4));
  ok('Kafa ve Ayak birlikte çalışmaz',at(70,-66,i=>{i.foot=i.head=true;})==='foot'&&at(70,-66,(i,n)=>{i.head=true;i.foot=n>1;})==='head','ilk basılan, tek vuruş'); }
{ // top kafada seker
  const j=v=>{ const m=M(); const p=m.f[0],b=m.ball; p.x=500; m.f[1].x=1150; Object.assign(b,{x:p.x+4,y:-260,vx:0,vy:0}); let n=0,top=0; for(let i=0;i<30;i++){ p.in.x=v; m.step(STEP); b.x=p.x+4; b.y=-260; b.vy=0; b.vx=p.vx; } m.ev.length=0; for(let i=0;i<360;i++){ p.in.x=v; m.step(STEP); n+=m.ev.filter(e=>e.t==='touch').length; m.ev.length=0; if(n===1) top=Math.min(top,b.y); if(b.y>-60) break; } return [n,top]; };
  const a=j(0); ok('Top duran oyuncunun kafasında seker',a[0]>=2&&a[1]<-150,a[0]+' sekme, ilk tepe '+(-a[1]|0)+' px'); const k=j(.35); ok('Koşarken top kafayla birlikte gelir',k[0]>=2,k[0]+' sekme'); }
{ // hile denetimi: santradan ezber smaç ve kale önünde kafa spam'i
  const G=[1,2].map(l=>[.3,.45,.5,.55,.6,.65,.7].map(j=>{ let g=0; for(let i=0;i<90;i++){ const m=new Match(PLAYERS[i%10],by('kerem'),{seed:i}); m.ai[1]=new Brain(l); let T=0; while(T<4.5&&m.state!=='goal'){ const k=m.f[0].in,t=T-1.6; k.x=1; k.down=k.jump=k.head=t>j&&t<j+.25; m.step(STEP); T+=STEP; } if(m.state==='goal'&&m.lastGoal===0) g++; } return Math.round(g/.9); })); ok('Santradan ezber gol yok (7 zamanlama, Orta ve Zor)',Math.max(...G.flat())<=35,'%'+G.map(x=>x.join('/')).join(' | %')); }
{ // iki taraf aynı girdiyle aynı şeyi yapar
  const m=new Match(PLAYERS[3],PLAYERS[3],{seed:4}); let d=0; for(let i=0;i<1800;i++){ const x=Math.sin(i/70)>0?1:-1,j=i%190<20; m.f[0].in.x=x; m.f[1].in.x=-x; m.f[0].in.jump=m.f[1].in.jump=j; m.ball.x=W/2; m.ball.y=-900; m.ball.vx=m.ball.vy=0; m.step(STEP); d=Math.max(d,Math.abs(m.f[0].x+m.f[1].x-W)); } ok('Aynalı girdi, aynalı hareket',d<.5,d.toFixed(2)+' px'); }
{
  let w=0; for(let i=0;i<30;i++){ const m=new Match(PLAYERS[i%10],PLAYERS[i%10],{seed:i}); m.ai[1]=new Brain(2); let T=0; while(m.state!=='end'){ const p=m.f[0],k=p.in,b=m.ball; k.x=Math.abs(p.x-210)<12?0:Math.sign(210-p.x); k.jump=b.y<-170&&Math.abs(b.x-p.x)<160; k.head=(T*4%1)<.3; m.step(STEP); m.ev.length=0; T+=STEP; } w+=m.score[0]>m.score[1]; } ok('Kale önünde bekleyip kafa atmak Zor\'u yenmez',w<14,w+'/30');
  const s=M(); s.f[0].x=250; s.f[1].x=W-250; Object.assign(s.ball,{x:640,y:-BR,vx:0,vy:0}); let T=0; while(!s.ev.some(e=>e.t==='free')&&T<9){ s.step(STEP); T+=STEP; } ok('Sahipsiz duran top oyuna döner',T<9,T.toFixed(1)+' sn'); }
{ // 5. yapay zekâ
  const md={}; let long=0; for(const l of [0,1,2]){ const m=new Match(by('arda'),by('kerem'),{seed:3}); m.ai=[new Brain(l),new Brain(l)]; let a=[0,0],still=0; md[l]={}; while(m.state!=='end'){ m.step(STEP); m.ev.length=0; const k=m.ai[1].mode; if(m.state==='play'){ md[l][k]=(md[l][k]||0)+1; if(Math.hypot(m.ball.x-a[0],m.ball.y-a[1])>40){ a=[m.ball.x,m.ball.y]; still=0; } else long=Math.max(long,still+=STEP); } } }
  for(const l in md){ const n=Object.values(md[l]).reduce((a,b)=>a+b); ok(['Kolay','Orta','Zor'][l]+' üç davranışı da kullanır',Object.keys(md[l]).length===3,Object.entries(md[l]).map(([k,v])=>k+' %'+(v/n*100|0)).join(', ')); } ok('Maç içinde top en uzun duruş',long<4.5,long.toFixed(1)+' sn');
  const cat=(k,v)=>{ let e=0; for(let i=0;i<400;i++){ const m=new Match(by('anil'),clone('kerem',k,v),{seed:i}); m.state='play'; m.f[1].x=900; m.f[0].x=300; Object.assign(m.ball,{x:1000,y:-300,vx:260,vy:-200}); const B=m.ai[1]=new Brain(1); B.t=0; B.think(m,m.f[1],STEP); e+=k==='soguk'?B.panic:0; if(k==='gorus'){ const G=[]; } } return e/400; }; ok('Soğukkanlılık → panik',cat('soguk',40)>cat('soguk',95)*3,`40: ${cat('soguk',40).toFixed(2)}, 95: ${cat('soguk',95).toFixed(2)}`);
  const win=(k)=>{ let w=0; for(let i=0;i<260;i++){ const m=new Match(clone('kerem',k,95),clone('kerem',k,30),{seed:i}); m.ai=[new Brain(1),new Brain(1)]; while(m.state!=='end'){ m.step(STEP); m.ev.length=0; } w+=m.score[0]>m.score[1]?1:m.score[0]===m.score[1]?.5:0; } return w/260; }; for(const [k,n] of [['gorus','Oyun Görüşü'],['soguk','Soğukkanlılık']].filter(q=>!process.argv[2]||process.argv[2]===q[0])){ const v=win(k); ok(n+' 95, 30\'a karşı daha çok kazanır',v>.54,'%'+Math.round(v*100)); } }
{ const m=new Match(by('omer'),by('arda'),{seed:9}); m.ai=[new Brain(1),new Brain(1)]; run(m,20); m.ev=[]; const s=JSON.stringify(m.save()),k=new Match(by('omer'),by('arda'),{seed:1}); k.load(JSON.parse(s)); m.ai=[null,null]; for(let i=0;i<30;i++){ m.step(STEP); k.step(STEP); } const d=Math.hypot(m.ball.x-k.ball.x,m.ball.y-k.ball.y); ok('Çevrim içi durum kopyası aynı ilerler',d<3,`fark ${d.toFixed(2)} px, ${s.length} bayt`); }
console.log(bad?bad+' DENETİM KALDI':'HEPSİ GEÇTİ'); process.exit(bad?1:0);
