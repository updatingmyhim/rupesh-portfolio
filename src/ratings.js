// Competitive programming ratings. `current` and `peak` are shown side by side.
// To refresh, copy the numbers from each profile and update `checked`.
export const checked = 'December 2026';

// Daily practice. Add `days: 120` to an entry to show its streak length.
export const streaks = [
  { name: 'Jane Street', logo: 'janestreet.webp', what: 'Puzzles', url: 'https://www.janestreet.com/puzzles/' },
  { name: 'LeetCode', logo: 'leetcode.svg', what: 'Problems', url: 'https://leetcode.com/problemset/' },
  { name: 'Codeforces', logo: 'codeforces.svg', what: 'Problems', url: 'https://codeforces.com/problemset' },
];

export const ratings = [
  {
    id: 'leetcode',
    name: 'LeetCode',
    peak: 1938,
    peakTitle: 'Knight',
    current: 1877,
    currentTitle: 'Knight',
    facts: [
      ['48,252', 'global rank of 897,632'],
      ['30', 'contests attended'],
    ],
    // Line shape only, traced from the contest graph on LeetCode. Values run
    // from 0 (bottom of the graph) to 1 (top). LeetCode prints two of the
    // ratings, so the chart labels those two and nothing else.
    curve: {
      points: [
        0.11, 0.05, 0.14, 0.18, 0.2, 0.17, 0.15, 0.14, 0.18, 0.16, 0.19, 0.2, 0.21, 0.2, 0.25, 0.3, 0.34,
        0.41, 0.48, 0.53, 0.56, 0.61, 0.64, 0.67, 0.69, 0.65, 0.63, 0.6, 0.6, 0.63,
      ],
      peakAt: 24,
      levels: [
        ['Knight', 0.59],
        ['Guardian', 0.9],
      ],
    },
  },
  {
    id: 'codeforces',
    name: 'Codeforces',
    peak: 1635,
    peakTitle: 'Expert',
    current: 1290,
    currentTitle: 'Pupil',
    facts: [['vsrupeshkumar.', 'handle']],
    // Rating bands published by Codeforces.
    scale: {
      min: 800,
      max: 1900,
      bands: [
        ['Newbie', 800],
        ['Pupil', 1200],
        ['Specialist', 1400],
        ['Expert', 1600],
      ],
    },
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    peak: 1674,
    peakTitle: '4-star',
    facts: [],
  },
];
