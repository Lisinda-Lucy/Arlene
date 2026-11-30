/* Arlene ritual: scroll-driven unboxing. No dependencies.
   Timeline (0 to 1 of the section's scroll):
   0.00–0.12 intro  ·  0.12–0.33 "why" line, held long enough to read; the packs rise out of the box beneath it (0.15–0.25)
   0.30–0.36 box gives way to the brand cycle wheel, straight into the first chapter
   0.34–1.00 one chapter per phase: its pack sits in the wheel's center, the wheel turns its segment to face the text */
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(sec) {
    if (reduce) { sec.classList.add('is-static'); document.querySelector('[data-buybar]')?.classList.add('is-on'); return; }
    const q = (s) => sec.querySelector(s);
    const qa = (s) => [...sec.querySelectorAll(s)];
    const stage = q('[data-stage]');
    const packs = qa('[data-pack]'), chapters = qa('[data-chapter]'), washes = qa('[data-wash]');
    const n = packs.length || 1, span = 0.66 / n;
    const kitOpen = q('[data-kit-open]'), kitClosed = q('.ritual__kit:not([data-kit-open])');
    const kitClosedImg = () => kitClosed;
    const dapple = q('[data-dapple]');
    // Align the light map with the stage image behind the box, so the wall's shadows carry on across the kit
    const syncDapple = () => {
      if (!dapple || !bg || !bg.naturalWidth) return;
      const br = bg.getBoundingClientRect(), fr = front.getBoundingClientRect();
      const sc = fr.width / (front.offsetWidth || fr.width);
      const s = Math.max(br.width / bg.naturalWidth, br.height / bg.naturalHeight);
      const dw = bg.naturalWidth * s, dh = bg.naturalHeight * s;
      const ox = br.left + (geo ? geo.ox : (br.width - dw) / 2), oy = br.top;
      dapple.style.backgroundSize = `${dw / sc}px ${dh / sc}px`;
      dapple.style.backgroundPosition = `${(ox - fr.left) / sc}px ${(oy - fr.top) / sc}px`;
    };
    const front = q('[data-front]'), lid = q('[data-lid]'), shadow = q('[data-shadow]'), cast = q('[data-cast]'), caption = q('[data-caption]');
    const bg = q('[data-bg]'), bgEmpty = q('[data-bg-empty]');
    const baked = front.classList.contains('is-baked');
    if (bg && bg.dataset.srcMobile && stage.clientWidth < 700) bg.src = bg.dataset.srcMobile;
    if (bg && !bg.complete) bg.addEventListener('load', () => frame(), { once: true });
    if (kitClosedImg() && !kitClosedImg().complete) kitClosedImg().addEventListener('load', () => frame(), { once: true });
    // Where the kit stands in the stage image: its center, width and base, as % of the image (set in the theme editor).
    // The image is cropped with object-fit: cover; on phones the crop is centered on the kit, not the image.
    let geo = null;
    const stageGeometry = (W, H, m) => {
      if (!bg || !bg.naturalWidth) return null;
      const useMobile = m && bg.dataset.srcMobile;
      const bx = Number((useMobile ? bg.dataset.boxXMobile : bg.dataset.boxX) || 50) / 100;
      const bw = Number((useMobile ? bg.dataset.boxWMobile : bg.dataset.boxW) || 30) / 100;
      const by = Number((useMobile ? bg.dataset.plinthMobile : bg.dataset.plinth) || 66) / 100;
      const bh = bg.offsetHeight || H, s = Math.max(W / bg.naturalWidth, bh / bg.naturalHeight);
      const dw = bg.naturalWidth * s, dh = bg.naturalHeight * s;
      let ox = (W - dw) / 2;
      if (m) ox = clamp(W / 2 - dw * bx, W - dw, 0);
      bg.style.objectPosition = `${ox.toFixed(1)}px 0`;
      if (bgEmpty) bgEmpty.style.objectPosition = bg.style.objectPosition;
      return { ox, dw, dh, cx: ox + dw * bx, base: dh * by, width: dw * bw };
    };
    const intro = q('[data-intro]'), why = q('[data-why]'), wheel = q('[data-wheel]'), rotG = q('[data-wheel-rot]');

    // The cycle dial: a fine gold ring with 28 day marks, like a watch's minute track.
    // Each phase is an arc in its pack color, sized to its days; names sit inside the ring.
    const step = 360 / n, arcR = 262, ringR = 286, mid = 236, gapDeg = 1.6;
    const pt = (rad, deg) => { const a = (deg * Math.PI) / 180; return `${(300 + rad * Math.cos(a)).toFixed(2)} ${(300 + rad * Math.sin(a)).toFixed(2)}`; };
    const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let defs = '', segs = `<circle class="ring" cx="300" cy="300" r="${ringR}"/>`;
    for (let d = 0; d < 28; d++) {
      const deg = (d / 28) * 360, major = d % 7 === 0;
      segs += `<line class="tick${major ? ' major' : ''}" x1="${pt(ringR + 2, deg).split(' ')[0]}" y1="${pt(ringR + 2, deg).split(' ')[1]}" x2="${pt(ringR + (major ? 16 : 9), deg).split(' ')[0]}" y2="${pt(ringR + (major ? 16 : 9), deg).split(' ')[1]}"/>`;
    }
    packs.forEach((pk, i) => {
      const a0 = i * step + gapDeg, a1 = (i + 1) * step - gapDeg, large = a1 - a0 > 180 ? 1 : 0, id = `${sec.id || 'r'}-arc-${i}`;
      // two label paths per phase; the one used depends on where it currently sits, so names always read upright
      defs += `<path id="${id}-top" d="M ${pt(mid, a0 + 4)} A ${mid} ${mid} 0 ${large} 1 ${pt(mid, a1 - 4)}"/>` +
        `<path id="${id}-bot" d="M ${pt(mid, a1 - 4)} A ${mid} ${mid} 0 ${large} 0 ${pt(mid, a0 + 4)}"/>`;
      segs += `<g data-seg><path d="M ${pt(arcR, a0)} A ${arcR} ${arcR} 0 ${large} 1 ${pt(arcR, a1)}" stroke="${esc(pk.dataset.color)}"/>` +
        `<text dominant-baseline="central"><textPath data-label="${id}" href="#${id}-top" startOffset="50%" text-anchor="middle">${esc(pk.dataset.name)}</textPath></text></g>`;
    });
    q('[data-wheel-defs]').innerHTML = defs;
    rotG.innerHTML = segs;
    const segEls = [...rotG.querySelectorAll('[data-seg]')];
    const labels = segEls.map((g) => g.querySelector('textPath'));
    const buybar = document.querySelector('[data-buybar]');

    // Pills animation: a frame sheet drawn onto a canvas, frame chosen by scroll. Loaded only once the visitor starts to scroll.
    const pills = packs.map((pk) => {
      const cv = pk.querySelector('[data-pills]');
      if (!cv) return null;
      const o = { cv, img: pk.querySelector('.ritual__pack-img'), frames: Number(cv.dataset.frames) || 32, cols: Number(cv.dataset.cols) || 8,
        top: Number(cv.dataset.packTop || 43.8) / 100, sheet: null, shown: -1 };
      cv.style.height = `${100 / (1 - o.top)}%`;
      o.load = () => {
        if (o.sheet) return; o.sheet = new Image(); o.sheet.decoding = 'async'; o.sheet.src = cv.dataset.src;
        o.sheet.onload = () => { o.fw = o.sheet.naturalWidth / o.cols; o.fh = o.sheet.naturalHeight / Math.ceil(o.frames / o.cols); cv.width = o.fw; cv.height = o.fh; o.shown = -1; frame(); };
      };
      o.draw = (f) => {
        const on = f > 0 && o.sheet && o.sheet.complete && o.fw;
        cv.style.opacity = on ? 1 : 0; if (o.img) o.img.style.opacity = on ? 0 : 1;
        if (!on || f === o.shown) return;
        const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, o.fw, o.fh);
        ctx.drawImage(o.sheet, (f % o.cols) * o.fw, Math.floor(f / o.cols) * o.fh, o.fw, o.fh, 0, 0, o.fw, o.fh);
        o.shown = f;
      };
      return o;
    });

    const place = (el, x, y, sc, o, rot) => {
      el.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
      el.style.opacity = o;
      if (rot !== undefined) el.firstElementChild.style.transform = `rotateY(${rot}deg)`;
    };

    function frame() {
      const W = stage.clientWidth, H = stage.clientHeight, m = W < 700;
      const rect = sec.getBoundingClientRect();
      const p = clamp(-rect.top / (sec.offsetHeight - H));
      geo = stageGeometry(W, H, m);
      // the kit stands where the scene was designed to hold it; without a scene, a fixed spot
      if (geo && front.classList.contains('has-photo')) {
        const ratio = kitClosed && kitClosed.naturalWidth ? kitClosed.naturalHeight / kitClosed.naturalWidth : 820 / 1400;
        // a kit cut from the scene must match the scene exactly; a separate photo is kept to a sensible size
        const w = baked ? geo.width : Math.min(geo.width, W * 0.84), h = w * ratio;
        front.style.width = `${w}px`; front.style.height = `${h}px`;
        front.style.marginLeft = `${-w / 2}px`; front.style.marginTop = `${-h / 2}px`;
      }
      const fh = front.offsetHeight || (m ? 182 : 244), lidH = lid.offsetHeight ? 34 : 0, packH = (packs[0] && packs[0].offsetHeight) || (m ? 260 : 348), packBase = 0.5; // packs are laid out at 2x and shown at half size, so they stay sharp when enlarged
      const boxX = geo && front.classList.contains('has-photo') ? geo.cx - W / 2 : 0;
      let boxY = geo ? geo.base - H / 2 - fh / 2 : (m ? H * 0.27 : H * 0.24);
      // never let the box sit on the caption at the foot of the screen
      const capTop = caption.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      if (!baked) boxY = Math.min(boxY, capTop - H / 2 - fh / 2 - 18);
      // keep the box clear of the opening copy: shrink it (standing on the same spot) if they would overlap
      const introBottom = intro.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
      const room = H / 2 + boxY + fh / 2 - lidH - 14 - introBottom;
      const sc = baked ? 1 : clamp(room / fh, 0.6, 1);
      const boxTop = boxY + fh / 2 - fh * sc; // top edge of the scaled box, relative to stage center
      const lidT = ease(clamp((p - 0.1) / 0.1));
      const boxO = 1 - clamp((p - 0.31) / 0.05);
      if (bgEmpty) bgEmpty.style.opacity = 1 - boxO;

      place(front, boxX, boxY, sc, boxO);
      syncDapple();
      // with an open-box photo, the closed kit dissolves into the open one as the "lid" moment plays
      if (kitOpen) { kitOpen.style.opacity = lidT; if (kitClosed) kitClosed.style.opacity = 1 - lidT; }
      // depth: a tight contact shadow where the box meets the floor, and a long soft cast shadow
      // falling away from the window light (light comes from upper left, so the shadow runs right)
      const fw = front.offsetWidth || 390;
      shadow.style.width = `${fw * 0.98}px`; shadow.style.marginLeft = `${-fw * 0.49 + fw * 0.02}px`;
      // the shadow starts at the box's right edge and stretches right, away from the window light
      const castH = fh * 0.42;
      cast.style.width = `${fw * 0.8}px`; cast.style.height = `${castH}px`; cast.style.marginLeft = `${fw / 2 - 10}px`;
      cast.style.transformOrigin = `${-fw / 2 + 10}px 100%`;
      place(shadow, boxX, boxY + fh / 2, sc, boxO);
      // a designed scene carries its own floor shadow, so the drawn cast shadow is only for the plain stage
      place(cast, boxX, boxY + fh / 2 - castH + 6, sc, geo ? 0 : boxO * (1 - lidT * 0.3));
      place(lid, boxX, lerp(boxTop - (lidH * sc) / 2, boxTop - (m ? 160 : 200), lidT), sc, 1 - lidT);
      intro.style.opacity = 1 - clamp((p - 0.05) / 0.07);
      intro.style.visibility = p > 0.13 ? 'hidden' : 'visible';
      caption.style.opacity = 1 - clamp((p - 0.03) / 0.05);
      why.style.opacity = clamp((p - 0.12) / 0.03) * (1 - clamp((p - 0.30) / 0.03));

      // wheel: where it sits, how big, and how far it has turned
      const size = m ? Math.min(W * 0.74, H * 0.38) : Math.min(H * 0.74, W * 0.42, 600);
      const wx = m ? 0 : -W * 0.2, wy = m ? -H * 0.21 : 0;
      const wheelIn = ease(clamp((p - 0.30) / 0.06));
      const c = clamp((p - 0.34) / span - 0.5, 0, n - 1), ci = Math.floor(c);
      const turned = ci + ease(clamp((c - ci - 0.3) / 0.4));
      const facing = m ? 90 : 0; // active segment faces the text: right on desktop, down on phone
      const spin = facing - (turned * step + step / 2);
      rotG.style.transform = `rotate(${spin}deg)`;
      labels.forEach((tp) => {
        // measure the label's arc on screen: if it runs left to right it reads upright
        const path = document.getElementById(`${tp.dataset.label}-top`), m2 = tp.parentNode.getScreenCTM();
        if (!path || !m2) return;
        const a = path.getPointAtLength(0), z = path.getPointAtLength(path.getTotalLength());
        const dx = (z.x - a.x) * m2.a + (z.y - a.y) * m2.c;
        const want = `#${tp.dataset.label}-${dx >= 0 ? 'top' : 'bot'}`;
        if (tp.getAttribute('href') !== want) tp.setAttribute('href', want);
      });
      const activeSeg = Math.round(turned);
      segEls.forEach((g, i) => {
        const path = g.firstElementChild, on = i === activeSeg;
        path.style.strokeWidth = on ? 7 : 2.5;
        path.style.opacity = on ? 1 : 0.45;
        g.lastElementChild.style.opacity = on ? 1 : 0.5;
      });
      place(wheel, wx, wy, (size / 600) * lerp(0.82, 1, wheelIn), wheelIn);

      // packs: rise out of the box, then each one takes the wheel's center in turn
      const gap = (m ? 72 : 118) * sc;
      // the packs rise until their tops sit just under the copy above them, never over it
      const whyBottom = why.getBoundingClientRect().bottom - stage.getBoundingClientRect().top - H / 2;
      const visH = packH * packBase * sc;
      const top = Math.max(boxTop - (m ? 80 : 100), whyBottom + 18 + visH / 2);
      const hole = (size * 2 * 215) / 600; // open space inside the dial
      const big = Math.min((m ? 1.15 : 1.7) * packBase, (hole * 0.86) / packH);
      packs.forEach((pk, i) => {
        const rise = ease(clamp((p - 0.15 - i * 0.025) / 0.08));
        const start = 0.34 + i * span, t = clamp((p - start) / span);
        const active = p >= start && p < start + span;
        const k = active ? ease(clamp(t / 0.2)) * (1 - ease(clamp((t - 0.85) / 0.15))) : 0;
        const pl = pills[i];
        if (pl && p > 0.02) pl.load();
        // a pack with a pills animation plays it instead of turning over; it sits a little lower so the pills rise into the dial
        const photoOnly = pk.classList.contains('has-photo') && !pk.querySelector('.ritual__face--back img');
        const flip = pl || photoOnly ? 0 : active ? 180 * ease(clamp((t - 0.32) / 0.2)) - 180 * ease(clamp((t - 0.82) / 0.12)) : 0;
        // on phones the phase name sits at the bottom of the dial, so the sachet stays smaller and higher
        const fit = pl ? Math.min(big, (hole * (m ? 0.92 : 1.1)) / (packH / (1 - pl.top))) : big;
        const drop = pl ? ((packH * fit * (1 / (1 - pl.top) - 1)) / 2) * (m ? 0.35 : 1) : 0;
        if (pl) pl.draw(active ? Math.round(ease(clamp((t - 0.24) / 0.5)) * (pl.frames - 1)) : 0);
        const show = p >= 0.34 && !active ? 0 : 1;
        place(pk, lerp(boxX + (i - (n - 1) / 2) * gap, wx, k), lerp(lerp(boxTop + (packH * packBase) / 2 + 8, top, rise), wy + drop, k), lerp(sc * packBase, fit, k), show, flip);
        pk.style.zIndex = active ? 6 : 2;
        if (chapters[i]) chapters[i].style.opacity = active ? clamp((t - 0.1) / 0.12) * (1 - clamp((t - 0.84) / 0.12)) : 0;
        if (washes[i]) washes[i].style.opacity = (active ? Math.min(clamp(t / 0.15), 1 - clamp((t - 0.9) / 0.1)) : 0) * (bg ? 0.7 : 1);
      });
      buybar?.classList.toggle('is-on', rect.top < -H * 0.5);
    }

    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } }, { passive: true });
    new ResizeObserver(frame).observe(stage);
    frame();
  }

  const boot = () => document.querySelectorAll('[data-ritual]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // Shopify theme editor: re-run when the section is edited
  document.addEventListener('shopify:section:load', boot);
})();
