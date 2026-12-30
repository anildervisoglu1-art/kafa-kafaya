// Maçı ekrana çizer. Motorun durumunu okur, değiştirmez.
const FX_COL={panzer:['#ff5a1e','#ffd23c'],fuze:['#22c3ff','#ff8a2a'],adres:['#9a5bff','#ffe28a']};
class Scene{
  constructor(cv,alpha=false){ this.cv=cv; this.c=cv.getContext('2d',{alpha}); this.parts=[]; this.trail=[]; this.shake=0; this.flash=0; this.cam=0; this.t=0; this.ban=[null,null]; this.goalA=null; this.tags=null; this.expr=[0,0,0,0,0,0,0,0]; this.acr=Array(8).fill(null); this.rvOn=Array(8).fill(false); this.sw=[0,1,2,3,4,5,6,7].map(()=>({k:0,h:0})); this.sv=[0,0,0,0,0,0,0,0]; this.cx=[0,0,0,0,0,0,0,0]; this.me=0; this.off=[0,1,2,3,4,5,6,7,8].map(()=>[0,0]); /* 8: top */ this.rm=matchMedia('(prefers-reduced-motion: reduce)').matches; }
  resize(w,h,size=1){ // alt şerit iki tuşu üst üste alacak kadar yüksek; tuşlar sahaya ve kaleye taşmaz
    const d=Math.min(window.devicePixelRatio||1,2),k=clamp(h*[.12,.146,.165][size],[42,46,50][size],104),strip=2*k+[12,26,26][size],need=strip+(W>1280?Math.round(h*.045):0); /* 2'ye 2'de ayak altına isim sığar */ this.k=k; this.w=w; this.h=h;
    const sc=Math.min(w/W,(h-need)/(30-CEIL-70)); this.sc=sc; this.S=sc*d; this.vh=h/sc; this.vw=w/sc; this.gy=this.vh-need/sc-30; this.strip=strip; this.cv.width=Math.round(w*d); this.cv.height=Math.round(h*d); this.build(); }
  build(){ for(const k in ADS) delete sprites['ad'+k]; for(const k of ['255,196,30','255,40,20']) delete sprites['kenar'+k]; if(this.harfler) this.harfler.clear(); this.yer(buildStage(this.vh,this.gy,Math.min(this.S,1.7),this.stg||0)); this.crowd=new Crowd(THEMES[this.stg||0],W+PAD*2,Math.min(this.S,1.7)); }
  // Hız: gök yalnızca ufka kadar, tel örgü ile çim tek resim. Her karede üç tam ekran yerine bir ekran kadar boya basılır
  yer(L){ const k=L[0].height/this.vh,hz=this.gy-92,cut=(y0,y1,src)=>{ const a=Math.max(0,Math.floor(y0*k)),b=Math.min(L[0].height,Math.ceil(y1*k)),v=document.createElement('canvas'); v.width=L[0].width; v.height=b-a; const c=v.getContext('2d'); for(const q of src) c.drawImage(q,0,-a); return {v,y:a/k,h:(b-a)/k}; };
    this.sky=cut(0,hz+10,[L[0]]); this.zemin=cut(hz-175,this.vh,L.slice(1)); for(const q of L) q.width=q.height=0; }
  // Maçta ilk kez çizilen yüz takılma yapmasın: hepsi santra beklenirken birer birer hazırlanır
  isit(m){ const L=this.sira=[]; if(m.o.cilgin) for(const n of [DEV_H,Math.round(KALE_H()*CIL.MINI)]) for(const f of [false,true]) L.push(()=>{ const g=[GOAL_H,GOAL_B]; GOAL_H=n; GOAL_B=0; const q=goalSprite(f); [GOAL_H,GOAL_B]=g; return q; }); for(const e of ['g','h','s','n']) for(const p of m.f){ const s=p.sk||[0,0,0]; L.push(()=>headSprite(p.def,e,s[0])); } for(const p of m.f){ const s=p.sk||[0,0,0]; L.push(()=>shirtSprite(p.def,s[1]),()=>bootSprite(p.def,s[2])); if(p.def.power&&p.def.id==='anil') L.push(()=>shirtSprite(p.def,0)); } for(const h of 'GOL!') L.push(()=>{ const c=this.c; c.font='italic 800 112px "Barlow Condensed",sans-serif'; this.harf(h,112,c.measureText(h).width+8); }); }
  // kenar kızarması ve gol harfleri bir kez çizilir, sonra resim olarak basılır
  kenar(q){ const id='kenar'+q; if(sprites[id]) return sprites[id]; const v=document.createElement('canvas'); v.width=256; v.height=128; const c=v.getContext('2d'),w=this.vw,h=this.vh; c.scale(256/w,128/h); const g=c.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.62); g.addColorStop(0,`rgba(${q},0)`); g.addColorStop(1,`rgba(${q},1)`); c.fillStyle=g; c.fillRect(0,0,w,h); return sprites[id]=v; }
  harf(h,sz,w){ const u=Math.min(this.S*1.2,2.4),id='harf'+h+Math.round(sz)+'_'+u.toFixed(2),H=this.harfler||(this.harfler=new Map()); let q=H.get(id); if(q) return q; if(H.size>60) H.clear(); const v=document.createElement('canvas'),B=w+sz*.5,Y=sz*1.7; v.width=Math.ceil(B*u); v.height=Math.ceil(Y*u); const c=v.getContext('2d'); c.scale(u,u); c.translate(B/2,Y/2); c.lineJoin='round'; c.textAlign='center'; c.textBaseline='middle'; c.font=`italic 800 ${sz}px "Barlow Condensed",sans-serif`; c.lineWidth=sz*.22; c.strokeStyle=INK; c.strokeText(h,0,6); c.lineWidth=sz*.12; c.strokeStyle='#8a2a00'; c.strokeText(h,0,4); c.fillStyle=vgrad(c,-60,60,'#ffee6e','#ff7a12'); c.fillText(h,0,0); q={v,w:v.width/u,h:v.height/u}; H.set(id,q); return q; }
  setStage(i){ i=clamp(i|0,0,3); if(i===(this.stg||0)) return; this.stg=i; if(this.vh) this.build(); }
  // yağmur ve kar: her damlanın yeri saatten hesaplanır, kayıt tutulmaz
  weather(k,x0,w,h){ if(k<2) return; const c=this.c,t=this.t,F=v=>v-Math.floor(v); c.lineCap='round';
    if(k===2){ c.fillStyle='rgba(18,28,44,.16)'; c.fillRect(x0,0,w,h); c.strokeStyle='rgba(205,225,245,.5)'; c.lineWidth=2.2; c.beginPath(); const N=this.rm?30:80; for(let i=0;i<N;i++){ const q=i*.377+t*(1.5+(i%5)*.16),n=Math.floor(q),y=(q-n)*(h+80)-50,x=x0+F(i*.618+n*.371)*(w+90)-y*.12,l=20+i%4*6; c.moveTo(x,y); c.lineTo(x-l*.13,y+l); } c.stroke();
      c.strokeStyle='rgba(225,238,250,.55)'; c.lineWidth=1.8; for(let i=0;i<14;i++){ const q=i*.29+t*2.2,n=Math.floor(q),u=q-n,x=x0+F(i*.618+n*.733)*w,y=this.gy-40+F(i*.41+n*.27)*84; c.globalAlpha=1-u; c.beginPath(); c.ellipse(x,y,4+u*13,1.5+u*3.5,0,0,7); c.stroke(); } c.globalAlpha=1; }
    else { const f=sprites.kar||(sprites.kar=(()=>{ const v=document.createElement('canvas'); v.width=v.height=24; const q=v.getContext('2d'); q.fillStyle='rgba(255,255,255,.95)'; q.beginPath(); q.arc(12,12,11,0,7); q.fill(); return v; })()); const N=this.rm?26:70; // tek tane resmi basılır, hafif
      for(let i=0;i<N;i++){ const q=i*.377+t*(.13+(i%5)*.03),n=Math.floor(q),y=(q-n)*(h+20)-10,x=x0+F(i*.618+n*.371)*w+Math.sin(t*1.1+i)*16,z=1.8+(i%4)*.9; c.drawImage(f,x-z,y-z,z*2,z*2); } } }
  reset(){ this.parts=[]; this.trail=[]; this.ban=[null,null]; this.goalA=null; this.sup=null; this.expr=[0,0,0,0,0,0,0,0]; this.sw=[0,1,2,3,4,5,6,7].map(()=>({k:0,h:0})); this.off=[0,1,2,3,4,5,6,7,8].map(()=>[0,0]); this.ek=null; this.kar=0; this.shake=0; this.flash=0; }
  add(o){ if(this.parts.length<260) this.parts.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:.5,t:0,r:5,c:'#fff',k:'dot',a:0,va:0},o)); }
  burst(x,y,n,col,sp,o={}){ for(let i=0;i<n;i++){ const a=Math.random()*6.28,v=sp*(.3+Math.random()*.7); this.add(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:Array.isArray(col)?col[i%col.length]:col,r:3+Math.random()*4,l:.25+Math.random()*.35,g:500},o)); } }
  // rakip görünmez mi (yalnızca karşı tarafın ekranında; başta ve sonda kısa geçiş var)
  gone(m,p){ return p.buff==='hayalet'&&m.state==='play'&&p.side!==(this.me&1)&&p.buffT<PHY.PW.hayaletT-.25&&p.buffT>.25; }
  event(e,m){
    const pc=s=>m.f[s].def.col;
    switch(e.t){
      case 'surpriz': this.sup={k:clamp(e.k|0,0,3),t:0}; this.shake=Math.max(this.shake,4); this.flash=.12; this.fc='#ffe04a'; break;
      case 'foot': case 'head': { const p=m.f[e.s],w=this.sw[e.s],bx=(e.x-p.x)*p.dir/p.size,by=(e.y-p.y)/p.size; // poz topun olduğu yere uzanır
        if(e.t==='foot'){ w.k=1; if(e.volley&&!p.rv&&p.y<-40&&by<-20) this.acr[e.s]={k:'makas',t:0}; w.kb=[clamp(bx-41,4,62),clamp(by+35,-44,2)]; } else { w.h=1; if(!p.ground&&p.y<-40&&p.vx*p.dir>90&&by>-125) this.acr[e.s]={k:'balik',t:0}; const dy=by+86,d=Math.hypot(bx,dy)||1; w.hb=[Math.max(-6,bx/d*22),dy/d*18]; } }
        this.add({k:'ring',x:e.x,y:e.y,r:e.perfect?54:36,l:.25,c:e.perfect?'#ffe04a':'#fff'}); if(e.pas) this.add({k:'ring',x:e.x,y:e.y,r:84,l:.4,c:'#3fb4ff'}); /* paslaşma: Takım Oyunu */ this.burst(e.x,e.y,e.perfect?14:7,e.perfect?['#ffe04a','#fff']:'#fff',e.perfect?420:260); this.shake=Math.max(this.shake,1.8+Math.min(1,e.v/1200)*2.4+(e.perfect?1.5:0)); if(e.volley) this.burst(e.x,e.y,12,['#ff8a2a','#ffe04a'],520,{g:0}); this.expr[e.s]=.35; break;
      case 'swing': this.expr[e.s]=.28; break;
      case 'jump': case 'land': if(m.f[e.s]&&this.gone(m,m.f[e.s])) break; this.burst(e.x,-3,5,'#cdeeb0',120,{g:-40,r:6,l:.3,k:'puff'}); break;
      case 'bounce': if(e.v>300) this.burst(e.x,-4,4,'#cdeeb0',100,{r:4}); break;
      case 'post': { const k=Math.min(1,(e.v||300)/900); this.burst(e.x,e.y,8+k*18,['#fff','#ffe98a','#ffb02e'],380+k*420,{k:'spark',g:900,l:.35+k*.3}); this.burst(e.x,e.y,5,'#d9dce6',90,{k:'puff',g:-30,r:9,l:.45}); this.shake=Math.max(this.shake,3+k*5); break; }
      case 'free': this.add({k:'ring',x:e.x,y:e.y,r:70,l:.3,c:'#8fd8ff'}); this.burst(e.x,e.y,8,'#cdeeb0',260); break;
      case 'tick': this.beat=1; if(e.n<=5) this.count={n:e.n,t:0}; break;
      case 'golden': this.ban=[null,null]; break;
      case 'bump': this.burst(e.x,e.y,6,'#fff',220,{k:'star',r:9}); break;
      case 'bigbump': this.burst(e.x,e.y,22,['#ff5a1e','#ffd23c','#fff'],560); this.shake=14; break;
      case 'ko': this.burst(e.x,e.y,18,['#ffe04a','#fff'],420,{k:'star',r:10}); this.shake=9; break;
      case 'block': this.burst(e.x,e.y,16,['#fff','#8fd8ff'],420); this.shake=8; break;
      case 'power': this.ban[e.s&1]={s:e.s,t:0,d:m.f[e.s].def,sk:m.f[e.s].sk}; this.burst(e.x,e.y,26,[pc(e.s),'#fff'],520); this.add({k:'ring',x:e.x,y:e.y,r:150,l:.5,c:pc(e.s)}); this.shake=8; break;
      case 'super': this.flash=.45; this.fc='#fff'; this.shake=16; this.burst(e.x,e.y,30,FX_COL[e.k]||'#fff',760); this.add({k:'ring',x:e.x,y:e.y,r:190,l:.4,c:(FX_COL[e.k]||['#fff'])[0]}); break;
      case 'ice': this.shake=6; this.burst(e.x,e.y,22,['#fff','#bff0ff','#7fd6ff'],360,{k:'sq',r:7,va:6}); break;
      case 'wallHit': this.burst(e.x,e.y,12,['#b8bfc9','#7d8592'],320,{k:'sq',r:6}); this.shake=5; break;
      case 'wallEnd': for(let i=0;i<30;i++) this.add({x:e.x+(Math.random()-.5)*40,y:-Math.random()*200,vx:(Math.random()-.5)*300,vy:-Math.random()*200,g:1100,r:5+Math.random()*9,l:.8,c:i%2?'#a9b1bd':'#767e8b',k:'sq',va:6}); break;
      case 'goal': this.ban=[null,null]; this.goalA={t:0,s:e.s,own:e.own,name:m.f[e.p].def.name,h:e.h||'',g:e.h==='uzak'?null:goalText(e,m.f[e.p].def)}; this.shake=5; this.flash=.18; this.fc='#fff'; if(this.goalA.g&&this.goalA.g.pw){ const p=m.f[e.p]; this.fc=p.def.col; this.burst(p.x,p.y-80,34,[p.def.col,'#fff',p.def.col2],720); this.add({k:'ring',x:p.x,y:p.y-80,r:230,l:.6,c:p.def.col}); } if(e.h==='son') this.shake=9; this.goalA.big=!!this.goalA.g&&this.goalA.g.r>=4; this.expr=[9,9,9,9,9,9]; this.conf(m,e.p); break;
      case 'reset': this.trail=[]; this.cx=[0,0,0,0,0,0,0,0]; this.goalA=null; this.expr=[0,0,0,0,0,0,0,0]; break;
      case 'end': this.ban=[null,null]; break;
    }
  }
  ads(c,hz){ // 9 saniyede bir panolar dönerek yer değiştirir
    const T=9,q=this.t/T,i=Math.floor(q),r=(q-i)*T,flip=this.rm?1:Math.min(1,Math.abs(r-.3)/.3),set=AD_SETS[(i+(r<.3?AD_SETS.length-1:0))%AD_SETS.length]; const put=(k,x)=>{ const n=ADS[k][3]||1; c.drawImage(adSprite(k),x,hz-34+20*(1-flip),adW()*n,40*flip); };
    c.fillStyle='#0c0820'; c.fillRect(-PAD,hz-34,W+PAD*2,40); let x=GOAL_X; for(const k of set){ put(k,x); x+=adW()*(ADS[k][3]||1); }
  }
  conf(m,s){ const cs=[m.f[s].def.col,'#fff','#ffe04a',lt(m.f[s].def.col,.4)]; for(let i=0;i<28;i++) this.add({x:Math.random()*W,y:-this.gy-Math.random()*120,vx:(Math.random()-.5)*60,vy:150+Math.random()*120,g:60,r:5+Math.random()*5,l:1.2+Math.random()*.5,c:cs[i%4],k:'conf',a:Math.random()*6,va:2+Math.random()*3}); }
  draw(m,dt,o={}){
    const c=this.c, b=m.ball; this.t+=dt;
    this.shake*=Math.pow(.002,dt); this.flash=Math.max(0,this.flash-dt*1.6);
    const O=this.off,Z=this.ek||(this.ek=new Float64Array(18)); for(let i=0;i<9;i++){ O[i][0]-=Z[i*2]; O[i][1]-=Z[i*2+1]; } Z.fill(0); // geçen karenin ara payı geri alınır
    for(const f of O){ const k=Math.pow(.00002,dt); f[0]*=k; f[1]*=k; }
    if(m.ara){ const a=1-clamp((m.acc||0)/(1/120),0,1); for(let i=0;i<18;i++) Z[i]=m.ara[i]*a; for(let i=0;i<9;i++){ O[i][0]+=Z[i*2]; O[i][1]+=Z[i*2+1]; } }
    this.cam+=((b.x-W/2)*-.022-this.cam)*Math.min(1,dt*4);
    const S=this.S, ox=(this.vw-W)/2, sk=this.rm?0:this.shake, sx=(Math.random()-.5)*sk, sy=(Math.random()-.5)*sk;
    c.setTransform(1,0,0,1,0,0); if(this.sira&&this.sira.length){ const q=this.sira.shift()(); if(q) c.drawImage(q.v||q,0,0,2,2); } /* bir kez basılır (üstü hemen gökle örtülür) ki ekran kartına şimdiden gitsin */ if(sk>.05||ox>PAD-30){ c.fillStyle='#0a0720'; c.fillRect(0,0,this.cv.width,this.cv.height); }
    c.setTransform(S,0,0,S,(ox+sx)*S,sy*S);
    if(ox>PAD){ c.save(); c.beginPath(); c.rect(-PAD+20,0,W+PAD*2-40,this.vh); c.clip(); }
    const lw=W+PAD*2,Y0=this.sky,Y1=this.zemin; c.drawImage(Y0.v,-PAD+this.cam*.3,0,lw,Y0.h); this.crowd.draw(c,-PAD+this.cam*.6,this.gy-92-118,this.t,dt,m.state==='goal',this.rm); c.drawImage(Y1.v,-PAD,Y1.y,lw,Y1.h); // gök, tribün, tel örgü, çim
    this.ads(c,this.gy-92);
    c.translate(0,this.gy);
    const gb=goalSprite(false), gf=goalSprite(true), G=this.goalA, dj=G&&G.h==='direk'&&!this.rm?Math.sin(G.t*46)*9*Math.exp(-G.t*2.4):0, dg=(im)=>{ const gh=im.height/2,gy=40-gh-GOAL_B; c.drawImage(im,-20+(G&&G.s?dj:0),gy,180,gh); c.save(); c.translate(W,0); c.scale(-1,1); c.drawImage(im,-20+(G&&!G.s?dj:0),gy,180,gh); c.restore(); };
    if(GOAL_B>.5) for(const s of [0,1]) this.kaide(s);
    dg(gb);
    const bx=b.x+this.off[8][0], by=b.y+this.off[8][1];
    if(o.sight>0&&m.state==='play'&&!b.fx&&(Math.abs(b.vy)>120||b.y<-60)){ const T=o.sight, pr=m.predict(T,14); pr.forEach(([x,y],i)=>{ c.globalAlpha=.5*(1-i/15); c.fillStyle='#fff'; c.beginPath(); c.arc(x,y,4.2-i*.15,0,7); c.fill(); }); c.globalAlpha=1; }
    c.fillStyle='rgba(4,14,20,.42)'; const sh=(x,y,r)=>{ const k=Math.max(.35,1+y/520); c.beginPath(); c.ellipse(x,6,r*k,r*.2*k,0,0,7); c.fill(); };
    if(m.cz===3){ c.fillStyle='rgba(150,225,255,.3)'; c.fillRect(-PAD,-60,W+PAD*2,110); c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); for(let x=-PAD+40;x<W+PAD;x+=190){ c.moveTo(x,28); c.lineTo(x+70,28); c.moveTo(x+95,-34); c.lineTo(x+140,-34); } c.stroke(); } // buz
    this.kaleYer(m,o); c.fillStyle='rgba(4,14,20,.42)';
    m.f.forEach((p,i)=>this.gone(m,p)||sh(p.x+this.off[i][0]+this.cx[i],p.y,54*p.size)); if(m.state!=='kick') sh(bx,by,BR*1.11);
    if(m.wall) this.wall(m);
    const front=m.f.length>2?m.f.map(p=>p.i).sort((a,b)=>{ const w=i=>(m.state==='goal'&&(i&1)===m.lastGoal?4:0)+(i===this.me?2:0)+(m.f[i].kT>=0||m.f[i].hT>=0?1:0); return w(a)-w(b)||a-b; }):m.state==='goal'?(m.lastGoal?[0,1]:[1,0]):m.f[0].kT>=0||m.f[0].hT>=0?[1,0]:[0,1]; for(const i of front) this.fighter(m,m.f[i],dt,o);
    if(m.ek.length){ const a=1-clamp((m.acc||0)*120,0,1),k=Math.pow(.00002,dt),T=this.trail,tp=this.tp; m.ek.forEach((e,j)=>{ const f=e.of||(e.of=[0,0]); f[0]*=k; f[1]*=k; this.trail=e.tr||(e.tr=[]); this.tp=[1,4][j]; const x=e.x+f[0]+(e.ex||0)*a,y=e.y+f[1]+(e.ey||0)*a; if(m.state!=='kick'){ c.fillStyle='rgba(4,14,20,.42)'; sh(x,y,20); } this.ball({ball:e,state:m.state},x,y,dt); e.tr=this.trail; this.ballMark(e); }); this.trail=T; this.tp=tp; } // Üç Top: öbür iki top renkli
    this.ball(m,bx,by,dt);
    dg(gf); if(this.tags&&o.marker&&m.state!=='goal'&&m.state!=='end') this.names(m);
    this.karanlik(m,bx,by,dt); this.ballMark(b); this.particles(dt);
    if(m.state==='kick'){ c.globalAlpha=.5+.5*Math.sin(this.t*14); c.fillStyle='#ffe04a'; c.beginPath(); { const y=b.y+38; c.moveTo(W/2-16,y); c.lineTo(W/2+16,y); c.lineTo(W/2,y+20); } c.fill(); c.globalAlpha=1; }
    c.setTransform(S,0,0,S,ox*S,0);
    if(ox>PAD) c.restore(), c.setTransform(S,0,0,S,ox*S,0);
    this.weather(this.stg||0,-ox,this.vw,this.vh);
    if(this.flash>0&&!this.rm){ c.globalAlpha=this.flash*.7; c.fillStyle=this.fc; c.fillRect(-ox,0,this.vw,this.vh); c.globalAlpha=1; }
    if(m.slow>.4&&b.fx){ c.fillStyle='rgba(40,10,80,.22)'; c.fillRect(-ox,0,this.vw,this.vh); }
    // son 15 saniye: kalp atışı gibi kızaran kenarlar
    this.beat=Math.max(0,(this.beat||0)-dt*1.7); if(m.rush()&&m.state==='play'&&o.marker){ const q=m.isGolden?'255,196,30':'255,40,20'; /* altın golde altın rengi */ c.globalAlpha=(m.isGolden?.34:.16)+(this.rm?0:this.beat*.3); c.drawImage(this.kenar(q),-ox,0,this.vw,this.vh); c.globalAlpha=1; }
    if(this.count){ const q=this.count; q.t+=dt; if(q.t>.8||m.state!=='play') this.count=null; else { c.globalAlpha=(1-q.t/.8)*.75; this.text(q.n,W/2,this.vh*.4,190*(1+q.t*.5),'#fff'); c.globalAlpha=1; } }
    for(const i of [0,1]) if(this.ban[i]) this.drawBanner(i,dt); // iki tarafın güç yazısı ayrı durur
    if(this.goalA) this.drawGoal(dt);
    if(m.cz>=0&&!this.goalA&&m.state!=='end'){ const n=Math.max(1,Math.ceil(m.kalan())),z=Math.max(26,15/this.sc); this.text(CIL.AD[m.cz].replace('!','')+'  '+n,W/2,this.gy+z*1.75,z,n<4?'#ff8a5c':'#ffe04a'); }
    if(this.sup){ const q=this.sup; q.t+=dt; if(q.t>1.5) this.sup=null; else { const i=Math.min(1,q.t*7); c.globalAlpha=Math.min(1,(1.5-q.t)*4); this.text(CIL.AD[q.k],W/2,this.vh*.4,Math.max(110,42/this.sc)*(1.5-.5*(1-(1-i)**3)),'#ffe04a'); c.globalAlpha=1; } }
  }
  fighter(m,p,dt,o){
    // seçilen gol sevinci (yalnızca görüntü): 1 takla, 2 dans, 3 kayma. ct: sevincin saniyesi
    const s=p.i,tm=p.side,cv=m.state==='goal'&&this.goalA&&m.lastGoal===tm?this.sv[s]:0,ct=cv?Math.max(0,this.goalA.t-.25):0; this.cx[s]=cv===3&&ct>0?clamp(p.x+p.dir*270*(1-Math.pow(1-Math.min(1,ct/1.05),3)),GOAL_X+10,W-GOAL_X-10)-p.x:0;
    const c=this.c,z=p.size,def=p.def,x=p.x+this.off[s][0]+this.cx[s],y=p.y+this.off[s][1]; if(this.expr[s]>0&&this.expr[s]<5) this.expr[s]-=dt;
    let ex='n'; if(p.stun>0) ex='s'; else if(m.state==='goal') ex=m.lastGoal===tm?'h':'s'; else if(m.state==='end') ex=m.score[tm]>m.score[1-tm]?'h':m.score[tm]<m.score[1-tm]?'s':'n'; else if(this.expr[s]>0||p.dash>0) ex='g';
    const dn=cv===2&&ct>0,run=dn?ct*13:p.run,mv=dn?.9:cv===3&&ct>0?0:Math.min(1,Math.abs(p.vx)/300), bob=p.ground?Math.abs(Math.sin(p.run))*7*mv:0;
    // vuruş pozu gerçek zamanla ilerler: hızlı açılır, temas anında topa değer, yavaş toplanır (isabet donmasında da poz tamdır)
    const sw=this.sw[s], go=(k,on)=>{ sw[k]=clamp(sw[k]+(on?dt/.04:-dt/.13),0,1); return sw[k]*sw[k]*(3-2*sw[k]); };
    if(p.kT<0&&sw.k<=0) sw.kb=null; if(p.hT<0&&sw.h<=0) sw.hb=null;
    const kick=go('k',p.kT>=0&&p.kT<.12), nod=go('h',p.hT>=0&&p.hT<.12), K=this.acr[s]&&this.acr[s].k==='rov'?[26,16]:sw.kb||[54,-20], N=sw.hb||[24,4];
    const celeb=m.state==='goal'&&m.lastGoal===tm&&!cv?Math.abs(Math.sin(this.t*9))*34:0;
    const GA=m.state==='goal'&&this.goalA&&!this.rm?this.goalA:null, how=GA&&m.lastGoal===tm&&!cv?GA.h:'', shame=GA&&m.lastGoal!==tm&&GA.h==='asirt';
    // havadaki hareketler (yalnızca görüntü): röveşata geriye takla, makas yana yatış, balıklama kafa
    if(p.kT>=0&&p.kT<.1&&p.rv&&!this.rvOn[s]) this.acr[s]={k:'rov',t:0}; this.rvOn[s]=p.kT>=0&&p.rv;
    let ac=this.acr[s]; if(ac&&((ac.t+=dt*(p.ground?1.7:1))>=(ac.k==='rov'?.52:.4)||p.stun>0||p.ice>0||how||ct>0)) ac=this.acr[s]=null;
    const rov=ac&&ac.k==='rov'?ac.t:-1, tilt=!ac?0:rov>=0?-6.283*(rov<.09?rov/.09*.42:rov<.2?lerp(.42,.54,(rov-.09)/.11):lerp(.54,1,1-Math.pow(1-(rov-.2)/.32,1.6))):(ac.k==='makas'?-1.05:1.2)*Math.min(1,ac.t/.07)*Math.min(1,(.4-ac.t)/.2);
    this.birds(p,x,y,dt,false); c.save(); c.translate(x,y-celeb); if(tilt){ c.translate(0,-70*z); c.rotate(p.dir*tilt); c.translate(0,70*z); }
    if(ct>0){ if(cv===1){ const u=Math.min(1,(ct%.8)/.62),a=u*u*(3-2*u)*6.283; c.translate(0,-Math.sin(u*3.14)*72-70*z); c.rotate(-p.dir*a); c.translate(0,70*z); }
      else if(dn){ const b=ct*6.5; c.translate(Math.sin(b)*24,-Math.abs(Math.sin(b*2))*13); c.rotate(Math.sin(b)*.24); if(Math.sin(b/2)<0) c.scale(-1,1); }
      else if(cv===3){ const u=Math.min(1,ct/.16); c.translate(0,7*u); c.rotate(-p.dir*(.62+Math.sin(ct*8)*.05)*u); if(ct<.85&&this.vh&&Math.random()<.7) this.add({k:'puff',x:x+p.dir*20,y:-3,vx:-p.dir*(60+Math.random()*120),vy:-60-Math.random()*90,g:300,r:5+Math.random()*4,l:.35,c:['#7fd66a','#9be27c','#cfe6f2','#ffffff'][this.stg||0]}); } }
    if(how==='vole'){ const q=clamp((GA.t-.1)/.75,0,1),a=q*q*(3-2*q)*6.283; c.translate(0,-Math.sin(q*3.14)*70-70); c.rotate(-p.dir*a); c.translate(0,70); } // takla
    // görünmezlik: sahibi yarı saydam görür, rakip hiçbir şey görmez (gölge, toz ve vuruş izi de yok)
    if(p.buff==='hayalet'&&m.state==='play'){ const f=clamp(Math.max((p.buffT-PHY.PW.hayaletT+.25)*4,1-p.buffT*4),0,1), hid=tm===(this.me&1)?.38:0; c.globalAlpha=Math.max(f,hid); }
    if(p.yok&&m.state==='play') c.globalAlpha*=this.rm?.58:.58+.08*Math.sin(this.t*6);
    const glow=((p.buff&&p.buff!=='hayalet')||p.armed>0)?1:0;
    if(glow){ const col=def.col,g=c.createRadialGradient(0,-70*z,20,0,-70*z,118*z); const a=.55+.25*Math.sin(this.t*16); g.addColorStop(0,col+'cc'); g.addColorStop(.5,col+'55'); g.addColorStop(1,col+'00'); c.globalAlpha=a; c.fillStyle=g; c.fillRect(-120*z,-190*z,240*z,240*z); c.globalAlpha=1; if(Math.random()<.6) this.add({x:x+(Math.random()-.5)*80*z,y:y-Math.random()*110*z,vy:-140,vx:-p.vx*.2,c:Math.random()<.4?'#fff':col,r:3+Math.random()*4,l:.45}); if((p.buff==='turbo'||p.buff==='atom')&&Math.abs(p.vx)>150) for(let k=0;k<2;k++) this.add({x:x-Math.sign(p.vx)*(52+Math.random()*26)*z,y:y-14-Math.random()*88*z,vx:-p.vx*.3,vy:-30, /* alev koşunun arkasından çıkar, yüzü kapatmaz */c:['#ff6a1e','#ffd23c'][k],r:9*Math.random()+5,l:.3,k:'puff'}); }
    p.lie=clamp((p.lie||0)+(p.stun>.18?dt/.16:-dt/.18),0,1); if(p.lie>0){ c.translate(-p.dir*34*z*p.lie,-26*z*p.lie); c.rotate(-p.dir*1.45*p.lie); } // bayılınca sırtüstü düşer
    c.scale(p.dir*z*(1+p.squash*.7),z*(1-p.squash));
    const sk=p.sk||[0,0,0],boot=bootSprite(def,sk[2]);
    const dBoot=(bx,by,rot)=>{ c.save(); c.translate(bx,by); c.rotate(rot); c.drawImage(boot,-20,-34,62,43); c.restore(); };
    const st=p.ground?Math.sin(run)*17*mv:0;
    dBoot(-22-st,p.ground?-Math.max(0,Math.cos(run))*8*mv:-4,p.ground?0:.35);
    // forma
    const ik=p.ikna>0&&m.state==='play'&&(p.ikna>.5||Math.sin(this.t*30)>0)?m.f[p.ikS]:null; /* Takıma Gel: Anıl'ın formasını giyer */ c.drawImage(ik?shirtSprite(ik.def,0):shirtSprite(def,sk[1]),-56,-60,112,60); // kıyafet ayakların iki yanından görünsün
    if(!ik&&shirtNo(sk[1])){ c.save(); c.translate(-26,-28); c.scale(p.dir,1); c.fillStyle='#fff'; c.font='italic 800 21px "Barlow Condensed",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.lineWidth=4; c.strokeText(def.no,0,0); c.fillText(def.no,0,0); c.restore(); }
    // kafa
    const br=Math.sin(this.t*3+s)*1.4; c.save(); c.translate(nod*N[0],-86-bob*.6+br+nod*N[1]); c.rotate(nod*.34+(p.ground?mv*.05*Math.sign(p.vx*p.dir):-.08)-kick*.12+(how==='kafa'?Math.sin(GA.t*17)*.34:shame?Math.sin(GA.t*9)*.2:0)); const H=156,hs=headSprite(def,ex,sk[0]),hh=H*hs.height/hs.width; c.drawImage(hs,-H/2,H/2-hh,H,hh); c.restore();
    // öndeki ayak en üst katman: vuruşta ileri uzar, kafanın arkasında kaybolmaz
    c.save(); { const x0=14+st,y0=p.ground?-Math.max(0,-Math.cos(run))*8*mv:2; c.translate(x0+(K[0]-x0)*kick,y0+(K[1]-y0)*kick); }; c.rotate(-kick*.55-(p.ground?0:.12)); c.drawImage(boot,-20,-34,62,43); c.restore();
    if(rov>=0&&rov<.3){ c.strokeStyle='rgba(255,255,255,'+(.85*(1-rov/.3))+')'; c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.arc(0,-70,98,1.25,2.75); c.stroke(); } // ayağın çizdiği yay
    else if(kick>.2){ c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=6; c.lineCap='round'; c.beginPath(); c.arc(22,-52,84,.15,.95); c.stroke(); }
    c.restore();
    if(nod>.4&&!this.gone(m,p)){ c.save(); c.translate(x+p.dir*76*z,y-84*z); c.scale(p.dir,1); c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=5; c.lineCap='round'; c.beginPath(); c.arc(-26,0,44,-.7,.7); c.stroke(); c.restore(); }
    if(shame&&GA.t>.25) for(const i of [-1,0,1]) this.text('?',x+i*36,y-182*z-Math.abs(Math.sin(GA.t*6+i))*14,38,'#ffe04a'); // üstünden geçti, top nerede?
    this.birds(p,x,y,0,true);
    if(p.rev>0&&m.state==='play'){ const k=Math.min(1,p.rev*3),yy=y-186*z; c.save(); c.globalAlpha=k; c.lineJoin='round'; for(const d of [-1,1]){ c.save(); c.translate(x+d*(20+Math.sin(this.t*9)*5),yy+d*8); c.scale(d,1); c.beginPath(); c.moveTo(-20,-5); c.lineTo(4,-5); c.lineTo(4,-14); c.lineTo(24,0); c.lineTo(4,14); c.lineTo(4,5); c.lineTo(-20,5); c.closePath(); c.strokeStyle=INK; c.lineWidth=6; c.stroke(); c.fillStyle='#ff5bd0'; c.fill(); c.restore(); } c.restore(); } // Ters Yön işareti
    if(p.ikna>0&&m.state==='play'&&!this.gone(m,p)) this.balon(p,x,y-196*z,m.f[p.ikS].def.col);
    if(p.dz>1.6&&p.stun<=0&&!this.gone(m,p)) for(let i=0;i<Math.floor(p.dz+.4);i++) this.star(x+(i-1)*24,y-176*z,7,'#ffb02e'); // sersemleme uyarısı
    if(p.ice>0){ const w=58*z,h=150*z,k=Math.min(1,p.ice*5),jx=p.ice<.4?Math.sin(this.t*70)*3:0; c.save(); c.translate(x+jx,y); c.globalAlpha=.62*k; c.fillStyle=vgrad(c,-h,6,'#e9fbff','#6cc8f2'); c.beginPath(); c.moveTo(-w,6); c.lineTo(-w*.92,-h*.72); c.lineTo(-w*.45,-h); c.lineTo(w*.5,-h*.96); c.lineTo(w*.95,-h*.6); c.lineTo(w,6); c.closePath(); c.fill(); c.globalAlpha=k; c.lineJoin='round'; c.strokeStyle=INK; c.lineWidth=5; c.stroke(); c.strokeStyle='#fff'; c.lineWidth=4; c.beginPath(); c.moveTo(-w*.62,-h*.66); c.lineTo(-w*.3,-h*.84); c.moveTo(-w*.66,-h*.42); c.lineTo(-w*.1,-h*.72); c.moveTo(w*.3,-h*.18); c.lineTo(w*.66,-h*.38); c.stroke(); c.restore(); }
    if(p.buff==='sakla'){ c.save(); c.globalAlpha=.8; c.strokeStyle=def.col; c.lineWidth=5; c.setLineDash([14,10]); c.lineDashOffset=-this.t*80; c.beginPath(); c.ellipse(x,2,78*z,15*z,0,0,7); c.stroke(); c.restore(); }
    if(s===this.me&&o.marker){ const yy=y-176*z-(sk[0]?26:def.id==='burak'?14:0)+Math.sin(this.t*5)*3; c.fillStyle='#ffe04a'; c.strokeStyle=INK; c.lineWidth=4; c.lineJoin='round'; c.beginPath(); c.moveTo(x-13,yy-13); c.lineTo(x+13,yy-13); c.lineTo(x,yy+4); c.closePath(); c.stroke(); c.fill(); }
  }
  // 2'ye 2, kalede bekleme: kendi uyarın gelince çıkman gereken yer zeminde kızarır
  kaleYer(m,o){ const p=m.f[this.me]; if(!o.marker||m.state!=='play'||m.f.length<3||p.bek<KALE.UYAR||!p.kalede) return; const c=this.c,x=p.side?W-GOAL_X-KALE.EN:GOAL_X; c.save(); c.globalAlpha=.34+(this.rm?0:.14*Math.sin(this.t*9)); c.fillStyle='#ff3b30'; c.fillRect(x,-62,KALE.EN,92); c.globalAlpha=1; c.strokeStyle='#fff'; c.lineWidth=5; c.setLineDash([14,9]); const k=p.side?x:x+KALE.EN; c.beginPath(); c.moveTo(k,-62); c.lineTo(k,30); c.stroke(); c.restore(); }
  // 2'ye 2: isimler ayak altında koyu plakada. Arkadaş mavi, rakip kırmızı; yan yana gelince plakalar birbirini iter
  names(m){ const c=this.c,sz=Math.max(25,12.5/this.sc),h=sz*1.16; c.font=`italic 800 ${sz}px "Barlow Condensed",sans-serif`;
    // kalede bekleme: kendi uyarın ayağının altında plaka olur; başkası cezalanınca yalnızca isim plakası kızarır
    const pl=m.state==='play',me=m.f[this.me],warn=pl&&me.bek>=KALE.UYAR&&me.kalede,Y=this.yokT||(this.yokT=[0,0,0,0,0,0,0,0]),now=this.t; m.f.forEach(p=>{ if(!(pl&&p.yok)) Y[p.i]=0; else if(!Y[p.i]) Y[p.i]=now; });
    const L=m.f.filter(p=>(p.i!==this.me||warn)&&!this.gone(m,p)).map(p=>{ const mine=p.i===this.me,yok=pl&&p.yok,t=!mine?this.tags[p.i]:!yok?'KALEDEN ÇIK! '+Math.max(1,Math.ceil(KALE.SURE-p.bek)):now-Y[p.i]<1.5?'ÇIK! TOP GEÇİYOR':'KALEDEN ÇIK!'; return {p,mine,yok,t,w:c.measureText(t).width+sz*(yok?1.4:.7),x:p.x+this.off[p.i][0]}; }).sort((a,b)=>a.x-b.x||a.p.i-b.p.i);
    for(let k=0;k<8;k++){ for(const q of L) if(q.mine) q.x=clamp(q.x,q.w/2+6,W-q.w/2-6); for(let i=1;i<L.length;i++){ const a=L[i-1],b=L[i],o=(a.w+b.w)/2+5-(b.x-a.x); if(o>0){ if(a.mine) b.x+=o; else if(b.mine) a.x-=o; else { a.x-=o/2; b.x+=o/2; } } } }
    c.textAlign='center'; c.textBaseline='middle'; for(const q of L){ const mate=q.p.side===(this.me&1); c.fillStyle=q.yok?'#b71c1c':q.mine?'#ffd93b':'rgba(18,11,48,.86)'; c.strokeStyle=q.yok?'#fff':q.mine?INK:mate?'#3f9fe0':'#e0553f'; c.lineWidth=q.yok||q.mine?3:2.5; c.beginPath(); c.roundRect(q.x-q.w/2,14,q.w,h,h*.3); c.fill(); c.stroke();
      if(q.yok){ const x=q.x-q.w/2+sz*.55,y=14+h/2,d=sz*.2; c.lineWidth=sz*.13; c.lineCap='round'; c.beginPath(); c.moveTo(x-d,y-d); c.lineTo(x+d,y+d); c.moveTo(x+d,y-d); c.lineTo(x-d,y+d); c.stroke(); }
      c.fillStyle=q.yok?'#fff':q.mine?'#170f3a':mate?'#9adcff':'#ffaa9b'; c.fillText(q.t,q.x+(q.yok?sz*.35:0),14+h*.54); } }
  // bayılanın başında dönen üç kuş: yarısı kafanın arkasından geçer; ayılınca uçup giderler
  birds(p,x,y,dt,front){
    const q=(this.brd||(this.brd=[0,1,2,3,4,5,6,7].map(()=>({k:0}))))[p.i]; if(!front){ if(p.stun>0){ q.k=1; q.l=p.lie||0; } else q.k=Math.max(0,q.k-dt/.55); }
    if(q.k<=0||(p.buff==='hayalet'&&p.side!==(this.me&1))) return; const c=this.c,z=p.size,out=1-q.k,l=q.l;
    for(let i=0;i<3;i++){ const a=this.t*5.5+i*2.094,sn=Math.sin(a); if((sn>0)!==front) continue;
      const s=(1+sn*.2)*1.05,f=Math.sin(this.t*30+i*2); c.save(); c.globalAlpha=Math.min(1,q.k*1.6);
      c.translate(x-p.dir*112*z*l+Math.cos(a)*(66+out*70),y-lerp(166,104,l)*z+sn*17-out*95+Math.sin(this.t*9+i)*3); c.scale((sn>0?-1:1)*s,s); c.lineJoin=c.lineCap='round';
      const col=['#ffd93b','#5ac8ff','#ff8a5c'][i];
      P(c,'M-10,0 L-23,-5 L-21,3 L-10,6Z',dk(col,.2),INK,3.5); c.beginPath(); c.ellipse(0,0,14,11.5,0,0,7); c.fillStyle=col; c.fill(); c.lineWidth=3.5; c.strokeStyle=INK; c.stroke();
      P(c,'M12,-4 L22,0 L12,4Z','#ff9a1f',INK,3); c.beginPath(); c.arc(6,-3.5,3.6,0,7); c.fillStyle='#fff'; c.fill(); c.beginPath(); c.arc(7,-3.5,2,0,7); c.fillStyle=INK; c.fill();
      c.translate(-3,-2); c.rotate(-.25); c.scale(1,f); P(c,'M-6,0 C-10,-12 -4,-20 2,-21 C6,-14 7,-6 5,0Z',lt(col,.45),INK,3); c.restore(); }
  }
  star(x,y,r,col){ const c=this.c; c.fillStyle=col; c.strokeStyle=INK; c.lineWidth=3; c.beginPath(); for(let i=0;i<10;i++){ const a=i*.628-1.57,q=i%2?r*.45:r; c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } c.closePath(); c.stroke(); c.fill(); }
  wall(m){ const c=this.c,w=m.wall, up=Math.min(1,(PHY.PW.duvarT-w.t)*6), dn=Math.min(1,w.t*5), h=w.h*up; c.save(); c.globalAlpha=dn; c.fillStyle='#8d96a3'; c.strokeStyle=INK; c.lineWidth=5; c.beginPath(); c.roundRect(w.x-19,-h,38,h+12,5); c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle='#b9c1cc'; c.fillRect(w.x-19,-h,11,h+12); c.strokeStyle='#5d6673'; c.lineWidth=3; for(let y=-h+26,i=0;y<10;y+=30,i++){ c.beginPath(); c.moveTo(w.x-19,y); c.lineTo(w.x+19,y); c.moveTo(w.x+(i%2?6:-6),y); c.lineTo(w.x+(i%2?6:-6),y+30); c.stroke(); } c.restore(); c.restore(); }
  ball(m,x,y,dt){
    const c=this.c,b=m.ball,sp=Math.hypot(b.vx,b.vy),fx=b.fx; if(m.state==='kick'){ y=b.y+Math.sin(this.t*8)*3; this.trail=[]; }
    this.trail.unshift([x,y]); if(this.trail.length>(fx?22:12)) this.trail.length=fx?22:12;
    if(sp>420||fx){ const T=this.trail; for(let i=T.length-1;i>0;i--){ const k=1-i/T.length; c.globalAlpha=k*(fx?.7:.32); c.strokeStyle=fx?FX_COL[fx][i%2]:['#fff','#fff','#fff','#ffe81f','#ff6a5f'][this.tp||0]; c.lineWidth=(fx?BR*2.5:BR*1.7)*k; c.lineCap='round'; c.beginPath(); c.moveTo(...T[i]); c.lineTo(...T[i-1]); c.stroke(); } c.globalAlpha=1; }
    if(fx){ const co=FX_COL[fx],g=c.createRadialGradient(x,y,6,x,y,66); g.addColorStop(0,'#fff'); g.addColorStop(.3,co[1]+'cc'); g.addColorStop(1,co[0]+'00'); c.fillStyle=g; c.fillRect(x-66,y-66,132,132); this.add({x,y,vx:-b.vx*.1+(Math.random()-.5)*120,vy:-b.vy*.1+(Math.random()-.5)*120,c:co[Math.random()*2|0],r:5+Math.random()*7,l:.4,k:'puff'});
    }
    const R=BR*1.14; if(!fx){ c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2.4; c.beginPath(); c.arc(x,y,R+2.5,0,7); c.stroke(); } c.save(); c.translate(x,y); c.rotate(b.rot); c.drawImage(ballSprite(this.tp||0),-R,-R,2*R,2*R); c.restore(); c.drawImage(ballShade(),x-R,y-R,2*R,2*R);
  }
  ballMark(b){ const lim=26-this.gy; if(b.y>lim-14) return; const c=this.c,x=clamp(b.x,30,W-30),y=lim+16; c.save(); c.translate(x,y); c.fillStyle='#ffe04a'; c.strokeStyle=INK; c.lineWidth=5; c.lineJoin='round'; c.beginPath(); c.moveTo(0,-14); c.lineTo(15,10); c.lineTo(-15,10); c.closePath(); c.stroke(); c.fill(); c.restore(); } // top ekranın üstüne çıkınca yerini gösterir
  particles(dt){ const c=this.c; this.parts=this.parts.filter(q=>{ q.t+=dt; if(q.t>=q.l) return false; q.vy+=q.g*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.a+=q.va*dt; if(q.y>4&&q.k!=='ring'&&q.g>0){ q.y=4; q.vy*=-.3; q.vx*=.6; } const k=1-q.t/q.l; c.globalAlpha=Math.min(1,k*1.6); c.fillStyle=q.c;
      if(q.k==='ring'){ c.strokeStyle=q.c; c.lineWidth=9*k; c.beginPath(); c.arc(q.x,q.y,q.r*(1-k*k)+6,0,7); c.stroke(); }
      else if(q.k==='spark'){ c.strokeStyle=q.c; c.lineWidth=3.5*k; c.beginPath(); c.moveTo(q.x,q.y); c.lineTo(q.x-q.vx*.035,q.y-q.vy*.035); c.stroke(); }
      else if(q.k==='star') this.star(q.x,q.y,q.r*k+2,q.c); else if(q.k==='conf'||q.k==='sq'){ c.save(); c.translate(q.x,q.y); c.rotate(q.a); if(q.k==='conf') c.scale(1,Math.cos(q.a*1.7)); c.fillRect(-q.r,-q.r*.7,q.r*2,q.r*1.4); c.restore(); }
      else { c.beginPath(); c.arc(q.x,q.y,q.k==='puff'?q.r*(.5+k*.7):q.r*k,0,7); c.fill(); } return true; }); c.globalAlpha=1; }
  text(t,x,y,size,fill,al='center'){ const c=this.c; c.font=`italic 800 ${size}px "Barlow Condensed",sans-serif`; c.textAlign=al; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=size*.2; c.strokeStyle=INK; c.strokeText(t,x,y); c.fillStyle=fill; c.fillText(t,x,y); }
  // Takıma Gel: rakibin konuşma balonu ve ayağının altındaki halka
  balon(p,x,y,col){ const c=this.c,f=Math.max(20,15/this.sc),t=p.ikna>PHY.PW.iknaT-1.6?'Tamam abi, geldim!':'Anıl\'ın takımında'; c.save(); c.font='800 '+f+'px "Barlow Condensed",sans-serif'; c.textAlign='center'; c.textBaseline='middle';
    const w=c.measureText(t).width/2+12,h=f*.78,X=clamp(x,w+8,W-w-8); c.lineJoin='round'; c.beginPath(); c.moveTo(X-w,y-h); c.lineTo(X+w,y-h); c.lineTo(X+w,y+h); c.lineTo(x+9,y+h); c.lineTo(x,y+h+13); c.lineTo(x-9,y+h); c.lineTo(X-w,y+h); c.closePath(); c.strokeStyle=INK; c.lineWidth=6; c.stroke(); c.fillStyle='#fff'; c.fill(); c.fillStyle='#22103f'; c.fillText(t,X,y+1);
    c.globalAlpha=.9; c.strokeStyle=col; c.lineWidth=5; c.beginPath(); c.ellipse(x,2,70,13,0,0,7); c.stroke(); c.restore(); }
  // Oynayan Kale: kalenin altından çıkan sarı siyah kaide
  kaide(s){ const c=this.c,h=GOAL_B,x=s?W-GOAL_X:-0; c.save(); c.beginPath(); c.rect(x,20-h,GOAL_X,h); c.clip(); c.fillStyle='#2b2350'; c.fillRect(x,20-h,GOAL_X,h); c.fillStyle='#ffc425'; for(let i=-1;i<5;i++){ c.beginPath(); const a=x+i*34; c.moveTo(a,34-h); c.lineTo(a+17,34-h); c.lineTo(a+31,20-h); c.lineTo(a+14,20-h); c.fill(); } c.restore(); c.strokeStyle=INK; c.lineWidth=4; c.strokeRect(x+2,20-h,GOAL_X-4,h); }
  // Işıklar Söndü: küçük bir tuvale karanlık boyanır, oyuncuların ve topun çevresi açılır, sonra büyütülüp basılır (telefonu yormaz). Görünmeyen oyuncu ele verilmez
  karanlik(m,bx,by,dt){ const ac=m.cz===8&&m.state!=='end'&&m.state!=='goal'; this.kar=clamp((this.kar||0)+(ac?dt:-dt)*2.5,0,1); if(this.kar<.01) return; const c=this.c,K=8,x0=-(this.vw-W)/2-24,y0=-this.gy-24,w=this.vw+48,h=this.vh+48,v=this.karT||(this.karT=document.createElement('canvas')),a=Math.ceil(w/K),b=Math.ceil(h/K); if(v.width!==a||v.height!==b){ v.width=a; v.height=b; }
    let L0=1e9,L1=-1e9,T0=1e9,T1=-1e9; const q=v.getContext('2d'),L=sprites.isik||(sprites.isik=(()=>{ const z=document.createElement('canvas'); z.width=z.height=64; const d=z.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'#000'); g.addColorStop(.55,'rgba(0,0,0,.92)'); g.addColorStop(1,'rgba(0,0,0,0)'); d.fillStyle=g; d.fillRect(0,0,64,64); return z; })()), ac1=(x,y,r)=>{ L0=Math.min(L0,x-r-K); L1=Math.max(L1,x+r+K); T0=Math.min(T0,y-r-K); T1=Math.max(T1,y+r+K); q.drawImage(L,(x-r-x0)/K,(y-r-y0)/K,2*r/K,2*r/K); };
    q.globalCompositeOperation='source-over'; q.clearRect(0,0,a,b); q.fillStyle='rgba(5,3,22,.9)'; q.fillRect(0,0,a,b); q.globalCompositeOperation='destination-out'; if(m.state!=='kick') ac1(bx,by,190); else ac1(W/2,-160,190); m.f.forEach((p,i)=>this.gone(m,p)||ac1(p.x+this.off[i][0]+this.cx[i],p.y-62*p.size,150*p.size)); const X0=Math.max(0,Math.floor((L0-x0)/K)),X1=Math.min(a,Math.ceil((L1-x0)/K)),Y0=Math.max(0,Math.floor((T0-y0)/K)),Y1=Math.min(b,Math.ceil((T1-y0)/K)); c.globalAlpha=this.kar; c.fillStyle='rgba(5,3,22,.9)'; if(X1>X0&&Y1>Y0){ const M=c.getTransform(),px=u=>(Math.round(u*M.a+M.e)-M.e)/M.a,py=u=>(Math.round(u*M.d+M.f)-M.f)/M.d,l=px(x0+X0*K),r=px(x0+X1*K),t=py(y0+Y0*K),d=py(y0+Y1*K); /* tam piksele oturur, ek yeri görünmez */ c.drawImage(v,X0,Y0,X1-X0,Y1-Y0,l,t,r-l,d-t); c.beginPath(); c.rect(x0,y0,a*K,b*K); c.rect(l,t,r-l,d-t); c.fill('evenodd'); } else c.fillRect(x0,y0,a*K,b*K); c.globalAlpha=1; }
  drawBanner(n,dt){ const b=this.ban[n],c=this.c; b.t+=dt; if(b.t>1.25){ this.ban[n]=null; return; } const i=Math.min(1,b.t*7),o=Math.max(0,(b.t-1)*5),d=b.s&1?-1:1,k=(1-(1-i)**3)-o, z=Math.max(.62,17/this.sc/46), /* yazı küçük telefonda da okunur */ y=this.gy-(GOAL_H-GOAL_B)-10-50*z, x0=b.s&1?W+Math.max(0,(this.vw-W)/2):-Math.max(0,(this.vw-W)/2); // kalenin üstünde durur, sahayı kapatmaz
    c.save(); c.globalAlpha=Math.max(0,1-o); c.translate(x0-d*(1-k)*560*z,y); c.scale(z,z); c.fillStyle=INK; c.beginPath(); c.moveTo(-d*200,-50); c.lineTo(d*520,-50); c.lineTo(d*480,50); c.lineTo(-d*200,50); c.fill(); const g=c.createLinearGradient(0,0,d*520,0); g.addColorStop(0,b.d.col2); g.addColorStop(1,b.d.col); c.fillStyle=g; c.beginPath(); c.moveTo(-d*200,-41); c.lineTo(d*506,-41); c.lineTo(d*472,41); c.lineTo(-d*200,41); c.fill();
    c.save(); c.translate(d*92,-14); c.scale(d,1); { const q=headSprite(b.d,'g',(b.sk||[0])[0]),h=172*q.height/q.width; c.drawImage(q,-86,86-h,172,h); } c.restore(); this.text(b.d.power.n.toLocaleUpperCase('tr'),d*326,2,46,'#fff'); c.restore(); }
  drawGoal(dt){ const g=this.goalA; g.t+=dt; const s=g.g?g.g.t:'GOOOL!', y=this.gy-190; /* yazı tribünde durur, sevinç görünsün */ let sz=112; const c=this.c,F=()=>c.font=`italic 800 ${sz}px "Barlow Condensed",sans-serif`; F(); if(g.g){ sz=Math.min(92,170*860/c.measureText(s).width); F(); } const ws=[...s].map(h=>c.measureText(h).width+8),tw=ws.reduce((a,b)=>a+b,0); let x=W/2-tw/2;
    const out=Math.max(0,(g.t-(g.big?1.1:.85))*4); c.globalAlpha=Math.max(0,1-out);
    [...s].forEach((h,i)=>{ const t=Math.max(0,g.t-i*Math.min(.06,.36/s.length)),k=t<=0?0:t<.16?t/.16*1.35:1+.35*Math.exp(-(t-.16)*9)*Math.cos((t-.16)*22); c.save(); c.translate(x+ws[i]/2,y); c.scale(k,k); c.rotate((i%2?1:-1)*.05); if(k>0&&h!==' '){ const q=this.harf(h,sz,ws[i]); c.drawImage(q.v,-q.w/2,-q.h/2,q.w,q.h); } c.restore(); x+=ws[i]; });
    if(g.t>.35) this.text(g.own?'KENDİ KALESİNE':g.g?g.name+' · '+g.g.a:g.name,W/2,this.gy+48,46,'#fff'); c.globalAlpha=1; }
}

