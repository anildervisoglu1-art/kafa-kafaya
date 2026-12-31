// Maç motoru: çizimden bağımsız, sabit adımlı fizik. Node içinde de çalışır (denge testleri için).
let W=1280, GOAL_H=205, GOAL_B=0, BR=18; const setW=w=>{ W=w; GOAL_H=KALE_H(); GOAL_B=0; BR=18; }; // GOAL_H kalenin üstü, GOAL_B altı (Oynayan Kale'de yerden yükselir), BR topun yarıçapı (Dev Top'ta büyür)
// saha eni: 1'e 1'de 1280, 2'ye 2'de W4, 3'e 3'te W6, 4'e 4'te W8 (kale de daha yüksek)
const KALE_H=()=>W===W8?H8:W===W6?H6:205, DEV_H=290; // normal kale boyu ve Çılgın Maç'taki dev kale
const W4=1700, W6=2100, H6=235, W8=2400, H8=250, GOAL_X=112, HEAD_R=47, CEIL=-400, STEP=1/120;
// Oyun hissinin bütün ayarları burada (piksel, saniye)
const PHY={
  G_BALL:920, G_PLAYER:2300,            // yerçekimi
  BOUNCE:.70, WALL:.45, POST:.62,       // sekme katsayıları: çim, duvar, direk
  AIR_DRAG:.90, GRASS:.42, GRIP:.32,    // 1 sn sonunda kalan hız (hava, çim) ve çim tutuşu
  TAKIM:.45, TAKIM_EK:.12, SOGUK:.6, PAS_T:3, MAGNUS:.011, SPIN_KEEP:.62, MAX_BALL:1700,
  JUMP_BUFFER:.12, HIT_BUFFER:.12, COYOTE:.07,
  AIR_CONTROL:.55,                      // havada ivme yerdekinin %55'i
  FOOT_ANGLE:.24,                       // doğal vuruş açısı (radyan)
  VOLLEY_V:1.22, VOLLEY_SPIN:2.4,
  STOP_HIT:[.03,.05], STOP_GAP:.2,
  GOAL_TIME:1.2, GOAL_SHORT:.9, KICK_TIME:.7, // güzel gol / sıradan gol sevinci; ağır çekim payıyla gerçekte 1.4 ve 1.1 sn
  DEAD_TIME:1, LATE_SLOW:1,             // golden sonra 1 sn'den az kaldıysa maç yeniden başlamaz; son top 1 sn ağır çekim
  START:280, START4:560,                // başlangıçta kaleye uzaklık (1'e 1, 2'ye 2'de öndeki)
  DROP:-212, DROP_V:-140,               // santra topu tabelanın altından, hafif yukarı atılarak başlar (yere iniş süresi eskisiyle aynı)
  RUSH:15, RUSH_SPEED:1.08, GOLDEN:15,
  BODY_FWD:330, BODY_BACK:170, STUCK_PRESS:.12, STUCK_TIME:1.1, IDLE_TIME:3.5,  STUCK_R:26, HEAD_LOW:-34, ONE_ACTION:.18, BODY:.78,       // karakter boyu: kale yüksekliğinin yaklaşık üçte ikisi
  // özel güçler: her düzende en çok PW_MAX kullanım
  // güçlerin ayarı: karakterin güçsüz haline karşı ölçülüp eşitlendi: node test/denge.js
  PW:{ atomT:5,atomV:1.35,atomK:1.4,atomA:3,atomS:.54, dozerT:3,dozerK:1,dozerZ:1.95,dozerV:.9, tersT:4,tersV:.7, turboT:4,turboV:1.2,turboD:.235,turboS:1300,turboP:.2, duvarT:2,duvarH:0, buzT:2.5, hayaletT:6,hayaletV:1.45,hayaletS:.6, iknaT:3, saklaT:3.5,saklaV:.78, panzerV:1000,panzerS:1.2,panzerB:.4, fuzeA:1,fuzeV:1.8,fuzeZ:.8,fuzeG:.5, adresP:.3,adresT:.4,adresH:120 },
  KO_HITS:4, KO_FADE:.9, KO_T:.9, KO_SAFE:6,   // üst üste 4 darbe bayıltır; darbeler sn'de .9 unutulur; ayılınca 6 sn bayılmaz
  PW_MAX:3, PW_IADE:1.5,PW_WAIT:10, PW_EVERY:20, PW_HITS:6,
  HEAD_POP:[365,650], HEAD_CARRY:.72    // topun kafada sekmesi: en az/en çok yukarı hız, oyuncunun hızına uyma
}, G_BALL=PHY.G_BALL, G_PL=PHY.G_PLAYER;
const FINE=new Set(['rov','vole','asirt','direk','uzak']); // güzel goller: tribün de yalnızca bunlarda uzun coşar
// Denge: kart puanlarının sahadaki etkisi ortalamaya (ORTA) yaklaştırılır, kartta yazan puan değişmez.
// SAHA: koşu, vuruş, güç, dayanıklılık… ZIPLA: zıplama yüksekliği (en çok maç kazandıran puan buydu), AKIL: botların okuma ve tepki hızı
const DENGE={ORTA:66,SAHA:.4,ZIPLA:.1,AKIL:.1,BOT:70}, yakin=(v,k,o=DENGE.ORTA)=>o+(v-o)*k;
// y=0 zemin, yukarısı negatif.
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hyp=Math.hypot;

const BK=['x','y','vx','vy','spin','rot','fx','fxT','last','lastT','still','owner','seed','tgt','ax','ay','at','hit','idle','pt','ps','bar','pk','pkT'];
const FK=['x','y','vx','vy','ground','size','kT','hT','kCd','hCd','kHit','hHit','kLow','hLow','rv','pk','rise','jumpBuf','footBuf','headBuf','powBuf','shBuf','shLob','coyote','buffT','stun','ice','rev','dz','safe','armed','dash','power','used','pcd','hits','stam','run','squash','bek','pwA','ikna','ikS'];
const KALE={EN:130,UYAR:2,SURE:4,DIS:1.5,RAKIP:45}; // 2'ye 2: kendi kale önünde (direkten 130 birim) 2 sn'de uyarı, 4 sn'de ceza: top içinden geçer. Silinmesi için 1,5 sn dışarıda kalmalı, erken dönerse sürer. Rakip de oradaysa (45: gövde payı) ceza işlemez
const FB=new Set(['shLob','ground','kHit','hHit','kLow','hLow','rv','pk','rise']);
const packIn=i=>[Math.round((i.x||0)*100)/100,(i.down?1:0)|(i.jump?2:0)|(i.foot?4:0)|(i.head?8:0)|(i.power?16:0)|(i.flat?32:0)|(i.lob?64:0)];
const unpackIn=a=>({x:clamp(+a[0]||0,-1,1),down:!!(a[1]&1),jump:!!(a[1]&2),foot:!!(a[1]&4),head:!!(a[1]&8),power:!!(a[1]&16),flat:!!(a[1]&32),lob:!!(a[1]&64)});
const ACTS=['jump','foot','head','power','flat','lob']; // tuş sırası (sayaçlar da bu sırayla gider)

// Çılgın Maç (ayrı mod): SIK saniyede bir SURE saniyelik sürpriz. Hangisinin ne zaman geleceği maç saatinden hesaplanır, bütün telefonlarda aynıdır
const CIL={ILK:5,SIK:20,SURE:12,AYG:.42,AYZ:.74,KAYA:.24,KAYT:.86,MINI:.68,TOPR:32,TOPV:.8,ZIP:.92,ZIPD:.9,KALK:75,KALT:4,AD:['ÜÇ TOP!','AY ZIPLAMASI!','DEV KALE!','KAYGAN ZEMİN!','MİNİ KALE!','DEV TOP!','ZIP ZIP TOP!','OYNAYAN KALE!','IŞIKLAR SÖNDÜ!']}; // MINI kale boyu, TOPR/TOPV dev topun yarıçapı ve vuruş hızı, ZIP/ZIPD yerden ve duvar-direkten sekme, KALK/KALT kalenin kalkışı (px) ve süresi (sn)
// AYG yerçekimi, AYZ zıplama hızı, KAYA tutunma, KAYT yerde yuvarlanan topun hızı
const GUZ={uzak:7,direk:6,rov:5,asirt:5,vole:4,son:2,kafa:1}, BLOK={UZAK:430,ARA:1,HIZ:480}, ADAM=[1,1,.95,.8,.15]; // en güzel gol sırası (data.js GOALS ile aynı) · maçın adamı ağırlıkları: gol, asist, blok, güç, kazanan taraf
const YERX=()=>W>W6?[850,655,460,280]:W>W4?[700,480,280]:[PHY.START4,270]; // takım maçında başlama yerleri: santra, (orta, savunma,) kale
const EN=n=>n>6?W8:n>4?W6:n>2?W4:1280; // oyuncu sayısına göre saha eni
class Fighter{
  constructor(def,i,four){ // i: oyuncu sırası 0-7. Çiftler sol takım (0), tekler sağ takım (1)
    const side=i&1; this.def=def; this.i=i; this.side=side; this.yer=i>>1; this.x0=four?YERX()[this.yer]:PHY.START; this.dir=side?-1:1; const s=def.s;
    this.st={}; for(const k in s) this.st[k]=yakin(s[k],DENGE.SAHA);
    const c={}; for(const k in def.core) c[k]=yakin(def.core[k],DENGE.SAHA); // üç saha değeri: Kafa, Ayak, Hız (data.js)
    this.maxV=(333+c.hiz*.78); this.acc=1450+c.hiz*13+this.st.cevik*10; this.jumpV=700+yakin(s.cevik,DENGE.ZIPLA)*1.9+yakin(s.guc,DENGE.ZIPLA)*.4; // zıplama: Çeviklik + Güç
    this.shot=715+(c.ayak+c.kafa)/2*4.1; /* Kafa ve Ayak aynı güçte */ this.mass=.6+this.st.guc/100;
    this.armed=0; this.power=0; this.used=0; this.pcd=0; this.hits=0; this.stam=1; this.reset(true);
  }
  reset(sil){ // hak yanmaz: vuruşu ya da topu bekleyen güç sonraki santrada da bekler (altın gol güçsüz oynanır, orada silinir)
    const tut=!sil&&this.topBekler; if(sil) this.armed=0;
    this.x=this.side?W-this.x0:this.x0; this.y=0; this.vx=0; this.vy=0; this.ground=true; this.size=PHY.BODY;
    this.kT=-1; this.hT=-1; this.kCd=0; this.hCd=0; this.pk=false; this.kHit=false; this.hHit=false; this.kLow=false; this.hLow=false; this.rv=false;
    this.jumpBuf=this.footBuf=this.headBuf=this.powBuf=this.shBuf=0; this.shLob=false; this.coyote=0; this.rise=false; this.buff=null; this.buffT=0; this.stun=0; this.ice=0; this.rev=0; this.ikna=0; this.ikS=0; this.dz=0; this.safe=0; if(tut) this.buff='sakla',this.buffT=99; /* Ters Yön: sağ-sol ters */ this.dash=0; this.pwA=9; this.bek=0;
    this.run=0; this.squash=0; this.in={x:0,down:false,jump:false,foot:false,head:false,power:false}; this.prev={};
  }
  get topBekler(){ return this.buff==='sakla'&&this.buffT>PHY.PW.saklaT; } // Top Saklama açık, top henüz ayağa değmedi
  get yok(){ return this.bek>=KALE.SURE&&this.kalede; } // kalede bekleme cezası: topa dokunamaz
  get kalede(){ return (this.side?W-this.x:this.x)<GOAL_X+KALE.EN; }
  hc(){ // kafa merkezi
    const l=this.hT>=0?Math.sin(clamp(this.hT/.2,0,1)*Math.PI):0;
    return [this.x+this.dir*l*24*this.size, this.y-(82-l*4)*this.size];
  }
}

