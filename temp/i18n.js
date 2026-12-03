/*
 * Shared language-switching engine for the iminq marketing site.
 * Loaded on every page after i18n-data.js. Reads window.IMINQ_I18N
 * (built by i18n-data.js) and swaps [data-i18n="dot.path.key"] element
 * text based on the active language, persisted in localStorage.
 */
(function () {
  var STORAGE_KEY = 'iminq_lang';
  var DEFAULT_LANG = 'en';

  function lookup(dict, path) {
    var parts = path.split('.');
    var node = dict;
    for (var i = 0; i < parts.length; i++) {
      if (node == null) return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  // Exposed so other page scripts (e.g. contact-form.js) can look up a
  // translated string for text they generate dynamically (status messages,
  // alerts) rather than text that lives in the DOM via [data-i18n].
  // Falls back to English, then to the key itself, so a caller always gets
  // a displayable string even if a translation is missing.
  window.iminqT = function (key) {
    var data = window.IMINQ_I18N || {};
    var dict = data[window.IMINQ_CURRENT_LANG] || {};
    var value = lookup(dict, key);
    if (typeof value === 'string') return value;
    var fallback = lookup(data[DEFAULT_LANG] || {}, key);
    return typeof fallback === 'string' ? fallback : key;
  };

  // Queried once in init() and reused on every language switch — the tagged
  // element set never changes after the page loads (no dynamic DOM mutation
  // on these static pages), so re-walking the whole document on each click
  // would just be repeated work for the same result.
  var i18nNodes = null;
  var langButtons = null;

  function applyLanguage(lang) {
    var data = window.IMINQ_I18N || {};
    var dict = data[lang] || data[DEFAULT_LANG] || {};
    window.IMINQ_CURRENT_LANG = lang;

    for (var i = 0; i < i18nNodes.length; i++) {
      var el = i18nNodes[i];
      var key = el.getAttribute('data-i18n');
      var value = lookup(dict, key);
      if (typeof value === 'string') {
        el.textContent = value;
      }
    }

    document.documentElement.lang = lang;

    for (var j = 0; j < langButtons.length; j++) {
      var btn = langButtons[j];
      var isActive = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Private browsing / storage disabled — language just won't persist across visits.
    }
  }

  function getSavedLanguage() {
    try {
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function initNavToggle() {
    var nav = document.querySelector('nav');
    var list = nav && nav.querySelector('ul');
    if (!nav || !list) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', window.iminqT ? window.iminqT('common.navMenu') : 'Menu');
    btn.textContent = '\u2630';
    nav.appendChild(btn);
    function setOpen(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? '\u2715' : '\u2630';
    }
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    list.addEventListener('click', function (evt) { if (evt.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (evt) { if (evt.key === 'Escape') setOpen(false); });
  }

  function init() {
    i18nNodes = document.querySelectorAll('[data-i18n]');
    langButtons = document.querySelectorAll('.lang-btn');

    applyLanguage(getSavedLanguage());
    initNavToggle();
    document.querySelectorAll('.nav-toggle').forEach(function (b) { b.setAttribute('aria-label', window.iminqT('common.navMenu')); });

    for (var i = 0; i < langButtons.length; i++) {
      langButtons[i].addEventListener('click', function (evt) {
        applyLanguage(evt.currentTarget.getAttribute('data-lang'));
        document.querySelectorAll('.nav-toggle').forEach(function (b) { b.setAttribute('aria-label', window.iminqT('common.navMenu')); });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
