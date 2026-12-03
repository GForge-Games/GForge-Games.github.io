// ===== Przełączanie języka (EN / PL) =====
// Kolejność wyboru języka:
// 1) końcówka adresu #pl lub #en  2) wybór zapamiętany z przełącznika
// 3) język przeglądarki  4) angielski
(function () {
  var SUPPORTED = ['en', 'pl'];
  var DEFAULT = 'en';

  function detect() {
    var h = location.hash.replace('#', '');
    if (SUPPORTED.indexOf(h) > -1) return h;
    try {
      var saved = localStorage.getItem('lang');
      if (SUPPORTED.indexOf(saved) > -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || '').slice(0, 2).toLowerCase();
    return SUPPORTED.indexOf(nav) > -1 ? nav : DEFAULT;
  }

  function apply(lang) {
    var root = document.documentElement;
    root.lang = lang;
    var title = root.getAttribute('data-title-' + lang);
    if (title) document.title = title;
    document.querySelectorAll('[data-set]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.set === lang);
    });
  }

  window.setLang = function (lang) {
    try { localStorage.setItem('lang', lang); } catch (e) {}
    apply(lang);
  };

  apply(detect()); // od razu, zanim strona się wyświetli — bez "mignięcia" złego języka

  document.addEventListener('DOMContentLoaded', function () {
    apply(document.documentElement.lang);
    document.querySelectorAll('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () { window.setLang(b.dataset.set); });
    });
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });
})();
