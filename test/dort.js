// 2'ye 2 denetimi: node test/dort.js [maç sayısı]
const E=require('../js/engine.js'),{Match,Brain,STEP,W4,setW,GOAL_X,KALE}=E,{PLAYERS:P}=require('../js/data.js'); setW(W4);
const N=+process.argv[2]||60; let bad=0; const ok=(n,c,v='')=>{ if(!c) bad++; console.log((c?'GEÇTİ  ':'KALDI  ')+n+'  →  '+v); };
const mk=(ids,o={})=>new Match(ids[0],ids[1],{duration:180,golden:true,powers:true,modes:[0,0,0,0],seed:7,...o,mates:[ids[2],ids[3]]});
const D=()=>[P[0],P[1],P[2],P[3]], play=m=>{ m.state='play'; m.ball.x=W4/2; return m; }, run=(m,t,f)=>{ for(let i=0;i<t/STEP;i++){ f&&f(i*STEP); m.step(STEP); } };
{ const m=mk(D()); ok('Dört oyuncu, iki takım',m.f.length===4&&m.f.map(p=>p.side).join()==='0,1,0,1',m.f.map(p=>p.x).join(' '));
  ok('Dizilişler ayna gibi',m.f[0].x===W4-m.f[1].x&&m.f[2].x===W4-m.f[3].x); }
{ const m=play(mk(D())); m.f[1].x=m.f[3].x=1500; m.f[0].x=700; m.f[2].x=500; Object.assign(m.ball,{x:560,y:-60,vx:0,vy:0}); m.f[2].in.foot=true; run(m,.35); ok('Arkadaşının şutu gövdene takılmaz',m.ball.x>760&&m.ball.vx>300,`x ${m.ball.x|0} hız ${m.ball.vx|0}`); }
{ const m=play(mk(D())); m.ball.y=-350; m.f[0].x=500; m.f[2].x=505; run(m,.3); ok('Takım arkadaşları birbirini itmez',Math.abs(m.f[0].x-m.f[2].x)<8); m.f[1].x=520; run(m,.2); ok('Rakip iter',Math.abs(m.f[0].x-m.f[1].x)>40); }
{ const m=play(mk([P[3],P[4],P[5],P[6]])); m.f[1].x=700; m.f[3].x=1400; m.usePower(m.f[0]); ok('Dondurma yalnızca en yakın rakibe',m.f[1].ice>0&&!m.f[3].ice&&!m.f[2].ice); }
{ const T=[]; let by_=0; for(let q=0;q<9;q++){ const a=mk(D()); a.ai=[0,1,2,3].map(()=>new Brain(1)); run(a,5+q); const b=mk(D()); b.load(JSON.parse(JSON.stringify(a.save()))); a.ai=b.ai=[null,null,null,null]; run(a,1); run(b,1); T.push(Math.max(...a.f.map((p,i)=>Math.abs(p.x-b.f[i].x)),Math.abs(a.ball.x-b.ball.x))); by_=JSON.stringify(a.save()).length; } T.sort((x,y)=>x-y); ok('Kaydet-yükle aynı devam eder (9 an, ortancası)',T[4]<1,T[4].toFixed(2)+' px, '+by_+' bayt'); }
{ // Takım Oyunu: arkadaştan gelen topa vuruş sertleşir, rakip araya girince ya da kendi topunda sertleşmez
  const vur=(id,pk,rakip,t=.5)=>{ let v=0,e_; for(let i=0;i<20;i++){ const m=play(mk([P.find(p=>p.id===id),P[3],P.find(p=>p.id===(id==='taha'?'bilal':'taha')),P[4]],{seed:i})),f=m.f[0]; f.x=700; m.f[1].x=1300; m.f[2].x=400; m.f[3].x=1400; Object.assign(m.ball,{x:738,y:-24,vx:0,vy:0,pk,pkT:t}); m.ball.touch=[t,rakip?.1:9]; f.in.foot=true; for(let k=0;k<20&&!e_;k++){ m.step(STEP); e_=m.ev.find(e=>e.t==='foot'); } v+=e_.v/20; var son=e_.pas; e_=null; } return [v,son]; };
  for(const id of ['anil','burak']){ const n=vur(id,0),y=vur(id,2),r=vur(id,2,true),g=vur(id,2,false,4),q=(P.find(p=>p.id===id).s.takim-50)/48,b=1+.45*q*(1+2*q)/3+(id==='anil'?.12:0); ok('Takım Oyunu '+id,!n[1]&&y[1]&&!r[1]&&!g[1]&&Math.abs(y[0]/n[0]-b)<.02,`normal ${n[0]|0}, paslı ${y[0]|0} (x${(y[0]/n[0]).toFixed(2)})`); } }
{ // kalede bekleme cezası, iki takım için de
  for(const i of [0,1,2,3]){ const m=play(mk(D())),p=m.f[i],s=p.side,X=x=>s?W4-x:x; m.f.forEach(q=>q.x=X(900)); const tut=x=>()=>{ p.x=X(x); p.vx=0; m.state='play'; if(!p.yok) Object.assign(m.ball,{x:W4/2,y:-380,vx:0,vy:0}); };
    run(m,3.8,tut(GOAL_X+60)); const a=p.yok; run(m,.4,tut(GOAL_X+60)); const b=p.yok; m.f.forEach(q=>{ if(q!==p) q.x=X(1200); });
    Object.assign(m.ball,{x:X(GOAL_X+240),y:-90,vx:s?700:-700,vy:-60,last:-1}); const n=m.score[1-s]; let gec=false; for(let k=0;k<60&&!gec;k++){ p.in.foot=k%9<4; p.x=X(GOAL_X+60); m.step(STEP); gec=m.score[1-s]>n||X(m.ball.x)<GOAL_X+5; } p.in.foot=false;
    m.state='play'; tut(GOAL_X+KALE.EN+5)(); m.step(STEP); const c=!p.yok&&p.bek>3.9; p.x=X(GOAL_X+60); run(m,.1,tut(GOAL_X+60)); const d=p.yok; run(m,2.6,tut(500)); ok('Kalede bekleme, oyuncu '+(i+1),!a&&b&&gec&&c&&d&&p.bek===0,[a,b,gec,c,d,p.bek].join()); }
  const q=new Match(P[0],P[1],{duration:90}); q.state='play'; run(q,8,()=>{ q.f[0].x=GOAL_X+50; q.state='play'; Object.assign(q.ball,{x:W4/2,y:-300,vx:0,vy:0}); }); ok("1'e 1'de ceza yok",q.f[0].bek===0);
  const z=play(mk(D())); run(z,6,()=>{ z.f[0].x=GOAL_X+50; z.f[0].ice=1; z.state='play'; Object.assign(z.ball,{x:W4/2,y:-300,vx:0,vy:0}); }); ok('Donmuşken sayaç durur',z.f[0].bek===0); }
{ // süre bitince giden top, iki takımın arka oyuncusu için de
  for(const [i,x,v] of [[2,1300,900],[3,400,-900]]){ const m=play(mk(D())); m.f.forEach((p,k)=>p.x=k&1?1200:500); m.score=i===2?[0,1]:[1,0]; Object.assign(m.ball,{x,y:-120,vx:v,vy:-100,last:i,hit:i}); m.time=.1; run(m,3.2); ok('Son top sayılır, oyuncu '+(i+1),m.isGolden&&m.score.join()==='1,1',m.score.join('-')); } }
{ let w=[0,0,0],g=0,mx=0,frees=0,yk=0,ky=0,own=0,poss=[0,0],by=[0,0,0,0]; const t0=Date.now();
  for(let i=0;i<N;i++){ const q=k=>P[(i*7+k*3+(k>1?1:0))%10], ids=i&1?[q(0),q(1),q(2),q(3)]:[q(1),q(0),q(3),q(2)], m=mk(ids,{seed:i*31+5}); m.ai=[0,1,2,3].map(()=>new Brain(1)); let t=0;
    while(m.state!=='end'&&t<420){ m.step(STEP); t+=STEP; for(const e of m.ev){ if(e.t==='free') frees++; if(e.t==='goal'){ if(e.own) own++; else by[e.p]++; } } m.ev.length=0; for(const p of m.f){ yk+=p.yok?STEP:0; ky+=p.kalede?STEP:0; } for(const p of m.f) if(!(p.x>GOAL_X-20&&p.x<W4-GOAL_X+20)||isNaN(p.x)) bad++; if(isNaN(m.ball.x)) bad++; }
    mx=Math.max(mx,t); g+=m.score[0]+m.score[1]; w[m.score[0]>m.score[1]?0:m.score[0]<m.score[1]?1:2]++; poss[0]+=m.stats[0].poss; poss[1]+=m.stats[1].poss; }
  ok(N+' maç: hepsi biter',mx<420,'en uzun '+(mx|0)+' sn'); ok('Taraflar dengeli',Math.abs(w[0]-w[1])<3.2*Math.sqrt(N),`sol ${w[0]} sağ ${w[1]} berabere ${w[2]}`);
  console.log('   gol/maç',(g/N).toFixed(1),'| gol atan sıra',by.join(' '),'| kendi kalesine',own,'| sıkışma/maç',(frees/N).toFixed(1),'| bot başına kalede/cezalı sn',(ky/N/4).toFixed(1),(yk/N/4).toFixed(2),'| top sahası',(poss[0]/(poss[0]+poss[1])*100|0)+'%','| süre',Date.now()-t0,'ms'); }
console.log(bad?bad+' SORUN':'HEPSİ GEÇTİ'); process.exit(bad?1:0);
