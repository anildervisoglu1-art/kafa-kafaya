// Eski telefonlar: yuvarlak köşeli kutu desteği yoksa ekle
if(typeof CanvasRenderingContext2D!=='undefined') for(const C of [CanvasRenderingContext2D,window.Path2D]) if(C&&!C.prototype.roundRect) C.prototype.roundRect=function(x,y,w,h,r){ r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2)); this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath(); };
// Karakter kafaları, kramponlar, top ve saha: hepsi kodla çizilir.
// Kafa tasarım kutusu: merkez (0,0), yaklaşık ±100 birim, yüz sağa bakar.
const INK='#170d1c';
const mix=(a,b,t)=>{ const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)), p=h(a),q=h(b); return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const dk=(c,t)=>mix(c,'#1a0b20',t), lt=(c,t)=>mix(c,'#ffffff',t);

const FACE='M-60,-34 C-62,-92 62,-98 68,-34 C71,-12 71,8 67,26 C62,56 42,88 12,90 C-18,90 -46,66 -56,30 Z';
const HEADS={
  // Kadro fotoğraflarına bakılarak çizildi. wide: yüz eni, long: yüz boyu, front: saç, fade: kısa yanlar, sakal: [tür, renk], bt: kaş kalınlığı
  burakcan:{ kare:1, skin:'#efc49a', hair:'#33231b', eye:'#4a3018', brow:'#241712', bt:1.25, nose:1.24, ear:.95, wide:.97, long:1.03, sakal:['dolgun','#2c1d16'], fade:1,
    front:'M66,-45 C80,-70 74,-103 47,-114 C16,-124 -24,-118 -46,-99 C-67,-80 -71,-42 -63,-12 L-52,-4 C-50,-24 -46,-40 -34,-55 C-10,-70 22,-74 44,-67 C54,-63 61,-57 66,-45Z',
    lines:['M58,-60 C54,-86 30,-102 -6,-102','M40,-68 C28,-90 0,-98 -32,-90','M18,-71 C2,-86 -22,-88 -46,-74','M-4,-68 C-20,-76 -38,-72 -54,-54'] },
  zubeyir:{ kare:1, skin:'#efb796', hair:'#35241d', eye:'#5a4632', brow:'#33221b', bt:.95, nose:1.1, eyes:.94, wide:1, long:1.02, jawW:1, sakal:['kirli','#6d5546'], fade:1, gulus:1,
    front:'M66,-46 C76,-66 76,-92 62,-106 C50,-116 34,-108 22,-114 C4,-120 -20,-116 -40,-101 C-66,-84 -71,-46 -63,-12 L-53,-6 C-50,-24 -46,-40 -36,-52 C-16,-64 14,-66 36,-65 C50,-63 60,-57 66,-46Z',
    lines:['M60,-64 C62,-84 52,-98 38,-104','M42,-66 C42,-84 28,-98 10,-106','M20,-66 C16,-84 -2,-96 -22,-100','M-4,-64 C-12,-78 -28,-84 -46,-78'] },
  taha:{ skin:'#f3bfa3', hair:'#241918', eye:'#4a3220', brow:'#1e1413', bt:1.25, nose:1.14, eyes:.94, wide:.99, long:1.02, sakal:['golgeli','#5a3f33'], gulus:1,
    front:'M69,-38 C78,-52 78,-70 68,-80 C70,-94 56,-104 44,-102 C36,-114 18,-114 8,-106 C-4,-116 -22,-112 -28,-102 C-42,-106 -56,-96 -56,-84 C-70,-78 -76,-62 -70,-50 C-78,-38 -74,-20 -66,-8 L-56,10 L-46,4 C-50,-14 -48,-30 -40,-42 C-30,-50 -20,-48 -12,-54 C0,-50 10,-58 20,-54 C32,-60 42,-52 50,-54 C60,-52 66,-46 69,-38Z',
    lines:['M54,-68 C48,-80 38,-84 28,-80','M22,-70 C12,-82 0,-84 -8,-76','M-16,-68 C-26,-78 -38,-76 -44,-66','M44,-90 C34,-96 24,-96 16,-90','M-6,-92 C-16,-98 -28,-94 -32,-88','M-52,-54 C-60,-48 -62,-38 -58,-28'] },
  kerem:{ skin:'#efc3a4', hair:'#1f191c', eye:'#3f2d20', brow:'#17110f', bt:1.1, gulus:1, nose:1.08, eyes:1, lid:.17, wide:1.02, long:.99, sakal:['duzgun','#43322e'], fade:1,
    front:'M67,-44 C75,-66 72,-92 50,-102 C28,-111 -12,-111 -36,-99 C-64,-84 -72,-48 -65,-12 L-55,6 L-46,2 C-48,-18 -46,-34 -37,-49 C-28,-62 -16,-68 -4,-66 C12,-62 30,-64 44,-68 C56,-66 63,-56 67,-44Z',
    lines:['M58,-66 C50,-84 28,-94 2,-92','M38,-70 C24,-84 -2,-88 -26,-80','M12,-68 C-4,-80 -28,-78 -46,-62'] },
  burak:{ skin:'#e2a073', hair:'#4a3426', eye:'#3f2a18', brow:'#33211a', bt:1.05, nose:1.14, ear:1.2, wide:.96, long:1.04, sakal:['kisa','#3d2a20'], fade:1, gulus:1,
front:'M66,-45 C76,-58 79,-76 70,-87 C71,-98 60,-105 51,-101 C46,-113 32,-116 25,-107 C16,-118 0,-117 -5,-108 C-16,-115 -32,-110 -35,-100 C-60,-90 -71,-48 -63,-12 L-53,-6 C-50,-26 -46,-40 -36,-52 C-28,-60 -18,-58 -10,-65 C2,-60 12,-68 22,-64 C34,-70 42,-62 50,-63 C58,-58 63,-53 66,-45Z',
    lines:['M54,-68 C54,-80 48,-88 40,-94','M32,-68 C32,-82 24,-92 14,-98','M8,-66 C6,-80 -4,-90 -14,-94','M-18,-62 C-24,-74 -34,-80 -44,-78'] },
  cihad:{ glass:['yuv','#2b2f3a',5], skin:'#edc2a2', hair:'#3a2c26', eye:'#4d3a28', brow:'#2c1f1a', bt:1.1, duz:1, nose:1.08, lid:.24, wide:.98, long:1.03, sakal:['ince','#4a372d'],
front:'M67,-42 C73,-38 80,-40 84,-34 C88,-62 78,-100 44,-111 C10,-121 -38,-116 -62,-90 C-80,-68 -80,-42 -74,-22 C-74,-14 -80,-10 -84,-2 C-74,2 -62,-2 -57,-8 C-50,-16 -49,-26 -45,-34 C-38,-52 -20,-66 10,-71 C38,-75 58,-64 67,-42Z',
    lines:['M62,-58 C56,-88 26,-104 -12,-100','M46,-69 C30,-90 -4,-98 -40,-86','M26,-72 C4,-86 -30,-84 -56,-62','M4,-70 C-20,-76 -46,-62 -62,-34','M-22,-60 C-40,-52 -52,-34 -60,-12'] },
  omer:{ glass:['yuv','#e8c15a',3.5], skin:'#dba27c', hair:'#17121a', eye:'#2e1d12', brow:'#120c0d', bt:1.35, nose:1.2, ear:1.18, wide:.9, long:1.07, sakal:['biyik','#3a2620'], fade:1, gulus:1,
    front:'M66,-44 C78,-52 86,-70 78,-84 C84,-98 68,-112 54,-108 C44,-122 20,-124 8,-114 C-8,-124 -34,-118 -42,-104 C-60,-102 -70,-84 -66,-70 C-72,-50 -68,-28 -62,-10 L-52,-2 C-50,-22 -47,-36 -38,-48 C-30,-58 -18,-54 -8,-62 C4,-56 12,-66 24,-60 C36,-66 48,-56 54,-58 C60,-54 64,-50 66,-44Z',
    lines:['M64,-66 C66,-82 54,-96 40,-98','M44,-66 C46,-84 30,-98 14,-100','M22,-68 C22,-86 2,-100 -18,-100','M0,-68 C-4,-84 -22,-92 -40,-86','M-24,-62 C-34,-72 -46,-70 -56,-60'] },
  anil:{ glass:['kare','#2b2f3a',5], skin:'#dea37b', hair:'#1b1516', eye:'#4a2f1a', brow:'#1a1212', bt:1.15, kemer:1, nose:1.12, ear:1.12, eyes:1.04, wide:.99, long:1.02, golge:'#8a6a58', gulus:1, gamze:1, dudak:'#b0604f',
    front:'M66,-46 C78,-58 80,-78 70,-90 C70,-103 57,-109 48,-103 C42,-118 26,-119 18,-109 C8,-121 -10,-119 -14,-107 C-26,-114 -42,-107 -43,-95 C-66,-84 -73,-46 -65,-12 L-55,4 L-46,0 C-49,-20 -47,-38 -38,-53 C-30,-65 -18,-63 -9,-72 C2,-66 12,-76 22,-71 C34,-77 43,-68 51,-67 C59,-61 63,-55 66,-46Z',
    lines:['M54,-68 C54,-80 48,-88 40,-94','M32,-68 C32,-82 24,-92 14,-98','M8,-66 C6,-80 -4,-90 -14,-94','M-18,-62 C-24,-74 -34,-80 -44,-78'] },
  bilal:{ skin:'#f3c3a4', hair:'#4b3024', eye:'#57402a', brow:'#3b261d', bt:.95, nose:1.06, eyes:.95, lid:.2, wide:.98, long:1, gulus:2, dudak:'#c9716a', yanak:1,
    front:'M70,-34 C82,-44 88,-62 78,-74 C86,-90 72,-108 56,-104 C48,-120 24,-122 14,-112 C2,-124 -24,-120 -32,-108 C-48,-114 -66,-100 -64,-86 C-80,-80 -84,-60 -74,-48 C-82,-34 -76,-16 -66,-8 L-55,6 L-46,0 C-50,-12 -48,-22 -42,-30 C-36,-22 -26,-22 -20,-32 C-14,-24 -2,-24 2,-36 C10,-28 22,-30 24,-42 C32,-34 42,-36 44,-46 C52,-42 62,-40 70,-34Z',
    lines:['M64,-62 C58,-78 42,-80 36,-68 C32,-58 40,-50 48,-54','M30,-62 C26,-82 6,-84 0,-70 C-4,-58 6,-48 14,-52','M-8,-58 C-12,-78 -34,-78 -38,-62 C-40,-50 -30,-42 -22,-46','M52,-92 C40,-102 26,-98 22,-88','M10,-96 C-2,-106 -18,-102 -20,-90','M-34,-94 C-48,-96 -56,-86 -52,-76','M-50,-52 C-62,-54 -68,-42 -62,-32'] },
  arda:{ glass:['yuv','#d9dde6',3.5], yuz:'M-59,-34 C-61,-92 62,-98 68,-34 C71,-12 71,8 68,26 C66,46 60,62 48,74 C40,83 28,86 13,86 C-6,85 -24,76 -37,62 C-48,50 -54,40 -57,28 Z', skin:'#f3cbb2', hair:'#6b4a36', eye:'#7a93a0', brow:'#6a4835', bt:.95, kemer:1, nose:1.04, ear:1, wide:1, long:.97, elmacik:1, gulus:1, sakal:['tuy','#a9795a'], fade:1, dudak:'#c98276',
    front:'M67,-46 C73,-66 70,-92 52,-101 C34,-111 -6,-112 -32,-101 C-62,-88 -71,-52 -64,-14 L-54,2 L-46,-2 C-48,-20 -46,-36 -36,-52 C-28,-62 -10,-66 8,-68 C26,-70 46,-68 56,-61 C62,-57 65,-52 67,-46Z',
    lines:['M58,-66 C46,-84 24,-92 0,-88','M40,-69 C26,-82 2,-86 -20,-76'], kisa:1 },
};

