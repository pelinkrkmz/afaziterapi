/* AfaziTerapi · Resim Adlandırma kelimeleri
 *
 * YENİ KELİME EKLEMEK: kelimeyi ilgili kategorinin kolay / orta / zor satırına virgülle ekleyin.
 * FOTOĞRAF EKLEMEK: dosyayı foto/<kategori id>/kelime-1.jpg olarak koyun ve veri/fotolar.js listesine
 * "<kategori id>/kelime": {n:1} satırını ekleyin (Türkçe harfler sadeleşir: "antep fıstığı" → antep-fistigi).
 * Fotoğrafı olmayan kelimeler etkinlikte gösterilmez; yalnızca kelime listesinde görünür.
 */
window.AFAZI = window.AFAZI || {};
AFAZI.resim = [
  {
    id: "yiyecekler", ad: "Yiyecekler ve İçecekler", kapak: "elma",
    kolay: "elma, armut, muz, portakal, çilek, karpuz, üzüm, domates, salatalık, patates, havuç, biber, soğan, ekmek, peynir, zeytin, yumurta, bal, su, çay, süt, kahve, ayran, pilav, köfte, simit, pasta, dondurma",
    orta: "patlıcan, lahana, sarımsak, mantar, kabak, kavun, kivi, ceviz, mantı, dolma, yaprak sarma, kuru fasulye, menemen, kebap, lahmacun, börek, poğaça, pide, gözleme, mercimek çorbası, baklava, sütlaç, limonata, portakal suyu",
    zor: "avokado, zencefil, ahududu, böğürtlen, antep fıstığı, lahana sarması, karnıyarık, ezogelin çorbası, künefe, şalgam"
  },
  {
    id: "insanlar", ad: "İnsanlar ve Yaş Grupları",
    kolay: "bebek, çocuk, kız çocuk, erkek çocuk, kadın, erkek, anne, baba, dede, nine, aile, arkadaş",
    orta: "genç, yaşlı, abla, ağabey, kardeş, gelin, damat, ikizler, öğrenci, yolcu",
    zor: "hamile kadın, seyirci, kalabalık, çift, turist, sporcu, koşucu, yaya, dansçı, yüzücü"
  },
  {
    id: "ev", ad: "Ev ve Mutfak Eşyaları",
    kolay: "masa, sandalye, koltuk, yatak, yastık, dolap, televizyon, buzdolabı, kaşık, çatal, bıçak, tabak, bardak, kapı, pencere",
    orta: "çamaşır makinesi, fırın, ocak, tencere, tava, çaydanlık, halı, perde, battaniye, lamba, ütü, süpürge, sehpa, raf",
    zor: "bulaşık makinesi, elektrik süpürgesi, avize, kevgir, rende, kepçe, tepsi, cezve, düdüklü tencere, komodin, gardırop"
  },
  {
    id: "meslekler", ad: "Meslekler",
    kolay: "doktor, hemşire, öğretmen, polis, asker, aşçı, şoför, garson, berber, çiftçi",
    orta: "itfaiyeci, fırıncı, kuaför, terzi, pilot, veteriner, diş hekimi, kasap, manav, postacı, ressam, marangoz",
    zor: "eczacı, inşaat işçisi, avukat, hâkim, bahçıvan, elektrikçi, tesisatçı, fotoğrafçı, gazeteci, kaptan, balıkçı, müzisyen"
  },
  {
    id: "kiyafetler", ad: "Kıyafetler ve Aksesuarlar",
    kolay: "gömlek, tişört, pantolon, etek, elbise, kazak, ceket, çorap, ayakkabı, terlik, şapka, çanta",
    orta: "şort, mont, pijama, atkı, eldiven, bere, kemer, kravat, bot, çizme, gözlük, saat",
    zor: "kolye, yüzük, küpe, bilezik, yelek, hırka, eşofman, yağmurluk, başörtüsü, papyon, takım elbise, mayo"
  },
  {
    id: "hayvanlar", ad: "Hayvanlar",
    kolay: "kedi, köpek, kuş, balık, tavşan, at, inek, koyun, tavuk, horoz, ördek, eşek",
    orta: "keçi, aslan, kaplan, fil, zürafa, maymun, ayı, tilki, kaplumbağa, kurbağa, arı, kelebek, yılan",
    zor: "deve, kurt, geyik, sincap, kirpi, leylek, baykuş, kartal, penguen, yunus, timsah, zebra, karınca"
  },
  {
    id: "tasitlar", ad: "Taşıtlar",
    kolay: "araba, otobüs, taksi, kamyon, bisiklet, motosiklet, uçak, tren, gemi, ambulans",
    orta: "minibüs, dolmuş, traktör, metro, tramvay, helikopter, vapur, tekne, kamyonet, itfaiye aracı, polis arabası",
    zor: "çöp kamyonu, vinç, iş makinesi, karavan, teleferik, yelkenli, kayık, denizaltı, sıcak hava balonu, at arabası"
  },
  {
    id: "bakim", ad: "Kişisel Bakım Eşyaları",
    kolay: "diş fırçası, diş macunu, tarak, sabun, şampuan, havlu, ayna, tuvalet kâğıdı, mendil",
    orta: "bornoz, tıraş makinesi, tırnak makası, parfüm, krem, saç kurutma makinesi, saç fırçası, deodorant, pamuk, lif, ıslak mendil",
    zor: "jilet, tıraş köpüğü, cımbız, diş ipi, kolonya, ruj, oje, güneş kremi, kulak çubuğu, saç tokası"
  },
  {
    id: "doga", ad: "Doğa ve Çevre",
    kolay: "ağaç, çiçek, yaprak, güneş, ay, yıldız, bulut, yağmur, kar, deniz, dağ, taş",
    orta: "çimen, orman, gökkuşağı, göl, nehir, şelale, kum, ada, tarla, şimşek, sis, buz",
    zor: "yanardağ, mağara, çöl, uçurum, bataklık, vadi, kayalık, dalga, kumsal, gün batımı, dolunay, kütük"
  },
  {
    id: "nesneler", ad: "Günlük Kullanılan Nesneler",
    kolay: "telefon, anahtar, cüzdan, para, kitap, defter, kalem, makas, şemsiye, kumanda",
    orta: "silgi, gazete, dergi, fener, şarj aleti, kulaklık, bilgisayar, pil, ampul, mum, çakmak, kibrit, takvim",
    zor: "zımba, ataş, cetvel, priz, uzatma kablosu, hesap makinesi, termometre, büyüteç, asma kilit, bant, zarf, kimlik kartı"
  }
];
