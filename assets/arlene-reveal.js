/* Arlene reveal: shared, light scroll movement for the homepage sections below the ritual. No dependencies.
   [data-reveal]   fades and rises into place once, when it comes into view ([data-reveal="write"] draws across instead)
   [data-parallax] an image that eases slowly as its section passes through the screen
   [data-petals]   a few blossom petals drifting down, running only while on screen */
(function () {
  if (window.arleneReveal) return;
  window.arleneReveal = true;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('reveal-on');

  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });

  let images = [];
  // signatures wait until they are well up the screen, so the reader sees them being written
  const late = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); late.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -30% 0px' });

  const scan = () => {
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => (el.dataset.reveal === 'write' ? late : seen).observe(el));
    images = still ? [] : [...document.querySelectorAll('[data-parallax]')];
  };

  // the image drifts up a little and settles from 106% to 100% as its section crosses the screen
  let ticking = false;
  const move = () => {
    ticking = false;
    const H = innerHeight;
    images.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      const t = Math.min(1, Math.max(0, (H - r.top) / (H + r.height)));
      img.style.transform = `translateY(${((0.5 - t) * 6).toFixed(2)}%) scale(${(1.06 - 0.06 * t).toFixed(4)})`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });

  // Petals: a fixed pattern (the same on every visit) through the open stone, on both sides of the woman, never over the copy.
  // [across on desktop, across on phones, size px, petal, seconds per fall, start offset, opacity, blur]; phones use the first three.
  const PETALS = [[0.37, 0.72, 34, 0, 28, 0, 0.95, 0], [0.06, 0.06, 28, 1, 33, 10, 0.8, 0.8], [0.42, 0.88, 38, 2, 26, 17, 1, 0],
    [0.44, 0, 24, 3, 36, 6, 0.7, 1.2], [0.11, 0, 30, 4, 31, 21, 0.9, 0.4], [0.39, 0, 36, 5, 29, 13, 0.9, 0]];
  const live = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)));
  const petals = () => {
    if (still) return;
    document.querySelectorAll('[data-petals]').forEach((box) => {
      if (!box.childElementCount) {
        const phone = window.matchMedia('(max-width: 700px), (max-width: 1100px) and (orientation: portrait)').matches;
        PETALS.slice(0, phone ? 3 : 6).forEach(([x, xPhone, s, f, d, delay, o, b], i) => {
          const p = document.createElement('i');
          p.className = 'init__petal';
          p.style.cssText = `--x:${((phone ? xPhone : x) * 100).toFixed(1)}%;--s:${phone ? Math.round(s * 0.75) : s}px;--f:${f * 20}%;--d:${d}s;--delay:${-delay}s;--o:${o};--b:${b}px;` +
            `--dx:${30 + i * 10}px;--sway:${i % 2 ? -24 : 26}px;--r:${(i % 2 ? -1 : 1) * (160 + i * 40)}deg`;
          box.appendChild(p);
        });
        live.observe(box);
      }
      box.style.setProperty('--fall', `${box.offsetHeight + 80}px`);
    });
  };
  addEventListener('resize', () => document.querySelectorAll('[data-petals]').forEach((box) => box.style.setProperty('--fall', `${box.offsetHeight + 80}px`)));

  const boot = () => { scan(); move(); petals(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // Shopify theme editor: pick up a section when it is added or edited
  document.addEventListener('shopify:section:load', boot);
})();
