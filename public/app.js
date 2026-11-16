/* AfaziTerapi · uygulama mantığı
 * Veriler veri/ klasöründeki dosyalardadır. Bu dosya ekranları, etkinlik mekanizmalarını ve puanlamayı içerir.
 * Misafir kullanımında hiçbir veri kaydedilmez. Üye girişi yapıldığında sonuçlar panel.js üzerinden sunucuya gönderilir.
 */
(function(){
"use strict";
var A = window.AFAZI || {}, F = A.form || {}, V = A.veri || {};
var RESIM = A.resim || [], CUMLE = A.cumle || {kolay:[],orta:[],zor:[]}, FOTO = A.fotolar || {};
/* Fotoğraflı çalışmalar (veri/fotolar-pexels.js): fotoğraflar Pexels'ten gösterilir; kelime listeleri yalnızca fotoğrafı olan kelimelerden oluşur. */
(function(){
  var px=A.pexels||{}, L=A.fotoListe, K=A.fotoKaynak=A.fotoKaynak||[];
  var W=A.wmKaynak||{};
  Object.keys(px).forEach(function(k){var u=[].concat(px[k]).map(function(s){s=String(s);
      if(s.indexOf("http")===0){var w=W[s]||{};K.push({dosya:k,yazar:w.y||"Wikimedia Commons",lisans:w.l||"",url:w.s||s});return s;}
      var q=s.split("|"),id=q[0];
      K.push({dosya:k,yazar:"Pexels",lisans:"Pexels Lisansı",url:"https://www.pexels.com/photo/"+id+"/"});
      return (q[1]==="x"?"https://images.pexels.com/photos/"+id+"/pexels-photo.jpg":"https://images.pexels.com/photos/"+id+"/pexels-photo-"+id+"."+(q[1]||"jpeg"))+"?auto=compress&cs=tinysrgb&h=650&w=940";});
    FOTO[k]={n:u.length,u:u};});
  if(!L) return;
  RESIM.forEach(function(k){var e=L.resim[k.id]||{};["kolay","orta","zor"].forEach(function(l){k[l]=e[l]||[];});});
  F.eylem=L.eylem; F.resimliSahne=L.sahne;
})();
var LV = ["kolay","orta","zor"], LVAD = {kolay:"Kolay",orta:"Orta",zor:"Zor"};
var LVS = {kolay:"Kısa, somut ve çok tanıdık", orta:"Biraz daha uzun ve bağlamlı", zor:"Daha uzun, soyut ve karmaşık"};
var NOPT = {kolay:2,orta:3,zor:4};

/* ---------- ADD formunun bölümleri (form sayfasındaki tabloyla aynı) ---------- */
var BOLUM = [
  {k:"A", ad:"Konuşma Akıcılığını Değerlendirme", puan:32, alt:[["a","Spontane dil, konuşma ve biliş değerlendirmesi",20],["b","Otomatik konuşma değerlendirme",12]]},
  {k:"B", ad:"İşitsel Anlamayı Değerlendirme", puan:66, alt:[["a","Komutların anlaşılması",8],["b","Evet / Hayır sorularının anlaşılması",10],["c","Nesnelerin anlaşılması",12],["d","Kategori düzeyinde anlama",20],["e","Cümle çeşitliliğini anlama",16]]},
  {k:"C", ad:"Tekrarlamayı Değerlendirme", puan:20, alt:[]},
  {k:"D", ad:"Adlandırma Değerlendirme", puan:44, alt:[["a","Kategorik adlandırma",4],["b","Resme bakarak adlandırma",20],["c","Yanıtlayarak adlandırma",20]]},
  {k:"E", ad:"Okuma Değerlendirme", puan:50, alt:[["a","İçinden okuma ve komut gerçekleştirme",8],["b","Harf / rakam okuma",10],["c","Sözcük okuma",10],["d","Sözcük-resim eşleme",10],["e","Paragraf okuma",12]]},
  {k:"G", ad:"Dilbilgisi Değerlendirme", puan:20, alt:[]},
  {k:"F", ad:"Söz Eylemleri Değerlendirme", puan:20, alt:[]},
  {k:"H", ad:"Yazma Değerlendirme", puan:40, alt:[["a","Spontane yazma",10],["b","Dikte yoluyla harf / rakam yazma",10],["c","Dikte yoluyla sözcük yazma",10],["d","Bakarak yazma",10]]},
  {k:"I", ad:"Resimli Anlatım Değerlendirmesi", puan:null, alt:[]}
];

/* ---------- Etkinlikler ----------
 * alan: formdaki bölüm (A–I) ya da X (formda olmayan ek çalışma); alt: alt bölüm harfi.
 * sv: seviyelerin açıklaması (kolay, orta, zor). kapak: ana sayfa kartındaki kısa örnek.
 */
var ETK = [
  {id:"spontane", alan:"A", alt:"a", ad:"Spontane Konuşma", ac:"Soruları sesli yanıtlayın", uzun:"Soruyu sesli ve olabildiğince tam cümleyle yanıtlayın. Doğru ya da yanlış cevap yoktur; önemli olan cevap verebilmenizdir.", kapak:"Bugün nasılsınız?", sv:["Kısa kişisel sorular.","Günlük yaşamı anlatma.","Anı, görüş ve karşılaştırma."]},
  {id:"otomatik", alan:"A", alt:"b", ad:"Otomatik Konuşma", ac:"Sayıları, günleri, ayları sırayla söyleyin", uzun:"Yönergedeki diziyi sırayla, sesli söyleyin.", kapak:"1, 2, 3 …", sv:["Kısa sayma, günler, mevsimler.","Aylar, geriye sayma, alfabe parçaları.","Tam alfabe, çarpım tabloları, ters diziler."]},
  {id:"komut", alan:"B", alt:"a", ad:"Komutları Anlama", ac:"Dinleyin ve söyleneni yapın", uzun:"Komutu dinleyin ve yapın. Dinle düğmesi komutu sesli okur. Orta ve zor seviye için önünüze kalem, kâğıt, bardak, kitap ve küçük bir kutu koyun.", kapak:"Gözlerinizi kapatın.", dinle:true, sv:["Tek aşamalı komutlar.","İki aşamalı komutlar.","Üç aşamalı ve sıralı komutlar."]},
  {id:"evethayir", alan:"B", alt:"b", ad:"Evet / Hayır Soruları", ac:"Soruyu dinleyin, Evet ya da Hayır deyin", uzun:"Soruyu dinleyin ve Evet ya da Hayır düğmesine dokunun.", kapak:"Kar soğuk mudur?", dinle:true, sv:["Basit gerçekler.","Bilgi ve karşılaştırma gerektiren sorular.","Akrabalık, zaman ve sıra ilişkileri."]},
  {id:"nesne", alan:"B", alt:"c", ad:"Nesneleri Anlama", ac:"Duyduğunuz nesnenin fotoğrafını seçin", uzun:"Söylenen kelimeyi dinleyin ve doğru fotoğrafa dokunun.", ik:"image", foto:true, dinle:true, sv:["Sık kullanılan nesneler, 2 fotoğraf.","Daha az sık nesneler, 3 fotoğraf.","Az bilinen nesneler, 4 fotoğraf."]},
  {id:"kategori", alan:"B", alt:"d", ad:"Kategori Oluşturma", ac:"Aynı gruptaki kelimeleri seçin", uzun:"Verilen gruba ait kelimeleri seçin, sonra kontrol edin.", kapak:"Meyveler: elma, muz…", sv:["4 seçenekten 2 doğru kelime.","6 seçenekten 3 doğru kelime.","8 seçenekten 4 doğru kelime."]},
  {id:"cumleanlama", alan:"B", alt:"e", ad:"Cümle Anlama", ac:"Cümleyi dinleyin, soruyu cevaplayın", uzun:"Cümleyi dinleyin, sonra soruya uygun cevaba dokunun.", kapak:"Kedi köpeği kovaladı.", dinle:true, sv:["Kısa basit cümleler, 2 seçenek.","Yönelme, karşılaştırma ve edilgen cümleler, 3 seçenek.","Sıralı, koşullu ve iç içe cümleler, 4 seçenek."]},
  {id:"tekrar", alan:"C", ad:"Tekrarlama", ac:"Duyduğunuzu aynen tekrar edin", uzun:"Sözü dinleyin ve aynen, sesli tekrar edin.", kapak:"Bir bardak su", dinle:true, sv:["Tek kelimeler.","Kısa sözcük grupları ve cümleler.","Uzun cümleler ve atasözleri."]},
  {id:"kategorik", alan:"D", alt:"a", ad:"Kategorik Adlandırma", ac:"Bir dakikada sayabildiğiniz kadar söyleyin", uzun:"Verilen gruptan bir dakika içinde aklınıza gelen kadar çok kelime söyleyin.", kapak:"Hayvanlar: kedi, at…", sv:["Geniş ve tanıdık gruplar.","Daha dar gruplar.","Harf ve özellikle sınırlanmış gruplar."]},
  {id:"resim", alan:"D", alt:"b", ad:"Resim Adlandırma", ac:"Fotoğraftaki nesneyi sesli söyleyin", uzun:"Fotoğraftaki nesneyi sesli adlandırın. Cevap başlangıçta gizlidir.", ik:"image", foto:true, sv:["Günlük, sık kullanılan nesneler.","Daha az sık kullanılan kelimeler.","Az bilinen ve çok heceli kelimeler."]},
  {id:"eylem", alan:"D", alt:"b", ad:"Eylem Adlandırma", ac:"Fotoğraftaki eylemi mastar hâlinde söyleyin", uzun:"Fotoğraftaki kişinin ne yaptığını mastar hâlinde söyleyin (ör. koşmak).", ik:"image", foto:true, sv:["Tek ve belirgin eylemler.","Daha karmaşık günlük eylemler.","Birden fazla kişinin olduğu eylem sahneleri."]},
  {id:"yanitlayarak", alan:"D", alt:"c", ad:"Yanıtlayarak Adlandırma", ac:"Soruyu tek kelimeyle yanıtlayın", uzun:"Soruyu dinleyin ya da okuyun; cevabı tek kelimeyle söyleyin.", kapak:"Ne ile yazı yazarız?", dinle:true, sv:["Günlük eşyalar ve hayvanlar.","Yerler, meslekler ve araçlar.","Az bilinen kavramlar ve bilgi."]},
  {id:"okumakomut", alan:"E", alt:"a", ad:"Okuyup Komut Uygulama", ac:"Yazılı komutu içinizden okuyun ve yapın", uzun:"Yazılı komutu içinizden okuyun ve yapın. Sesli okumanız gerekmez. Orta ve zor seviye için masaya kalem, kâğıt, bardak ve kitap koyun.", kapak:"Elinizi kaldırın.", sv:["Tek aşamalı komutlar.","İki aşamalı komutlar.","Çok aşamalı komutlar."]},
  {id:"harfrakam", alan:"E", alt:"b", ad:"Harf ve Rakam Okuma", ac:"Ekrandaki harfi ya da rakamı okuyun", uzun:"Ekrandaki harfi, rakamı ya da heceyi sesli okuyun.", kapak:"K · 5", sv:["Tek harfler ve tek rakamlar.","Zor harfler, iki basamaklı sayılar, heceler.","Çok basamaklı sayılar ve harf grupları."]},
  {id:"sozcukoku", alan:"E", alt:"c", ad:"Sözcük Okuma", ac:"Ekrandaki kelimeyi sesli okuyun", uzun:"Ekrandaki kelimeyi sesli okuyun.", kapak:"elma", sv:["Kısa ve sık kelimeler.","Üç heceli kelimeler.","Uzun, birleşik ve soyut kelimeler."]},
  {id:"eslestirme", alan:"E", alt:"d", ad:"Sözcük-Resim Eşleme", ac:"Kelimeyi okuyun, doğru fotoğrafı seçin", uzun:"Yazılı kelimeyi okuyun ve doğru fotoğrafa dokunun.", ik:"image", foto:true, sv:["Sık kelimeler, 2 fotoğraf.","Daha az sık kelimeler, 3 fotoğraf.","Az bilinen kelimeler, 4 fotoğraf."]},
  {id:"paragraf", alan:"E", alt:"e", ad:"Paragraf Okuma", ac:"Metni okuyun, soruları cevaplayın", uzun:"Kısa metni okuyun, sonra sorunun cevabına dokunun.", kapak:"Ali sabah erken kalktı…", sv:["İki cümlelik metinler, 2 seçenek.","Üç cümlelik metinler, 3 seçenek.","Uzun metinler, 4 seçenek."]},
  {id:"cumle-olusturma", alan:"G", ad:"Cümle Oluşturma", ac:"Kelimeleri sıralayıp cümle kurun", uzun:"Kelimelere dokunarak anlamlı ve kurallı bir cümle kurun, sonra kontrol edin.", kapak:"elma / yiyor / Çocuk", sv:["Üç kelimelik cümleler.","4-6 kelimelik cümleler.","Uzun ve birleşik cümleler."]},
  {id:"dilbilgisi", alan:"G", ad:"Doğru Biçimi Seçme", ac:"Cümleye uyan eki ya da kelimeyi seçin", uzun:"Boşluğa uyan doğru biçime dokunun.", kapak:"Ben su ___.", sv:["Kişi ve hâl ekleri, 2 seçenek.","Zaman, yön ve bağlam, 3 seçenek.","Koşul, ettirgen ve birleşik yapılar, 4 seçenek."]},
  {id:"pragmatik", alan:"F", ad:"Kalıplaşmış İfadeler", ac:"Selamlaşma, deyim ve atasözünü tamamlayın", uzun:"Kalıplaşmış ifadenin, deyimin ya da atasözünün eksik kısmını sesli söyleyin.", kapak:"Afiyet ___.", sv:["Selamlaşma ve günlük kalıp ifadeler.","Sık kullanılan deyimler.","Atasözleri."]},
  {id:"senaryo", alan:"F", ad:"Günlük Yaşam Senaryoları", ac:"Duruma uygun cevabı seçin", uzun:"Günlük bir durumu okuyun ve en uygun cevaba dokunun.", kapak:"Misafir geldi. Ne dersiniz?", sv:["Somut günlük durumlar, 2 seçenek.","Ne denir, nereye gidilir? 3 seçenek.","Sosyal durumlar, 4 seçenek."]},
  {id:"spontaneyazma", alan:"H", alt:"a", ad:"Spontane Yazma", ac:"Yönergeye göre kâğıda yazın", uzun:"Yönergeyi okuyun ve cevabınızı kâğıda yazın. Sonra yazıp yazamadığınızı işaretleyin.", kapak:"Adınızı yazın.", sv:["Tek kelime yazma.","Kısa cümle ve liste yazma.","Birkaç cümlelik metin yazma."]},
  {id:"diktehar", alan:"H", alt:"b", ad:"Dikte: Harf ve Rakam", ac:"Duyduğunuz harfi ya da rakamı yazın", uzun:"Söylenen harfi ya da rakamı kâğıda yazın. Sonra cevabı açıp yazdığınızla karşılaştırın.", kapak:"“B” harfini yazın", dinle:true, sv:["Tek harfler ve rakamlar.","Zor harfler, iki basamaklı sayılar, heceler.","Çok basamaklı sayılar ve harf grupları."]},
  {id:"diktesoz", alan:"H", alt:"c", ad:"Dikte: Sözcük", ac:"Duyduğunuz kelimeyi yazın", uzun:"Söylenen kelimeyi kâğıda yazın. Sonra cevabı açıp yazdığınızla karşılaştırın.", kapak:"“kedi” yazın", dinle:true, sv:["Kısa kelimeler.","İki-üç heceli kelimeler.","Uzun kelimeler."]},
  {id:"bakarak", alan:"H", alt:"d", ad:"Bakarak Yazma", ac:"Ekrandakini kâğıda aynen yazın", uzun:"Ekrandaki kelimeyi ya da cümleyi kâğıda aynen yazın. Sonra yazdığınızı ekrandakiyle karşılaştırın.", kapak:"kalem", sv:["Kelimeler.","Sözcük grupları ve kısa cümleler.","Uzun cümleler."]},
  {id:"resimli", alan:"I", ad:"Resimli Anlatım", ac:"Fotoğraftaki olayı anlatın", uzun:"Fotoğrafa bakın ve gördüklerinizi, olanları sesli anlatın.", ik:"image", foto:true, sv:["Basit günlük sahneler.","Birden fazla kişinin olduğu sahneler.","Olayın öncesini ve sonrasını düşünmeyi gerektiren sahneler."]},
  {id:"cumle", alan:"X", ad:"Cümle Tamamlama", ac:"Cümlenin eksik kelimesini söyleyin", uzun:"Cümlenin eksik kelimesini sesli söyleyin.", kapak:"Çayı ___ ile içeriz.", sv:["Günlük, tahmin edilebilir kısa cümleler.","Bağlam gerektiren cümleler.","Uzun ve çıkarım gerektiren cümleler."]},
  {id:"fonolojik", alan:"X", ad:"Ses Temelli Kelime Bulma", ac:"Verilen sesle kelime bulun", uzun:"Verilen sese uyan bir kelimeyi sesli söyleyin. Birden çok doğru cevap vardır.", kapak:"K… kedi", sv:["Verilen sesle başlayan kelime.","Ses ve kategori birlikte.","Son ses ve hece ipuçları."]},
  {id:"harf", alan:"X", ad:"Harflerden Kelime", ac:"Karışık harfleri sıraya dizin", uzun:"Harflere dokunarak doğru sıraya dizin, sonra kontrol edin.", kapak:"E · L · M · A", sv:["3-4 harfli kelimeler.","5-6 harfli kelimeler.","7 ve daha fazla harfli kelimeler."]},
  {id:"hece", alan:"X", ad:"Hecelerden Kelime", ac:"Heceleri doğru sıraya dizin", uzun:"Hecelere dokunarak doğru sıraya dizin, sonra kontrol edin.", kapak:"TE · LE · FON", sv:["İki heceli kelimeler.","Üç heceli kelimeler.","Dört ve daha fazla heceli kelimeler."]},
  {id:"zit", alan:"X", ad:"Zıt Anlamlılar", ac:"Karşıt anlamlı kelimeyi bulun", uzun:"Verilen kelimenin zıt anlamlısına dokunun.", kapak:"Sıcak ↔ Soğuk", sv:["Çok sık kelimeler, 2 seçenek.","Sık kelimeler, 3 seçenek.","Daha az sık ve soyut kelimeler, 4 seçenek."]},
  {id:"es", alan:"X", ad:"Eş Anlamlılar", ac:"Aynı anlamlı kelimeyi bulun", uzun:"Verilen kelimeyle aynı anlama gelen kelimeye dokunun.", kapak:"Yıl = Sene", sv:["Çok sık kelimeler, 2 seçenek.","Daha az kullanılan kelimeler, 3 seçenek.","Eski ve az bilinen kelimeler, 4 seçenek."]},
  {id:"soyut", alan:"X", ad:"Soyut Kavramlar ve Duygular", ac:"Duruma uyan duyguyu ya da kavramı bulun", uzun:"Somut bir durum okunur; anlattığı duyguya ya da kavrama dokunun.", kapak:"Sürpriz hediye → mutlu", sv:["Temel duygular, 2 seçenek.","Daha karmaşık duygular, 3 seçenek.","Soyut kavramlar, 4 seçenek."]}
];

/* ---------- Yardımcılar ---------- */
var S = {view:"testler", karisik:true, kat:null, filtre:"hepsi"};
var app = document.getElementById("app");
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function slug(w){
  var m={"ç":"c","ğ":"g","ı":"i","ö":"o","ş":"s","ü":"u","â":"a","î":"i","û":"u"};
  return w.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g,function(c){return m[c];}).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
function liste(x){return Array.isArray(x)?x:String(x||"").split(",").map(function(s){return s.trim();}).filter(Boolean);}
function ayir(s){return s.split("|").map(function(x){return x.trim();});}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function tekil(a){var g={};return a.filter(function(x){var k=x.toLocaleLowerCase("tr");if(g[k])return false;g[k]=1;return true;});}
function secenek(dogru,yanlis,n){return shuffle([dogru].concat(shuffle(tekil(yanlis.filter(function(w){return w.toLocaleLowerCase("tr")!==dogru.toLocaleLowerCase("tr");}))).slice(0,n-1)));}
function upperTr(s){return s.toLocaleUpperCase("tr");}
function ilkHarfBuyuk(s){return s.charAt(0).toLocaleUpperCase("tr")+s.slice(1);}
var SESLI="aeıioöuüâîûAEIİOÖUÜÂÎÛ";
function heceler(w){
  var v=[];for(var i=0;i<w.length;i++) if(SESLI.indexOf(w[i])>=0) v.push(i);
  if(v.length<2) return [w];
  var cut=[];for(var k=1;k<v.length;k++){var g=v[k]-v[k-1]-1;cut.push(g===0?v[k]:v[k]-1);}
  var out=[],p=0;cut.forEach(function(c){out.push(w.slice(p,c));p=c;});out.push(w.slice(p));return out;
}
function ilkKelime(c){return c.replace(/\s*\(.*\)/,"").split(",")[0].trim().split(" ")[0];}
var ANAHTAR={A:"arı",B:"balık",C:"ceket","Ç":"çiçek",D:"dede",E:"elma",F:"fil",G:"gemi","Ğ":"dağ",H:"halı",I:"ılık","İ":"inek",J:"jilet",K:"kedi",L:"limon",M:"masa",N:"nar",O:"okul","Ö":"ördek",P:"para",R:"radyo",S:"su","Ş":"şapka",T:"top",U:"uçak","Ü":"üzüm",V:"vazo",Y:"yol",Z:"zil"};
var KATIP={yiyecekler:"Yiyecek ya da içecek",insanlar:"Bir kişi",ev:"Evde kullanılan bir eşya",meslekler:"Bir meslek",kiyafetler:"Giyilen ya da takılan bir şey",hayvanlar:"Bir hayvan",tasitlar:"Bir taşıt",bakim:"Kişisel bakımda kullanılan bir eşya",doga:"Doğada bulunan bir şey",nesneler:"Günlük kullanılan bir eşya"};
function sesIpucu(c){var w=ilkKelime(c),hs=heceler(w);
  if(hs[0].length===1&&hs.length>1) return [{t:"İlk ses: <b>"+esc(upperTr(hs[0]))+"…</b>"},{t:"İlk iki hece: <b>"+esc(upperTr(hs[0]+hs[1]))+"…</b>"}];   // tek harfli ilk hecede iki ipucu aynı olmasın
  return [{t:"İlk ses: <b>"+esc(upperTr(w.charAt(0)))+"…</b>"},{t:"İlk hece: <b>"+esc(upperTr(heceler(w)[0]))+"…</b>"}];}
/* Harf, rakam ya da hecenin sesli okunuşu */
function okunus(x){x=String(x);var k=x.toLocaleLowerCase("tr");
  if(/^\d+$/.test(x)) return sayiYazi(x);
  if(x.length===1&&HARFAD[k]) return HARFAD[k][0];
  return k;}
function sembolIpucu(x){
  x=String(x);
  if(/^\d+$/.test(x)) return x.length>1?[{t:"Rakam rakam: <b>"+x.split("").join(" · ")+"</b>"}]:[];
  if(x.length===1&&ANAHTAR[x]) return [{t:"<b>"+esc(x)+"</b>, “"+ANAHTAR[x]+"” kelimesindeki ses"}];
  return [{t:"Harf harf: <b>"+esc(x.split("").join(" · "))+"</b>"}];
}
/* İpuçları kolaydan zora sıralanır (anlamsal → ses). Her ipucu kullanımı puanı Eksik'e düşürür. */
function ipuclari(it){
  var e=etk(), h=[];
  if(it.tip==="goster"){
    if(it.serbest) return [];
    if(it.foto&&it.kat) return [{t:"Anlamsal ipucu: <b>"+esc(KATIP[it.kat]||"")+"</b>"}].concat(sesIpucu(it.cevap));
    if(it.eylem) return [{t:"Bir eylem; <b>-mak / -mek</b> ile biter"}].concat(sesIpucu(it.cevap));
    if(it.dizi){var d=it.cevap.split(",").map(function(x){return x.trim();});return [{t:"Başlangıcı: <b>"+esc(d.slice(0,2).join(", "))+" …</b>"}].concat(d.length>5?[{t:"Devamı: <b>"+esc(d.slice(0,4).join(", "))+" …</b>"}]:[]);}
    if(it.sure){var o=it.cevap.split(",").map(function(x){return x.trim();});return [{t:"Örneğin: <b>"+esc(o[0])+"</b>"},{t:"Bir örnek daha: <b>"+esc(o[1]||o[0])+"</b>"}];}
    if(it.harf){var f=it.cevap.split(",")[0].trim();return [{t:"Örnek bir kelimenin başı: <b>"+esc(heceler(f)[0])+"…</b>"}];}
    if(e.id==="harfrakam") return [{t:"🔊 Sesli okundu; dinleyin ve tekrar edin",ses:5,m:okunus(it.cevap)}].concat(sembolIpucu(it.cevap));
    if(e.id==="sozcukoku") return [{t:"🔊 Sesli okundu; dinleyin ve tekrar edin",ses:5,m:it.cevap.toLocaleLowerCase("tr")}].concat([{t:"Hece hece: <b>"+esc(it.cevap.split(" ").map(function(w){return heceler(w).join("-");}).join(" "))+"</b>"}]);
    if(e.id==="sozcukoku") return [{t:"İlk hece: <b>"+esc(heceler(it.cevap.split(" ")[0])[0])+"…</b>"},{t:"Hece hece: <b>"+esc(it.cevap.split(" ").map(function(w){return heceler(w).join("-");}).join(" "))+"</b>"}];
    if(e.id==="bakarak") return [];
    if(e.id==="diktehar") return [{t:"Yavaşça tekrar dinletildi",ses:1},{t:/^\d+$/.test(it.cevap)?"Rakamlar tek tek söylendi":(it.cevap.length===1?"Anahtar kelimeyle söylendi":"Harfler tek tek söylendi"),ses:3}];
    if(e.id==="diktesoz") return [{t:"Yavaşça tekrar dinletildi",ses:1},{t:"Hece hece söylendi",ses:2}];
    if(e.id==="tekrar") return [{t:"Yavaşça tekrar dinletildi",ses:1},{t:"Kelime kelime, ara vererek dinletildi",ses:4}];
    if(it.dinle&&!it.metin) return [{t:"Yavaşça tekrar dinletildi",ses:1},{t:"Adım adım, ara vererek dinletildi",ses:6}];
    return sesIpucu(it.cevap);
  }
  if(it.tip==="dizme") return [{t:{harf:"İlk harf",hece:"İlk hece",cumle:"İlk kelime"}[it.tur]+": <b>"+esc(it.parcalar[0])+"</b>"},{t:{harf:"İlk iki harf",hece:"İlk iki hece",cumle:"İlk iki kelime"}[it.tur]+": <b>"+esc(it.parcalar.slice(0,2).join(it.tur==="cumle"?" ":""))+"</b>"}];
  var n=it.sec.length;
  if(it.tip==="coklu"){for(var i=0;i<n-it.dogrular.length-1;i++) h.push({t:"Bir yanlış seçenek çıkarıldı",el:1});return h;}
  for(var j=0;j<n-2;j++) h.push({t:"Bir yanlış seçenek çıkarıldı",el:1});
  if(it.dinle) h.push({t:"Yavaşça tekrar dinletildi",ses:1});
  return h;
}
function eleSirasi(it){if(!it._el){var w=[];it.sec.forEach(function(x,i){var v=x.w||x;if(it.tip==="coklu"?it.dogrular.indexOf(v)<0:v!==(it.dogru||it.kelime))w.push(i);});it._el=shuffle(w);}return it._el;}
function elendi(it,i){var k=0;ipuclari(it).slice(0,S.ipucu).forEach(function(x){if(x.el)k++;});return eleSirasi(it).slice(0,k).indexOf(i)>=0;}
function ipucuGoster(it){if(!S.ipucu)return '';return '<div class="hints">'+ipuclari(it).slice(0,S.ipucu).map(function(x,i){return '<span class="hint'+(i===S.ipucu-1?" son":"")+'">'+x.t+'</span>';}).join("")+'</div>';}
function katOf(id){return RESIM.filter(function(k){return k.id===id;})[0];}
function etkOf(id){return ETK.filter(function(e){return e.id===id;})[0];}
function etk(){return etkOf(S.etk);}
function boslu(s){return esc(s).replace("___","<u>&nbsp;</u>");}
function bolumOf(k){return BOLUM.filter(function(b){return b.k===k;})[0];}

/* Fotoğraflar: veri/fotolar.js içindeki listeden okunur. Anahtar "klasör/kelime-adı". */
/* Fotoğraflar: her kelimenin fotoğrafı foto/<klasör>/<kelime-adı>-1.jpg yolunda beklenir. Dosya oraya konunca başka hiçbir
 * değişiklik gerekmez. Bir kelimenin birden çok fotoğrafı varsa (-2.jpg, -3.jpg …) sayısı veri/fotolar.js içinde n ile yazılır.
 * Dosyası henüz konmamış fotoğrafın yerinde, hangi dosyanın beklendiğini gösteren bir yer tutucu görünür. */
function fotos(klasor,w){var k=klasor+"/"+slug(w),f=FOTO[k],n=f?f.n:1,a=[];if(f&&f.u)return f.u.slice();for(var i=1;i<=n;i++)a.push("foto/"+k+"-"+i+".jpg");return a;}
function fotoVar(src){src=String(src);if(src.indexOf("http")===0)return true;return !!FOTO[src.replace(/^foto\//,"").replace(/-\d+\.jpg$/,"")];}
var FOTOYOK={};
function yerTutucu(src){return '<span class="phold"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 17l5-4 4 3 3-2 4 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><b>'+(String(src).indexOf("http")===0?"Fotoğraf yüklenemedi":"Fotoğraf eklenecek")+'</b><small>'+esc(String(src).indexOf("http")===0?"İnternet bağlantınızı kontrol edin":src)+'</small></span>';}
function fimg(src){return FOTOYOK[src]?yerTutucu(src):'<img src="'+esc(src)+'" alt="">';}
document.addEventListener("error",function(ev){var t=ev.target;                      // yüklenemeyen fotoğrafın yerine yer tutucu
  if(!t||t.tagName!=="IMG") return; var src=t.getAttribute("src")||""; if(src.indexOf("foto/")!==0&&src.indexOf("https://")!==0) return;
  FOTOYOK[src]=1; var d=document.createElement("span"); d.innerHTML=yerTutucu(src); if(t.parentNode) t.parentNode.replaceChild(d.firstChild,t);},true);
function words(k,l){return liste(k[l]);}
function ready(k,l){return words(k,l);}
function total(k){return LV.reduce(function(n,l){return n+words(k,l).length;},0);}
function readyAll(k){return LV.reduce(function(n,l){return n+ready(k,l).length;},0);}
function fotoHavuz(l){var o=[];RESIM.forEach(function(k){ready(k,l).forEach(function(w){o.push({w:w,f:fotos(k.id,w)[0],kat:k.id});});});return o;}

/* ---------- Sesli okuma (tarayıcının Türkçe sesi) ---------- */
var SES = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
function sesKontrol(){
  if(!SES){S.sesYok=true;return;}
  var v=window.speechSynthesis.getVoices(); if(!v.length) return;           // liste henüz yüklenmedi
  S.sesYok=!v.some(function(x){return /^tr/i.test(x.lang);});
}
if(SES&&window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener("voiceschanged",function(){var o=S.sesYok;sesKontrol();if(o!==S.sesYok&&S.view==="oturum")render();});
/* Tarayıcı sesi tek harfi ("D") ya da büyük harfli heceyi ("BA", "AĞAÇ") yanlış okuyabiliyor ("dı", harf harf).
 * Bu yüzden tek harfler Türkçe adıyla ("de"), büyük harfli gruplar küçük harfle kelime gibi okutulur. */
function seslendir(t){
  return String(t==null?"":t).split(/(\s+|[,.;:!?…]+)/).map(function(p){
    if(!p||/^(\s+|[,.;:!?…]+)$/.test(p)) return p;
    var k=p.toLocaleLowerCase("tr");
    if(p.length===1&&HARFAD[k]&&p!==k) return HARFAD[k][0];                 // tek büyük harf: adı (B → be)
    if(p.length>1&&p===p.toLocaleUpperCase("tr")&&/^[A-ZÇĞİIÖŞÜ]+$/.test(p)) return k;   // BA, AĞAÇ → ba, ağaç
    return p;
  }).join("");
}
function konus(t,hiz){
  t=seslendir(t);
  sesKontrol(); if(S.sesYok&&S.view==="oturum") render();
  if(!SES) return;
  // Hiç ses yüklenmeyen cihazlarda liste boş kalır; kısa bir bekleyişten sonra yine boşsa uyar.
  if(!window.speechSynthesis.getVoices().length) setTimeout(function(){if(!window.speechSynthesis.getVoices().length&&!S.sesYok){S.sesYok=true;if(S.view==="oturum")render();}},1500);
  try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang="tr-TR";u.rate=hiz||0.85;
    var vs=window.speechSynthesis.getVoices(), v=vs.filter(function(x){return /^tr/i.test(x.lang);})[0];
    if(vs.length&&!v) return;                 // Türkçe ses yoksa başka dilin sesiyle okutma (anlamsız sesler çıkar); ekranda uyarı görünür
    if(v)u.voice=v; window.speechSynthesis.speak(u);}catch(e){}
}

/* ---------- Konuşma tanıma: sözlü cevabı dinler ve doğru/yanlış kontrol eder ----------
 * Tarayıcının ses tanıma hizmeti kullanılır (Chrome/Edge: Google, Safari: Apple). Ses dosyası siteye kaydedilmez;
 * yalnızca duyulan metin, terapistin görmesi için sonuçla birlikte saklanır. Desteklenmeyen tarayıcıda
 * hasta cevabını kendisi işaretler. */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var SOZLU={otomatik:1,tekrar:1,yanitlayarak:1,harfrakam:1,sozcukoku:1,pragmatik:1,cumle:1,fonolojik:1,resim:1,eylem:1,spontane:1,kategorik:1};
function sesModu(it){var e=etk();return !!(SR&&!S.srYok&&it.tip==="goster"&&SOZLU[e.id]&&!it.yaz);}
var HARFAD={a:["a"],b:["be","bey"],c:["ce","cey"],"ç":["çe"],d:["de"],e:["e"],f:["fe"],g:["ge"],"ğ":["yumuşak ge","yumuşak g"],h:["he","ha","hı"],"ı":["ı"],i:["i"],j:["je"],k:["ke","ka","kı"],l:["le"],m:["me"],n:["ne"],o:["o"],"ö":["ö"],p:["pe"],r:["re"],s:["se"],"ş":["şe"],t:["te"],u:["u"],"ü":["ü"],v:["ve"],y:["ye"],z:["ze"]};
var BIRLER=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],ONLAR=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"];
function sayiYazi(n){n=parseInt(n,10);if(n===0)return "sıfır";var s="";
  if(n>=1000){var b=Math.floor(n/1000);s+=(b>1?sayiYazi(b)+" ":"")+"bin ";n%=1000;}
  if(n>=100){var y=Math.floor(n/100);s+=(y>1?BIRLER[y]+" ":"")+"yüz ";n%=100;}
  s+=ONLAR[Math.floor(n/10)]+" "+BIRLER[n%10];return s.replace(/\s+/g," ").trim();}
function norm(t){return String(t||"").toLocaleLowerCase("tr").replace(/\d+/g,function(d){return " "+sayiYazi(d)+" ";}).replace(/[^a-zçğıöşüâîû\s]/g," ").replace(/\s+/g," ").trim();}
function lev(a,b){var m=a.length,n=b.length,d=[],i,j;if(!m)return n;if(!n)return m;for(i=0;i<=m;i++){d[i]=[i];}for(j=1;j<=n;j++)d[0][j]=j;
  for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function benzer(a,b){if(!a||!b)return 0;return 1-lev(a,b)/Math.max(a.length,b.length);}
function kelimeVar(w,ws,esik){return ws.some(function(x){return benzer(w,x)>=esik||(w.length>3&&x.indexOf(w)===0);});}
/* Söylenen metin beklenen cevaba uyuyor mu? */
function dogruMu(it,duyulan){
  var e=etk(), d=norm(duyulan), dw=d.split(" ").filter(Boolean);
  if(!d) return false;
  if(it.serbest) return dw.length>=1;                                      // serbest cevap: bir şey söyleyebildi mi (“Adınız nedir?” tek kelimeyle yanıtlanır)
  if(it.harf){                                                             // ses temelli kelime bulma: kurala uyan herhangi bir kelime doğrudur
    var hf=String(it.harf).toLocaleLowerCase("tr"), son=hf.charAt(0)==="…", kk=hf.replace(/…/g,"");
    return dw.some(function(w){return w.length>=2&&(son?w.slice(-kk.length)===kk:w.indexOf(kk)===0);});
  }
  if(e.id==="kategorik") return dw.length>=3;                               // sözel akıcılık: en az birkaç kelime
  var c=String(it.cevap||"");
  if(e.id==="harfrakam"&&c.length===1&&isNaN(c)){                           // tek harf: harfin kendisi ya da adı
    var ad=(HARFAD[c.toLocaleLowerCase("tr")]||[]).concat([c.toLocaleLowerCase("tr")]);
    return ad.some(function(a){return d===a||dw[0]===a||benzer(d,a)>=0.75;});
  }
  var adaylar=c.split(/\s*[\/;]\s*/).map(norm).filter(Boolean);
  return adaylar.some(function(b){
    var bw=b.split(" ");
    if(it.dizi||bw.length>2){                                               // dizi ve cümle: kelimelerin en az %80'i
      var t=bw.filter(function(w){return kelimeVar(w,dw,0.75);}).length; return t/bw.length>=(it.dizi?0.7:0.8);
    }
    if(benzer(d,b)>=0.8) return true;
    if(bw.every(function(w){return kelimeVar(w,dw,0.8);})) return true;
    if(it.eylem){var kok=bw[bw.length-1].replace(/m[ae]k$/,"");return kok.length>=2&&dw.some(function(x){return x.indexOf(kok)===0||benzer(x.slice(0,kok.length),kok)>=0.8;});}
    return false;
  });
}
var tanima=null;
function dinlemeBasla(){
  if(!SR||S.dinliyor) return;
  try{window.speechSynthesis&&window.speechSynthesis.cancel();}catch(x){}
  var r=new SR(); tanima=r; r.lang="tr-TR"; r.interimResults=false; r.maxAlternatives=5; r.continuous=!!(S.items[S.i].serbest||etk().id==="kategorik"||S.items[S.i].dizi);
  var alts=[], i0=S.i;
  r.onresult=function(ev){for(var i=ev.resultIndex;i<ev.results.length;i++){var res=ev.results[i];for(var j=0;j<res.length;j++)alts.push(res[j].transcript);} if(r.continuous){var top=[];for(var k=0;k<ev.results.length;k++)top.push(ev.results[k][0].transcript);alts.unshift(top.join(" "));}};
  r.onerror=function(ev){S.dinliyor=false; if(ev.error==="not-allowed"||ev.error==="service-not-allowed"||ev.error==="audio-capture"){S.srYok=true;S.sesMesaj="Mikrofona izin verilmedi. Cevabınızı kendiniz işaretleyebilirsiniz.";} else if(ev.error==="network"){S.sesMesaj="Ses tanıma için internet bağlantısı gerekiyor. Tekrar deneyin.";} else if(ev.error==="no-speech"){S.sesMesaj="Sizi duyamadım. Mikrofona dokunup tekrar söyleyin.";} if(S.i===i0)render();};
  r.onend=function(){S.dinliyor=false;tanima=null;if(S.i!==i0||S.view!=="oturum")return;
    if(alts.length) sesSonuc(alts); else if(!S.sesMesaj) S.sesMesaj="Sizi duyamadım. Mikrofona dokunup tekrar söyleyin.";
    render();};
  S.dinliyor=true; S.sesMesaj=""; S.duyulan="";
  try{r.start();}catch(x){S.dinliyor=false;S.sesMesaj="Mikrofon başlatılamadı. Tekrar deneyin.";}
  render();
  if(r.continuous) setTimeout(function(){if(tanima===r)try{r.stop();}catch(x){}},it_sure());
}
function it_sure(){var it=S.items[S.i];return (it.sure?it.sure:it.serbest?30:20)*1000;}
function dinlemeBitir(){if(tanima)try{tanima.stop();}catch(x){}}
function sesSonuc(alts){
  var it=S.items[S.i], ok=alts.some(function(a){return dogruMu(it,a);}), d=alts.filter(function(a){return dogruMu(it,a);})[0]||alts[0];
  S.duyulan=d;
  if(ok){S.puan[S.i]={k:(S.ipucu||S.deneme)?"E":"D",ses:d,ip:S.ipucu};S.acik=true;S.sesOk=true;S.tamam[S.i]=1;}
  else{S.deneme++;S.sesOk=false;
    if(S.deneme>=3){S.puan[S.i]={k:"Y",ses:d,ip:S.ipucu};S.acik=true;S.tamam[S.i]=1;}}
}
function mikPaneli(it){
  if(!sesModu(it)) return '';
  var p=S.puan[S.i]||{}, bitti=!!p.k;
  var m='';
  if(S.dinliyor) m='<button class="mic on" data-act="dinlemeBitir" aria-label="Dinlemeyi bitir"><span class="dalga"></span>'+ic("sound")+'<span>Dinliyorum… Bitince dokunun</span></button>';
  else if(!bitti) m='<button class="mic" data-act="dinlemeBasla" aria-label="Cevabı söyle"><svg viewBox="0 0 24 24" class="i" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>'+(S.deneme?"Tekrar söyle":"Söyle")+'</span></button>';
  var g='';
  if(p.k&&p.ses!==undefined) g=p.k==="Y"?'<p class="sfb no">Olmadı. Doğru cevap aşağıda.</p>':'<p class="sfb ok">Doğru! Çok güzel.</p>';
  else if(S.deneme&&!S.dinliyor) g='<p class="sfb no">Duyduğum: “'+esc(S.duyulan)+'”. Bir daha deneyin'+(3-S.deneme>0?' ('+(3-S.deneme)+' hakkınız kaldı)':'')+'.</p><button class="link kend" data-act="kendim">Doğru söyledim ama yanlış duyuldu</button>';
  if(S.sesMesaj&&!S.dinliyor) g+='<p class="sfb">'+esc(S.sesMesaj)+'</p>';
  return '<div class="mikp">'+m+g+'</div>';
}

/* ---------- Soru havuzları ---------- */
function dizme(parcalar,tam,tur){
  var kar=parcalar.map(function(_,i){return i;}), t=0;
  do{kar=shuffle(kar);t++;}while(t<30&&kar.every(function(v,i){return parcalar[v]===parcalar[i];}));
  return {tip:"dizme",tur:tur,parcalar:parcalar,kar:kar,tam:tam,cevap:parcalar[0]};
}
function goster(o){o.tip="goster";return o;}
function secim(o){o.tip="secim";o.cevap=o.dogru;return o;}
function pool(l,katId,id){
  id=id||S.etk; var out=[];
  switch(id){
  case "spontane": return F.spontane[l].map(function(q){return goster({metin:q,serbest:true});});
  case "otomatik": return F.otomatik[l].map(function(s){var p=ayir(s);return p[1]==="-"?goster({metin:p[0],serbest:true}):goster({metin:p[0],cevap:p[1],dizi:true});});
  case "komut": return F.komut[l].map(function(q){return goster({dinle:q,cevap:q,yonerge:"Komutu dinleyin ve yapın."});});
  case "evethayir": return F.evetHayir[l].map(function(s){var p=ayir(s);return secim({dinle:p[0],soru:p[0],gizli:true,dogru:p[1],sec:["Evet","Hayır"],sabit:true});});
  case "cumleanlama": return F.cumleAnlama[l].map(function(s){var p=ayir(s);return secim({dinle:p[0],onMetin:p[0],gizli:true,soru:p[1],dogru:p[2],sec:secenek(p[2],p.slice(3),NOPT[l])});});
  case "tekrar": return F.tekrar[l].map(function(q){return goster({dinle:q,cevap:q,yonerge:"Dinleyin ve aynen tekrar edin."});});
  case "kategorik": return F.kategorik[l].map(function(s){var p=ayir(s);return goster({metin:p[0],cevap:p[1],ornek:true,sure:60});});
  case "yanitlayarak": return F.yanitlayarak[l].map(function(s){var p=ayir(s);return goster({metin:p[0],dinle:p[0],cevap:p[1]});});
  case "okumakomut": return F.okumaKomut[l].map(function(q){return goster({oku:q,serbest:true,yonerge:"İçinizden okuyun ve yapın."});});
  case "harfrakam": return liste(F.harfRakam[l]).map(function(q){return goster({buyuk:q,cevap:q,yonerge:"Sesli okuyun."});});
  case "sozcukoku": return liste(F.sozcukOku[l]).map(function(q){return goster({buyuk:q,cevap:q,yonerge:"Kelimeyi sesli okuyun.",kucuk:true});});
  case "paragraf": F.paragraf[l].forEach(function(p){p.sorular.forEach(function(s){var q=ayir(s);out.push(secim({paragraf:p.metin,soru:q[0],dogru:q[1],sec:secenek(q[1],q.slice(2),NOPT[l])}));});}); return out;
  case "dilbilgisi": return F.dilbilgisi[l].map(function(s){var p=ayir(s);return secim({cumleBos:p[0],soru:p[0],dogru:p[1],sec:secenek(p[1],p.slice(2),NOPT[l])});});
  case "spontaneyazma": return F.spontaneYazma[l].map(function(q){return goster({metin:q,serbest:true,yaz:true});});
  case "diktehar": return liste(F.dikteHarf[l]).map(function(q){return goster({dinle:q,cevap:q,yonerge:"Duyduğunuzu kâğıda yazın.",yaz:true,buyukCevap:true});});
  case "diktesoz": return liste(F.dikteSozcuk[l]).map(function(q){return goster({dinle:q,cevap:q,yonerge:"Duyduğunuz kelimeyi kâğıda yazın.",yaz:true,buyukCevap:true});});
  case "bakarak": return F.bakarak[l].map(function(q){return goster({buyuk:q,cevap:q,yonerge:"Kâğıda aynen yazın.",yaz:true,kucuk:q.length>8});});
  case "resim":
    (katId?[katOf(katId)]:RESIM).forEach(function(k){ready(k,l).forEach(function(w){out.push(goster({cevap:w,foto:fotos(k.id,w),kat:k.id}));});}); return out;
  case "eylem": return liste(F.eylem[l]).map(function(s){var p=ayir(s);return goster({cevap:p[0],foto:fotos("eylemler",p[1]||p[0]),eylem:true});});
  case "resimli": return F.resimliSahne[l].map(ayir).map(function(p){return goster({foto:fotos("sahneler",p[0]),metin:p[1],serbest:true,sahne:true});});
  case "nesne": case "eslestirme":
    var hv=fotoHavuz(l), tum=fotoHavuz("kolay").concat(fotoHavuz("orta"),fotoHavuz("zor"));
    return hv.map(function(h){
      var yan=shuffle(tum.filter(function(x){return x.w!==h.w&&x.kat!==h.kat;})).slice(0,1).concat(shuffle(tum.filter(function(x){return x.w!==h.w&&x.kat===h.kat;})));
      var g={}, sec=[h].concat(yan.filter(function(x){if(g[x.w])return false;g[x.w]=1;return true;}).slice(0,NOPT[l]-1));
      return {tip:"foto",kelime:h.w,cevap:h.w,dinle:id==="nesne"?h.w:null,sec:shuffle(sec)};
    });
  case "cumle": return (CUMLE[l]||[]).map(function(s){var p=ayir(s);return goster({bosluk:p[0],cevap:p[1]});});
  case "pragmatik": return V.pragmatik[l].map(function(s){var p=ayir(s);return goster({durum:p[0],bosluk:p[1],cevap:p[2]});});
  case "fonolojik": return V.fonolojik[l].map(function(s){var p=ayir(s);return goster({harf:p[0],metin:p[1],cevap:p[2],ornek:true});});
  case "zit": case "es":
    var ad=id==="zit"?"zıt anlamlısı":"eş anlamlısı", ps=V[id][l].map(function(x){return x.split("-");}), hepsi=[].concat.apply([],ps);
    ps.forEach(function(p){[0,1].forEach(function(y){var k=p[y],d=p[1-y];
      out.push(secim({soru:"“"+k+"” kelimesinin "+ad+" hangisidir?",dogru:d,sec:secenek(d,hepsi.filter(function(w){return w!==k;}),NOPT[l])}));});});
    return out;
  case "senaryo": return V.senaryo[l].map(function(s){var p=ayir(s);return secim({soru:p[0],dogru:p[1],sec:secenek(p[1],p.slice(2),NOPT[l])});});
  case "soyut":
    var rows=V.soyut[l].map(ayir), cev=rows.map(function(r){return r[1];});
    var q={kolay:"Bu durumda nasıl hissedersiniz?",orta:"Bu durum hangi duyguyu anlatır?",zor:"Bu durum hangi kavramı anlatır?"}[l];
    return rows.map(function(r){return secim({yonerge:q,soru:r[0],dogru:r[1],sec:secenek(r[1],cev,NOPT[l])});});
  case "kategori":
    var tm=[]; LV.forEach(function(L){V.kategori[L].forEach(function(s){var p=ayir(s);p[2].split(",").forEach(function(w){tm.push({w:w.trim(),ust:p[1]});});});});
    var cats=V.kategori[l].map(function(s){var p=ayir(s);return {ad:p[0],ust:p[1],uye:p[2].split(",").map(function(w){return w.trim();})};}), nd=NOPT[l];
    for(var r=0;r<3;r++) cats.forEach(function(c){
      var d=shuffle(c.uye).slice(0,nd), yu=[];
      shuffle(tm).forEach(function(t){if(t.ust!==c.ust&&c.uye.indexOf(t.w)<0&&yu.indexOf(t.w)<0&&yu.length<nd)yu.push(t.w);});
      out.push({tip:"coklu",soru:c.ad,dinle:c.ad,dogrular:d,cevap:d[0],sec:shuffle(d.concat(yu))});
    });
    return out;
  case "harf": return liste(V.harf[l]).map(function(w){w=upperTr(w);return dizme(w.split(""),w,"harf");});
  case "hece": return liste(V.hece[l]).map(function(w){var p=upperTr(w).split("-");return dizme(p,p.join(""),"hece");});
  case "cumle-olusturma": return V.cumleOlustur[l].map(function(s){return dizme(s.replace(/\.$/,"").split(" "),s,"cumle");});
  }
  return out;
}
function sayi(e){return LV.reduce(function(n,l){return n+pool(l,null,e.id).length;},0);}
var SORU=30;   /* her oturumda soru sayısı */
function hazir(e){return LV.every(function(l){return pool(l,null,e.id).length>=SORU;});}

/* ---------- Puanlama (ADD formundaki sistem) ----------
 * Doğru (D) 2 puan · Eksik (E) 1 puan · Yanlış (Y) 0 puan · Yanıt yok (YY) 0 puan.
 * Beklenen puan = puanlanan madde sayısı × 2. Alınan puan = D × 2 + E × 1.
 * Yanıt modu ayrıca işaretlenir: Jest (J), Konuşma (K), Yazma (Y), Hatalı üretim (HÜ).
 * Seçmeli, gruplama ve dizme etkinliklerinde puan otomatik önerilir, terapist değiştirebilir:
 *   ilk denemede ipucusuz doğru → D; ipucuyla ya da yanlıştan sonra doğru → E;
 *   çözemedi ya da cevap gösterildi → Y; hiç denemeden geçildi → YY.
 * Sözlü ve yazılı cevaplı maddelerde puanı terapist verir; puan verilmeyen madde hesaba katılmaz.
 */
var PUAN={D:2,E:1,Y:0,YY:0}, PUANAD={D:"Doğru",E:"Eksik",Y:"Yanlış",YY:"Yanıt yok"};
var MOD={J:"Jest",K:"Konuşma",Y:"Yazma","HÜ":"Hatalı üretim"};
function ozet(){
  var o={n:0,alinan:0,D:0,E:0,Y:0,YY:0,mod:{}};
  Object.keys(S.puan).forEach(function(i){var p=S.puan[i]; if(p.mod)o.mod[p.mod]=(o.mod[p.mod]||0)+1; if(!p.k)return; o.n++; o[p.k]++; o.alinan+=PUAN[p.k];});
  o.beklenen=o.n*2; return o;
}
function otoPuan(k){var p=S.puan[S.i]; if(!p||p.oto||!p.k) S.puan[S.i]={k:k,oto:true,mod:p&&p.mod,ip:S.ipucu};}
function kapat(){
  var it=S.items[S.i], p=S.puan[S.i];
  if((!p||!p.k)&&it.tip!=="goster") S.puan[S.i]={k:(S.gosterildi||S.deneme||Object.keys(S.yanlis).length)?"Y":"YY",oto:true,mod:p&&p.mod};
  // Hasta modunda atlanan sözlü madde de "Yanıtsız" sayılır; serbest maddeler puanlanmaz.
  else if((!p||!p.k)&&it.tip==="goster") S.puan[S.i]={k:"YY",oz:true,atla:true,ip:S.ipucu};
}
/* Etkin çalışma süresi: iki dokunuş arası en çok 2 dakika sayılır, ekran açık bırakıldığında süre şişmez. */
function aktif(){var n=Date.now();if(S.sonEtk)S.aktifMs+=Math.min(n-S.sonEtk,120000);S.sonEtk=n;}
/* Hasta modunda sonucu terapiste gönderir; yarim=true ise yalnızca geçilen maddeler gönderilir. */
function paket(yarim){
  aktif(); var o=ozet(),e=etk(),oz=0,ay=[];
  S.items.forEach(function(it,i){var p=S.puan[i];if(yarim&&!p)return;p=p||{};if(p.oz&&p.k)oz++;ay.push({m:maddeOzet(it),p:p.k||null,i:p.ip||0,oz:!!p.oz&&!p.atla,s:p.ses?String(p.ses).slice(0,80):undefined});});
  return {o:o,v:{etkinlik:e.id,seviye:S.lv,madde:yarim?ay.length:S.items.length,d:o.D,e:o.E,y:o.Y,yy:o.YY,oz:oz,sure:Math.round(S.aktifMs/1000),ayrinti:ay}};
}
function hastaGonder(yarim){
  var p=paket(yarim); if(!p.o.n) return;
  window.AfaziPanel&&window.AfaziPanel.sonucGonder(p.v);
  S.bitti=true;
}
/* Cevabı kişinin kendisinin işaretlediği maddeler için soru ve düğme metinleri */
function ozEtiket(e,it){
  if(it.serbest&&e.alan==="H") return ["Yazabildiniz mi?","Yazdım","Yazamadım"];
  if(it.serbest&&/komut/.test(e.id)) return ["Yapabildiniz mi?","Yaptım","Yapamadım"];
  if(it.serbest) return ["Cevap verebildiniz mi?","Cevap verdim","Veremedim"];
  if(e.alan==="H") return ["Doğru yazdınız mı?","Doğru yazdım","Yazamadım"];
  if(/komut/.test(e.id)) return ["Doğru yaptınız mı?","Doğru yaptım","Yapamadım"];
  return ["Doğru söylediniz mi?","Doğru söyledim","Söyleyemedim"];
}
function ozPaneli(it){
  if(it.tip!=="goster") return '';
  if(sesModu(it)&&!S.kendim) return '';
  var p=S.puan[S.i]||{};
  var e=etk(), t=ozEtiket(e,it);
  if(!it.serbest&&e.id!=="bakarak"&&!S.acik&&!p.k) return '';
  return '<div class="oz"><p>'+t[0]+'</p><button class="b lg ozD'+(p.k&&p.k!=="Y"&&p.k!=="YY"?" on":"")+'" data-act="oz" data-id="D">✓ '+t[1]+'</button><button class="b lg ozY'+(p.k==="Y"?" on":"")+'" data-act="oz" data-id="Y">✗ '+t[2]+'</button></div>';
}

/* ---------- Simgeler ---------- */
var P = {
  user:'<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  users:'<circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 19c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c1.8.7 3 2.2 3.6 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  arrowR:'<path d="M5 12h14M12 5l7 7-7 7"/>', arrowL:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', play:'<path d="M6 4l14 8-14 8z"/>',
  redo:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 5v16"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  chat:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8 11h8"/>',
  sound:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'
};
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+P[n]+'</svg>';}
var RENK={A:["#E8604C","#FFF0EC"],B:["#2F74E0","#EAF2FF"],C:["#7C4DDB","#F2ECFE"],D:["#0E9C9A","#E4F6F5"],E:["#D98A06","#FFF5E0"],G:["#139A6B","#E6F7EF"],F:["#D63C86","#FDEBF4"],H:["#5458E0","#EEEFFE"],I:["#E5671A","#FFF0E4"],X:["#5B6B82","#EEF2F7"]};
function renk(a){var r=RENK[a]||RENK.X;return "--c:"+r[0]+";--cs:"+r[1];}
var LOGO='<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 9c-3.2-4-9-3.3-10.8 1.2C9.9 11 7 14.8 7 19.2c0 3.2 1.6 5.4 4 6.5-.4 5 3 9.3 8.2 9.7V40h9.6v-4.6c5.2-.4 8.6-4.7 8.2-9.7 2.4-1.1 4-3.3 4-6.5 0-4.4-2.9-8.2-6.2-9C32.9 5.7 27.2 5 24 9Z" fill="white" opacity=".95"/><path d="M24 10v27M17 17c2.3 1.4 4.4 1.5 7 .2M31 17c-2.3 1.4-4.4 1.5-7 .2M16 25c2.4-1.2 4.8-.8 8 1M32 25c-2.4-1.2-4.8-.8-8 1" stroke="#0f766e" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="10" r="5" fill="#ffd8a8"/></svg>';
var BIK={A:"chat",B:"sound",C:"redo",D:"image",E:"book",G:"list",F:"pulse",H:"pen",I:"eye",X:"bulb"};

/* ---------- Roller: misafir (kayıt yok), üye (sonuçlar kaydedilir), terapist (üyelerini izler) ---------- */
function PN(){return window.AfaziPanel||null;}
function rol(){var p=PN();return p&&p.rol?p.rol():null;}
function uyeMi(){return rol()==="uye";}
function puan100(o){return o.beklenen?Math.round(100*o.alinan/o.beklenen):0;}
function cevapMetni(it){
  if(it.tip==="dizme") return it.tam;
  if(it.tip==="coklu") return it.dogrular.join(", ");
  if(it.tip==="foto") return it.kelime;
  if(it.serbest) return "";
  if(etk().id==="harfrakam") return okunus(it.cevap);
  return String(it.dogru||it.cevap||"");
}

/* ---------- Ortak parçalar ---------- */
function cikModal(){
  return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="cikb"><div class="mbox"><h2 class="fd" id="cikb">Çalışmayı bitirmek istiyor musunuz?</h2><p>Şimdiye kadar yaptıklarınız kaydedilecek.</p>'+
    '<div class="ctrl"><button class="b fill lg" data-act="cikVazgec">Hayır, devam et</button><button class="b line lg" data-act="cikEvet">Evet, bitir</button></div></div></div>';
}
function header(){
  var v=S.view, r=rol(), p=PN(), auth=v==="giris";
  var nav=(v==="testler"?'':'<button class="b" data-act="testler">'+ic("list")+'<span class="hide-s">Çalışmalar</span></button>');
  if(r==="uye") nav+='<button class="b '+(v==="sayfam"?"fill":"line")+'" data-act="sayfam">'+ic("user")+'Sayfam</button>';
  else if(r==="terapist") nav+='<button class="b '+(v==="uyeler"||v==="uye"?"fill":"line")+'" data-act="uyeler">'+ic("users")+'Üyeler</button><button class="b '+(v==="thesap"?"fill":"line")+'" data-act="thesap">'+ic("user")+'<span class="hide-s">Hesabım</span></button>';
  else if(S.api&&!auth) nav+='<button class="b line" data-act="girisAc">Giriş yap</button><button class="b fill" data-act="uyeOl">Üye ol</button>';
  return '<header class="top"><div class="box"><button class="logo" data-act="testler" aria-label="AfaziTerapi ana sayfa"><span class="mark">'+LOGO+'</span>'+
    '<span><span class="n">AfaziTerapi</span><br><span class="s">'+(r==="terapist"?"Terapist":r==="uye"?esc(p.ad()):"Dil ve konuşma çalışmaları")+'</span></span></button><div class="nav">'+nav+'</div></div></header>';
}
function cover(e){
  if(e.foto){var f=e.id==="eylem"?firstFoto("eylemler"):e.id==="resimli"?firstFoto("sahneler"):"foto/yiyecekler/cilek-1.jpg"; if(f) return '<img src="'+f+'" alt="">';}
  if(e.kapak) return '<span class="quote">'+boslu(e.kapak)+'</span>';
  return '<span class="big">'+ic(e.ik||BIK[e.alan])+'</span>';
}
function firstFoto(k){for(var key in FOTO){if(key.indexOf(k+"/")===0)return (FOTO[key].u&&FOTO[key].u[0])||("foto/"+key+"-1.jpg");}return null;}
var KAPAKF={nesne:"hayvanlar/kedi",resim:"yiyecekler/cilek",eylem:"eylemler/kosmak",eslestirme:"tasitlar/bisiklet",resimli:"sahneler/market-1"};
function etkSatir(e){
  var n=SORU, on=hazir(e), kod=e.alan==="X"?"Ek":e.alan+(e.alt?"."+e.alt:"");
  var kf=on&&KAPAKF[e.id]&&FOTO[KAPAKF[e.id]], ku=kf&&kf.u&&kf.u[0].replace(/h=650&w=940/,"fit=crop&h=160&w=160");
  var body='<span class="ei'+(ku?" ph":"")+'">'+(ku?'<img src="'+ku+'" alt="" loading="lazy">':ic(e.ik||BIK[e.alan]))+'</span><span class="et"><span class="en">'+esc(e.ad)+'</span><span class="ed">'+esc(e.ac)+'</span></span>'+
    '<span class="em"><span>'+(on?"Her seviyede "+n+" soru":"Fotoğraflar hazırlanıyor")+'</span></span>'+(on?'<span class="ego">'+ic("arrowR")+'</span>':'');
  return on?'<button class="row" style="'+renk(e.alan)+'" data-act="etk" data-id="'+e.id+'">'+body+'</button>':'<div class="row off" style="'+renk(e.alan)+'">'+body+'</div>';
}
function kisa(ad){return ad.replace(/ Değerlendirme(si)?$/,"").replace(/^İşitsel Anlamayı/,"İşitsel Anlama").replace(/^Tekrarlamayı/,"Tekrarlama").replace(/^Konuşma Akıcılığını/,"Konuşma Akıcılığı");}

/* ---------- Ekranlar ---------- */
function vTanitim(){
  var mat=ETK.reduce(function(n,e){return n+sayi(e);},0);
  var col=[["hayvanlar","kedi"],["tasitlar","otobus"],["yiyecekler","elma"],["meslekler","doktor"]].map(function(x){var f=FOTO[x[0]+"/"+x[1]];return f?((f.u&&f.u[0])||"foto/"+x[0]+"/"+x[1]+"-1.jpg"):null;}).filter(Boolean);
  if(col.length<4) col=["elma-1","muz-1","cilek-2","havuc-1"].map(function(f){return "foto/yiyecekler/"+f+".jpg";});
  var gruplar=[["A","B","C"],["D","E","G"],["F","H","I","X"]];
  var kayan=gruplar.map(function(g,ri){
    var es=ETK.filter(function(e){return g.indexOf(e.alan)>=0;});
    var parca=es.map(function(e){return '<span class="mq" style="'+renk(e.alan)+'"><i></i>'+esc(e.ad)+'</span>';}).join("");
    return '<div class="mrow'+(ri%2?" ters":"")+'" style="--sure:'+(38+ri*8)+'s"><div class="mtrack">'+parca+parca+'</div></div>';
  }).join("");
  return header()+
  '<section class="intro"><svg class="ekg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 H380 L410 70 L430 30 L452 104 L474 14 L496 90 L512 70 H760 L782 70 L798 46 L816 92 L834 70 H1200" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>'+
    '<div class="box intro-in"><div class="intro-t">'+
    '<span class="tagp">'+ic("plus")+'Afazi için dil ve konuşma terapisi desteği</span>'+
    '<h1 class="fd">Her kelimeye<br><span>yeniden bir ses.</span></h1>'+
    '<p class="lead">AfaziTerapi, inme ya da beyin hasarından sonra konuşmakta, anlamakta, okumakta veya yazmakta zorlanan kişiler için hazırlanmış ücretsiz bir çalışma sitesidir. Evde kendi başınıza ya da dil ve konuşma terapistinizin verdiği ödevlerle çalışabilirsiniz.</p>'+
    '<div class="acts"><button class="b fill lg" data-act="testler">'+ic("play")+'Başla</button><button class="b line lg" data-act="kaydir" data-id="nasil">'+ic("book")+'Nasıl çalışır?</button></div>'+
    '<p class="mini">'+ETK.filter(hazir).length+' çalışma · 3 zorluk seviyesi · '+mat+' soru · Üyelik gerekmez</p></div>'+
    '<div class="intro-v" aria-hidden="true"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>'+
      col.map(function(f,i){return '<span class="phc p'+i+'"><img src="'+f+'" alt=""></span>';}).join("")+
      '<span class="bubble q1">Bu ne?</span><span class="bubble q2">Elma!</span></div></div></section>'+

  '<section class="zone z1"><div class="box blk"><div class="two"><div><p class="eye">Bu site ne yapar?</p><h2 class="fd">Dil becerilerini adım adım yeniden çalışmak için</h2></div>'+
    '<div class="txt"><p>Afazide kelimeyi bulmak, söyleneni anlamak, okumak ya da yazmak zorlaşır. Bu beceriler düzenli ve kademeli alıştırmayla güçlenir.</p>'+
    '<p>AfaziTerapi, dil ve konuşma terapistlerinin seanslarda kullandığı türden çalışmaları dijital olarak sunar: gerçek fotoğraflarla adlandırma, dinleyip anlama, okuma, yazma, cümle kurma ve daha fazlası. Cevaplar çoğunlukla sesli verilir; yazma çalışmaları dışında yazı yazmak gerekmez.</p></div></div></div></section>'+

  '<section class="zone z2" id="nasil"><div class="box blk"><p class="eye c">Nasıl çalışır?</p><h2 class="fd c">Üç adımda çalışma</h2><ol class="steps">'+
    '<li style="'+renk("B")+'"><span class="sn2">1</span><b>Çalışmayı seçin</b><p>Çalışmak istediğiniz beceriyi seçin: konuşma, anlama, adlandırma, okuma, yazma…</p></li>'+
    '<li style="'+renk("E")+'"><span class="sn2">2</span><b>Seviyeyi seçin</b><p>Kolay, Orta veya Zor. Seviyeler yalnızca soru sayısıyla değil, dilsel zorlukla da ayrılır.</p></li>'+
    '<li style="'+renk("F")+'"><span class="sn2">3</span><b>Adım adım ilerleyin</b><p>Sözlü cevabınızı mikrofona söylersiniz, site doğru olup olmadığını kontrol eder. Gerekirse ipuçları kolaydan zora açılır. Sonunda puanınızı ve tekrar bakmanız gerekenleri görürsünüz.</p></li></ol></div></section>'+

  '<section class="zone z3"><div class="box blk"><p class="eye c">Neler var?</p><h2 class="fd c">Konuşmadan yazmaya kadar her beceri</h2></div><div class="marquee" aria-label="Çalışmalar">'+kayan+'</div><div class="blk-alt"></div></section>'+

  '<section class="zone z1"><div class="box blk"><p class="eye c">Üyelik</p><h2 class="fd c">Üye olmadan da çalışabilirsiniz</h2><div class="who">'+
    '<div style="'+renk("B")+'"><span class="wi">'+ic("play")+'</span><b>Misafir</b><p>Hiçbir kayıt gerekmeden bütün çalışmaları yapabilirsiniz. Sonuçlar kaydedilmez.</p></div>'+
    '<div style="'+renk("A")+'"><span class="wi">'+ic("user")+'</span><b>Üye</b><p>Bir kullanıcı adı ve şifreyle üye olun. Her çalışmanın tarihi ve puanı kaydedilir; ilerlemenizi “Sayfam” bölümünde görürsünüz. İsterseniz terapistinizin koduyla ona bağlanırsınız.</p></div>'+
    '<div style="'+renk("D")+'"><span class="wi">'+ic("users")+'</span><b>Terapist</b><p>Kendisine bağlanan üyelerin listesini ve sonuçlarını görür, ödev verir, çalışmalara yorum yazar ve not tutar.</p></div></div>'+
    (S.api&&!rol()?'<div class="acts c"><button class="b fill lg" data-act="uyeOl">Üye ol</button><button class="b line lg" data-act="girisAc">Giriş yap</button></div>':'')+'</div></section>'+
  '<section class="zone z2"><div class="box blk"><div class="note2"><b>Bilmeniz gerekenler</b><ul><li>Bu site terapiyi destekler; dil ve konuşma terapistinin değerlendirmesinin ve tedavisinin yerine geçmez.</li>'+
    '<li><b>Misafir olarak</b> çalışırken hiçbir veri kaydedilmez.</li>'+
    '<li><b>Üyelerin</b> yalnızca kullanıcı adı ve çalışma sonuçları kaydedilir; ad soyad, e-posta ya da telefon istenmez. Sonuçları üyenin kendisi ve bağlandıysa terapisti görür. Veriler şifreli bağlantıyla Almanya’daki sunucularda saklanır. Üye hesabını ve bütün verilerini istediği an silebilir.</li>'+
    '<li><b>Sözlü cevaplar</b> mikrofonla dinlenir ve doğru olup olmadığı kontrol edilir. Bunun için ses, tarayıcının ses tanıma hizmetine (Google ya da Apple) gönderilir; ses kaydı bu sitede saklanmaz.</li>'+
    '<li>Sesli okuma ve mikrofon, telefonunuzun ya da bilgisayarınızın Türkçe ses desteğini kullanır. En iyi sonuç için Chrome ya da Safari kullanın.</li></ul>'+
    '<button class="b fill lg" data-act="testler">'+ic("play")+'Çalışmalara git</button></div></div></section>'+
  '<footer class="box"><span>AfaziTerapi · Dil ve konuşma terapisi için dijital çalışmalar</span><button class="link" data-act="kaynaklar">Fotoğraf kaynakları ve lisansları</button></footer>';
}
function vTestler(){
  var fl=S.filtre, gr=BOLUM.map(function(b){return {k:b.k,ad:b.ad,b:b};}).concat([{k:"X",ad:"Ek çalışmalar"}]);
  var chips='<button class="fc'+(fl==="hepsi"?" on":"")+'" data-act="filtre" data-id="hepsi">Tümü</button>'+gr.map(function(g){return '<button class="fc'+(fl===g.k?" on":"")+'" style="'+renk(g.k)+'" data-act="filtre" data-id="'+g.k+'"><b>'+ic(BIK[g.k])+'</b>'+esc(kisa(g.ad))+'</button>';}).join("");
  var list=gr.filter(function(g){return fl==="hepsi"||fl===g.k;}).map(function(g){
    var es=ETK.filter(function(e){return e.alan===g.k;});
    return '<div class="sect" style="'+renk(g.k)+'"><div class="sh"><span class="sk">'+ic(BIK[g.k])+'</span><div><h2 class="fd">'+esc(kisa(g.ad))+'</h2><p>'+esc(ACIK[g.k]||"")+'</p></div></div><div class="rows">'+es.map(etkSatir).join("")+'</div></div>';
  }).join("");
  var cats=false?'<div class="sect" style="'+renk("D")+'"><div class="sh"><span class="sk">'+ic("image")+'</span><div><h2 class="fd">Resim adlandırma kategorileri</h2><p>Bir kategoriye dokunarak yalnızca o kategorinin fotoğraflarıyla çalışın.</p></div></div><div class="cats">'+
    RESIM.map(function(k){var r=readyAll(k), ilk=ready(k,"kolay")[0], c=(k.kapak&&fotos(k.id,k.kapak)[0])||(ilk&&fotos(k.id,ilk)[0]);
      return '<button class="cat'+(r?'':' wait')+'" data-act="katsec" data-id="'+k.id+'"'+(r?'':' disabled')+'><span class="th">'+(c?'<img src="'+c+'" alt="">':esc(k.ad.charAt(0)))+'</span><span><b>'+esc(k.ad)+'</b><small>'+total(k)+' kelime</small></span></button>';}).join("")+'</div></div>':'';
  var r=rol(), p=PN();
  var ust=r==="uye"?p.odevler():(!r&&S.api?'<div class="davet"><span>'+ic("user")+'<b>Üye olmadan da çalışabilirsiniz.</b> Üye olursanız sonuçlarınız kaydedilir ve ilerlemenizi kendi sayfanızda görürsünüz.</span><button class="b fill sm" data-act="uyeOl">Üye ol</button></div>':'');
  return header()+'<main class="box page"><div class="th2"><span class="chip0"><i></i>'+ETK.length+' çalışma · 3 seviye · her seviyede '+SORU+' soru</span><h1 class="fd">Hangi beceriyi çalışmak istersiniz?</h1><p class="sub">Bir çalışma seçin, sonra zorluk seviyesini belirleyin. Her çalışmada 30 soru vardır.</p></div>'+ust+
    '<div class="fcs" role="tablist" aria-label="Beceriler">'+chips+'</div>'+list+
    '<footer class="alt"><button class="link" data-act="home">AfaziTerapi hakkında</button><button class="link" data-act="kaynaklar">Fotoğraf kaynakları</button></footer></main>';
}
var ACIK={A:"Soruları yanıtlama ve sayı, gün, ay gibi dizileri söyleme.",B:"Duyulan komutu, soruyu, kelimeyi ve cümleyi anlama.",C:"Duyulan kelime ve cümleleri aynen tekrar etme.",D:"Nesneleri, eylemleri ve kavramları adlandırma.",E:"Harf, kelime, cümle ve kısa metin okuma.",G:"Doğru ek ve sözcük sırasıyla cümle kurma.",F:"Günlük iletişimde ne söyleneceğini bulma.",H:"Kâğıda kendiliğinden, dikteyle ve bakarak yazma.",I:"Bir sahneyi gözlemleyip anlatma.",X:"Kelime bulma ve anlam ilişkileri için ek alıştırmalar."};
function vSeviye(){
  var e=etk(), k=S.kat&&S.etk==="resim"?katOf(S.kat):null, b=bolumOf(e.alan);
  var f=e.foto&&pool("kolay",S.kat).concat(pool("orta",S.kat))[0];
  var side=(f&&f.foto&&fotoVar(f.foto[0]))?fimg(f.foto[0]):(f&&f.sec&&fotoVar(f.sec[0].f))?fimg(f.sec[0].f):'<span class="quote">'+boslu(e.kapak||e.ac)+'</span>';
  var btns=LV.map(function(l,i){
    var n=pool(l,null).length>=SORU;
    return '<button class="lv" data-l="'+l+'" data-act="basla" data-id="'+l+'"'+(n?"":" disabled")+'><span class="num">'+(i+1)+'</span><span class="tx"><span class="t">'+LVAD[l]+'</span><span class="s">'+LVS[l]+'</span><span class="x">'+esc(e.sv[i])+'</span><span class="m">'+(n?SORU+" soru":"Fotoğraflar hazırlanıyor")+'</span></span>'+ic("arrowR")+'</button>';
  }).join("");
  var hic=!hazir(e);
  var et=e.alan==="X"?"Ek çalışma":kisa(b.ad);
  return header()+'<main class="box page" style="'+renk(e.alan)+'"><button class="b back2" data-act="testler">'+ic("arrowL")+'Çalışmalar</button><div class="split"><div class="side">'+side+'</div><div class="main">'+
    '<p class="eye">'+esc(et)+(k?" · "+esc(k.ad):"")+'</p><h1 class="fd">'+esc(e.ad)+'</h1><p class="sub">'+esc(e.uzun)+'</p>'+
    (e.dinle&&!SES?'<p class="note">Bu tarayıcı sesli okumayı desteklemiyor. Yönergeleri bir yakınınız sesli okuyabilir.</p>':'')+
    '<h2 class="fd">Önce zorluk seviyesini seçin</h2><p class="sub" style="margin-top:0">Her seviyede 30 soru vardır.</p>'+
    (hic?'<p class="note">Bu çalışmanın fotoğrafları hazırlanıyor. Her seviyede 30 soru olduğunda çalışma açılır.</p>':'')+btns+
    '<label class="opt" for="karisik"><input type="checkbox" id="karisik"'+(S.karisik?" checked":"")+'> Karışık sırayla göster</label>'+
    (S.etk==="resim"?'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="b line" data-act="liste">'+ic("list")+'Kelime listesi</button>'+''+'</div>':'')+
    '</div></div></main>';
}
function tabs(act,lvl){
  return '<div class="panel tabs" role="tablist" aria-label="Kategoriler"><button class="tab'+(S.kat?"":" on")+'" data-act="'+act+'" data-id="">Tüm Kategoriler</button>'+
    RESIM.map(function(k){var n=lvl?ready(k,lvl).length:1;return '<button class="tab'+(S.kat===k.id?" on":"")+'" data-act="'+act+'" data-id="'+k.id+'"'+(n?"":" disabled")+'>'+esc(k.ad)+'</button>';}).join("")+'</div>';
}
function vListe(){
  var ks=S.kat?[katOf(S.kat)]:RESIM;
  return header()+'<main class="box page"><div class="panel head"><div class="row1"><div><button class="b" data-act="seviye">'+ic("arrowL")+'Seviyeler</button></div></div>'+
    '<div><h1 class="fd">Kelime listesi</h1><p class="d">Yeşil kelimelerin fotoğrafı hazır.</p></div></div>'+tabs("listekat")+
    ks.map(function(k){return '<div class="stage" style="align-items:flex-start"><h2 class="fd" style="font-size:22px">'+esc(k.ad)+'</h2><div class="wl">'+
      LV.map(function(l){return '<div><h3>'+LVAD[l]+' · '+words(k,l).length+' kelime</h3><div class="ws">'+words(k,l).map(function(w){return '<span class="w'+(fotos(k.id,w).length?" has":"")+'">'+esc(w)+'</span>';}).join("")+'</div></div>';}).join("")+'</div></div>';}).join("")+'</main>';
}

function geri(){
  if(S.cozuldu||S.kontrol===true) return '<span class="fb ok">Doğru! Çok güzel.</span>';
  if(S.kontrol===false) return '<span class="fb no">Olmadı. Bir daha deneyin.</span>';
  return '';
}
function ipucuMetni(it){return ipucuGoster(it);}
function dinleBtn(t){return t?'<button class="b line dn" data-act="dinle">'+ic("sound")+'Dinle</button>':'';}
function sahne(it){
  var h, i, e=etk();
  if(it.tip==="goster"){
    var ust='', orta='', alt='';
    if(it.foto){
      ust='<p class="ins">'+esc(it.metin||(it.eylem?"Fotoğrafta yapılan eylemi mastar hâlinde söyleyin.":"Fotoğraftaki nesneyi sesli olarak adlandırın."))+'</p>';
      orta='<button class="photo'+(it.sahne?" wide":"")+'" data-act="'+(it.serbest?"noop":"cevap")+'" aria-label="Fotoğraf">'+fimg(it.foto[S.fi%it.foto.length])+'</button>';
      if(it.foto.length>1) alt='<button class="b line" data-act="foto">'+ic("image")+'Fotoğrafı değiştir ('+(S.fi%it.foto.length+1)+'/'+it.foto.length+')</button>';
    } else if(it.bosluk){
      var p=it.bosluk.split("___");
      ust='<p class="ins">'+(it.durum?"İfadenin eksik kısmını sesli söyleyin.":"Cümlenin eksik kelimesini sesli söyleyin.")+'</p>'+(it.durum?'<span class="chip am">'+esc(it.durum)+'</span>':'');
      orta='<p class="sentence" aria-live="polite">'+esc(p[0])+(S.acik?'<span class="fill">'+esc(it.cevap)+'</span>':'<span class="gap">&nbsp;</span>')+esc(p[1]||"")+'</p>';
    } else if(it.harf){
      ust='<p class="ins">'+esc(it.metin)+'</p>'; orta='<span class="bigL">'+esc(it.harf)+'</span>';
    } else if(it.buyuk){
      ust='<p class="ins">'+esc(it.yonerge)+'</p>'; orta='<span class="bigL'+(it.kucuk?" sm":"")+'">'+esc(it.buyuk)+'</span>';
    } else if(it.oku){
      ust='<p class="ins">'+esc(it.yonerge)+'</p>'; orta='<p class="q big">'+esc(it.oku)+'</p>';
    } else if(it.metin){
      ust=it.dinle?'<p class="ins">Soruyu dinleyin ya da okuyun, cevabı sesli söyleyin.</p>':(it.yaz?'<p class="ins">Cevabınızı kâğıda yazın.</p>':'');
      orta='<p class="q big">'+esc(it.metin)+'</p>';
      if(it.sure) orta+='<div class="timer"><span class="tv" id="tv">'+(S.kalan==null?it.sure:S.kalan)+'</span><span>saniye</span><button class="b line" data-act="sure">'+ic("clock")+(S.sayac?"Durdur":(S.kalan===0?"Yeniden başlat":"Süreyi başlat"))+'</button></div>';
    } else if(it.dinle){
      ust='<p class="ins">'+esc(it.yonerge)+'</p>';
      orta='<div class="listen"><button class="b fill lg" data-act="dinle">'+ic("sound")+'Dinle</button>'+(SES?'':'<p class="sn">Sesli okuma desteklenmiyor; metni bir yakınınız okusun.</p>')+'</div>';
    }
    if(it.dinle&&!(!it.metin&&!it.foto&&!it.buyuk&&!it.oku&&!it.bosluk)) ust+=dinleBtn(it.dinle);
    var ans;
    if(it.bosluk&&S.acik) ans='';
    else if(it.bosluk&&S.ipucu) ans=ipucuGoster(it);
    else if(it.serbest) ans='<span class="hint">'+(it.oku?"Komutu yapıp yapamadığınızı işaretleyin.":"Bu soruda tek doğru cevap yoktur.")+'</span>';
    else if(S.acik&&it.buyuk&&etk().id==="harfrakam") ans='<span class="hint">Okunuşu</span><span class="word sm">'+esc(okunus(it.cevap))+'</span>';
    else if(S.acik&&it.buyuk) ans='<span class="hint">Hece hece</span><span class="word sm">'+esc(it.cevap.toLocaleLowerCase("tr").split(" ").map(function(w){return heceler(w).join("-");}).join(" "))+'</span>';
    else if(S.acik) ans=(it.ornek?'<span class="hint">Örnek cevaplar</span>':it.dizi?'<span class="hint">Beklenen dizi</span>':'')+'<span class="word'+(it.ornek||it.dizi||it.cevap.length>14?" sm":"")+'">'+esc(it.buyukCevap?it.cevap:(it.foto||it.harf||it.metin&&!it.ornek&&!it.dizi?upperTr(it.cevap):it.cevap))+'</span>';
    else if(S.ipucu) ans=ipucuGoster(it);
    else ans='<span class="hint">'+""+'</span>';
    return ust+orta+'<div class="answer" aria-live="polite">'+ans+'</div>'+alt;
  }
  if(it.tip==="secim"){
    h='';
    if(it.paragraf) h+='<div class="para">'+esc(it.paragraf)+'</div>';
    if(it.onMetin) h+='<p class="ins">Cümleyi dinleyin, sonra soruyu cevaplayın.</p>'+dinleBtn(it.dinle)+(S.metinAcik?'<p class="q">'+esc(it.onMetin)+'</p>':'<button class="link" data-act="metin">Cümleyi yazılı göster</button>');
    else if(it.gizli) h+='<p class="ins">Soruyu dinleyin; Evet ya da Hayır deyin.</p>'+dinleBtn(it.dinle)+(S.metinAcik?'<p class="q">'+esc(it.soru)+'</p>':'<button class="link" data-act="metin">Soruyu yazılı göster</button>');
    else h+='<p class="ins">'+esc(it.yonerge||"Doğru cevaba dokunun ya da sesli söyleyin.")+'</p>';
    if(!it.gizli||it.onMetin) h+='<p class="q">'+(it.cumleBos?boslu(it.soru):esc(it.soru))+'</p>';
    h+='<div class="opts'+(it.sabit?" yn":"")+'">';
    for(i=0;i<it.sec.length;i++){
      var el=elendi(it,i), c=((S.cozuldu||S.acik)&&it.sec[i]===it.dogru)?" ok":(S.yanlis[i]?" no":(el?" el":""));
      h+='<button class="op'+c+'" data-act="sec" data-id="'+i+'"'+(S.cozuldu||S.yanlis[i]||el?" disabled":"")+'>'+esc(it.sec[i])+'</button>';
    }
    return h+'</div><div class="answer" style="min-height:48px" aria-live="polite">'+(S.cozuldu?geri():(Object.keys(S.yanlis).length&&!S.acik?'<span class="fb no">Olmadı. Bir daha deneyin.</span>':''))+(S.cozuldu||S.acik?'':ipucuGoster(it))+'</div>';
  }
  if(it.tip==="foto"){
    h='<p class="ins">'+(it.dinle?"Kelimeyi dinleyin ve doğru fotoğrafa dokunun.":"Kelimeyi okuyun ve doğru fotoğrafa dokunun.")+'</p>';
    h+=it.dinle?dinleBtn(it.dinle)+(S.metinAcik||S.acik?'<p class="q">'+esc(ilkHarfBuyuk(it.kelime))+'</p>':'<button class="link" data-act="metin">Kelimeyi yazılı göster</button>'):'<p class="q big">'+esc(ilkHarfBuyuk(it.kelime))+'</p>';
    h+='<div class="fopts n'+it.sec.length+'">';
    for(i=0;i<it.sec.length;i++){
      var fe=elendi(it,i), cc=((S.cozuldu||S.acik)&&it.sec[i].w===it.kelime)?" ok":(S.yanlis[i]?" no":(fe?" el":""));
      h+='<button class="fop'+cc+'" data-act="fsec" data-id="'+i+'"'+(S.cozuldu||S.yanlis[i]||fe?" disabled":"")+' aria-label="Fotoğraf '+(i+1)+'">'+fimg(it.sec[i].f)+'</button>';
    }
    return h+'</div><div class="answer" style="min-height:48px" aria-live="polite">'+(S.cozuldu?geri():(Object.keys(S.yanlis).length&&!S.acik?'<span class="fb no">Olmadı. Bir daha deneyin.</span>':''))+(S.cozuldu||S.acik?'':ipucuGoster(it))+'</div>';
  }
  if(it.tip==="coklu"){
    h='<p class="ins">Bu gruba ait '+it.dogrular.length+' kelimeyi seçin, sonra kontrol edin.</p><p class="q">'+esc(it.soru)+'</p><div class="opts">';
    for(i=0;i<it.sec.length;i++){
      var d=it.dogrular.indexOf(it.sec[i])>=0, ce=elendi(it,i), k2=S.secili[i]?" sel":"";
      if(S.kontrol!==null&&S.secili[i]) k2=d?" ok":" no";
      if(S.acik&&d) k2=" ok";
      if(ce&&!S.acik) k2=" el";
      h+='<button class="op'+k2+'" data-act="isaret" data-id="'+i+'" aria-pressed="'+(S.secili[i]?"true":"false")+'"'+(ce?" disabled":"")+'>'+esc(it.sec[i])+'</button>';
    }
    return h+'</div><div class="answer" style="min-height:48px" aria-live="polite">'+(geri()||ipucuGoster(it))+'</div>'+
      '<button class="b fill" data-act="kontrol">Kontrol et</button>';
  }
  /* dizme */
  var ad={harf:"Harflere dokunarak kelimeyi oluşturun, sonra kontrol edin.",hece:"Hecelere dokunarak kelimeyi oluşturun, sonra kontrol edin.",cumle:"Kelimelere dokunarak cümleyi kurun, sonra kontrol edin."}[it.tur];
  var w=it.tur==="cumle"?" w":"";
  h='<p class="ins">'+ad+'</p><div class="slots" aria-label="Sizin sıralamanız">';
  for(i=0;i<S.yer.length;i++) h+='<button class="tl'+w+'" data-act="al" data-id="'+i+'">'+esc(it.parcalar[S.yer[i]])+'</button>';
  if(!S.yer.length) h+='<span class="hint">Parçalara dokundukça buraya dizilir. Geri almak için dizdiğiniz parçaya dokunun.</span>';
  h+='</div><div class="tiles">';
  for(i=0;i<it.kar.length;i++) h+='<button class="tl'+w+(S.yer.indexOf(it.kar[i])>=0?" used":"")+'" data-act="koy" data-id="'+it.kar[i]+'">'+esc(it.parcalar[it.kar[i]])+'</button>';
  h+='</div><div class="answer" aria-live="polite">'+
    (S.acik||S.kontrol===true?(S.kontrol===true?geri():'')+'<span class="word sm">'+esc(it.tam)+'</span>'+(it.tur==="cumle"?'<span class="hint">Cümle büyük harfle başlar, nokta ile biter.</span>':''):
      (geri()||ipucuGoster(it)))+'</div>'+
    '<div class="ctrl"><button class="b line" data-act="temizle"'+(S.yer.length?"":" disabled")+'>Temizle</button><button class="b fill" data-act="kontrol"'+(S.yer.length===it.parcalar.length?"":" disabled")+'>Kontrol et</button></div>';
  return h;
}
function vOturum(){
  var it=S.items[S.i], n=S.items.length, e=etk(), hm=uyeMi();
  var cevapVar=!(it.tip==="goster"&&(it.serbest||e.id==="bakarak")), ipN=cevapVar?ipuclari(it).length:0, son=S.i===n-1;
  var ipBtn=ipN?'<button class="qhint" data-act="ipucu"'+(S.acik||S.ipucu>=ipN||S.cozuldu||S.kontrol===true?" disabled":"")+'>'+ic("bulb")+'İpucu'+(ipN>1?' ('+S.ipucu+'/'+ipN+')':'')+'</button>':'';
  return '<main class="qwrap" style="'+renk(e.alan)+'"><div class="qcard">'+
    '<div class="qtop"><div class="ql"><span class="qlogo">Afazi<b>Terapi</b></span><button class="qhome" data-act="anaSayfa">'+ic("home")+'Ana Sayfa</button></div>'+
      '<div class="qc"><h1>'+esc(e.ad)+'</h1><p>'+esc(LVAD[S.lv])+' seviye</p></div>'+
      '<div class="qr"><div class="qm"><span>Zorluk: '+LVAD[S.lv]+'</span><span>Soru: '+(S.i+1)+' / '+n+'</span></div><div class="qbar" role="progressbar" aria-valuemin="1" aria-valuemax="'+n+'" aria-valuenow="'+(S.i+1)+'"><i style="width:'+((S.i+1)/n*100)+'%"></i></div></div></div>'+
    (S.sesYok&&(e.dinle||it.dinle)?'<p class="uyari">Bu cihazda Türkçe okuma sesi bulunamadı. Metni bir yakınınız sesli okusun.</p>':'')+
    '<div class="qbody">'+sahne(it)+'</div>'+
    '<div class="qact">'+mikPaneli(it)+'<div class="qbtns">'+ipBtn+(cevapVar?(function(){var k=cevapBekle();return '<button class="qshow" id="qshow" data-act="cevap"'+(k?' disabled aria-disabled="true"':'')+'>'+(S.acik?"Cevabı gizle":"Cevabı Göster")+ic("eye")+(k?'<span class="qsure" id="qsure">'+k+'</span>':'')+'</button>';})():'')+'</div>'+ozPaneli(it)+'</div>'+
    '<div class="qnav"><button class="qprev" data-act="onceki"'+(S.i===0?" disabled":"")+'>'+ic("arrowL")+'Önceki</button><button class="qnext" data-act="sonraki">'+(son?"Bitir":"Sonraki")+ic("arrowR")+'</button></div>'+
  '</div>'+(S.cikSor?cikModal():'')+'</main>';
}
function vBitis(){
  var e=etk(), n=S.items.length, o=ozet(), r=rol(), p=PN(), pu=puan100(o);
  var yan=[]; S.items.forEach(function(it,i){var q=S.puan[i]||{};if((q.k==="Y"||q.k==="YY"||!q.k)&&cevapMetni(it))yan.push('<li><span class="ys">'+esc(maddeOzet(it))+'</span><span class="yc">'+esc(cevapMetni(it))+'</span></li>');});
  var not=r==="uye"?p.bitisNotu():r==="terapist"?'<p class="sub">Terapist hesabıyla yapılan çalışmalar kaydedilmez.</p>':
    '<p class="sub">Bu sonuç kaydedilmedi.'+(S.api?' Üye olursanız sonuçlarınız kaydedilir ve ilerlemenizi kendi sayfanızda görürsünüz.</p><button class="b line sm" data-act="uyeOl">Üye ol</button>':'</p>');
  return header()+'<main class="box page" style="'+renk(e.alan)+'"><div class="stage done"><p class="eye">'+esc(e.ad)+' · '+LVAD[S.lv]+' seviye</p><h1 class="fd">Çalışma tamamlandı</h1>'+
    '<div class="sonuc"><div><p class="bigN">'+pu+'<small> / 100</small></p><p class="sub" style="margin:0">puan</p></div>'+
    '<div><p class="bigN alt2">'+(o.D+o.E)+'<small> / '+n+'</small></p><p class="sub" style="margin:0">doğru'+(o.E?' ('+o.E+' tanesi yardımla)':'')+'</p></div>'+
    (o.Y+o.YY?'<div><p class="bigN alt">'+(n-o.D-o.E)+'</p><p class="sub" style="margin:0">yanlış ya da boş</p></div>':'')+'</div>'+
    '<p class="hintx">Puan: yardımsız doğru tam, ipucuyla ya da sonraki denemede bulunan doğru yarım puan sayılır.</p>'+not+
    (yan.length?'<div class="tekrar"><h2 class="fd">Tekrar bakmanız iyi olur</h2><ul>'+yan.slice(0,30).join("")+'</ul></div>':'')+
    '<div class="ctrl" style="justify-content:flex-start;margin-top:8px"><button class="b fill" data-act="yeniden">'+ic("redo")+'Yeniden çalış</button><button class="b line" data-act="seviye">Başka seviye</button><button class="b line" data-act="testler">'+ic("list")+'Başka çalışma</button></div></div></main>';
}
function vKaynak(){
  var K=A.fotoKaynak||[], rows=K.map(function(k){return '<tr><td>'+esc(k.dosya)+'</td><td>'+esc(k.yazar||"")+'</td><td>'+esc(k.lisans||"")+'</td><td>'+(k.url?'<a href="'+esc(k.url)+'" target="_blank" rel="noopener">Kaynak</a>':'')+'</td></tr>';}).join("");
  return header()+'<main class="box page"><div class="stage done" style="align-items:stretch"><p class="eye">Telif</p><h1 class="fd">Fotoğraf kaynakları</h1>'+
    '<p class="sub" style="margin:0">Uygulamadaki fotoğraflar açık lisanslı kaynaklardan alınmıştır. Her fotoğrafın yazarı ve lisansı aşağıdadır.</p>'+
    (rows?'<div class="tw"><table class="pt"><thead><tr><th>Dosya</th><th>Yazar</th><th>Lisans</th><th>Bağlantı</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="sub">Liste boş.</p>')+'</div></main>';
}

var VIEWS={tanitim:vTanitim,testler:vTestler,seviye:vSeviye,liste:vListe,oturum:vOturum,bitis:vBitis,kaynaklar:vKaynak};
/* “Cevabı Göster” soru açıldıktan 10 saniye sonra kullanılabilir (önce kendisi denesin). Giriş yapmış terapist için bekleme yoktur. */
var CEVAP_BEKLE=10;
function cevapBekle(){
  if(S.acik||(window.AfaziPanel&&window.AfaziPanel.terapistMi&&window.AfaziPanel.terapistMi())) return 0;   // terapist beklemez
  var it=S.items&&S.items[S.i]; if(!it||(S.puan[S.i]||{}).k) return 0;
  return Math.max(0,Math.ceil(CEVAP_BEKLE-(Date.now()-(S.soruZaman||0))/1000));
}
var cbSayac=null;
function cevapSayaci(){
  if(cbSayac){clearInterval(cbSayac);cbSayac=null;}
  if(S.view!=="oturum"||!cevapBekle()) return;
  cbSayac=setInterval(function(){
    var b=document.getElementById("qshow"), k=cevapBekle();
    if(!b||S.view!=="oturum"){clearInterval(cbSayac);cbSayac=null;return;}
    var sp=document.getElementById("qsure");
    if(k){if(sp)sp.textContent=k;}
    else{b.disabled=false;b.removeAttribute("aria-disabled");if(sp)sp.remove();clearInterval(cbSayac);cbSayac=null;}
  },250);
}
function render(scroll){
  var t=app.querySelector(".tabs"), sx=t?t.scrollLeft:0;
  app.innerHTML=VIEWS[S.view]();
  var t2=app.querySelector(".tabs"); if(t2&&!scroll) t2.scrollLeft=sx;
  if(scroll){try{window.scrollTo(0,0);}catch(e){}}
  cevapSayaci();
}
function go(v){durdur();dinlemeBitir();S.cikSor=false;S.view=v;render(true);}
function durdur(){if(S.sayac){clearInterval(S.sayac);S.sayac=null;}}
function sifirla(){durdur();S.acik=false;S.ipucu=0;S.fi=0;S.yanlis={};S.cozuldu=false;S.secili={};S.kontrol=null;S.yer=[];S.deneme=0;S.gosterildi=false;S.metinAcik=false;S.kalan=null;S.soruZaman=Date.now();dinlemeBitir();S.dinliyor=false;S.duyulan="";S.sesMesaj="";S.sesOk=null;S.kendim=false;}
function basla(l,keep){
  var p=pool(l,null); if(p.length<SORU) return;
  S.kat=null; S.lv=l; p=S.karisik?shuffle(p):p;
  var ger=function(it){var f=it.foto?it.foto[0]:(it.tip==="foto"?it.sec.filter(function(x){return x.w===it.kelime;})[0].f:null);return f&&fotoVar(f)?0:1;};
  if(etk().foto) p=p.filter(function(it){return !ger(it);}).concat(p.filter(ger));       // fotoğrafı hazır olanlar önce
  S.items=p.slice(0,SORU); S.i=0; S.tamam={}; S.puan={}; S.bitti=false; S.basZaman=Date.now(); S.aktifMs=0; S.sonEtk=Date.now(); sifirla();
  if(keep){S.view="oturum";render();} else go("oturum");
}
function maddeOzet(it){return String(it.soru||it.metin||it.bosluk||it.oku||it.buyuk||it.dinle||it.kelime||it.cevap||it.tam||"").slice(0,80);}
function bitir(){
  if(!S.bitti){ if(uyeMi()) hastaGonder(false); S.bitti=true; }
  go("bitis");
}
var ACT={
  home:function(){go("tanitim");},
  testler:function(){go("testler");},
  anaSayfa:function(){                                  // çalışmanın ortasında çıkış: üyeye sorulur, yaptığı kısım kaydedilir
    if(uyeMi()&&!S.bitti&&Object.keys(S.puan).length){S.cikSor=true;render();return;}
    go("testler");},
  cikVazgec:function(){S.cikSor=false;render();},
  cikEvet:function(){kapat();hastaGonder(true);go("testler");},
  filtre:function(k){S.filtre=k;render();},
  noop:function(){},
  kaydir:function(id){if(S.view!=="tanitim"){go("tanitim");} var el=document.getElementById(id); if(el&&el.scrollIntoView) el.scrollIntoView({behavior:"smooth",block:"start"});},
  etk:function(id){S.etk=id;S.kat=null;go("seviye");},
  katsec:function(id){S.etk="resim";S.kat=id;go("seviye");},
  tumkat:function(){S.kat=null;render();},
  seviye:function(){go("seviye");},
  liste:function(){go("liste");},
  kaynaklar:function(){go("kaynaklar");},
  listekat:function(id){S.kat=id||null;render();},
  oturumkat:function(id){S.kat=id||null;basla(S.lv,true);},
  basla:function(l){basla(l);},
  yeniden:function(){basla(S.lv);},
  karistir:function(){var k=S.karisik;S.karisik=true;basla(S.lv,true);S.karisik=k;},
  dinlemeBasla:function(){dinlemeBasla();},
  dinlemeBitir:function(){dinlemeBitir();},
  kendim:function(){S.kendim=true;S.acik=true;render();},
  dinle:function(){var it=S.items[S.i];konus(it.dinle||it.metin||"");},
  metin:function(){S.metinAcik=true;render();},
  cevap:function(){var it=S.items[S.i];if(!S.acik&&cevapBekle())return;S.acik=!S.acik;if(S.acik){S.tamam[S.i]=1;if(it.tip!=="goster"&&!S.cozuldu&&S.kontrol!==true)S.gosterildi=true;
      if(sesModu(it)&&!S.kendim&&!(S.puan[S.i]||{}).k){dinlemeBitir();S.puan[S.i]={k:"Y",ses:S.duyulan||"",ip:S.ipucu,gosterdi:true};}}render();},
  puan:function(k){var p=S.puan[S.i]||{};if(p.k===k&&!p.oto)S.puan[S.i]={k:null,mod:p.mod};else{S.puan[S.i]={k:k,oto:false,mod:p.mod};S.tamam[S.i]=1;}render();},
  mod:function(k){var p=S.puan[S.i]||{k:null};p.mod=p.mod===k?null:k;S.puan[S.i]=p;render();},
  ipucu:function(){var it=S.items[S.i],l=ipuclari(it);if(S.ipucu>=l.length)return;var x=l[S.ipucu];S.ipucu++;
    if(x.ses===5) konus(x.m,0.6);
    else if(x.ses){var t=it.dinle||it.metin||"";
      if(x.ses===3) t=/^\d+$/.test(t)?t.split("").join(", "):(t.length===1&&ANAHTAR[t]?t+". "+ANAHTAR[t]+" kelimesinin ilk sesi.":t.split("").join(", "));
      else if(x.ses===4) t=t.split(" ").join(" , ");
      else if(x.ses===6) t=t.replace(/,/g," . ").replace(/ ve /g," . ");
      else if(x.ses===2) t=t.split(" ").map(function(w){return heceler(w).join(" ");}).join(" , ");
      konus(t,0.6);}
    if(it.tip==="coklu"){eleSirasi(it).forEach(function(i){if(elendi(it,i))S.secili[i]=false;});}
    render();},
  foto:function(){S.fi++;render();},
  sure:function(){
    if(S.sayac){durdur();render();return;}
    var it=S.items[S.i]; if(S.kalan==null||S.kalan===0) S.kalan=it.sure;
    S.sayac=setInterval(function(){S.kalan--; var el=document.getElementById("tv"); if(el) el.textContent=S.kalan; if(S.kalan<=0){durdur();render();}},1000); render();
  },
  sec:function(i){var it=S.items[S.i];if(it.sec[i]===it.dogru){S.cozuldu=true;S.tamam[S.i]=1;otoPuan(S.ipucu||S.gosterildi||Object.keys(S.yanlis).length?"E":"D");}else S.yanlis[i]=1;render();},
  fsec:function(i){var it=S.items[S.i];if(it.sec[i].w===it.kelime){S.cozuldu=true;S.tamam[S.i]=1;otoPuan(S.ipucu||S.gosterildi||S.metinAcik&&it.dinle||Object.keys(S.yanlis).length?"E":"D");}else S.yanlis[i]=1;render();},
  isaret:function(i){S.secili[i]=!S.secili[i];S.kontrol=null;render();},
  koy:function(i){i=+i;if(S.yer.indexOf(i)<0){S.yer.push(i);S.kontrol=null;render();}},
  al:function(i){S.yer.splice(+i,1);S.kontrol=null;render();},
  temizle:function(){S.yer=[];S.kontrol=null;render();},
  kontrol:function(){var it=S.items[S.i],ok;
    if(it.tip==="coklu"){var sel=it.sec.filter(function(_,i){return S.secili[i];});ok=sel.length===it.dogrular.length&&sel.every(function(w){return it.dogrular.indexOf(w)>=0;});}
    else ok=S.yer.map(function(i){return it.parcalar[i];}).join("|")===it.parcalar.join("|");
    S.kontrol=ok;if(ok){S.tamam[S.i]=1;otoPuan(S.ipucu||S.gosterildi||S.deneme?"E":"D");}else S.deneme++;render();},
  onceki:function(){if(S.i>0){S.i--;sifirla();render();}},
  oz:function(k){var it=S.items[S.i];
    if(k==="T") S.puan[S.i]={k:null,oz:true,ip:S.ipucu};
    else S.puan[S.i]={k:k==="Y"?"Y":(S.ipucu?"E":"D"),oz:true,ip:S.ipucu,ses:S.duyulan||undefined};
    S.tamam[S.i]=1; render();},
  sonraki:function(){kapat();S.tamam[S.i]=1;if(S.i<S.items.length-1){S.i++;sifirla();render();}else bitir();}
};
app.addEventListener("click",function(ev){
  if(S.view==="oturum") aktif();
  var b=ev.target.closest("[data-act]"); if(!b||b.disabled) return;
  var f=ACT[b.getAttribute("data-act")]; if(f) f(b.getAttribute("data-id"));
});
app.addEventListener("change",function(ev){if(ev.target.id==="karisik") S.karisik=ev.target.checked;});
document.addEventListener("keydown",function(ev){
  if(S.view!=="oturum") return;
  aktif();
  if(ev.key==="ArrowRight"){ACT.sonraki();}
  else if(ev.key==="ArrowLeft"){ACT.onceki();}
});
window.AfaziTest={seslendir:seslendir,RESIM:RESIM,F:F,slug:slug,liste:liste,ayir:ayir,pool:pool,ETK:ETK,BOLUM:BOLUM,S:S,ipuclari:ipuclari};
window.AfaziApp={hazir:hazir,puan100:puan100,rol:rol,hastaGonder:hastaGonder,kapat:kapat,S:S,VIEWS:VIEWS,ACT:ACT,render:render,go:go,ETK:ETK,BOLUM:BOLUM,LV:LV,LVAD:LVAD,renk:renk,ic:ic,esc:esc,sayi:sayi,kisa:kisa,header:header,basla:basla,etkOf:etkOf,LOGO:LOGO,BIK:BIK};
app.setAttribute("data-acildi","1");
try{ if(window.AfaziPanel) window.AfaziPanel.baslat(); else render(); }catch(err){ window.AfaziPanel=null; render(); }
})();
