// Özel güç hakkı boşa yanıyor mu: node test/haklar.js
const {Match,STEP,PHY}=require('../js/engine.js'),{PLAYERS:P}=require('../js/data.js');let bad=0;const ok=(n,c,v)=>{if(!c)bad++;console.log(c?'GEÇTİ':'KALDI',n,v)};const run=(m,t)=>{for(let i=0;i<t/STEP;i++)m.step(STEP)};
for(const a of P){const R=[];for(const s of [0,1]){const mk=()=>{const r=P.find(p=>p.id===(a.id==='kerem'?'taha':'kerem')),m=new Match(s?r:a,s?a:r,{duration:90,powers:true,golden:true,modes:[0,0],seed:3});m.state='play';run(m,.02);m.ball.y=-300;return m};const ac=m=>{m.f[s].power=1;m.usePower(m.f[s])},bek=p=>p.armed>0||p.topBekler;
let m=mk(),p=m.f[s];ac(p&&m);run(m,.4);const w=bek(p);m.goal(1-s);const u1=p.used;run(m,4);const b1=bek(p); // hemen gol yedi
let g=mk(),q=g.f[s];ac(g);run(g,.4);g.goal(s);const u2=q.used,b2=bek(q); // kendi attı
let h=mk(),z=h.f[s];ac(h);if(!w)run(h,2.2);h.goal(1-s);const u3=z.used; // çok sonra yedi
let k=mk(),y=k.f[s];ac(k);y.power=1;y.pcd=0;y.powBuf=.1;run(k,.05);const u4=y.used; // ikinci basış
let l=mk(),x=l.f[s];ac(l);l.time=.001;l.ball.vx=0;l.ball.x=640;run(l,3);const alt=l.isGolden?bek(x):'yok';
const c=mk();c.load(JSON.parse(JSON.stringify(m.save())));R.push(w?u1===1&&b1&&u2===1&&b2&&u4===1&&alt===false&&bek(c.f[s]):u1===0&&u2===1&&u3===1&&!b1)}ok(a.id+' '+a.power.n,R[0]&&R[1],R.join())}
{const a=P.find(p=>p.id==='anil'),m=new Match(a,P[0],{duration:90,powers:true,modes:[0,0]});m.state='play';m.ball.y=-380;m.usePower(m.f[0]);for(let i=0;i<900;i++){m.ball.x=900;m.ball.y=-300;m.ball.vx=m.ball.vy=0;m.step(STEP);m.state='play'}const w=m.f[0].topBekler;m.f[1].x=1100;m.f[0].x=500;Object.assign(m.ball,{x:530,y:-20});let t=0;run(m,.1);while(m.f[0].buff&&t<9){m.step(STEP);t+=STEP}ok('Anıl 7,5 sn bekledi, değince',w&&t>2&&t<2.6,t.toFixed(2)+' sn tuttu')}
console.log(bad?'KALDI '+bad:'HEPSİ GEÇTİ')
