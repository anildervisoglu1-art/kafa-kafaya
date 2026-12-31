// Kadro: istatistikler "Halı Saha Kadrosu" kartlarından birebir alındı.
// img: ileride gerçek karakter resmi eklemek için (data URI ya da dosya yolu). Boşsa çizim kullanılır.
const STAT_NAMES = {
  hiz:'Hız', sut:'Şut', pas:'Pas', surme:'Top Sürme', kontrol:'İlk Kontrol', bitir:'Bitiricilik', dayan:'Dayanıklılık',
  guc:'Güç', cevik:'Çeviklik', gorus:'Oyun Görüşü', karar:'Karar Verme', savun:'Savunma', soguk:'Soğukkanlılık', takim:'Takım Oyunu'
};
const STAT_KEYS = Object.keys(STAT_NAMES);
const mk = (id,name,nick,ovr,pos,no,style,col,col2,stats,desc,power) => {
  const s = {}; stats.forEach((v,i)=>s[STAT_KEYS[i]]=v);
  return {id,name,nick,ovr,pos,no,style,col,col2,s,desc,power,img:null};
};
const PLAYERS = [
  mk('burakcan','BURAKCAN','Atom Karınca',86,'MO',8,'Bernardo Silva','#ffc425','#8a5200',
    [83,85,89,92,81,83,95,92,99,93,90,75,75,80],'Çalımları, pasları ve bitmek bilmeyen enerjisiyle takımın motoru.',
    {k:'ters',h:'Güç tuşuna bas, hemen etkiler. Rakip topa koşarken kullan, şaşırıp kaçırır.',n:'Ters Yön',d:'4 saniye rakibin yönleri ters döner: sola basınca sağa gider.'}),
  mk('zubeyir','ZÜBEYİR','Dalgın Maestro',81,'OOS',10,'Özil','#2f8dff','#0a2f7a',
    [68,76,86,74,85,84,63,62,70,88,85,63,85,88],'Ayağında futbol zekâsı var, kafasında ise biraz başka işler…',
    {k:'hayalet',h:'Güç tuşuna bas, hemen kaybolursun. Rakip seni görmeden topu kapıp vur.',n:'Görünmezlik',d:'6 saniye kaybolur, hızlanır. Kendisi de şutu da rakibin içinden geçer.'}),
  mk('taha','TAHA','Dizel Panzer',79,'ST',9,'Gerd Müller','#ff3b2b','#7a0f08',
    [40,73,86,76,80,94,44,80,53,79,82,47,74,88],'Hızlanması zaman alır ama ceza sahasında affetmez.',
    {k:'panzer',h:'Önce güç tuşuna bas, sonra topa vur. Vurana kadar bekler.',n:'Panzer Topu',d:'Sıradaki vuruş dümdüz kaleye gider, çarptığı rakibi bayıltır. Takım maçında ikinciye de gider.'}),
  mk('kerem','KEREM','Yarım Depo',77,'SF',11,'Cantona','#b04dff','#43107a',
    [60,85,84,62,78,82,58,75,58,72,77,72,81,85],'Tekniği kaliteli ancak bataryası maçın yarısında güç tasarrufuna geçiyor.',
    {k:'buz',h:'Güç tuşuna bas, rakip olduğu yerde donar. Donmuşken topu kalesine vur.',n:'Dondurma',d:'Rakibi 2,5 saniye buz gibi dondurur.'}),
  mk('burak','BURAK','Turbo Ferrari',73,'SLK',7,'Bale','#dfe6f2','#59657d',
    [75,64,67,68,66,61,56,48,64,50,55,55,58,65],'Kanatta gaza bastı mı yetişmek zor. Bazen frene basmayı unutuyor.',
    {k:'turbo',h:'Top önündeyken güç tuşuna bas. Topu alıp kaleye koşar, sonunda şut atar.',n:'Tam Gaz',d:'Alev alıp fırlar, sonunda rakibi geçen sert bir şut atar. 4 saniye hızlı kalır.'}),
  mk('cihad','CİHAD','Dozer',77,'STP',3,'Ramos','#35d83f','#0b5a16',
    [38,70,83,85,80,88,59,99,50,76,79,87,82,86],'Savunmada geçit vermez. Kornerde içindeki golcü uyanır.',
    {k:'dozer',h:'Kalen tehlikedeyken güç tuşuna bas. Kalenin önünde durursan şut geçmez.',n:'Dev Olma',d:'Kocaman olur, boyu kaleyi kaplar, önüne geleni iter.'}),
  mk('omer','ÖMER','Beton Mikseri',72,'STP',4,'Van Dijk','#a9b4c2','#39424f',
    [95,20,36,40,52,32,95,95,95,45,80,94,45,80],'Rakibi yakalar, ezer, topu alır. Sonrası tamamen sürpriz.',
    {k:'duvar',h:'Rakip şut atınca güç tuşuna bas. Duvar kısa durur, erken basma.',n:'Beton Duvar',d:'Kalesinin önüne 2 saniyeliğine beton döker.'}),
  mk('anil','ANIL','Sadık Asker',63,'STP',5,'Raúl','#ff9d1c','#7a3d00',
    [78,40,55,45,59,61,75,76,77,34,30,67,95,98],'Takımına sadakati 98, karar verme 30. Özgüven tam.',
    {k:'ikna',h:'Rakip topun yanındayken bas. Şutun da içinden geçer, o sırada gücünü açamaz.',n:'Takıma Gel',d:'Rakip 3 saniye takımında: topa değince kendi kalesine vurur.'}),
  mk('bilal','BİLAL','Hedefsiz Füze',57,'SLK',17,'Grealish','#22c3ff','#0b4a78',
    [76,32,42,78,55,34,60,45,82,70,45,67,72,88],'Rakip geçmekte başarılı, kaleyi bulmakta deneysel.',
    {k:'fuze',h:'Önce güç tuşuna bas, sonra topa vur. Vurana kadar bekler.',n:'Hedefsiz Füze',d:'Top roket olur, önündeki rakibi geçip zikzakla kaleye gider.'}),
  mk('arda','ARDA','Emekli Maestro',73,'OOS',21,'Beckham','#9a5bff','#371078',
    [52,38,92,69,84,46,48,42,54,94,86,25,88,78],'Pası adrese teslim, şutu otoparka.',
    {k:'adres',h:'Önce güç tuşuna bas, sonra topa vur. Vurana kadar bekler.',n:'Adrese Teslim',d:'Sert frikik: önündeki rakibi geçer, hızla kaleye çakılır.'}),
];
// Kartın 14 puanından üç saha değeri çıkar. Fizik de ekrandaki rozetler de bunları kullanır; taban 35'tir.
const core = s => { const f=(...a)=>Math.max(35,Math.round(a.reduce((t,[v,w])=>t+v*w,0)));
  return {kafa:f([s.guc,.4],[s.cevik,.3],[s.bitir,.3]), ayak:f([s.sut,.45],[s.bitir,.25],[s.pas,.3]), hiz:f([s.hiz,.8],[s.cevik,.2])}; };
