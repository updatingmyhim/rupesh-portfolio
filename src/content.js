export const projects = [
  {
    name: 'PayeeProof', category: 'Payments · Web3', theme: 'payee',
    summary: 'I built an agent that checks every invoice seven ways before releasing a subcontractor’s payment.',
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
    summary: 'My voice agent traced AWS incidents and verified recovery in 2.4–5.5 minutes with spoken approval.',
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
    summary: 'Four probes found the faulty feature flag in my outage drill. The incident was resolved in eight minutes.',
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
    summary: 'I built 22 workflows to trace the impact of a change and route each decision to the right person.',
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
    summary: 'My app checked a 2,000-comment issue for conflicting decisions in 0.36 seconds.',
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
    summary: 'My 100 Hz control loop rolled back unsafe changes in 50 of 50 runs. Median rollback took 1.59 ms.',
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
    text: 'I was the only Indian selected for BYOS-1, a team of 42 engineers from 12 countries. I coordinated integration across six satellite subsystems under ONERA, CNES and Airbus. In five days, we built a working CubeSat prototype.',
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

export const skills = [
  'Python', 'Java', 'C++', 'SQL', 'FastAPI', 'Node.js', 'React', 'Next.js', 'SolidJS', 'PostgreSQL',
  'MySQL', 'MongoDB', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'MCP', 'RAG', 'LangChain', 'Smart contracts',
];
