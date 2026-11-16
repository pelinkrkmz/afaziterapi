/* AfaziTerapi · ADD formu G, H ve I bölümleri ile fotoğraflı eylem verisi */
window.AFAZI = window.AFAZI || {};
AFAZI.form = AFAZI.form || {};

/* G. Dilbilgisi: doğru biçimi seçme. Biçim: "cümle ___ | doğru | yanlış1 | yanlış2 | yanlış3" */
AFAZI.form.dilbilgisi = {
  kolay: [
    "Ben su ___. | içiyorum | içiyorsun | içiyor | içiyoruz","Sen okula ___. | gidiyorsun | gidiyorum | gidiyor | gidiyoruz","Kedi süt ___. | içiyor | içiyorum | içiyorsun | içiyoruz","Biz parka ___. | gidiyoruz | gidiyorum | gidiyor | gidiyorsun","Annem yemek ___. | pişiriyor | pişiriyorum | pişiriyoruz | pişiriyorsun",
    "Ben bir elma ___. | yedim | yedin | yedi | yedik","Dün okula ___. | gittim | gideceğim | gidiyorum | gitmeliyim","Yarın pazara ___. | gideceğim | gittim | gidiyordum | gitmiştim","Kitap masanın ___. | üstünde | üstüne | üstünden | üstü","Ali ___ eve gitti. | okuldan | okulda | okula | okulu",
    "Ben bardağı masaya ___. | koydum | koydun | koydu | koyduk","Bu ___ kalemi. | benim | ben | bana | beni","Çocuklar bahçede ___. | oynuyor | oynuyorum | oynuyorsun | oynuyoruz","Biz dün sinemaya ___. | gittik | gittim | gitti | gittiniz","Kapıyı sen ___ mı? | açtın | açtım | açtı | açtık",
    "Annem ___ çay verdi. | bana | ben | benim | beni","Ekmeği ___ aldım. | fırından | fırında | fırına | fırını","Kedi ___ altında uyuyor. | masanın | masa | masaya | masada","Ben ___ seviyorum. | seni | sen | senin | sana","İki ___ aldım. | elma | elmalar | elmaları | elmaya",
    "Hava çok ___. | soğuk | soğukta | soğuğu | soğuktan","Babam akşam işten ___ geldi. | eve | evde | evi | evin","Bugün ___ gidiyorum. | doktora | doktorda | doktordan | doktoru","Ben ___ yaşındayım. | altmış | altmışı | altmışa | altmıştan","Sen ne ___? | yiyorsun | yiyorum | yiyor | yiyoruz",
    "Biz akşam televizyon ___. | izledik | izledim | izledi | izledin","Kalemi ___ ver. | bana | ben | benim | beni","Köpek ___ kovaladı. | kediyi | kedi | kediye | kedide","Annemle ___ gittik. | çarşıya | çarşıda | çarşıdan | çarşı","Ayşe kitap ___. | okuyor | okuyorum | okuyorsun | okuyoruz"
  ],
  orta: [
    "Yarın hava güzel olursa pikniğe ___. | gideceğiz | gittik | gidiyorduk | gitmiştik","Kardeşim dün akşam bize ___. | geldi | gelecek | geliyor | gelir","Doktor ilaçlarımı düzenli ___ söyledi. | içmemi | içtim | içeceğim | içiyorum","Kahveyi ___ içerim. | şekersiz | şekersize | şekersizden | şekersizi","Kitabı ___ sonra uyudum. | okuduktan | okurken | okumadan | okuyunca",
    "Yemek yerken ağzımız ___ konuşmayız. | doluyken | dolu mu | doluya | doludan","Okula giderken ___ gördüm. | arkadaşımı | arkadaşım | arkadaşıma | arkadaşımda","Evden ___ önce ışıkları kapat. | çıkmadan | çıktıktan | çıkınca | çıkarken","Bu kitabı ___ okudun mu? | daha önce | yarın | gelecek hafta | birazdan","Ben çayı ___ severim. | şekerli | şekerle | şekerden | şekere",
    "Annem ___ hasta olduğu için hastaneye gitti. | babam | babamı | babama | babamın","Telefonu ___ unuttum. | evde | eve | evden | evi","Mektup ___ yazıldı. | Ali tarafından | Ali'yi | Ali'ye | Ali'de","Yağmur ___ için şemsiye aldım. | yağdığı | yağacak | yağıyor | yağdı","Okula ___ yürüyerek gidiyorum. | her gün | dün | yarın | geçen yıl",
    "Akşam yemeğini ___ yedik. | birlikte | birlikteyiz | birlikten | birliğe","Saat yedide ___ olmalıyız. | evde | eve | evden | evi","Kapıyı kim ___? | çaldı | çaldım | çaldık | çaldınız","Sınavda başarılı ___ için çok çalıştı. | olmak | oldu | olacak | oluyor","Lütfen bana ___ bir bardak su verin. | soğuk | soğuğu | soğuktan | soğukta",
    "Dün çok ___ erken yattım. | yorgun olduğum için | yorulacağım için | yorgunum | yoruldum","Bu elbiseyi ___ hediye olarak aldım. | anneme | annemi | annemde | annem","Komşumuz ___ taşındı. | yeni bir eve | yeni bir evde | yeni bir evden | yeni bir evi","Çocuklar parkta ___ oynuyordu. | neşeyle | neşeli | neşeden | neşeye","Otobüs saat beşte ___ hareket etti. | duraktan | durak | durağı | duraklar",
    "Hasta, hastanedeki ___ dinleniyor. | yatağında | yatağa | yataktan | yatağı","Kitabımı ___ verdim. | arkadaşıma | arkadaşım | arkadaşımı | arkadaşımda","Ben ___ daha uzunum. | kardeşimden | kardeşim | kardeşime | kardeşimi","Ayakkabılarını kapının ___ çıkar. | önünde | önü | önler | önleri","Bu sabah ___ kalktım. | erkenden | erken mi | erkenciyim | erkeni"
  ],
  zor: [
    "Eğer ilaçlarını düzenli içseydin, şimdi daha iyi ___. | olurdun | oldun | olacaksın | oluyorsun","Toplantı bitmeden ___ olmaz. | çıkmak | çıktım | çıkıyorum | çıkacak","Mektubu dün yazdım ve postaya ___. | verdim | vermek | veren | verince","Kitabı okumuş ___ için konuyu biliyordu. | olduğu | olacağı | oluyor | olmuş","Doktorun söylediklerini ___ tekrar sordum. | anlamadığım için | anladım | anlayacağım | anlıyorum",
    "Yağmur yağmasaydı maç ___. | oynanacaktı | oynandı | oynanıyor | oynansın","Evden çıkar çıkmaz yağmur ___. | başladı | başlasın | başlamak | başlayan","Bu işi bitirmeden eve ___. | dönmeyeceğim | dönmek | dönen | dönsün mü","Annemin ___ yemeği çok severim. | yaptığı | yaptı | yapacak | yapıyor","Kapıyı ___ kişi postacıydı. | çalan | çaldı | çalacak | çalıyor",
    "Ali yalan ___, doğruyu söyledi. | söylemedi | söyledi | söylesin | söyleyen","Yarın gelmeyeceğini ___ söyledin? | neden | nereye | ne zaman ki | kimin","Hem çalıştı ___ başarılı oldu. | hem de | ama | ya da | ne de","Ne çay ___ kahve içti. | ne de | hem de | ya da | ama","Ya bugün ___ yarın gideceğiz. | ya | hem | ne | de",
    "Dün akşam ___ filmi izledim. | önerdiğin | önerdin | önereceksin | öneriyorsun","Doktor hastaya ilacını ___. | verdi | verildi | verilmek | verilen","Saçımı berbere ___. | kestirdim | kestim | kesildim | kesiyorum","Bu kitap çok kolay ___. | okunuyor | okuyor | okutuyor | okunduruyor","Sabah erkenden ___ için saati kurdum. | uyanabilmek | uyandım | uyanacağım | uyanıyorum",
    "Ödevini ___ televizyon izleyemezsin. | bitirmeden | bitirdikten | bitirince | bitirirken","Bütün gün yürüdüğümüz ___ ayaklarımız ağrıdı. | için | gibi | kadar | ile","Sana söylediklerimi ___ unutma. | sakın | asla mı | belki | hiç mi","Keşke daha erken ___. | gelseydin | gelirsin | geldin | geleceksin","Gözlüğünü takmadan gazeteyi ___. | okuyamaz | okuyan | okumak | okuması",
    "Kendi işini ___ yapan insan başarılı olur. | kendisi | kendine | kendini | kendinden","Bize gelecek olan misafirler ___. | yola çıkmış | yola çıkacak mı | yola çıktım | yola çıkalım","Hastaneye ___ önce randevu aldım. | gitmeden | gittikten | giderken | gidince","Çok çalıştığı ___ sınavı kazanamadı. | hâlde | için | gibi | kadar","Ona bir daha ___ söz verdi. | geç kalmayacağına | geç kaldı | geç kalacak | geç kalıyor"
  ]
};