const ARCHES = {denge:['Dengeli','Üç değer de yakın'],hava:['Hava Hakimiyeti','Kafası ve hızı ayağından iyi'],kontra:['Kontra / Baskı','En güçlü yanı hızı ya da ayağı'],duvar:['Kale Duvarı','Kafa ve ayak güçlü, hız düşük']};
const archOf = c => { const k=c.kafa,a=c.ayak,h=c.hiz; if(Math.min(k,a)-h>=11) return 'duvar'; if(k-a>=15&&h-a>=10&&k>=65) return 'hava'; if(h-k>=6||(a-k>=7&&k<65&&h>=60)) return 'kontra'; return 'denge'; };
PLAYERS.forEach(p=>{ p.core=core(p.s); p.arch=archOf(p.core); p.tag=ARCHES[p.arch][0]+(p.arch==='denge'&&Math.min(p.core.kafa,p.core.ayak)>=70?' (Meta)':''); });
// Şampiyonluk yolu: kolaydan zora
const LADDER = ['bilal','anil','burak','arda','omer','kerem','cihad','taha','zubeyir','burakcan'];
// Güç düzenleri: kişi maç başında seçer. Üçünde de maç boyunca en çok 3 kullanım, iki kullanım arası 10 saniye.
const POWER_MODES=[['3 hak','Maça 3 hakla başlarsın. Ne zaman istersen kullan.'],['Süreli','Maç boyunca belli aralıklarla hazır olur, 3 kez.'],['Dolan','Topa vurdukça dolar, en çok 3 kez.'],['Kapalı','Güç yok, sadece futbol.']];
// Maç türleri: [ad, açıklama, motor ayarı]. goals: bu kadar gole ilk ulaşan kazanır, süre yok
// Sahalar yalnızca görüntüdür, top ve oyuncular hepsinde aynı davranır
const STAGES=['Gece','Gündüz','Yağmur','Kar'], CELEBS=['Zıplama','Takla','Dans','Kayma'];
// Top: yalnızca görüntü, hepsi aynı sekmede. Elle seçilmediyse karda kırmızı, öbür sahalarda klasik
const BALLS=['Klasik','Kıvrım','Şimşek','Sarı','Kırmızı'], ballOf=(tp,st)=>tp>=0&&tp<5?tp:st===3?4:0;
const MATCH_MODES=[['1.30 dk','Maç 1.30 dakika sürer.',{duration:90}],['1 dk','Hızlı maç, 1 dakika sürer.',{duration:60}],['5 gol','Süre yok, 5 golü ilk atan kazanır.',{duration:0,goals:5}],['Çılgın','1.30 dakika, 20 saniyede bir sürpriz.',{duration:90,cilgin:true}]];
// Gol yazıları: özel gollerde "GOOOL!" yerine çıkar. a: altındaki açıklama, r: zorluk (Maçın golü bununla seçilir)
const GOALS = {
  kafa:{r:1,a:'Kafa golü',t:['KAFAYI KULLANDI!']},
  son:{r:2,a:'Son saniye golü',t:['GOOOL!']},
  rov:{r:5,a:'Röveşata',t:['RÖVEŞATAAA!']},
  vole:{r:4,a:'Havada vuruş',t:['UÇTU VURDU!']},
  asirt:{r:5,a:'Aşırtma',t:['ŞAPKAYI TAKTI!']},
  direk:{r:6,a:'Direkten içeri',t:['GOOOL!']},
  uzak:{r:7,a:'Kendi sahasından',t:['UZAKTAN SEVGİLER!']},
  ters:{r:3,t:['SAĞIN SOLUN ŞAŞTI!']}, hayalet:{r:3,t:['KİM ATTI BUNU?']}, panzer:{r:3,t:['PANZER GEÇTİ!']}, buz:{r:3,t:['BUZ GİBİ GOL!']}, turbo:{r:3,t:['FRENİ PATLADI!']},
  dozer:{r:3,t:['DOZER GEÇTİ!']}, duvar:{r:3,t:['BETON GİBİ GOL!']}, sakla:{r:3,t:['TOP BENDE KALSIN!']}, ikna:{r:3,t:['TAKIMA HOŞ GELDİN!']}, fuze:{r:3,t:['FÜZE YOLUNU BULDU!']}, adres:{r:3,t:['KAPIYA TESLİM!']}
};
// Görünüm: herkes kendi seçer, yalnızca süs (0: karakterin kendi hâli). Maçta hiçbir şeyi değiştirmez
const LOOKS=[['Şapka',['Yok','Kep','Ters kep','Bere','Baret','Kovboy','Silindir','Taç','Korsan','Fes','Parti']],['Kıyafet',['Forma','Çizgili','Enine','Parçalı','Çapraz','Kareli','Takım elbise','İkaz yeleği','Kamuflaj','Çiçekli','Altın','GS','BJK','TS']],['Krampon',['Kendi rengi','Siyah','Beyaz','Altın','Neon','Pembe','Alev','Gökkuşağı','Zebra','Bot','Terlik','GS','BJK','TS']]];
const lookOk=a=>[0,1,2].map(i=>{ const v=Array.isArray(a)?a[i]|0:0; return v>=0&&v<LOOKS[i][1].length?v:0; });
const goalText = (e,p) => { const g=GOALS[e.h]; if(!g) return null; const a=g.a||p.power.n; return {t:g.t[(e.i||0)%g.t.length],a:e.h==='uzak'?a+', '+e.d+' metre':a,r:g.r+(e.d||0)/100,pw:!g.a}; };
if (typeof module!=='undefined') module.exports={BALLS,ballOf,LOOKS,lookOk,STAGES,CELEBS,MATCH_MODES,GOALS,goalText,POWER_MODES,PLAYERS,core,archOf,ARCHES,STAT_NAMES,STAT_KEYS,LADDER};
