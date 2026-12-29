// Eski telefonlar: yuvarlak köşeli kutu desteği yoksa ekle
if(typeof CanvasRenderingContext2D!=='undefined') for(const C of [CanvasRenderingContext2D,window.Path2D]) if(C&&!C.prototype.roundRect) C.prototype.roundRect=function(x,y,w,h,r){ r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2)); this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath(); };
// Karakter kafaları, kramponlar, top ve saha: hepsi kodla çizilir.
// Kafa tasarım kutusu: merkez (0,0), yaklaşık ±100 birim, yüz sağa bakar.
const INK='#170d1c';
const mix=(a,b,t)=>{ const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)), p=h(a),q=h(b); return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const dk=(c,t)=>mix(c,'#1a0b20',t), lt=(c,t)=>mix(c,'#ffffff',t);

const FACE='M-60,-34 C-62,-92 62,-98 68,-34 C71,-12 71,8 67,26 C62,56 42,88 12,90 C-18,90 -46,66 -56,30 Z';
const HEADS={
  burakcan:{ skin:'#f7d2b4', hair:'#4b2f20', eye:'#5a3d22', brow:'#3a2417', nose:1.2, hook:1, calm:1, stub:'#a07a62', jaw:-3,
    fade:'M-60,-40 C-66,-20 -62,0 -56,16 L-44,10 C-48,-12 -46,-30 -36,-50Z',
    front:'M68,-40 C80,-62 74,-84 58,-92 L56,-106 L38,-101 L28,-116 L10,-105 L-8,-116 L-22,-102 L-42,-104 L-50,-88 C-72,-76 -76,-42 -66,-6 L-56,2 C-54,-18 -48,-36 -36,-48 C-18,-54 -6,-60 6,-54 L20,-64 L32,-54 L46,-62 Z',
    lines:['M50,-72 C40,-90 24,-94 8,-92','M26,-72 C10,-88 -12,-90 -30,-82','M-6,-66 C-26,-76 -46,-66 -56,-42'] },
  zubeyir:{ skin:'#e8b48c', hair:'#2a1d1a', eye:'#4d3a22', brow:'#241814', nose:1.1, eyes:1.36, lid:.24, stub:'#5a4238', jaw:-4,
    front:'M69,-34 C78,-66 66,-92 40,-104 L30,-92 L16,-112 L4,-96 L-16,-112 L-24,-96 L-46,-100 L-50,-86 C-76,-72 -78,-30 -66,6 L-54,8 C-56,-14 -52,-36 -40,-50 C-10,-60 30,-62 52,-58 C62,-52 66,-44 69,-34Z',
    lines:['M34,-88 C10,-84 -20,-84 -44,-72'] },
  taha:{ skin:'#e9ac86', hair:'#3a2318', eye:'#4b3421', brow:'#2c1910', nose:1.2, wide:1.09, jaw:4,
    back:'M20,-90 C-60,-110 -100,-60 -92,0 C-88,30 -80,52 -62,62 L-40,20 Z',
    front:'M74,-22 C92,-70 58,-114 4,-112 C-58,-112 -96,-70 -88,-8 C-86,14 -78,34 -66,46 L-46,44 C-52,24 -52,-2 -44,-26 C-26,-38 -8,-48 6,-64 C26,-50 52,-44 74,-22Z',
    lines:['M6,-64 C-30,-70 -60,-50 -74,-14','M10,-70 C36,-74 60,-60 72,-38','M0,-86 C-34,-92 -66,-70 -78,-38'] },
  kerem:{ skin:'#e6ae88', hair:'#231a1c', eye:'#3d2d1c', brow:'#1c1214', mono:1, nose:1.25, stub:'#4a383a', beard:'light', pop:1,
    front:'M68,-40 C70,-84 34,-104 -4,-102 C-52,-100 -78,-66 -70,-14 L-60,10 L-50,8 C-54,-10 -52,-28 -44,-42 C-24,-58 34,-62 54,-56 Z', lines:['M44,-70 C14,-80 -20,-78 -50,-56'] },
  burak:{ skin:'#e4ad86', hair:'#4a2d1b', eye:'#56743f', brow:'#4a2f1c', nose:1.05, ear:1.35, stub:'#a27856', jaw:-2,
    bun:[-34,-106,24], front:'M66,-44 C62,-88 24,-104 -10,-102 C-54,-98 -78,-62 -68,-10 L-58,6 C-56,-16 -50,-34 -38,-48 C-12,-66 40,-68 66,-44Z',
    lines:['M58,-58 C28,-86 -8,-94 -30,-96','M34,-66 C10,-82 -12,-90 -32,-94','M-46,-44 C-52,-66 -46,-84 -34,-94'], band:'#23262e', bandY:8 },
  cihad:{ glass:['yuv','#2b2f3a',5], skin:'#dfa277', hair:'#4a2f1d', eye:'#4f3a20', brow:'#3a2315', nose:1.15, beard:'full', bcol:'#5a3a22', jaw:5,
    back:'M30,-96 C-36,-124 -98,-84 -94,-14 C-94,20 -108,44 -102,72 C-92,92 -66,92 -46,82 C-34,76 -34,50 -36,24 L-20,-40 Z',
    front:'M74,-14 C92,-66 62,-116 8,-114 C-54,-118 -98,-72 -90,-6 C-90,20 -98,42 -90,66 C-74,78 -56,68 -52,46 C-48,24 -54,2 -50,-20 C-44,-42 -18,-56 12,-74 C40,-62 60,-42 74,-14Z',
    lines:['M10,-76 C-26,-76 -62,-48 -70,8 C-72,28 -78,42 -76,58','M8,-94 C-36,-96 -76,-60 -82,-4','M18,-82 C44,-78 64,-56 72,-30'] },
  omer:{ glass:['yuv','#e8c15a',3.5], skin:'#a86d45', hair:'#1b1314', eye:'#33210f', brow:'#160d0c', nose:1.2, lips:1, beard:'full', bcol:'#1e1413', jaw:4,
    bun:[-78,-62,25], front:'M66,-44 C60,-90 24,-102 -10,-100 C-56,-98 -80,-62 -68,-14 L-58,4 C-56,-18 -50,-36 -38,-48 C-10,-66 42,-66 66,-44Z',
    lines:['M58,-58 C20,-84 -30,-84 -62,-64','M44,-60 C10,-74 -30,-70 -62,-54','M20,-62 C-8,-66 -36,-58 -60,-44'] },
  anil:{ glass:['kare','#2b2f3a',5], skin:'#e9b48c', hair:'#1f1715', eye:'#4a3420', brow:'#1b1210', nose:1.2, stub:'#6b5145',
    curls:1, front:'M68,-38 C74,-78 40,-104 -4,-102 C-52,-100 -80,-64 -72,-12 L-60,14 L-50,8 C-54,-14 -50,-32 -38,-46 C-8,-56 40,-58 68,-38Z' },
  bilal:{ skin:'#f3c49f', hair:'#b9853f', eye:'#4f86b8', brow:'#7d5726', nose:1.08, beard:'light', stub:'#b5803f', jaw:-1,
    back:'M0,-90 C-60,-108 -100,-62 -92,-8 C-90,10 -102,22 -94,38 C-88,50 -100,60 -90,74 C-76,82 -60,74 -48,62 C-40,50 -44,30 -36,20 L-30,-30Z',
    front:'M66,-46 C72,-84 40,-112 -6,-110 C-60,-106 -92,-66 -86,-14 C-84,0 -94,12 -88,26 C-84,38 -92,46 -84,60 C-72,62 -60,52 -58,38 C-64,26 -52,14 -56,2 C-58,-14 -46,-46 -8,-60 C20,-68 48,-62 66,-46Z',
    lines:['M56,-64 C24,-92 -34,-90 -68,-44','M50,-80 C20,-104 -30,-102 -62,-74','M-66,-20 C-76,-4 -66,8 -74,20 C-80,32 -68,40 -76,52'], band:'#23262e' },
  arda:{ glass:['yuv','#d9dde6',3.5], skin:'#f6cfae', hair:'#d9ac55', eye:'#5b8a6a', brow:'#8a6128', nose:1, calm:1, beard:'light', stub:'#c99a62', stud:1, cheek:1,
    fade:'M-60,-44 C-66,-20 -62,4 -57,20 L-44,14 C-48,-12 -46,-32 -36,-54Z',
    front:'M70,-48 C92,-70 90,-104 62,-112 C46,-128 14,-124 -4,-112 C-30,-114 -52,-100 -58,-80 C-70,-66 -70,-46 -64,-30 C-56,-40 -48,-48 -38,-52 C-14,-62 18,-58 40,-66 C54,-64 64,-58 70,-48Z',
    lines:['M66,-66 C62,-92 30,-104 0,-94','M44,-70 C30,-88 0,-92 -30,-78','M72,-84 C58,-108 30,-114 6,-106','M10,-64 C-10,-78 -34,-74 -52,-56'] },
};

