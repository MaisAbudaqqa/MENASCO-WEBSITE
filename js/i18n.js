// MENASCO — EN / AR language toggle
// Relies on MENASCO_I18N (js/i18n-data.js) loaded before this file.
(function () {
  var STORAGE_KEY = 'menasco_lang';

  function currentLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    return saved === 'ar' ? 'ar' : 'en';
  }

  function applyLang(lang) {
    lang = lang === 'ar' ? 'ar' : 'en';
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    if (typeof MENASCO_I18N !== 'undefined') {
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var entry = MENASCO_I18N[el.getAttribute('data-i18n')];
        if (entry && entry[lang]) el.textContent = entry[lang];
      });
    }

    document.querySelectorAll('[data-lang-label]').forEach(function (btn) {
      btn.textContent = lang === 'ar' ? 'English' : 'العربية';
    });

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  function toggleLang() {
    applyLang(currentLang() === 'ar' ? 'en' : 'ar');
  }

  window.MenascoSetLang = applyLang;
  window.MenascoToggleLang = toggleLang;

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(currentLang());
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.addEventListener('click', toggleLang);
    });
  });
})();
