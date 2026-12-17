export const projects = [
  {
    name: 'PayeeProof', category: 'Payments · Web3', theme: 'payee',
    summary: 'An accounts-payable agent that verifies who gets paid before it releases funds to construction subcontractors.',
    metrics: [['7', 'invoice checks'], ['1', 'authorized contract'], ['120', 'blocks per grant']],
    diagram: ['Invoice', 'Verify', 'Settle'],
    details: [
      'Cross-checks every AI-extracted field with a deterministic parser before settling the invoice on QoreChain.',
      'Places a hold on changed payout wallets and reverts settlement on-chain when invoice data mismatches.',
      'Uses hybrid ML-DSA-87 and secp256k1 keys. Each agent grant is scoped to one contract, three transactions, and 120 blocks.',
    ],
    url: 'https://github.com/rupeshkumarvs/payeee-proof',
  },
  {
    name: 'Night Shift', category: 'Cloud · Voice AI', theme: 'night',
    summary: 'A voice on-call assistant that traces AWS incidents and acts after the engineer gives explicit spoken approval.',
    metrics: [['2.4–5.5 min', 'verified recovery'], ['3', 'allowlisted fixes'], ['405', 'tests']],
    diagram: ['Alarm', 'Diagnose', 'Approve'],
    details: [
      'Correlates CloudWatch alarms with the CloudTrail changes that preceded them and proposes one of three allowlisted fixes.',
      'Executes only on an exact approval phrase, with exactly-once approvals in DynamoDB and tag-scoped IAM.',
      'Step Functions verifies recovery after remediation. The project recorded verified recovery in 2.4–5.5 minutes.',
    ],
    url: 'https://github.com/rupeshkumarvs/Night-Shiftt',
  },
  {
    name: 'Flag-bisect', category: 'Developer tools · Reliability', theme: 'flag',
    summary: 'Preview who a feature flag will affect, then isolate the flag behind a live outage.',
    metrics: [['5,004', 'identities modeled'], ['4', 'canary probes'], ['392', 'tests']],
    diagram: ['Rehearse', 'Probe', 'Isolate'],
    details: [
      'Rehearses a change with the official Flagsmith engine. The recorded example affected 10.57% of 5,004 identities.',
      'Runs 10% canary probes during an outage to bisect candidate flags.',
      'The recorded drill isolated a faulty flag at 95.2% posterior probability after four probes and resolved the incident in eight minutes.',
    ],
    url: 'https://github.com/rupeshkumarvs/Flag-bisect',
  },
  {
    name: 'RIPPLE', category: 'AI agents · Incident response', theme: 'ripple',
    summary: 'Maps the downstream effects of a change and routes remediation decisions to their owners.',
    metrics: [['22', 'workflows'], ['383', 'tests'], ['93.9%', 'benchmark recall']],
    diagram: ['Change', 'Impact', 'Review'],
    details: [
      'Switch gives Claude, Codex, and other agents a shared workspace for coordinating remediation.',
      'Routes affected decisions to named owners, verifies results before completion, and records actions in a hash-chained audit trail.',
      'The project reported 93.9% recall across 1,973 npm and PyPI malware samples.',
    ],
    url: 'https://github.com/rupeshkumarvs/RIPPLE',
  },
  {
    name: 'ContextCourt', category: 'Atlassian Forge · Applied AI', theme: 'context',
    summary: 'Surfaces work in Jira or Confluence that contradicts a decision the team already recorded.',
    metrics: [['8', 'evidence gates'], ['260', 'evaluation scenarios'], ['783', 'passing tests']],
    diagram: ['Retrieve', 'Compare', 'Review'],
    details: [
      'Uses Jira, Confluence, and Rovo to establish the evidence behind a potential contradiction.',
      'Applies a digest-bound fix only after a second person approves it.',
      'Reported 1.000 precision on 260 scenarios and handled a 2,000-comment issue in 0.36 seconds.',
    ],
    url: 'https://github.com/rupeshkumarvs/ContextCourt--Atlassian-teams',
  },
  {
    name: 'QNX-TWIG', category: 'Embedded · Real-time systems', theme: 'qnx',
    summary: 'Tests new control software inside a running real-time system and rolls it back on a missed deadline.',
    metrics: [['100 Hz', 'control loop'], ['1.59 ms', 'median rollback'], ['50 / 50', 'on-target rollbacks']],
    diagram: ['Test', 'Watch', 'Roll back'],
    details: [
      'Built with QNX SDP 8.0, qcc, and tracelogger to compare control laws in a live SCHED_FIFO loop.',
      'Uses pulse priority inheritance to roll back an unsafe variant at the control loop’s own priority.',
      'Kernel traces identify the thread responsible for a missed deadline. The project includes 367 tests.',
    ],
    url: 'https://github.com/rupeshkumarvs/QNX-TWIG',
  },
];