/* H.a Spontane yazma. Biçim: yönerge */
AFAZI.form.spontaneYazma = {
  kolay: ["Adınızı yazın.","Soyadınızı yazın.","Bugünün gününü yazın.","Bir meyve adı yazın.","Bir renk adı yazın.","Bir hayvan adı yazın.","Annenizin adını yazın.","Yaşadığınız şehri yazın.","Bir sayı yazın.","En sevdiğiniz yemeği yazın.",
    "Bir içecek adı yazın.","Bir eşya adı yazın.","Bir giysi adı yazın.","Doğduğunuz şehri yazın.","Bir çiçek adı yazın.","Bir meslek adı yazın.","Bir taşıt adı yazın.","Bugün ne içtiğinizi yazın.","Bir kişinin adını yazın.","İçinde bulunduğumuz ayı yazın.",
    "Bir sebze adı yazın.","Bir mevsim adı yazın.","Bir vücut bölümü yazın.","Bir ülke adı yazın.","Mutfakta kullanılan bir eşya yazın.","Bir kuş adı yazın.","Bir tatlı adı yazın.","En sevdiğiniz rengi yazın.","Bir oyuncak adı yazın.","Evinizdeki bir eşyayı yazın."],
  orta: ["Bugün kahvaltıda ne yediğinizi yazın.","Adresinizi yazın.","Bugün havanın nasıl olduğunu yazın.","Ailenizden üç kişinin adını yazın.","Alışveriş listesine üç şey yazın.","Kendinizi bir cümleyle tanıtın.","Evinizde kimlerle yaşadığınızı yazın.","En sevdiğiniz yemeği ve nedenini yazın.","Bir arkadaşınıza kısa bir not yazın.","Bugünün tarihini yazın.",
    "Telefonda biri sizi ararsa ne dersiniz, yazın.","Mesleğinizi yazın.","Hafta sonu ne yaptığınızı bir cümleyle yazın.","Bir hayvanı bir cümleyle anlatın.","Odanızda neler olduğunu yazın.","Sabah kaçta kalktığınızı yazın.","Bir bayram dileği yazın.","Yağmurlu bir günü bir cümleyle anlatın.","Bir doğum günü kartına iki kelime yazın.","Eczaneden ne almanız gerektiğini yazın.",
    "Buraya nasıl geldiğinizi yazın.","Bir komşunuza teşekkür notu yazın.","Bugün ne giydiğinizi yazın.","Sevdiğiniz bir şarkının adını yazın.","Hangi takımı tuttuğunuzu yazın.","Akşam ne yiyeceğinizi yazın.","Bir çocuğa iyi dilekler yazın.","En sevdiğiniz mevsimi ve nedenini yazın.","Kızınıza ya da oğlunuza kısa bir mesaj yazın.","Bir gününüzü iki kelimeyle anlatın."],
  zor: ["Bir gününüzü üç cümleyle anlatın.","Çocukluğunuzdan bir anıyı iki cümleyle yazın.","Bir yemeğin nasıl yapıldığını adım adım yazın.","Bir arkadaşınıza davet mektubu yazın.","Evinizi üç cümleyle anlatın.","Gittiğiniz en güzel yeri anlatın.","Doktorunuza sağlık durumunuzu anlatan birkaç cümle yazın.","Bir bayram gününü anlatın.","Gelecek hafta için bir plan yazın.","Mesleğinizi iki cümleyle anlatın.",
    "Bir atasözü yazın ve anlamını açıklayın.","Bir torununuza öğüt yazın.","Bir kayıp ilanı yazın.","Mahallenizi anlatan üç cümle yazın.","Sevdiğiniz bir filmi kısaca anlatın.","Bir dostunuza özlemle bir mektup yazın.","Hastalığınızdan sonra neleri değiştirdiğinizi yazın.","Bir yolculuğunuzu anlatın.","Belediyeye bir dilek ya da şikâyet yazın.","Kış mevsimini üç cümleyle anlatın.",
    "Bir düğün davetiyesi yazın.","Ailenizi anlatan üç cümle yazın.","Bir kitabın ya da dizinin konusunu yazın.","Sabah rutininizi sırasıyla yazın.","Bir pazar gününü nasıl geçirdiğinizi yazın.","Bir komşunuza yardım ettiğiniz bir günü anlatın.","Gençlere bir tavsiye yazın.","Bir alışveriş listesi hazırlayın ve neden aldığınızı yazın.","İyileşince yapmak istediklerinizi yazın.","En mutlu olduğunuz günü anlatın."]
};