/* --- Maçın adamı sahnesi: projektör, kürsü, kupa, konfeti. Aynı çizim hem ekranda hem gruba giden resimde --- */
const KUPA=[['M18 12H8c0 11 4 17 12 18M46 12h10c0 11-4 17-12 18',0],['M17 7h30v15c0 13-6 20-15 20s-15-7-15-20zM28 41h8v9h-8zM19 50h26v8H19z',1]];
function adamFon(sc,w,h){ // boş saha, karartılmış; bir kez çizilir
  const v=document.createElement('canvas'); v.width=w; v.height=h; const c=v.getContext('2d'),k=Math.max(w/sc.vw,h/sc.vh),ox=(w/k-W)/2; c.setTransform(k,0,0,k,ox*k,h-sc.vh*k); const lw=W+PAD*2; if(ox>PAD) { c.save(); c.setTransform(1,0,0,1,0,0); c.fillStyle='#0a0720'; c.fillRect(0,0,w,h); c.restore(); }
  c.drawImage(sc.sky.v,-PAD,0,lw,sc.sky.h); sc.crowd.draw(c,-PAD,sc.gy-92-118,sc.t,0,true,true); c.drawImage(sc.zemin.v,-PAD,sc.zemin.y,lw,sc.zemin.h); c.setTransform(1,0,0,1,0,0); const g=vgrad(c,0,h,'rgba(10,6,34,.72)','rgba(10,6,34,.5)'); c.fillStyle=g; c.fillRect(0,0,w,h); return v; }