class Match{
  constructor(a,b,o={}){
    this.f=[a,b,...(o.mates||[])].map((d,i)=>new Fighter(d,i,!!o.mates)); this.o=Object.assign({duration:90,goals:0,golden:false,powers:false,modes:[0,0,0,0,0,0,0,0],seed:(Math.random()*2**31)|0},o); this.rs=this.o.seed; this.n=0; this.evId=0; this.o.rnd=()=>this.rnd();
    this.score=[0,0]; this.time=this.o.duration; this.state='kick'; this.sT=1.6; this.ev=[]; this.wall=null; this.t=0; this.slow=0; this.stop=0; this.stopCd=0;
    this.late=0; this.lT=0; this.isGolden=false; this.stats=[{shots:0,heads:0,powers:0,saves:0,poss:0},{shots:0,heads:0,powers:0,saves:0,poss:0}];
    this.cz=-1; this.ek=[]; if(this.o.cilgin){ const a=CIL.AD.map((_,i)=>i); let r=this.o.seed>>>0; for(let i=a.length-1;i>0;i--){ r=(r*1103515245+12345)>>>0; const j=(r>>>16)%(i+1); [a[i],a[j]]=[a[j],a[i]]; } this.srp=a; }
    this.say=this.f.map(()=>[0,0,0,0]); this.guz=[0,0]; // maç tablosu: oyuncu başına [gol, asist, blok, güçle katkı]; iki tarafın en güzel golü [puan, oyuncu, tür, metre]
    this.ball={}; this.ai=[null,null,null,null,null,null,null,null]; this.resetBall();
  }
  rnd(){ let t=this.rs=(this.rs+0x6D2B79F5)|0; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }
  emit(t,d={}){ if(!this.mute) this.ev.push(Object.assign({t,id:++this.evId},d)); }
  // Sürpriz: 0 üç top, 1 ay zıplaması, 2 dev kale, 3 kaygan zemin, 4 mini kale, 5 dev top, 6 zıp zıp top, 7 oynayan kale, 8 ışıklar söndü (yalnızca görüntü); -1 yok
  // --- Maç tablosu ve maçın adamı. Yalnızca sayar, oyuna etkisi yoktur ---
  // Her vuruşta: rakibin gol olacak topunu çevirdiyse blok; arkadaşının vuruşunun üstüne geldiyse asist adayı
  say1(p){ const b=this.ball; this.blok(p); if(b.hk!==p.i){ b.as=b.hk>=0&&(b.hk&1)===p.side&&this.t-b.hkt<4?b.hk:-1; b.hk=p.i; } b.hkt=this.t; b.bl=false; }
  blok(p){ const b=this.ball; if(this.remote||b.bl||!(b.hk>=0)||(b.hk&1)===p.side||this.state!=='play') return; const uz=q=>Math.abs(q.x-(q.side?W-GOAL_X:GOAL_X)); // kaleye yakın son adam, gerçekten girecek sert topu çevirdiyse
    if(uz(p)>BLOK.UZAK||this.t-(this.sb?this.sb[2]:-9)<BLOK.ARA||hyp(b.vx,b.vy)<BLOK.HIZ||this.f.some(q=>q!==p&&q.side===p.side&&!q.yok&&q.y>-60&&uz(q)<uz(p))||!this.girer(p)) return; b.bl=true; this.say[p.i][2]++; const g=p.buff||p.pwA<3?1:0; this.sb=[p.i,g,this.t]; this.say[p.i][3]+=g; this.emit('blok',{s:p.i}); }
  girer(p){ const b=this.ball,s=p.dir,L=p.side?W-GOAL_X:GOAL_X; let {x,y,vx,vy}=b; if(-vx*s<220) return false; const g=b.fx==='adres'?b.seed:b.fx?0:G_BALL,h=1/60; for(let i=0;i<110;i++){ vy+=g*h; x+=vx*h; y+=vy*h; if(y>-BR){ y=-BR; vy*=-this.sek; } if((x-L)*s<0) return y>-GOAL_H+BR&&y<=-GOAL_B; } return false; }
  sayGol(s,pi,kd){ const b=this.ball,A=this.say,k=this.sb; if(k&&(k[0]&1)!==s&&this.t-k[2]<1){ A[k[0]][2]--; A[k[0]][3]-=k[1]; } /* yine de girdiyse blok sayılmaz */ this.sb=null; A[pi][0]++; const as=b.hk===pi&&this.t-b.hkt<4?b.as:-1; if(as>=0&&as!==pi) A[as][1]++; b.hk=b.as=-1;
    for(const p of this.f) if(p.side===s&&p.used>0&&(p.pwA<5||(p.i===pi&&kd.h===p.def.power.k))) A[p.i][3]++;
    const r=(GUZ[kd.h]||(this.f[pi].def.power.k===kd.h||kd.h?3:0))+(kd.d||0)/100; if(!this.guz[s]||r>this.guz[s][0]) this.guz[s]=[r,pi,kd.h||'',kd.d||0]; }
  // Maçın adamı: golün, asistin, blokun ve iyi kullanılan gücün maçtaki payı ayrı ayrı tartılır (az sayı az sayılır), golcü olmak şart değildir. n: neden (0 gol, 1 asist, 2 blok, 3 güç)
  adam(){ const w=this.score[0]>this.score[1]?0:this.score[0]<this.score[1]?1:-1,T=[0,1,2,3].map(j=>this.say.reduce((a,v)=>a+v[j],2)); let en=null; const P=[],N=[]; this.f.forEach(p=>{ const k=this.say[p.i].map((v,j)=>Math.max(0,v)/T[j]*ADAM[j]),t=k.reduce((a,v)=>a+v,0)+(p.side===w?ADAM[4]:0),x=Math.max(...k); P.push(t); N.push(x>0?k.indexOf(x):4); if(!en||t>en.t+1e-9) en={i:p.i,t,n:N[p.i]}; }); en.P=P; en.N=N; return en; }
  // her sürpriz maçta bir kez gelir, hepsi bitince maç normal sürer
  sur(){ if(!this.o.cilgin||this.isGolden||this.state==='end') return -1; const t=this.played()-CIL.ILK; return t<0||t%CIL.SIK>=CIL.SURE?-1:this.srp[t/CIL.SIK|0]??-1; }
  kalan(){ return this.cz<0?0:CIL.SURE-(this.played()-CIL.ILK)%CIL.SIK; }
  get sek(){ return this.cz===6?CIL.ZIP:PHY.BOUNCE; }
  surpriz(){ const k=this.sur(),eh=GOAL_H; BR=k===5?CIL.TOPR:18; GOAL_B=k===7?CIL.KALK*(1-Math.cos((this.played()-CIL.ILK)%CIL.SIK*Math.PI*2/CIL.KALT))/2:0; GOAL_H=(k===2?DEV_H:k===4?Math.round(KALE_H()*CIL.MINI):KALE_H())+GOAL_B; if(k===this.cz) return; this.cz=k; if(this.remote) return;
    if(GOAL_H>eh) for(const b of [this.ball,...this.ek]) if(b.y<55-eh&&(b.x<GOAL_X+BR||b.x>W-GOAL_X-BR)){ const s=b.x<W/2?1:-1; b.x=s>0?GOAL_X+BR+4:W-GOAL_X-BR-4; b.vx=s*260; } // kale büyürken üstünde duran top gol olmasın
    if(k===0) this.ekle(); else this.ek=[]; if(k>=0) this.emit('surpriz',{k}); }
  yeniTop(x,y){ const b=this.ball; this.topKoy(); const n=this.ball; this.ball=b; n.x=n.ax=x; n.y=n.ay=y; return n; }
  ekle(){ const d=W*.17; this.ek=[this.yeniTop(W/2-d,-300),this.yeniTop(W/2+d,-300)]; }
  // Üç top varken herkes en yakınındaki topla oynar; tek topta hiçbir şey değişmez
  yakin(p,fn){ if(!this.ek.length) return fn(); let q=null,d=hyp(this.ball.x-p.x,this.ball.y-p.y+50); for(const e of this.ek){ const u=hyp(e.x-p.x,e.y-p.y+50); if(u<d){ d=u; q=e; } } return q?this.topla(q,fn):fn(); }
  topla(e,fn){ const b=this.ball,h=this.sh; this.ball=e; this.sh=e.sh; const r=fn(); e.sh=this.sh; this.ball=b; this.sh=h; return r; }
  resetBall(){ this.topKoy(); if(this.o.cilgin){ this.ek=[]; if(this.sur()===0) this.ekle(); } }
  topKoy(){ /* top tam ortaya dik düşer: santrada kimseye avantaj yok */ this.ball={x:W/2,y:PHY.DROP,vx:0,vy:PHY.DROP_V,spin:0,rot:0,fx:null,fxT:0,last:-1,lastT:9,still:0,touch:[9,9],owner:-1,pk:-1,pkT:9,seed:0,tgt:0,ax:W/2,ay:PHY.DROP,at:0,hit:-1,idle:0,pt:0,ps:-1,bar:0,hk:-1,hkt:0,as:-1,bl:false}; }
  // Başlama yerini değiştir: orada duran takım arkadaşıyla yerler değişir. Sıradaki santrada geçerli; santra bekleniyorsa hemen
  yerSec(p,k){ const X=YERX(); if(this.f.length<3||!(k>=0&&k<X.length)||p.yer===k) return false; const o=this.f.find(q=>q!==p&&q.side===p.side&&q.yer===k); if(o) this.yerKoy(o,p.yer); this.yerKoy(p,k); return true; }
  yerKoy(p,k){ p.yer=k; p.x0=YERX()[k]; if(this.state==='kick'&&!this.remote){ p.x=p.side?W-p.x0:p.x0; p.vx=0; } }
  foes(p){ return this.f.filter(q=>q.side!==p.side); }
  foe(p){ let b=null; for(const q of this.f) if(q.side!==p.side&&(!b||Math.abs(q.x-p.x)<Math.abs(b.x-p.x))) b=q; return b; } // en yakın rakip
  rush(){ return this.isGolden||(!this.o.goals&&this.time<=PHY.RUSH); }
  played(){ return this.o.goals?this.time:this.o.duration-this.time; } // geçen süre; gollü maçta saat ileri sayar
  done(){ return this.o.goals>0&&Math.max(...this.score)>=this.o.goals; }
  hitStop(r,v){ if(this.stopCd>0) return; this.stop=lerp(r[0],r[1],clamp(v/1300,0,1)); this.stopCd=this.stop+PHY.STOP_GAP; this.lastStop=this.stop; }

