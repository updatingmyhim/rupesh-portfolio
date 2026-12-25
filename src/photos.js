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
    width: 1300,
    height: 1733,
    sizes: [
      ['photos/paris-portrait-540.webp', 540],
      ['photos/paris-portrait.webp', 1300],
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
  {
    id: 'seine',
    src: 'photos/seine.webp',
    width: 1300,
    height: 1733,
    sizes: [
      ['photos/seine-700.webp', 700],
      ['photos/seine.webp', 1300],
    ],
    alt: 'Rupesh stands on a cobbled quay under a bridge, looking over the Seine at sunset',
    title: 'The quay',
    caption: 'Sunset from the quay, beside the Seine.',
    focus: '42% 62%',
  },
  {
    id: 'bridge',
    src: 'photos/bridge.webp',
    width: 1600,
    height: 1200,
    sizes: [
      ['photos/bridge-700.webp', 700],
      ['photos/bridge.webp', 1600],
    ],
    alt: 'Rupesh in a patterned vest leans on a stone bridge, with the Seine and moored boats behind',
    title: 'The bridge',
    caption: 'On a bridge over the Seine.',
    focus: '56% 50%',
  },
  {
    id: 'eiffel',
    src: 'photos/eiffel.webp',
    width: 1300,
    height: 1629,
    sizes: [
      ['photos/eiffel-700.webp', 700],
      ['photos/eiffel.webp', 1300],
    ],
    alt: 'The Eiffel Tower lit gold at night, framed by two dark buildings',
    title: 'Eiffel Tower',
    caption: 'The Eiffel Tower after dark, moon included.',
    focus: '48% 40%',
  },
  {
    id: 'republique',
    src: 'photos/republique.webp',
    width: 1512,
    height: 725,
    sizes: [
      ['photos/republique-700.webp', 700],
      ['photos/republique.webp', 1512],
    ],
    alt: 'Bronze statue of Marianne on its stone column against a clear evening sky',
    title: 'République',
    caption: 'Place de la République in evening light.',
    focus: '50% 60%',
  },
  {
    id: 'munich',
    src: 'photos/munich.webp',
    width: 750,
    height: 909,
    sizes: [
      ['photos/munich.webp', 750],
    ],
    alt: 'Rupesh in a white jacket on the street in front of an ornate stone building in Munich',
    title: 'Munich',
    caption: 'Outside the Palace of Justice in Munich.',
    focus: '50% 80%',
  },
  {
    id: 'window-seat',
    src: 'photos/window-seat.webp',
    width: 1240,
    height: 1452,
    sizes: [
      ['photos/window-seat-700.webp', 700],
      ['photos/window-seat.webp', 1240],
    ],
    alt: 'Rupesh in a mint polo and glasses in a window seat on a plane',
    title: 'Window seat',
    caption: 'Window seat.',
    focus: '60% 45%',
  },
  {
    id: 'suit',
    src: 'photos/suit.webp',
    width: 710,
    height: 1203,
    sizes: [
      ['photos/suit.webp', 710],
    ],
    alt: 'Mirror photo of Rupesh in a navy suit and white shirt',
    title: 'Suited up',
    caption: 'Suited up.',
    focus: '50% 35%',
  },
  {
    id: 'systems',
    src: 'photos/systems.webp',
    width: 1300,
    height: 1300,
    sizes: [
      ['photos/systems-700.webp', 700],
      ['photos/systems.webp', 1300],
    ],
    alt: 'Rupesh beside a large white balloon as the team prepares it. Text reads Experience as a System Engineer, Paris, France',
    title: 'Systems engineer',
    caption: 'My week as a systems engineer in Paris.',
    focus: '20% 65%',
  },
  {
    id: 'liftoff',
    src: 'photos/liftoff.webp',
    width: 1124,
    height: 1855,
    sizes: [
      ['photos/liftoff-700.webp', 700],
      ['photos/liftoff.webp', 1124],
    ],
    alt: 'Rupesh stands in front of the balloon while teammates hold its neck and tie the line',
    title: 'Balloon team',
    caption: 'Tying off the balloon.',
    focus: '50% 45%',
  },
  {
    id: 'trio',
    src: 'photos/trio.webp',
    width: 1600,
    height: 901,
    sizes: [
      ['photos/trio-700.webp', 700],
      ['photos/trio.webp', 1600],
    ],
    alt: 'Selfie of Rupesh between two teammates in caps on a sunny campus',
    title: 'Three of us',
    caption: 'Sun, caps and a satellite to fly.',
    focus: '50% 55%',
  },
];

const routeMap = {
  video: 'photos/route-map.mp4',
  poster: 'photos/route-map.webp',
  width: 640,
  height: 480,
  label: 'Seat-back map of the flight from the Gulf to Chennai',
  caption: 'The flight home to Chennai, 28 June 2026.',
};
const river = {
  video: 'photos/river.mp4',
  poster: 'photos/river.webp',
  width: 540,
  height: 720,
  label: 'Houseboats along the Seine on a clear evening',
  caption: 'Houseboats on the Seine, 25 June 2026.',
};

// Where each photo appears. Move an id between lists to move the photo.
// Every inner list is one row, and photos in a row share one height, uncropped.
export const placement = {
  // Experience, under the satellite
  experience: [
    ['team', 'nacelle'],
    ['systems', 'applause', 'liftoff'],
  ],
  // People, "People I work with"
  work: [['watching', 'balloon']],
  // People, "People I met"
  met: [['fries', 'trio', 'campus']],
  // Gallery
  gallery: [
    ['seine', 'bridge', 'eiffel'],
    ['republique', 'paris'],
    ['munich', river, 'window-seat', 'suit'],
    ['inflight', routeMap],
  ],
};

export const photo = (id) => photos.find((item) => item.id === id);
export const srcset = (item, base) => item.sizes.map(([file, width]) => `${base}${file} ${width}w`).join(', ');
