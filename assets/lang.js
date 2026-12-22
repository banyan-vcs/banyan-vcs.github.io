/* banyan-site language negotiation — shared by every page, no dependencies.
 *
 * Precedence for the initial language:
 *   1. ?lang=zh|en — explicit link intent; remembered, redirected if needed
 *   2. a remembered manual switch (localStorage) — never overridden again
 *   3. browser preferred language — the default (EN) pages redirect to
 *      zh-cn/ when the browser prefers Chinese; localized pages never
 *      bounce a visitor back, so shared zh-cn links keep their intent.
 */
(function () {
  'use strict';

  var KEY = 'banyan-lang';
  var EN_PAGES = { '/': '', '/index.html': '', '/docs.html': 'docs.html' };
  var ZH_PAGES = { '/zh-cn/': '', '/zh-cn/index.html': '', '/zh-cn/docs.html': 'docs.html' };

  function remember(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* private mode */ }
  }
  function choice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  // Manual switches (language links carry data-lang) are remembered wherever
  // they happen, including pages this script does not negotiate.
  document.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('a[data-lang]') : null;
    if (link) remember(link.getAttribute('data-lang'));
  }, false);

  function redirect(toZh, fileName) {
    var params = location.search.replace(/[?&]lang=(?:zh|en)(?=&|$)/gi, '');
    if (params === '?' || params === '&') params = '';
    else if (params.charAt(0) === '&') params = '?' + params.slice(1);
    location.replace((toZh ? '/zh-cn/' : '/') + fileName + params + location.hash);
  }

  var path = location.pathname;
  var explicit = /[?&]lang=(zh|en)(?=&|$)/i.exec(location.search);
  if (explicit) {
    var want = explicit[1].toLowerCase();
    remember(want);
    if (want === 'zh' && path in EN_PAGES) redirect(true, EN_PAGES[path]);
    else if (want === 'en' && path in ZH_PAGES) redirect(false, ZH_PAGES[path]);
    return;
  }

  if (choice()) return;             // the visitor already picked a language
  if (!(path in EN_PAGES)) return;  // localized or unknown pages stay put

  // First visit to a homepage lands on the language-matched evolution intro
  // (splash) instead; returning visitors and manually chosen pages skip it.
  var HOME = { '/': true, '/index.html': true, '/zh-cn/': true, '/zh-cn/index.html': true };
  var introSeen = true;
  try { introSeen = !!localStorage.getItem('banyan.introSeen'); } catch (e) {}

  var langs = navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language || 'en'];
  for (var i = 0; i < langs.length; i++) {
    var tag = String(langs[i]).toLowerCase();
    if (/^zh(-|$)/.test(tag)) {
      if (!introSeen && HOME[path]) {
        try { localStorage.setItem('banyan.introSeen', '1'); } catch (e) {}
        location.replace('/zh-cn/intro.html' + location.hash);
        return;
      }
      redirect(true, EN_PAGES[path]); return;
    }
    if (/^en(-|$)/.test(tag)) {
      if (!introSeen && HOME[path]) {
        try { localStorage.setItem('banyan.introSeen', '1'); } catch (e) {}
        location.replace('/intro.html' + location.hash);
        return;
      }
      return;   // first supported preference wins
    }
  }
})();
