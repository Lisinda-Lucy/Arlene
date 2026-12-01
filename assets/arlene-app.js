/* Arlene app section. Desktop: the section holds still and the phone's screen follows the scroll.
   Phones and upright tablets: the screens change slowly on their own while on screen, or with a tap. */
(function () {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia('(max-width: 700px), (max-width: 1100px) and (orientation: portrait)');

  const init = (sec) => {
    if (sec.dataset.ready) return;
    sec.dataset.ready = '1';
    const steps = [...sec.querySelectorAll('[data-step]')];
    const shots = [...sec.querySelectorAll('.app__shot')];
    const caption = sec.querySelector('.app__caption');
    const n = steps.length;
    if (!n) return;
    let cur = 0, touched = 0, visible = false;

    const show = (i) => {
      if (i === cur) return;
      cur = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
      if (caption) caption.textContent = steps[i].querySelector('.app__step-text').textContent;
    };

    // desktop: where the reader is in the held stretch picks the screen; a click scrolls there
    const fromScroll = () => {
      if (phone.matches) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
      show(Math.floor(p * n));
    };
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; fromScroll(); }); } }, { passive: true });

    steps.forEach((s, k) => s.addEventListener('click', () => {
      touched = Date.now();
      if (phone.matches) return show(k);
      const top = sec.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (sec.offsetHeight - innerHeight) * (k + 0.5) / n, behavior: still ? 'auto' : 'smooth' });
    }));

    // phones: a slow turn of the screens while the section is in view, paused for a while after a tap
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sec);
    if (!still) setInterval(() => {
      if (phone.matches && visible && Date.now() - touched > 9000 && !document.hidden) show((cur + 1) % n);
    }, 4500);
    fromScroll();
  };

  const boot = () => document.querySelectorAll('[data-app]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('shopify:section:load', boot);
})();
