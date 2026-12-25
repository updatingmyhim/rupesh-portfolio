export function mountAlbum(openViewer) {
  const album = document.querySelector('.album');
  if (!album) return;
  const leaves = [...album.querySelectorAll('.leaf')];
  const book = album.querySelector('.album-book');
  const [back, next] = album.querySelectorAll('[data-turn]');
  const status = album.querySelector('[aria-live]');
  let turned = 0;

  function show(count, announce = true) {
    turned = Math.max(0, Math.min(leaves.length, count));
    leaves.forEach((leaf, i) => {
      leaf.classList.toggle('is-turned', i < turned);
      // Leaves stack in reading order on both sides of the spine.
      leaf.style.setProperty('--z', i < turned ? i : leaves.length - i);
      leaf.inert = i !== turned && i !== turned - 1;
    });
    book.dataset.state = turned === 0 ? 'closed' : turned === leaves.length ? 'finished' : 'open';
    back.disabled = turned === 0;
    next.disabled = turned === leaves.length;
    if (announce)
      status.textContent =
        turned === 0 ? 'Cover' : turned === leaves.length ? 'The end, for now' : `Spread ${turned} of ${leaves.length - 1}`;
  }
  const turn = (by) => show(turned + by);
  back.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  album.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') turn(-1);
    else if (event.key === 'ArrowRight') turn(1);
    else return;
    event.preventDefault();
  });
  let down = 0;
  book.addEventListener('pointerdown', (event) => (down = event.clientX));
  book.addEventListener('click', (event) => {
    const moved = event.clientX - down;
    if (Math.abs(moved) > 34) return turn(moved < 0 ? 1 : -1);
    const box = book.getBoundingClientRect();
    if (turned === 0) return turn(1);
    if (turned === leaves.length) return turn(-1);
    const x = (event.clientX - box.left) / box.width;
    if (x > 0.88) turn(1);
    else if (x < 0.12) turn(-1);
    else openViewer(null, turned - 1);
  });
  show(0);
}