/* H.b Dikte yoluyla harf / rakam yazma */
AFAZI.form.dikteHarf = {
  kolay: "A, E, O, B, K, M, S, T, L, N, D, R, Y, Ç, Ş, Ü, Ö, İ, U, P, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0",
  orta: "Ğ, J, V, Z, F, H, G, C, I, 10, 12, 15, 20, 25, 30, 38, 41, 47, 56, 63, 72, 84, 90, 99, AB, KE, MO, SU, TI, ÇA",
  zor: "100, 125, 248, 307, 450, 512, 699, 780, 901, 1000, 1453, 1923, 2026, 3500, 4812, 7040, 9999, 12, 21, 102, 120, 201, KAR, EVE, TÜL, ŞAL, GÖL, İPEK, ÜÇGEN, AĞAÇ"
};

/* H.c Dikte yoluyla sözcük yazma */
AFAZI.form.dikteSozcuk = {
  kolay: "el, su, ev, at, ay, top, bal, süt, çay, yol, kuş, kar, dağ, taş, göl, kedi, masa, elma, anne, baba, kapı, saat, oda, ana, gül, yaz, kış, bir, iki, üç",
  orta: "ekmek, kitap, kalem, okul, araba, deniz, çiçek, bardak, peynir, zeytin, simit, çorba, pilav, bahçe, terlik, kazak, gözlük, mektup, durak, çanta, defter, sabun, havlu, tarak, şeker, limon, kiraz, armut, kahve, ayran",
  zor: "pencere, sandalye, öğretmen, telefon, şemsiye, portakal, domates, yumurta, arkadaş, hastane, otobüs, buzdolabı, televizyon, ayakkabı, bilgisayar, kütüphane, eczane, postane, salatalık, kaplumbağa, helikopter, gökkuşağı, mercimek, çaydanlık, gazeteci, hemşire, berber, tencere, anahtar, cüzdan"
};

