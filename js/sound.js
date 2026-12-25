// Bütün sesler WebAudio ile üretilir; dosya yok.
const Snd={ on:true, ctx:null,
  init(){ if(this.ctx){ if(this.ctx.state!=='running') this.ctx.resume().catch(()=>{}); return; } const A=window.AudioContext||window.webkitAudioContext; if(!A) return;
    try{ const c=this.ctx=new A(); this.out=c.createGain(); this.out.gain.value=this.on?.8:0; const k=c.createDynamicsCompressor(); this.out.connect(k); k.connect(c.destination);
    const b=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const s=c.createBufferSource(); s.buffer=b; s.loop=true; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=620; f.Q.value=.6; this.crowd=c.createGain(); this.crowd.gain.value=0; s.connect(f); f.connect(this.crowd); this.crowd.connect(this.out); s.start(); c.resume().catch(()=>{}); }catch(e){ this.ctx=null; } },
  wake(){ if(this.ctx&&this.ctx.state!=='running') this.ctx.resume().catch(()=>{}); },
  set(v){ this.on=v; if(this.ctx) this.out.gain.value=v?.8:0; },
  amb(v){ if(this.ctx) this.crowd.gain.setTargetAtTime(v,this.ctx.currentTime,.3); },
  tone(f0,f1,t,g=.3,type='sine',at=0){ const c=this.ctx; if(!c||!this.on||c.state!=='running') return; const T=c.currentTime+at,o=c.createOscillator(),a=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,T); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t); a.gain.setValueAtTime(g,T); a.gain.exponentialRampToValueAtTime(.001,T+t); o.connect(a); a.connect(this.out); o.start(T); o.stop(T+t+.02); },
  noise(t,g,f,type='lowpass',at=0,f1){ const c=this.ctx; if(!c||!this.on||c.state!=='running') return; const T=c.currentTime+at,s=c.createBufferSource(),q=c.createBiquadFilter(),a=c.createGain(); s.buffer=this.nb; q.type=type; q.frequency.setValueAtTime(f,T); if(f1) q.frequency.exponentialRampToValueAtTime(f1,T+t); a.gain.setValueAtTime(g,T); a.gain.exponentialRampToValueAtTime(.001,T+t); s.connect(q); q.connect(a); a.connect(this.out); s.start(T,Math.random()); s.stop(T+t+.02); },
  kick(v=800){ const k=Math.min(1,v/1200); this.tone(190+60*k,48,.14,.5*k+.2); this.noise(.06,.35*k+.1,2600); },
  head(){ this.tone(330,120,.1,.45,'triangle'); this.noise(.05,.2,1500); },
  bounce(v){ this.tone(130,60,.09,Math.min(.3,v/2600)); },
  jump(){ this.tone(240,430,.1,.09,'triangle'); }, land(){ this.noise(.08,.12,420); }, swing(){ this.noise(.1,.08,900,'bandpass',0,2600); },
  post(){ this.tone(880,860,.5,.25,'triangle'); this.tone(1320,1290,.35,.12); },
  whistle(n=1){ for(let i=0;i<n;i++){ const l=i===n-1&&n>1?.55:.24; this.tone(2350,2300,l,.13,'square',i*.3); this.tone(2480,2440,l,.1,'square',i*.3); } },
  goal(){ this.noise(2.4,.5,900,'bandpass',0,1300); [392,523,659,784].forEach((f,i)=>this.tone(f,f,.28,.16,'square',.05+i*.11)); },
  wow(){ this.noise(2.6,.45,700,'bandpass',.15,1700); [523,659,784,1047].forEach((f,i)=>this.tone(f,f,.2,.13,'square',.6+i*.09)); }, // özel gol: tribün kükremesi
  power(){ this.tone(110,880,.45,.22,'sawtooth'); this.noise(.5,.2,400,'bandpass',0,4200); }, super(){ this.tone(520,60,.5,.4,'sawtooth'); this.noise(.45,.5,3200,'lowpass',0,240); },
  ready(){ this.tone(660,660,.1,.13,'triangle'); this.tone(990,990,.18,.13,'triangle',.1); }, tick(){ this.tone(1100,1100,.07,.15,'square'); }, ui(){ this.tone(520,760,.07,.12,'triangle'); },
  zap(){ this.noise(.4,.35,5200,'highpass'); this.tone(1500,90,.35,.2,'sawtooth'); }, wall(){ this.noise(.3,.5,300); this.tone(90,40,.3,.5); },
  boo(){ this.noise(1.4,.25,380,'bandpass',0,300); }
};
