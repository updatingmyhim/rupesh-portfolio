// The travel timeline, the globe and the calendar all read this file.
//
// Add a stop: copy an entry in `stops`, set the month as 'YYYY-MM' and the
// coordinates as [latitude, longitude]. The calendar grows to fit.
export const home = { name: 'Chennai', code: 'IN', at: [13.08, 80.27] };

export const stops = [
  {
    id: 'germany-2025',
    country: 'Germany',
    code: 'DE',
    month: '2025-03',
    at: [48.14, 11.58],
    title: 'Engineering program',
    text: 'Visits to BMW, Airbus, VW Autostadt, Porsche and the Technical University of Munich.',
    marks: ['tum', 'airbus'],
    photo: 'munich',
  },
  {
    id: 'france-2025',
    country: 'France',
    code: 'FR',
    month: '2025-03',
    at: [50.63, 3.06],
    title: 'Data science and AI program',
    text: 'Study at UPEC and the University of Lille.',
  },
  {
    id: 'france-2026',
    country: 'France',
    code: 'FR',
    month: '2026-06',
    at: [48.86, 2.35],
    title: 'CubeSat integration and launch',
    text: 'India’s sole representative at BYOS-1 in Paris: 42 engineers, 12 countries, one satellite in five days.',
    link: ['Read about the role', '#experience'],
    photo: 'paris',
  },
  {
    id: 'taiwan-2026',
    country: 'Taiwan',
    code: 'TW',
    month: '2026-07',
    at: [23.9, 121],
    title: 'Summer program',
    text: 'A summer program in Taiwan, weeks after the CubeSat in Paris.',
  },
];

export const quote = {
  text: 'Last week, a satellite in France. Next week, a summer program in Taiwan.',
  note: 'Rupesh, summer 2026',
};

// Rows on the calendar. `stops` above fill the first one.
export const lanes = [
  { id: 'abroad', name: 'Abroad' },
  { id: 'work', name: 'Work' },
  { id: 'community', name: 'Community' },
];

export const entries = [
  { lane: 'community', name: 'Toastmasters', detail: 'Charter member', from: '2025-03', to: '2025-10' },
  { lane: 'work', name: 'Straive', detail: 'Data management intern', from: '2025-11', to: '2025-11' },
  { lane: 'work', name: 'BSAP', detail: 'Software engineer trainee', from: '2026-01', to: '2026-03' },
  { lane: 'work', name: 'Indian Bank', detail: 'IT systems intern', from: '2026-05', to: '2026-05' },
];

const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const index = (month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1;
export const label = (month, short) => {
  const name = names[Number(month.slice(5)) - 1];
  return (short ? name.slice(0, 3) : name) + ' ' + month.slice(0, 4);
};

const all = [
  ...stops.map((stop) => ({ lane: 'abroad', name: stop.country, detail: stop.title, from: stop.month, to: stop.month, stop: stop.id, code: stop.code })),
  ...entries,
];
const first = Math.min(...all.map((item) => index(item.from)));
const last = Math.max(...all.map((item) => index(item.to)));
export const months = Array.from({ length: last - first + 1 }, (_, i) => {
  const at = first + i;
  return { year: Math.floor(at / 12), name: names[at % 12], first: !i || at % 12 === 0 };
});
// Column positions, plus a track for each lane so items in the same month stack.
export const calendar = lanes.map((lane) => {
  const ends = [];
  const items = all
    .filter((item) => item.lane === lane.id)
    .sort((a, b) => index(a.from) - index(b.from))
    .map((item) => {
      const start = index(item.from) - first;
      const end = index(item.to) - first;
      // Country labels are wider than one month, so neighbours go on another track.
      const room = item.stop ? 1 : 0;
      let track = ends.findIndex((x) => x < start - room);
      if (track < 0) track = ends.length;
      ends[track] = end;
      const when = item.from === item.to ? label(item.from) : label(item.from, true) + ' to ' + label(item.to, true);
      return { ...item, start, end, track, when };
    });
  return { ...lane, items, tracks: ends.length };
});