/* H.d Bakarak yazma */
AFAZI.form.bakarak = {
  kolay: ["el","su","ev","top","kedi","masa","elma","anne","baba","kapı","çay","süt","bal","yol","göz","kuş","saat","kalem","kitap","ekmek","okul","araba","çiçek","deniz","peynir","bardak","yatak","sabun","güneş","limon"],
  orta: ["sıcak çay","kırmızı elma","büyük ev","mavi deniz","küçük kedi","taze ekmek","yeni ayakkabı","güzel çiçek","sarı güneş","beyaz kar","Annem geldi.","Kapıyı aç.","Hava güzel.","Çay demlendi.","Kedi uyuyor.","Saat kaç?","Ekmek aldım.","Yemek hazır.","Kar yağıyor.","Su iç.","Hoş geldiniz.","Kitap okuyorum.","Eve gidiyorum.","Kapı kapalı.","Elimi yıkadım.","Telefon çalıyor.","Pencereyi kapat.","Bugün pazartesi.","Çok teşekkürler.","Güle güle git."],
  zor: ["Bugün hava çok güzel.","Annem pazardan sebze aldı.","Yarın hastaneye gideceğiz.","Kahvaltıda peynir ve zeytin yedim.","Akşam birlikte çay içtik.","Kardeşim okuldan geç geldi.","Doktor ilaçlarımı içmemi söyledi.","Komşumuz bize börek getirdi.","Otobüs durakta bekliyor.","Telefonumu evde unuttum.",
    "Çocuklar bahçede top oynuyor.","Kış gelmeden mont almalıyım.","Mektubu postaneye götürdüm.","Bayramda büyüklerimizi ziyaret ettik.","Pencereyi açınca serin bir rüzgâr girdi.","Damlaya damlaya göl olur.","Ağaç yaşken eğilir.","Pazartesi günü randevum var.","Torunum bana kitap okudu.","Çarşıdan iki kilo elma aldım.",
    "Elektrikler kesilince mum yaktık.","Sabah erkenden yürüyüşe çıktım.","Kitabı bitirince kütüphaneye verdim.","Kırk yıllık dostumla karşılaştım.","Yağmur yağınca şemsiyemi açtım.","Bir elin nesi var, iki elin sesi var.","Hafta sonu köye gideceğiz.","Ninem bize kazak ördü.","Ekmeği fırından sıcak aldım.","Sakla samanı, gelir zamanı."]
};