function P(c,d,fill,stroke,w=6){ const p=new Path2D(d); if(fill){c.fillStyle=fill;c.fill(p);} if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);} return p; }
function vgrad(c,y0,y1,a,b){ const g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; }
// kıl dokusu: kısa çizgiler, her karakterde hep aynı yerde
function kil(c,n,x0,x1,y0,y1,col,w,l,eg=.2){ let s=7; const r=()=>(s=s*16807%2147483647)/2147483647; c.strokeStyle=col; c.lineWidth=w; c.beginPath(); for(let i=0;i<n;i++){ const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),k=l*(.6+r()*.7),a=eg+(r()-.5)*.7; c.moveTo(x,y); c.lineTo(x+Math.sin(a)*k,y+Math.cos(a)*k); } c.stroke(); }
// Sakal: yanaktan çeneye, dudağın çevresinden bıyığa. Dudak altı açık kalır
const SAKAL_D='M-62,-2 C-52,10 -46,26 -30,35 C-18,42 -8,42 0,37 C6,31 16,29 25,31 C34,27 44,28 50,33 C56,36 64,28 72,8 L76,100 L-64,100Z';
const SAKAL_I='M-62,0 C-54,20 -46,42 -26,56 C-14,62 -8,54 -2,42 C4,33 16,30 25,32 C34,28 46,30 53,38 C58,50 64,44 74,20 L76,100 L-64,100Z';
const BIYIK='M-4,46 C0,35 12,30 25,32 C36,29 48,32 54,41 C44,38 36,37 27,38 C16,38 6,40 -4,46Z', TOP='M2,60 C10,68 40,68 52,56 C58,70 50,92 24,94 C-2,92 -8,74 2,60Z';

