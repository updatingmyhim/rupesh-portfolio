import { stops } from './journey.js';
import { calm } from './halftone.js';

export function mountJourney() {
  const section = document.querySelector('.journey');
  const stage = section.querySelector('.earth-stage');
  const canvas = stage.querySelector('canvas');
  const labels = stage.querySelector('.earth-labels');
  const play = section.querySelector('.earth-play');
  const buttons = [...section.querySelectorAll('[data-stop]')];
  const details = [...section.querySelectorAll('[data-detail]')];
  const calendar = section.querySelector('.calendar');
  let current = 2;
  let touring = !calm.matches;
  let visible = false;
  let earth;
  let timer;

  function select(index, animate = true) {
    current = index;
    const { id } = stops[index];
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.stop === id));
    for (const detail of details) detail.hidden = detail.dataset.detail !== id;
    // On narrower screens the calendar scrolls sideways. Keep the stop in view.
    const item = calendar.querySelector(`[data-stop="${id}"]`);
    if (calendar.scrollWidth > calendar.clientWidth)
      calendar.scrollTo({
        left: item.parentElement.offsetLeft - calendar.clientWidth / 2,
        behavior: animate && !calm.matches ? 'smooth' : 'instant',
      });
    earth?.go(index, animate && !calm.matches);
  }
  function tour(on) {
    touring = on;
    section.classList.toggle('is-touring', on);
    play.setAttribute('aria-label', on ? 'Pause the tour' : 'Play the tour');
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (!touring || !visible) return;
    timer = setTimeout(() => {
      select((current + 1) % stops.length);
      schedule();
    }, 6500);
  }
  for (const button of buttons)
    button.addEventListener('click', () => {
      tour(false);
      select(stops.findIndex((stop) => stop.id === button.dataset.stop));
      if (button.closest('.calendar') && innerWidth < 1000)
        stage.scrollIntoView({ block: 'center', behavior: calm.matches ? 'instant' : 'smooth' });
    });
  play.addEventListener('click', () => tour(!touring));
  select(current, false);
  tour(touring);

  // Three.js and the textures wait until the section is close.
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      if (!window.WebGL2RenderingContext || navigator.connection?.saveData) return;
      import('./earth.js')
        .then(({ createEarth }) => createEarth(canvas, labels, { onGrab: () => tour(false) }))
        .then((created) => {
          earth = created;
          earth.go(current, false);
          earth.run(visible);
          stage.classList.add('is-live');
        })
        .catch(() => {});
    },
    { rootMargin: '900px 0px' },
  );
  near.observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    earth?.run(visible);
    schedule();
  }).observe(stage);
}