/* I. Resimli anlatım. Biçim: "foto adı | yönerge". Fotoğraflar foto/sahneler/ klasöründedir. */
AFAZI.form.resimliSahne = {
  kolay: [
    "mutfakta-yemek | Bu resimde ne oluyor? Gördüklerinizi anlatın.","parkta-cocuklar | Bu resimde ne oluyor? Gördüklerinizi anlatın.","sahil | Bu resimde neler görüyorsunuz?","pazar-yeri | Bu resimde neler görüyorsunuz?","aile-sofrasi | Bu resimde kimler var, ne yapıyorlar?",
    "otobus-duragi | Bu resimde ne oluyor?","sinif | Bu resimde neler görüyorsunuz?","bahce | Bu resimde ne oluyor?","dogum-gunu | Bu resimde ne kutlanıyor? Anlatın.","kar-manzarasi | Bu resimde neler görüyorsunuz?",
    "kahvalti-sofrasi | Bu resimde neler görüyorsunuz?","cay-bahcesi | Bu resimde ne oluyor?","kedi-ve-cocuk | Bu resimde ne oluyor?","manav | Bu resimde neler görüyorsunuz?","firin | Bu resimde ne oluyor?",
    "oyun-parki | Bu resimde çocuklar ne yapıyor?","mutfakta-bulasik | Bu resimde ne oluyor?","salon | Bu resimde neler görüyorsunuz?","balkon | Bu resimde neler görüyorsunuz?","deniz-kenari-yuruyus | Bu resimde ne oluyor?",
    "ciftlik | Bu resimde neler görüyorsunuz?","kutuphane | Bu resimde ne oluyor?","camasir-asma | Bu resimde ne oluyor?","cicek-sulama | Bu resimde ne oluyor?","araba-yikama | Bu resimde ne oluyor?",
    "top-oynayan-cocuklar | Bu resimde ne oluyor?","yatak-odasi | Bu resimde neler görüyorsunuz?","lokanta | Bu resimde ne oluyor?","okul-bahcesi | Bu resimde ne oluyor?","orman-yuruyusu | Bu resimde neler görüyorsunuz?"
  ],
  orta: [
    "doktor-muayene | Bu resimde ne oluyor? Kimler var, ne yapıyorlar?","market-kasasi | Bu resimde ne oluyor? Anlatın.","berber-dukkani | Bu resimde ne oluyor? Anlatın.","tren-istasyonu | Bu resimde neler oluyor?","piknik | Bu resimde ne yapıyorlar? Anlatın.",
    "kahvehane | Bu resimde ne oluyor? Anlatın.","balikci-limani | Bu resimde neler görüyorsunuz? Anlatın.","fırın | Bu resimde ne oluyor? Anlatın.","cay-bahcesi | Bu resimde ne oluyor? Anlatın.","tarla-hasat | Bu resimde ne yapılıyor? Anlatın.",
    "eczane | Bu resimde ne oluyor? Kimler var, ne yapıyorlar?","postane | Bu resimde ne oluyor? Anlatın.","banka-sirasi | Bu resimde insanlar ne yapıyor? Anlatın.","terzi | Bu resimde ne oluyor? Anlatın.","dis-hekimi | Bu resimde ne oluyor? Kimler var?",
    "kuafor | Bu resimde ne oluyor? Anlatın.","otobus-ici | Bu resimde insanlar ne yapıyor? Anlatın.","benzin-istasyonu | Bu resimde ne oluyor? Anlatın.","insaat | Bu resimde neler oluyor? Anlatın.","cay-toplama | Bu resimde ne yapılıyor? Anlatın.",
    "balik-tutma | Bu resimde ne yapıyorlar? Anlatın.","mangal | Bu resimde ne yapıyorlar? Anlatın.","hali-yikama | Bu resimde ne yapılıyor? Anlatın.","veteriner | Bu resimde ne oluyor? Kimler var?","spor-salonu | Bu resimde insanlar ne yapıyor? Anlatın.",
    "sinema | Bu resimde ne oluyor? Anlatın.","kitapci | Bu resimde ne oluyor? Anlatın.","oto-tamirci | Bu resimde ne yapılıyor? Anlatın.","hasat | Bu resimde ne yapılıyor? Anlatın.","misafir-agirlama | Bu resimde ne oluyor? Kimler var, ne yapıyorlar?"
  ],
  zor: [
    "dugun | Bu resimde ne oluyor? Önce ve sonra neler olmuş olabilir?","bayram-ziyareti | Bu resimde ne oluyor? Kimler, neden bir araya gelmiş olabilir?","hastane-bekleme | Bu resimde insanlar ne hissediyor olabilir? Anlatın.","trafik | Bu resimde ne oluyor? Sorun ne olabilir?","yangin-itfaiye | Bu resimde ne oluyor? Sonra ne olabilir?",
    "havalimani | Bu resimde insanlar nereye gidiyor olabilir? Anlatın.","tasinma | Bu resimde ne oluyor? Anlatın.","yagmurda-sokak | Bu resimde ne oluyor? İnsanlar ne yapıyor?","futbol-maci | Bu resimde ne oluyor? Kim kazanıyor olabilir?","sinif-sinav | Bu resimde ne oluyor? Öğrenciler ne hissediyor olabilir?",
    "mezuniyet | Bu resimde ne kutlanıyor? İnsanlar ne hissediyor olabilir?","ambulans | Bu resimde ne oluyor? Önce ne olmuş olabilir?","sel | Bu resimde ne olmuş? İnsanlar ne yapmalı?","kayip-cocuk | Bu resimde ne oluyor? Sonra ne olabilir?","vedalasma | Bu resimde ne oluyor? İnsanlar ne hissediyor olabilir?",
    "kavusma | Bu resimde ne oluyor? Önce ne olmuş olabilir?","tartisma | Bu resimde ne oluyor? Sorun ne olabilir?","surpriz-parti | Bu resimde ne oluyor? Kişi ne hissediyor olabilir?","kaza | Bu resimde ne olmuş? Sonra ne yapılmalı?","elektrik-kesintisi | Bu resimde ne olmuş? İnsanlar ne yapıyor?",
    "gec-kalan-yolcu | Bu resimde ne oluyor? Sonra ne olabilir?","kirilan-vazo | Bu resimde ne olmuş? Kim, ne hissediyor olabilir?","is-gorusmesi | Bu resimde ne oluyor? Kişi ne hissediyor olabilir?","nisan-toreni | Bu resimde ne oluyor? Kimler, neden bir araya gelmiş?","oy-verme | Bu resimde insanlar ne yapıyor? Neden?",
    "kan-bagisi | Bu resimde ne yapılıyor? Neden önemli olabilir?","yasli-ziyareti | Bu resimde ne oluyor? İnsanlar ne hissediyor olabilir?","kar-yuzunden-kapanan-yol | Bu resimde sorun ne? Ne yapılabilir?","pazarlik | Bu resimde ne oluyor? İki kişi ne konuşuyor olabilir?","ilk-okul-gunu | Bu resimde ne oluyor? Çocuk ne hissediyor olabilir?"
  ]
};