const FACE_K='M-60,-34 C-62,-92 62,-98 68,-34 C71,-12 71,10 68,34 C65,66 46,91 14,92 C-20,92 -50,74 -57,34 Z';
function drawHead(c,def,ex){ // ex: n normal, g diş sıkma, h sevinç, s sersem
  const h=HEADS[def.id], skin=h.skin, sh=dk(skin,.17), sh2=dk(skin,.34), [st,sc]=h.sakal||[];
  c.save(); c.lineJoin='round'; c.lineCap='round'; c.scale(h.wide||1,h.long||1);
  const hair=vgrad(c,-118,50,lt(h.hair,.17),dk(h.hair,.3));
  // kulak
  const er=h.ear||1; c.save(); c.translate(-54,6); c.scale(er,er); c.beginPath(); c.ellipse(-4,0,14,21,-.15,0,7); c.fillStyle=vgrad(c,-20,20,skin,sh); c.fill(); c.lineWidth=6/er; c.strokeStyle=INK; c.stroke(); c.beginPath(); c.ellipse(-3,1,7,12,-.15,.5,5); c.lineWidth=3.6; c.strokeStyle=sh2; c.stroke(); c.restore();
  // yüz
  const face=new Path2D(h.yuz||(h.kare?FACE_K:FACE)); c.fillStyle=skin; c.fill(face); c.save(); c.clip(face);
  let g=c.createRadialGradient(36,-30,8,12,0,116); g.addColorStop(0,lt(skin,.3)); g.addColorStop(.5,skin); g.addColorStop(1,dk(skin,.28)); c.fillStyle=g; c.fillRect(-110,-110,220,220);
  P(c,'M-60,-30 C-46,20 -32,66 20,92 L-70,100 Z',sh+'80');
  c.fillStyle=h.yanak?'#ff5a4a3a':'#ff6a4a26'; c.beginPath(); c.ellipse(-10,27,18,12,0,0,7); c.fill(); c.beginPath(); c.ellipse(60,25,9,11,0,0,7); c.fill();
  if(h.golge){ c.globalAlpha=.28; P(c,SAKAL_I,h.golge); c.globalAlpha=1; }
  if(st==='dolgun'){ P(c,SAKAL_D,vgrad(c,0,92,lt(sc,.1),dk(sc,.35))); c.save(); c.clip(new Path2D(SAKAL_D)); kil(c,170,-60,72,8,92,lt(sc,.13),1.8,8); c.restore(); }
  else if(st==='kisa'){ c.globalAlpha=.9; P(c,SAKAL_I,vgrad(c,0,92,lt(sc,.16),sc)); c.globalAlpha=1; c.save(); c.clip(new Path2D(SAKAL_I)); kil(c,170,-60,72,8,92,lt(sc,.17),1.6,6); c.restore(); }
  else if(st==='ince'){ const d='M-62,0 C-56,28 -44,54 -20,70 C-8,76 -4,64 2,58 C12,66 40,66 52,54 C58,62 66,44 74,22 L76,100 L-64,100Z'; c.globalAlpha=.85; P(c,d,vgrad(c,0,92,lt(sc,.14),sc)); P(c,BIYIK,sc); c.globalAlpha=1; c.save(); c.clip(new Path2D(d)); kil(c,120,-60,72,20,92,lt(sc,.15),1.6,6); c.restore(); }
  else if(st==='kirli'){ c.globalAlpha=.5; P(c,SAKAL_I,sc); P(c,BIYIK,sc); c.globalAlpha=.55; c.save(); c.clip(new Path2D(SAKAL_I)); kil(c,260,-60,72,2,92,dk(sc,.12),1.7,3.5); c.restore(); c.globalAlpha=1; }
  else if(st==='hafif'){ const d='M-62,2 C-56,28 -44,50 -24,63 C-10,70 -4,60 2,54 C12,62 40,62 52,50 C58,60 66,44 74,22 L76,100 L-64,100Z'; c.globalAlpha=.5; P(c,d,sc); c.globalAlpha=.62; P(c,BIYIK,sc); c.globalAlpha=.5; c.save(); c.clip(new Path2D(d)); kil(c,240,-60,72,8,92,dk(sc,.2),1.6,4); c.restore(); c.globalAlpha=1; }
  else if(st==='duzgun'){ const d='M-62,-2 C-55,22 -45,42 -27,54 C-15,61 -6,56 0,49 C3,60 14,65 27,64 C40,63 50,57 54,46 C60,50 66,38 73,18 L76,100 L-64,100Z'; c.globalAlpha=.74; P(c,d,vgrad(c,0,92,lt(sc,.12),sc)); P(c,BIYIK,sc); c.globalAlpha=1; }
  else if(st==='golgeli'){ c.globalAlpha=.2; P(c,SAKAL_I,sc); c.globalAlpha=.6; P(c,BIYIK,sc); c.globalAlpha=1; }
  else if(st==='top'){ c.globalAlpha=.2; P(c,SAKAL_I,sc); c.globalAlpha=.72; P(c,BIYIK,sc); P(c,TOP,vgrad(c,56,94,lt(sc,.1),sc)); c.globalAlpha=.8; c.save(); c.clip(new Path2D(TOP)); kil(c,70,-6,56,56,92,dk(sc,.2),1.6,5); c.restore(); c.globalAlpha=1; }
  else if(st==='biyik'){ c.globalAlpha=.16; P(c,SAKAL_I,sc); c.globalAlpha=.9; P(c,BIYIK,sc); c.globalAlpha=.45; P(c,'M16,68 C24,72 36,72 42,66 C44,80 36,90 26,90 C16,90 12,80 16,68Z',sc); c.globalAlpha=1; }
  else if(st==='tuy'){ c.globalAlpha=.42; P(c,BIYIK,sc); c.globalAlpha=.3; P(c,'M18,70 C26,73 36,72 42,68 C42,80 34,88 27,88 C20,88 16,80 18,70Z',sc); c.globalAlpha=1; }
  if(h.fade){ const f='M-66,-62 C-70,-24 -66,2 -58,16 L-45,10 C-48,-10 -46,-32 -34,-56Z'; c.globalAlpha=.8; P(c,f,vgrad(c,-60,16,h.hair,h.hair+'88')); c.globalAlpha=1; }
  c.restore(); c.lineWidth=7; c.strokeStyle=INK; c.stroke(face);
  if(h.elmacik){ c.save(); c.clip(face); P(c,'M-50,22 C-34,34 -22,48 -14,70 C-28,62 -44,46 -52,30Z',sh2+'55'); c.restore(); }
  mouth(c,h,ex,skin);
  if(h.gamze&&ex!=='h'){ const g2=c.createRadialGradient(27,75,0,27,75,7); g2.addColorStop(0,dk(skin,.42)); g2.addColorStop(1,dk(skin,.42)+'00'); c.fillStyle=g2; c.beginPath(); c.ellipse(27,75,3.4,6.5,0,0,7); c.fill(); }
  // gözler
  const ez=h.eyes||1, lid=ex==='h'?0:(h.lid??.14);
  for(const [x,y,r] of [[2,-6,17],[46,-6,14]]){
    c.save(); c.translate(x,y);
    if(ex==='s'){ c.lineWidth=6; c.strokeStyle=INK; c.beginPath(); c.moveTo(-9,-9); c.lineTo(9,9); c.moveTo(9,-9); c.lineTo(-9,9); c.stroke(); c.restore(); continue; }
    if(ex==='h'){ c.lineWidth=7; c.strokeStyle=INK; c.beginPath(); c.arc(0,6,r*.8,Math.PI*1.08,Math.PI*1.92); c.stroke(); c.restore(); continue; }
    c.scale(ez,ez); const e=new Path2D(); e.ellipse(0,0,r,r*(ex==='g'?.62:.78),0,0,7); c.fillStyle='#fff'; c.fill(e); c.save(); c.clip(e);
    c.fillStyle='#b9c6dd88'; c.fillRect(-30,-22,60,12);
    const ix=4; c.fillStyle=h.eye; c.beginPath(); c.arc(ix,1,r*.6,0,7); c.fill(); c.lineWidth=2.5; c.strokeStyle=dk(h.eye,.6); c.stroke(); c.fillStyle='#0c0710'; c.beginPath(); c.arc(ix+1,1,r*.31,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(ix+4,-4,r*.18,0,7); c.fill();
    if(lid){ c.fillStyle=sh; c.fillRect(-30,-30,60,30-r*.78+r*1.56*lid); c.fillStyle=INK; c.fillRect(-30,-r*.78+r*1.56*lid-2,60,4.5); }
    c.restore(); c.lineWidth=4.6/ez; c.strokeStyle=INK; c.stroke(e); c.restore();
  }
  // burun
  { const n=h.nose; c.save(); c.translate(31,5); c.scale(n,n); P(c,'M2,-15 C6,0 14,8 13,16 C10,24 -6,23 -9,16 C-10,11 -6,9 -3,10',lt(skin,.1)); P(c,'M4,-13 C7,0 15,8 13,16 C10,24 -6,23 -9,16',null,INK,4.4); c.fillStyle='#ffffff66'; c.beginPath(); c.ellipse(5,8,3,5,0,0,7); c.fill(); c.restore(); }
  // kaşlar: sakinken fotoğraftaki gibi, vururken çatık
  const br=h.brow, t=(h.bt||1); const kas=(a,b,w)=>{ c.fillStyle=br; for(const [x0,y0,cx,cy,x1,y1] of [a,b]){ const k=w*t; c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(cx,cy-k*.5,x1,y1-k*.2); c.lineTo(x1,y1+k*.35); c.quadraticCurveTo(cx,cy+k*.62,x0,y0+k*.3); c.closePath(); c.fill(); c.lineWidth=2.6; c.strokeStyle=dk(br,.35); c.stroke(); } };
  if(ex==='h') kas([-22,-28,-2,-46,22,-32],[34,-32,48,-46,64,-28],10);
  else if(ex==='s') kas([-22,-20,-4,-36,20,-34],[34,-34,48,-34,62,-18],10);
  else if(ex==='g') kas([-27,-32,0,-36,25,-14],[34,-13,48,-32,67,-31],11);
  else if(h.duz) kas([-25,-25,0,-35,23,-28],[34,-28,48,-34,65,-25],11.5);
  else if(h.kemer) kas([-26,-22,-3,-44,23,-30],[34,-30,49,-42,65,-22],10.5);
  else kas([-26,-24,-2,-41,23,-28],[34,-28,49,-40,65,-24],11);
  // gözlük: sapı saçın altında kalır, camı hafif parlar
  if(h.glass){ const [k,col,w]=h.glass; const L=k==='yuv'?[[1,-4,24,22],[48,-4,17,20]]:[[0,-4,26,18],[49,-4,18,17]], q=new Path2D();
    for(const [x,y,a,b] of L){ const e=new Path2D(); if(k==='yuv') e.ellipse(x,y,a,b,0,0,7); else e.roundRect(x-a,y-b,a*2,b*2,8); c.fillStyle='#dff3ff2e'; c.fill(e); c.save(); c.clip(e); c.strokeStyle='#ffffff8c'; c.lineWidth=4; c.beginPath(); c.moveTo(x-a*.75,y+b*.1); c.lineTo(x-a*.15,y-b*.85); c.stroke(); c.restore(); q.addPath(e); }
    q.addPath(new Path2D('M25,-8 C28,-12 30,-11 '+(k==='yuv'?31:31)+',-7 M-'+(k==='yuv'?23:26)+',-7 L-56,-10')); c.lineWidth=w+4.5; c.strokeStyle=INK; c.stroke(q); c.lineWidth=w; c.strokeStyle=col; c.stroke(q); }
  // saç
  { const p=P(c,h.front,hair,INK,7); c.save(); c.clip(p); if(h.kisa){ kil(c,300,-70,68,-100,0,lt(h.hair,.15),1.7,6,.5); }
    c.strokeStyle=lt(h.hair,.34); c.globalAlpha=.4; c.lineWidth=10; c.beginPath(); c.arc(8,-22,72,Math.PI*1.22,Math.PI*1.66); c.stroke(); c.globalAlpha=1; for(const l of h.lines){ const q=new Path2D(l); c.strokeStyle=dk(h.hair,.55); c.lineWidth=4; c.stroke(q); c.save(); c.translate(-2,-4); c.strokeStyle=lt(h.hair,.26); c.lineWidth=2.4; c.stroke(q); c.restore(); } c.restore(); }
  c.restore();
}
function mouth(c,h,ex,skin){
  const lip=h.dudak||'#b5655a';
  c.save(); c.translate(0,2);
  if(ex==='h'){ const p=P(c,'M-2,40 C14,48 40,46 56,38 C56,62 40,76 24,75 C10,74 0,60 -2,40Z','#5b0f1c',INK,5); c.save(); c.clip(p); c.fillStyle='#fff'; c.fillRect(-10,34,80,17); c.fillStyle='#f0607a'; c.beginPath(); c.ellipse(26,76,18,11,0,0,7); c.fill(); c.restore(); }
  else if(ex==='s'){ P(c,'M4,56 C12,46 20,62 28,52 C36,44 42,58 50,50',null,INK,6); }
  else if(ex==='g'){ const p=P(c,'M-2,46 C10,38 42,36 55,42 C60,52 56,64 48,66 C34,70 14,70 4,66 C-4,62 -6,54 -2,46Z','#fff',INK,5.5); c.save(); c.clip(p); c.strokeStyle='#9aa3b8'; c.lineWidth=3; for(let x=6;x<56;x+=10){ c.beginPath(); c.moveTo(x,34); c.lineTo(x,72); c.stroke(); } c.beginPath(); c.moveTo(-8,54); c.lineTo(62,53); c.stroke(); c.restore(); }
  else { const y=h.gulus===2?6:h.gulus?4:1, m=`M4,${49-y*.4} C16,${49+y} 38,${48+y} 52,${46-y*.6}`; P(c,`M6,${49-y*.3} C14,45 22,44 28,46 C34,43 44,43 50,${46-y*.4} C44,${57+y} 16,${59+y} 6,${49-y*.3}Z`,lip); P(c,m,null,INK,4.6); if(h.gulus) P(c,`M52,${41-y*.5} C56,${44-y*.5} 57,${47-y*.5} 55,${50-y*.5}`,null,INK,3.4); }
  c.restore();
}

const sprites={};
// Şapkalı kafanın kutusu 58 birim daha yüksektir; scene.js ve ui.js boyu resimden okur
const HAT_UP=58;
function headSprite(def,ex,hat=0){
  const k=def.id+ex+(hat?'h'+hat:''); if(sprites[k]) return sprites[k];
  const u=440/264,cv=document.createElement('canvas'); cv.width=440; cv.height=Math.round((264+(hat?HAT_UP:0))*u); const c=cv.getContext('2d'); c.scale(u,u); c.translate(132,132+8+(hat?HAT_UP:0));
  c.save(); if(hat&&!HAT_OPEN.has(hat)){ c.beginPath(); c.moveTo(-140,-34); c.lineTo(-76,-44); c.lineTo(84,-66); c.lineTo(140,-66); c.lineTo(140,140); c.lineTo(-140,140); c.clip(); } // saç şapkanın altında kalır
  if(def.img&&def._im){ const R=88; c.beginPath(); c.arc(0,0,R,0,7); c.lineWidth=8; c.strokeStyle=INK; c.stroke(); c.save(); c.clip(); c.drawImage(def._im,-R,-R,2*R,2*R); c.restore(); }
  else drawHead(c,def,ex);
  c.restore(); if(hat) drawHat(c,hat,def);
  return sprites[k]=cv;
}
const HAT_OPEN=new Set([7,10]); // taç ve parti külahı saçı kapatmaz
function drawHat(c,k,def){
  c.save(); c.lineJoin=c.lineCap='round'; c.translate(2,-52); c.rotate(-.11); const L=(d,col,w=4)=>P(c,d,null,col,w), D='M-84,6 C-90,-70 -44,-92 4,-92 C54,-92 90,-66 84,4 C40,-8 -40,-8 -84,6Z'; // D: başı saran kubbe
  const dome=(a,b)=>{ const p=P(c,D,vgrad(c,-92,8,a,b),INK,7); c.save(); c.clip(p); c.strokeStyle='#ffffff55'; c.lineWidth=9; c.beginPath(); c.arc(0,-10,68,3.6,4.5); c.stroke(); c.restore(); return p; };
  if(k===1){ dome(lt(def.col,.12),dk(def.col,.25)); L('M2,-92 C16,-60 18,-30 14,-6',dk(def.col,.4)); L('M2,-92 C-40,-70 -48,-36 -46,-5',dk(def.col,.4)); P(c,'M10,-14 C60,-22 112,-12 124,6 C126,16 116,18 104,14 C74,4 40,4 14,8Z',dk(def.col,.3),INK,7); c.beginPath(); c.arc(4,-93,6,0,7); c.fillStyle=dk(def.col,.3); c.fill(); c.lineWidth=4; c.strokeStyle=INK; c.stroke(); }
  else if(k===2){ dome('#3f4658','#1d2130'); L('M2,-92 C-14,-60 -16,-30 -12,-6','#0f121c'); L('M2,-92 C40,-70 50,-36 48,-5','#0f121c'); P(c,'M-72,-16 C-104,-14 -128,4 -128,20 C-126,28 -116,26 -104,20 C-92,12 -80,8 -66,8Z','#e8442e',INK,7); P(c,'M34,-26 C48,-44 74,-38 80,-14 L70,-12 C64,-26 50,-28 42,-16Z',dk('#dca077',.05),INK,4); }
  else if(k===3){ const p=dome('#ff6a4d','#b32a1c'); c.save(); c.clip(p); for(let x=-80;x<90;x+=16) L(`M${x},-96 L${x*1.05},10`,'#7d1a10',3); c.restore(); P(c,'M-90,-8 C-40,-24 40,-24 90,-10 C96,2 94,14 88,18 C40,4 -40,4 -86,20 C-94,14 -96,2 -90,-8Z',vgrad(c,-20,18,'#fff','#d5d9e6'),INK,6); for(let x=-70;x<80;x+=20) L(`M${x},-12 L${x-2},6`,'#aab2c8',3); c.beginPath(); c.arc(4,-102,19,0,7); c.fillStyle=vgrad(c,-120,-84,'#fff','#cfd5e6'); c.fill(); c.lineWidth=6; c.strokeStyle=INK; c.stroke(); }
  else if(k===4){ dome('#ffd83a','#e29a08'); P(c,'M-14,-94 C-16,-60 -16,-30 -14,-6 L18,-6 C20,-34 20,-62 20,-93Z','#ffe98a',INK,5); P(c,'M-98,2 C-50,-16 60,-18 112,-4 C118,4 114,12 106,12 C60,0 -46,0 -90,16 C-100,14 -104,8 -98,2Z',vgrad(c,-14,14,'#ffcf2a','#d28a00'),INK,6); }
  else if(k===5){ P(c,'M-64,-2 C-66,-50 -56,-96 -30,-96 C-14,-96 -6,-84 4,-84 C16,-84 24,-98 40,-96 C64,-92 68,-46 66,-4Z',vgrad(c,-96,0,'#b9713a','#6f3c18'),INK,7); P(c,'M-66,-22 C-30,-34 34,-34 67,-24 L67,-6 C30,-14 -30,-14 -66,-4Z','#3a1d0c',INK,4); P(c,'M-124,-22 C-104,-2 -60,-14 0,-14 C62,-14 104,-6 126,-28 C132,0 98,20 60,14 C20,6 -30,6 -64,16 C-100,22 -132,4 -124,-22Z',vgrad(c,-24,18,'#c98045','#7f471f'),INK,7); L('M-18,-84 C-12,-70 14,-70 24,-84','#5b2f12'); }
  else if(k===6){ P(c,'M-58,-4 C-60,-50 -66,-90 -68,-120 C-30,-134 40,-134 72,-122 C68,-90 62,-50 62,-6Z',vgrad(c,-130,0,'#3c3a52','#15131f'),INK,7); P(c,'M-61,-34 C-20,-44 26,-44 64,-36 L62,-10 C24,-18 -20,-18 -58,-8Z','#d32f2f',INK,4); P(c,'M-104,-4 C-60,-20 60,-22 108,-10 C116,2 106,12 94,10 C50,0 -46,0 -88,14 C-104,14 -112,4 -104,-4Z',vgrad(c,-16,12,'#403e58','#15131f'),INK,7); L('M-48,-112 C-46,-84 -44,-66 -42,-50','#ffffff44',8); }
  else if(k===7){ c.translate(0,-22); P(c,'M-66,14 L-78,-56 L-40,-22 L-20,-74 L4,-26 L30,-76 L46,-24 L84,-58 L70,12 C28,0 -26,0 -66,14Z',vgrad(c,-76,14,'#fff0a0','#f0a010'),INK,7); L('M-64,0 C-26,-12 28,-12 70,-2','#c47500',5); for(const [x,y,q] of [[-36,-6,'#ff4b5c'],[2,-10,'#3aa0ff'],[40,-8,'#41d15a'],[-20,-74,'#ff4b5c'],[30,-76,'#ff4b5c'],[-78,-56,'#3aa0ff'],[84,-58,'#3aa0ff']]){ c.beginPath(); c.arc(x,y,7,0,7); c.fillStyle=q; c.fill(); c.lineWidth=4; c.strokeStyle=INK; c.stroke(); } }
  else if(k===8){ P(c,'M-96,2 C-104,-30 -76,-60 -44,-64 C-30,-100 34,-104 52,-66 C84,-64 108,-34 98,-2 C60,2 40,-2 0,-2 C-40,-2 -62,4 -96,2Z',vgrad(c,-100,0,'#35324a','#100e1a'),INK,7); L('M-88,-9 C-56,-18 56,-20 90,-12','#ffd447',5); c.fillStyle='#fff'; c.strokeStyle=INK; c.lineWidth=3; c.beginPath(); c.arc(4,-60,15,0,7); c.fill(); c.fillRect(-4,-48,16,10); c.fillStyle=INK; c.beginPath(); c.arc(-2,-60,4,0,7); c.arc(10,-60,4,0,7); c.fill(); L('M-14,-40 L22,-28 M22,-40 L-14,-28','#fff',5); }
  else if(k===9){ P(c,'M-66,0 C-62,-40 -56,-76 -50,-100 C-20,-110 24,-110 52,-102 C58,-76 66,-40 70,-4 C26,-16 -24,-14 -66,0Z',vgrad(c,-106,0,'#d9332b','#861410'),INK,7); L('M2,-106 C-30,-112 -62,-104 -72,-74','#15131f',5); P(c,'M-78,-78 L-66,-76 L-64,-40 L-86,-42Z','#15131f',INK,3); L('M-48,-86 C-52,-60 -54,-40 -56,-20','#ffffff44',8); }
  else if(k===10){ c.translate(-4,-30); P(c,'M-46,8 L10,-112 L52,2 C24,-8 -16,-6 -46,8Z',vgrad(c,-110,8,'#ff5bb8','#8a3cff'),INK,7); for(const [x,y,q] of [[-12,-14,'#ffe04a'],[14,-34,'#5af0ff'],[4,-66,'#ffe04a'],[30,-12,'#fff'],[-22,-2,'#5af0ff']]){ c.beginPath(); c.arc(x,y,7,0,7); c.fillStyle=q; c.fill(); } for(let i=0;i<8;i++){ const a=i*.785; L(`M10,-112 L${10+Math.cos(a)*17},${-112+Math.sin(a)*17}`,i%2?'#ffe04a':'#5af0ff',6); } }
  c.restore();
}
// Gerçek resim gelirse data.js'te img alanına yazmak yeterli
PLAYERS.forEach(p=>{ if(p.img){ const im=new Image(); im.onload=()=>{ p._im=im; Object.keys(sprites).forEach(k=>k.startsWith(p.id)&&delete sprites[k]); }; im.src=p.img; } });

/* Kıyafet: gövde kutusu yaklaşık (-34,-50)…(36,-6). no: sırt numarası görünsün mü */
const SHIRT='M-26,-50 L28,-50 Q36,-26 27,-14 Q0,-6 -27,-14 Q-34,-30 -26,-50';
function shirtSprite(def,k=0){
  const id='shirt'+def.id+k; if(sprites[id]) return sprites[id]; const cv=document.createElement('canvas'); cv.width=240; cv.height=160; const c=cv.getContext('2d'); c.scale(3,3); c.translate(40,53); c.lineJoin=c.lineCap='round';
  const A=def.col,B=def.col2, p=new Path2D(SHIRT); c.fillStyle=vgrad(c,-50,-8,A,B); c.fill(p); c.save(); c.clip(p); const R=(q,x,y,w,h)=>{ c.fillStyle=q; c.fillRect(x,y,w,h); };
  if(k===1){ for(let x=-36;x<40;x+=16) R(B,x,-52,8,50); for(let x=-28;x<40;x+=16) R(A,x,-52,8,50); }
  else if(k===2){ for(let y=-50;y<0;y+=14){ R('#ffffff',-40,y,80,7); R(B,-40,y+7,80,7); } }
  else if(k===3){ R(A,-40,-52,41,50); R('#1b1d2c',1,-52,40,50); }
  else if(k===4){ R('#f6f7fb',-40,-52,80,50); c.strokeStyle=B; c.lineWidth=15; c.beginPath(); c.moveTo(-34,-52); c.lineTo(34,-6); c.stroke(); c.strokeStyle=A; c.lineWidth=9; c.stroke(); }
  else if(k===5){ for(let y=0;y<5;y++) for(let x=0;x<8;x++) R((x+y)%2?'#ffffff':A,-37+x*10,-51+y*10,10,10); }
  else if(k===6){ R('#262b3d',-40,-52,80,50); P(c,'M-8,-52 L20,-52 L8,-24Z','#fff'); P(c,'M3,-50 L10,-50 L12,-30 L7,-22 L3,-30Z','#d32f2f',INK,1.5); P(c,'M-8,-52 L-16,-44 L8,-18 L24,-44 L18,-52',null,'#0f1220',3); R('#ffd447',5,-15,4,4); }
  else if(k===7){ R('#ff7a1a',-40,-52,80,50); R('#ffe95a',-40,-30,80,9); R('#f3f6ff',-40,-27,80,3.4); R('#ffe95a',-15,-52,7,50); R('#ffe95a',14,-52,7,50); }
  else if(k===8){ R('#6f7d46',-40,-52,80,50); for(const [x,y,a,b,q] of [[-22,-42,13,6,'#3e4a28'],[8,-44,12,7,'#a89a63'],[24,-28,12,8,'#3e4a28'],[-8,-26,14,6,'#29301c'],[-26,-20,10,6,'#a89a63'],[10,-13,13,5,'#29301c']]){ c.beginPath(); c.ellipse(x,y,a,b,.4,0,7); c.fillStyle=q; c.fill(); } }
  else if(k===9){ R('#19a7b8',-40,-52,80,50); for(const [x,y,q] of [[-20,-40,'#ff5b8a'],[6,-44,'#ffe04a'],[24,-32,'#ff5b8a'],[-6,-26,'#fff'],[-24,-18,'#ffe04a'],[14,-15,'#ff8a3c']]){ c.fillStyle=q; for(let i=0;i<5;i++){ c.beginPath(); c.arc(x+Math.cos(i*1.257)*4.4,y+Math.sin(i*1.257)*4.4,3.4,0,7); c.fill(); } c.fillStyle='#7a3b00'; c.beginPath(); c.arc(x,y,2.4,0,7); c.fill(); } }
  else if(k===10){ c.fillStyle=vgrad(c,-50,-8,'#fff3a8','#d48a00'); c.fillRect(-40,-52,80,50); c.strokeStyle='#ffffffaa'; c.lineWidth=6; c.beginPath(); c.moveTo(-26,-12); c.lineTo(-6,-52); c.moveTo(6,-8); c.lineTo(26,-52); c.stroke(); }
  else if(k>10){ // takım şortları: Galatasaray parçalı, Beşiktaş ve Trabzonspor çubuklu
    if(k===11){ R('#d3122e',-40,-52,41,50); R('#ffb612',1,-52,40,50); } else { const [a,b]=k===12?['#17181f','#ffffff']:['#8c1238','#1f9be0']; R(a,-40,-52,80,50); for(const x of [-24,-3,18]) R(b,x,-52,9,50); }
    R(k===11?'#8f0a1e':k===12?'#17181f':'#5f0a25',-40,-52,80,6); P(c,'M-7,-6 L1,-22 L9,-6Z',INK,INK,2); }
  if(k){ c.fillStyle=vgrad(c,-50,-6,'rgba(255,255,255,.12)','rgba(10,4,24,.3)'); c.fillRect(-40,-52,80,50); }
  c.restore(); c.lineWidth=4; c.strokeStyle=INK; c.stroke(p); return sprites[id]=cv;
}
const shirtNo=k=>k!==6; // takım elbisede numara olmaz
const BOOTS=[null,['#3a3d4d','#12131c'],['#ffffff','#b9c2d6'],['#ffe680','#c98400'],['#d6ff3a','#57b000'],['#ff9ad6','#e02a8a'],['#ffb52a','#e0301a'],['#ffffff','#dfe4f0'],['#ffffff','#e6e6ee'],['#b9793f','#6a3c17'],['#4db4ff','#1a62c8'],['#ffd34a','#f0a000'],['#3b3d4a','#101118'],['#b01c4c','#6b0c2b']];
const KULUP={11:['#d3122e','#ffb612'],12:['#17181f','#ffffff'],13:['#8c1238','#1f9be0']}; // takım kramponu: çorap ve şerit renkleri
function bootSprite(def,k=0){
  const id='boot'+def.id+k; if(sprites[id]) return sprites[id];
  const cv=document.createElement('canvas'); cv.width=260; cv.height=180; const c=cv.getContext('2d'); c.scale(2,2); c.lineJoin='round'; c.lineCap='round'; const [hi,lo]=BOOTS[k]||[lt(def.col,.3),dk(def.col,.35)];
  if(k===10){ // terlik: çoraplı
    P(c,'M22,6 L56,6 L58,40 C80,46 104,50 108,62 L104,70 L24,70 C18,56 22,40 22,6Z',vgrad(c,4,70,'#ffffff','#c9cfdd'),INK,5); c.fillStyle=def.col; c.fillRect(25,12,29,7);
    P(c,'M14,70 L116,66 C122,72 120,80 112,81 L20,82 C12,82 10,74 14,70Z',vgrad(c,66,82,hi,lo),INK,5); P(c,'M56,68 C58,50 74,42 92,48 C102,52 108,60 108,67Z',vgrad(c,44,68,hi,lo),INK,5); P(c,'M66,62 C72,54 84,52 96,56',null,'#fff',5); return sprites[id]=cv; }
  // 1. katman: dişler (tabanın altında) · 2. çorap · 3. gövde · 4. vurgular
  if(k===9) P(c,'M14,68 L114,68 L114,82 L78,82 L74,77 L50,77 L46,82 L14,82Z','#2a1c12',INK,4);
  else { c.fillStyle='#eef1f7'; c.strokeStyle=INK; c.lineWidth=4; for(const x of [23,42,74,93]){ c.beginPath(); c.roundRect(x,68,11,15,2.5); c.fill(); c.stroke(); } }
  P(c,'M22,6 L56,6 L58,34 L22,36Z',vgrad(c,4,36,'#ffffff','#c9cfdd'),INK,5); const kl=KULUP[k]; if(kl){ c.fillStyle=kl[0]; c.fillRect(24.5,9,30,7); c.fillStyle=kl[1]; c.fillRect(24.5,16,30,7); } else { c.fillStyle=def.col; c.fillRect(25,12,29,7); }
  const body=P(c,k===9?'M18,18 C30,24 46,24 58,18 L60,32 C78,40 98,42 110,52 C118,60 116,72 108,73 L20,73 C10,70 14,44 18,18Z':'M18,30 C30,38 46,34 58,28 C74,40 98,44 110,54 C118,62 116,72 108,73 L20,73 C10,70 12,44 18,30Z',vgrad(c,28,74,hi,lo),INK,5.5);
  if(k>=6&&k<=8){ c.save(); c.clip(body);
    if(k===6) P(c,'M8,74 L8,50 C20,34 26,56 34,44 C44,30 48,58 58,48 C68,40 70,62 80,56 C88,52 90,66 98,66 L100,74Z','#ffe04a','#fff3b0',3);
    else if(k===7) ['#ff4040','#ff9d1c','#ffe04a','#3fce4a','#2f8dff','#a24dff'].forEach((q,i)=>{ c.fillStyle=q; c.beginPath(); c.moveTo(8+i*18,20); c.lineTo(27+i*18,20); c.lineTo(20+i*18,80); c.lineTo(1+i*18,80); c.fill(); });
    else for(let i=0;i<7;i++) P(c,`M${14+i*16},24 C${20+i*16},40 ${8+i*16},54 ${16+i*16},76 L${23+i*16},76 C${17+i*16},54 ${28+i*16},42 ${21+i*16},24Z`,'#17151f');
    c.restore(); c.lineWidth=5.5; c.strokeStyle=INK; c.stroke(body); }
  if(kl){ const q=k===11?kl[0]:kl[1]; c.save(); c.clip(body); P(c,'M14,24 L36,24 L30,80 L10,80Z',q); P(c,'M50,76 L66,36 L74,36 L60,76Z M68,76 L82,38 L90,42 L78,76Z',q); c.restore(); c.lineWidth=5.5; c.strokeStyle=INK; c.stroke(body); }
  const li=k===2||k===8?'#1b1d2c':'#ffffffcc'; P(c,'M20,62 C50,66 90,60 113,64',null,li,4); P(c,'M62,34 L54,46 M72,39 L64,51 M82,43 L75,55',null,k===2||k===8?'#e8442e':'#fff',4);
  P(c,'M22,38 C24,48 24,54 22,60',null,'#ffffff66',5);
  return sprites[id]=cv;
}
// Toplar: 0 klasik, 1 kıvrım, 2 şimşek, 3 sarı, 4 kırmızı (karda iyi görünür)
function ballSprite(k=0){
  const id='ball'+k; if(sprites[id]) return sprites[id]; const S=128,cv=document.createElement('canvas'); cv.width=cv.height=S; const c=cv.getContext('2d'); c.translate(64,64); const R=54; c.lineJoin=c.lineCap='round';
  const at=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]; c.beginPath(); c.arc(0,0,R,0,7); c.fillStyle=['#fff','#fff','#fff','#ffe81f','#ff3b30'][k]; c.fill(); c.save(); c.beginPath(); c.arc(0,0,R,0,7); c.clip();
  if(k===0||k===4){ const D=k?'#fff':'#211f2d'; c.fillStyle=c.strokeStyle=D;
    c.beginPath(); for(let i=0;i<5;i++) c.lineTo(...at(-Math.PI/2+i*1.2566,19)); c.closePath(); c.fill();
    for(let i=0;i<5;i++){ const a=-Math.PI/2+i*1.2566; // dikiş + kenar yaması
      c.lineWidth=4; c.beginPath(); c.moveTo(...at(a,19)); c.lineTo(...at(a,37)); c.moveTo(...at(a+.33,43)); c.lineTo(...at(a+.6283,37)); c.lineTo(...at(a+.9266,43)); c.moveTo(...at(a+.6283,37)); c.stroke();
      c.beginPath(); c.moveTo(...at(a,36)); c.lineTo(...at(a+.33,43)); c.lineTo(...at(a+.25,R)); c.arc(0,0,R,a+.25,a-.25,true); c.lineTo(...at(a-.33,43)); c.closePath(); c.fill(); } }
  else if(k===1) for(let i=0;i<3;i++){ c.save(); c.rotate(i*2.0944); c.fillStyle=['#1e6bff','#e8332a','#18a558'][i]; c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(10,-22,34,-26,58,-14); c.lineTo(58,16); c.bezierCurveTo(38,-4,18,-4,0,0); c.fill(); c.strokeStyle='#211f2d'; c.lineWidth=3; c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(18,-4,38,-4,58,16); c.stroke(); c.restore(); }
  else for(let i=0;i<4;i++){ c.save(); c.rotate(i*1.5708+.3); c.fillStyle=k===3?'#4b1fa8':'#ff6a1a'; c.beginPath(); c.moveTo(16,-20); c.lineTo(36,-8); c.lineTo(28,2); c.lineTo(58,14); c.lineTo(58,28); c.lineTo(14,8); c.lineTo(22,-3); c.closePath(); c.fill(); if(k===2){ c.fillStyle='#211f2d'; c.beginPath(); c.moveTo(14,8); c.lineTo(58,28); c.lineTo(54,36); c.closePath(); c.fill(); } c.restore(); }
  c.restore(); c.lineWidth=5.5; c.strokeStyle=INK; c.beginPath(); c.arc(0,0,R+2,0,7); c.stroke(); return sprites[id]=cv;
}
// Topun üzerindeki ışık, topla dönmez
function ballShade(){ if(sprites.bs) return sprites.bs; const cv=document.createElement('canvas'); cv.width=cv.height=128; const c=cv.getContext('2d'); const g=c.createRadialGradient(46,40,6,64,64,58); g.addColorStop(0,'#ffffffaa'); g.addColorStop(.3,'#ffffff00'); g.addColorStop(.65,'#1a183000'); g.addColorStop(1,'#1a1830aa'); c.fillStyle=g; c.beginPath(); c.arc(64,64,54,0,7); c.fill(); return sprites.bs=cv; }