  update(dt){ // dt gerçek süre
    this.acc=(this.acc||0)+Math.min(dt,.05)*(this.slow>0?.42:1);
    this.slow=Math.max(0,this.slow-dt);
    while(this.acc>=STEP){ this.acc-=STEP; if(this.onStep) this.onStep(); const son=this.acc<STEP; if(son) this.adimBas(); this.step(STEP); if(son) this.adimSon(); }
  }
  // Ekran, son iki adımın arasını çizer (scene.js): hareket her ekranda düzgün akar. Yalnızca görüntü içindir, kurallara etkisi yoktur
  adimBas(){ const e=this.ara||(this.ara=new Float64Array(18)),n=this.f.length; /* 8 oyuncu + top */ for(let i=0;i<n;i++){ e[i*2]=this.f[i].x; e[i*2+1]=this.f[i].y; } e[16]=this.ball.x; e[17]=this.ball.y; for(const b of this.ek){ b.ex=b.x; b.ey=b.y; } }
  adimSon(){ const e=this.ara,n=this.f.length,k=(j,x,y)=>{ const a=e[j]-x,b=e[j+1]-y; if(Math.abs(a)+Math.abs(b)>60) e[j]=e[j+1]=0; else { e[j]=a; e[j+1]=b; } }; for(let i=0;i<n;i++) k(i*2,this.f[i].x,this.f[i].y); k(16,this.ball.x,this.ball.y); for(const b of this.ek){ b.ex-=b.x; b.ey-=b.y; if(!(Math.abs(b.ex)+Math.abs(b.ey)<60)) b.ex=b.ey=0; }
  }
  step(dt){
    if(this.o.cilgin) this.surpriz();
    this.t+=dt; this.n++; this.stopCd=Math.max(0,this.stopCd-dt);
    // hit-stop: dünya donar ama basılan tuşlar tampona girer, hiçbiri kaybolmaz
    if(this.stop>0){ this.stop=Math.max(0,this.stop-dt); for(const p of this.f) this.readKeys(p); return; }
    if(this.state==='kick'){ this.sT-=dt; if(this.sT<=0){ this.state='play'; this.emit('whistle'); } }
    else if(this.state==='goal'){ this.sT-=dt; if(this.sT<=0&&!this.remote){
        if(this.isGolden||this.done()) return this.finish(); if(!this.o.goals&&this.time<PHY.DEAD_TIME){ this.time=0; return this.buzzer(); }
        this.f.forEach(p=>p.reset()); this.wall=null; this.resetBall(); this.state='kick'; this.sT=PHY.KICK_TIME; this.emit('reset'); } }
    if(this.state==='end') return;
    if(this.state==='play'&&this.o.goals) this.time+=dt;
    else if(this.state==='play'){
      const b=Math.ceil(this.time); this.time-=dt; const n=Math.ceil(this.time);
      if(!this.isGolden){
        if(b!==n && n===PHY.RUSH) this.emit('rush');
        if(b!==n && n<=PHY.RUSH && n>0) this.emit('tick',{n});
      }
      if(this.time<=0){ this.time=0; if(!this.lastBall(dt)) return this.buzzer(this.late&&this.ball.touch[2-this.late]<.2); }
    }
    // Sıra her adımda değişir ve herkes önce koşar, sonra vurur: iki taraf da tam eşit
    const ord=this.n&1?this.f:[...this.f].reverse();
    for(const p of ord) if(this.ai[p.i]&&this.state==='play') this.yakin(p,()=>this.ai[p.i].think(this,p,dt));
    for(const p of ord) this.yakin(p,()=>this.movePlayer(p,dt));
    if(this.state==='play') for(const p of ord) if(this.late!==p.side+1) this.yakin(p,()=>this.tryHit(p)); // süreden sonra hücumcunun yeni vuruşu yok
    this.collidePlayers();
    if(this.state!=='kick'){ this.moveBall(dt); for(const e of this.ek){ this.yan=true; this.topla(e,()=>this.moveBall(dt)); this.yan=false; } }
    if(this.wall){ this.wall.t-=dt; if(this.wall.t<=0){ this.emit('wallEnd',{x:this.wall.x}); this.wall=null; } }
  }
  buzzer(sv){ // süre doldu: beraberlikte altın gol, yoksa maç biter
    if(this.remote) return; this.late=0;
    if(!this.isGolden&&this.o.golden&&this.score[0]===this.score[1]){ this.isGolden=true; this.time=PHY.GOLDEN; this.f.forEach(p=>p.reset(true)); this.wall=null; this.resetBall(); this.state='kick'; this.sT=1.4; this.emit('golden'); }
    else this.finish(sv); }
  // Basketboldaki gibi: süre dolduğunda top kaleye gidiyorsa pozisyon biter, girerse gol sayılır.
  // Topun kendi hâlinde girip girmeyeceği gerçek fizikle denenir; savunan topu çelince yeniden bakılır.
  lastBall(dt){
    if(!this.late&&this.ek.length){ const L=[this.ball,...this.ek]; this.ek=[]; for(const e of L){ if(e!==L[0]) this.sh=e.sh; this.ball=e; if(this.fate()>=0) break; } } // süre biterken yalnızca kaleye giden top kalır
    const b1=this.ball; if(!this.late){ const s=this.fate(); if(s<0) return false; this.late=s+1; this.lT=0; for(const p of this.f) if(p.side===s){ p.dash=0; if(p.buff==='sakla') p.buff=null; } this.slow=PHY.LATE_SLOW; this.emit('late',{s}); return true; }
    this.lT+=dt; const s=this.late-1; if(this.lT>3.5) return false;
    return (b1.touch[1-s]>dt*1.5&&this.n%12)||this.fate()===s;
  }
  fate(){ // oyuncular dokunmazsa top hangi tarafın golü olur (-1: gol olmaz)
    const q=this.gh||(this.gh=new Match(this.f[0].def,this.f[1].def,{goals:99,seed:1,mates:this.o.mates})); q.load(this.save()); q.cz=this.cz; q.late=0; q.mute=true; q.sh=null; q.state='play'; q.stop=0; const n=q.score[0]+q.score[1];
    q.ball.touch=[9,9]; q.ball.at=q.ball.idle=q.ball.bar=0; q.f.forEach(p=>{ p.y=-9999; p.buff=null; p.dash=0; });
    for(let i=0;i<300;i++){ if(q.wall&&(q.wall.t-=STEP)<=0) q.wall=null; q.moveBall(STEP); if(q.score[0]+q.score[1]>n) return q.lastGoal; if(q.ball.bar>1) return -1; } return -1; }
  finish(sv){ if(this.remote) return; this.state='end'; this.emit('end',{sv:!!sv}); }

  // Soğukkanlılık: rakip dibindeyken vuruş ne kadar dağılır. Skora ya da süreye göre kimseye avantaj verilmez.
  pressure(p){ const q=this.foe(p); return Math.abs(q.x-p.x)<170&&Math.abs(q.y-p.y)<150?-(100-p.st.soguk)/100*.3:0; }