/* D.b Eylem / fiil adlandırma. Fiil mastar hâlinde yazılır; fotoğraflar foto/eylemler/ klasöründedir. */
AFAZI.form.eylem = {
  kolay: "koşmak, yürümek, oturmak, uyumak, yemek yemek, su içmek, kitap okumak, yazı yazmak, gülmek, ağlamak, şarkı söylemek, dans etmek, yüzmek, araba sürmek, yemek pişirmek, diş fırçalamak, saç taramak, top oynamak, resim çizmek, telefonla konuşmak, el sallamak, alkışlamak, zıplamak, esnemek, sarılmak, bisiklete binmek, yatmak, ayakta durmak, uyanmak, düşünmek",
  orta: "merdiven çıkmak, merdiven inmek, bulaşık yıkamak, çamaşır asmak, kapı açmak, kapı kapatmak, süpürmek, ütü yapmak, çiçek sulamak, ekmek kesmek, sebze doğramak, hamur yoğurmak, balık tutmak, fotoğraf çekmek, kapı çalmak, ip atlamak, ağaca tırmanmak, köpek gezdirmek, televizyon izlemek, bilgisayar kullanmak, ayakkabı bağlamak, el yıkamak, yüz yıkamak, tıraş olmak, örgü örmek, dikiş dikmek, şemsiye açmak, top atmak, müzik dinlemek, çay koymak",
  zor: "ders anlatmak, hasta muayene etmek, sofra kurmak, el sıkışmak, hediye vermek, sırada beklemek, ödeme yapmak, saç kesmek, kutu taşımak, bebek beslemek, ağaç dikmek, araba yıkamak, duvar boyamak, kar küremek, voleybol oynamak, satranç oynamak, tavla oynamak, tamir etmek, aşı yapmak, tansiyon ölçmek, sınava girmek, otobüse binmek, karşıdan karşıya geçmek, piknik yapmak, alışveriş yapmak, masal anlatmak, yardım etmek, toplantı yapmak, odun kesmek, halı silkelemek"
};