/* ---------- Saha: gece vakti mahalle halı sahası ---------- */
const PAD=120;
function srnd(seed){ return ()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }; }
// Katmanlar: gök+apartmanlar, üç sıra taraftar, tel örgü+reklamlar, çim
// b: binalar [uzak,uzak yan,yakın,yakın yan] · w: pencereler · d: tribün karartması · g: çim · l: çizgi · f: projektör ışığı
const THEMES=[
  {sky:['#101a4a','#8a3f86'],b:['#2f2465','#271d56','#241a4d','#1b133d'],w:.42,d:.42,row:'#150f30',g:['#2fa84a','#0f5a30'],str:'rgba(190,255,140,.13)',l:'rgba(255,255,255,.88)',f:1,stars:1},
  {sky:['#3f9fe8','#d8f1ff'],b:['#a9bdd6','#93a9c6','#8198b8','#6f87aa'],w:.7,wc:'rgba(235,248,255,.75)',d:.12,row:'#54688c',g:['#52c048','#27873c'],str:'rgba(235,255,150,.2)',l:'rgba(255,255,255,.95)',f:0,sun:1,cl:'#ffffff'},
  {sky:['#28323f','#6d7d8e'],b:['#4a5767','#414d5c','#394554','#303b49'],w:.34,d:.4,row:'#1c2530',g:['#2c8850','#0f4733'],str:'rgba(170,230,190,.1)',l:'rgba(255,255,255,.8)',f:.75,cl:'#4a5666',wet:1},
  {sky:['#1d2c5e','#a9b7de'],b:['#3b4577','#323b69','#28305a','#20274b'],w:.5,d:.3,row:'#262f58',g:['#dfeef6','#7fa6bb'],str:'rgba(255,255,255,.35)',l:'rgba(38,84,150,.8)',f:.9,stars:.5,snow:1},
];
function buildStage(viewH,groundY,scale,th=0){ const T=THEMES[th]||THEMES[0];
  const w=W+PAD*2, L=[]; const mkc=()=>{ const cv=document.createElement('canvas'); cv.width=Math.round(w*scale); cv.height=Math.round(viewH*scale); const c=cv.getContext('2d'); c.scale(scale,scale); c.translate(PAD,0); L.push(cv); return c; };
  const hz=groundY-92; // çimin ufku
  const r=srnd(77);
  // 0 gök ve şehir
  let c=mkc(); c.fillStyle=vgrad(c,0,hz,...T.sky); c.fillRect(-PAD,0,w,viewH);
  if(T.stars) for(let i=0;i<70*T.stars;i++){ c.fillStyle=`rgba(255,255,255,${.2+r()*.6})`; const s=.8+r()*1.8; c.fillRect(-PAD+r()*w,r()*hz*.5,s,s); }
  if(T.stars){ c.fillStyle='#fff3cf'; c.beginPath(); c.arc(W-270,34,21,0,7); c.fill(); c.fillStyle='#1a2158'; c.beginPath(); c.arc(W-261,28,18.5,0,7); c.fill(); }
  if(T.sun){ const g=c.createRadialGradient(W-270,46,10,W-270,46,190); g.addColorStop(0,'#fffbe0'); g.addColorStop(.14,'#fff0a0'); g.addColorStop(.2,'rgba(255,240,170,.5)'); g.addColorStop(1,'rgba(255,240,170,0)'); c.fillStyle=g; c.fillRect(W-480,-150,420,400); }
  if(T.cl) for(let i=0;i<(T.wet?13:6);i++){ const x=-PAD+w*(i+.2+r()*.5)/(T.wet?13:6),y=16+r()*hz*.22,s=.8+r()*.8; c.fillStyle=T.cl; c.globalAlpha=T.wet?.75:.92; c.beginPath(); for(const [a,b,q] of [[-44,6,20],[-18,-6,27],[14,-10,31],[42,4,22]]){ c.moveTo(x+a*s+q*s,y+b*s); c.arc(x+a*s,y+b*s,q*s,0,7); } c.fill(); c.globalAlpha=1; }
  for(let lay=0;lay<2;lay++){ let x=-PAD; while(x<W+PAD){ const bw=70+r()*80,bh=(lay?110:170)+r()*110, y=hz-bh; c.fillStyle=lay?T.b[2]:T.b[0]; c.fillRect(x,y,bw,bh+20); c.fillStyle=lay?T.b[3]:T.b[1]; c.fillRect(x+bw-10,y,10,bh+20); if(T.snow){ c.fillStyle=lay?'#c9d6ef':'#9fb0d6'; c.beginPath(); c.roundRect(x-1,y-4,bw+2,7,3); c.fill(); } if(r()<.5){ c.fillStyle=T.b[3]; c.fillRect(x+bw*.3,y-14,22,14); c.fillRect(x+bw*.3+8,y-30,3,16); }
      for(let wy=y+12;wy<hz-20;wy+=21) for(let wx=x+9;wx<x+bw-20;wx+=19) if(r()<T.w){ c.fillStyle=T.wc||(r()<.8?`rgba(255,${190+r()*50|0},110,${.35+r()*.5})`:'rgba(120,210,255,.6)'); c.fillRect(wx,wy,9,12); }
      x+=bw+r()*8; } }
  // projektörler
  for(const x of [150,W-150]){ c.strokeStyle='#0e0a22'; c.lineWidth=11; c.beginPath(); c.moveTo(x,hz); c.lineTo(x,54); c.stroke(); c.strokeStyle='#4a4a78'; c.lineWidth=4; c.stroke(); c.fillStyle='#0e0a22'; c.fillRect(x-46,26,92,42); for(let i=0;i<4;i++)for(let j=0;j<2;j++){ c.fillStyle='#fffbe0'; c.beginPath(); c.arc(x-33+i*22,37+j*20,8,0,7); c.fill(); }
    if(!T.f) continue; c.globalAlpha=T.f; const g=c.createRadialGradient(x,48,8,x,48,240); g.addColorStop(0,'rgba(255,248,205,.75)'); g.addColorStop(.25,'rgba(255,240,180,.22)'); g.addColorStop(1,'rgba(255,240,180,0)'); c.fillStyle=g; c.fillRect(x-240,-190,480,480); c.globalAlpha=1; }
  // tribün ayrı çizilir (Crowd), burada yeri boş kalır
  // 4 tel örgü, ışık ipi, reklam panoları
  c=mkc(); c.strokeStyle='rgba(205,215,245,.13)'; c.lineWidth=1.4; c.beginPath(); for(let x=-PAD-300;x<W+PAD;x+=19){ c.moveTo(x,hz-140); c.lineTo(x+160,hz+6); c.moveTo(x+160,hz-140); c.lineTo(x,hz+6); } c.save(); c.beginPath(); c.rect(-PAD,hz-140,w,146); c.clip(); c.beginPath(); for(let x=-PAD-300;x<W+PAD+300;x+=19){ c.moveTo(x,hz-140); c.lineTo(x+160,hz+20); c.moveTo(x+160,hz-140); c.lineTo(x,hz+20); } c.stroke(); c.restore();
  c.fillStyle='#8e98bd'; c.fillRect(-PAD,hz-143,w,5); for(let x=0;x<=W;x+=160){ c.fillStyle='#59628a'; c.fillRect(x-3,hz-150,6,152); c.fillStyle='#aab3d6'; c.fillRect(x-3,hz-150,2,152); }
  for(let k=0;k<W/320;k++){ const a=k*320,b=a+320; c.strokeStyle='#120c28'; c.lineWidth=2.5; c.beginPath(); c.moveTo(a,hz-150); c.quadraticCurveTo((a+b)/2,hz-112,b,hz-150); c.stroke(); for(let i=1;i<10;i++){ const t=i/10,x=a+320*t,y=hz-150+76*t*(1-t)+3; const col=['#ffd447','#ff5a4a','#4ac3ff','#6cf07a'][i%4]; const g=c.createRadialGradient(x,y,1,x,y,15); g.addColorStop(0,col); g.addColorStop(.25,col+'66'); g.addColorStop(1,col+'00'); c.fillStyle=g; c.fillRect(x-15,y-15,30,30); } }
  // 5 çim
  c=mkc(); c.fillStyle=vgrad(c,hz,viewH,...T.g); c.fillRect(-PAD,hz+6,w,viewH-hz);
  const vp=x=>(x-W/2); const far=.8; for(let i=-12;i<12;i++) if(i%2===0){ const a=i*92,b=a+92; c.fillStyle=T.str; c.beginPath(); c.moveTo(W/2+a*far,hz+6); c.lineTo(W/2+b*far,hz+6); c.lineTo(W/2+b*1.45,viewH); c.lineTo(W/2+a*1.45,viewH); c.fill(); }
  c.fillStyle='rgba(6,20,30,.35)'; c.fillRect(-PAD,hz+6,w,9);
  if(T.wet) for(const [x,y,a] of [[250,62,70],[520,112,96],[830,66,84],[1040,116,74],[700,40,46],[380,150,80],[930,170,90]]){ c.fillStyle='rgba(190,215,230,.2)'; c.beginPath(); c.ellipse(x,hz+y,a,a*.13,0,0,7); c.fill(); c.fillStyle='rgba(235,245,255,.28)'; c.beginPath(); c.ellipse(x-a*.2,hz+y-a*.03,a*.5,a*.035,0,0,7); c.fill(); }
  if(T.snow){ c.fillStyle='rgba(70,150,95,.3)'; for(let i=0;i<34;i++){ const x=-PAD+r()*w,y=hz+26+r()*(viewH-hz-30),a=12+r()*34; c.beginPath(); c.ellipse(x,y,a,a*.17,0,0,7); c.fill(); } c.fillStyle='#ffffff'; for(let x=-PAD;x<w;x+=46){ c.beginPath(); c.ellipse(x,hz+10,32+r()*12,5+r()*4,0,0,7); c.fill(); } }
  c.strokeStyle=T.l; c.lineWidth=4; const yb=hz+30, yf=groundY+34; const X=(x,y)=>W/2+(x-W/2)*(1+(y-groundY)*.0016);
  const ln=(...p)=>{ c.beginPath(); p.forEach(([x,y],i)=>i?c.lineTo(X(x,y),y):c.moveTo(X(x,y),y)); c.stroke(); };
  ln([GOAL_X,yb],[W-GOAL_X,yb],[W-GOAL_X,yf],[GOAL_X,yf],[GOAL_X,yb]); ln([W/2,yb],[W/2,yf]);
  c.beginPath(); c.ellipse(W/2,(yb+yf)/2,104,27,0,0,7); c.stroke(); c.fillStyle=T.snow?T.l:'#fff'; c.beginPath(); c.ellipse(W/2,(yb+yf)/2,7,3,0,0,7); c.fill();
  ln([GOAL_X,yb+18],[270,yb+18],[270,yf-16],[GOAL_X,yf-16]); ln([W-GOAL_X,yb+18],[W-270,yb+18],[W-270,yf-16],[W-GOAL_X,yf-16]);
  for(let i=0;i<900;i++){ const y=hz+16+r()*(viewH-hz-16); c.strokeStyle=r()<.5?'rgba(255,255,190,.09)':'rgba(0,40,20,.16)'; c.lineWidth=1.5; const x=-PAD+r()*w; c.beginPath(); c.moveTo(x,y); c.lineTo(x+r()*4-2,y-5); c.stroke(); }
  for(const x of [250,1030]){ const g=c.createRadialGradient(x,groundY-20,10,x,groundY-20,380); g.addColorStop(0,'rgba(255,255,200,.2)'); g.addColorStop(1,'rgba(255,255,200,0)'); c.fillStyle=g; c.fillRect(x-380,hz+6,760,viewH-hz); }
  c.fillStyle=vgrad(c,groundY+36,viewH,'rgba(8,10,34,0)','rgba(8,10,34,.72)'); c.fillRect(-PAD,groundY+36,w,viewH);
  return L;
}
/* ---------- Tribün: sakin, yumuşak ve biraz karanlık; oyunun arkasında kalır ----------
   Her taraftar hazır parçalardan basılır: gövde+baş sabit, kollar 6 basamaklı poz. Zıplama yoktur. */