  readKeys(p){ // yeni basışlar kısa süre bekler: erken basılan tuş ilk uygun anda çalışır
    const i=(this.state==='play'||this.state==='goal')&&p.stun<=0&&p.ice<=0?p.in:{};
    if(i.jump&&!p.prev.jump) p.jumpBuf=PHY.JUMP_BUFFER; if(i.foot&&!p.prev.foot) p.footBuf=PHY.HIT_BUFFER; if(i.head&&!p.prev.head) p.headBuf=PHY.HIT_BUFFER; if(i.power&&!p.prev.power) p.powBuf=PHY.HIT_BUFFER;
    for(const k of ['flat','lob']) if(i[k]&&!p.prev[k]){ p.shBuf=PHY.HIT_BUFFER; p.shLob=k==='lob'; }
    p.prev={jump:!!i.jump,foot:!!i.foot,head:!!i.head,power:!!i.power,flat:!!i.flat,lob:!!i.lob}; return i;
  }
  // Güç hazır mı? p.power 0-1 arası doluluk, 1 = hazır. Düzen: 0 üç hak, 1 süreli, 2 vurdukça dolan
  charge(p,dt){
    if(this.state!=='play') return; p.pcd=Math.max(0,p.pcd-dt); const was=p.power, mode=this.o.modes[p.i], M=PHY.PW_MAX;
    let f; if(p.used>=M||this.isGolden) f=0;
    else { const prog=mode===1?this.played()/(PHY.PW_EVERY*Math.min(1,(this.o.duration||60)/90)):mode===2?p.hits/PHY.PW_HITS:M; f=clamp(prog-p.used,0,1); f=Math.min(f,1-p.pcd/PHY.PW_WAIT); }
    p.power=f>=1?1:Math.min(.99,f); if(was<1&&p.power>=1) this.emit('ready',{s:p.i});
  }
  left(p){ return PHY.PW_MAX-p.used; }
  movePlayer(p,dt){
    const s=p.st, i=this.readKeys(p); i.x=i.x||0;
    p.stun=Math.max(0,p.stun-dt); p.ice=Math.max(0,p.ice-dt); p.rev=Math.max(0,p.rev-dt); p.ikna=Math.max(0,p.ikna-dt); p.dz=Math.max(0,p.dz-dt*PHY.KO_FADE); p.safe=Math.max(0,p.safe-dt); p.kCd-=dt; p.hCd-=dt; p.squash*=Math.pow(.0005,dt);
    if(this.o.powers) this.charge(p,dt);
    p.pwA=Math.min(9,p.pwA+dt); if(p.buff&&!p.topBekler){ p.buffT-=dt; if(p.buffT<=0) p.buff=null; } // Top Saklama topa değene kadar bekler, süresi o zaman başlar
    const tgt=PHY.BODY*(p.buff==='dozer'?PHY.PW.dozerZ:1); p.size+=(tgt-p.size)*Math.min(1,dt*9);
    // dayanıklılık
    const atom=p.buff==='atom', mv=Math.abs(i.x)>.1;
    if(atom) p.stam=Math.min(1,p.stam+dt);
    else if(mv&&this.state==='play') p.stam=Math.max(0,p.stam-dt*(.125-s.dayan*.00108));
    else p.stam=Math.min(1,p.stam+dt*(.1+s.dayan*.0012));
    const tired=p.stam<.3?lerp(.76,1,p.stam/.3):1;
    let mx=p.maxV*tired*(this.rush()?PHY.RUSH_SPEED:1)*(atom?PHY.PW.atomV:1)*(p.buff==='dozer'?PHY.PW.dozerV:p.buff==='turbo'?PHY.PW.turboV:p.buff==='sakla'&&!p.topBekler?PHY.PW.saklaV:p.buff==='hayalet'?PHY.PW.hayaletV:1), ac=p.acc*(p.ground?1:PHY.AIR_CONTROL)*(atom?PHY.PW.atomA:1);
    if(this.f.some(q=>q.side!==p.side&&q.buff==='atom')) mx*=PHY.PW.atomS; // Atom Hızı: rakip ağırlaşır
    if(p.ice>0) mx=0;
    const want=(p.rev>0?-i.x*PHY.PW.tersV:i.x)*mx;
    if(p.dash>0){ p.dash-=dt; p.vx=p.dir*1080; if(p.dash<=0){ p.vx*=.35; } }
    else if(mv||p.ground){ const d=want-p.vx, m=ac*dt*(p.ground&&Math.sign(d)!==Math.sign(p.vx)?1.5:1); p.vx+=clamp(d,-m,m)*(this.cz===3&&p.ground?CIL.KAYA:1); }
    // zıplama
    p.coyote=p.ground?PHY.COYOTE:p.coyote-dt;
    if(p.jumpBuf>0&&p.coyote>0&&p.ice<=0){ p.vy=-p.jumpV*(atom?1.12:1)*(.93+.07*tired)*(this.cz===1?CIL.AYZ:1); p.ground=false; p.rise=true; p.jumpBuf=0; p.coyote=0; p.squash=-.16; this.emit('jump',{s:p.i,x:p.x}); }
    p.jumpBuf-=dt; if(p.rise&&p.vy>=-430) p.rise=false;
    if(!i.jump&&p.rise){ p.rise=false; p.vy=-430-(-p.vy-430)*.55; } // kısa dokunuş = alçak zıplama
    // vuruş ve kafa: aynı anda yalnızca biri. İlk basılan başlar, öteki onun hamlesi bitmeden çalışmaz.
    const busy=t=>t>=0&&t<PHY.ONE_ACTION;
    // Yön tuşları düzeni: tek şut tuşu, top kafa hizasındaysa kafayla, değilse ayakla vurur. Aşırtma tuşu hep ayaktır. Vuruşlar joystick düzenindekilerle aynıdır.
    let hv=false; if(p.shBuf>0&&p.kCd<=0&&p.hCd<=0&&!busy(p.kT)&&!busy(p.hT)){ const b=this.ball,by=(b.y+b.vy*.04-p.y)/p.size,back=!p.ground&&p.y<-25&&i.x*(p.rev>0?-1:1)*p.dir<-.35; hv=p.shLob; p.shBuf=p.footBuf=p.headBuf=0; if(by<(hv?-80:-60)&&!back) p.headBuf=.01; else p.footBuf=.01; }
    if(p.footBuf>0&&p.kCd<=0&&!busy(p.hT)){ p.footBuf=p.headBuf=0; p.hT=-1; p.kT=0; p.kHit=false; p.pk=false; p.kCd=.34; { const by=(this.ball.y-p.y)/p.size; p.rv=!p.ground&&p.y<-25&&i.x*(p.rev>0?-1:1)*p.dir<-.35&&(by<-75||hyp(this.ball.x-p.x,by)>150); } p.kLow=(hv||!!i.down)&&!p.rv; this.emit('swing',{s:p.i}); } // havada geriye çekip Ayak = röveşata (önündeki alçak topa normal vole)
    if(p.headBuf>0&&p.hCd<=0&&!busy(p.kT)){ p.headBuf=p.footBuf=0; p.kT=-1; p.hT=0; p.hHit=false; p.pk=false; p.hCd=.34; p.hLow=hv||!!i.down; this.emit('swing',{s:p.i}); }
    if(this.o.powers&&p.powBuf>0&&p.power>=1&&p.ikna<=0&&this.state==='play'&&!this.late&&!p.yok&&!p.armed&&!p.topBekler){ p.powBuf=0; this.usePower(p); }
    p.footBuf-=dt; p.headBuf-=dt; p.powBuf-=dt; p.shBuf-=dt;
    if(p.kT>=0){ p.kT+=dt; if(p.kT>.26) p.kT=-1; }
    if(p.hT>=0){ p.hT+=dt; if(p.hT>.26) p.hT=-1; }
    // hareket
    p.vy+=G_PL*dt*(this.cz===1&&this.state!=='kick'?CIL.AYG:1); p.x+=p.vx*dt; p.y+=p.vy*dt;
    if(p.y>=0){ if(!p.ground&&p.vy>300){ p.squash=.2; this.emit('land',{s:p.i,x:p.x}); } p.y=0; p.vy=0; p.ground=true; } else p.ground=false;
    const lo=GOAL_X-8, hi=W-GOAL_X+8; if(p.x<lo){p.x=lo;p.vx=0;} if(p.x>hi){p.x=hi;p.vx=0;}
    p.run+=Math.abs(p.vx)*dt*.045;
    // kalede bekleme (yalnızca 2'ye 2): donmuş ya da baygınken sayaç durur; çıkınca ceza hemen biter, sayaç iki kat hızla geri iner
    if(this.f.length>2&&this.state==='play'&&p.ice<=0&&p.stun<=0){ const S=KALE.SURE,rk=this.f.some(q=>q.side!==p.side&&(p.side?W-q.x:q.x)<GOAL_X+KALE.EN+KALE.RAKIP); if(rk) p.bek=Math.max(0,Math.min(S,p.bek)-dt*2); else if(p.kalede) p.bek=Math.min(S,p.bek+dt); else if(p.bek>=S){ p.bek+=dt; if(p.bek>=S+KALE.DIS) p.bek=0; } else p.bek=Math.max(0,p.bek-dt*2); if(p.yok&&p.buff==='sakla'&&!p.topBekler) p.buff=null; }
  }

  collidePlayers(){ const f=this.f; for(let k=0;k<f.length;k+=2) this.collide(f[k],f[k+1]); // karşı karşıya duranlar, sonra öbür rakipler
    for(let k=0;k<f.length;k+=2) for(let n=1;n<f.length;n+=2) if(n!==k+1) this.collide(f[k],f[n]); } // takım arkadaşları birbirinin içinden geçer
  // Oyuncunun topun yüksekliğindeki yarı eni (top payıyla): iki rakip aradaki topu bundan fazla sıkıştıramaz
  half(p){ if(p.yok) return 0; const b=this.ball,z=p.size,c=(y,r)=>{ const d=b.y-y,R=r+BR; return Math.abs(d)<R?Math.sqrt(R*R-d*d):0; }; return Math.max(c(p.y-82*z,HEAD_R*z),(q=>q&&q+8*z*p.dir*Math.sign(b.x-p.x))(c(p.y-28*z,30*z))); }
  collide(a,b){
    if(a.buff==='hayalet'||b.buff==='hayalet') return; // Görünmezlik: hayalet gibi içinden geçer
    if(a.ikna>0||b.ikna>0) return; // Takıma Gel: yol verir
    const bl=this.ball,held=this.state==='play'&&!this.late&&!bl.fx&&!(bl.pt>0&&bl.ps!==9)&&a.dash<=0&&b.dash<=0&&!a.stun&&!b.stun&&(bl.x-a.x)*(bl.x-b.x)<0, ha=held&&this.half(a),hb=held&&this.half(b);
    const min=Math.max((a.size+b.size)*41,ha&&hb?ha+hb-2:0), dx=b.x-a.x, dy=Math.abs(a.y-b.y);
    if(Math.abs(dx)<min && dy<112*Math.max(a.size,b.size)){
      const ma=a.mass*(a.buff==='dozer'?6:1)*(a.dash>0?4:1), mb=b.mass*(b.buff==='dozer'?6:1)*(b.dash>0?4:1);
      const sgn=dx===0?(a.side?1:-1):Math.sign(dx), pen=(min-Math.abs(dx)), k=.35;
      a.x-=sgn*pen*k*mb/(ma+mb); b.x+=sgn*pen*k*ma/(ma+mb);
      const rel=(a.vx-b.vx)*sgn;
      if(rel>0){ const v=(a.vx*ma+b.vx*mb)/(ma+mb); a.vx=lerp(a.vx,v,.5); b.vx=lerp(b.vx,v,.5); if(rel>500) this.emit('bump',{x:(a.x+b.x)/2,y:-60}); }
      // üst üste binince kaysınlar
      if(dy>70){ const up=a.y<b.y?a:b; up.vx+=(up===a?-sgn:sgn)*26; }
      const lo=GOAL_X-8,hi=W-GOAL_X+8; a.x=clamp(a.x,lo,hi); b.x=clamp(b.x,lo,hi);
    }
  }

  // Balistik: verilen hızla hedefe giden açı
  aim(dx,dy,v,high,g=G_BALL){ const d=v**4-g*(g*dx*dx+2*dy*v*v); if(d<0) return Math.PI/4; return Math.atan((v*v+(high?1:-1)*Math.sqrt(d))/(g*dx)); }

