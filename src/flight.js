const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, p) => {
  const x = clamp((p - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const TAU = 2 * Math.PI;
const stops = [0, 0.46, 0.93];

export function mountFlight() {
  const section = document.querySelector('.flight');
  const hero = section.querySelector('.hero');
  const intro = hero.querySelector('.intro');
  const mountains = hero.querySelector('.landscape');
  const craft = hero.querySelector('.craft');
  const rings = hero.querySelector('.orbital-lines');
  const canvas = craft.querySelector('canvas');
  const mission = hero.querySelector('.mission-copy');
  const gallery = hero.querySelector('.logo-flight');
  const message = gallery.querySelector('.logo-copy');
  const preview = gallery.querySelector('.contribution-preview');
  const path = gallery.querySelector('.logo-path');
  const rule = path.querySelector('.orbit-rule');
  const tiles = [...path.querySelectorAll('.medallion')];
  const progress = [...hero.querySelectorAll('[data-chapter]')];
  const scrollLink = hero.querySelector('.scroll-link');
  const scrollLabel = scrollLink.querySelector('.scroll-label');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-height: 535px)');
  let active,
    frame,
    last = -1,
    visible = true,
    currentChapter,
    workLink;
  let offset, distance, width, height, mobile, pixels;
  let model,
    loading = false,
    covered = false;
  // Let fragment navigation reach its destination before allocating WebGL.
  let navigating = location.hash && !['#top', '#intro', '#globe'].includes(location.hash);
  let x = 0,
    y = 0,
    toX = 0,
    toY = 0;
  let rotation = 0,
    spread = 0;

  // The cover and the fallback assembly are rendered from the same geometry.
  // Keep them visible until WebGL has actually painted its first frame.
  function requestModel() {
    if (
      loading ||
      !active ||
      !visible ||
      covered ||
      navigating ||
      !window.WebGL2RenderingContext ||
      navigator.connection?.saveData ||
      (navigator.deviceMemory && navigator.deviceMemory < 3)
    )
      return;
    loading = true;
    if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })) return;
    import('./satellite.js')
      .then(({ createSatellite }) => {
        if (!visible || covered || !active || last >= 0.69) {
          loading = false;
          return;
        }
        model = createSatellite(canvas);
        canvas.addEventListener('webglcontextlost', () => {
          craft.classList.remove('ready');
          model = null;
        });
        last = -1;
        wake();
      })
      .catch(() => {
        model = null;
      });
  }

  // Show the work behind a mark without moving the logo or the link target.
  let featured = null;
  function previewOrg(tile) {
    if (featured === tile || (tile && last < 0.805)) return;
    featured = tile;
    gallery.classList.toggle('previewing', !!tile);
    if (tile) {
      preview.querySelector('.micro').textContent = tile.dataset.place;
      preview.querySelector('strong').textContent = tile.dataset.name;
      preview.querySelector('p').textContent = tile.dataset.preview;
    }
  }
  for (const tile of tiles) {
    tile.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'mouse') previewOrg(tile);
    });
    tile.addEventListener('pointerleave', () => previewOrg(null));
    tile.addEventListener('focus', () => {
      if (tile.matches(':focus-visible')) previewOrg(tile);
    });
    tile.addEventListener('blur', () => previewOrg(null));
  }

  function flyLogos(p) {
    if (featured) previewOrg(null);
    const emergence = ease(0.56, 0.82, p);
    gallery.style.opacity = ease(0.54, 0.64, p);
    const type = ease(0.685, 0.817, p);
    message.style.setProperty('--type', type);
    message.style.transform = 'translate(-50%,-50%) scale(' + (0.75 + type * 0.25) + ')';
    rule.style.opacity = emergence;
    rule.style.transform = 'scale(' + mix(0.18, 1, emergence) + ')';
    // Spread along an ellipse, with individual depth, bank, and arrival times.
    tiles.forEach((el, i) => {
      const phase = i / tiles.length;
      const order = ((i * 7) % tiles.length) / tiles.length;
      const enter = ease(0.54 + 0.1 * order, 0.765 + 0.1 * order, p);
      const alpha = phase * TAU - Math.PI / 2 + 0.12 + (p - 0.93) * 0.86 - (1 - enter) * 1.55;
      const rx = Math.cos(alpha),
        ry = Math.sin(alpha);
      const depth = 0.5 + 0.5 * Math.sin(alpha * 3 + 1.8);
      const scale = (0.77 + depth * 0.34) * (1 + 0.27 * (1 - enter));
      const radius = 0.5 * enter;
      const xx = width * (rx * radius + (mobile ? 0 : 0.25) * (1 - enter));
      const yy = height * ry * radius;
      const zz = -330 * (1 - enter) + depth * 32;
      const tiltY = (1 - enter) * 127 - rx * 20 + Math.sin(alpha * 5) * 14;
      const tiltX = (1 - enter) * -82 - ry * 15 + Math.cos(alpha * 4) * 10;
      const bank = (1 - enter) * 87 + Math.cos(alpha * 4 + 1) * 14;
      el.style.opacity = ease(0.025, 0.43, enter);
      el.style.transform =
        'translate3d(' +
        xx +
        'px,' +
        yy +
        'px,' +
        zz +
        'px) translate(-50%,-50%) rotateZ(' +
        bank +
        'deg) rotateY(' +
        tiltY +
        'deg) rotateX(' +
        tiltX +
        'deg) scale(' +
        scale +
        ')';
    });
  }

  function paint(p) {
    const gone = ease(0.029, 0.158, p);
    const arrive = ease(0.158, 0.275, p);
    const leave = ease(0.495, 0.62, p);
    const ascent = ease(0, 0.39, p);
    const dissolve = ease(0.536, 0.684, p);
    const chapter = p < 0.158 ? 0 : p < 0.615 ? 1 : 2;
    if (chapter !== currentChapter) {
      currentChapter = chapter;
      intro.inert = chapter !== 0;
      mission.inert = chapter !== 1;
      gallery.inert = chapter !== 2;
      progress.forEach((button, i) => button.setAttribute('aria-pressed', String(chapter === i)));
    }
    hero.classList.toggle('in-orbit', p > 0.085);
    progress.forEach((button, i) => {
      button.style.setProperty('--fill', clamp((p - [0, 0.158, 0.615][i]) / [0.158, 0.457, 0.385][i]));
    });
    intro.style.opacity = 1 - gone;
    intro.style.transform = 'translate3d(0,' + -76 * gone + 'px,0)';
    mission.style.opacity = arrive * (1 - leave);
    mission.style.transform = 'translate3d(0,' + ((1 - arrive) * (mobile ? 12 : 42) - leave * 45) + 'px,0)';
    mountains.style.transform =
      'translate3d(0,' + ease(0, 0.29, p) * 45 + '%,0) scale(' + (1 + ascent * 0.09) + ')';
    mountains.style.opacity = 1 - ease(0.013, 0.239, p);
    craft.style.setProperty('--rise', ascent);
    craft.style.setProperty('--arc', 1 - ease(0.04, 0.195, p));
    craft.style.setProperty('--converge', dissolve);
    craft.style.opacity = 1 - dissolve;
    rotation = ease(0.015, 0.483, p) + dissolve * 0.58;
    const unfold = ease(0.207, 0.435, p);
    spread = unfold * (1 - dissolve);
    // Hold the chassis together for the close view of the lens.
    const detail = ease(0.082, 0.205, p) * (1 - ease(0.212, 0.315, p));
    craft.style.setProperty('--detail', detail);
    craft.style.setProperty('--optic', ease(0.142, 0.169, p));
    craft.style.setProperty('--assembly', ease(0.225, 0.425, unfold));
    rings.style.opacity = ease(0.12, 0.35, p) * (1 - dissolve);
    rings.style.transform =
      'translate(-50%,-50%) rotate(' + (p * 153 - 108) + 'deg) scale(' + (1 - 0.5 * dissolve) + ')';
    if (p >= 0.535 || last >= 0.535 || last < 0) flyLogos(p);
    if (workLink !== (p > 0.82 || !active)) {
      workLink = p > 0.82 || !active;
      scrollLink.href = workLink ? '#work' : '#intro';
      scrollLabel.textContent = workLink ? 'Selected work' : 'Scroll to explore';
    }
  }

  function tick() {
    frame = 0;
    if (!visible) return;
    const p = active ? clamp((scrollY - offset) / distance) : 0;
    const moving = Math.abs(x - toX) + Math.abs(y - toY) > 0.005;
    if (moving) {
      x = mix(x, toX, 0.155);
      y = mix(y, toY, 0.155);
    }
    if (last !== p) paint(p);
    if (active && !covered && p < 0.69 && !loading) requestModel();
    if (active && !covered && model && p < 0.69 && (p !== last || moving)) {
      model(rotation, spread, x, y, pixels);
      craft.classList.add('ready');
    }
    last = p;
    if (moving && active && p < 0.69) wake();
  }
  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  function resize() {
    active = !reduce.matches && !small.matches;
    section.classList.toggle('has-flight', active);
    if (!active) craft.classList.remove('ready');
    mobile = innerWidth <= 760;
    offset = section.getBoundingClientRect().top + scrollY;
    distance = Math.max(1, section.offsetHeight - hero.offsetHeight);
    width = path.clientWidth;
    height = path.clientHeight;
    pixels = Math.min(
      mobile ? 740 : 1080,
      Math.round(craft.offsetWidth * Math.min(2, devicePixelRatio) * 1.35),
    );
    last = -1;
    wake();
  }
  function go(i) {
    window.scrollTo({ top: offset + distance * stops[i], behavior: 'smooth' });
  }
  progress.forEach((button, i) => button.addEventListener('click', () => go(i)));
  scrollLink.addEventListener('click', (e) => {
    if (!active || last > 0.82) return;
    e.preventDefault();
    go(last < 0.23 ? 1 : 2);
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (!active || !visible || covered || !model || e.pointerType !== 'mouse' || last > 0.62) return;
      toX = (e.clientX / innerWidth) * 2 - 1;
      toY = (e.clientY / innerHeight) * 2 - 1;
      wake();
    },
    { passive: true },
  );
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', resize);
  reduce.addEventListener('change', resize);
  small.addEventListener('change', resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(section);
  function dialogChanged() {
    covered = Boolean(document.querySelector('dialog[open]'));
    if (!covered) {
      last = -1;
      wake();
    }
  }
  const dialogs = new MutationObserver(dialogChanged);
  document
    .querySelectorAll('dialog')
    .forEach((dialog) => dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  if (navigating) {
    setTimeout(() => {
      navigating = false;
      wake();
    }, 1600);
  }
  visible = section.getBoundingClientRect().bottom > 0;
  resize();
  if (!visible) {
    visible = true;
    tick();
    visible = false;
  }
}
