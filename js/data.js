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
    {k:'atom',n:'Atom Hızı',d:'5 saniye hızlanır, rakip ağır çekimde kalır.'}),
  mk('zubeyir','ZÜBEYİR','Dalgın Maestro',81,'OOS',10,'Özil','#2f8dff','#0a2f7a',
    [68,76,86,74,85,84,63,62,70,88,85,63,85,88],'Ayağında futbol zekâsı var, kafasında ise biraz başka işler…',
    {k:'hayalet',n:'Görünmezlik',d:'7 saniye kaybolur, rakip yalnızca gölgesini görür.'}),
  mk('taha','TAHA','Dizel Panzer',79,'ST',9,'Gerd Müller','#ff3b2b','#7a0f08',
    [40,73,86,76,80,94,44,80,53,79,82,47,74,88],'Hızlanması zaman alır ama ceza sahasında affetmez.',
    {k:'panzer',n:'Panzer Topu',d:'Sıradaki vuruş gülle olur, rakibi ezip geçer.'}),
  mk('kerem','KEREM','Yarım Depo',77,'SF',11,'Cantona','#b04dff','#43107a',
    [60,85,84,62,78,82,58,75,58,72,77,72,81,85],'Tekniği kaliteli ancak bataryası maçın yarısında güç tasarrufuna geçiyor.',
    {k:'buz',n:'Dondurma',d:'Rakibi kısa süre buz gibi dondurur.'}),
  mk('burak','BURAK','Turbo Ferrari',73,'SLK',7,'Bale','#dfe6f2','#59657d',
    [65,64,67,68,66,61,56,48,64,50,55,55,58,65],'Kanatta gaza bastı mı yetişmek zor. Bazen frene basmayı unutuyor.',
    {k:'turbo',n:'Tam Gaz',d:'Alev alıp fırlar, topu önüne katar, sonra hızlı kalır.'}),
  mk('cihad','CİHAD','Dozer',77,'STP',3,'Ramos','#35d83f','#0b5a16',
    [38,70,83,85,80,88,59,99,50,76,79,87,82,86],'Savunmada geçit vermez. Kornerde içindeki golcü uyanır.',
    {k:'dozer',n:'Dev Olma',d:'6 saniye devleşir, önüne geleni iter.'}),
  mk('omer','ÖMER','Beton Mikseri',72,'STP',4,'Van Dijk','#a9b4c2','#39424f',
    [95,20,36,40,52,32,95,95,95,45,80,94,45,80],'Rakibi yakalar, ezer, topu alır. Sonrası tamamen sürpriz.',
    {k:'duvar',n:'Beton Duvar',d:'Kalesinin önüne kısa süreliğine beton döker.'}),
  mk('anil','ANIL','Sadık Asker',63,'STP',5,'Raúl','#ff9d1c','#7a3d00',
    [78,40,55,45,59,61,75,76,77,34,30,67,95,98],'Takımına sadakati 98, karar verme 30. Özgüven tam.',
    {k:'sakla',n:'Top Saklama',d:'Top 2,5 saniye ayağından ayrılmaz.'}),
  mk('bilal','BİLAL','Hedefsiz Füze',57,'SLK',17,'Grealish','#22c3ff','#0b4a78',
    [76,32,42,78,55,34,60,45,82,70,45,67,72,88],'Rakip geçmekte başarılı, kaleyi bulmakta deneysel.',
    {k:'fuze',n:'Hedefsiz Füze',d:'Top roket olur. Nereye gideceğini kendi de bilmez.'}),
  mk('arda','ARDA','Emekli Maestro',73,'OOS',21,'Beckham','#9a5bff','#371078',
    [52,38,92,69,84,46,48,42,54,94,86,25,88,78],'Pası adrese teslim, şutu otoparka.',
    {k:'adres',n:'Adrese Teslim',d:'Zaman yavaşlar, top rakibin üstünden kaleye iner.'}),
];
// Kartın 14 puanından üç saha değeri çıkar. Fizik de ekrandaki rozetler de bunları kullanır; taban 35'tir.
const core = s => { const f=(...a)=>Math.max(35,Math.round(a.reduce((t,[v,w])=>t+v*w,0)));
  return {kafa:f([s.guc,.4],[s.cevik,.3],[s.bitir,.3]), ayak:f([s.sut,.45],[s.bitir,.25],[s.pas,.3]), hiz:f([s.hiz,.8],[s.cevik,.2])}; };
const ARCHES = {denge:['Dengeli','Üç değer de yakın'],hava:['Hava Hakimiyeti','Kafası ve hızı ayağından iyi'],kontra:['Kontra / Baskı','En güçlü yanı hızı ya da ayağı'],duvar:['Kale Duvarı','Kafa ve ayak güçlü, hız düşük']};
const archOf = c => { const k=c.kafa,a=c.ayak,h=c.hiz; if(Math.min(k,a)-h>=11) return 'duvar'; if(k-a>=15&&h-a>=10&&k>=65) return 'hava'; if(h-k>=6||(a-k>=7&&k<65&&h>=60)) return 'kontra'; return 'denge'; };
PLAYERS.forEach(p=>{ p.core=core(p.s); p.arch=archOf(p.core); p.tag=ARCHES[p.arch][0]+(p.arch==='denge'&&Math.min(p.core.kafa,p.core.ayak)>=70?' (Meta)':''); });
const RECOMMENDED = ['burakcan','omer']; // iki arketipten birer kişi: Dengeli ve Hava Hakimiyeti
// Şampiyonluk yolu: kolaydan zora
const LADDER = ['bilal','anil','burak','arda','omer','kerem','cihad','taha','zubeyir','burakcan'];
// Güç düzenleri: kişi maç başında seçer. Üçünde de maç boyunca en çok 3 kullanım, iki kullanım arası 10 saniye.
const POWER_MODES=[['3 hak','Maça 3 hakla başlarsın. Ne zaman istersen kullan.'],['Süreli','Maç boyunca belli aralıklarla hazır olur, 3 kez.'],['Dolan','Topa vurdukça dolar, en çok 3 kez.'],['Kapalı','Güç yok, sadece futbol.']];
if (typeof module!=='undefined') module.exports={POWER_MODES,PLAYERS,core,archOf,ARCHES,RECOMMENDED,STAT_NAMES,STAT_KEYS,LADDER};
