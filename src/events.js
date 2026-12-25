// Conferences and developer events. Only `name` and `kind` are required.
// Any field you leave out (city, date, note, photo, url) is not shown.
//
// {
//   name: 'Event name', kind: 'Developer conference', role: 'Attendee',
//   city: 'Berlin, Germany', date: 'Jul 2026', note: 'What you did there.',
//   photo: 'id from src/photos.js', url: 'https://…',
//   badge: { badge: 'prefix', front: '…', back: '…' }, // public/events/prefix-front.svg, -back.svg, -strap.svg
// }
//
// Crop badge photos before publishing: no barcodes, QR codes or ticket numbers.
export const events = [
  {
    name: 'WeAreDevelopers Conference India',
    role: 'Attendee',
    kind: 'Developer conference',
    city: 'BIEC, Bengaluru',
    date: '25–26 Nov 2026',
    url: 'https://www.wearedevelopers.com/conference-india',
    badge: {
      badge: 'wearedevelopers',
      front: 'Front of my WeAreDevelopers Conference India badge: Attendee, Rupesh Kumar, Chennai Institute of Technology.',
      back: 'Back of my WeAreDevelopers badge: Turn 3 days into 365.',
    },
  },
  {
    name: 'Symphony by Bolna',
    kind: 'Voice AI summit',
    role: 'Attendee',
    city: 'The Lalit Ashok, Bengaluru',
    date: '20 Nov 2026',
    photo: 'symphony',
  },
];
