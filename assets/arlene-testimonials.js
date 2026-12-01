/* Arlene testimonials: slow cross-fade between reviews; dots to choose one; pauses on hover or focus; no autoplay with reduced motion. */
(()=>{document.querySelectorAll('[data-tst]').forEach(s=>{
  const items=[...s.querySelectorAll('.tst__item')],dots=[...s.querySelectorAll('.tst__dot')];
  if(items.length<2)return;
  const secs=parseInt(getComputedStyle(s).getPropertyValue('--tst-speed'))||8;
  let i=0,t=null,paused=false;
  const show=n=>{i=(n+items.length)%items.length;
    items.forEach((el,k)=>{el.classList.toggle('is-on',k===i);el.setAttribute('aria-hidden',k===i?'false':'true')});
    dots.forEach((d,k)=>{d.classList.toggle('is-on',k===i);k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current')})};
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go=()=>{if(still)return;clearInterval(t);t=setInterval(()=>{if(!paused&&!document.hidden)show(i+1)},secs*1000)};
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);go()}));
  s.addEventListener('mouseenter',()=>paused=true);s.addEventListener('mouseleave',()=>paused=false);
  s.addEventListener('focusin',()=>paused=true);s.addEventListener('focusout',()=>paused=false);
  go();
})})();
