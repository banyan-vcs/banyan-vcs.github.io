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

  // 每个新会话默认先看演进开屏（主页落地）；进入介绍首页后本会话不再弹回。
  // 拦截必须在 EN_PAGES 早退之前——zh-cn/ 主页不在 EN_PAGES 里，放后面永远够不着。
  var HOME = { '/': true, '/index.html': true, '/zh-cn/': true, '/zh-cn/index.html': true };
  var introSeen = true;
  try { introSeen = !!sessionStorage.getItem('banyan.intro'); } catch (e) {}
  if (!introSeen && HOME[path]) {
    try { sessionStorage.setItem('banyan.intro', '1'); } catch (e) {}
    // 开屏语言走同一套协商：?lang= > 记住的选择 > 浏览器语言
    var wantZh = path.indexOf('/zh-cn') === 0;
    var explicit = /[?&]lang=(zh|en)(?=&|$)/i.exec(location.search);
    if (explicit) {
      wantZh = explicit[1].toLowerCase() === 'zh';
      remember(wantZh ? 'zh' : 'en');
    } else {
      var picked = choice();
      if (picked) wantZh = picked === 'zh';
      else {
        var langs0 = navigator.languages && navigator.languages.length
          ? navigator.languages : [navigator.language || 'en'];
        wantZh = false;
        for (var i0 = 0; i0 < langs0.length; i0++) {
          var tag0 = String(langs0[i0]).toLowerCase();
          if (/^zh(-|$)/.test(tag0)) { wantZh = true; break; }
          if (/^en(-|$)/.test(tag0)) { wantZh = false; break; }
        }
      }
    }
    location.replace((wantZh ? '/zh-cn/' : '/') + 'intro.html' + location.hash);
    return;
  }

  if (choice()) return;             // the visitor already picked a language
  if (!(path in EN_PAGES)) return;  // localized or unknown pages stay put

  var langs = navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language || 'en'];
  for (var i = 0; i < langs.length; i++) {
    var tag = String(langs[i]).toLowerCase();
    if (/^zh(-|$)/.test(tag)) { redirect(true, EN_PAGES[path]); return; }
    if (/^en(-|$)/.test(tag)) return;   // first supported preference wins
  }
})();
