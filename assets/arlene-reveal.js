/* Arlene reveal: shared, light scroll movement for the homepage sections below the ritual. No dependencies.
   [data-reveal]   fades and rises into place once, when it comes into view ([data-reveal="write"] draws across instead)
   [data-parallax] an image that eases slowly as its section passes through the screen */
(function () {
  if (window.arleneReveal) return;
  window.arleneReveal = true;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('reveal-on');

  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });

  let images = [];
  const scan = () => {
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => seen.observe(el));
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

  const boot = () => { scan(); move(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // Shopify theme editor: pick up a section when it is added or edited
  document.addEventListener('shopify:section:load', boot);
})();
