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
];

export const photo = (id) => photos.find((item) => item.id === id);
export const srcset = (item, base) => item.sizes.map(([file, width]) => `${base}${file} ${width}w`).join(', ');