// Ortak parçalar: yazı (sığmazsa küçülür), konfeti, kürsü, oyuncu, kupa
function yaz1(c,s,x,y,z,f,w2,al='center'){ c.font=`italic 800 ${z}px "Barlow Condensed",sans-serif`; const g=c.measureText(s).width; if(g>w2){ z*=w2/g; c.font=`italic 800 ${z}px "Barlow Condensed",sans-serif`; } c.textAlign=al; c.textBaseline='middle'; if(f[1]){ c.lineWidth=z*.17; c.strokeStyle=INK; c.strokeText(s,x,y); } c.fillStyle=f[0]; c.fillText(s,x,y); }
function konfeti(c,x1,x2,H,t,n){ const KC=['#ffd93b','#ffffff','#ff5b4d','#3fb4ff','#3ed163'],r=srnd(77); for(let i=0;i<n;i++){ const x0=x1+r()*(x2-x1),v=46+r()*70,f=r()*6.28,y=((r()*H*1.2+(t+3)*v)%(H*1.2))-20; c.save(); c.translate(x0+Math.sin(t*2+f)*12,y); c.rotate(f+t*2.2*(i%2?1:-1)); c.scale(1,Math.max(.25,Math.abs(Math.cos(t*3+f)))); c.fillStyle=KC[i%5]; c.fillRect(-4.5,-7,9,14); c.restore(); } }
function isik(c,X,yer,x,a,b){ const g=vgrad(c,0,yer,'rgba(255,247,196,.62)','rgba(255,247,196,.05)'); c.fillStyle=g; c.beginPath(); c.moveTo(X+x*a-20*x,-4); c.lineTo(X+x*a+26*x,-4); c.lineTo(X-x*b,yer+18); c.lineTo(X+x*b*.95,yer+18); c.fill(); }
function kursu(c,X,yer,kw,t,kotu){ c.fillStyle=kotu?'rgba(0,0,0,.3)':'rgba(255,243,176,.3)'; c.beginPath(); c.ellipse(X,yer+12,kw+30,22,0,0,7); c.fill(); c.beginPath(); c.roundRect(X-kw,yer,kw*2,220,14); c.fillStyle=kotu?vgrad(c,yer,yer+110,'#a9a3bd','#544d6b'):vgrad(c,yer,yer+110,'#ffe27a','#c47a00'); c.fill(); c.lineWidth=5; c.strokeStyle=INK; c.stroke(); c.beginPath(); c.roundRect(X-kw+20,yer+17,kw*2-40,48,10); c.fillStyle=INK; c.fill(); c.lineWidth=3; c.strokeStyle=kotu?'#c9c3dc':'#ffd93b'; c.stroke(); yaz1(c,t,X,yer+42,38,[kotu?'#e6e1f5':'#ffd93b'],kw*2-60); }
function duran(c,p,x,y,k,t,kotu){ const zp=kotu?0:Math.abs(Math.sin(t*4.2))*(t<4?16:7),sk=p.sk||[0,0,0],bo=bootSprite(p.def,sk[2]),hd=headSprite(p.def,kotu?'s':'h',sk[0]); c.save(); c.translate(x,y+4-zp); c.scale(k,k); c.drawImage(bo,-48,-46,72,50); c.drawImage(shirtSprite(p.def,sk[1]),-56,-64,112,62); c.drawImage(bo,-14,-42,72,50); c.rotate(kotu?.07+Math.sin(t*1.8)*.035:Math.sin(t*4.2)*.05); const hh=146*hd.height/hd.width; c.drawImage(hd,-73,4-hh,146,hh); c.restore(); }
function kupa1(c,x,y,k,kirik){ c.save(); c.translate(x,y); c.scale(k,k); const g=c.createLinearGradient(14,0,50,0); for(const [o,q] of kirik?[[0,'#d8cda8'],[.45,'#b79a4a'],[1,'#77602a']]:[[0,'#fff3b0'],[.45,'#ffc928'],[1,'#c47a00']]) g.addColorStop(o,q);
  const ciz=()=>{ const h=new Path2D(KUPA[0][0]),b=new Path2D(KUPA[1][0]); c.lineWidth=7; c.strokeStyle=INK; c.stroke(h); c.lineWidth=3; c.strokeStyle=kirik?'#b79a4a':'#ffc928'; c.stroke(h); c.fillStyle=g; c.fill(b); c.lineWidth=2.6; c.strokeStyle=INK; c.stroke(b); };
  if(!kirik){ ciz(); c.lineWidth=3; c.lineCap='round'; c.strokeStyle='#fff'; c.stroke(new Path2D('M23 12v11c0 5 1 8 3 10')); }
  else { const Z=[[37,-6],[31,12],[38,20],[28,29],[35,38],[31,64]]; for(const s of [-1,1]){ c.save(); c.translate(32,58); c.rotate(s*.17); c.translate(-32+s*3.5,-58); c.beginPath(); c.moveTo(s<0?-9:73,-6); for(const q of Z) c.lineTo(...q); c.lineTo(s<0?-9:73,64); c.clip(); ciz(); c.restore(); c.save(); c.translate(32,58); c.rotate(s*.17); c.translate(-32+s*3.5,-58); c.lineWidth=2.4; c.lineJoin='round'; c.strokeStyle=INK; c.beginPath(); c.moveTo(35,7); for(const q of Z.slice(1,5)) c.lineTo(...q); c.lineTo(33,58); c.stroke(); c.restore(); } for(const [a,b,q] of [[2,56,.5],[60,57,1.2]]){ c.save(); c.translate(a,b); c.rotate(q); c.beginPath(); c.moveTo(-5,3); c.lineTo(0,-5); c.lineTo(5,3); c.closePath(); c.fillStyle=g; c.fill(); c.lineWidth=2.2; c.strokeStyle=INK; c.stroke(); c.restore(); } }
  c.restore(); }