function P(c,d,fill,stroke,w=6){ const p=new Path2D(d); if(fill){c.fillStyle=fill;c.fill(p);} if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);} return p; }
function vgrad(c,y0,y1,a,b){ const g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; }

function drawHead(c,def,ex){ // ex: n normal, g diş sıkma, h sevinç, s sersem
  const h=HEADS[def.id], skin=h.skin, sh=dk(skin,.2), sh2=dk(skin,.38);
  c.save(); c.lineJoin='round'; c.lineCap='round';
  const hair=vgrad(c,-115,70,lt(h.hair,.16),dk(h.hair,.35));
  if(h.back) P(c,h.back,vgrad(c,-100,100,dk(h.hair,.12),dk(h.hair,.5)),INK,7);
  if(h.bun){ const [x,y,r]=h.bun; c.beginPath(); c.arc(x,y,r,0,7); c.fillStyle=hair; c.fill(); c.lineWidth=7; c.strokeStyle=INK; c.stroke(); c.beginPath(); c.arc(x+2,y+2,r*.55,.6,4.2); c.lineWidth=4; c.strokeStyle=dk(h.hair,.55); c.stroke(); }
  // yaka
  if(h.pop){ P(c,'M-66,66 C-78,84 -70,104 -58,108 L44,108 C62,102 66,82 54,62 C40,92 -30,98 -66,66Z',vgrad(c,60,108,lt(def.col,.25),dk(def.col,.3)),INK,6); }
  // kulak
  const er=(h.ear||1); c.save(); c.translate(-54,6); c.scale(er,er); c.beginPath(); c.ellipse(-4,0,15,21,-.15,0,7); c.fillStyle=sh; c.fill(); c.lineWidth=6/er; c.strokeStyle=INK; c.stroke(); c.beginPath(); c.ellipse(-3,1,7,11,-.15,.5,5); c.lineWidth=4; c.strokeStyle=sh2; c.stroke(); c.restore();
  if(h.stud){ c.beginPath(); c.arc(-62,22,6,0,7); c.fillStyle='#fff'; c.fill(); c.lineWidth=3; c.strokeStyle=INK; c.stroke(); }
  // yüz
  c.save(); c.scale(h.wide||1,1); 
  const face=new Path2D(FACE); c.fillStyle=skin; c.fill(face); c.save(); c.clip(face);
  let g=c.createRadialGradient(34,-26,10,10,0,112); g.addColorStop(0,lt(skin,.28)); g.addColorStop(.45,skin); g.addColorStop(1,sh2); c.fillStyle=g; c.fillRect(-110,-110,220,220);
  P(c,'M-60,-30 C-44,20 -30,66 20,92 L-70,100 Z',sh+'99');           // ense gölgesi
  c.fillStyle='#ff6a4a30'; c.beginPath(); c.ellipse(-8,30,19,13,0,0,7); c.fill(); c.beginPath(); c.ellipse(58,28,10,12,0,0,7); c.fill();
  if(h.cheek){ c.strokeStyle=sh2+'88'; c.lineWidth=5; c.stroke(new Path2D('M-40,26 C-28,34 -18,44 -12,58')); }
  if(h.stub){ c.fillStyle=h.stub+'55'; c.beginPath(); c.moveTo(-60,14); c.bezierCurveTo(-30,24,-10,46,8,34); c.bezierCurveTo(24,28,44,28,56,36); c.lineTo(74,20); c.lineTo(60,100); c.lineTo(-60,100); c.fill(); }
  if(h.beard==='full'){ P(c,'M-60,4 C-46,20 -40,44 -18,40 C-6,30 4,26 20,28 C36,24 48,26 58,36 C64,32 68,22 72,10 L72,100 L-60,100Z',vgrad(c,10,92,lt(h.bcol,.08),dk(h.bcol,.4))); }
  if(h.beard==='light'){ c.globalAlpha=.8; P(c,'M-60,6 C-46,26 -36,50 -12,46 C0,34 8,30 22,31 C38,28 48,30 56,40 C64,34 68,24 72,14 L72,100 L-60,100Z',h.stub); c.globalAlpha=1; }
  if(h.beard==='goat'){ P(c,'M-6,36 C6,26 44,26 54,38 C58,60 44,86 18,88 C-2,84 -10,60 -6,36Z',vgrad(c,30,90,lt(h.bcol,.1),dk(h.bcol,.3))); }
  if(h.fade) P(c,h.fade,h.hair+'aa');
  if(h.shave){ c.strokeStyle=skin; c.lineWidth=4; for(const d of ['M-58,-34 L-34,-46','M-60,-22 L-40,-32']) c.stroke(new Path2D(d)); }
  c.restore(); c.lineWidth=7; c.strokeStyle=INK; c.stroke(face); c.restore();
  if(h.burns) P(c,h.burns,dk(h.hair,.15),INK,4);
  mouth(c,h,ex,skin);
  // gözler
  const ez=h.eyes||1, lid=ex==='h'?0:(h.lid??.16);
  for(const [x,y,r] of [[2,-6,17],[45,-6,14]]){
    c.save(); c.translate(x,y);
    if(ex==='s'){ c.lineWidth=6; c.strokeStyle=INK; c.beginPath(); c.moveTo(-9,-9); c.lineTo(9,9); c.moveTo(9,-9); c.lineTo(-9,9); c.stroke(); c.restore(); continue; }
    if(ex==='h'){ c.lineWidth=7; c.strokeStyle=INK; c.beginPath(); c.arc(0,6,r*.8,Math.PI*1.08,Math.PI*1.92); c.stroke(); c.restore(); continue; }
    c.scale(ez,ez); const e=new Path2D(); e.ellipse(0,0,r,r*(ex==='g'?.62:.8),0,0,7); c.fillStyle='#fff'; c.fill(e); c.save(); c.clip(e);
    c.fillStyle='#b9c6dd88'; c.fillRect(-30,-22,60,12);
    const ix=5; c.fillStyle=h.eye; c.beginPath(); c.arc(ix,1,r*.56,0,7); c.fill(); c.lineWidth=2.5; c.strokeStyle=dk(h.eye,.6); c.stroke(); c.fillStyle='#0c0710'; c.beginPath(); c.arc(ix+1,1,r*.29,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(ix+4,-4,r*.17,0,7); c.fill();
    if(lid){ c.fillStyle=sh; c.fillRect(-30,-30,60,30-r*.8+r*1.6*lid); c.fillStyle=INK; c.fillRect(-30,-r*.8+r*1.6*lid-2,60,4); }
    c.restore(); c.lineWidth=5/ez; c.strokeStyle=INK; c.stroke(e); c.restore();
  }
  // burun
  if(h.hook){ // yumuşak kemerli, ucu hafif aşağı bakan düzgün burun
    const d='M34,-9 C41,-5 45,3 47,11 C49,18 52,23 50,28 C47,33 41,30 37,31 C31,33 24,31 24,25'; P(c,d+' C25,20 30,16 31,8 C32,1 31,-5 34,-9Z',lt(skin,.1)); P(c,d,null,INK,4.4); c.fillStyle='#ffffff66'; c.beginPath(); c.ellipse(42,9,2.4,7,-.25,0,7); c.fill();
  } else {  const n=h.nose; c.save(); c.translate(30,6); c.scale(n,n); P(c,'M2,-14 C6,0 14,8 13,16 C10,24 -6,23 -9,16 C-10,11 -6,9 -3,10',lt(skin,.1)); P(c,'M4,-12 C7,0 15,8 13,16 C10,24 -6,23 -9,16',null,INK,4.6); c.fillStyle='#ffffff66'; c.beginPath(); c.ellipse(5,8,3,5,0,0,7); c.fill(); c.restore(); }
  // kaşlar
  const br=dk(h.brow,.1);
  if(ex==='h'){ P(c,'M-20,-30 C-10,-42 10,-42 20,-32 L18,-26 C8,-34 -8,-34 -18,-24Z',br,INK,2.5); P(c,'M34,-32 C42,-42 56,-40 62,-30 L58,-25 C52,-33 44,-34 37,-27Z',br,INK,2.5); }
  else if(ex==='s'){ P(c,'M-22,-24 C-10,-36 8,-38 18,-36 L18,-29 C6,-31 -8,-28 -19,-18Z',br,INK,2.5); P(c,'M34,-36 C44,-36 56,-30 62,-20 L57,-16 C52,-24 44,-29 35,-29Z',br,INK,2.5); }
  else if(h.calm&&ex==='n'){ P(c,'M-24,-30 C-10,-39 10,-36 25,-25 L23,-17 C8,-26 -8,-28 -22,-22Z',br,INK,2.5); P(c,'M34,-21 C42,-32 54,-35 65,-31 L64,-23 C55,-26 46,-23 38,-15Z',br,INK,2.5); }
  else { P(c,'M-26,-34 C-12,-40 10,-32 25,-17 L22,-8 C8,-18 -10,-24 -24,-24Z',br,INK,2.5); P(c,'M33,-9 C40,-20 54,-30 66,-32 L66,-23 C56,-20 46,-14 40,-4Z',br,INK,2.5); if(h.mono) P(c,'M20,-18 L36,-14 L34,-6 L20,-9Z',br); }
  // gözlük: sapı saçın altında kalır, camı hafif parlar
  if(h.glass){ const [k,col,w]=h.glass; const L=k==='yuv'?[[1,-4,24,22],[48,-4,17,20]]:[[0,-4,26,18],[49,-4,18,17]], q=new Path2D();
    for(const [x,y,a,b] of L){ const e=new Path2D(); if(k==='yuv') e.ellipse(x,y,a,b,0,0,7); else e.roundRect(x-a,y-b,a*2,b*2,8); c.fillStyle='#dff3ff2e'; c.fill(e); c.save(); c.clip(e); c.strokeStyle='#ffffff8c'; c.lineWidth=4; c.beginPath(); c.moveTo(x-a*.75,y+b*.1); c.lineTo(x-a*.15,y-b*.85); c.stroke(); c.restore(); q.addPath(e); }
    q.addPath(new Path2D('M25,-8 C28,-12 30,-11 '+(k==='yuv'?31:31)+',-7 M-'+(k==='yuv'?23:26)+',-7 L-56,-10')); c.lineWidth=w+4.5; c.strokeStyle=INK; c.stroke(q); c.lineWidth=w; c.strokeStyle=col; c.stroke(q); }
  // saç
  if(h.front){ const p=P(c,h.front,hair,INK,7); c.save(); c.clip(p); c.strokeStyle=lt(h.hair,.3); c.globalAlpha=.55; c.lineWidth=9; c.beginPath(); c.arc(8,-18,72,Math.PI*1.2,Math.PI*1.62); c.stroke(); c.globalAlpha=1; c.strokeStyle=dk(h.hair,.5); c.lineWidth=4; (h.lines||[]).forEach(l=>c.stroke(new Path2D(l))); c.restore(); }
  if(h.curls){ for(const [x,y,r] of [[60,-52,15],[42,-66,17],[20,-74,18],[-4,-72,18],[34,-90,18],[8,-100,19],[-22,-96,19],[-46,-82,19],[-28,-66,17],[-62,-60,18],[-72,-36,16],[-52,-40,15],[-68,-12,14],[56,-78,14]]){ c.beginPath(); c.arc(x,y,r,0,7); c.fillStyle=vgrad(c,y-r,y+r,lt(h.hair,.2),h.hair); c.fill(); c.lineWidth=5; c.strokeStyle=INK; c.stroke(); c.beginPath(); c.arc(x+1,y+1,r*.45,1,5.2); c.lineWidth=3; c.strokeStyle=lt(h.hair,.34); c.stroke(); } }
  if(h.band){ const y=h.bandY||0; const d=`M${70},${-50+y} C30,${-78+y} -40,${-74+y} -82,${-28+y}`; c.lineWidth=17; c.strokeStyle=INK; c.stroke(new Path2D(d)); c.lineWidth=9; c.strokeStyle=h.band; c.stroke(new Path2D(d)); }
  c.restore();
}
function mouth(c,h,ex,skin){
  const lip=h.lips?'#7a4334':dk(skin,.4), y=h.jaw||0;
  c.save(); c.translate(h.hook?-3:0,y*.5+(h.hook?4:0));
  if(ex==='h'){ const p=P(c,'M-2,40 C14,48 40,46 56,38 C56,62 40,76 24,75 C10,74 0,60 -2,40Z','#5b0f1c',INK,5); c.save(); c.clip(p); c.fillStyle='#fff'; c.fillRect(-10,34,80,17); c.fillStyle='#f0607a'; c.beginPath(); c.ellipse(26,76,18,11,0,0,7); c.fill(); c.restore(); }
  else if(ex==='s'){ P(c,'M4,56 C12,46 20,62 28,52 C36,44 42,58 50,50',null,INK,6); }
  else if(ex==='g'){ const p=P(c,'M-2,46 C10,38 42,36 55,42 C60,52 56,64 48,66 C34,70 14,70 4,66 C-4,62 -6,54 -2,46Z','#fff',INK,5.5); c.save(); c.clip(p); c.strokeStyle='#9aa3b8'; c.lineWidth=3; for(let x=6;x<56;x+=10){ c.beginPath(); c.moveTo(x,34); c.lineTo(x,72); c.stroke(); } c.beginPath(); c.moveTo(-8,54); c.lineTo(62,53); c.stroke(); c.restore(); }
  else if(h.calm){ P(c,'M4,50 C18,57 38,54 53,43',null,INK,6); P(c,'M52,38 C56,41 57,45 55,48',null,INK,4); P(c,'M18,64 C26,67 36,65 42,61',null,lip,4); }
  else { P(c,'M4,54 C18,49 38,48 52,45',null,INK,6); P(c,'M14,63 C24,66 36,65 42,61',null,lip,4); }
  c.restore();
}

const sprites={};
function headSprite(def,ex){
  const k=def.id+ex; if(sprites[k]) return sprites[k];
  const S=440,cv=document.createElement('canvas'); cv.width=cv.height=S; const c=cv.getContext('2d'); c.translate(S/2,S/2+S*.03); c.scale(S/264,S/264);
  if(def.img&&def._im){ const R=88; c.beginPath(); c.arc(0,0,R,0,7); c.lineWidth=8; c.strokeStyle=INK; c.stroke(); c.save(); c.clip(); c.drawImage(def._im,-R,-R,2*R,2*R); c.restore(); }
  else drawHead(c,def,ex);
  return sprites[k]=cv;
}
// Gerçek resim gelirse data.js'te img alanına yazmak yeterli
PLAYERS.forEach(p=>{ if(p.img){ const im=new Image(); im.onload=()=>{ p._im=im; Object.keys(sprites).forEach(k=>k.startsWith(p.id)&&delete sprites[k]); }; im.src=p.img; } });

function bootSprite(def){
  const k='boot'+def.id; if(sprites[k]) return sprites[k];
  const cv=document.createElement('canvas'); cv.width=260; cv.height=180; const c=cv.getContext('2d'); c.scale(2,2); c.lineJoin='round'; c.lineCap='round';
  // 1. katman: dişler (tabanın altında) · 2. çorap · 3. gövde · 4. vurgular
  c.fillStyle='#eef1f7'; c.strokeStyle=INK; c.lineWidth=4; for(const x of [23,42,74,93]){ c.beginPath(); c.roundRect(x,68,11,15,2.5); c.fill(); c.stroke(); }
  P(c,'M22,6 L56,6 L58,34 L22,36Z',vgrad(c,4,36,'#ffffff','#c9cfdd'),INK,5); c.fillStyle=def.col; c.fillRect(25,12,29,7);
  // krampon
  P(c,'M18,30 C30,38 46,34 58,28 C74,40 98,44 110,54 C118,62 116,72 108,73 L20,73 C10,70 12,44 18,30Z',vgrad(c,28,74,lt(def.col,.3),dk(def.col,.35)),INK,5.5);
  P(c,'M20,62 C50,66 90,60 113,64',null,'#ffffffcc',4); P(c,'M62,34 L54,46 M72,39 L64,51 M82,43 L75,55',null,'#fff',4);
  P(c,'M22,38 C24,48 24,54 22,60',null,'#ffffff66',5);
  return sprites[k]=cv;
}
function ballSprite(){
  if(sprites.ball) return sprites.ball; const S=128,cv=document.createElement('canvas'); cv.width=cv.height=S; const c=cv.getContext('2d'); c.translate(64,64); const R=54,D='#211f2d'; c.lineJoin=c.lineCap='round';
  c.beginPath(); c.arc(0,0,R,0,7); c.fillStyle='#fff'; c.fill(); c.fillStyle=c.strokeStyle=D; const at=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
  c.beginPath(); for(let i=0;i<5;i++) c.lineTo(...at(-Math.PI/2+i*1.2566,19)); c.closePath(); c.fill();
  for(let i=0;i<5;i++){ const a=-Math.PI/2+i*1.2566; // dikiş + kenar yaması
    c.lineWidth=4; c.beginPath(); c.moveTo(...at(a,19)); c.lineTo(...at(a,37)); c.moveTo(...at(a+.33,43)); c.lineTo(...at(a+.6283,37)); c.lineTo(...at(a+.9266,43)); c.moveTo(...at(a+.6283,37)); c.stroke();
    c.beginPath(); c.moveTo(...at(a,36)); c.lineTo(...at(a+.33,43)); c.lineTo(...at(a+.25,R)); c.arc(0,0,R,a+.25,a-.25,true); c.lineTo(...at(a-.33,43)); c.closePath(); c.fill(); }
  c.lineWidth=5.5; c.strokeStyle=INK; c.beginPath(); c.arc(0,0,R+2,0,7); c.stroke(); return sprites.ball=cv;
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
  // 1-3 taraftar sıraları
  const shirt=['#ff3b2b','#ffc425','#2f8dff','#35d83f','#ffffff','#b04dff','#ff9d1c','#1d2136','#22c3ff'], skins=['#f0c19c','#dca077','#b67a50','#8a5636','#f4cfae'], hairs=['#1f1715','#3a2318','#6a4629','#8d8d96','#c89a55'];
  for(let row=0;row<3;row++){ c=mkc(); const y=hz-88+row*30, s=.78+row*.14, dark=Math.max(0,T.d-row*.13*T.d/.42);
    if(row===0){ c.fillStyle=T.row; c.fillRect(-PAD,hz-104,w,120); }
    for(let x=-PAD+(row%2)*14;x<W+PAD;x+=33*s+r()*5){ const yy=y+r()*7, sk=dk(skins[r()*5|0],dark), st=dk(shirt[r()*9|0],dark), ha=dk(hairs[r()*5|0],dark), up=r()<.24;
      c.save(); c.translate(x,yy); c.scale(s,s); c.strokeStyle='#0d0820'; c.lineWidth=3;
      if(up){ c.strokeStyle='#0d0820'; c.lineWidth=11; c.lineCap='round'; c.beginPath(); c.moveTo(-13,16); c.lineTo(-19,-14); c.moveTo(13,16); c.lineTo(19,-14); c.stroke(); c.strokeStyle=sk; c.lineWidth=6; c.stroke(); c.strokeStyle='#0d0820'; c.lineWidth=3; }
      c.fillStyle=st; c.beginPath(); c.roundRect(-17,12,34,50,12); c.fill(); c.stroke();
      c.fillStyle=sk; c.beginPath(); c.arc(0,0,13.5,0,7); c.fill(); c.stroke(); c.fillStyle=ha; c.beginPath(); c.arc(0,-2,13.5,Math.PI*1.02,Math.PI*1.98); c.fill();
      c.fillStyle='#0d0820'; c.fillRect(-6,0,3,4); c.fillRect(4,0,3,4); if(up){ c.beginPath(); c.arc(0,6,4,0,7); c.fill(); } else { c.fillRect(-3,7,7,2); }
      if(r()<.12){ c.fillStyle=st; c.fillRect(-14,12,28,8); c.fillStyle='#fff'; c.fillRect(-6,12,6,8); } c.restore(); } }
  // 4 tel örgü, ışık ipi, reklam panoları
  c=mkc(); c.strokeStyle='rgba(205,215,245,.13)'; c.lineWidth=1.4; c.beginPath(); for(let x=-PAD-300;x<W+PAD;x+=19){ c.moveTo(x,hz-140); c.lineTo(x+160,hz+6); c.moveTo(x+160,hz-140); c.lineTo(x,hz+6); } c.save(); c.beginPath(); c.rect(-PAD,hz-140,w,146); c.clip(); c.beginPath(); for(let x=-PAD-300;x<W+PAD+300;x+=19){ c.moveTo(x,hz-140); c.lineTo(x+160,hz+20); c.moveTo(x+160,hz-140); c.lineTo(x,hz+20); } c.stroke(); c.restore();
  c.fillStyle='#8e98bd'; c.fillRect(-PAD,hz-143,w,5); for(let x=0;x<=W;x+=160){ c.fillStyle='#59628a'; c.fillRect(x-3,hz-150,6,152); c.fillStyle='#aab3d6'; c.fillRect(x-3,hz-150,2,152); }
  for(let k=0;k<4;k++){ const a=k*320,b=a+320; c.strokeStyle='#120c28'; c.lineWidth=2.5; c.beginPath(); c.moveTo(a,hz-150); c.quadraticCurveTo((a+b)/2,hz-112,b,hz-150); c.stroke(); for(let i=1;i<10;i++){ const t=i/10,x=a+320*t,y=hz-150+76*t*(1-t)+3; const col=['#ffd447','#ff5a4a','#4ac3ff','#6cf07a'][i%4]; const g=c.createRadialGradient(x,y,1,x,y,15); g.addColorStop(0,col); g.addColorStop(.25,col+'66'); g.addColorStop(1,col+'00'); c.fillStyle=g; c.fillRect(x-15,y-15,30,30); } }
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
// Reklam panoları: iki kale arasında 4 göz. Uzun yazı iki göz kaplar; dizilişler sırayla döner.
const ADS={kb:['KÂĞITSIZ BANKACILIK','#0d86c8','#ffffff'],qbr:['QBR','#6d28b8','#ffe04a'],on:['ONAYYY VARRR','#15902a','#fff6c8'],psm:['PSM MUTABAKAT','#c81d14','#ffffff'],sube:['ŞUBE KOORDİNASYON VE İŞ GELİŞTİRME','#ffc425','#3a1600',2],mut:['MUTABAKAT','#e8541a','#ffffff'],vibe:['VIBE CODING','#101426','#5dffb0']};
const AD_SETS=[['mut','sube','vibe'],['kb','psm','on','qbr'],['sube','mut','kb'],['vibe','psm','sube'],['qbr','mut','on','kb'],['psm','sube','vibe']];
const adW=()=>(W-GOAL_X*2)/4;
function adSprite(k){ const id='ad'+k; if(sprites[id]) return sprites[id]; const [t,bg,fg,n=1]=ADS[k],w=adW()*n,cv=document.createElement('canvas'); cv.width=w*2; cv.height=80; const c=cv.getContext('2d'); c.scale(2,2);
  c.fillStyle='#0c0820'; c.fillRect(0,0,w,40); c.fillStyle=vgrad(c,3,37,lt(bg,.12),dk(bg,.2)); c.fillRect(3,3,w-6,34); c.fillStyle=fg; let fs=28; const f=()=>c.font=`italic 800 ${fs}px "Barlow Condensed",sans-serif`; f(); while(c.measureText(t).width>w-26){ fs--; f(); } c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,w/2,21); return sprites[id]=cv; }
function goalSprite(front){ // sol kale; sağ kale aynalanır. Direkler dik, üst direk düz. arka: file, ön: direkler
  const k='goal'+front; if(sprites[k]) return sprites[k];
  const cv=document.createElement('canvas'); cv.width=360; cv.height=600; const c=cv.getContext('2d'); c.scale(2,2); c.translate(20,260); // (0,0)=dış alt köşe zemin
  const G=GOAL_X,H=GOAL_H,B=2,F=20; // B: arka direk, F: ön direğin yere bastığı yer
  c.lineCap='round'; c.lineJoin='round';
  const post=(x1,y1,x2,y2,w)=>{ c.strokeStyle=INK; c.lineWidth=w+6; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); };
  const fill=(x1,y1,x2,y2,w)=>{ c.strokeStyle='#f4f6fb'; c.lineWidth=w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); const v=x1===x2; c.strokeStyle='#aeb7cf'; c.lineWidth=w*.28; c.beginPath(); c.moveTo(x1+(v?w*.28:0),y1+(v?0:w*.28)); c.lineTo(x2+(v?w*.28:0),y2+(v?0:w*.28)); c.stroke(); };
  const net=(al,w,st)=>{ c.strokeStyle=`rgba(240,245,255,${al})`; c.lineWidth=w; c.beginPath(); for(let x=B+st;x<G-2;x+=st){ c.moveTo(x,-H); c.lineTo(x,F); } for(let y=-H+st;y<F-2;y+=st){ c.moveTo(B,y); c.lineTo(G,y); } c.stroke(); };
  if(!front){ c.fillStyle='rgba(10,8,34,.3)'; c.fillRect(B,-H,G-B,H+F); net(.34,1.3,11); }
  else { net(.5,1.5,14); const L=[[B,-H,B,F,6],[B,F,G,F,3],[B,-H,G,-H,9],[G,-H,G,F,10]]; L.forEach(l=>post(...l)); L.forEach(l=>fill(...l)); }
  return sprites[k]=cv;
}
