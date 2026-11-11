/* AfaziTerapi · Terapist paneli ve hasta ekranı
 * Sunucu (Vercel) varsa çalışır; yoksa site yalnızca serbest çalışma modunda açılır.
 * Terapist: giriş, hasta listesi, ilerleme grafikleri, etkinlik atama, hasta bilgileri.
 * Hasta: kodla giriş, yalnızca atanmış etkinlikler, sonuçlar arka planda sunucuya gönderilir.
 */
(function(){
"use strict";
var A, P={terapist:null,hastalar:[],afaziTurleri:[],secili:null,sekme:"ilerleme",mesaj:"",hata:"",hasta:null,atama:[],kod:"",onay:null,etkFiltre:"",girisSekme:"giris"};

function api(yontem,yol,veri){
  return fetch(yol,{method:yontem,credentials:"same-origin",headers:veri?{"Content-Type":"application/json"}:{},body:veri?JSON.stringify(veri):undefined})
    .then(function(r){return r.json().catch(function(){return {hata:"Sunucuya ulaşılamadı."};}).then(function(j){if(!r.ok&&!j.hata)j.hata="Bir sorun oluştu.";return j;});})
    .catch(function(){return {hata:"Bağlantı kurulamadı. İnternetinizi kontrol edin."};});
}
function e(s){return A.esc(s==null?"":s);}
function ic(n){return A.ic(n);}
function tarih(t,saatli){var d=new Date(t);return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"})+(saatli?" "+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"");}
function sure(sn){sn=sn||0;return sn<60?sn+" sn":Math.round(sn/60)+" dk";}
function hno(h){return h&&h.no?"H-"+String(h.no).padStart(3,"0"):"–";}
function yuzde(a,b){return b?Math.round(100*a/b):null;}
function etkAd(id){var x=A.etkOf(id);return x?x.ad:id;}
function alanRenk(id){var x=A.etkOf(id);return A.renk(x?x.alan:"X");}
function bilgi(){return (P.hata?'<p class="pn-err" role="alert">'+e(P.hata)+'</p>':'')+(P.mesaj?'<p class="pn-ok" role="status">'+e(P.mesaj)+'</p>':'');}
function temizle(){P.hata="";P.mesaj="";F={};}
/* Form hata verince yeniden çizildiğinde yazılanlar kaybolmasın (şifreler hariç) */
var F={};
function sakla(f){F={};f.querySelectorAll("input,select").forEach(function(x){if(x.id&&x.type!=="password")F[x.id]=x.type==="checkbox"?x.checked:x.value;});}
function val(id){var x=document.getElementById(id);return x?(x.type==="checkbox"?x.checked:x.value):"";}

var AYDINLATMA='<details class="kvkk"><summary>Kişisel verilerin korunması hakkında aydınlatma metni</summary><div>'+
  '<p><b>Veri sorumlusu:</b> Hastayı takip eden terapist ya da bağlı olduğu kurum.</p>'+
  '<p><b>İşlenen veriler:</b> Terapist için ad ve e-posta; hasta için yalnızca rumuz (ad soyad değil), yaş, afazi türü, atanan çalışmalar ve çalışma sonuçları (doğru/yanlış sayıları, süre).</p>'+
  '<p><b>Amaç:</b> Dil ve konuşma terapisinin planlanması ve ilerlemenin izlenmesi.</p>'+
  '<p><b>Saklama:</b> Veriler terapist hastayı ya da kendi hesabını silene kadar saklanır; silinince bağlı tüm sonuçlar da silinir.</p>'+
  '<p><b>Yurt dışına aktarım:</b> Veriler şifreli bağlantıyla, Türkiye dışında, Almanya’nın Frankfurt kentindeki sunucularda (Vercel ve Neon altyapısı) tutulur. Bu nedenle KVKK uyarınca hastanın ya da yasal temsilcisinin yurt dışına aktarım için de açık rıza vermesi gerekir.</p>'+
  '<p><b>Haklar:</b> İlgili kişi 6698 sayılı KVKK’nın 11. maddesindeki haklarını veri sorumlusuna başvurarak kullanabilir.</p>'+
  '<p>Hastanın gerçek adını, T.C. kimlik numarasını ya da iletişim bilgisini rumuz alanına yazmayın.</p></div></details>';

/* ---------- Ortak başlık ---------- */
function baslik(){
  var t=P.terapist;
  return '<header class="top pn-top"><div class="box"><button class="logo" data-act="home" aria-label="Tanıtım sayfası"><span class="mark">'+A.LOGO+'</span><span><span class="n">AfaziTerapi</span><br><span class="s">Terapist paneli</span></span></button>'+
    '<div class="nav">'+(t?'<button class="b" data-act="tPanel">'+ic("list")+'Hastalar</button><button class="b hide-s" data-act="testler">'+ic("play")+'Çalışmalar</button><button class="b hide-s" data-act="tHesap">Hesabım</button><button class="b line" data-act="tCikis">Çıkış</button>':'')+'</div></div></header>';
}

/* ---------- Giriş seçimi ---------- */
function vGirisler(){
  A.S.panel=false;
  return A.header()+'<main class="box page"><div class="th2"><p class="eye">Giriş</p><h1 class="fd">Kim olarak giriyorsunuz?</h1></div>'+
    '<div class="gsec"><button class="gk2" style="'+A.renk("D")+'" data-act="tGirisAc"><span class="ei">'+ic("pulse")+'</span><b>Terapist</b><span>Hastalarınızı takip edin, çalışma atayın, ilerlemeyi görün.</span></button>'+
    '<button class="gk2" style="'+A.renk("B")+'" data-act="hGirisAc"><span class="ei">'+ic("chat")+'</span><b>Hasta</b><span>Terapistinizin verdiği kodla girin ve size ayrılan çalışmaları yapın.</span></button></div></main>';
}

/* ---------- Terapist girişi ---------- */
function vTGiris(){
  var k=P.girisSekme==="kayit";
  return baslik()+'<main class="box page pn-narrow"><div class="pn-card"><div class="pn-tabs"><button class="'+(!k?"on":"")+'" data-act="tSekmeG">Giriş yap</button><button class="'+(k?"on":"")+'" data-act="tSekmeK">Hesap oluştur</button></div>'+
    '<form id="tform" class="pn-form" novalidate>'+
    (k?'<label for="t_ad">Adınız</label><input id="t_ad" autocomplete="name" maxlength="80" value="'+e(F.t_ad||"")+'">':'')+
    (k&&P.kayitKoduGerekli?'<label for="t_kk">Davet kodu</label><input id="t_kk" autocomplete="off" maxlength="40" spellcheck="false" value="'+e(F.t_kk||"")+'"><p class="hintx">Terapist hesabı yalnızca davet koduyla açılabilir. Kodu site yöneticisinden alın.</p>':'')+
    '<label for="t_ep">E-posta</label><input id="t_ep" type="email" autocomplete="email" maxlength="120" value="'+e(F.t_ep||"")+'">'+
    '<label for="t_si">Şifre'+(k?' (en az 10 karakter)':'')+'</label><input id="t_si" type="password" autocomplete="'+(k?"new-password":"current-password")+'" maxlength="200">'+
    (k?AYDINLATMA+'<label class="chk" for="t_ok"><input id="t_ok" type="checkbox"'+(F.t_ok?" checked":"")+'> Aydınlatma metnini okudum; hastalarım için yalnızca rumuz kullanacağım ve yurt dışına aktarım dahil açık rızalarını alacağım.</label>':'')+
    bilgi()+'<button class="b fill lg" type="submit">'+(k?"Hesap oluştur":"Giriş yap")+'</button></form></div></main>';
}

/* ---------- Terapist: hasta listesi ---------- */
function vTPanel(){
  var hs=P.hastalar, aktif=hs.filter(function(h){return h.son&&(Date.now()-new Date(h.son))<7*864e5;}).length;
  var bs=hs.filter(function(h){return h.basari!=null;}), ort=bs.length?Math.round(bs.reduce(function(n,h){return n+h.basari;},0)/bs.length):null;
  var q=(P.ara||"").toLocaleLowerCase("tr"), gs=q?hs.filter(function(h){return (hno(h)+" "+h.rumuz+" "+(h.dosya_no||"")).toLocaleLowerCase("tr").indexOf(q)>=0;}):hs;
  var rows=gs.map(function(h){
    return '<tr><td class="hn">'+hno(h)+'</td><td><button class="pn-link" data-act="tHastaAc" data-id="'+h.id+'"><b>'+e(h.rumuz)+'</b></button>'+(h.dosya_no?'<br><small class="dn">Dosya: '+e(h.dosya_no)+'</small>':'')+'</td><td>'+(h.yas||"–")+'</td><td>'+e(h.afazi||"–")+'</td>'+
      '<td>'+(h.son?tarih(h.son):"Henüz yok")+'</td><td>'+h.oturum+'</td><td>'+(h.basari==null?"–":basariCubuk(h.basari))+'</td><td>'+h.atama+'</td>'+
      '<td><button class="b line sm" data-act="tHastaAc" data-id="'+h.id+'">Aç'+ic("arrowR")+'</button></td></tr>';
  }).join("");
  return baslik()+'<main class="box page"><div class="pn-head"><div><p class="eye">Terapist paneli</p><h1 class="fd">Merhaba, '+e(P.terapist.ad)+'</h1></div><button class="b fill" data-act="tYeniAc">'+ic("plus")+'Yeni hasta</button></div>'+bilgi()+
    '<div class="kpis"><div class="kpi"><span>Hasta</span><b>'+hs.length+'</b></div><div class="kpi"><span>Son 7 günde çalışan</span><b>'+aktif+'</b></div><div class="kpi"><span>Ortalama başarı (30 gün, otomatik)</span><b>'+(ort==null?"–":"%"+ort)+'</b></div></div>'+
    (hs.length?'<div class="pn-card"><div class="pn-filter" style="margin:0 0 12px"><label class="pn-f" for="ara">Ara</label><input id="ara" type="search" placeholder="Hasta no, rumuz ya da dosya no" value="'+e(P.ara||"")+'" style="flex:1;max-width:360px">'+(q&&!gs.length?'<span class="hintx">Eşleşen hasta yok.</span>':'')+'</div><div class="tw"><table class="pt pn-t"><thead><tr><th>Hasta No</th><th>Rumuz</th><th>Yaş</th><th>Afazi türü</th><th>Son çalışma</th><th>Oturum</th><th>Başarı (30 gün)*</th><th>Aktif ödev</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="hintx">* Yalnızca sistemin otomatik puanladığı çalışmalar. Hastanın kendi değerlendirdiği sözlü çalışmalar hasta sayfasında ayrı gösterilir.</p></div>'
      :'<div class="pn-card pn-empty"><b>Henüz hasta eklemediniz.</b><p>“Yeni hasta” ile rumuz, yaş ve afazi türünü girin. Sistem hastaya bir hasta numarası ve giriş kodu verir.</p><button class="b fill" data-act="tYeniAc">'+ic("plus")+'Yeni hasta</button></div>')+'</main>';
}
function basariCubuk(p){var r=p>=75?"#139A6B":p>=50?"#D98A06":"#E8604C";return '<span class="bar1"><i style="width:'+p+'%;background:'+r+'"></i></span> %'+p;}

/* ---------- Terapist: yeni hasta ---------- */
function afaziSecim(id,deger){return '<select id="'+id+'">'+P.afaziTurleri.map(function(t){return '<option'+(t===deger?" selected":"")+'>'+e(t)+'</option>';}).join("")+'</select>';}
function vTYeni(){
  if(P.kod) return baslik()+'<main class="box page pn-narrow"><div class="pn-card"><p class="eye">Hasta eklendi · '+hno({no:P.yeniNo})+'</p><h1 class="fd">Giriş kodu</h1><p class="sub">Bu kodu hastaya ya da yakınına verin. Hasta siteyi açıp <b>Giriş → Hasta</b> bölümüne kodu yazar.</p>'+
    '<p class="kod">'+e(P.kod)+'</p><div class="ctrl" style="justify-content:flex-start"><button class="b line" data-act="kopyala" data-id="'+e(P.kod)+'">Kodu kopyala</button><button class="b fill" data-act="tHastaAc" data-id="'+P.yeniId+'">Çalışma ata'+ic("arrowR")+'</button></div></div></main>';
  return baslik()+'<main class="box page pn-narrow"><div class="pn-card"><p class="eye">Yeni hasta</p><h1 class="fd">Hasta ekle</h1>'+
    '<form id="yform" class="pn-form" novalidate><label for="y_r">Rumuz</label><input id="y_r" maxlength="40" placeholder="Örn. AY-62" value="'+e(F.y_r||"")+'"><p class="hintx">Gerçek ad yazmayın. Baş harfler ve bir sayı yeterli.</p>'+
    '<label for="y_d">Kurum dosya no (isteğe bağlı)</label><input id="y_d" maxlength="30" value="'+e(F.y_d||"")+'"><p class="hintx">Hastayı kendi kayıtlarınızla eşleştirmek için. T.C. kimlik numarası yazmayın. Sistem ayrıca otomatik bir hasta numarası verir.</p>'+
    '<label for="y_y">Yaş</label><input id="y_y" type="number" min="1" max="120" inputmode="numeric" value="'+e(F.y_y||"")+'">'+
    '<label for="y_a">Afazi türü</label>'+afaziSecim("y_a",F.y_a||"Belirlenmedi")+AYDINLATMA+
    '<label class="chk" for="y_ok"><input id="y_ok" type="checkbox"'+(F.y_ok?" checked":"")+'> Hastanın ya da yasal temsilcisinin, verilerin işlenmesi ve yurt dışında (Almanya) saklanması için açık rızasını aldım.</label>'+bilgi()+
    '<div class="ctrl" style="justify-content:flex-start"><button class="b fill lg" type="submit">Hastayı ekle</button><button class="b line lg" type="button" data-act="tPanel">Vazgeç</button></div></form></div></main>';
}

/* ---------- Terapist: hasta ayrıntısı ---------- */
function vTHasta(){
  var h=P.secili.hasta, sk=P.sekme;
  var tab=function(id,ad){return '<button class="'+(sk===id?"on":"")+'" data-act="tSekme" data-id="'+id+'">'+ad+'</button>';};
  var ic_=sk==="ilerleme"?ilerleme():sk==="atama"?atamaPanel():bilgiler();
  return baslik()+'<main class="box page"><button class="b back2" data-act="tPanel">'+ic("arrowL")+'Hastalar</button>'+
    '<div class="pn-head"><div><p class="eye">'+hno(h)+(h.dosya_no?" · Dosya "+e(h.dosya_no):"")+" · "+e(h.afazi||"")+(h.yas?" · "+h.yas+" yaş":"")+'</p><h1 class="fd">'+e(h.rumuz)+'</h1></div><div class="hb"><button class="b fill" data-act="seansBasla">'+ic("play")+'Seansta çalış</button><div class="kodk"><span>Giriş kodu</span><b>'+e(h.kod)+'</b></div></div></div>'+
    '<div class="pn-tabs wide">'+tab("ilerleme","İlerleme")+tab("atama","Ödev atama")+tab("bilgi","Bilgiler")+'</div>'+bilgi()+ic_+'</main>';
}

function ilerleme(){
  var ss=P.secili.sonuc.slice().reverse(), f=P.etkFiltre;
  if(!ss.length) return '<div class="pn-card pn-empty"><b>Henüz sonuç yok.</b><p>Hasta kendisine atanan bir çalışmayı bitirdiğinde sonuçlar burada görünür.</p></div>';
  var fs=f?ss.filter(function(s){return s.etkinlik===f;}):ss;
  var topla=function(l){return l.reduce(function(o,s){o.n++;o.d+=s.d;o.e+=s.e;o.y+=s.y;o.yy+=s.yy;o.a+=s.alinan;o.b+=s.beklenen;o.sure+=s.sure_sn||0;return o;},{n:0,d:0,e:0,y:0,yy:0,a:0,b:0,sure:0});};
  var top=topla(fs), ot=topla(fs.filter(function(s){return !s.oz;})), oz=topla(fs.filter(function(s){return s.oz;}));
  var etks=[];ss.forEach(function(s){if(etks.indexOf(s.etkinlik)<0)etks.push(s.etkinlik);});
  var secim='<label class="pn-f" for="efil">Çalışma</label><select id="efil" data-ch="etkFiltre"><option value="">Tümü</option>'+etks.map(function(x){return '<option value="'+x+'"'+(x===f?" selected":"")+'>'+e(etkAd(x))+'</option>';}).join("")+'</select>';
  var son=fs.slice().reverse().slice(0,60).map(function(s){var y=yuzde(s.alinan,s.beklenen),ac=P.acikSonuc===s.id;
    return '<tr class="srow'+(ac?" ac":"")+'" data-act="sonucAc" data-id="'+s.id+'" tabindex="0"><td>'+tarih(s.tarih,true)+'</td><td><span class="dot" style="'+alanRenk(s.etkinlik)+'"></span>'+e(etkAd(s.etkinlik))+'</td><td>'+A.LVAD[s.seviye]+'</td><td>'+s.d+'</td><td>'+s.e+'</td><td>'+s.y+'</td><td>'+s.yy+'</td><td><b>'+(y==null?"–":"%"+y)+'</b></td><td>'+(s.kaynak==="terapist"?'<span class="etk tr">Terapist (seans)</span>':s.oz?'<span class="etk oz">Hasta kendisi</span>':s.beklenen?'<span class="etk ot">Otomatik (ev)</span>':'<span class="etk">Puansız</span>')+'</td><td>'+(s.sure_sn?sure(s.sure_sn):"–")+'</td><td class="ok2">'+(ac?"▲":"▼")+'</td></tr>'+
      (ac?'<tr class="sdet"><td colspan="11">'+maddeler(s)+'</td></tr>':'');}).join("");
  var kp=function(ad,o){return '<div class="kpi"><span>'+ad+'</span><b>'+(o.b?"%"+yuzde(o.a,o.b):"–")+'</b><small>'+o.n+' oturum</small></div>';};
  return '<div class="pn-filter">'+secim+'<span class="sp"></span><button class="b line sm" data-act="csvOturum">'+ic("list")+'Excel’e aktar</button><button class="b line sm" data-act="csvMadde">Madde ayrıntısı (Excel)</button><button class="b line sm" data-act="yazdir">Yazdır / PDF</button></div>'+
    '<div class="kpis">'+kp("Başarı · otomatik ya da terapist puanlı",ot)+kp("Başarı · hastanın kendi değerlendirmesi",oz)+'<div class="kpi"><span>Doğru / Eksik / Yanlış / Yanıtsız</span><b class="sm">'+top.d+' / '+top.e+' / '+top.y+' / '+top.yy+'</b></div><div class="kpi"><span>Etkin çalışma süresi</span><b>'+sure(top.sure)+'</b></div></div>'+
    (oz.n?'<p class="uyari">Sözlü çalışmalarda (ör. Resim Adlandırma, Tekrarlama) sonucu hasta kendisi işaretler. Afazili hastalar hatalarını her zaman fark edemez; bu sonuçları seansta kontrol edin.</p>':'')+
    '<div class="charts"><div class="pn-card"><h3 class="fd">Başarı yüzdesi, oturum oturum</h3>'+cizgi(fs)+'<p class="hintx">Dolu nokta: otomatik ya da terapist puanlı. Boş kare: hastanın kendi değerlendirmesi.</p></div><div class="pn-card"><h3 class="fd">Çalışma ve seviyeye göre cevaplar</h3>'+yigin(fs)+'</div></div>'+
    '<div class="pn-card"><h3 class="fd">Oturumlar</h3><p class="hintx">Madde madde görmek için bir oturuma dokunun.</p><div class="tw"><table class="pt pn-t"><thead><tr><th>Tarih</th><th>Çalışma</th><th>Seviye</th><th>Doğru</th><th>Eksik</th><th>Yanlış</th><th>Yanıtsız</th><th>Başarı</th><th>Puanlama</th><th>Süre</th><th></th></tr></thead><tbody>'+son+'</tbody></table></div>'+
    '<p class="hintx">Başarı = (Doğru × 2 + Eksik × 1) / (Madde × 2). İpucuyla ya da ikinci denemede bulunan cevaplar Eksik, atlanan maddeler Yanıtsız sayılır. Süre yalnızca etkin çalışma süresidir.</p></div>';
}
function maddeler(s){
  var a=s.ayrinti||[];
  if(!a.length) return '<p class="hintx">Bu oturum için madde ayrıntısı yok.</p>';
  var ad={D:"Doğru",E:"Eksik",Y:"Yanlış",YY:"Yanıtsız"};
  return '<ol class="mlist">'+a.map(function(m){return '<li><span class="mk '+(m.p||"n")+'">'+(m.p?ad[m.p]:"Puansız")+'</span><span class="mt">'+e(m.m||"–")+'</span>'+(m.i?'<span class="mi">'+m.i+' ipucu</span>':'')+(m.oz&&m.p?'<span class="mi">hasta işaretledi</span>':'')+'</li>';}).join("")+'</ol>';
}
/* Başarı yüzdesi çizgi grafiği (SVG) */
function cizgi(ss){
  var p=ss.filter(function(s){return s.beklenen;}).slice(-30);
  if(p.length<2) return '<p class="hintx">Grafik için en az iki oturum gerekir.</p>';
  var W=640,H=240,L=40,R=12,T=14,B=34,n=p.length,x=function(i){return L+(W-L-R)*i/(n-1);},y=function(v){return T+(H-T-B)*(1-v/100);};
  var pts=p.map(function(s,i){return [x(i),y(100*s.alinan/s.beklenen)];});
  var grid=[0,25,50,75,100].map(function(v){return '<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="gl"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" class="gt" text-anchor="end">%'+v+'</text>';}).join("");
  var lbl=p.map(function(s,i){return (i===0||i===n-1||i%Math.ceil(n/6)===0)?'<text x="'+x(i)+'" y="'+(H-12)+'" class="gt" text-anchor="middle">'+new Date(s.tarih).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"})+'</text>':'';}).join("");
  var path=pts.map(function(q,i){return (i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);}).join(" ");
  var area=path+" L"+pts[n-1][0].toFixed(1)+" "+y(0)+" L"+pts[0][0].toFixed(1)+" "+y(0)+" Z";
  var dots=pts.map(function(q,i){var s=p[i],t='<title>'+tarih(s.tarih)+" · "+e(etkAd(s.etkinlik))+" · %"+Math.round(100*s.alinan/s.beklenen)+(s.oz?" · hastanın kendi değerlendirmesi":"")+'</title>',r=i===n-1?5:3.5;
    return s.oz?'<rect x="'+(q[0]-r)+'" y="'+(q[1]-r)+'" width="'+2*r+'" height="'+2*r+'" class="gdo">'+t+'</rect>':'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+r+'" class="gd">'+t+'</circle>';}).join("");
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Oturumlara göre başarı yüzdesi">'+grid+'<path d="'+area+'" class="ga"/><path d="'+path+'" class="gp"/>'+dots+lbl+'</svg>';
}
/* Çalışma + seviye bazında yığılmış çubuk grafik (SVG) */
function yigin(ss){
  var g={},sira=[];ss.forEach(function(s){var k=s.etkinlik+"|"+s.seviye;if(!g[k]){g[k]={d:0,e:0,y:0,yy:0};sira.push(k);}g[k].d+=s.d;g[k].e+=s.e;g[k].y+=s.y;g[k].yy+=s.yy;});
  sira=sira.slice(-8);
  var W=640,rowH=34,L=210,R=56,H=sira.length*rowH+30,RN=[["d","#139A6B","Doğru"],["e","#E9A23B","Eksik"],["y","#E8604C","Yanlış"],["yy","#B8C2CF","Yanıtsız"]];
  var bars=sira.map(function(k,i){var v=g[k],t=v.d+v.e+v.y+v.yy||1,x=L,yy=i*rowH+4,p=k.split("|");
    var seg=RN.map(function(r){var w=(W-L-R)*v[r[0]]/t;var o='<rect x="'+x.toFixed(1)+'" y="'+yy+'" width="'+Math.max(0,w-1).toFixed(1)+'" height="22" rx="4" fill="'+r[1]+'"><title>'+r[2]+": "+v[r[0]]+'</title></rect>';x+=w;return o;}).join("");
    return '<text x="'+(L-10)+'" y="'+(yy+16)+'" class="gt" text-anchor="end">'+e(etkAd(p[0]).slice(0,22))+" · "+A.LVAD[p[1]]+'</text>'+seg+'<text x="'+(W-R+8)+'" y="'+(yy+16)+'" class="gt">%'+Math.round(100*(v.d*2+v.e)/(2*t))+'</text>';}).join("");
  var leg=RN.map(function(r,i){return '<rect x="'+(L+i*96)+'" y="'+(H-16)+'" width="12" height="12" rx="3" fill="'+r[1]+'"/><text x="'+(L+i*96+18)+'" y="'+(H-6)+'" class="gt">'+r[2]+'</text>';}).join("");
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Çalışma ve seviyeye göre cevap dağılımı">'+bars+leg+'</svg>';
}

function atamaPanel(){
  var at={};P.atama.forEach(function(a){at[a.etkinlik]=a;});
  var bitis=P.atama.length&&P.atama[0].bitis?P.atama[0].bitis:"", ilerle=P.atama.some(function(a){return a.ilerle;});
  var gr=A.BOLUM.map(function(b){return {k:b.k,ad:b.ad};}).concat([{k:"X",ad:"Ek çalışmalar"}]);
  var list=gr.map(function(g){
    var es=A.ETK.filter(function(x){return x.alan===g.k;});
    return '<div class="sect" style="'+A.renk(g.k)+'"><div class="sh"><span class="sk">'+ic(A.BIK[g.k])+'</span><div><h2 class="fd">'+e(A.kisa(g.ad))+'</h2></div></div><div class="arows">'+
      es.map(function(x){var a=at[x.id],n=A.sayi(x),az=x.foto&&n&&n<60,soz=sozlu(x.id);return '<div class="arow'+(a?" on":"")+'"><label class="chk" for="a_'+x.id+'"><input type="checkbox" id="a_'+x.id+'" data-et="'+x.id+'"'+(a?" checked":"")+(n?"":" disabled")+'> <span><b>'+e(x.ad)+'</b>'+(n?'':' <small>(fotoğraf bekliyor)</small>')+(az?'<small class="wn">Şimdilik yalnızca '+n+' fotoğraflı madde var; hasta aynı fotoğrafları sık görür.</small>':'')+(soz==="serbest"?'<small class="wn">Evde ölçülemez: hasta yalnızca “Cevapladım”a basar. Seansta kullanın.</small>':soz==="oz"?'<small class="in">Sonucu hasta kendisi işaretler.</small>':'')+'</span></label>'+
        (a&&a.simdi&&a.simdi!==a.seviye?'<span class="simdi">Şu an: '+A.LVAD[a.simdi]+'</span>':'')+'<select id="s_'+x.id+'" aria-label="'+e(x.ad)+' seviyesi">'+A.LV.map(function(l){return '<option value="'+l+'"'+(a&&a.seviye===l?" selected":"")+'>'+A.LVAD[l]+'</option>';}).join("")+'</select></div>';}).join("")+'</div></div>';
  }).join("");
  return '<div class="pn-card"><h3 class="fd">Bu hasta ne görsün?</h3><p class="sub">İşaretlediğiniz çalışmalar hastanın ekranında büyük kartlar olarak görünür; diğerleri gizlenir. Her biri için seviyeyi seçin.</p>'+
    '<div class="pn-filter"><label class="pn-f" for="a_bitis">Son gün (isteğe bağlı)</label><input type="date" id="a_bitis" value="'+e(bitis)+'"><button class="b line sm" data-act="hafta">Bu hafta</button><button class="b line sm" data-act="bitisSil">Süresiz</button></div>'+
    '<label class="chk" for="a_ilerle" style="margin-top:14px"><input type="checkbox" id="a_ilerle"'+(ilerle?" checked":"")+'> Hasta bir seviyeyi %80 ve üstü başarıyla bitirince sonraki oturumda bir üst seviyeye geçsin (en çok Zor). Yalnızca sistemin otomatik puanladığı çalışmalarda geçerlidir.</label></div>'+
    list+'<div class="savebar"><button class="b fill lg" data-act="atamaKaydet">Ödevleri kaydet</button></div>';
}
function bilgiler(){
  var h=P.secili.hasta;
  return '<div class="pn-card pn-narrow2"><form id="bform" class="pn-form" novalidate><label for="b_r">Rumuz</label><input id="b_r" maxlength="40" value="'+e(h.rumuz)+'">'+
    '<label for="b_d">Kurum dosya no (isteğe bağlı)</label><input id="b_d" maxlength="30" value="'+e(h.dosya_no||"")+'"><label for="b_y">Yaş</label><input id="b_y" type="number" min="1" max="120" value="'+(h.yas||"")+'"><label for="b_a">Afazi türü</label>'+afaziSecim("b_a",h.afazi)+
    '<button class="b fill" type="submit">Kaydet</button></form></div>'+
    '<div class="pn-card pn-narrow2"><h3 class="fd">Giriş kodu</h3><p class="kod">'+e(h.kod)+'</p><p class="sub">Hasta siteyi açıp <b>Giriş → Hasta</b> bölümüne bu kodu yazar. Kod başkasının eline geçtiyse yenileyin; eski kod çalışmaz olur.</p>'+
    '<div class="ctrl" style="justify-content:flex-start"><button class="b line" data-act="kopyala" data-id="'+e(h.kod)+'">Kopyala</button><button class="b line" data-act="kodYenile">Yeni kod oluştur</button></div></div>'+
    '<div class="pn-card pn-narrow2 tehlike"><h3 class="fd">Hastayı sil</h3><p class="sub">Hasta, atanan çalışmalar ve bütün sonuçlar kalıcı olarak silinir.</p>'+
    (P.onay==="sil"?'<div class="ctrl" style="justify-content:flex-start"><span class="hint">Emin misiniz? Bu işlem geri alınamaz.</span><button class="b del" data-act="hastaSil">Evet, kalıcı olarak sil</button><button class="b line" data-act="silVazgec">Vazgeç</button></div>':'<button class="b line del2" data-act="silSor">Hastayı sil</button>')+'</div>';
}

/* Çalışmanın evde nasıl puanlandığı: "oto" seçmeli, "oz" hasta işaretler, "serbest" puanlanmaz */
function sozlu(id){
  var t=window.AfaziTest, l=t.pool("kolay",null,id); if(!l.length) return "oto";
  var g=l.filter(function(i){return i.tip==="goster";}); if(!g.length) return "oto";
  return g.every(function(i){return i.serbest;})?"serbest":"oz";
}

/* ---------- Terapist: hesabım ---------- */
function vTHesap(){
  var t=P.terapist;
  return baslik()+'<main class="box page pn-narrow"><p class="eye">Hesabım</p><h1 class="fd">'+e(t.ad)+'</h1><p class="sub">'+e(t.eposta)+'</p>'+bilgi()+
    '<div class="pn-card"><h3 class="fd">Şifre değiştir</h3><form id="sform" class="pn-form" novalidate><label for="s_e">Mevcut şifre</label><input id="s_e" type="password" autocomplete="current-password">'+
    '<label for="s_y">Yeni şifre (en az 10 karakter)</label><input id="s_y" type="password" autocomplete="new-password"><label for="s_y2">Yeni şifre (tekrar)</label><input id="s_y2" type="password" autocomplete="new-password">'+
    '<button class="b fill" type="submit">Şifreyi değiştir</button></form></div>'+
    '<div class="pn-card tehlike"><h3 class="fd">Hesabı sil</h3><p class="sub">Hesabınız, bütün hastalarınız, atadığınız çalışmalar ve tüm sonuçlar kalıcı olarak silinir. Bu işlem geri alınamaz.</p>'+
    (P.onay==="hesap"?'<form id="hsform" class="pn-form" novalidate><label for="hs_s">Onaylamak için şifrenizi yazın</label><input id="hs_s" type="password" autocomplete="current-password"><div class="ctrl" style="justify-content:flex-start"><button class="b del" type="submit">Hesabımı kalıcı olarak sil</button><button class="b line" type="button" data-act="silVazgec">Vazgeç</button></div></form>'
      :'<button class="b line del2" data-act="hesapSor">Hesabımı sil</button>')+'</div></main>';
}

/* ---------- Hasta ekranları ---------- */
function vHGiris(){
  return A.header()+'<main class="box page pn-narrow"><div class="pn-card hasta-g"><h1 class="fd">Hoş geldiniz</h1><p class="lead2">Terapistinizin verdiği kodu yazın.</p>'+
    '<form id="hform" novalidate><label for="h_k" class="sr">Giriş kodu</label><input id="h_k" value="'+e(F.h_k||"")+'" class="kodin" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-1234">'+bilgi()+
    '<button class="b fill lg" type="submit">Giriş</button></form></div></main>';
}
function vHOda(){
  var as=P.atama.map(function(a){var x=A.etkOf(a.etkinlik);if(!x)return "";var n=x?A.AfaziTest.pool(a.seviye,null,x.id).length:0;
    return '<button class="hk" style="'+A.renk(x.alan)+'" data-act="hBasla" data-id="'+x.id+'|'+a.seviye+'"'+(n?"":" disabled")+'><span class="hki">'+ic(x.ik||A.BIK[x.alan])+'</span><span class="hkt"><b>'+e(x.ad)+'</b><span>'+e(x.ac)+'</span></span><span class="hkb">'+(n?ic("play")+"Başla":"Hazırlanıyor")+'</span></button>';}).join("");
  return A.header()+'<main class="box page hasta-oda"><h1 class="fd">Merhaba'+(P.hasta&&P.hasta.rumuz?", "+e(P.hasta.rumuz):"")+'</h1><p class="lead2">Bugün çalışmak istediğiniz karta dokunun.</p>'+
    (as?'<div class="hks">'+as+'</div>':'<div class="pn-card pn-empty"><b>Şu an size atanmış çalışma yok.</b><p>Terapistiniz çalışma eklediğinde burada görünecek.</p></div>')+
    '<button class="link hc" data-act="hCikis">Çıkış</button></main>';
}
function vHBitis(){
  return A.header()+'<main class="box page hasta-oda"><div class="pn-card pn-empty tebrik"><span class="yildiz">★</span><h1 class="fd">Tebrikler!</h1><p class="lead2">Çalışmayı tamamladınız.</p><button class="b fill lg" data-act="hastaOda">Ana ekrana dön</button></div></main>';
}

/* ---------- Veri yükleme ---------- */
function filtreli(){var ss=P.secili.sonuc.slice().reverse();return P.etkFiltre?ss.filter(function(s){return s.etkinlik===P.etkFiltre;}):ss;}
function kaynakAd(s){return s.kaynak==="terapist"?"Terapist (seans)":s.oz?"Hasta kendisi":s.beklenen?"Otomatik (ev)":"Puansız";}
function dosyaAdi(h,tur){return "afaziterapi_"+hno(h)+"_"+tur+"_"+new Date().toISOString().slice(0,10)+".csv";}
/* Excel uyumlu CSV: UTF-8 BOM ve noktalı virgül (Türkçe Excel ayarı); formül enjeksiyonuna karşı korumalı */
function indir(ad,L){
  var csv="\ufeff"+L.map(function(r){return r.map(function(c){c=String(c==null?"":c);if(/^[=+\-@]/.test(c))c="'"+c;return /[";\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(";");}).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=ad;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
}
function hastalariYukle(){return api("GET","/api/hastalar").then(function(j){if(j.hata){P.hata=j.hata;if(/Oturum/.test(j.hata)){P.terapist=null;A.go("tGiris");}return;}P.hastalar=j.hastalar;P.afaziTurleri=j.afaziTurleri;});}
function hastaYukle(id){return api("GET","/api/hastalar?id="+id).then(function(j){if(j.hata){P.hata=j.hata;return;}P.secili=j;P.atama=j.atama;P.afaziTurleri=j.afaziTurleri;});}
function goP(v){A.S.panel=true;A.S.hastaModu=false;A.go(v);}

/* ---------- Eylemler ---------- */
var ACT={
  girisler:function(){temizle();A.S.panel=false;A.go("girisler");},
  tGirisAc:function(){temizle();if(P.terapist){hastalariYukle().then(function(){goP("tPanel");});}else goP("tGiris");try{history.replaceState(null,"","#terapist");}catch(x){}},
  hGirisAc:function(){temizle();A.S.panel=false;A.S.hastaModu=true;if(P.hasta)A.go("hastaOda");else A.go("hGiris");try{history.replaceState(null,"","#hasta");}catch(x){}},
  tSekmeG:function(){P.girisSekme="giris";P.hata="";P.mesaj="";A.render();},
  tSekmeK:function(){P.girisSekme="kayit";P.hata="";P.mesaj="";A.render();},
  tPanel:function(){temizle();P.kod="";P.onay=null;hastalariYukle().then(function(){goP("tPanel");});},
  tYeniAc:function(){temizle();P.kod="";if(!P.afaziTurleri.length)hastalariYukle().then(function(){goP("tYeni");});else goP("tYeni");},
  tHastaAc:function(id){temizle();P.kod="";P.sekme="ilerleme";P.etkFiltre="";P.onay=null;hastaYukle(id).then(function(){goP("tHasta");});},
  tSekme:function(id){temizle();P.sekme=id;P.onay=null;A.render();},
  tCikis:function(){api("POST","/api/terapist",{islem:"cikis"}).then(function(){P.terapist=null;P.hastalar=[];A.S.panel=false;A.go("tanitim");});},
  kopyala:function(k){try{navigator.clipboard.writeText(k).then(function(){P.mesaj="Kod kopyalandı.";A.render();},function(){P.mesaj="Kopyalanamadı; kodu elle yazın.";A.render();});}catch(x){P.mesaj="Kopyalanamadı; kodu elle yazın.";A.render();}},
  hafta:function(){var d=new Date(Date.now()+6*864e5);var el=document.getElementById("a_bitis");if(el)el.value=d.toISOString().slice(0,10);},
  bitisSil:function(){var el=document.getElementById("a_bitis");if(el)el.value="";},
  atamaKaydet:function(){
    var b=val("a_bitis"),il=!!val("a_ilerle"),l=[];document.querySelectorAll("[data-et]").forEach(function(c){if(c.checked)l.push({etkinlik:c.getAttribute("data-et"),seviye:val("s_"+c.getAttribute("data-et")),bitis:b||null,ilerle:il});});
    temizle();api("PATCH","/api/hastalar?id="+P.secili.hasta.id,{islem:"atama",atama:l}).then(function(j){if(j.hata)P.hata=j.hata;else{P.atama=l;P.mesaj=l.length?l.length+" çalışma kaydedildi. Hasta bir sonraki girişinde bunları görecek.":"Ödevler temizlendi; hasta şu an hiçbir çalışma görmeyecek.";}A.render();try{window.scrollTo(0,0);}catch(x){}});
  },
  kodYenile:function(){temizle();api("PATCH","/api/hastalar?id="+P.secili.hasta.id,{islem:"kod"}).then(function(j){if(j.hata)P.hata=j.hata;else{P.secili.hasta.kod=j.kod;P.mesaj="Yeni kod oluşturuldu. Eski kod artık çalışmaz.";}A.render();});},
  silSor:function(){P.onay="sil";A.render();},
  tHesap:function(){temizle();P.onay=null;goP("tHesap");},
  hesapSor:function(){P.onay="hesap";A.render();},
  sonucAc:function(id){id=parseInt(id,10);P.acikSonuc=P.acikSonuc===id?null:id;A.render();},
  silVazgec:function(){P.onay=null;A.render();},
  hastaSil:function(){api("DELETE","/api/hastalar?id="+P.secili.hasta.id).then(function(j){P.onay=null;if(j.hata){P.hata=j.hata;A.render();return;}P.mesaj="Hasta ve bütün verileri silindi.";hastalariYukle().then(function(){goP("tPanel");});});},
  hBasla:function(v){var q=String(v).split("|"),id=q[0],lv=q[1],S=A.S;S.hastaModu=true;S.etk=id;S.kat=null;S.karisik=true;A.basla(lv);},
  hastaOda:function(){var S=A.S;
    if(S.view==="oturum"&&!S.bitti&&!S.cikTamam){S.cikSor=true;A.render();return;}
    S.cikTamam=false;
    if(S.view==="oturum"&&!S.bitti&&Object.keys(S.puan).length) A.ACT._bitirSessiz();
    hastaGetir().then(function(){S.hastaModu=true;S.panel=false;A.go("hastaOda");});},
  cikVazgec:function(){A.S.cikSor=false;A.render();},
  cikEvet:function(){var S=A.S;S.cikSor=false;S.cikTamam=true;A.ACT.hastaOda();},
  seansBasla:function(){var S=A.S,h=P.secili.hasta;temizle();S.seans={id:h.id,etiket:hno(h)+" "+h.rumuz};S.seansKayit=false;S.panel=false;S.hastaModu=false;A.go("testler");},
  seansBitir:function(){var S=A.S,id=S.seans.id;A.seansKaydet(true);S.seans=null;
    (P.bekleyen||Promise.resolve()).then(function(){P.sekme="ilerleme";return hastaYukle(id);}).then(function(){P.mesaj="Seans bitti. Puanladığınız çalışmalar aşağıda “Terapist (seans)” olarak görünür.";goP("tHasta");});},
  csvOturum:function(){
    var h=P.secili.hasta,L=[["Hasta No","Rumuz","Tarih","Çalışma","Seviye","Puanlama","Madde","Doğru","Eksik","Yanlış","Yanıtsız","Alınan puan","Beklenen puan","Başarı %","Süre (sn)"]];
    filtreli().forEach(function(s){L.push([hno(h),h.rumuz,tarih(s.tarih,true),etkAd(s.etkinlik),A.LVAD[s.seviye],kaynakAd(s),s.madde,s.d,s.e,s.y,s.yy,s.alinan,s.beklenen,yuzde(s.alinan,s.beklenen)==null?"":yuzde(s.alinan,s.beklenen),s.sure_sn||""]);});
    indir(dosyaAdi(h,"oturumlar"),L);},
  csvMadde:function(){
    var h=P.secili.hasta,ad={D:"Doğru",E:"Eksik",Y:"Yanlış",YY:"Yanıtsız"},L=[["Hasta No","Rumuz","Tarih","Çalışma","Seviye","Puanlama","Sıra","Madde","Sonuç","İpucu sayısı","Hasta işaretledi"]];
    filtreli().forEach(function(s){(s.ayrinti||[]).forEach(function(m,i){L.push([hno(h),h.rumuz,tarih(s.tarih,true),etkAd(s.etkinlik),A.LVAD[s.seviye],kaynakAd(s),i+1,m.m,m.p?ad[m.p]:"Puansız",m.i||0,m.oz?"Evet":"Hayır"]);});});
    indir(dosyaAdi(h,"maddeler"),L);},
  yazdir:function(){window.print();},
  hCikis:function(){api("POST","/api/hasta",{islem:"cikis"}).then(function(){P.hasta=null;A.S.hastaModu=false;A.go("tanitim");try{history.replaceState(null,"","#");}catch(x){}});}
};
function hastaGetir(){return api("GET","/api/hasta").then(function(j){P.hasta=j.hasta||null;P.atama=j.atama||[];});}

/* Form gönderimleri */
document.addEventListener("submit",function(ev){
  var f=ev.target; if(!f||!f.id) return; ev.preventDefault(); temizle(); sakla(f);
  if(f.id==="tform"){
    var k=P.girisSekme==="kayit", v={islem:k?"kayit":"giris",eposta:val("t_ep"),sifre:val("t_si")};
    if(k){v.ad=val("t_ad");v.kosullar=val("t_ok");v.kayitKodu=val("t_kk");}
    api("POST","/api/terapist",v).then(function(j){if(j.hata){P.hata=j.hata;A.render();return;}P.terapist=j.terapist;hastalariYukle().then(function(){goP("tPanel");});});
  } else if(f.id==="yform"){
    api("POST","/api/hastalar",{rumuz:val("y_r"),dosya_no:val("y_d"),yas:val("y_y"),afazi:val("y_a"),riza:val("y_ok")}).then(function(j){if(j.hata){P.hata=j.hata;A.render();return;}P.kod=j.hasta.kod;P.yeniId=j.hasta.id;P.yeniNo=j.hasta.no;A.render();});
  } else if(f.id==="bform"){
    api("PATCH","/api/hastalar?id="+P.secili.hasta.id,{rumuz:val("b_r"),dosya_no:val("b_d"),yas:val("b_y"),afazi:val("b_a")}).then(function(j){if(j.hata)P.hata=j.hata;else{P.mesaj="Bilgiler kaydedildi.";P.secili.hasta.rumuz=val("b_r");P.secili.hasta.yas=val("b_y")||null;P.secili.hasta.afazi=val("b_a");P.secili.hasta.dosya_no=val("b_d")||null;}A.render();});
  } else if(f.id==="sform"){
    if(val("s_y")!==val("s_y2")){P.hata="Yeni şifreler birbirini tutmuyor.";A.render();return;}
    api("POST","/api/terapist",{islem:"sifre",sifre:val("s_e"),yeni:val("s_y")}).then(function(j){if(j.hata)P.hata=j.hata;else P.mesaj="Şifreniz değiştirildi.";A.render();});
  } else if(f.id==="hsform"){
    api("POST","/api/terapist",{islem:"hesapSil",sifre:val("hs_s")}).then(function(j){if(j.hata){P.hata=j.hata;A.render();return;}P.terapist=null;P.hastalar=[];P.onay=null;A.S.panel=false;A.go("tanitim");});
  } else if(f.id==="hform"){
    api("POST","/api/hasta",{islem:"giris",kod:val("h_k")}).then(function(j){if(j.hata){P.hata=j.hata;A.render();return;}hastaGetir().then(function(){A.S.hastaModu=true;A.go("hastaOda");});});
  }
});
document.addEventListener("input",function(ev){var t=ev.target;if(t&&t.id==="ara"){P.ara=t.value;var pos=t.selectionStart;A.render();var n=document.getElementById("ara");if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}}});
document.addEventListener("change",function(ev){var t=ev.target;if(t&&t.getAttribute&&t.getAttribute("data-ch")==="etkFiltre"){P.etkFiltre=t.value;A.render();}
  if(t&&t.getAttribute&&t.getAttribute("data-et")){var r=t.closest(".arow");if(r)r.classList.toggle("on",t.checked);}});
document.addEventListener("keydown",function(ev){var t=ev.target;if((ev.key==="Enter"||ev.key===" ")&&t&&t.classList&&t.classList.contains("srow")){ev.preventDefault();t.click();}});
document.addEventListener("input",function(ev){if(ev.target&&ev.target.id==="h_k"){var x=ev.target,v=x.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8);x.value=v.length>4?v.slice(0,4)+"-"+v.slice(4):v;}});

window.AfaziPanel={
  baslik:baslik,
  sonucGonder:function(v){v.islem="sonuc";return api("POST","/api/hasta",v);},
  seansGonder:function(hid,v){v.islem="seans";P.bekleyen=api("POST","/api/hastalar?id="+hid,v);return P.bekleyen;},
  baslat:function(){
    A=window.AfaziApp; A.AfaziTest=window.AfaziTest;
    A.VIEWS.girisler=vGirisler;A.VIEWS.tGiris=vTGiris;A.VIEWS.tPanel=vTPanel;A.VIEWS.tYeni=vTYeni;A.VIEWS.tHasta=vTHasta;A.VIEWS.tHesap=vTHesap;
    A.VIEWS.hGiris=vHGiris;A.VIEWS.hastaOda=vHOda;A.VIEWS.hastaBitis=vHBitis;
    Object.keys(ACT).forEach(function(k){if(!A.ACT[k])A.ACT[k]=ACT[k];});
    A.ACT.hastaOda=ACT.hastaOda; A.ACT.girisler=ACT.girisler;
    // hasta yarıda çıkarsa cevaplanan kısım sessizce gönderilir
    A.ACT._bitirSessiz=function(){A.hastaGonder(true);};
    var h=(location.hash||"").replace("#","");
    Promise.all([api("GET","/api/terapist"),api("GET","/api/hasta")]).then(function(r){
      var t=r[0],hs=r[1];
      A.S.api=!t.hata&&!hs.hata;
      if(!A.S.api){A.render();return;}
      P.terapist=t.terapist; P.kayitKoduGerekli=!!t.kayitKoduGerekli; P.hasta=hs.hasta; P.atama=hs.atama||[];
      if(h==="terapist"){ACT.tGirisAc();return;}
      if(h==="hasta"||P.hasta){A.S.hastaModu=true;A.go(P.hasta?"hastaOda":"hGiris");return;}
      A.render();
    });
    A.render();
  }
};
})();
