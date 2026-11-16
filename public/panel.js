/* AfaziTerapi · Üyelik: giriş ve kayıt, üyenin kişisel sayfası, terapist paneli.
 * Sunucu (api/) varsa çalışır; yoksa site yalnızca misafir kullanımıyla açılır.
 *   Misafir  : çalışmaları yapar, hiçbir şey kaydedilmez.
 *   Üye      : sonuçları kaydedilir; "Sayfam"da geçmişini ve puanlarını görür; isterse terapist koduyla bir terapiste bağlanır.
 *   Terapist : kendisine bağlanan üyelerin listesini ve sonuçlarını görür; ödev verir, sonuçlara yorum yazar, özel not tutar.
 */
(function(){
"use strict";
var A, P={t:null,uye:null,atama:[],gecmis:[],uyeler:[],afaziTurleri:[],secili:null,sekme:"sonuc",sayfaSekme:"ist",mesaj:"",hata:"",onay:null,etkFiltre:"",
  gMod:"giris",gRol:"uye",kayitKoduGerekli:false,acik:null,bekleyen:null,kayit:null,onceki:null,ara:"",gecici:""};

function api(yontem,yol,veri){
  return fetch(yol,{method:yontem,credentials:"same-origin",headers:veri?{"Content-Type":"application/json"}:{},body:veri?JSON.stringify(veri):undefined})
    .then(function(r){return r.json().catch(function(){return {hata:"Sunucuya ulaşılamadı."};}).then(function(j){if(!r.ok&&!j.hata)j.hata="Bir sorun oluştu.";return j;});})
    .catch(function(){return {hata:"Bağlantı kurulamadı. İnternetinizi kontrol edin."};});
}
function e(s){return A.esc(s==null?"":s);}
function ic(n){return A.ic(n);}
function tarih(t,saatli){var d=new Date(t);return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"})+(saatli?" "+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"");}
function sure(sn){sn=sn||0;return sn<60?sn+" sn":Math.round(sn/60)+" dk";}
function puan(s){return s.beklenen?Math.round(100*s.alinan/s.beklenen):null;}
function puanYaz(p){return p==null?"–":p+" / 100";}
function ort(l){var a=0,b=0;l.forEach(function(s){a+=s.alinan;b+=s.beklenen;});return b?Math.round(100*a/b):null;}
function uno(id){return "Ü-"+(id<10000?("0000"+id).slice(-4):id);}
function etkAd(id){var x=A.etkOf(id);return x?x.ad:id;}
function alanRenk(id){var x=A.etkOf(id);return A.renk(x?x.alan:"X");}
function bilgi(){return (P.hata?'<p class="pn-err" role="alert">'+e(P.hata)+'</p>':'')+(P.mesaj?'<p class="pn-ok" role="status">'+e(P.mesaj)+'</p>':'');}
/* Form hata verince yeniden çizildiğinde yazılanlar kaybolmasın (şifreler hariç) */
var F={};
function sakla(f){F={};var l=f.querySelectorAll("input,select,textarea");for(var i=0;i<l.length;i++){var x=l[i];if(x.id&&x.type!=="password")F[x.id]=x.type==="checkbox"?x.checked:x.value;}}
function temizle(){P.hata="";P.mesaj="";F={};}
function val(id){var x=document.getElementById(id);return x?(x.type==="checkbox"?x.checked:x.value):"";}
function rol(){return P.t?"terapist":P.uye?"uye":null;}
function puanCubuk(p){var r=p>=75?"#139A6B":p>=50?"#D98A06":"#E8604C";return '<span class="bar1"><i style="width:'+p+'%;background:'+r+'"></i></span>'+p;}

var AYDINLATMA='<details class="kvkk"><summary>Kişisel verilerin korunması hakkında aydınlatma metni</summary><div>'+
  '<p><b>İşlenen veriler:</b> Üyeler için kullanıcı adı, çalışma sonuçları (tarih, çalışma, puan, süre, sözlü cevaplarda duyulan metin) ve terapist girerse yaş ile afazi türü. Terapistler için ad ve e-posta. Ad soyad, telefon ya da kimlik numarası istenmez; kullanıcı adınıza gerçek adınızı yazmanız gerekmez.</p>'+
  '<p><b>Amaç:</b> Dil ve konuşma çalışmalarında ilerlemenin üyeye ve bağlandığı terapiste gösterilmesi.</p>'+
  '<p><b>Kim görür:</b> Sonuçları yalnızca üyenin kendisi görür. Üye bir terapist kodu girerse o terapist de görür; üye bağlantıyı istediği an kaldırabilir.</p>'+
  '<p><b>Saklama ve silme:</b> Veriler hesap silinene kadar saklanır. Üye “Sayfam → Hesabım” bölümünden hesabını ve bütün sonuçlarını kalıcı olarak silebilir.</p>'+
  '<p><b>Yurt dışına aktarım:</b> Veriler şifreli bağlantıyla, Türkiye dışında, Almanya’nın Frankfurt kentindeki sunucularda (Vercel ve Neon altyapısı) tutulur. Üye olurken bu aktarıma açık rıza verirsiniz.</p>'+
  '<p><b>Ses tanıma:</b> Sözlü cevap mikrofona söylendiğinde ses, doğruluğunu kontrol etmek için tarayıcının ses tanıma hizmetine (Chrome ve Edge’de Google, Safari’de Apple) gönderilir. Ses kaydı bu sitede saklanmaz.</p>'+
  '<p><b>Haklar:</b> 6698 sayılı KVKK’nın 11. maddesindeki haklarınızı site yöneticisine başvurarak kullanabilirsiniz.</p></div></details>';

/* ================= Giriş ve kayıt ================= */
function vGiris(){
  var k=P.gMod==="kayit", t=P.gRol==="terapist";
  var govde;
  if(!k) govde='<form id="gform" class="pn-form" novalidate>'+
    '<label for="g_k">Kullanıcı adı ya da e-posta</label><input id="g_k" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120" value="'+e(F.g_k||"")+'">'+
    '<p class="hintx">Üyeler kullanıcı adıyla, terapistler e-posta adresiyle girer.</p>'+
    '<label for="g_s">Şifre</label><input id="g_s" type="password" autocomplete="current-password" maxlength="200">'+bilgi()+
    '<button class="b fill lg" type="submit">Giriş yap</button></form>'+
    '<p class="altnot">Hesabınız yok mu? <button class="link" data-act="uyeOl">Üye olun</button></p>'+
    '<p class="altnot kucuk">Şifresini unutan üyeler terapistinden yeni şifre isteyebilir.</p>';
  else govde='<div class="pn-tabs"><button class="'+(!t?"on":"")+'" data-act="gRol" data-id="uye">Üyeyim</button><button class="'+(t?"on":"")+'" data-act="gRol" data-id="terapist">Terapistim</button></div>'+
    (t?'<form id="tkform" class="pn-form" novalidate>'+
      '<label for="t_ad">Adınız</label><input id="t_ad" autocomplete="name" maxlength="80" value="'+e(F.t_ad||"")+'">'+
      '<label for="t_ep">E-posta</label><input id="t_ep" type="email" autocomplete="email" maxlength="120" value="'+e(F.t_ep||"")+'">'+
      '<label for="t_si">Şifre (en az 10 karakter)</label><input id="t_si" type="password" autocomplete="new-password" maxlength="200">'+
      (P.kayitKoduGerekli?'<label for="t_kk">Davet kodu</label><input id="t_kk" autocomplete="off" maxlength="40" spellcheck="false" value="'+e(F.t_kk||"")+'"><p class="hintx">Terapist hesabı yalnızca davet koduyla açılır. Kodu site yöneticisinden alın.</p>':'')+
      AYDINLATMA+'<label class="chk" for="t_ok"><input id="t_ok" type="checkbox"'+(F.t_ok?" checked":"")+'> <span>Aydınlatma metnini okudum ve kabul ediyorum.</span></label>'+bilgi()+
      '<button class="b fill lg" type="submit">Terapist hesabı aç</button></form>'
     :'<form id="ukform" class="pn-form" novalidate>'+
      '<label for="u_k">Kullanıcı adı</label><input id="u_k" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" value="'+e(F.u_k||"")+'">'+
      '<p class="hintx">3-20 karakter; harf ve rakam. Gerçek adınızı yazmanız gerekmez (ör. ayse62).</p>'+
      '<label for="u_s">Şifre (en az 6 karakter)</label><input id="u_s" type="password" autocomplete="new-password" maxlength="200">'+
      '<p class="hintx">Şifrenizi bir yere not edin. E-posta istemediğimiz için unutulan şifreyi yalnızca bağlandığınız terapist yenileyebilir.</p>'+
      '<label for="u_t">Terapist kodu (varsa)</label><input id="u_t" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="T-XXXXXX" value="'+e(F.u_t||"")+'">'+
      '<p class="hintx">Terapistiniz size bir kod verdiyse yazın; sonuçlarınızı o da görür. Boş bırakabilir, sonra da ekleyebilirsiniz.</p>'+
      AYDINLATMA+'<label class="chk" for="u_ok"><input id="u_ok" type="checkbox"'+(F.u_ok?" checked":"")+'> <span>Aydınlatma metnini okudum; çalışma sonuçlarımın kaydedilmesine ve Almanya’daki sunucularda saklanmasına açık rıza veriyorum.</span></label>'+bilgi()+
      '<button class="b fill lg" type="submit">Üye ol</button></form>')+
    '<p class="altnot">Zaten hesabınız var mı? <button class="link" data-act="girisAc">Giriş yapın</button></p>';
  return A.header()+'<main class="box page pn-narrow"><div class="pn-card"><h1 class="fd auth-h">'+(k?"Üye ol":"Giriş yap")+'</h1>'+govde+'</div>'+
    '<p class="altnot"><button class="link" data-act="testler">Üye olmadan çalışmalara dön</button></p></main>';
}

/* ================= Üye: ödevler, bitiş notu, Sayfam ================= */
function odevler(){
  var as=P.atama.map(function(a){var x=A.etkOf(a.etkinlik);if(!x||!A.hazir(x))return "";
    var yap=P.gecmis.filter(function(s){return s.etkinlik===a.etkinlik&&s.seviye===a.seviye;}), son=yap[0];
    return '<button class="odev" style="'+A.renk(x.alan)+'" data-act="odevBasla" data-id="'+x.id+'|'+a.seviye+'"><span class="oi">'+ic(x.ik||A.BIK[x.alan])+'</span><span class="ot"><b>'+e(x.ad)+'</b><span>'+A.LVAD[a.seviye]+' seviye · '+(son?'son puanınız '+puan(son):'henüz yapmadınız')+'</span></span><span class="ob">'+ic("play")+'Başla</span></button>';}).join("");
  var hos=!P.gecmis.length?'<div class="davet"><span>'+ic("user")+'<b>Hoş geldiniz, '+e(P.uye.kullanici)+'!</b> Bitirdiğiniz her çalışma kaydedilir; tarihini ve puanını “Sayfam” bölümünde görürsünüz.</span></div>':'';
  if(!as) return hos;
  return hos+'<section class="odevler"><h2 class="fd">'+ic("pulse")+'Terapistinizin verdiği ödevler</h2>'+as+'</section>';
}
function bitisNotu(){
  var k=P.kayit, s='';
  if(k==="bekliyor") s='<p class="sub">Sonucunuz kaydediliyor…</p>';
  else if(k==="hata") s='<p class="pn-err">Sonuç kaydedilemedi. İnternet bağlantınızı kontrol edin.</p>';
  else if(k==="tamam") s='<p class="pn-ok">Sonucunuz kaydedildi.</p>';
  if(P.onceki!=null&&P.sonPuan!=null){var f=P.sonPuan-P.onceki;
    s+='<p class="sub kars'+(f>0?" iyi":"")+'">'+(f>0?'Bu çalışmada geçen seferden '+f+' puan fazla aldınız. Harika!':f===0?'Geçen seferle aynı puanı aldınız.':'Geçen sefer '+P.onceki+' puan almıştınız. Tekrar ettikçe kolaylaşacak.')+'</p>';}
  return s+'<button class="b line sm" data-act="sayfam">'+ic("user")+'Sayfamda gör</button>';
}
function vSayfam(){
  var u=P.uye, g=P.gecmis, sk=P.sayfaSekme;
  var tab=function(id,ad){return '<button class="'+(sk===id?"on":"")+'" data-act="sayfaSekme" data-id="'+id+'">'+ad+'</button>';};
  return A.header()+'<main class="box page"><div class="pn-head"><div><p class="eye">Üye no '+uno(u.no)+(u.terapist?' · Terapist: '+e(u.terapist):'')+'</p><h1 class="fd">Merhaba, '+e(u.kullanici)+'</h1></div>'+
    '<button class="b fill" data-act="testler">'+ic("play")+'Çalışmalara git</button></div>'+
    '<div class="pn-tabs wide">'+tab("ist","İstatistiklerim")+tab("hesap","Hesabım")+'</div>'+bilgi()+(sk==="ist"?uyeIst(g):uyeHesap(u))+'</main>';
}
function uyeIst(g){
  if(!g.length) return '<div class="pn-card pn-empty"><b>Henüz kayıtlı çalışmanız yok.</b><p>Bir çalışmayı bitirdiğinizde tarihi ve puanı burada görünür.</p><button class="b fill" data-act="testler">'+ic("play")+'İlk çalışmaya başla</button></div>';
  var hafta=g.filter(function(s){return Date.now()-new Date(s.tarih)<7*864e5;}).length;
  var by={},sira=[];g.forEach(function(s){var k=s.etkinlik+"|"+s.seviye;if(!by[k]){by[k]=[];sira.push(k);}by[k].push(s);});
  var pr=function(p){return '<span class="gp2'+(p==null?"":p>=75?" iyi":p>=50?" orta":" dusuk")+'"><b>'+(p==null?"–":p)+'</b><small>puan</small></span>';};
  var ozet=sira.map(function(k){var l=by[k],p=k.split("|"),en=Math.max.apply(null,l.map(function(s){return puan(s)||0;}));
    return '<li><span class="dot" style="'+alanRenk(p[0])+'"></span><span class="gt2"><b>'+e(etkAd(p[0]))+' · '+A.LVAD[p[1]]+'</b><span>'+l.length+' kez çalıştınız · en iyi puanınız '+en+' · son: '+tarih(l[0].tarih)+'</span></span>'+pr(puan(l[0]))+'</li>';}).join("");
  var yorumlar=g.filter(function(s){return s.yorum;}).slice(0,3).map(function(s){return '<div class="yorum"><span>'+tarih(s.tarih)+' · '+e(etkAd(s.etkinlik))+' ('+A.LVAD[s.seviye]+')</span><p>'+e(s.yorum)+'</p></div>';}).join("");
  var satir=g.slice(0,100).map(function(s){return '<li><span class="dot" style="'+alanRenk(s.etkinlik)+'"></span><span class="gt2"><b>'+e(etkAd(s.etkinlik))+'</b><span>'+tarih(s.tarih,true)+' · '+A.LVAD[s.seviye]+' · '+(s.d+s.e)+' / '+s.madde+' doğru'+(s.sure_sn?' · '+sure(s.sure_sn):'')+'</span>'+
    (s.yorum?'<span class="gy"><b>Terapistinizin yorumu:</b> '+e(s.yorum)+'</span>':'')+'</span>'+pr(puan(s))+'</li>';}).join("");
  return '<div class="kpis"><div class="kpi"><span>Toplam çalışma</span><b>'+g.length+'</b></div><div class="kpi"><span>Bu hafta</span><b>'+hafta+'</b></div><div class="kpi"><span>Ortalama puan</span><b>'+(ort(g)==null?"–":ort(g))+'</b></div><div class="kpi"><span>Son çalışma</span><b class="sm">'+tarih(g[0].tarih)+'</b></div></div>'+
    (yorumlar?'<div class="pn-card"><h3 class="fd">Terapistinizin son yorumları</h3>'+yorumlar+'</div>':'')+
    '<div class="pn-card"><h3 class="fd">Puanlarım</h3>'+cizgi(g.slice().reverse())+'</div>'+
    '<div class="pn-card"><h3 class="fd">Çalışmalara göre son durum</h3><ul class="glist">'+ozet+'</ul></div>'+
    '<div class="pn-card"><h3 class="fd">Bütün çalışmalarım</h3><ul class="glist">'+satir+'</ul>'+
    '<p class="hintx">Puan 100 üzerinden hesaplanır: yardımsız doğru tam, ipucuyla ya da sonraki denemede bulunan doğru yarım puan sayılır.</p></div>';
}
function uyeHesap(u){
  return '<div class="pn-card pn-narrow2"><h3 class="fd">Terapistim</h3>'+
    (u.terapist?'<p class="sub">Terapistiniz: <b>'+e(u.terapist)+'</b>. Sonuçlarınızı görebilir, size ödev verebilir ve çalışmalarınıza yorum yazabilir.</p>'+
      (P.onay==="ayril"?'<div class="ctrl sol"><span class="hint">Terapistiniz sonuçlarınızı artık göremeyecek; ödevler ve yorumlar silinecek.</span><button class="b del" data-act="ayril">Bağlantıyı kaldır</button><button class="b line" data-act="vazgec">Vazgeç</button></div>':'<button class="b line" data-act="ayrilSor">Bağlantıyı kaldır</button>')
     :'<p class="sub">Bir terapiste bağlı değilsiniz; sonuçlarınızı yalnızca siz görüyorsunuz. Terapistiniz size bir kod verdiyse buraya yazın.</p>'+
      '<form id="bform" class="pn-form" novalidate><label for="b_k">Terapist kodu</label><input id="b_k" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="T-XXXXXX" value="'+e(F.b_k||"")+'">'+
      '<label class="chk" for="b_ok"><input id="b_ok" type="checkbox"'+(F.b_ok?" checked":"")+'> <span>Bu terapistin geçmiş ve gelecek çalışma sonuçlarımı görmesine onay veriyorum.</span></label><button class="b fill" type="submit">Terapiste bağlan</button></form>')+'</div>'+
    '<div class="pn-card pn-narrow2"><h3 class="fd">Şifre değiştir</h3><form id="usform" class="pn-form" novalidate><label for="s_e">Mevcut şifre</label><input id="s_e" type="password" autocomplete="current-password">'+
    '<label for="s_y">Yeni şifre (en az 6 karakter)</label><input id="s_y" type="password" autocomplete="new-password"><button class="b fill" type="submit">Şifreyi değiştir</button></form></div>'+
    '<div class="pn-card pn-narrow2"><h3 class="fd">Oturum</h3><p class="sub">Bu cihazda '+e(u.kullanici)+' olarak giriş yaptınız.</p><button class="b line" data-act="cikis">Çıkış yap</button></div>'+
    '<div class="pn-card pn-narrow2 tehlike"><h3 class="fd">Hesabımı sil</h3><p class="sub">Hesabınız ve bütün çalışma sonuçlarınız kalıcı olarak silinir. Bu işlem geri alınamaz.</p>'+
    (P.onay==="sil"?'<form id="udform" class="pn-form" novalidate><label for="d_s">Onaylamak için şifrenizi yazın</label><input id="d_s" type="password" autocomplete="current-password"><div class="ctrl sol"><button class="b del" type="submit">Hesabımı kalıcı olarak sil</button><button class="b line" type="button" data-act="vazgec">Vazgeç</button></div></form>':'<button class="b line del2" data-act="silSor">Hesabımı sil</button>')+'</div>';
}

/* ================= Terapist: üyeler ================= */
function kodKutu(){return '<div class="tkod"><span>Terapist kodunuz</span><b>'+e(P.t.kod)+'</b><button class="b line sm" data-act="kopyala" data-id="'+e(P.t.kod)+'">Kopyala</button></div>';}
function vUyeler(){
  var us=P.uyeler, q=(P.ara||"").toLocaleLowerCase("tr");
  var gs=q?us.filter(function(h){return (uno(h.id)+" "+h.rumuz+" "+(h.afazi||"")).toLocaleLowerCase("tr").indexOf(q)>=0;}):us;
  var rows=gs.map(function(h){
    return '<tr class="srow" data-act="uyeAc" data-id="'+h.id+'" tabindex="0"><td class="hn">'+uno(h.id)+'</td><td><b>'+e(h.rumuz)+'</b></td><td>'+e(h.afazi&&h.afazi!=="Belirlenmedi"?h.afazi:"–")+'</td><td>'+(h.yas||"–")+'</td>'+
      '<td>'+(h.son?tarih(h.son):"Henüz yok")+'</td><td>'+h.calisma+'</td><td>'+(h.puan==null?"–":puanCubuk(h.puan))+'</td><td>'+(h.odev||"–")+'</td><td class="ok2">'+ic("arrowR")+'</td></tr>';
  }).join("");
  return A.header()+'<main class="box page"><div class="pn-head"><div><p class="eye">Terapist paneli</p><h1 class="fd">Üyelerim</h1></div>'+kodKutu()+'</div>'+bilgi()+
    (us.length?'<div class="pn-card">'+(us.length>8?'<div class="pn-filter" style="margin:0 0 12px"><label class="pn-f" for="ara">Ara</label><input id="ara" type="search" placeholder="Üye no, kullanıcı adı ya da afazi türü" value="'+e(P.ara||"")+'" style="flex:1;max-width:360px">'+(q&&!gs.length?'<span class="hintx">Eşleşen üye yok.</span>':'')+'</div>':'')+
      '<div class="tw"><table class="pt pn-t"><thead><tr><th>Üye no</th><th>Kullanıcı adı</th><th>Afazi türü</th><th>Yaş</th><th>Son çalışma</th><th>Çalışma</th><th>Puan (30 gün)</th><th>Ödev</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="hintx">Yeni bir üyenin listenize eklenmesi için terapist kodunuzu ona verin; üye olurken ya da “Sayfam → Hesabım” bölümünde bu kodu yazar.</p></div>'
     :'<div class="pn-card pn-empty"><b>Henüz size bağlı üye yok.</b><p>Terapist kodunuzu danışanlarınıza verin. Üye olurken ya da “Sayfam → Hesabım” bölümünde bu kodu yazdıklarında burada görünürler ve sonuçlarını izleyebilirsiniz.</p><p class="kod">'+e(P.t.kod)+'</p></div>')+'</main>';
}
function vUye(){
  var h=P.secili.uye, sk=P.sekme;
  var tab=function(id,ad){return '<button class="'+(sk===id?"on":"")+'" data-act="uyeSekme" data-id="'+id+'">'+ad+'</button>';};
  var ic_=sk==="sonuc"?sonuclar():sk==="odev"?odevPanel():notlar();
  return A.header()+'<main class="box page"><button class="b back2" data-act="uyeler">'+ic("arrowL")+'Üyelerim</button>'+
    '<div class="pn-head"><div><p class="eye">'+uno(h.id)+(h.afazi&&h.afazi!=="Belirlenmedi"?" · "+e(h.afazi):"")+(h.yas?" · "+h.yas+" yaş":"")+'</p><h1 class="fd">'+e(h.rumuz)+'</h1></div></div>'+
    '<div class="pn-tabs wide">'+tab("sonuc","Sonuçlar")+tab("odev","Ödevler")+tab("not","Notlar ve bilgiler")+'</div>'+bilgi()+ic_+'</main>';
}
function filtreli(){var ss=P.secili.sonuc.slice().reverse();return P.etkFiltre?ss.filter(function(s){return s.etkinlik===P.etkFiltre;}):ss;}
function sonuclar(){
  var ss=P.secili.sonuc.slice().reverse(), f=P.etkFiltre;
  if(!ss.length) return '<div class="pn-card pn-empty"><b>Henüz sonuç yok.</b><p>Üye bir çalışmayı bitirdiğinde sonucu burada görünür.</p></div>';
  var fs=filtreli(), etks=[];ss.forEach(function(s){if(etks.indexOf(s.etkinlik)<0)etks.push(s.etkinlik);});
  var top=0;fs.forEach(function(s){top+=s.sure_sn||0;});
  var by={},sira=[];fs.forEach(function(s){var k=s.etkinlik+"|"+s.seviye;if(!by[k]){by[k]=[];sira.push(k);}by[k].push(s);});
  var ozet=sira.map(function(k){var l=by[k],p=k.split("|");return '<tr><td><span class="dot" style="'+alanRenk(p[0])+'"></span>'+e(etkAd(p[0]))+'</td><td>'+A.LVAD[p[1]]+'</td><td>'+l.length+'</td><td>'+puanYaz(puan(l[0]))+'</td><td><b>'+puanYaz(puan(l[l.length-1]))+'</b></td><td>'+puanYaz(ort(l))+'</td></tr>';}).join("");
  var son=fs.slice().reverse().slice(0,80).map(function(s){var ac=P.acik===s.id;
    return '<tr class="srow'+(ac?" ac":"")+'" data-act="sonucAc" data-id="'+s.id+'" tabindex="0"><td>'+tarih(s.tarih,true)+'</td><td><span class="dot" style="'+alanRenk(s.etkinlik)+'"></span>'+e(etkAd(s.etkinlik))+'</td><td>'+A.LVAD[s.seviye]+'</td><td>'+(s.d+s.e)+' / '+s.madde+'</td><td><b>'+puanYaz(puan(s))+'</b></td><td>'+(s.sure_sn?sure(s.sure_sn):"–")+'</td><td>'+(s.yorum?'<span class="etk tr">Yorum var</span>':'')+'</td><td class="ok2">'+(ac?"▲":"▼")+'</td></tr>'+
      (ac?'<tr class="sdet"><td colspan="8">'+yorumForm(s)+maddeler(s)+'</td></tr>':'');}).join("");
  var secim='<label class="pn-f" for="efil">Çalışma</label><select id="efil" data-ch="etkFiltre"><option value="">Tümü</option>'+etks.map(function(x){return '<option value="'+x+'"'+(x===f?" selected":"")+'>'+e(etkAd(x))+'</option>';}).join("")+'</select>';
  return '<div class="pn-filter">'+secim+'<span class="sp" aria-hidden="true"></span><button class="b line sm" data-act="csv">'+ic("list")+'Excel’e aktar</button></div>'+
    '<p class="ozet1"><b>'+fs.length+'</b> çalışma · ortalama puan <b>'+(ort(fs)==null?"–":ort(fs))+'</b> · toplam süre <b>'+sure(top)+'</b></p>'+
    '<div class="pn-card"><h3 class="fd">Puanlar, çalışma çalışma</h3>'+cizgi(fs)+'</div>'+
    '<div class="pn-card"><h3 class="fd">Çalışmalara göre</h3><div class="tw"><table class="pt pn-t"><thead><tr><th>Çalışma</th><th>Seviye</th><th>Kaç kez</th><th>İlk puan</th><th>Son puan</th><th>Ortalama</th></tr></thead><tbody>'+ozet+'</tbody></table></div></div>'+
    '<div class="pn-card"><h3 class="fd">Bütün çalışmalar</h3><p class="hintx">Soruları görmek ve yorum yazmak için bir satıra dokunun.</p><div class="tw"><table class="pt pn-t"><thead><tr><th>Ne zaman</th><th>Çalışma</th><th>Seviye</th><th>Doğru</th><th>Puan</th><th>Süre</th><th></th><th></th></tr></thead><tbody>'+son+'</tbody></table></div></div>';
}
function yorumForm(s){
  return '<form class="yform" id="yform" data-sid="'+s.id+'" novalidate><label for="y_m"><b>Bu çalışmaya yorumunuz</b> <small>(üye kendi sayfasında görür)</small></label>'+
    '<textarea id="y_m" rows="2" maxlength="600" placeholder="Örn. Çok iyi; bu hafta aynı çalışmayı orta seviyede deneyin.">'+e(s.yorum||"")+'</textarea>'+
    '<div class="ctrl sol"><button class="b fill sm" type="submit">Yorumu kaydet</button>'+(s.yorum?'<button class="b line sm" type="button" data-act="yorumSil" data-id="'+s.id+'">Yorumu sil</button>':'')+'</div></form>';
}
function maddeler(s){
  var a=s.ayrinti||[];
  if(!a.length) return '<p class="hintx">Bu çalışma için soru ayrıntısı yok.</p>';
  var ad={D:"Doğru",E:"Yardımla doğru",Y:"Yanlış",YY:"Boş geçti"};
  return '<ol class="mlist">'+a.map(function(m){return '<li><span class="mk '+(m.p||"n")+'">'+(m.p?ad[m.p]:"–")+'</span><span class="mt">'+e(m.m||"–")+'</span>'+(m.i?'<span class="mi">'+m.i+' ipucu</span>':'')+(m.s?'<span class="mi soy">Söylediği: “'+e(m.s)+'”</span>':'')+(m.oz&&m.p?'<span class="mi">kendi işaretledi</span>':'')+'</li>';}).join("")+'</ol>'+
    '<p class="hintx">“Yardımla doğru”: ipucu kullanarak ya da sonraki denemede bulunan cevap. Sözlü cevaplar mikrofonla kontrol edilir; “kendi işaretledi” yazanlarda cevabın doğruluğunu üye bildirmiştir.</p>';
}
/* Puan çizgi grafiği (SVG) */
function cizgi(ss){
  var p=ss.filter(function(s){return s.beklenen;}).slice(-30);
  if(p.length<2) return '<p class="hintx">Grafik için en az iki çalışma gerekir.</p>';
  var W=640,H=220,L=40,R=12,T=14,B=34,n=p.length,x=function(i){return L+(W-L-R)*i/(n-1);},y=function(v){return T+(H-T-B)*(1-v/100);};
  var pts=p.map(function(s,i){return [x(i),y(puan(s))];});
  var grid=[0,25,50,75,100].map(function(v){return '<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="gl"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" class="gt" text-anchor="end">'+v+'</text>';}).join("");
  var adim=Math.ceil(n/6);
  var lbl=p.map(function(s,i){return (i===0||i===n-1||(i%adim===0&&n-1-i>=adim/2))?'<text x="'+x(i)+'" y="'+(H-12)+'" class="gt" text-anchor="'+(i===0?"start":i===n-1?"end":"middle")+'">'+new Date(s.tarih).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"})+'</text>':'';}).join("");
  var path=pts.map(function(q,i){return (i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);}).join(" ");
  var area=path+" L"+pts[n-1][0].toFixed(1)+" "+y(0)+" L"+pts[0][0].toFixed(1)+" "+y(0)+" Z";
  var dots=pts.map(function(q,i){var s=p[i];return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(i===n-1?5:3.5)+'" class="gd"><title>'+tarih(s.tarih)+" · "+e(etkAd(s.etkinlik))+" · "+puan(s)+' puan</title></circle>';}).join("");
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Çalışmalara göre puan">'+grid+'<path d="'+area+'" class="ga"/><path d="'+path+'" class="gp"/>'+dots+lbl+'</svg>';
}
function odevPanel(){
  var at={};P.secili.atama.forEach(function(a){at[a.etkinlik]=a;});
  var ilerle=P.secili.atama.some(function(a){return a.ilerle;});
  var gr=A.BOLUM.map(function(b){return {k:b.k,ad:b.ad};}).concat([{k:"X",ad:"Ek çalışmalar"}]);
  var list=gr.map(function(g){
    var es=A.ETK.filter(function(x){return x.alan===g.k;});
    return '<div class="sect" style="'+A.renk(g.k)+'"><div class="sh"><span class="sk">'+ic(A.BIK[g.k])+'</span><div><h2 class="fd">'+e(A.kisa(g.ad))+'</h2></div></div><div class="arows">'+
      es.map(function(x){var a=at[x.id],n=A.hazir(x);return '<div class="arow'+(a?" on":"")+'"><label class="chk" for="a_'+x.id+'"><input type="checkbox" id="a_'+x.id+'" data-et="'+x.id+'"'+(a?" checked":"")+(n?"":" disabled")+'> <span><b>'+e(x.ad)+'</b>'+(n?'':' <small>(fotoğraflar hazırlanıyor)</small>')+'</span></label>'+
        (a&&a.simdi&&a.simdi!==a.seviye?'<span class="simdi">Şu an: '+A.LVAD[a.simdi]+'</span>':'')+'<select id="s_'+x.id+'" aria-label="'+e(x.ad)+' seviyesi">'+A.LV.map(function(l){return '<option value="'+l+'"'+(a&&a.seviye===l?" selected":"")+'>'+A.LVAD[l]+'</option>';}).join("")+'</select></div>';}).join("")+'</div></div>';
  }).join("");
  return '<div class="pn-card"><h3 class="fd">Bu üyeye hangi çalışmaları öneriyorsunuz?</h3><p class="sub">İşaretlediğiniz çalışmalar üyenin ekranının en üstünde “Terapistinizin verdiği ödevler” olarak görünür. Üye diğer çalışmaları da yapabilir.</p>'+
    '<label class="chk" for="a_ilerle" style="margin-top:10px"><input type="checkbox" id="a_ilerle"'+(ilerle?" checked":"")+'> <span>Üye bir seviyede 80 ve üstü puan alınca ödev kendiliğinden bir üst seviyeye geçsin.</span></label></div>'+
    list+'<div class="savebar"><button class="b fill lg" data-act="odevKaydet">Ödevleri kaydet</button></div>';
}
function afaziSecim(id,deger){return '<select id="'+id+'">'+P.afaziTurleri.map(function(t){return '<option'+(t===deger?" selected":"")+'>'+e(t)+'</option>';}).join("")+'</select>';}
function notlar(){
  var h=P.secili.uye;
  return '<div class="pn-card pn-narrow2"><h3 class="fd">Notlar ve bilgiler</h3><form id="nform" class="pn-form" novalidate>'+
    '<label for="n_n">Özel notlarınız</label><textarea id="n_n" rows="6" maxlength="4000" placeholder="Değerlendirme, hedefler, seans notları…">'+e(h.notlar||"")+'</textarea><p class="hintx">Bu notları yalnızca siz görürsünüz; üye göremez. Kimlik numarası gibi bilgiler yazmayın.</p>'+
    '<label for="n_a">Afazi türü</label>'+afaziSecim("n_a",h.afazi||"Belirlenmedi")+
    '<label for="n_y">Yaş</label><input id="n_y" type="number" min="1" max="120" inputmode="numeric" value="'+(h.yas||"")+'">'+
    '<button class="b fill" type="submit">Kaydet</button></form></div>'+
    '<div class="pn-card pn-narrow2"><h3 class="fd">Şifresini unuttuysa</h3><p class="sub">Üye şifresini unuttuysa geçici bir şifre oluşturup kendisine iletin. Eski şifre geçersiz olur.</p>'+
    (P.gecici?'<p class="kod">'+e(P.gecici)+'</p><p class="hintx">Bu şifre yalnızca şimdi gösterilir. Üye girdikten sonra “Sayfam → Hesabım”dan değiştirebilir.</p>':'<button class="b line" data-act="sifreSifirla">Geçici şifre oluştur</button>')+'</div>'+
    '<div class="pn-card pn-narrow2 tehlike"><h3 class="fd">Listemden çıkar</h3><p class="sub">Üyenin hesabı ve sonuçları silinmez; yalnızca sizinle bağlantısı kalkar. Verdiğiniz ödevler, yorumlarınız ve notlarınız silinir.</p>'+
    (P.onay==="cikar"?'<div class="ctrl sol"><span class="hint">Emin misiniz?</span><button class="b del" data-act="uyeCikar">Evet, listemden çıkar</button><button class="b line" data-act="vazgec">Vazgeç</button></div>':'<button class="b line del2" data-act="cikarSor">Üyeyi listemden çıkar</button>')+'</div>';
}
function vTHesap(){
  var t=P.t;
  return A.header()+'<main class="box page pn-narrow"><p class="eye">Terapist hesabı</p><h1 class="fd">'+e(t.ad)+'</h1><p class="sub">'+e(t.eposta)+'</p>'+bilgi()+
    '<div class="pn-card"><h3 class="fd">Terapist kodunuz</h3><p class="kod">'+e(t.kod)+'</p><p class="sub">Bu kodu danışanlarınıza verin. Üye olurken ya da “Sayfam → Hesabım” bölümünde kodu yazan üyeler listenize eklenir.</p><button class="b line" data-act="kopyala" data-id="'+e(t.kod)+'">Kodu kopyala</button></div>'+
    '<div class="pn-card"><h3 class="fd">Şifre değiştir</h3><form id="tsform" class="pn-form" novalidate><label for="s_e">Mevcut şifre</label><input id="s_e" type="password" autocomplete="current-password">'+
    '<label for="s_y">Yeni şifre (en az 10 karakter)</label><input id="s_y" type="password" autocomplete="new-password"><button class="b fill" type="submit">Şifreyi değiştir</button></form></div>'+
    '<div class="pn-card"><h3 class="fd">Oturum</h3><button class="b line" data-act="cikis">Çıkış yap</button></div>'+
    '<div class="pn-card tehlike"><h3 class="fd">Hesabı sil</h3><p class="sub">Terapist hesabınız, verdiğiniz ödevler, yorumlarınız ve notlarınız kalıcı olarak silinir. Üyelerin kendi hesapları ve sonuçları silinmez.</p>'+
    (P.onay==="sil"?'<form id="tdform" class="pn-form" novalidate><label for="d_s">Onaylamak için şifrenizi yazın</label><input id="d_s" type="password" autocomplete="current-password"><div class="ctrl sol"><button class="b del" type="submit">Hesabımı kalıcı olarak sil</button><button class="b line" type="button" data-act="vazgec">Vazgeç</button></div></form>'
      :'<button class="b line del2" data-act="silSor">Hesabımı sil</button>')+'</div></main>';
}

/* ================= Veri ================= */
function uyeGetir(){return api("GET","/api/hasta").then(function(j){P.uye=j.uye||null;P.atama=j.atama||[];P.gecmis=j.gecmis||[];});}
function uyelerGetir(){return api("GET","/api/hastalar").then(function(j){if(j.hata){P.hata=j.hata;if(/Oturum/.test(j.hata)){P.t=null;A.go("giris");}return;}P.uyeler=j.uyeler;P.afaziTurleri=j.afaziTurleri;});}
function uyeYukle(id){return api("GET","/api/hastalar?id="+id).then(function(j){if(j.hata){P.hata=j.hata;return false;}P.secili=j;P.afaziTurleri=j.afaziTurleri;return true;});}
function indir(ad,L){   /* Excel uyumlu CSV: UTF-8 BOM, noktalı virgül; formül enjeksiyonuna karşı korumalı */
  var csv="﻿"+L.map(function(r){return r.map(function(c){c=String(c==null?"":c);if(/^[=+\-@]/.test(c))c="'"+c;return /[";\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(";");}).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=ad;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);if(a.parentNode)a.parentNode.removeChild(a);},500);
}

/* ================= Eylemler ================= */
var ACT={
  girisAc:function(){temizle();P.gMod="giris";A.go("giris");},
  uyeOl:function(){temizle();P.gMod="kayit";A.go("giris");},
  gRol:function(r){P.gRol=r;P.hata="";A.render();},
  sayfam:function(){temizle();P.onay=null;P.sayfaSekme="ist";(P.bekleyen||Promise.resolve()).then(uyeGetir).then(function(){if(!P.uye){A.go("giris");return;}A.go("sayfam");});},
  sayfaSekme:function(id){temizle();P.onay=null;P.sayfaSekme=id;A.render();},
  odevBasla:function(v){var q=String(v).split("|");A.S.etk=q[0];A.S.kat=null;A.S.karisik=true;A.basla(q[1]);},
  uyeler:function(){temizle();P.onay=null;P.gecici="";uyelerGetir().then(function(){if(P.t)A.go("uyeler");});},
  uyeAc:function(id){temizle();P.sekme="sonuc";P.etkFiltre="";P.onay=null;P.acik=null;P.gecici="";uyeYukle(id).then(function(ok){if(ok)A.go("uye");else A.render();});},
  uyeSekme:function(id){temizle();P.sekme=id;P.onay=null;A.render();},
  sonucAc:function(id){id=parseInt(id,10);P.acik=P.acik===id?null:id;P.mesaj="";A.render();},
  yorumSil:function(id){yorumKaydet(parseInt(id,10),"");},
  thesap:function(){temizle();P.onay=null;A.go("thesap");},
  kopyala:function(k){var tamam=function(){P.mesaj="Kod kopyalandı.";A.render();},olmadi=function(){P.mesaj="Kopyalanamadı; kodu elle yazın.";A.render();};
    try{navigator.clipboard.writeText(k).then(tamam,olmadi);}catch(x){olmadi();}},
  odevKaydet:function(){
    var il=!!val("a_ilerle"),l=[],cs=document.querySelectorAll("[data-et]");
    for(var i=0;i<cs.length;i++){var c=cs[i];if(c.checked)l.push({etkinlik:c.getAttribute("data-et"),seviye:val("s_"+c.getAttribute("data-et")),ilerle:il});}
    temizle();api("PATCH","/api/hastalar?id="+P.secili.uye.id,{islem:"atama",atama:l}).then(function(j){if(j.hata)P.hata=j.hata;else{P.secili.atama=l;P.mesaj=l.length?l.length+" ödev kaydedildi. Üye bir sonraki girişinde görecek.":"Ödevler kaldırıldı.";}A.render();try{window.scrollTo(0,0);}catch(x){}});
  },
  sifreSifirla:function(){temizle();api("PATCH","/api/hastalar?id="+P.secili.uye.id,{islem:"sifreSifirla"}).then(function(j){if(j.hata)P.hata=j.hata;else P.gecici=j.sifre;A.render();});},
  cikarSor:function(){P.onay="cikar";A.render();},
  uyeCikar:function(){api("DELETE","/api/hastalar?id="+P.secili.uye.id).then(function(j){P.onay=null;if(j.hata){P.hata=j.hata;A.render();return;}ACT.uyeler();});},
  ayrilSor:function(){P.onay="ayril";A.render();},
  ayril:function(){api("POST","/api/hasta",{islem:"ayril"}).then(function(j){P.onay=null;if(j.hata){P.hata=j.hata;A.render();return;}uyeGetir().then(function(){P.mesaj="Terapist bağlantısı kaldırıldı.";A.render();});});},
  silSor:function(){P.onay="sil";A.render();},
  vazgec:function(){P.onay=null;A.render();},
  cikis:function(){var t=!!P.t;api("POST",t?"/api/terapist":"/api/hasta",{islem:"cikis"}).then(function(){P.t=null;P.uye=null;P.atama=[];P.gecmis=[];P.uyeler=[];temizle();A.go("testler");});},
  csv:function(){
    var h=P.secili.uye,L=[["Üye no","Kullanıcı adı","Tarih","Çalışma","Seviye","Soru","Doğru","Yardımla doğru","Yanlış","Boş","Puan (100)","Süre (sn)","Yorum"]];
    filtreli().forEach(function(s){L.push([uno(h.id),h.rumuz,tarih(s.tarih,true),etkAd(s.etkinlik),A.LVAD[s.seviye],s.madde,s.d,s.e,s.y,s.yy,puan(s)==null?"":puan(s),s.sure_sn||"",s.yorum||""]);});
    indir("afaziterapi_"+uno(h.id)+"_"+new Date().toISOString().slice(0,10)+".csv",L);}
};
function yorumKaydet(sid,metin){
  api("PATCH","/api/hastalar?id="+P.secili.uye.id,{islem:"yorum",sonuc:sid,yorum:metin}).then(function(j){
    if(j.hata)P.hata=j.hata;else{P.secili.sonuc.forEach(function(s){if(s.id===sid)s.yorum=metin.trim()||null;});P.hata="";P.mesaj=metin.trim()?"Yorum kaydedildi; üye kendi sayfasında görecek.":"Yorum silindi.";}A.render();});
}
function girisTamam(){   /* giriş ya da kayıt başarılı: rolü yükle ve uygun ekrana git */
  return Promise.all([api("GET","/api/terapist"),uyeGetir()]).then(function(r){P.t=r[0].terapist||null;temizle();
    if(P.t) return uyelerGetir().then(function(){A.go("uyeler");});
    A.go("testler");});
}

document.addEventListener("submit",function(ev){
  var f=ev.target; if(!f||!f.id) return; ev.preventDefault(); P.hata="";P.mesaj=""; sakla(f);
  var bitti=function(j,ok){if(j.hata){P.hata=j.hata;A.render();return;}ok(j);};
  if(f.id==="gform"){
    var k=String(val("g_k")).trim(), s=val("g_s");
    if(!k||!s){P.hata="Kullanıcı adınızı (ya da e-postanızı) ve şifrenizi yazın.";A.render();return;}
    (k.indexOf("@")>=0?api("POST","/api/terapist",{islem:"giris",eposta:k,sifre:s}):api("POST","/api/hasta",{islem:"giris",kullanici:k,sifre:s})).then(function(j){bitti(j,girisTamam);});
  } else if(f.id==="ukform"){
    api("POST","/api/hasta",{islem:"kayit",kullanici:val("u_k"),sifre:val("u_s"),terapistKodu:val("u_t"),riza:val("u_ok")}).then(function(j){bitti(j,function(){girisTamam();});});
  } else if(f.id==="tkform"){
    api("POST","/api/terapist",{islem:"kayit",ad:val("t_ad"),eposta:val("t_ep"),sifre:val("t_si"),kayitKodu:val("t_kk"),kosullar:val("t_ok")}).then(function(j){bitti(j,girisTamam);});
  } else if(f.id==="bform"){
    api("POST","/api/hasta",{islem:"bagla",terapistKodu:val("b_k"),riza:val("b_ok")}).then(function(j){bitti(j,function(){uyeGetir().then(function(){temizle();P.mesaj="Terapistinize bağlandınız: "+j.terapist+".";A.render();});});});
  } else if(f.id==="usform"||f.id==="tsform"){
    api("POST",f.id==="usform"?"/api/hasta":"/api/terapist",{islem:"sifre",sifre:val("s_e"),yeni:val("s_y")}).then(function(j){bitti(j,function(){P.mesaj="Şifreniz değiştirildi.";A.render();});});
  } else if(f.id==="udform"||f.id==="tdform"){
    api("POST",f.id==="udform"?"/api/hasta":"/api/terapist",{islem:"hesapSil",sifre:val("d_s")}).then(function(j){bitti(j,function(){P.t=null;P.uye=null;P.atama=[];P.gecmis=[];P.onay=null;temizle();A.go("testler");});});
  } else if(f.id==="nform"){
    api("PATCH","/api/hastalar?id="+P.secili.uye.id,{yas:val("n_y"),afazi:val("n_a"),notlar:val("n_n")}).then(function(j){bitti(j,function(){var h=P.secili.uye;h.yas=val("n_y")||null;h.afazi=val("n_a");h.notlar=val("n_n");F={};P.mesaj="Kaydedildi.";A.render();});});
  } else if(f.id==="yform"){
    yorumKaydet(parseInt(f.getAttribute("data-sid"),10),String(val("y_m")));
  }
});
document.addEventListener("input",function(ev){var t=ev.target;if(t&&t.id==="ara"){P.ara=t.value;var pos=t.selectionStart;A.render();var n=document.getElementById("ara");if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}}});
document.addEventListener("change",function(ev){var t=ev.target;if(!t||!t.getAttribute)return;
  if(t.getAttribute("data-ch")==="etkFiltre"){P.etkFiltre=t.value;A.render();}
  if(t.getAttribute("data-et")){var r=t.parentNode;while(r&&!(r.className&&/\barow\b/.test(r.className)))r=r.parentNode;if(r)r.className="arow"+(t.checked?" on":"");}});
document.addEventListener("keydown",function(ev){var t=ev.target;if((ev.key==="Enter"||ev.key===" ")&&t&&t.className&&/\bsrow\b/.test(t.className)){ev.preventDefault();t.click();}});

window.AfaziPanel={
  rol:rol,
  ad:function(){return P.uye?P.uye.kullanici:P.t?P.t.ad:"";},
  terapistMi:function(){return !!P.t;},
  odevler:odevler,
  bitisNotu:bitisNotu,
  /* Üyenin biten (ya da yarıda bırakılan) çalışmasını kaydeder */
  sonucGonder:function(v){
    var once=P.gecmis.filter(function(s){return s.etkinlik===v.etkinlik&&s.seviye===v.seviye;})[0];
    P.onceki=once?puan(once):null; var bek=(v.d+v.e+v.y+v.yy)*2; P.sonPuan=bek?Math.round(100*(v.d*2+v.e)/bek):null;
    v.islem="sonuc"; P.kayit="bekliyor";
    P.bekleyen=api("POST","/api/hasta",v).then(function(j){P.kayit=j.hata?"hata":"tamam";if(A.S.view==="bitis")A.render();return uyeGetir();});
    return P.bekleyen;
  },
  baslat:function(){
    A=window.AfaziApp;
    var V=A.VIEWS; V.giris=vGiris; V.sayfam=vSayfam; V.uyeler=vUyeler; V.uye=vUye; V.thesap=vTHesap;
    Object.keys(ACT).forEach(function(k){A.ACT[k]=ACT[k];});
    A.render();
    Promise.all([api("GET","/api/terapist"),api("GET","/api/hasta")]).then(function(r){
      var t=r[0],u=r[1];
      A.S.api=!t.hata&&!u.hata;
      if(!A.S.api){A.render();return;}
      P.t=t.terapist||null; P.kayitKoduGerekli=!!t.kayitKoduGerekli; P.uye=P.t?null:(u.uye||null); P.atama=u.atama||[]; P.gecmis=u.gecmis||[];
      if(A.S.view!=="testler"){A.render();return;}          // kullanıcı bu arada bir çalışma açtıysa yerinden etme
      if(P.t) ACT.uyeler(); else A.render();
    });
  }
};
})();