function adamCiz(c,w,h,fon,p,q,t){ // p: oyuncu, q: {ad: neden, dik: gruba giden dik resim} · t: saniye
  const dik=!!q.dik,u=dik?w/440:Math.min(w/844,h/390),X=w/2/u,H=h/u,yer=H-(dik?146:80);
  c.setTransform(1,0,0,1,0,0); c.drawImage(fon,0,0,w,h); c.setTransform(u,0,0,u,0,0); c.lineJoin='round'; const sal=Math.sin(t*1.3)*16; isik(c,X,yer,-1,(dik?190:300)+sal,104); isik(c,X,yer,1,(dik?190:300)-sal,104); konfeti(c,0,w/u,H,t,dik?46:64);
  const a=Math.min(1,t*2.6),pop=1+Math.pow(1-a,2)*1.4; c.save(); c.globalAlpha=a; c.translate(X,dik?66:62); c.scale(pop,pop); yaz1(c,p.def.name,0,0,dik?108:104,['#ffd93b',1],dik?400:560); c.restore();
  kursu(c,X,yer,dik?165:160,q.unvan||'MAÇIN ADAMI'); duran(c,p,X-4,yer,1.24*(dik?1.32:1),t); kupa1(c,X+(dik?98:92),yer-(dik?92:82),1.36);
  if(dik){ yaz1(c,q.ad,X,yer+90,34,[INK],300); yaz1(c,'Kafa Kafaya',X,yer+124,22,['#5a2c00'],260); }
  else { const L=q.tek?[q.ad]:q.ad.split(' '),s=L.length>1?[L.slice(0,-1).join(' '),L[L.length-1]]:[q.ad],y0=H-20-(s.length*40+44),x0=(w/u-844)/2+22; c.font='italic 800 40px "Barlow Condensed",sans-serif'; const bw=Math.max(...s.map(v=>c.measureText(v).width),120)+40; c.save(); c.globalAlpha=Math.min(1,Math.max(0,t-.5)*3); c.fillStyle='rgba(18,11,48,.92)'; c.beginPath(); c.roundRect(x0,y0,bw,s.length*40+44,10); c.fill(); c.fillStyle='#ffd93b'; c.fillRect(x0,y0+4,6,s.length*40+36); yaz1(c,q.ust||'NEDEN O?',x0+20,y0+20,20,['#cfc6f5'],bw-30,'left'); s.forEach((v,i)=>yaz1(c,v,x0+20,y0+52+i*40,40,['#ffd93b'],bw-30,'left')); c.restore(); }
}
// Oylama sonucu: solda kupa, sağda kırık kupa ve yağmur bulutu
function oyCiz(c,w,h,fon,P,x,K,y,t){ const u=Math.min(w/844,h/390),X=w/2/u,H=h/u,yer=H-104,d=P&&K?176:0; c.setTransform(1,0,0,1,0,0); c.drawImage(fon,0,0,w,h); c.setTransform(u,0,0,u,0,0); c.lineJoin='round'; yaz1(c,'OYLAR SAYILDI',X,36,46,['#fff',1],500);
  const gir=(b,f)=>{ const k=Math.min(1,Math.max(0,t-b)*2.4),e=1-Math.pow(1-k,3); if(!k) return; c.save(); c.translate(0,(1-e)*260); f(); c.restore(); };
  if(P) gir(.1,()=>{ const x1=X-d; isik(c,x1,yer,-1,120,90); konfeti(c,d?0:0,d?X-10:w/u,yer+60,t,d?34:60); kursu(c,x1,yer,150,P.def.name); duran(c,P,x1-4,yer,1.14,t); kupa1(c,x1+84,yer-78,1.3); yaz1(c,'MAÇIN İYİSİ · '+x+' OY',x1,yer+82,24,[INK],280); });
  if(K) gir(P?1:.1,()=>{ const x1=X+d; c.strokeStyle='rgba(150,200,255,.75)'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); for(let i=0;i<16;i++){ const f=((i*.37+t*1.5)%1),a=x1-78+((i*47)%156),b=88+f*(yer-96); c.moveTo(a,b); c.lineTo(a-3,b+13); } c.stroke(); const bl=q=>{ c.beginPath(); for(const [a,b,r] of [[-52,84,24],[-20,70,31],[22,74,29],[54,86,22]]){ c.moveTo(x1+a+r+q,b); c.arc(x1+a,b,r+q,0,7); } c.rect(x1-54,82,110,26+q); c.fill(); }; c.save(); c.translate((x1-16)-x1*.82,20); c.scale(.82,.82); c.fillStyle=INK; bl(4); c.fillStyle='#8f97b5'; bl(0); c.restore(); kursu(c,x1,yer,150,K.def.name,1); duran(c,K,x1-4,yer,1.14,t,1); kupa1(c,x1+80,yer-78,1.3,1); yaz1(c,'MAÇIN KÖTÜSÜ · '+y+' OY',x1,yer+82,24,[INK],280); }); }
