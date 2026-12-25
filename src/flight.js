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
  const wall = hero.querySelector('.wall');
  const crew = hero.querySelector('.crew');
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
  let offset, distance, width, height, mobile;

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
    const gone = ease(0.015, 0.11, p);
    const part = ease(0.02, 0.25, p);
    const arrive = ease(0.17, 0.28, p);
    const leave = ease(0.47, 0.57, p);
    const close = ease(0.5, 0.67, p);
    const chapter = p < 0.158 ? 0 : p < 0.615 ? 1 : 2;
    if (chapter !== currentChapter) {
      currentChapter = chapter;
      intro.inert = wall.inert = chapter !== 0;
      mission.inert = chapter !== 1;
      gallery.inert = chapter !== 2;
      progress.forEach((button, i) => button.setAttribute('aria-pressed', String(chapter === i)));
    }
    // `in-orbit` marks the white scene, where the controls need dark ink.
    hero.classList.toggle('in-orbit', p > 0.56);
    progress.forEach((button, i) => {
      button.style.setProperty('--fill', clamp((p - [0, 0.158, 0.615][i]) / [0.158, 0.457, 0.385][i]));
    });
    intro.style.opacity = 1 - gone;
    // The three photos part like curtains and leave the crew behind them.
    wall.style.setProperty('--part', part);
    wall.style.visibility = part === 1 ? 'hidden' : '';
    crew.style.setProperty('--near', 1 - ease(0.02, 0.5, p));
    crew.style.setProperty('--close', close);
    crew.style.visibility = p < 0.02 || close === 1 ? 'hidden' : '';
    mission.style.opacity = arrive * (1 - leave);
    mission.style.transform = 'translate3d(0,' + ((1 - arrive) * 36 - leave * 36) + 'px,0)';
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
    if (last !== p) paint(p);
    last = p;
  }
  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  function resize() {
    active = !reduce.matches && !small.matches;
    section.classList.toggle('has-flight', active);
    mobile = innerWidth <= 760;
    offset = section.getBoundingClientRect().top + scrollY;
    distance = Math.max(1, section.offsetHeight - hero.offsetHeight);
    width = path.clientWidth;
    height = path.clientHeight;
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
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', resize);
  reduce.addEventListener('change', resize);
  small.addEventListener('change', resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(section);
  visible = section.getBoundingClientRect().bottom > 0;
  resize();
  if (!visible) {
    visible = true;
    tick();
    visible = false;
  }
}
