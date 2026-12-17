import { logoPath } from './walkthrough.js';
import { places, globalGroup, reports, locationText } from './places.js';

const chevron =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 8 4 4 4-4"/></svg>';
const arrow =
  '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 10h14m-6-6 6 6"/></svg>';
const logo = (id) => `<img src="${logoPath(id)}" alt="" width="23" height="23">`;
const subtitles = {
  all: 'Organizations, offices and project platforms',
  merge: 'Organizations where I contributed to merged PRs',
  issue: 'Organizations where I opened issues',
  work: 'Where I worked, studied and visited',
  project: 'Home countries of tools I built with',
  office: 'Organization offices outside my work locations',
};

function row({ type, brand, name, note, url }, index) {
  const mark = brand
    ? logo(brand)
    : `<span class="entry-abbr" aria-hidden="true">${name.slice(0, 2).toUpperCase()}</span>`;
  const content = `${mark}<span><strong>${name}</strong><small>${note}</small></span>${arrow}`;
  return url
    ? `<a class="country-org" data-type="${type}" href="${url}" target="_blank" rel="noopener">${content}</a>`
    : `<button type="button" class="country-org" data-type="${type}" data-entry="${index}">${content}</button>`;
}

export function setupGlobe(dialog, openContribution, viewProject) {
  const list = dialog.querySelector('.country-list');
  const labels = dialog.querySelector('.globe-labels');
  const status = dialog.querySelector('.globe-loading');
  const filter = dialog.querySelector('.globe-filter');
  const showAll = dialog.querySelector('.show-countries');
  const distributed = dialog.querySelector('.global-choice');
  let globe, selected, groups;

  document.querySelector('.report-logos').innerHTML = Object.entries(reports)
    .map(
      ([brand, [name, repo]]) =>
        `<a id="report-${brand}" href="https://github.com/${repo}" target="_blank" rel="noopener" aria-label="${name} on GitHub">
      ${logo(brand)}<span>${name}<span class="base-tags">${locationText(brand, 'issue', true)}</span></span>${arrow}
    </a>`,
    )
    .join('');

  function select(code, reveal = true) {
    selected = groups.find((place) => place.code === code);
    showAll.hidden = !selected;
    distributed.setAttribute('aria-pressed', code === 'GL');
    for (const button of list.querySelectorAll('.country-heading')) {
      const active = button.dataset.country === code;
      button.setAttribute('aria-expanded', active);
      button.nextElementSibling.hidden = !active;
    }
    for (const marker of labels.children)
      marker.setAttribute('aria-pressed', marker.dataset.country === code);
    if (!selected) {
      list.scrollTop = 0;
      globe?.overview();
      return;
    }
    const heading = list.querySelector('[aria-expanded=true]');
    if (reveal) {
      const top = heading.offsetTop;
      const end = top + heading.parentElement.offsetHeight;
      if (top < list.scrollTop || end > list.scrollTop + list.clientHeight) list.scrollTop = top;
    }
    globe?.focus(selected);
  }

  function visit(entry) {
    dialog.close();
    if (entry.type === 'project') {
      viewProject(entry.project);
      return;
    }
    let target;
    if (entry.type === 'merge') target = openContribution(entry.id);
    else if (entry.type === 'issue') target = document.getElementById('report-' + entry.brand);
    else if (entry.role !== undefined)
      target = document.querySelector('#experience-list').children[entry.role];
    else target = document.querySelector('#about .bio-grid article');

    const anchor = entry.type === 'issue' ? target : target.closest('.portfolio-content > section');
    const hash = '#' + anchor.id;
    if (location.hash === '#globe') history.replaceState(null, '', hash);
    else if (location.hash !== hash) history.pushState(null, '', hash);
    if (!target.matches('a')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: target.offsetHeight > innerHeight ? 'start' : 'center' });
  }

  function renderGroups() {
    const mode = filter.value;
    groups = [...places, globalGroup]
      .map((place) => ({
        ...place,
        entries: place.entries.filter((entry) => mode === 'all' || entry.type === mode),
      }))
      .filter((place) => place.entries.length);
    const total = groups.filter((p) => p.point).length;
    dialog.querySelector('.globe-subtitle').textContent = `${total} countries · ${subtitles[mode]}`;
    const global = groups.find((p) => p.code === 'GL');
    distributed.hidden = !global;
    if (global)
      distributed.innerHTML = `<span class="country-badges">${global.entries
        .slice(0, 3)
        .map((e) => logo(e.brand))
        .join('')}</span> Global (${global.entries.length})`;
    list.innerHTML = groups
      .map((place) => {
        const badges = place.entries
          .filter((e) => e.brand)
          .slice(0, 3)
          .map((e) => logo(e.brand))
          .join('');
        return `<div class="country-group">
        <button type="button" class="country-heading" data-country="${place.code}" aria-controls="list-${place.code}" aria-expanded="false">
          <span>${place.name}</span><span class="country-badges">${badges}</span>${chevron}
        </button>
        <div class="country-entries" id="list-${place.code}" hidden>
          ${place.point ? '' : '<p>Projects without a verified country base.</p>'}
          ${place.entries.map(row).join('')}
        </div>
      </div>`;
      })
      .join('');
    for (const button of labels.children) {
      const country = groups.find((group) => group.code === button.dataset.country);
      // Keep pins offscreen until the globe has projected their coordinates.
      button.hidden = true;
      if (!country) continue;
      const brand = country.entries.find((e) => e.brand)?.brand;
      button.innerHTML = `${brand ? logo(brand) : ''}<span>${country.short || country.name}</span>`;
    }
    list.scrollTop = 0;
    globe?.filter(groups);
    select(groups[0].code, false);
  }

  function setupLabels() {
    labels.innerHTML = places
      .map(
        ({ code, name }) =>
          `<button type="button" data-country="${code}" class="globe-pin" aria-label="Explore ${name}" hidden></button>`,
      )
      .join('');
  }
  setupLabels();
  filter.addEventListener('change', renderGroups);
  showAll.addEventListener('click', () => select(null));
  dialog.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-country]');
    const row = event.target.closest('[data-entry]');
    if (choice) select(choice.getAttribute('aria-expanded') === 'true' ? null : choice.dataset.country);
    if (row) visit(selected.entries[Number(row.dataset.entry)]);
  });
  dialog.querySelector('.globe-reset').addEventListener('click', () => {
    filter.value = 'all';
    renderGroups();
    globe?.reset();
  });

  async function show(code) {
    if (dialog.open) return;
    dialog.showModal();
    filter.value = code ? 'merge' : 'all';
    renderGroups();
    if (code) select(code);
    if (!globe) {
      status.textContent = 'Loading globe…';
      try {
        const { createGlobe } = await import('./atlas.js');
        globe ??= createGlobe(dialog, places, (place) => select(place.code));
        status.hidden = true;
      } catch {
        status.textContent = 'Globe unavailable. Explore the country list.';
        return;
      }
    }
    if (dialog.open) {
      globe.filter(groups);
      globe.open(selected || places[0]);
      if (!selected) globe.overview();
    }
  }
  document
    .querySelectorAll('.map-open,.globe-link')
    .forEach((button) => button.addEventListener('click', () => show()));
  document.querySelector('.walkthrough-locations').addEventListener('click', (event) => {
    const base = event.target.closest('[data-base]');
    if (base) show(base.dataset.base);
  });
  dialog.addEventListener('close', () => {
    globe?.close();
    if (location.hash === '#globe') history.replaceState(null, '', location.pathname + location.search);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#globe') show();
    else if (dialog.open) dialog.close();
  });
  if (location.hash === '#globe') show();
}
