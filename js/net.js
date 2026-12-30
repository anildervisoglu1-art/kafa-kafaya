// Çevrim içi: tek rakamlık kod. Her taraf kendi "belge"sini yayınlar (mutlak durum; kayıp paket sorun olmaz).
// Taşıyıcılar: Claude odası (paylaşılan sayfa) · WebRTC (kendi adresinde yayınlanınca) · BroadcastChannel (?yerel, test)
const Net=(()=>{
  const APP='kafakafaya-v11', q=new URLSearchParams(location.search);
  let pid=Math.random().toString(36).slice(2,12); try{ pid=sessionStorage.getItem('kk.pid')||pid; sessionStorage.setItem('kk.pid',pid); }catch(e){} // sayfa yenilense de aynı oyuncu
  const shuffled=()=>{ const d=[...'0123456789']; for(let i=9;i>0;i--){ const j=Math.random()*(i+1)|0; [d[i],d[j]]=[d[j],d[i]]; } return d; };
  const sleep=t=>new Promise(r=>setTimeout(r,t));
  const inClaude=()=>!!(window.claude&&typeof window.claude.use==='function');
  let ns;
  const room=()=>ns||(ns=Promise.race([Promise.resolve().then(()=>window.claude.use('room')).catch(()=>null),sleep(9000).then(()=>null)]).then(r=>{ if(!r) ns=null; return r; }));

  // --- Belge tabanlı oda: join(name) → {presence, onPeers, leave}
  function localRoom(name){ const ch=new BroadcastChannel(APP+name),me=pid,oth=new Map(),ls=new Set(); let doc={}; const lag=+(q.get('gecikme')||0);
    const fire=()=>{ const l=[...oth].map(([k,o])=>({peer:k,sameTab:false,presence:o.d})); ls.forEach(f=>f({peers:l})); }; const post=t=>ch.postMessage({t,me,d:JSON.stringify(doc)});
    const recv=e=>{ const m=e.data; if(m.t==='bye') oth.delete(m.me); else { const n=!oth.has(m.me); oth.set(m.me,{d:JSON.parse(m.d)}); if(n||m.t==='hi') post('s'); } fire(); };
    ch.onmessage=e=>lag?setTimeout(()=>recv(e),lag):recv(e); setTimeout(()=>post('hi'));
    return {presence(p){ Object.assign(doc,p); post('s'); return Promise.resolve(); },onPeers(f){ ls.add(f); setTimeout(fire); return ()=>ls.delete(f); },leave(){ post('bye'); setTimeout(()=>ch.close(),50); return Promise.resolve(); }}; }

  async function viaRoom(role,code,h,joinRoom){
    const mk=async c=>{ const r=await joinRoom('kafa-'+c); let latest=[]; const off=r.onPeers(ch=>{ latest=ch.peers||[]; if(r._h) r._h(latest); },e=>{ if(r._e) r._e(e); }); return {r,off,get peers(){return latest;},quit(){ off(); r.leave().catch(()=>{}); }}; };
    const other=(l,ro)=>l.filter(p=>!p.sameTab&&p.presence&&p.presence.app===APP&&p.presence.role===ro&&p.presence.pid!==pid);
    let R=null;
    if(role==='host'){ for(const c of shuffled()){ const x=await mk(c); await x.r.presence({app:APP,role,pid,t:Date.now()}); await sleep(1100); if(other(x.peers,'host').length){ x.quit(); continue; } R=x; code=c; break; } if(!R) throw new Error('dolu'); }
    else { R=await mk(code); await R.r.presence({app:APP,role,pid,t:Date.now()}); const t0=Date.now(); while(Date.now()-t0<5000&&!other(R.peers,'host').length) await sleep(120); if(!other(R.peers,'host').length){ R.quit(); throw new Error('yok'); } }
    let lock=null,closed=false,seen=false; const want=role==='host'?'guest':'host';
    const on=l=>{ if(closed) return; let c=other(l,want); if(lock) c=c.filter(p=>p.presence.pid===lock); else c.sort((a,b)=>a.presence.t-b.presence.t); const o=c[0];
      if(!o){ if(seen){ seen=false; h.onGone(); } return; }
      if(role==='guest'&&o.presence.lock&&o.presence.lock!==pid){ h.onBusy(); return; }
      if(!lock){ lock=o.presence.pid; if(role==='host') R.r.presence({lock}); } if(!seen){ seen=true; h.onOpen(); } h.onDoc(o.presence); };
    const api={code,role,rate:33,set(p){ if(!closed) R.r.presence(p).catch(()=>{}); },close(){ closed=true; R.quit(); }};
    setTimeout(()=>{ R.r._h=on; R.r._e=()=>{ if(!closed) h.onGone(true); }; on(R.peers); });
    return api;
  }
  // r nesnesi donmuş olabilir: sarmala
  const wrap=r=>({presence:p=>r.presence(p),onPeers:(f,e)=>r.onPeers(f,e),leave:()=>r.leave()});

  /* --- WebRTC --- */
  let peerLib; const loadPeer=()=>peerLib||(peerLib=new Promise((ok,no)=>{ if(window.Peer) return ok(); const s=document.createElement('script'); s.src='js/peerjs.min.js'; s.onload=ok; s.onerror=()=>{ peerLib=null; no(new Error('ag')); }; document.head.appendChild(s); }));
  const peerOpts=()=>{ const s=q.get('sunucu'); if(s){ const [h,p]=s.split(':'); return {host:h,port:+p||9000,path:'/',secure:false}; } return {config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}}; };
  const openPeer=id=>new Promise((ok,no)=>{ const p=id?new Peer(id,peerOpts()):new Peer(peerOpts()); const t=setTimeout(()=>{ p.destroy(); no(new Error('ag')); },9000); p.on('open',()=>{ clearTimeout(t); ok(p); }); p.on('error',e=>{ clearTimeout(t); if(!p._ok){ p.destroy(); no(new Error(e.type==='unavailable-id'?'dolu':'ag')); } }); });
  // Hat tıkalıysa konum paketi atlanır: eskiler kuyrukta birikip gecikme yapmasın, sıradaki taze paket gitsin (öbür bilgiler hiç atlanmaz)
  const tikali=(c,o)=>{ let v=o.snap||o.inp; if(!v||(o.snap&&o.snap.st==='end')) return false; for(const k in o) if(k!=='snap'&&k!=='inp') return false; const d=c.dataChannel; return !!d&&d.bufferedAmount+(c.bufferSize||0)*900>5000; };
  async function viaPeer(role,code,h){
    await loadPeer(); let peer;
    if(role==='host'){ for(const c of shuffled()){ try{ peer=await openPeer(APP+'-'+c); code=c; break; }catch(e){ if(e.message!=='dolu') throw e; } } if(!peer) throw new Error('dolu'); }
    else peer=await openPeer();
    peer._ok=true; let doc={app:APP,role,pid},cn=null,closed=false,their={},dial=null,dialing=false,tried=0,last=0,gone=false,opened=false;
    const send=o=>{ if(cn&&cn.open&&!tikali(cn,o)) try{ cn.send(o); }catch(e){} };
    const attach=c=>{ const old=cn; cn=c; if(old&&old!==c) try{ old.close(); }catch(e){} const op=()=>{ last=Date.now(); send(doc); opened=true; gone=false; h.onOpen(); }; if(c.open) op(); else c.on('open',op);
      c.on('data',d=>{ if(!d||typeof d!=='object'||cn!==c) return; last=Date.now(); if(d.lockd){ h.onBusy(); return; } if(gone){ gone=false; h.onOpen(); } Object.assign(their,d); h.onDoc(their); }); c.on('close',()=>{ if(!closed&&cn===c&&!gone){ gone=true; h.onGone(); } }); };
    const hb=setInterval(()=>{ const {snap,inp,...rest}=doc; send(rest); if(role==='guest'&&peer.disconnected&&!peer.destroyed) peer.reconnect(); if(role==='guest'&&gone&&!closed&&dial&&!dialing&&Date.now()-tried>2000){ dialing=true; tried=Date.now(); dial(5000).then(c=>{ closed?c.close():attach(c); }).catch(()=>{}).finally(()=>dialing=false); } if(opened&&!gone&&Date.now()-last>4000){ gone=true; h.onGone(); } if(role==='host'&&peer.disconnected&&!peer.destroyed) peer.reconnect(); },400);
    if(role==='host') peer.on('connection',c=>{ if(cn&&cn.open&&!gone&&(c.metadata&&c.metadata.pid)!==their.pid){ c.on('open',()=>{ c.send({lockd:1}); setTimeout(()=>c.close(),500); }); return; } attach(c); });
    else { dial=(ms=14000)=>new Promise((res,no)=>{ const c=peer.connect(APP+'-'+code,{reliable:false,serialization:'json',metadata:{pid}}); if(!c) return no(new Error('ag')); const t=setTimeout(()=>{ peer.off('error',er); c.close(); no(new Error('nat')); },ms); const er=e=>{ if(e.type==='peer-unavailable'){ clearTimeout(t); peer.off('error',er); no(new Error('yok')); } }; peer.on('error',er); c.on('open',()=>{ clearTimeout(t); peer.off('error',er); res(c); }); });
      try{ const c=await dial(); setTimeout(()=>attach(c)); }catch(e){ clearInterval(hb); peer.destroy(); throw e; } }
    return {code,role,rate:16,set(p){ Object.assign(doc,p); for(const k in p) if(p[k]===null) p[k]=0; send(p); },
      wake(){ if(role==='host'&&!closed&&!peer.destroyed&&!peer.disconnected&&(!cn||!cn.open||gone)) peer.disconnect(); }, // uygulamaya dönünce sessizce ölmüş bağlantıyı tazele
      close(){ closed=true; clearInterval(hb); setTimeout(()=>peer.destroy(),60); }};
  }
  /* 2'ye 2 ve 3'e 3 odası: bir ev sahibi, en çok üç ya da beş misafir. Misafir tarafı 1'e 1 ile aynıdır, yalnızca ev sahibine bağlanır. */
  async function host4(h,n=4){
    await loadPeer(); let peer,code; for(const c of shuffled()){ try{ peer=await openPeer(APP+'-'+c); code=c; break; }catch(e){ if(e.message!=='dolu') throw e; } } if(!peer) throw new Error('dolu');
    peer._ok=true; const doc={app:APP,role:'host',pid,dort:1}, P=new Map(); let closed=false;
    const send=(c,o)=>{ if(c&&c.open&&!tikali(c,o)) try{ c.send(o); }catch(e){} }, all=o=>P.forEach(q=>q.gone||send(q.c,o));
    const lost=(id,q)=>{ if(closed||q.gone||P.get(id)!==q) return; q.gone=true; h.onGone(id); };
    peer.on('connection',c=>{ const id=c.metadata&&c.metadata.pid; if(!id||id===pid) return c.close(); let q=P.get(id);
      if(!q){ if(P.size>=n-1){ c.on('open',()=>{ send(c,{lockd:1}); setTimeout(()=>c.close(),500); }); return; } P.set(id,q={their:{},gone:false,last:Date.now()}); }
      const old=q.c; q.c=c; if(old&&old!==c) try{ old.close(); }catch(e){}
      const op=()=>{ q.last=Date.now(); q.gone=false; send(c,doc); h.onOpen(id); }; if(c.open) op(); else c.on('open',op);
      c.on('data',d=>{ if(!d||typeof d!=='object'||q.c!==c||P.get(id)!==q) return; q.last=Date.now(); if(q.gone){ q.gone=false; h.onOpen(id); } Object.assign(q.their,d); h.onDoc(id,q.their); });
      c.on('close',()=>{ if(q.c===c) lost(id,q); }); });
    const hb=setInterval(()=>{ const {snap,...rest}=doc; all(rest); P.forEach((q,id)=>{ if(Date.now()-q.last>4000) lost(id,q); }); if(peer.disconnected&&!peer.destroyed) peer.reconnect(); },400);
    return {code,role:'host',rate:n>6?40:n>4?33:16,set(p){ Object.assign(doc,p); all(p); }, drop(id){ const q=P.get(id); P.delete(id); if(q&&q.c) try{ q.c.close(); }catch(e){} },
      wake(){ if(!closed&&!peer.destroyed&&!peer.disconnected&&(P.size<n-1||[...P.values()].some(q=>q.gone))) peer.disconnect(); },
      close(){ closed=true; clearInterval(hb); setTimeout(()=>peer.destroy(),60); }};
  }
  async function open(role,code,h){
    if(q.has('yerel')) return viaRoom(role,code,h,async n=>localRoom(n));
    if(inClaude()){ const r=await room(); if(!r) throw new Error('claude'); return viaRoom(role,code,h,async n=>wrap(await r.join(n))); }
    return viaPeer(role,code,h);
  }
  return {host4,host:h=>open('host',null,h),join:(c,h)=>open('guest',c,h),pid,inClaude,warm(){ if(inClaude()) room(); }};
})();
