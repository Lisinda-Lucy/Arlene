/* Arlene ritual: scroll-driven unboxing. No dependencies.
   Timeline (0 to 1 of the section's scroll):
   0.00–0.16 opening, held  ·  0.16–0.44 "why" line; the packs rise onto the box (0.19–0.32) and hold there
   0.41–0.48 the packs settle into the box, the box fades and the dial appears
   0.46–0.90 one chapter per phase
   0.90–1.00 the full cycle: all three sachets gather in the dial, every phase lit, a closing line; the dial leaves as the section scrolls away: its sachet in the dial's center, pills rising, copy on the right: its pack sits in the wheel's center, the wheel turns its segment to face the text */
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
    // phones, and tablets held upright, share one layout
    const isPhone = () => stage.clientWidth < 700 || (stage.clientWidth <= 1100 && stage.clientHeight > stage.clientWidth);
    const packs = qa('[data-pack]'), chapters = qa('[data-chapter]'), washes = qa('[data-wash]');
    const n = packs.length || 1, span = 0.44 / n;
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
    if (bg && bg.dataset.srcMobile && isPhone()) bg.src = bg.dataset.srcMobile;
    // on phones the kit stands on the empty scene as its own cut-out, so it can be smaller and kept clear of the copy
    if (bgEmpty && isPhone()) bgEmpty.loading = 'eager';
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
    const close = q('[data-close]'), washFull = q('[data-wash-full]'), fadeout = q('[data-fadeout]');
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
    const siteHeader = document.querySelector('[data-header]');
    const closeEl = q('[data-close]');
    // measured once (and again on resize / when fonts land), never during scrolling, so phones stay smooth
    let chapBottom = 92, chapH = 0, headerBottom = 72;
    const readChapBottom = () => {
      const c = chapters[0]; if (c) chapBottom = parseFloat(getComputedStyle(c).bottom) || 92;
      chapH = Math.max(0, ...chapters.map((el) => el.offsetHeight), closeEl ? closeEl.offsetHeight : 0);
      headerBottom = siteHeader ? siteHeader.getBoundingClientRect().bottom : 72;
    };
    readChapBottom(); addEventListener('resize', readChapBottom); addEventListener('load', readChapBottom);
    if (document.fonts) document.fonts.ready.then(readChapBottom);
    const skip = q('[data-skip]');
    // Phones run the opening on a quicker clock than desktop: [scroll position, story position] pairs.
    // The opening and the sachets on the box pass quickly; from the dial on, the pace matches desktop.
    const PHONE_PACE = [[0, 0], [0.105, 0.16], [0.179, 0.33], [0.30, 0.44], [1, 1]];
    const pace = (v, from, to) => {
      for (let k = 1; k < PHONE_PACE.length; k++) {
        const a = PHONE_PACE[k - 1], b = PHONE_PACE[k];
        if (v <= b[from]) return a[to] + ((v - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
      }
      return v;
    };
    // tapping a phase name on the dial glides the page to that phase
    rotG.addEventListener('click', (e) => {
      const g = e.target.closest('[data-seg]'); if (!g) return;
      const i = segEls.indexOf(g); if (i < 0) return;
      const story = 0.46 + (i + 0.3) * span, target = isPhone() ? pace(story, 1, 0) : story;
      window.scrollTo({ top: sec.offsetTop + (sec.offsetHeight - stage.clientHeight) * target, behavior: 'smooth' });
    });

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
      const W = stage.clientWidth, H = stage.clientHeight, m = isPhone(); // phones, and tablets held upright
      const rect = sec.getBoundingClientRect();
      const raw = clamp(-rect.top / (sec.offsetHeight - H));
      const p = m ? pace(raw, 0, 1) : raw;
      geo = stageGeometry(W, H, m);
      // the kit stands where the scene was designed to hold it; without a scene, a fixed spot
      // a kit baked into the scene must match it exactly, except on phones, where the empty scene is shown and the kit is sized on its own
      const sceneKit = baked && !(m && bgEmpty);
      if (geo && front.classList.contains('has-photo')) {
        const ratio = kitClosed && kitClosed.naturalWidth ? kitClosed.naturalHeight / kitClosed.naturalWidth : 820 / 1400;
        // a kit cut from the scene must match the scene exactly; a separate photo is kept to a sensible size
        const w = sceneKit ? geo.width : Math.min(geo.width, W * (m ? 0.6 : 0.84)), h = w * ratio;
        front.style.width = `${w}px`; front.style.height = `${h}px`;
        front.style.marginLeft = `${-w / 2}px`; front.style.marginTop = `${-h / 2}px`;
      }
      const fh = front.offsetHeight || (m ? 182 : 244), lidH = lid.offsetHeight ? 34 : 0, packH = (packs[0] && packs[0].offsetHeight) || (m ? 260 : 348), packBase = 0.5; // packs are laid out at 2x and shown at half size, so they stay sharp when enlarged
      const boxX = geo && front.classList.contains('has-photo') ? geo.cx - W / 2 : 0;
      let boxY = geo ? geo.base - H / 2 - fh / 2 : (m ? H * 0.27 : H * 0.24);
      // never let the box sit on the caption at the foot of the screen
      const capTop = caption.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      if (!sceneKit) boxY = Math.min(boxY, capTop - H / 2 - fh / 2 - 18);
      // keep the box clear of the opening copy: shrink it (standing on the same spot) if they would overlap
      let introBottom = intro.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
      // phones: the "why" line also sits above the box, with the sachets standing on the lid under it
      if (m && !sceneKit) introBottom = Math.max(introBottom, why.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + Math.min(70, H * 0.1));
      // short phone screens: as the "why" line arrives the box glides down into the free stone below it, rather than sitting on the copy
      if (m && !sceneKit) {
        const need = introBottom + 14 + lidH - (H / 2 + boxY - fh / 2);
        if (need > 0) boxY += Math.min(need, Math.max(0, H / 2 - fh / 2 - 24 - boxY)) * ease(clamp((p - 0.12) / 0.06));
      }
      const room = H / 2 + boxY + fh / 2 - lidH - 14 - introBottom;
      const sc = sceneKit ? 1 : clamp(room / fh, m ? 0.4 : 0.6, 1);
      const boxTop = boxY + fh / 2 - fh * sc; // top edge of the scaled box, relative to stage center
      const lidT = ease(clamp((p - 0.1) / 0.1));
      // in the chapters the kit stays, faint, behind the colour: you can see where each sachet comes from
      const chapterIn = clamp((p - 0.43) / 0.05);
      const ghost = 0.13;
      // the full cycle: after the last phase all three sachets gather in the dial, every phase lit, and a closing line
      // quicker, softer gather: eased out, so it starts moving at once and settles gently
      const gT = clamp((p - 0.893) / 0.03);
      const together = 1 - (1 - gT) ** 3;
      // once the section is done and scrolling away, the dial leaves the way it came: shrinking to 82% as it fades
      // on the way out the composed scene scrolls up intact (nothing left standing alone, no empty screen);
      // only its lower edge softens into the page colour so it meets the next section without a hard line
      const leave = 0;
      if (fadeout) fadeout.style.opacity = clamp((H - rect.bottom) / (H * 0.12));
      // the full cycle brings the kit back to full strength on desktop (its sachets are up in the dial); the copy sits above it
      // the full cycle keeps the chapters' look: the kit at its normal size, faint behind a soft wash, copy over it
      // the kit stays solid; a coloured veil is laid over it in the chapters, so it reads through the layer
      const boxO = 1;
      if (washFull) washFull.style.opacity = together * (1 - leave) * (m ? 0.86 : 0.72);
      if (bgEmpty) bgEmpty.style.opacity = m ? 1 : chapterIn;
      const shrink = 1;
      if (close) { close.style.opacity = ease(clamp((gT - 0.45) / 0.55)) * (1 - leave); close.style.visibility = together > 0.01 ? 'visible' : 'hidden'; }

      place(front, boxX, boxY, sc * shrink, boxO);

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
      place(shadow, boxX, boxY + fh / 2, sc * shrink, boxO);
      // a designed scene carries its own floor shadow, so the drawn cast shadow is only for the plain stage
      place(cast, boxX, boxY + fh / 2 - castH + 6, sc, geo ? 0 : boxO * (1 - lidT * 0.3));
      place(lid, boxX, lerp(boxTop - (lidH * sc) / 2, boxTop - (m ? 160 : 200), lidT), sc, 1 - lidT);
      // the opening holds for a good while before it lets go
      intro.style.opacity = 1 - clamp((p - 0.11) / 0.05);
      intro.style.visibility = p > 0.165 ? 'hidden' : 'visible';
      caption.style.opacity = 1 - clamp((p - 0.09) / 0.05);
      why.style.opacity = clamp((p - 0.16) / 0.03) * (1 - clamp((p - 0.41) / 0.03));

      // wheel: on the left, as large as the space allows (clear of the header and of the chapter copy on the right)
      const headerH = 72;
      let size = m ? Math.min(W * 0.92, H * 0.46) : Math.min(H - headerH - 48, W * 0.52 - 48, 720);
      let wx = m ? 0 : -W * 0.22;
      let wy = m ? -H * 0.2 : headerH / 2;
      // phones: the dial fills the band between the menu bar and the tallest chapter panel, whatever the screen height
      // (in-app browsers like WhatsApp and Instagram leave far less height than a full phone screen)
      let panelTop = H;
      if (m) {
        const hb = headerBottom + 6;
        panelTop = H - chapBottom - chapH;
        const band = Math.max(120, panelTop - hb);
        size = Math.min(W * 0.92, band / 0.86); // the lowest part of the ring may tuck behind the panel
        wy = hb + size / 2 - H / 2;
      }
      // full cycle on desktop: the kit is back, so the dial slides left and eases to fit the space beside it

      // the dial arrives and leaves the same way: a gentle fade while it grows from, and settles back to, 82%
      const wheelIn = ease(clamp((p - 0.42) / 0.05)) * (1 - leave);
      const c = clamp((p - 0.46) / span - 0.5, 0, n - 1), ci = Math.floor(c);
      const turned = ci + ease(clamp((c - ci - 0.3) / 0.4));
      const facing = m ? 90 : 0; // active segment faces the copy: left or right on desktop, down on phone
      const spin = facing - (turned * step + step / 2) - 90 * ease(clamp((p - 0.92) / 0.08)); // a slow quarter turn for the full cycle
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
        const path = g.firstElementChild, on = i === activeSeg || together > 0.5;
        path.style.strokeWidth = on ? 7 : 2.5;
        path.style.opacity = on ? 1 : 0.45;
        g.classList.toggle('is-on', on);
      });
      place(wheel, wx, wy, (size / 600) * lerp(0.82, 1, wheelIn), wheelIn);

      // packs: rise out of the box, then each one takes the wheel's center in turn
      // packs at rest stand side by side on the lid of the box, sized to fit across it and below the copy above
      const packW = (packs[0] && packs[0].offsetWidth) || (m ? 224 : 300);
      const whyBottom = why.getBoundingClientRect().bottom - stage.getBoundingClientRect().top - H / 2;
      const fwNow = (front.offsetWidth || 390) * sc;
      // on phones the copy sits above the box, so the packs are kept below it; on desktop the copy is beside it
      const restS = Math.min((fwNow * 0.3) / packW, m ? Math.max(0.12, (boxTop - whyBottom - 20) / (packH * 0.94)) : 1);
      const visH = packH * restS, gap = fwNow * 0.315;
      const top = boxTop - visH / 2 + 5; // stands on the lid
      const hole = (size * 2 * 215) / 600; // open space inside the dial
      const big = Math.min((m ? 1.3 : 2) * packBase, (hole * 0.8) / packH);
      packs.forEach((pk, i) => {
        // packs rise onto the lid under the copy, then settle back into the box once the chapters begin; each chapter pulls its own sachet out again
        const sink = 0; // the sachets stay standing on the box throughout
        const rise = ease(clamp((p - 0.19 - i * 0.03) / 0.07)) * (1 - sink);
        const start = 0.46 + i * span, t = clamp((p - start) / span);
        const last = i === n - 1;
        // the last sachet stays in the dial; the other two come to meet it
        const active = p >= start && (p < start + span || (last && together > 0));
        // the last sachet doesn't fly back: it leaves with the dial, so the ending is one movement
        const k = active ? ease(clamp(t / 0.14)) * (last ? 1 : 1 - ease(clamp((t - 0.88) / 0.12))) : 0;
        const pl = pills[i];
        if (pl && p > 0.02) pl.load();
        // a pack with a pills animation plays it instead of turning over; it sits a little lower so the pills rise into the dial
        const photoOnly = pk.classList.contains('has-photo') && !pk.querySelector('.ritual__face--back img');
        const flip = pl || photoOnly ? 0 : active ? 180 * ease(clamp((t - 0.32) / 0.2)) - 180 * ease(clamp((t - 0.82) / 0.12)) : 0;
        // on phones the phase name sits at the bottom of the dial, so the sachet stays smaller and higher
        let fit = pl ? Math.min(big, (hole * 0.98) / (packH / (1 - pl.top))) : big; // sachet and its pills stay inside the ring
        const dropK = pl ? ((packH * (1 / (1 - pl.top) - 1)) / 2) * (m ? 0.4 : 0.75) : 0;
        // phones: the sachet always ends clear above the chapter panel
        if (m) fit = Math.min(fit, Math.max(0.12, (panelTop - 8 - (H / 2 + wy)) / (packH / 2 + dropK)));
        const drop = dropK * fit;
        // the pills fall slowly across most of the chapter, then rest so the copy can be read
        if (pl) pl.draw(active ? Math.round(clamp((t - 0.16) / 0.56) * (pl.frames - 1)) : 0);
        // its pills dissolve as the three gather, rather than snapping away
        if (pl && last && together > 0 && pl.cv.style.opacity !== '0') { pl.cv.style.opacity = 1 - together; if (pl.img) pl.img.style.opacity = together; }
        // the sachets waiting on the box fade back with it; the one in the dial is full strength
        const show = lerp(active ? 1 : boxO, 1 - leave, together);
        const tx = wx, ty = wy + drop, ts = fit;
        let x = lerp(boxX + (i - (n - 1) / 2) * gap, tx, k), y = lerp(lerp(boxTop + visH / 2 + 8, top, rise), ty, k), s = lerp(restS, ts, k);
        if (together > 0) {
          // all three side by side in the dial's centre
          const gs = Math.min(fit, (hole * 0.86) / (n * 1.08 * packW)) * lerp(0.82, 1, 1 - leave);
          x = lerp(x, wx + (i - (n - 1) / 2) * packW * gs * 1.08, together);
          y = lerp(y, wy, together); s = lerp(s, gs, together);
        }
        place(pk, x, y, s, show, flip);
        // rising, a pack comes out from inside the box (behind it); once up, it stands in front of the lid
        pk.style.zIndex = active || together > 0 ? 8 : rise > 0.97 ? 5 : 2;
        pk.classList.toggle('is-active', !!(active || together > 0));
        if (chapters[i]) chapters[i].style.opacity = active ? clamp((t - 0.06) / 0.08) * (last ? 1 - clamp(gT / 0.4) : 1 - clamp((t - 0.84) / 0.08)) : 0;
        // veils cross-fade from one phase to the next, so the kit is never left bare between chapters
        const cc = (p - 0.46) / span;
        if (washes[i]) washes[i].style.opacity = clamp((cc - i) / 0.15) * (last ? 1 - together : clamp((i + 1.15 - cc) / 0.15)) * (bg ? (m ? 0.86 : 0.72) : 1);
      });
      // phones: the bar steps aside while the chapters play (the panel needs the room; the closing panel has its own button)
      buybar?.classList.toggle('is-on', rect.top < -H * 0.5 && !(m && p > 0.42 && rect.bottom > H));
      if (skip) { const on = p > 0.44 && p < 0.88; skip.style.opacity = on ? 1 : 0; skip.style.visibility = on ? 'visible' : 'hidden'; }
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
