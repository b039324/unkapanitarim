/* Unkapanı Tarım — site etkileşimleri */
(function () {
  "use strict";

  /* ---------- Telif yılı ---------- */
  document.querySelectorAll("[data-yil]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header: kaydırınca koyu zemin ---------- */
  var header = document.getElementById("site-header");
  if (header && !header.classList.contains("site-header--solid")) {
    var headerDurum = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    headerDurum();
    window.addEventListener("scroll", headerDurum, { passive: true });
  }

  /* ---------- Mobil menü ---------- */
  var menuToggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("ana-nav");
  if (menuToggle && nav) {
    var menuyuKapat = function () {
      nav.classList.remove("acik");
      document.body.classList.remove("menu-acik");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Menüyü aç");
    };

    menuToggle.addEventListener("click", function () {
      var acik = nav.classList.toggle("acik");
      document.body.classList.toggle("menu-acik", acik);
      menuToggle.setAttribute("aria-expanded", acik ? "true" : "false");
      menuToggle.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", menuyuKapat);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("acik")) {
        menuyuKapat();
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) menuyuKapat();
    });
  }

  /* ---------- Görünüme girince yumuşak gösterim ---------- */
  var revealler = document.querySelectorAll(".reveal");
  if (revealler.length && "IntersectionObserver" in window) {
    var gozlemci = new IntersectionObserver(
      function (girisler) {
        girisler.forEach(function (giris) {
          if (giris.isIntersecting) {
            giris.target.classList.add("is-in");
            gozlemci.unobserve(giris.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealler.forEach(function (el) {
      gozlemci.observe(el);
    });
  } else {
    revealler.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- Ürün filtreleri (urunler.html) ---------- */
  var grid = document.getElementById("urun-grid");
  var filtreler = document.querySelectorAll(".filtre");
  if (grid && filtreler.length) {
    var urunler = Array.prototype.slice.call(grid.querySelectorAll(".urun"));
    var sonuc = document.getElementById("urun-sonuc");
    var gecerliKategoriler = ["tarim", "hayvancilik", "aricilik", "evcil"];

    // Filtre butonlarındaki ürün sayılarını doldur
    filtreler.forEach(function (btn) {
      var kat = btn.getAttribute("data-filtre");
      var adet = kat === "tumu" ? urunler.length : urunler.filter(function (u) {
        return u.getAttribute("data-kategori") === kat;
      }).length;
      var sayi = btn.querySelector(".filtre__sayi");
      if (sayi) sayi.textContent = "(" + adet + ")";
    });

    var filtrele = function (kat, adreseYaz) {
      if (gecerliKategoriler.indexOf(kat) === -1) kat = "tumu";
      var gorunen = 0;

      filtreler.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filtre") === kat ? "true" : "false");
      });

      urunler.forEach(function (u) {
        var uygun = kat === "tumu" || u.getAttribute("data-kategori") === kat;
        u.hidden = !uygun;
        if (uygun) gorunen++;
      });

      if (sonuc) sonuc.textContent = gorunen + " ürün gösteriliyor.";

      if (adreseYaz) {
        var yeniAdres = kat === "tumu" ? window.location.pathname + window.location.search : "#" + kat;
        history.replaceState(null, "", yeniAdres);
      }
    };

    filtreler.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filtrele(btn.getAttribute("data-filtre"), true);
      });
    });

    var hashKat = window.location.hash.replace("#", "");
    filtrele(gecerliKategoriler.indexOf(hashKat) !== -1 ? hashKat : "tumu", false);

    window.addEventListener("hashchange", function () {
      var yeni = window.location.hash.replace("#", "");
      if (gecerliKategoriler.indexOf(yeni) !== -1) filtrele(yeni, false);
    });
  }

  /* ---------- İletişim formu (iletisim.html) ---------- */
  var form = document.getElementById("iletisim-form");
  if (form) {
    var konuSec = document.getElementById("konu");
    var urlKonu = new URLSearchParams(window.location.search).get("konu");
    if (konuSec && urlKonu) {
      var varMi = Array.prototype.some.call(konuSec.options, function (o) {
        return o.value === urlKonu;
      });
      if (varMi) konuSec.value = urlKonu;
    }

    var alanGecerliMi = function (alan) {
      var deger = alan.value.trim();
      if (alan.id === "ad") return deger.length >= 2;
      if (alan.id === "eposta") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deger);
      if (alan.id === "mesaj") return deger.length >= 5;
      return true;
    };

    var gruplariTemizle = function () {
      form.querySelectorAll(".gecersiz").forEach(function (g) {
        g.classList.remove("gecersiz");
      });
    };

    form.querySelectorAll("input, textarea, select").forEach(function (alan) {
      alan.addEventListener("input", function () {
        var grup = alan.closest(".alan-grup");
        if (grup) grup.classList.remove("gecersiz");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      gruplariTemizle();

      var zorunlular = form.querySelectorAll("[required]");
      var ilkHatali = null;

      zorunlular.forEach(function (alan) {
        if (!alanGecerliMi(alan)) {
          var grup = alan.closest(".alan-grup");
          if (grup) grup.classList.add("gecersiz");
          if (!ilkHatali) ilkHatali = alan;
        }
      });

      if (ilkHatali) {
        ilkHatali.focus();
        return;
      }

      var ad = document.getElementById("ad").value.trim().split(" ")[0];
      var sonucKutu = document.getElementById("form-sonuc");
      sonucKutu.textContent =
        "Teşekkürler " + ad + ", mesajınız alındı. En kısa sürede size dönüş yapacağız.";
      sonucKutu.classList.add("gorunur");
      form.reset();
      if (konuSec) konuSec.value = "genel";
      sonucKutu.focus();
    });
  }

  /* ---------- İş başvuru formu (kariyer.html) ---------- */
  var basvuruForm = document.getElementById("basvuru-form");
  if (basvuruForm) {
    var ozgecmisAlan = document.getElementById("basvuru-ozgecmis");
    var ozgecmisSayac = document.getElementById("ozgecmis-sayac");
    var cinsiyetGrup = document.getElementById("grup-cinsiyet");
    var basvuruSonuc = document.getElementById("basvuru-sonuc");

    var sayaciGuncelle = function () {
      if (!ozgecmisAlan || !ozgecmisSayac) return;
      var uzunluk = ozgecmisAlan.value.trim().length;
      ozgecmisSayac.textContent = uzunluk + " karakter (en az 20 karakter)";
    };

    if (ozgecmisAlan) {
      ozgecmisAlan.addEventListener("input", sayaciGuncelle);
      sayaciGuncelle();
    }

    var basvuruAlaniGecerliMi = function (alan) {
      var deger = (alan.value || "").trim();
      if (alan.id === "basvuru-ad") return deger.length >= 2;
      if (alan.id === "basvuru-yas") {
        var yas = Number(deger);
        return /^\d+$/.test(deger) && yas >= 18 && yas <= 70;
      }
      if (alan.id === "basvuru-telefon") {
        return deger.replace(/\D/g, "").length >= 10;
      }
      if (alan.id === "basvuru-eposta") {
        return deger === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deger);
      }
      if (alan.id === "basvuru-adres") return deger.length >= 5;
      if (alan.id === "basvuru-ogrenim") return deger.length > 0;
      if (alan.id === "basvuru-pozisyon") return deger.length > 0;
      if (alan.id === "basvuru-ozgecmis") return deger.length >= 20;
      if (alan.id === "basvuru-onay") return alan.checked === true;
      return true;
    };

    var basvuruHatalariniTemizle = function () {
      basvuruForm.querySelectorAll(".gecersiz").forEach(function (g) {
        g.classList.remove("gecersiz");
      });
    };

    basvuruForm.querySelectorAll("input, textarea, select").forEach(function (alan) {
      var temizle = function () {
        var grup = alan.closest(".alan-grup");
        if (grup) grup.classList.remove("gecersiz");
      };
      alan.addEventListener("input", temizle);
      alan.addEventListener("change", temizle);
    });

    basvuruForm.addEventListener("submit", function (e) {
      e.preventDefault();
      basvuruHatalariniTemizle();

      var ilkHatali = null;
      var kontrolEdilecekIds = [
        "basvuru-ad",
        "basvuru-yas",
        "basvuru-telefon",
        "basvuru-eposta",
        "basvuru-adres",
        "basvuru-ogrenim",
        "basvuru-pozisyon",
        "basvuru-ozgecmis",
        "basvuru-onay"
      ];

      kontrolEdilecekIds.forEach(function (id) {
        var alan = document.getElementById(id);
        if (!alan) return;
        if (!basvuruAlaniGecerliMi(alan)) {
          var grup = alan.closest(".alan-grup");
          if (grup) grup.classList.add("gecersiz");
          if (!ilkHatali) ilkHatali = alan;
        }
      });

      var seciliCinsiyet = basvuruForm.querySelector('input[name="cinsiyet"]:checked');
      if (!seciliCinsiyet && cinsiyetGrup) {
        cinsiyetGrup.classList.add("gecersiz");
        if (!ilkHatali) {
          ilkHatali = basvuruForm.querySelector('input[name="cinsiyet"]');
        }
      }

      if (ilkHatali) {
        ilkHatali.focus();
        return;
      }

      var adTam = document.getElementById("basvuru-ad").value.trim();
      var ilkAd = adTam.split(/\s+/)[0];
      var yasVal = document.getElementById("basvuru-yas").value.trim();
      var cinsiyetVal = seciliCinsiyet.value;
      var telefonVal = document.getElementById("basvuru-telefon").value.trim();
      var epostaVal = document.getElementById("basvuru-eposta").value.trim() || "Belirtilmedi";
      var adresVal = document.getElementById("basvuru-adres").value.trim();
      var ogrenimVal = document.getElementById("basvuru-ogrenim").value;
      var pozisyonVal = document.getElementById("basvuru-pozisyon").value;
      var calismaVal = document.getElementById("basvuru-calisma").value;
      var deneyimVal = document.getElementById("basvuru-deneyim").value;
      var ehliyetVal = document.getElementById("basvuru-ehliyet").value;
      var baslangicVal = document.getElementById("basvuru-baslangic").value;
      var ozgecmisVal = ozgecmisAlan.value.trim();

      var konu = "İş Başvurusu — " + adTam + " (" + pozisyonVal + ")";
      var govde = [
        "Unkapanı Tarım — İş Başvurusu",
        "",
        "İsim Soyisim: " + adTam,
        "Yaş: " + yasVal,
        "Cinsiyet: " + cinsiyetVal,
        "Telefon: " + telefonVal,
        "E-posta: " + epostaVal,
        "Adres: " + adresVal,
        "Öğrenim Durumu: " + ogrenimVal,
        "Başvurulan Pozisyon: " + pozisyonVal,
        "Çalışma Şekli: " + calismaVal,
        "İş Deneyimi: " + deneyimVal,
        "Sürücü Belgesi: " + ehliyetVal,
        "İşe Başlama Durumu: " + baslangicVal,
        "",
        "Kısa Özgeçmiş:",
        ozgecmisVal
      ].join("\n");

      var mailtoHref =
        "mailto:unkapanitarim@outlook.com?subject=" +
        encodeURIComponent(konu) +
        "&body=" +
        encodeURIComponent(govde);

      if (basvuruSonuc) {
        while (basvuruSonuc.firstChild) {
          basvuruSonuc.removeChild(basvuruSonuc.firstChild);
        }

        var mesajP = document.createElement("p");
        mesajP.textContent =
          "Teşekkürler " + ilkAd + ", başvurunuz hazırlandı. Uygun bir pozisyon açıldığında sizinle iletişime geçeceğiz.";
        basvuruSonuc.appendChild(mesajP);

        var aciklamaP = document.createElement("p");
        aciklamaP.style.marginTop = "8px";
        aciklamaP.textContent =
          "Dilerseniz başvurunuzu doğrudan e-posta programınızla da gönderebilirsiniz:";
        basvuruSonuc.appendChild(aciklamaP);

        var aksiyonDiv = document.createElement("div");
        aksiyonDiv.className = "sonuc-aksiyon";

        var mailLink = document.createElement("a");
        mailLink.className = "btn btn--pine";
        mailLink.setAttribute("href", mailtoHref);
        mailLink.textContent = "E-posta ile gönder";
        aksiyonDiv.appendChild(mailLink);

        basvuruSonuc.appendChild(aksiyonDiv);
        basvuruSonuc.classList.add("gorunur");
      }

      basvuruForm.reset();
      sayaciGuncelle();
      if (basvuruSonuc) basvuruSonuc.focus();
    });
  }
})();