export const experiences = [
  {
    organization: 'Académie Spatiale d’Île-de-France', role: 'Systems Engineer · CubeSat Integration',
    date: 'Jun 2026', place: 'Paris, France',
    text: 'Coordinated integration across six CubeSat subsystems under ONERA, CNES, and Airbus. Managed subsystem interfaces and verification. The 42-person international cohort built a functional prototype in five days.',
  },
  {
    organization: 'Indian Bank', role: 'IT Systems Intern · Banking Systems & Automation',
    date: 'May 2026', place: 'Chennai, India',
    text: 'Worked on the Banking Alert System and traced how transaction events trigger customer and staff notifications across delivery channels.',
  },
  {
    organization: 'BSAP, Inc. (L2M)', role: 'Associate Software Engineer Trainee',
    date: 'Jan–Mar 2026', place: 'Chennai, India',
    text: 'Shipped authentication flows, database schemas, and query optimizations for government and enterprise applications using PostgreSQL and MySQL.',
  },
  {
    organization: 'Straive', role: 'Data Management Intern · Human Resources',
    date: 'Nov 2025', place: 'Chennai, India',
    text: 'Validated HR datasets and corrected inconsistent and duplicate records before reporting.',
  },
];

export const contributions = [
  ['Juspay', '3 merged', 'Fixed Kolu’s retention race conditions and Olai’s keyboard focus across seven menus.'],
  ['Kestra', '4 merged', 'Improved Docker mount validation and graph edge keys. Added 46 Vitest tests.'],
  ['rs-tiled', '4 merged', 'Aligned object bounds and reduced parsing allocations. Median map loads improved by up to 27%.'],
  ['Stable Channels', '3 merged', 'Fixed UTC date handling across Android and iOS and corrected chart rounding.'],
  ['Shopstr', '2 merged', 'Preserved native currency when rates were missing and corrected sub-satoshi conversion.'],
  ['scikit-hep', '2 merged', 'Fixed an exact quantile/CDF inverse and extended support for SI units.'],
  ['typeshed', '1 merged', 'Corrected xmltodict callback types for force_list and force_cdata.'],
  ['OpenMetadata', '1 merged', 'Fixed empty Impact Analysis CSV exports for single-column lineage filters.'],
  ['Kartograf', '1 merged', 'Corrected internet registry parsing for paths containing “arin”.'],
  ['Layer5 Sistent', '1 merged', 'Added an opt-in tenant-branded widget header with eight new tests.'],
  ['MostroP2P', '1 merged · 1 reviewed', 'Added an MCP tool for counterparty ratings and reviewed command-line order chat.'],
  ['JoinMarket Jam', '1 merged', 'Aligned Node and npm minimums with locked dependencies.'],
  ['Citadel Portal', '1 merged', 'Added a control for clearing suppressed OpenSwap maker records.'],
  ['Nostream', '1 merged', 'Fixed migration documentation that exposed internal file paths.'],
  ['Kern (odudex)', 'Co-authored', 'Added offscreen simulator screenshots for every board and published them through CI.'],
];

export const skills = [
  'Python', 'Java', 'C++', 'SQL', 'FastAPI', 'Node.js', 'React', 'Next.js', 'SolidJS', 'PostgreSQL',
  'MySQL', 'MongoDB', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'MCP', 'RAG', 'LangChain', 'Smart contracts',
];
