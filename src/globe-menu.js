import { contributions } from './contributions.js';
import { experiences } from './content.js';
import { logoPath } from './walkthrough.js';

// Each pin represents a country. Only organizations with a documented base
// are placed on the globe. Internships and academic visits use the résumé location.
const countries = [
  {
    code: 'IN',
    name: 'India',
    point: [78.96, 21.1],
    entries: [
      { id: 'juspay', note: 'Headquarters · Bengaluru' },
      { role: 1 },
      { role: 2 },
      { role: 3 },
      { institution: 'Chennai Institute of Technology', note: 'B.E. · Chennai' },
    ],
  },
  {
    code: 'FR',
    name: 'France',
    point: [2.4, 46.6],
    entries: [
      { id: 'kestra', note: 'Headquarters · Engineering' },
      { role: 0 },
      { institution: 'UPEC & University of Lille', note: 'Data science and AI program' },
    ],
  },
  {
    code: 'US',
    name: 'United States',
    point: [-98, 39.1],
    entries: [
      { id: 'shopstr', note: 'Shopstr Markets' },
      { id: 'python', note: 'Python Software Foundation' },
      { id: 'openmetadata', note: 'OpenMetadata organization' },
      { id: 'layer5', note: 'Headquarters · Austin' },
      { id: 'kestra', note: 'Headquarters · Americas' },
    ],
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    point: [-3.2, 55.8],
    entries: [{ id: 'layer5', note: 'Engineering office · Edinburgh' }],
  },
  {
    code: 'DE',
    name: 'Germany',
    point: [10.5, 51.2],
    entries: [
      { institution: 'Technical University of Munich', note: 'Engineering program visit' },
      { institution: 'BMW, Airbus, VW Autostadt & Porsche', note: 'Industry visits · March 2025' },
    ],
  },
];
const placed = new Set(countries.flatMap((country) => country.entries.map((entry) => entry.id)));
const globalProjects = {
  code: 'GL',
  name: 'Global',
  entries: contributions.filter(({ id }) => !placed.has(id)).map(({ id }) => ({ id })),
};
const allGroups = [...countries, globalProjects];
const chevron =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 8 4 4 4-4"/></svg>';
const arrow =
  '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
const logo = (id) => `<img src="${logoPath(id)}" alt="" width="23" height="23">`;

function row(entry, index) {
  const org = entry.id && contributions.find((item) => item.id === entry.id);
  const job = experiences[entry.role];
  const name = org?.name || job?.organization || entry.institution;
  const note = org
    ? [entry.note, org.kind].filter(Boolean).join(' · ')
    : job
      ? job.role.split(' · ')[0] + ' · ' + job.place.split(',')[0]
      : entry.note;
  const mark = org
    ? logo(org.id)
    : `<span class="entry-abbr" aria-hidden="true">${name.slice(0, 2).toUpperCase()}</span>`;
  return `<button type="button" class="country-org" data-entry="${index}">
    ${mark}<span><strong>${name}</strong><small>${note}</small></span>${arrow}
  </button>`;
}

export function setupGlobe(dialog, openContribution) {
  const list = dialog.querySelector('.country-list');
  const labels = dialog.querySelector('.globe-labels');
  const status = dialog.querySelector('.globe-loading');
  let globe;
  let selected = countries[0];
  let initialized = false;

  function select(country, reveal = true) {
    selected = country;
    dialog.querySelector('.show-countries').hidden = false;
    for (const button of list.querySelectorAll('.country-heading')) {
      const active = button.dataset.country === country.code;
      button.setAttribute('aria-expanded', active);
      button.nextElementSibling.hidden = !active;
    }
    for (const marker of labels.children) {
      marker.setAttribute('aria-pressed', marker.dataset.country === country.code);
    }
    const heading = list.querySelector('[aria-expanded=true]');
    if (reveal) {
      const top = heading.offsetTop;
      const end = top + heading.parentElement.offsetHeight;
      if (top < list.scrollTop || end > list.scrollTop + list.clientHeight) {
        list.scrollTop = top;
      }
    }
    globe?.focus(country);
  }

  function visit(entry) {
    dialog.close();
    const section = entry.id ? 'open-source' : entry.institution ? 'about' : 'experience';
    const target = entry.id
      ? openContribution(entry.id)
      : entry.institution
        ? document.querySelector('#about .bio-grid article')
        : document.querySelector('#experience-list').children[entry.role];
    if (location.hash === '#globe') history.replaceState(null, '', '#' + section);
    else if (location.hash !== '#' + section) history.pushState(null, '', '#' + section);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: target.offsetHeight > innerHeight ? 'start' : 'center' });
  }

  function prepare() {
    initialized = true;
    list.innerHTML = allGroups
      .map((country) => {
        const badges = country.entries
          .filter((entry) => entry.id)
          .slice(0, 3)
          .map((entry) => logo(entry.id))
          .join('');
        return `<div class="country-group">
        <button type="button" class="country-heading" data-country="${country.code}" aria-controls="list-${country.code}" aria-expanded="false">
          <span>${country.name}</span><span class="country-badges">${badges}</span>${chevron}
        </button>
        <div class="country-entries" id="list-${country.code}" hidden>
          ${country.point ? '' : '<p>Projects without a verified country base.</p>'}
          ${country.entries.map(row).join('')}
        </div>
      </div>`;
      })
      .join('');
    labels.innerHTML = countries
      .map(
        ({ code, name, entries }) =>
          `<button type="button" data-country="${code}" class="globe-pin" aria-label="Explore ${name}" hidden>
        ${entries[0].id ? logo(entries[0].id) : '<span class="visit-icon" aria-hidden="true">DE</span>'}
        <span>${name}</span>
      </button>`,
      )
      .join('');
    function collapse() {
      const current = list.querySelector('[aria-expanded=true]');
      if (!current) return;
      current.setAttribute('aria-expanded', 'false');
      current.nextElementSibling.hidden = true;
      dialog.querySelector('.show-countries').hidden = true;
      for (const pin of labels.children) pin.setAttribute('aria-pressed', 'false');
      list.scrollTop = 0;
      globe?.overview();
    }
    dialog.querySelector('.show-countries').addEventListener('click', collapse);
    dialog.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-country]');
      const row = event.target.closest('[data-entry]');
      if (choice?.getAttribute('aria-expanded') === 'true') return collapse();
      if (choice) select(allGroups.find((place) => place.code === choice.dataset.country));
      if (row) visit(selected.entries[Number(row.dataset.entry)]);
    });
    dialog.querySelector('.globe-reset').addEventListener('click', () => {
      select(countries[0]);
      list.scrollTop = 0;
      globe.reset();
    });
  }

  async function show() {
    if (dialog.open) return;
    dialog.showModal();
    if (!initialized) prepare();
    select(countries[0], false);
    list.scrollTop = 0;
    if (!globe) {
      status.textContent = 'Loading globe…';
      try {
        const { createGlobe } = await import('./atlas.js');
        globe ??= createGlobe(dialog, countries, select);
        status.hidden = true;
      } catch {
        status.textContent = 'Globe unavailable. Explore the country list.';
        return;
      }
    }
    if (dialog.open) {
      globe.open(selected);
      if (!list.querySelector('[aria-expanded=true]')) globe.overview();
    }
  }

  document
    .querySelectorAll('.map-open, .globe-link')
    .forEach((button) => button.addEventListener('click', show));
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