const CROWD_H=132;
class Crowd{
  constructor(T,w,scale){ this.T=T; this.w=w; this.k=Math.min(scale,1)*.8; /* düşük çözünürlük: hafif bulanık, göz yormaz */ this.cv=document.createElement('canvas'); this.cv.width=Math.round(w*this.k); this.cv.height=Math.round(CROWD_H*this.k); this.c=this.cv.getContext('2d'); this.cv2=document.createElement('canvas'); this.cv2.width=this.cv.width; this.cv2.height=this.cv.height; this.c2=this.cv2.getContext('2d'); this.bas=0; this.last=-9; this.up=0; this.make(); this.paint(0); }
  make(){ const r=srnd(77),T=this.T,mute=(q,a)=>mix(q,T.row,a), S=this.S=[], shirt=['#a94a42','#b98f3e','#4b6f9e','#4f8a5a','#c9ccd6','#6f5a94','#3a4056','#7d8596','#8b5a44','#2f3547'], skin=['#e6bd9b','#cf9a74','#a9724c','#7d5138','#edcbae'], hair=['#1f1a1a','#3a2a20','#5e4230','#8b8b92','#a98352','#14161f'];
    const u=2; for(let v=0;v<18;v++){ const sh=shirt[(v*7+(r()*3|0))%10],sk=skin[r()*5|0],ha=hair[r()*6|0],kind=v%6, fr=[]; // kind: saç biçimi
      for(let a=0;a<6;a++){ const cv=document.createElement('canvas'); cv.width=64*u; cv.height=96*u; const c=cv.getContext('2d'); c.scale(u,u); c.translate(32,42); c.lineCap=c.lineJoin='round'; const q=a/5;
        const arm=d=>{ const ex=d*(17+q*5),ey=26-q*24,hx=d*(9+q*10),hy=34-q*52; c.strokeStyle=mix(sh,'#0b0a18',.22); c.lineWidth=7.5; c.beginPath(); c.moveTo(d*13,16); c.lineTo(ex,ey); c.stroke(); c.lineWidth=6; c.strokeStyle=q>.3?sk:mix(sh,'#0b0a18',.12); c.lineTo(hx,hy); c.beginPath(); c.moveTo(ex,ey); c.lineTo(hx,hy); c.stroke(); c.fillStyle=sk; c.beginPath(); c.arc(hx,hy,3.7,0,7); c.fill(); };
        if(a>2){ arm(-1); arm(1); }
        c.fillStyle=mix(sk,'#2a1420',.28); c.fillRect(-4.5,6,9,8); // boyun
        c.fillStyle=vgrad(c,10,54,mix(sh,'#ffffff',.08),mix(sh,'#0b0a18',.4)); c.beginPath(); c.moveTo(-6,11); c.bezierCurveTo(-17,12,-19,20,-19,34); c.lineTo(-18,54); c.lineTo(18,54); c.lineTo(19,34); c.bezierCurveTo(19,20,17,12,6,11); c.quadraticCurveTo(0,16,-6,11); c.fill();
        if(v%5===2){ c.strokeStyle='#d9dce6'; c.lineWidth=5; c.beginPath(); c.moveTo(-8,13); c.quadraticCurveTo(0,20,8,13); c.stroke(); c.lineWidth=5; c.beginPath(); c.moveTo(5,16); c.lineTo(7,32); c.stroke(); } // atkı
        if(kind===4){ c.fillStyle=ha; c.beginPath(); c.ellipse(0,0,12,15,0,0,7); c.fill(); } // uzun saç
        const g=c.createRadialGradient(-3,-4,2,0,0,13); g.addColorStop(0,mix(sk,'#ffffff',.12)); g.addColorStop(1,mix(sk,'#3a1c22',.3)); c.fillStyle=g; c.beginPath(); c.ellipse(0,-1,9.2,11.2,0,0,7); c.fill();
        c.fillStyle=ha; if(kind===5){ c.fillStyle=mix(sh,'#0b0a18',.3); c.beginPath(); c.ellipse(0,-6,10,8.5,0,Math.PI,0); c.fill(); c.fillRect(-10,-7,21,2.6); } else if(kind!==3){ c.beginPath(); c.ellipse(0,-5,10,8.6,0,Math.PI*.96,Math.PI*2.04); c.quadraticCurveTo(kind===1?6:2,-7,-9,-4); c.fill(); } else { c.fillRect(-9.6,-4,2.4,6); c.fillRect(7.2,-4,2.4,6); }
        c.fillStyle='rgba(30,16,26,.75)'; c.fillRect(-4.6,-2,2.2,1.8); c.fillRect(2.4,-2,2.2,1.8); c.fillStyle='rgba(90,30,36,.6)'; c.fillRect(-2.6,5,5.2,a>3?2.6:1.2);
        if(a<=2){ arm(-1); arm(1); }
        fr.push(cv); } S.push(fr); }
    this.F=[]; for(let row=0;row<3;row++){ const z=.8+row*.12; for(let x=-10+(row%2)*17;x<this.w+20;x+=37*z+r()*4) this.F.push({x,y:30+row*31+r()*4,z,v:r()*18|0,ph:r()*6.28,sp:.7+r()*.6,j:r(),row}); } }
  // Tribün bir karede birden değil, üç karede parça parça hazırlanır; bitince ekrana geçer. Yük kareler arasında eşit dağılır
  paint(t){ this.dilim(t,0,1e9); this.gec(); }
  gec(){ const v=this.cv,c=this.c; this.cv=this.cv2; this.c=this.c2; this.cv2=v; this.c2=c; this.bas=0; }
  dilim(t,i0,i1){ const c=this.c2,k=this.k,T=this.T; c.setTransform(k,0,0,k,0,0); if(!i0){ this.row=-1; c.fillStyle=vgrad(c,0,CROWD_H,T.row,mix(T.row,'#000000',.25)); c.fillRect(0,0,this.w,CROWD_H); }
    let row=this.row; for(let i=i0;i<i1&&i<this.F.length;i++){ const f=this.F[i]; if(f.row!==row){ if(row>=0){ c.fillStyle=T.row; c.globalAlpha=.3; c.fillRect(0,0,this.w,CROWD_H); c.globalAlpha=1; } row=f.row; c.fillStyle=mix(T.row,'#000000',.3); c.fillRect(0,f.y+26*f.z,this.w,4); }
      // kollar: maçta çoğu kucakta, birkaçı arada alkışlar; golde yarısı yavaşça kaldırır
      const w=Math.sin(t*f.sp+f.ph), idle=f.j>.86?Math.max(0,w)*1.6:0, cheer=this.up*(f.j<.6?4.1+Math.sin(t*3.2+f.ph)*.7:1.4+Math.sin(t*3.2+f.ph)*.5), a=clamp(Math.round(Math.max(idle,cheer)),0,5), z=f.z; c.drawImage(this.S[f.v][a],f.x-32*z+w*1.1,f.y-42*z+Math.sin(t*f.sp*.8+f.ph*2)*.6,64*z,96*z); } this.row=row; }
  draw(ctx,x,y,t,dt,goal,still){ this.up+=((goal?1:0)-this.up)*Math.min(1,dt*(goal?5:2.6)); if(!still){ const N=this.F.length,P=Math.ceil(N/3); if(this.bas){ this.dilim(this.pt,this.bas,this.bas+P); this.bas+=P; if(this.bas>=N) this.gec(); } else if(Math.abs(t-this.last)>1/18){ this.last=this.pt=t; this.dilim(t,0,P); this.bas=P; } } ctx.drawImage(this.cv,x,y,this.w,CROWD_H); }
}
// Reklam panoları: iki kale arasında 4 göz. Uzun yazı iki göz kaplar; dizilişler sırayla döner.
const ADS={kb:['KÂĞITSIZ BANKACILIK','#0d86c8','#ffffff'],qbr:['QBR','#6d28b8','#ffe04a'],on:['ONAYYY VARRR','#15902a','#fff6c8'],psm:['PSM MUTABAKAT','#c81d14','#ffffff'],sube:['ŞUBE KOORDİNASYON VE İŞ GELİŞTİRME','#ffc425','#3a1600',2],mut:['MUTABAKAT','#e8541a','#ffffff'],vibe:['VIBE CODING','#101426','#5dffb0']};
const AD_SETS=[['mut','sube','vibe'],['kb','psm','on','qbr'],['sube','mut','kb'],['vibe','psm','sube'],['qbr','mut','on','kb'],['psm','sube','vibe']];
const adW=()=>(W-GOAL_X*2)/4;
function adSprite(k){ const id='ad'+k; if(sprites[id]) return sprites[id]; const [t,bg,fg,n=1]=ADS[k],w=adW()*n,cv=document.createElement('canvas'); cv.width=w*2; cv.height=80; const c=cv.getContext('2d'); c.scale(2,2);
  c.fillStyle='#0c0820'; c.fillRect(0,0,w,40); c.fillStyle=vgrad(c,3,37,lt(bg,.12),dk(bg,.2)); c.fillRect(3,3,w-6,34); c.fillStyle=fg; let fs=28; const f=()=>c.font=`italic 800 ${fs}px "Barlow Condensed",sans-serif`; f(); while(c.measureText(t).width>w-26){ fs--; f(); } c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,w/2,21); return sprites[id]=cv; }
