/* Arlene app section: the steps light up slowly in turn while the section is on screen, or with a tap. */
(function () {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const init = (sec) => {
    if (sec.dataset.ready) return;
    sec.dataset.ready = '1';
    const steps = [...sec.querySelectorAll('[data-step]')];
    const caption = sec.querySelector('.app__caption');
    const n = steps.length;
    if (!n) return;
    let cur = 0, touched = 0, visible = false;

    const show = (i) => {
      if (i === cur) return;
      cur = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      if (caption) caption.textContent = steps[i].querySelector('.app__step-text').textContent;
    };
    steps.forEach((s, k) => s.addEventListener('click', () => { touched = Date.now(); show(k); }));

    // a slow turn through the steps while in view, paused for a while after a tap
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(sec);
    if (!still) setInterval(() => {
      if (visible && Date.now() - touched > 9000 && !document.hidden) show((cur + 1) % n);
    }, 4500);
  };

  const boot = () => document.querySelectorAll('[data-app]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('shopify:section:load', boot);
})();
