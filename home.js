/* ============================================================
   FOR TWO — home.js (トップページ専用の演出)
   スクロールに連動した、静かで上質な出現アニメーション。
   script.js の後に読み込まれる。ブログ記事ページでは読み込まれない。
   ============================================================ */

'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- .fade-in 要素に出現方向のバリエーションを付ける ---------- */
(() => {
  const patterns = {
    '.services-grid': ['rv-up'],
    '.staff-grid':    ['rv-left', 'rv-right'],
    '.faq-grid':      ['rv-up'],
  };
  Object.entries(patterns).forEach(([gridSel, variants]) => {
    document.querySelectorAll(`${gridSel} > *`).forEach((el, i) => {
      if (el.classList.contains('fade-in')) el.classList.add(variants[i % variants.length]);
    });
  });
  // ご利用の流れは1段ずつ左から
  document.querySelectorAll('.flow-item.fade-in').forEach(el => el.classList.add('rv-left'));
})();

/* ---------- 汎用スクロール観測（.anim / 見出しバー） ---------- */
(() => {
  const targets = [
    ['.voice-card', 'anim-u'],
    ['.dt-item', 'anim-l'],
    ['.overview-item', 'anim-u'],
    ['.blog-teaser-item', 'anim-l'],
  ];
  const observed = [];
  targets.forEach(([sel, variant]) => {
    document.querySelectorAll(sel).forEach(el => {
      el.classList.add('anim', variant);
      observed.push(el);
    });
  });
  // 画像の幕開け
  document.querySelectorAll('.about-image-container').forEach(el => {
    el.classList.add('anim-img');
    observed.push(el);
  });
  // 見出し下のアクセントバー
  const titles = Array.from(document.querySelectorAll('.section-title'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    observed.forEach(el => el.classList.add('in'));
    titles.forEach(el => el.classList.add('in'));
    return;
  }

  // 同じ親の中では少しずつ遅らせて連鎖させる
  const delayFor = (el) => {
    const siblings = Array.from(el.parentElement.children).filter(s => s.classList.contains('anim'));
    const idx = siblings.indexOf(el);
    return idx > 0 ? `${Math.min(idx * 0.09, 0.45)}s` : '0s';
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.classList.contains('anim')) el.style.transitionDelay = delayFor(el);
      el.classList.add('in');
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  observed.forEach(el => io.observe(el));
  titles.forEach(el => io.observe(el));
})();

/* ---------- ヒーローの数字カウントアップ ---------- */
(() => {
  document.querySelectorAll('.trust-num').forEach(el => {
    const node = el.childNodes[0];
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const raw = node.textContent.trim();
    if (!/^\d+$/.test(raw)) return; // 「8:30〜21:00」のような表記は対象外
    const target = parseInt(raw, 10);
    if (reduceMotion || target <= 1) return;
    const start = performance.now();
    const dur = 1100;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      node.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
})();

/* ---------- スクロール進捗バー＋ごく subtle なパララックス ---------- */
(() => {
  const bar = document.getElementById('scroll-progress');
  const heroVisual = document.querySelector('.hero-circle-wrap');
  const aboutImg = document.querySelector('.about-img');
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduceMotion) return;
    if (heroVisual && y < window.innerHeight) {
      heroVisual.style.translate = `0 ${(y * 0.05).toFixed(1)}px`;
    }
    if (aboutImg) {
      const r = aboutImg.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        const center = r.top + r.height / 2 - window.innerHeight / 2;
        const offset = Math.max(-16, Math.min(16, -center * 0.045));
        aboutImg.style.transform = `translateY(${offset.toFixed(1)}px) scale(1.14)`;
      }
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
