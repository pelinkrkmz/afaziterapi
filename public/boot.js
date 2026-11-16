/* Sayfa açılmazsa boş ekran yerine anlaşılır bir mesaj gösterir. */
(function(){
  function goster(neden){
    var a=document.getElementById("app"); if(!a||a.getAttribute("data-acildi")) return;
    a.innerHTML='<div style="max-width:520px;margin:12vh auto;padding:24px;text-align:center;font-family:system-ui,sans-serif">'+
      '<h1 style="font-size:24px;margin:0 0 10px">AfaziTerapi açılamadı</h1>'+
      '<p style="font-size:17px;color:#475569;margin:0 0 18px">Sayfayı yenileyin. Sorun sürerse tarayıcınızı güncelleyin ya da siteyi Chrome veya Safari ile açın.</p>'+
      '<a href="./" style="display:inline-block;background:#0F766E;color:#fff;font-weight:700;font-size:18px;padding:14px 26px;border-radius:14px;text-decoration:none">Sayfayı yenile</a>'+
      '<p style="font-size:12px;color:#94A3B8;margin-top:18px">'+String(neden||"").replace(/[<>&]/g,"")+'</p></div>';
  }
  window.addEventListener("error",function(e){ if(e&&e.message) goster(e.message+(e.filename?" ("+String(e.filename).split("/").pop()+":"+e.lineno+")":"")); });
  setTimeout(function(){ goster("Zaman aşımı: betikler yüklenemedi."); },12000);
})();
