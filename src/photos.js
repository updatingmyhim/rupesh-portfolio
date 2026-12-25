// The photo library. The album, the journey, the event passes and the viewer
// all use these entries. Put files in `public/photos/`.
//
// src      largest file, without a leading slash
// sizes    [[file, width], …] smaller copies the browser can choose from
// focus    CSS object-position, so faces stay in frame when a layout crops
// contain  true shows the whole picture on its album page, uncropped
// wide     true gives the photo a full spread in the album
export const photos = [
  {
    id: 'press',
    src: 'photos/press.webp',
    width: 724,
    height: 766,
    sizes: [['photos/press.webp', 724]],
    alt: 'Poster titled From CIT Chennai to Paris, with Rupesh in a navy suit beside a Times of India article headlined City teen part of SAT programme at Paris university',
    title: 'In the paper',
    caption: 'Featured in The Times of India for the satellite program in Paris.',
    focus: '50% 50%',
    contain: true,
  },
  {
    id: 'paris',
    src: 'photos/paris-portrait.webp',
    width: 1080,
    height: 1440,
    sizes: [
      ['photos/paris-portrait-540.webp', 540],
      ['photos/paris-portrait.webp', 1080],
    ],
    alt: 'Rupesh in a light blue shirt and glasses in front of the domed Institut de France in Paris',
    title: 'Paris',
    caption: 'Outside the Institut de France, on the Left Bank of the Seine.',
    focus: '56% 78%',
  },
  {
    id: 'cubesat',
    src: 'photos/cubesat-sky.webp',
    width: 2880,
    height: 1044,
    sizes: [
      ['photos/cubesat-sky-720.webp', 720],
      ['photos/cubesat-sky-1440.webp', 1440],
      ['photos/cubesat-sky.webp', 2880],
    ],
    alt: 'Silhouette of a small satellite with two solar panels on a tether, against a blue sky with sunlit cloud',
    title: 'CubeSat',
    caption: 'A CubeSat on its tether, seen from the ground.',
    focus: '50% 50%',
    wide: true,
  },
  {
    id: 'team',
    src: 'photos/team.webp',
    width: 1600,
    height: 1066,
    sizes: [
      ['photos/team-800.webp', 800],
      ['photos/team.webp', 1600],
    ],
    alt: 'Rupesh and four teammates point at the finished red and silver satellite on a table outside a university building',
    title: 'The team',
    caption: 'With the finished satellite at UPEC, 26 June 2026.',
    focus: '42% 40%',
  },
  {
    id: 'nacelle',
    src: 'photos/nacelle.webp',
    width: 1600,
    height: 1200,
    sizes: [
      ['photos/nacelle-800.webp', 800],
      ['photos/nacelle.webp', 1600],
    ],
    alt: 'Four hands steady a CubeSat with solar panels inside a silver aluminium frame',
    title: 'Fitting the nacelle',
    caption: 'Fitting the CubeSat into its nacelle.',
    focus: '50% 55%',
  },
  {
    id: 'balloon',
    src: 'photos/balloon.webp',
    width: 1600,
    height: 1198,
    sizes: [
      ['photos/balloon-800.webp', 800],
      ['photos/balloon.webp', 1600],
    ],
    alt: 'Rupesh in sunglasses and a blue polo in front of a large white balloon while teammates prepare the line',
    title: 'Flight day',
    caption: 'Flight day, with the balloon filled and ready.',
    focus: '18% 60%',
  },
  {
    id: 'applause',
    src: 'photos/applause.webp',
    width: 1600,
    height: 1066,
    sizes: [
      ['photos/applause-800.webp', 800],
      ['photos/applause.webp', 1600],
    ],
    alt: 'The team lean on a railing outside the campus and clap, with Rupesh filming on a phone',
    title: 'Applause',
    caption: 'Applause from the railing.',
    focus: '50% 60%',
  },
  {
    id: 'watching',
    src: 'photos/watching.webp',
    width: 1600,
    height: 1066,
    sizes: [
      ['photos/watching-800.webp', 800],
      ['photos/watching.webp', 1600],
    ],
    alt: 'Close view of the team watching, with Rupesh in a blue polo filming on a phone',
    title: 'Watching',
    caption: 'All eyes on the satellite.',
    focus: '60% 40%',
  },
  {
    id: 'campus',
    src: 'photos/campus.webp',
    width: 750,
    height: 530,
    sizes: [
      ['photos/campus.webp', 750],
    ],
    alt: 'Selfie of Rupesh in sunglasses and a teammate in a cap and striped top on a sunny campus',
    title: 'On campus',
    caption: 'On campus on flight day.',
    focus: '50% 50%',
  },
  {
    id: 'fries',
    src: 'photos/fries.webp',
    width: 1600,
    height: 901,
    sizes: [
      ['photos/fries-800.webp', 800],
      ['photos/fries.webp', 1600],
    ],
    alt: 'Selfie of Rupesh with four friends sitting under a hedge, eating fries from paper cones',
    title: 'Fries',
    caption: 'Fries with friends in Paris.',
    focus: '30% 50%',
  },
  {
    id: 'inflight',
    src: 'photos/inflight.webp',
    width: 1500,
    height: 1125,
    sizes: [
      ['photos/inflight-800.webp', 800],
      ['photos/inflight.webp', 1500],
    ],
    alt: 'Airline meal tray with pasta, bread, cheese and crackers',
    title: 'In the air',
    caption: 'Dinner in the air.',
    focus: '50% 60%',
  },
  {
    id: 'symphony',
    src: 'photos/symphony.webp',
    width: 1080,
    height: 1080,
    sizes: [
      ['photos/symphony-800.webp', 800],
      ['photos/symphony.webp', 1080],
    ],
    alt: 'Event card reading I am attending Symphony, India’s flagship voice AI summit, with a mirror photo of Rupesh, Founder, Kubryx',
    title: 'Symphony',
    caption: 'Symphony by Bolna, a voice AI summit in Bengaluru.',
    focus: '50% 50%',
    contain: true,
  },
];

// The gallery under the satellite in Experience. Photos are shown whole, and each
// row shares one height. A clip is { video, poster, width, height, label, caption }.
export const paris = [
  { title: 'Building it', photos: ['team', 'nacelle'] },
  { title: 'Flight day', photos: ['balloon', 'applause', 'watching'] },
  {
    title: 'Around it',
    photos: [
      'fries',
      'campus',
      'inflight',
      {
        video: 'photos/route-map.mp4',
        poster: 'photos/route-map.webp',
        width: 640,
        height: 480,
        label: 'Seat-back map of the flight from the Gulf to Chennai',
        caption: 'The flight home to Chennai, 28 June 2026.',
      },
    ],
  },
];

export const photo = (id) => photos.find((item) => item.id === id);
export const srcset = (item, base) => item.sizes.map(([file, width]) => `${base}${file} ${width}w`).join(', ');
