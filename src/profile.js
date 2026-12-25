// Identity, links and availability. Every section that shows one of these reads
// it from here, so a change in this file updates the whole site.
export const profile = {
  name: 'Rupesh Kumar V S',
  shortName: 'Rupesh Kumar',
  headline: 'Open source contributor and bug bounty hunter',
  location: 'Chennai, India',
  email: 'vsrupeshoffl@gmail.com',
  linkedin: 'https://www.linkedin.com/in/rupeshkumarvs',
  linkedinHandle: 'in/rupeshkumarvs',
  github: 'victrvondoom',
  resume: 'rupesh-kumar-resume.pdf?v=2',
  portrait: 'photos/press-portrait.webp',
};

// Set `open` to false to remove every "open to work" label.
export const availability = {
  open: true,
  label: 'Open to work',
  roles: 'Quant firms and software engineering teams',
  short: 'Open to quant and software roles',
};

// Other places to connect. Without a `url`, the button opens an email asking
// for the handle. Add `url` and it goes straight to the profile.
export const socials = [
  { id: 'slack', name: 'Slack' },
  { id: 'discord', name: 'Discord' },
  { id: 'x', name: 'Twitter' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'roblox', name: 'Roblox' },
];

// Topic tags in the contact area. Each opens an email with this subject.
export const topics = [
  { label: 'Quant roles', subject: 'Quant role' },
  { label: 'Software engineering', subject: 'Software engineering role' },
  { label: 'Open source', subject: 'Open source collaboration' },
  { label: 'Bug bounty', subject: 'Security and bug bounty' },
  { label: 'Say hello', subject: 'Hello Rupesh' },
];

export const answers = [
  {
    q: 'What roles are you looking for?',
    a: 'Roles at quant firms and on software engineering teams. I’m also happy to talk about open source and security work.',
  },
  {
    q: 'What have you shipped?',
    a: 'Six projects with public code, 31 merged pull requests across 16 organizations, and work at BSAP, Indian Bank and Straive.',
    link: ['See the work', '#work'],
  },
  {
    q: 'How strong are your algorithms?',
    a: 'My LeetCode rating peaked at 1,938 (Knight) and my Codeforces rating at 1,635 (Expert).',
    link: ['See the ratings', '#ratings'],
  },
  {
    q: 'When do you graduate?',
    a: 'In 2028. I’m studying for a B.E. in Computer Science Engineering at Chennai Institute of Technology.',
  },
  {
    q: 'Where have you worked and studied?',
    a: 'I’m based in Chennai. I’ve joined programs in Germany, France and Taiwan.',
    link: ['See the journey', '#journey'],
  },
];
