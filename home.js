/* ============================================================
   FOR TWO — home.js (トップページ専用)
   出現は短いフェードだけ。パララックス・進捗バー・浮上は
   2026-12-22 の見直しで外した。ブログ記事ページでは読み込まれない。
   ============================================================ */

'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- スクロール出現（フェードのみ） ---------- */
(() => {
  const observed = [];
  document.querySelectorAll('.voice-card, .dt-item, .overview-item, .blog-teaser-item')
    .forEach(el => { el.classList.add('anim'); observed.push(el); });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    observed.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  observed.forEach(el => io.observe(el));
})();