function goalSprite(front){ // sol kale; sağ kale aynalanır. Direkler dik, üst direk düz. arka: file, ön: direkler
  const H=GOAL_H-GOAL_B,k='goal'+front+H; if(sprites[k]) return sprites[k];
  const cv=document.createElement('canvas'); const U=Math.max(260,H+30); cv.width=360; cv.height=(U+40)*2; const c=cv.getContext('2d'); c.scale(2,2); c.translate(20,U); // (0,0)=dış alt köşe zemin
  const G=GOAL_X,B=2,F=20; // B: arka direk, F: ön direğin yere bastığı yer
  c.lineCap='round'; c.lineJoin='round';
  const post=(x1,y1,x2,y2,w)=>{ c.strokeStyle=INK; c.lineWidth=w+6; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); };
  const fill=(x1,y1,x2,y2,w)=>{ c.strokeStyle='#f4f6fb'; c.lineWidth=w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); const v=x1===x2; c.strokeStyle='#aeb7cf'; c.lineWidth=w*.28; c.beginPath(); c.moveTo(x1+(v?w*.28:0),y1+(v?0:w*.28)); c.lineTo(x2+(v?w*.28:0),y2+(v?0:w*.28)); c.stroke(); };
  const net=(al,w,st)=>{ c.strokeStyle=`rgba(240,245,255,${al})`; c.lineWidth=w; c.beginPath(); for(let x=B+st;x<G-2;x+=st){ c.moveTo(x,-H); c.lineTo(x,F); } for(let y=-H+st;y<F-2;y+=st){ c.moveTo(B,y); c.lineTo(G,y); } c.stroke(); };
  if(!front){ c.fillStyle='rgba(10,8,34,.3)'; c.fillRect(B,-H,G-B,H+F); net(.34,1.3,11); }
  else { net(.5,1.5,14); const L=[[B,-H,B,F,6],[B,F,G,F,3],[B,-H,G,-H,9],[G,-H,G,F,10]]; L.forEach(l=>post(...l)); L.forEach(l=>fill(...l)); }
  return sprites[k]=cv;
}