  tryHit(p){
    if(p.yok) return;
    const b=this.ball, s=p.st, z=p.size;
    if(b.pt>0&&b.ps===p.i){ if(p.kT>=0&&!p.kHit&&p.kT<.13||p.hT>=0&&!p.hHit&&p.hT<.13) this.poke(p); return; } // içinden geçen topa vuramaz
    const own=(p.dir>0?p.x<W/2:p.x>W/2), reach=(own?s.savun*.1:s.surme*.1), win=.13+s.karar*.0009;
    // boy sınırı: ayak ayak hizasındaki, kafa kafa hizasındaki topa vurur.
    const by=(b.y-p.y)/z, bx=(b.x-p.x)*p.dir/z, headOk=by<PHY.HEAD_LOW&&(bx>-30||by<-120);
    if(p.kT>=0&&!p.kHit&&p.kT<(p.kLow?.24:win)){ // aşırtmada ayak topu biraz daha uzun bekler
      const zx=p.x+p.dir*36*z, zy=p.y-30*z, d=Math.min(hyp(b.x-zx,b.y-zy),p.rv?hyp(b.x-p.x,b.y-p.y+128*z):1e9); // röveşatada başının üstündeki topa da uzanır; şutun gücü normal voleyle aynı
      if(d<(44+reach)*z+BR){ p.kHit=true; this.strike(p,'foot',d<30*z+BR*.6); }
      else this.poke(p);
    }
    if(p.hT>=0&&!p.hHit&&p.hT<(p.hLow?.24:win)&&headOk){
      const [hx,hy]=p.hc(), d=Math.min(hyp(b.x-hx-p.dir*14,b.y-hy),hyp(b.x-p.x,b.y-p.y+82*z)-10*z); // tepedeki top da sayılır
      if(d<(HEAD_R+16+reach*.7)*z+BR){ p.hHit=true; this.strike(p,'head',d<30*z+BR*.6); }
    }
    if(p.hT>=0&&!p.hHit&&p.hT<win) this.poke(p);
  }
  poke(p){ // rakibe vurmak iter; üst üste vurmak bayıltır (iki taraf için aynı)
    if(p.pk||p.ikna>0) return; const q=this.f.filter(q=>q.side!==p.side&&(q.x-p.x)*p.dir>0&&Math.abs(q.x-p.x)<118*p.size&&Math.abs(q.y-p.y)<80&&q.buff!=='dozer').sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]; // en yakındaki
    if(q){ p.pk=true; q.vx+=p.dir*(130+p.st.guc*1.6)/q.mass; this.emit('bump',{x:q.x-p.dir*40,y:q.y-40});
      if(q.safe<=0&&q.stun<=0&&++q.dz>=PHY.KO_HITS){ q.dz=0; q.stun=PHY.KO_T; q.safe=PHY.KO_T+PHY.KO_SAFE; q.kT=q.hT=-1; q.dash=0; if(q.buff==='sakla'&&!q.topBekler) q.buff=null; this.emit('ko',{s:q.i,x:q.x,y:q.y-80}); } }
  }

  // Golün nasıl atıldığı (yalnızca yazı ve sevinç için; fiziği etkilemez)
  note(p,type,pw){ if(this.ball.hk!==p.i||type!=='foot'||pw!=='sakla') this.say1(p); const q=this.foe(p),b=this.ball; this.sh={s:p.i,q:q.i,type,near:Math.abs(q.x-p.x)<110,x:b.x,air:p.y<-100,rv:type==='foot'&&p.rv,t:this.t,pw:pw||(p.buff&&p.buff!=='atom'?p.buff:q.ice>0?'buz':q.rev>0?'ters':'')}; }
  kind(s,own){ const h=this.sh; if(own) return {}; const last=this.isGolden||(!this.o.goals&&this.time<=5); if(!h||(h.s&1)!==s||this.t-h.t>3.5) return last?{h:'son'}:{};
    const ok=!h.df&&!h.bn; // güzel gol: yere ve rakibe değmeden girdi
    const d=Math.round(Math.abs((s?GOAL_X:W-GOAL_X)-h.x)/(W-GOAL_X*2)*60); // saha 60 metre sayılır
    return {d,h:last?'son':h.pw?h.pw:d>=46&&!h.df?'uzak':h.post?'direk':!ok?'':h.rv?'rov':h.over?'asirt':h.air?'vole':h.type==='head'?'kafa':''}; }
  // Soğukkanlılık 90 ve üstü: rakibin dondurma, ters yön ve bayıltma gücü daha kısa sürer
  sog(p){ return p.def.s.soguk>=90?PHY.SOGUK:1; }
  // Takıma Gel: etkilenen rakip Anıl'ın takımındadır, vurduğu top kendi kalesine gider. Bekleyen özel vuruşu harcanmaz.
  iknaVur(p,type){
    const b=this.ball,o=this.f[p.ikS],gx=p.dir>0?GOAL_X:W-GOAL_X,dx=Math.max(60,Math.abs(gx-b.x)+20),v=p.shot;
    if(p.kT>=0) p.kHit=true; if(p.hT>=0) p.hHit=true; b.fx=null; b.fxT=0; this.note(o,type,'ikna');
    const a=clamp(this.aim(dx,GOAL_B+60+this.o.rnd()*80,v,false)+(this.o.rnd()-.5)*.1,-.45,1.05);
    b.vx=-p.dir*Math.cos(a)*v; b.vy=Math.min(-60,-Math.sin(a)*v); b.spin=-p.dir*6; b.pt=.3; b.ps=p.i; b.pk=o.i; b.pkT=0; b.last=b.hit=o.i; b.lastT=0; b.touch[o.side]=0;
    this.stats[o.side][type==='foot'?'shots':'heads']++; p.hits++; this.hitStop(PHY.STOP_HIT,v*.6); this.emit(type,{x:b.x,y:b.y,s:p.i,v});
  }
  strike(p,type,perfect){
    if(p.ikna>0) return this.iknaVur(p,type);
    const b=this.ball, s=p.st, c=this.pressure(p), rnd=()=>this.o.rnd()*2-1;
    const goalX=p.dir>0?W-GOAL_X:GOAL_X, dx=Math.max(60,Math.abs(goalX-b.x)+20);
    const inV=hyp(b.vx-p.vx,b.vy-p.vy); b.fx=null; b.fxT=0;
    if(p.kT>=0) p.kHit=true; if(p.hT>=0) p.hHit=true; // tek hamlede tek vuruş
    // Takım Oyunu (2'ye 2): son vuran arkadaşınsa ve araya rakip girmediyse vuruş sertleşir
    const pas=this.f.length>2&&b.pk>=0&&b.pk!==p.i&&(b.pk&1)===p.side&&b.pkT<PHY.PAS_T&&b.touch[1-p.side]>=b.pkT; b.pk=p.i; b.pkT=0;
    if(p.armed>0){ this.note(p,type,p.def.power.k); this.superShot(p); return; }
    this.note(p,type);
    const tired=p.stam<.3?.88:1, low=type==='foot'?p.kLow:p.hLow;
    // Kafa ve Ayak aynı vuruştur: aynı hız, aynı açı, aynı isabet. Açıyı yalnızca topun yüksekliği belirler.
    let v,a,spin,volley=false; const acc=clamp(s.bitir/100+c,.1,1), far=clamp(1.35-dx/850,.25,1), h=Math.max(0,-b.y-BR);
    if(low){ // aşırtma: Pas belirler
      // havadan: önündekinin üstünden aşıp kaleye inen kavis; hızı uzaklığa göre ayarlanır, isabeti Pas belirler
      const q=clamp(s.pas/100+c,.1,1), f=this.foe(p), near=(f.x-p.x)*p.dir>0&&Math.abs(f.x-p.x)<150, up=this.rnd()*80+45-h; a=Math.min(near?1.2:1.08,Math.atan(1480/dx));
      v=Math.min(p.shot*1.25,Math.sqrt(G_BALL*dx*dx/(2*Math.cos(a)**2*Math.max(40,dx*Math.tan(a)-up))))*1.02*(1+rnd()*(1-q)*.16); a+=rnd()*(1-q)*.12; spin=-3;
    } else {
      volley=!p.ground&&p.y<-18; v=p.shot*(volley?PHY.VOLLEY_V:1)*(p.buff==='atom'?PHY.PW.atomK:p.buff==='dozer'?PHY.PW.dozerK:1)*(perfect?1.12:1)*tired*(this.cz===5?CIL.TOPV:1)*(pas?1+PHY.TAKIM*(q=>q*(1+2*q)/3)(Math.max(0,p.def.s.takim-50)/48)+(p.def.s.takim>=95?PHY.TAKIM_EK:0):1);
      spin=v*.0075*(volley?PHY.VOLLEY_SPIN:1); const nat=PHY.FOOT_ANGLE+clamp(h/90,0,1)*.12-clamp((h-90)/140,0,1)*.5, ge=G_BALL+PHY.MAGNUS*spin*v*.8; /* üst falso topu aşağı büker; yüksek topa aşağı doğru vurulur */
      a=lerp(nat,this.aim(dx,GOAL_B+(GOAL_H-GOAL_B)*lerp(.3+.4*this.o.rnd(),this.o.rnd()<.6?.84:.3,acc*.8)-h,v,false,ge),acc*.55*far)+rnd()*(.06+(1-acc)*.34);
      a=clamp(a,-.45,1.05);
    }
    this.stats[p.side][type==='foot'?'shots':'heads']++;
    b.vx=p.dir*Math.cos(a)*v+(low?0:p.vx*.22); b.vy=-Math.sin(a)*v+(low?0:Math.min(0,p.vy*.12)); b.spin=p.dir*spin;
    if(b.y>-BR-2&&b.vy>-60) b.vy=-60;
    if(p.buff==='hayalet'){ b.pt=PHY.PW.hayaletS; b.ps=this.foe(p).i; } // şutu da önündeki rakibin içinden geçer
    b.last=b.hit=p.i; b.lastT=0; b.touch[p.side]=0;
    // çizgiden çıkarma = kurtarış
    if(Math.abs(b.x-(p.dir>0?GOAL_X:W-GOAL_X))<150) this.stats[p.side].saves++;
    p.hits++;
    this.hitStop(PHY.STOP_HIT,Math.max(inV,v*.6));
    this.emit(type,{x:b.x,y:b.y,s:p.i,v,perfect,volley,pas,rv:type==='foot'&&p.rv});
  }

  usePower(p){
    const k=p.def.power.k, q=this.foe(p); p.power=0; p.used++; p.pcd=PHY.PW_WAIT; p.pwA=0; this.stats[p.side].powers++;
    this.emit('power',{s:p.i,q:q.i,k,x:p.x,y:p.y-80});
    if(k==='atom'){ p.buff='atom'; p.buffT=PHY.PW.atomT; p.stam=1; }
    else if(k==='dozer'){ p.buff='dozer'; p.buffT=PHY.PW.dozerT; }
    else if(k==='ters') q.rev=PHY.PW.tersT*this.sog(q);
    else if(k==='ikna'){ q.ikna=PHY.PW.iknaT; q.ikS=p.i; q.dash=0; }
    else if(k==='turbo'){ p.dash=PHY.PW.turboD; p.buff='turbo'; p.buffT=PHY.PW.turboT; p.stam=1; }
    else if(k==='duvar'){ this.wall={side:p.side,x:p.side?W-GOAL_X-26:GOAL_X+26,t:PHY.PW.duvarT,h:GOAL_H-PHY.PW.duvarH,born:this.t}; }
    else if(k==='buz'){ q.ice=PHY.PW.buzT*this.sog(q); q.vx=0; q.dash=0; q.kT=q.hT=-1; if(q.buff==='sakla'&&!q.topBekler) q.buff=null; this.emit('ice',{x:q.x,y:q.y-60}); }
    else if(k==='hayalet'){ p.buff='hayalet'; p.buffT=PHY.PW.hayaletT; }
    else if(k==='sakla'){ p.buff='sakla'; p.buffT=99; /* topa değene kadar bekler */ }
    else p.armed=1; // vuruşa kadar bekler
  }
  superShot(p){
    const b=this.ball,k=p.def.power.k,goalX=p.dir>0?W-GOAL_X:GOAL_X,mk=this.cz===4?.7:1; /* mini kalede de içeriyi hedefler */ p.armed=0; b.fx=k; b.fxT=0; b.owner=p.i; b.last=b.hit=p.i; b.lastT=0; b.touch[p.side]=0; b.spin=p.dir*30;
    this.stats[p.side].shots++;
    if(k==='panzer'){ if(b.y>-40) b.y=-40; const a=Math.atan2(-(45+this.rnd()*85)*mk-GOAL_B-b.y,Math.abs(goalX-b.x)+20); b.vx=p.dir*Math.cos(a)*PHY.PW.panzerV; b.vy=Math.sin(a)*PHY.PW.panzerV; b.spin=0; b.seed=0; } // dümdüz, her zaman kalenin içine
    else if(k==='fuze'){ b.pt=PHY.PW.fuzeG; b.ps=this.foe(p).i; /* önündeki ilk rakibi geçer */ b.vx=p.dir*620; b.vy=-420; b.seed=this.o.rnd()*6; b.tgt=this.o.rnd()<PHY.PW.fuzeA?-(55+this.o.rnd()*70)*mk-GOAL_B:-250-this.o.rnd()*90; }
    else if(k==='adres'){ b.pt=PHY.PW.adresP; b.ps=this.foe(p).i; // önündeki rakibi geçen sert frikik: rakibin üstünden aşar, üst falsoyla kalenin içine çakılır. b.seed: kendi yerçekimi
      const dx=Math.max(90,Math.abs(goalX-b.x)+26), T=PHY.PW.adresT+dx/2600, y1=-(50+this.rnd()*70)*mk-GOAL_B; b.seed=8*PHY.PW.adresH/(T*T); b.vx=p.dir*dx/T; b.vy=(y1-b.y-.5*b.seed*T*T)/T; }
    this.hitStop([.06,.06],1); this.emit('super',{s:p.i,k,x:b.x,y:b.y});
  }

  bounce(cx,cy,r,p,head){ // topu daireden sek
    const b=this.ball; let nx=b.x-cx, ny=b.y-cy, d=hyp(nx,ny); if(d>=r+BR||d===0) return false;
    nx/=d; ny/=d; b.x=cx+nx*(r+BR); b.y=cy+ny*(r+BR);
    const rvx=b.vx-p.vx, rvy=b.vy-p.vy, vn=rvx*nx+rvy*ny; if(vn>=0) return true;
    this.blok(p);
    if(this.sh){ if((this.sh.s&1)===p.side) this.sh=null; else this.sh.df=true; } // gövdeden dönen top artık o vuruş sayılmaz
    const inc=-vn, own=(p.dir>0?p.x<W/2:p.x>W/2);
    if(b.fx&&(b.owner&1)!==p.side){ // özel vuruşu gövdeyle karşılamak
      if(b.fx==='panzer'){ p.vx+=Math.sign(b.vx)*620/p.mass*.9; p.vy=-260; p.ground=false; p.stun=PHY.PW.panzerS*this.sog(p); p.kT=p.hT=-1; p.dash=0; if(p.buff==='sakla'&&!p.topBekler) p.buff=null; b.pt=.3; b.ps=p.i; if(this.f.length>2&&!b.seed){ b.seed=1; b.vx*=.9; } /* takım maçında ilk rakibi devirip ikinciye gider */ else { b.vx*=PHY.PW.panzerB; b.vy=-150; b.fx=null; } /* gülle rakibi bayıltır, top yavaşlayıp önüne düşer */ this.emit('bigbump',{x:b.x,y:b.y}); return true; }
      b.fx=null; this.stats[p.side].saves++; this.emit('block',{x:b.x,y:b.y});
    } else if(b.fx) b.fx=null;
    // İlk Kontrol: sekmeyi yumuşatır; Savunma: kendi yarı sahasında sert topu söndürür
    let e=lerp(.86,.42,p.st.kontrol/100); if(own&&inc>600) e*=lerp(1,.7,p.st.savun/100);
    if(inc>520){ e*=520/inc; p.vx-=nx*(inc-520)*.35/p.mass; } // sert topu gövde yutar, oyuncu geri itilir
    b.vx-=(1+e)*vn*nx; b.vy-=(1+e)*vn*ny;
    // gövdeden dönen top saha boyu geri gitmez: rakibe doğru en çok BODY_FWD, kendi kaleye doğru en çok BODY_BACK
    { const f=b.vx*p.dir, hi=PHY.BODY_FWD+Math.max(0,p.vx*p.dir); b.vx=p.dir*clamp(f,-PHY.BODY_BACK,hi); }
    // tepeye düşen top kafada seker; oyuncu koşarken top onunla gelir, dururken yavaşça öne kayar
    if(head&&ny<-.45){ b.vy=Math.min(b.vy,-clamp(inc*.8,...PHY.HEAD_POP)); b.vx=lerp(b.vx,p.vx,PHY.HEAD_CARRY)+p.dir*12; }
    b.spin=b.vx*.012;
    if(inc>140){ this.emit('touch',{x:b.x,y:b.y,v:inc}); if(inc>780&&own&&(b.last<0||(b.last&1)!==p.side)) this.stats[p.side].saves++; }
    b.last=p.i; b.lastT=0; b.touch[p.side]=0; return true;
  }

  moveBall(dt){
    const b=this.ball; b.pt=Math.max(0,b.pt-dt); b.pkT+=dt; b.lastT+=dt; b.fxT+=dt; b.touch[0]+=dt; b.touch[1]+=dt;
    if(this.state==='play'&&!this.yan) this.stats[b.x<W/2?0:1].poss+=dt;
    let g=G_BALL;
    if(b.fx){
      const o=this.f[b.owner], gx=o.dir>0?W-GOAL_X+10:GOAL_X-10;
      if(b.fx==='panzer') g=0; else if(b.fx==='adres') g=b.seed;
      else if(b.fx==='fuze'){ g=0; const fv=PHY.PW.fuzeV; const tx=gx-b.x,ty=b.tgt-b.y,d=hyp(tx,ty)||1,w=clamp(b.fxT/1.1,0,1),k=1-Math.pow(.01,dt);
        const a=Math.atan2(ty,tx)+Math.sin(b.fxT*9+b.seed)*PHY.PW.fuzeZ*(1-w); b.vx=lerp(b.vx,Math.cos(a)*lerp(620,1050,w)*fv,k); b.vy=lerp(b.vy,Math.sin(a)*lerp(620,1050,w)*fv,k); if(b.fxT>2.4) b.fx=null; }
      if(b.fxT>3) b.fx=null;
    }
    // Magnus: dönen top, dönüş yönüne doğru kıvrılır
    if(!b.fx&&b.y<-BR-1){ const k=PHY.MAGNUS*b.spin*dt,vx=b.vx; b.vx-=k*b.vy; b.vy+=k*vx; }
    b.vy+=g*dt; const dr=b.fx==='panzer'||b.fx==='adres'?1:Math.pow(PHY.AIR_DRAG,dt); b.vx*=dr;
    const sp=hyp(b.vx,b.vy); if(sp>PHY.MAX_BALL&&b.fx!=='adres'){ b.vx*=PHY.MAX_BALL/sp; b.vy*=PHY.MAX_BALL/sp; }
    b.x+=b.vx*dt; b.y+=b.vy*dt; b.rot+=b.spin*dt; b.spin*=Math.pow(PHY.SPIN_KEEP,dt);
    { const h=this.sh; if(h&&!h.cross){ const q=this.f[h.q],r=h.s&1?-1:1; if((q.x-h.x)*r<=0) h.cross=1; else if((b.x-q.x)*r>0){ h.cross=1; h.over=h.near&&b.y<q.y-150*q.size; } } } // rakibin üstünden mi geçti
    // zemin
    if(b.y>-BR){ b.y=-BR; if(b.vy>90){ if(this.sh) this.sh.bn=true; this.emit('bounce',{x:b.x,v:b.vy}); if(b.fx!=='fuze'&&b.fx!=='panzer') b.fx=null; const j=clamp((b.spin*BR-b.vx)*.375,-PHY.GRIP*1.7*b.vy,PHY.GRIP*1.7*b.vy); b.vx+=j; b.spin-=j/(.6*BR); b.vy*=-this.sek; } else { b.vy=0; b.vx*=Math.pow(this.cz===3?CIL.KAYT:PHY.GRASS,dt); b.spin+=(b.vx/BR-b.spin)*Math.min(1,dt*14); } }
    if(b.y<CEIL+BR){ b.y=CEIL+BR; b.vy=Math.abs(b.vy)*.5; }
    // kaleler: üst direk düz
    const po=this.cz===6?CIL.ZIPD:PHY.POST,wl=this.cz===6?CIL.ZIPD:PHY.WALL; for(const sd of [0,1]){
      const px=sd?W-GOAL_X:GOAL_X, out=sd?W:0, m=sd?-1:1;
      const ax=out,ay=-GOAL_H,bx=px,by=-GOAL_H; const abx=bx-ax,aby=by-ay;
      const t=clamp(((b.x-ax)*abx+(b.y-ay)*aby)/(abx*abx+aby*aby),0,1), cx=ax+abx*t, cy=ay+aby*t;
      let nx=b.x-cx, ny=b.y-cy, d=hyp(nx,ny); const R=BR+7;
      if(d<R&&d>0){ nx/=d; ny/=d; b.x=cx+nx*R; b.y=cy+ny*R; const vn=b.vx*nx+b.vy*ny; if(vn<0){ if(this.sh&&(this.sh.s&1)===(sd?0:1)) this.sh.post=true; if(vn<-160) this.emit('post',{x:b.x,y:b.y,v:-vn,sp:Math.hypot(b.vx,b.vy)}); b.vx-=(1+po)*vn*nx; b.vy-=(1+po)*vn*ny; const tv=-b.vx*ny+b.vy*nx,jt=clamp((-b.spin*BR-tv)*.2,.25*vn,-.25*vn); b.vx-=ny*jt; b.vy+=nx*jt; b.spin-=jt/(.6*BR); if(b.fx) b.fx=null; } }
      if(GOAL_B>0){ const ic=(b.x-px)*m; // Oynayan Kale: kalenin altındaki kaide topu geri çevirir
        if(this.state==='play'){ const cy=clamp(b.y,-GOAL_B,0); let ux=b.x-px,uy=b.y-cy,u=hyp(ux,uy); if(ic<=0&&uy===0&&ic>-GOAL_X){ ux=m; u=1; b.x=px; } if(u>0&&u<BR+3||(ux===m&&u===1)){ ux/=u; uy/=u; b.x=px+ux*(BR+3); b.y=cy+uy*(BR+3); const vn=b.vx*ux+b.vy*uy; if(vn<0){ if(vn<-160) this.emit('post',{x:b.x,y:b.y,v:-vn,sp:hyp(b.vx,b.vy)}); b.vx-=(1+po)*vn*ux; b.vy-=(1+po)*vn*uy; if(b.fx) b.fx=null; } } }
        else if(ic<0&&b.y>-GOAL_B-BR){ b.y=-GOAL_B-BR; b.vy=Math.min(0,b.vy); } } // gol olan top kaidenin üstünde durur
      if(this.state==='play'&&b.y>-GOAL_H&&(!GOAL_B||b.y<-GOAL_B)&&(sd?b.x>px+BR*.7:b.x<px-BR*.7)) this.goal(sd?0:1);
    }
    const low=b.y>-GOAL_H-20, inset=low&&this.state==='goal'?16:0;
    if(b.x<BR+inset){ b.x=BR+inset; b.vx=Math.abs(b.vx)*(inset?.1:wl); if(b.fx) b.fx=null; }
    if(b.x>W-BR-inset){ b.x=W-BR-inset; b.vx=-Math.abs(b.vx)*(inset?.1:wl); if(b.fx) b.fx=null; }
    if(!low&&(b.x<GOAL_X||b.x>W-GOAL_X)&&Math.abs(b.vx)<60) b.vx+=(b.x<W/2?1:-1)*500*dt; // kale üstünde kalmasın
    if(this.state==='play'&&b.y<-GOAL_H&&(b.x<GOAL_X+10||b.x>W-GOAL_X-10)){ b.bar+=dt; if(b.bar>1.5){ b.bar=0; b.fx=null; b.vx=(b.x<W/2?1:-1)*320; b.vy=-420; b.spin=0; b.pt=.35; b.ps=9; this.emit('free',{x:b.x,y:b.y}); } } else b.bar=0;
    // beton duvar
    if(this.wall&&b.y>-this.wall.h&&Math.abs(b.x-this.wall.x)<BR+18){ const m=this.wall.side?-1:1; if((b.x-this.wall.x)*m>-14){ b.x=this.wall.x+m*(BR+18); if(b.vx*m<0){ { const o=this.f.find(p=>p.side===this.wall.side&&p.def.power.k==='duvar'); if(o) this.blok(o); } this.emit('wallHit',{x:b.x,y:b.y}); b.vx=Math.abs(b.vx)*m*.62; b.fx=null; } } }
    if(this.state!=='play') return;
    // Top Saklama: yakındaki top ayağa yapışır; vurunca, süre bitince ya da rakip vurunca ayrılır
    for(const p of this.f) if(p.buff==='sakla'&&p.ice<=0&&p.stun<=0&&!p.yok){ const fresh=b.last===p.i&&b.lastT<.35&&(p.kHit||p.hHit)&&(p.kT>=0||p.hT>=0)||b.fx||(b.last!==p.i&&b.lastT<.35&&b.hit===b.last);
      if(!fresh&&hyp(b.x-p.x,b.y-p.y+40)<95){ p.buffT=Math.min(p.buffT,PHY.PW.saklaT); const k=1-Math.pow(1e-6,dt); b.x=lerp(b.x,clamp(p.x+p.dir*46,BR,W-BR),k); b.y=lerp(b.y,Math.min(-BR,p.y-BR-4),k); b.vx=p.vx; b.vy=p.vy; b.spin=p.vx/BR; b.last=p.i; b.lastT=.4; this.note(p,'foot','sakla'); b.touch[p.side]=0; return; } }
    // oyuncularla temas
    for(const p of this.f){
      if(p.yok) continue; // kalede bekleyenin içinden top geçer
      if(p.ikna>0&&p.ice<=0&&p.stun<=0&&b.pt<=0&&!(b.last>=0&&(b.last&1)!==p.side&&b.lastT<.6)&&this.state==='play'&&!this.late&&hyp(b.x-p.x,b.y-p.y+60)<85){ // Takıma Gel: top değince kendi kalesine vurur
        if(p.kT<0&&p.hT<0){ if(b.y<p.y-60) p.hT=0; else p.kT=0; p.kLow=p.hLow=p.rv=false; p.kCd=p.hCd=.34; } this.iknaVur(p,b.y<p.y-60?'head':'foot'); continue; }
      if(p.ikna>0&&b.last>=0&&(b.last&1)!==p.side) continue; // Takıma Gel: Anıl'ın tarafının topunu kesmez
      const z=p.size;
      if(p.dash>0){ const rel=(b.x-p.x)*p.dir; if(rel>-45*z&&rel<150*z&&b.y>p.y-190*z){ // Tam Gaz: topu ayağına yapıştırıp sürükler, sonunda kaleye alçak vurur
          b.x=clamp(p.x+p.dir*66*z,BR,W-BR);
          { const w=this.wall; if(w&&w.side!==p.side&&(b.x-w.x)*p.dir>-(BR+18)){ b.x=w.x-p.dir*(BR+18); b.y=Math.min(b.y,-BR); b.vx=-p.dir*400; b.vy=-160; b.fx=null; b.last=b.hit=p.i; b.lastT=0; p.dash=0; p.vx*=.3; this.emit('wallHit',{x:b.x,y:b.y}); continue; } } // duvar Tam Gaz'ı da durdurur
           b.y+=(-46-b.y)*Math.min(1,dt*20); b.vx=p.dir*1080; b.vy=0; b.fx=null; b.last=b.hit=p.i; b.lastT=0; b.touch[p.side]=0;
          if(p.dash<.05){ this.note(p,'foot','turbo'); const v=PHY.PW.turboS,a=clamp(this.rnd()*.06-.03+this.aim(Math.max(60,Math.abs((p.dir>0?W-GOAL_X:GOAL_X)-b.x)+20),GOAL_B+70+this.rnd()*70,v,false),.02,.7); b.vx=p.dir*Math.cos(a)*v; b.vy=-Math.sin(a)*v; b.spin=p.dir*8; b.pt=PHY.PW.turboP; b.ps=this.foe(p).i; /* sondaki şut önündeki rakibi geçer */ this.stats[p.side].shots++; this.emit('foot',{x:b.x,y:b.y,s:p.i,v,perfect:true}); p.dash=0; p.vx*=.3; } }
        continue; }
      if(this.late===p.side+1) continue; // süreden sonra hücumcu topa etki edemez, top içinden geçer
      if(b.pt>0&&(b.ps===p.i||(b.ps===9&&b.y>p.y-98*z))) { if(b.ps===9&&Math.abs(b.x-p.x)<34*z){ const d=b.x<p.x?-1:1; b.x=p.x+d*34*z; if(b.vx*d<p.vx*d) b.vx=p.vx; } continue; } // ps 9: sıkışan top iki oyuncunun arasından yukarı sıyrılır, içlerinden öbür yana geçemez
      if(b.owner===p.i&&b.fx&&b.fxT<.25) continue;
      if(b.last>=0&&b.last!==p.i&&(b.last&1)===p.side&&(b.fx||(b.hit===b.last&&b.lastT<.5))) continue; // arkadaşının şutu gövdene takılmaz
      if(b.last===p.i&&(p.kT>=0||p.hT>=0)&&(b.lastT<.05||(p.kT>=0?p.kHit:p.hHit))) continue; // vurduğu top kendi gövdesine takılmaz
      const [hx,hy]=p.hc(); if(p.stun<=0||b.fx==='panzer') this.bounce(hx,hy,HEAD_R*z,p,true); // baygın oyuncu yerde yatar, top üstünden geçer
      // gövde/ayak: Top Sürme topu yakında tutar
      const fx=p.x+p.dir*8*z, fy=p.y-28*z, R=30*z;
      const bx0=b.vx; if(this.bounce(fx,fy,R,p)&&p.ground&&b.y>-60&&Math.sign(p.vx)===p.dir&&(b.x-p.x)*p.dir>0){ const kp=lerp(1.5,1.12,p.st.surme/100); b.vx=clamp(b.vx,-9999,9999); if(Math.abs(b.vx)>Math.abs(p.vx)*kp&&Math.abs(bx0)<600) b.vx=p.vx*kp; }
    }
    if(b.y>-BR) b.y=-BR; // gövdeler topu zemine gömmesin
    // sıkışma: iki oyuncu arasında kalan top yukarı fırlar
    if(b.touch[0]<.06&&b.touch[1]<.06&&Math.abs(b.vx)<260){ b.still+=dt; if(b.still>PHY.STUCK_PRESS){ b.vy=-660; b.pt=.22; b.ps=9; { const n=this.f.filter(p=>Math.abs(p.x-b.x)<110*p.size&&p.y>-90); b.vx=n.length?n.reduce((t,p)=>t+p.vx,0)/n.length:0; } /* dik çıkar, kimsenin içinden geçmez */ b.still=0; this.emit('free',{x:b.x,y:b.y}); } } else b.still=Math.max(0,b.still-dt*.5);
    // köşede, kale üstünde ya da kalabalıkta yerinden oynamayan topu ortaya it
    if(hyp(b.x-b.ax,b.y-b.ay)>PHY.STUCK_R){ b.ax=b.x; b.ay=b.y; b.at=b.idle=0; }
    else { const near=this.f.filter(p=>hyp(p.x-b.x,p.y-60-b.y)<140).length, edge=b.x<GOAL_X+80||b.x>W-GOAL_X-80;
      if(near>=2||(edge&&(near||b.y<-GOAL_H))) b.at+=dt; b.idle+=dt; if(b.at>PHY.STUCK_TIME||b.idle>PHY.IDLE_TIME){ b.at=b.idle=0; b.fx=null; b.vx=(b.x<W/2?1:-1)*(170+this.rnd()*80); b.vy=-720; b.pt=.2; b.ps=9; this.emit('free',{x:b.x,y:b.y}); } }
  }
  goal(s){
    if(this.remote) return; // misafir tarafında golü yalnızca oda sahibi verir
    this.late=0; this.score[s]++; this.lastGoal=s; const bl=this.ball,own=bl.hit>=0&&bl.last>=0&&(bl.hit&1)===1-s&&(bl.last&1)===1-s,pi=this.sh&&(this.sh.s&1)===s?this.sh.s:bl.hit>=0&&(bl.hit&1)===s?bl.hit:s; this.state='goal'; const kd=this.kind(s,own); this.sayGol(s,pi,kd); this.sT=FINE.has(kd.h)?PHY.GOAL_TIME:PHY.GOAL_SHORT; this.ball.vx*=.35; this.ball.vy*=.5; this.ball.fx=null; this.slow=.35;
    this.f.forEach(p=>{ if(p.side!==s&&p.pwA<PHY.PW_IADE&&!p.armed&&!p.topBekler){ p.used--; p.pcd=0; this.stats[p.side].powers--; } p.pwA=9; p.dash=0; } /* gücü açar açmaz gol yiyenin hakkı geri gelir */); this.emit('goal',{s,p:pi,own,...kd,i:this.score[0]+this.score[1],x:this.ball.x,y:this.ball.y});
  }
  // Çevrim içi oyun: bütün durum küçük bir diziye sığar
  save(){
    const R=v=>typeof v==='number'?Math.round(v*1000)/1000:v, b=this.ball;
    return {n:this.n,st:this.state,sT:R(this.sT),tm:R(this.time),sc:this.score,g:this.isGolden?1:0,rs:this.rs,hs:[R(this.stop),R(this.stopCd)],sl:R(this.slow),lg:this.lastGoal??0,lt:[this.late,R(this.lT)],
      w:this.wall?[this.wall.side,R(this.wall.t)]:0, b:BK.map(k=>R(b[k])), bt:b.touch.map(R),
      f:this.f.map(p=>[FK.map(k=>typeof p[k]==='boolean'?+p[k]:R(p[k])),p.buff||0,packIn(p.in),packIn(p.prev)]),
      oy:this.say, gz:this.guz, ...(this.ek.length?{ek:this.ek.map(e=>[BK.map(k=>R(e[k])),e.touch.map(R)])}:0), s:this.stats.map(o=>[o.shots,o.heads,o.powers,o.saves,Math.round(o.poss)])};
  }
  load(d){
    this.n=d.n; this.state=d.st; this.sT=d.sT; this.time=d.tm; this.score=d.sc.slice(); this.isGolden=!!d.g; this.rs=d.rs; [this.stop,this.stopCd]=d.hs; this.slow=d.sl; this.lastGoal=d.lg; [this.late,this.lT]=d.lt||[0,0];
    if(d.w){ const sd=d.w[0]; this.wall={side:sd,x:sd?W-GOAL_X-26:GOAL_X+26,t:d.w[1],h:GOAL_H-PHY.PW.duvarH,born:this.wall?this.wall.born:this.t}; } else this.wall=null;
    BK.forEach((k,i)=>this.ball[k]=d.b[i]===undefined?9:d.b[i]); this.ball.touch=d.bt.slice(); { const E=d.ek||[]; if(this.ek.length!==E.length) this.ek=E.map(()=>({})); E.forEach((a,j)=>{ const e=this.ek[j]; BK.forEach((k,i)=>e[k]=a[0][i]); e.touch=a[1].slice(); }); }
    d.f.forEach((a,s)=>{ const p=this.f[s]; FK.forEach((k,i)=>p[k]=FB.has(k)?!!a[0][i]:a[0][i]||0); p.buff=a[1]||null; p.in=unpackIn(a[2]); p.prev=unpackIn(a[3]); });
    if(d.oy){ this.say=d.oy.map(a=>a.slice()); this.guz=d.gz; } this.stats=d.s.map(a=>({shots:a[0],heads:a[1],powers:a[2],saves:a[3],poss:a[4]}));
  }
  // Oyun Görüşü: topun gideceği yolu öngörür
  predict(T,n){ const b=this.ball,o=[]; let x=b.x,y=b.y,vx=b.vx,vy=b.vy,sp=b.fx?0:b.spin; const dt=T/n,wl=this.cz===6?CIL.ZIPD:PHY.WALL; for(let i=0;i<n;i++){ const k=PHY.MAGNUS*sp*dt,v0=vx; vx-=k*vy; vy+=k*v0+G_BALL*dt; x+=vx*dt; y+=vy*dt; if(y>-BR){y=-BR;vy*=-this.sek;sp=vx/BR;} if(x<BR||x>W-BR) vx*=-wl; if(y<CEIL+BR){y=CEIL+BR;vy=Math.abs(vy)*.5;} o.push([x,y]); } return o; }
}

