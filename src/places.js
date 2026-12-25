import { contributions } from './contributions.js';
import { experiences, projects } from './content.js';

// The résumé names these projects under issues opened, separately from PRs.
export const reports = {
  huggingface: ['Hugging Face', 'huggingface'],
  deepmind: ['Google DeepMind', 'google-deepmind'],
  mistral: ['Mistral AI', 'mistralai'],
  nvidia: ['NVIDIA', 'NVIDIA'],
  meta: ['Meta', 'meta'],
  janestreet: ['Jane Street', 'janestreet'],
  hrt: ['Hudson River Trading', 'hudson-trading'],
  cern: ['CERN', 'CERN'],
  bitcoin: ['Bitcoin Core', 'bitcoin/bitcoin'],
};

function contribution(id, base) {
  const org = contributions.find((item) => item.id === id);
  return { type: 'merge', id, brand: id, name: org.name, note: [base, org.kind].filter(Boolean).join(' · ') };
}
function issue(brand, city) {
  return {
    type: 'issue',
    brand,
    name: reports[brand][0],
    note:
      city === 'Distributed project'
        ? 'Issue reporting · Global project'
        : 'Issue reporting · Organization in ' + city,
  };
}
function job(role, brand) {
  const work = experiences[role];
  return {
    type: 'work',
    role,
    brand,
    name: work.organization,
    note: work.role.split(' · ')[0] + ' · ' + work.place.split(',')[0],
  };
}
function study(name, note, brand) {
  return { type: 'work', name, note, brand };
}
function tool(brand, company, theme) {
  const project = projects.findIndex((item) => item.theme === theme);
  return { type: 'project', brand, project, name: company, note: 'Used in ' + projects[project].name };
}
// These are locations of organizations, never personal travel or work claims.
function office(brand, city) {
  const juspay = brand === 'juspay';
  return {
    type: 'office',
    brand,
    name: juspay ? 'Juspay' : 'Straive',
    note: city + ' office · View locations',
    url: juspay ? 'https://juspay.io/about' : 'https://www.straive.com/contact-us/',
  };
}

export const places = [
  {
    code: 'IN',
    iso: 356,
    name: 'India',
    point: [78.96, 21.1],
    entries: [
      contribution('juspay', 'Headquarters · Bengaluru'),
      job(1),
      job(2),
      job(3, 'straive'),
      study('Chennai Institute of Technology', 'B.E. · Chennai'),
    ],
  },
  {
    code: 'FR',
    iso: 250,
    name: 'France',
    point: [2.4, 46.6],
    entries: [
      contribution('kestra', 'Headquarters · Engineering'),
      job(0),
      issue('mistral', 'Paris'),
      issue('huggingface', 'Paris'),
      study('UPEC & University of Lille', 'Data science and AI program'),
    ],
  },
  {
    code: 'US',
    iso: 840,
    name: 'United States',
    point: [-98, 39.1],
    entries: [
      contribution('redhat', 'Headquarters · Raleigh'),
      contribution('python', 'Python Software Foundation'),
      contribution('openmetadata', 'Organization base'),
      contribution('shopstr', 'Shopstr Markets'),
      contribution('layer5', 'Headquarters · Austin'),
      contribution('kestra', 'Headquarters · Americas'),
      issue('nvidia', 'Santa Clara'),
      issue('meta', 'Menlo Park'),
      issue('huggingface', 'New York'),
      issue('janestreet', 'New York'),
      issue('hrt', 'New York'),
      tool('aws', 'Amazon Web Services', 'night'),
    ],
  },
  {
    code: 'GB',
    iso: 826,
    name: 'United Kingdom',
    point: [-3.2, 55.8],
    entries: [
      contribution('layer5', 'Engineering office · Edinburgh'),
      issue('deepmind', 'London'),
      tool('flagsmith', 'Flagsmith', 'flag'),
    ],
  },
  {
    code: 'DE',
    iso: 276,
    name: 'Germany',
    point: [10.5, 51.2],
    entries: [
      study('Technical University of Munich', 'Engineering program visit', 'tum'),
      study('Airbus', 'Industry visit · March 2025', 'airbus'),
      study('BMW, VW Autostadt & Porsche', 'Industry visits · March 2025'),
    ],
  },
  { code: 'CH', iso: 756, name: 'Switzerland', point: [6.06, 46.23], entries: [issue('cern', 'Geneva')] },
  { code: 'CA', iso: 124, name: 'Canada', point: [-75.7, 45.4], entries: [tool('qnx', 'QNX', 'qnx')] },
  {
    code: 'AU',
    iso: 36,
    name: 'Australia',
    point: [151.21, -33.87],
    entries: [tool('atlassian', 'Atlassian', 'context')],
  },
  { code: 'BR', iso: 76, name: 'Brazil', point: [-46.63, -23.55], entries: [office('juspay', 'São Paulo')] },
  { code: 'IE', iso: 372, name: 'Ireland', point: [-6.26, 53.35], entries: [office('juspay', 'Dublin')] },
  {
    code: 'NI',
    iso: 558,
    name: 'Nicaragua',
    point: [-86.25, 12.11],
    entries: [office('straive', 'Managua')],
  },
  {
    code: 'PH',
    iso: 608,
    name: 'Philippines',
    point: [121, 14.48],
    entries: [office('straive', 'Parañaque')],
  },
  {
    code: 'SG',
    iso: 702,
    name: 'Singapore',
    point: [103.85, 1.3],
    entries: [office('juspay', 'Singapore'), office('straive', 'Singapore')],
  },
  {
    code: 'AE',
    iso: 784,
    name: 'United Arab Emirates',
    short: 'UAE',
    point: [55.27, 25.2],
    entries: [office('juspay', 'Dubai')],
  },
  { code: 'VN', iso: 704, name: 'Vietnam', point: [105.85, 21.02], entries: [office('straive', 'Hanoi')] },
];
const placed = new Set(places.flatMap((place) => place.entries.map((entry) => entry.id)));
export const globalGroup = {
  code: 'GL',
  name: 'Global',
  entries: [
    ...contributions.filter((org) => !placed.has(org.id)).map((org) => contribution(org.id)),
    issue('bitcoin', 'Distributed project'),
  ],
};

// The directory and walkthroughs use the same organization bases.
// Additional offices and project vendors do not count as contributor locations.
export function orgPlaces(brand, type = 'merge') {
  return [...places, globalGroup].filter((p) => p.entries.some((e) => e.brand === brand && e.type === type));
}

export function locationMark(place) {
  if (place.code !== 'GL')
    return `<img class="country-flag" src="${import.meta.env.BASE_URL}flags/${place.code.toLowerCase()}.svg" width="16" height="12" alt="">`;
  return '<svg class="world-mark" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.4" ry="8"/><path d="M2 10h16"/></svg>';
}

export function locationText(brand, type = 'merge', compact = false) {
  const bases = orgPlaces(brand, type);
  const labels = bases.map((place) => {
    let name = place.name;
    if (compact && bases.length > 1) name = { GB: 'UK', US: 'US' }[place.code] || name;
    return `<span>${locationMark(place)}${name}</span>`;
  });
  return labels.join('');
}
