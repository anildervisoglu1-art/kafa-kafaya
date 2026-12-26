// Oyunda yalnızca üç ses var: düdük, topa vuruş, golde tribün. Kayıtlar sesler.js içinde.
const Snd={ on:true, ctx:null, buf:{},
  init(){ if(this.ctx){ this.wake(); return; } const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    try{ const c=this.ctx=new C(); this.out=c.createGain(); this.out.gain.value=this.on?1:0; this.out.connect(c.destination);
      for(const k in SESLER){ const s=atob(SESLER[k]),u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); c.decodeAudioData(u.buffer,b=>{ this.buf[k]=b; },()=>{}); }
      this.wake(); }catch(e){ this.ctx=null; } },
  wake(){ if(this.ctx&&this.ctx.state!=='running') this.ctx.resume().catch(()=>{}); },
  set(v){ this.on=v; if(this.ctx) this.out.gain.value=v?1:0; },
  play(k,g=1,rate=1){ const c=this.ctx,b=this.buf[k]; if(!c||!b||!this.on||c.state!=='running') return null; const s=c.createBufferSource(),a=c.createGain(); s.buffer=b; s.playbackRate.value=rate; a.gain.value=g; s.connect(a); a.connect(this.out); s.start(); return {s,a}; },
  whistle(end){ this.play(end?'son':'bas',.5); },
  kick(v=800){ const k=Math.min(1,v/1200); this.play('vur',.4+.45*k,.94+Math.random()*.12); }, // sert vuruş daha gür
  goal(){ this.hush(); this.cheer=this.play('gol',.85); },
  hush(){ const q=this.cheer; this.cheer=null; if(q){ const t=this.ctx.currentTime; q.a.gain.setTargetAtTime(0,t,.12); q.s.stop(t+.7); } } // maçtan çıkınca ya da yeni golde eskisi yumuşakça susar
};
