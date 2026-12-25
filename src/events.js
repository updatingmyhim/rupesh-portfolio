// Conferences and developer events. Only `name` and `kind` are required.
// Any field you leave out (city, date, note, photo, url) is not shown.
//
// {
//   name: 'Event name', kind: 'Developer conference', role: 'Attendee',
//   city: 'Berlin, Germany', date: 'Jul 2026', note: 'What you did there.',
//   photo: 'id from src/photos.js', url: 'https://…',
// }
//
// Crop badge photos before publishing: no barcodes, QR codes or ticket numbers.
export const events = [
  {
    name: 'Symphony by Bolna',
    kind: 'Voice AI summit',
    role: 'Attendee',
    city: 'The Lalit Ashok, Bengaluru',
    date: '20 Nov 2026',
    photo: 'symphony',
  },
  {
    name: 'WeAreDevelopers',
    kind: 'Developer conference',
    role: 'Attendee',
  },
];