// Yapay zekâ. Üç davranış arasında geçer:
//  savun = topla kendi kalesi arasına gir, hucum = topun arkasına geçip vur, hava = yüksek topa zamanlı zıpla.
// Oyun Görüşü topun yolunu ne kadar doğru okuduğunu, Soğukkanlılık baskı altında dağılıp dağılmadığını belirler.
class Brain{
  constructor(level){ this.l=level; this.t=0; this.x=0; this.mode='hucum'; this.react=[.38,.2,.07][level]; this.miss=[.66,.32,.04][level]; this.spd=[.58,.86,1][level]; this.jT=0; this.wait=-1; this.panic=0; }
  think(m,p,dt){
    const r=m.o.rnd, i=p.in; this.t-=dt; i.foot=i.head=i.power=false; if(this.jT>0){ this.jT-=dt; i.jump=this.jT>0; }
    if(this.wait>=0){ this.wait-=dt; if(this.wait<0) this.jump(i,.34); } // zamanı gelmiş hava topu
    if(p.rev<=0) this.rk=0; else { this.rk=(this.rk||0)+dt; } // yönler ters: önce şaşırır, sonra alışır ama ara sıra yine karıştırır

    const flip=()=>p.rev>0&&this.rk>[1.6,.9,.6][this.l]&&!this.slip?-1:1;
    if(this.t>0){ i.x=this.x*flip(); return; }
    this.slip=r()<[.45,.3,.2][this.l];
    const b=m.ball,fo=m.foes(p),fv=fo.filter(f=>f.buff!=='hayalet'),q=(fv.length?fv:fo).reduce((a,c)=>Math.abs(c.x-b.x)<Math.abs(a.x-b.x)?c:a),d=p.dir,L=x=>d>0?x:W-x,s=p.akil||(p.akil={...p.st,...Object.fromEntries(['gorus','karar','soguk'].map(k=>[k,yakin(p.def.s[k],DENGE.AKIL,DENGE.BOT)]))}); /* zekâ farkı yok denecek kadar az */ // kendi kalesi hep solda gibi düşün
    if(q.buff!=='hayalet'||this.lq===undefined) this.lq=L(q.x); // görünmeyen rakibi en son gördüğü yerde sanır
    const bx=L(b.x),px=L(p.x),qx=this.lq,bv=b.vx*d;
    if((this.eT=(this.eT||0)-this.react)<=0){ this.eT=.45+r()*.4; this.e=r()*2-1; } // yanlış okuma bir süre devam eder
    // baskı: top kaleme yakın ve geliyor, ya da son saniyeler
    const danger=clamp((W*.55-bx)/(W*.4),0,1)*(bv<-150||qx<bx+110?1:.35)+(m.rush()?.3:0);
    this.panic=clamp(danger,0,1)*(1-s.soguk/100)*[1.5,1,.6][this.l];
    this.t=this.react*(1.25-s.karar/250)*(1.35-s.gorus/200)*(1+this.panic)*(.8+r()*.4); i.down=false;
    const err=((1-s.gorus/112)*[300,200,90][this.l]+this.panic*90)*this.e;
    const path=m.predict(1.2,24), soon=path[3], at=k=>[L(path[k][0])+err*(k/18+.35),path[k][1]];
    const see=clamp(Math.round(3+s.gorus/5.2),6,23); // Oyun Görüşü: yolu ne kadar ileriye okuyabildiği
    let land=path.findIndex(a=>a[1]>-70); if(land<0||land>see) land=see;
    const lx=at(land)[0], sx=L(soon[0])+err*.8, high=b.y<-190||soon[1]<-190;
    const behind=bx<px-6, qBall=Math.abs(qx-bx)<150&&Math.abs(qx-bx)<Math.abs(px-bx);
    // hava topu: tepe noktası topla buluşacak zıplamayı ara
    let air=-1; if(p.ground&&this.wait<0) for(let k=1;k<Math.min(18,see);k++){ const [X,Y]=at(k),T=(k+1)*.05,H=-Y-96*p.size; if(X>W*.6||H<20||H>p.jumpV**2/(2*PHY.G_PLAYER)-6) continue; const up=(p.jumpV-Math.sqrt(p.jumpV**2-2*PHY.G_PLAYER*H))/PHY.G_PLAYER; if(T<up) continue; if(Math.abs(X-30-px)<p.maxV*this.spd*T*.8+34){ air=k; this.up=T-up; this.ax=X-30; break; } }
    const threat=behind||(bx<W*.5&&(bv<-260||qBall))||(bv<-430&&bx>px+90)||(bx>W*.55&&qBall);
    this.mode=air>=0&&r()>this.miss*.7?'hava':threat?'savun':'hucum';
    let tx;
    if(this.mode==='hava'){ tx=this.ax; const late=[.14,.06,.015][this.l]*(1+this.panic)*(r()*2-1); if(this.up<this.t+.04) this.wait=Math.max(0,this.up+late); }
    else if(this.mode==='savun'){
      if(behind){ tx=bx-70; if(px-bx<150&&b.y>-110&&bv<0&&p.ground) this.jump(i,.2); }
      else if(bv<-430) tx=Math.min(sx-48,GOAL_X+(b.y<-140?80:165)+err*.4); // uzun şut: kaleye dön
      else if(bx>W*.55) tx=lerp(GOAL_X+80,bx,.5);
      else tx=high?Math.min(lx-40,lerp(GOAL_X,lx,.75)):sx-56*p.size;
    } else { tx=(high?lx:sx)-46*p.size; if(bx>W*.68) tx=Math.min(tx,qx>W*.7?W*.55:W*.8); }
    if(this.l===0){ this.nap=(this.nap||0)-this.t; if(this.nap<=0&&r()<.16) this.nap=.7+r()*.6; if(this.nap>0) tx=px; tx=Math.min(tx,W*.62); } // Kolay: ara sıra dalar, kaleye fazla yüklenmez
    // 2'ye 2: topa yakın olan oynar, öteki arkasını kollar
    const mt=m.f.find(f=>f!==p&&f.side===p.side);
    if(m.f.length>4){ // 3'e 3 ve 4'e 4: topa en yakın olan oynar, geride kalan kaleyi kollar, öndeki pas bekler
      const T=m.f.filter(f=>f.side===p.side), u=f=>f.stun>0||f.ice>0?1e6+f.i:Math.abs(L(f.x)-lx)+f.i*.01, o=T.filter(f=>f!==p); this.lead=u(p)<Math.min(...o.map(u))+(this.lead?50:-50)||!o.some(f=>u(f)<u(p));
      if(!this.lead){ const n=T.reduce((a,c)=>u(c)<u(a)?c:a), z=o.find(f=>f!==n)||n, geri=L(p.x)<L(z.x)||(L(p.x)===L(z.x)&&p.i>z.i); { if(this.mode==='hava'){ this.mode='bekle'; this.wait=-1; } const orta=T.length>3?o.filter(f=>f!==n).filter(f=>L(f.x)<L(p.x)||(L(f.x)===L(p.x)&&f.i<p.i)).length:-1; /* 4'e 4: 0 geride, 1 ortada, 2 önde */ tx=orta===1?clamp(bx-170,GOAL_X+KALE.EN+230,W*.62):(orta<0?geri:orta===0)?clamp(bx-420,GOAL_X+KALE.EN+50,W*.5):clamp(bx+300,W*.36,W*.76); }; } }
    else if(mt){ const a=Math.abs(px-lx),c=Math.abs(L(mt.x)-lx); this.lead=mt.stun>0||mt.ice>0||a<c+(this.lead?50:-50); if(!this.lead&&this.mode!=='hava') tx=L(mt.x)<bx-20?clamp(bx-330,GOAL_X+70,W*.6):clamp(bx-90,GOAL_X+50,W*.6); }
    if(mt){ this.cik=p.bek>1.6||(this.cik&&p.bek>.5); if(this.cik) tx=Math.max(tx,GOAL_X+KALE.EN+34); } // kalede çok bekleme
    tx=clamp(tx,GOAL_X+18,W-GOAL_X-40);
    const df=tx-px; this.x=Math.abs(df)<14?0:Math.sign(df)*d*Math.min(1,Math.abs(df)/40+.35)*this.spd;
    if(p.stam<.12&&Math.abs(df)<140) this.x*=.3;
    if(r()<this.panic*.35){ this.x*=r()<.5?0:-.5; this.t+=.05; } // panik: duraksar ya da yanlış adım atar
    // vuruşlar
    const dx=(bx-px)/p.size,dy=(b.y-p.y)/p.size,ease=this.l===0&&m.score[p.side]-m.score[1-p.side]>=2?.2:0, ok=!(this.nap>0)&&r()>this.miss+ease+this.panic*.4; // Kolay, öne geçince gevşer
    if(ok&&!p.ground&&p.y<-25&&this.x*d*flip()<-.35&&dx>-40&&dx<4&&dy<-118&&dy>-180) i.foot=true; // geri giderken başının üstündeki top: röveşata
    else if(ok&&dx>-6&&dx<92&&dy>-86){ i.foot=true; const block=qx-px<230&&qx>px; i.down=block&&p.ground&&r()<(.25+s.pas/250); }
    else if(ok&&dx>-18&&dx<96&&dy<-62&&dy>-175){ i.head=true; i.down=qx-px<230&&qx>px&&p.ground&&r()<.2; }
    if(p.ground&&qx>px&&qx-px<120&&bx>qx&&r()<.25) this.jump(i,.3); // rakibin üstünden aş
    // özel güç
    if(p.power>=1&&r()<[.12,.3,.5][this.l]){ const k=p.def.power.k; let u; if(m.o.modes[p.i]===0&&m.played()<10*(p.used*2+1)&&r()<.6) u=false; else
      if(k==='duvar') u=bx<W*.42&&bv<-150; else if(k==='buz') u=bx>px-20&&bx>W*.3; else if(k==='sakla') u=Math.abs(dx)<80&&dy>-140; else if(k==='hayalet') u=qx>px&&qx-px<260; else if(k==='turbo') u=dx>10&&dx<240&&dy>-120; else if(k==='dozer') u=(bx<W*.4&&bv<-100)||(dx>0&&dx<300); else if(k==='ters') u=Math.abs(qx-bx)<420; else if(k==='ikna') u=Math.abs(qx-bx)<240; else if(k==='atom') u=dx>0&&dx<420; else u=dx>-20&&dx<330;
      if(u) i.power=true; }
    i.x=this.x*flip();
  }
  jump(i,t){ if(this.jT<=0){ this.jT=t; i.jump=true; } }
}
if(typeof module!=='undefined') module.exports={CIL,KALE,ACTS,Match,Brain,Fighter,PHY,EN,W,W4,W6,H6,W8,H8,setW,GOAL_X,get GOAL_H(){ return GOAL_H; },get GOAL_B(){ return GOAL_B; },get BR(){ return BR; },STEP,packIn,unpackIn};
