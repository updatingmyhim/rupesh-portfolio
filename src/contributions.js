// Contribution summaries and walkthroughs. Commit links live in upstream.js.
export const contributions = [
  {
    id: 'redhat',
    name: 'Red Hat Developer',
    kind: '1 merged',
    area: 'TypeScript · Node.js · ESLint',
    title: 'I fixed a startup crash in Red Hat’s YAML language server.',
    source: 'https://github.com/redhat-developer/yaml-language-server',
    steps: [
      [
        'Strict installs crashed on startup',
        'Version 2 used a package it never listed as a dependency. npm hid the mistake, but installs from pnpm stopped with a module-not-found error.',
      ],
      [
        'Import from the declared package',
        'I moved nine files to vscode-languageserver, which already exports the same symbols. That avoids a second copy that could break error checks.',
      ],
      [
        'It starts, and stays fixed',
        'The same pnpm install now starts and responds. I also turned on a lint rule that flags undeclared imports. All 1,455 tests that ran passed.',
      ],
    ],
  },
  {
    id: 'juspay',
    name: 'Juspay',
    kind: '3 merged',
    area: 'TypeScript · Concurrency',
    title: 'I fixed three race conditions in Kolu’s history cleanup.',
    source: 'https://github.com/juspay/kolu',
    sourceLabel: 'Kolu repository',
    extraSource: 'https://github.com/juspay/olai',
    extraLabel: 'Olai repository',
    steps: [
      [
        'A stalled write blocked cleanup',
        'Kolu should retain only 20 finished jobs. A slow file operation could delay cleanup indefinitely, leaving older records in memory.',
      ],
      [
        'Apply the cap first',
        'I capped history before copying files. I also made late copies check whether a job was still current before writing anything back.',
      ],
      [
        '20 records, even under a stall',
        'I tested the cap with a fixed clock. Kolu keeps just the latest 20 jobs on completion, startup and restore, even if a file operation never returns.',
      ],
    ],
  },
  {
    id: 'kestra',
    name: 'Kestra',
    kind: '4 merged',
    area: 'Java · TypeScript · Vitest',
    title: 'I caught missing Docker mounts before a workflow started.',
    source: 'https://github.com/kestra-io/kestra',
    steps: [
      [
        'The wrong failure surfaced',
        'When Docker couldn’t see a worker’s directory, it silently created an empty one. The task failed later with a misleading missing-file error.',
      ],
      [
        'Validate at startup',
        'I switched to a structured bind mount. The runner now explains which path Docker needs and when to use a volume. Other errors pass through unchanged.',
      ],
      [
        'A clear error before execution',
        'The worker now reports the missing path before the task runs. In separate changes, I fixed graph edge ID collisions and added 46 Vitest tests.',
      ],
    ],
  },
  {
    id: 'tiled',
    name: 'rs-tiled',
    kind: '4 merged',
    area: 'Rust · Performance',
    title: 'I cut map loading time by 21% in a multi-object benchmark.',
    source: 'https://github.com/mapeditor/rs-tiled',
    steps: [
      [
        'One allocation per point',
        'The Rust parser built a temporary vector for each coordinate pair in a polygon or polyline. That cost grew with every additional point.',
      ],
      [
        'Split each pair once',
        'I removed the temporary vectors and parsed both coordinates directly. I added benchmarks and tests for malformed input.',
      ],
      [
        '21% less loading time',
        'The published benchmark measured 21% less time for 128 objects with 16 points each, and 7% less for one eight-point object.',
      ],
    ],
  },
  {
    id: 'stable',
    name: 'Stable Channels',
    kind: '3 merged',
    area: 'Kotlin · Swift · Charts',
    title: 'I kept daily prices on the same date across time zones.',
    source: 'https://github.com/toneloc/stable-channels',
    steps: [
      [
        'Midnight shifted the date',
        'A daily candle at midnight UTC can appear on the previous day in a western time zone. Local date settings also affected iOS cache keys.',
      ],
      [
        'Use one calendar',
        'I anchored Android labels to UTC and made iOS cache keys use a Gregorian calendar in UTC. I also replaced floating-point chart bucket calculations with integer arithmetic.',
      ],
      [
        'Aligned across both apps',
        'The same trading day keeps its UTC date on Android and iOS. Both chart implementations use the corrected bucket boundaries.',
      ],
    ],
  },
  {
    id: 'shopstr',
    name: 'Shopstr',
    kind: '2 merged',
    area: 'TypeScript · Payments',
    title: 'I fixed order totals for fractional exchange rates.',
    source: 'https://github.com/shopstr-eng/shopstr',
    steps: [
      [
        'A valid price could vanish',
        'A single unit of a currency can be worth less than one satoshi. Rounding too early could erase the value of a whole order.',
      ],
      [
        'Convert the full amount',
        'I preserved fractional rates during conversion. If a quote was missing, I kept the amount in the currency the seller listed.',
      ],
      [
        '35,714 satoshis',
        'My regression test checks that a 50,000 KRW order at the test rate gives the same 35,714 satoshis in the seller row, totals and chart.',
      ],
    ],
  },
  {
    id: 'scikit-hep',
    name: 'Scikit-HEP',
    kind: '2 merged',
    area: 'Python · NumPy · Statistics',
    title: 'I fixed a rounding error that picked the wrong sample.',
    source: 'https://github.com/scikit-hep/resample',
    extraSource: 'https://github.com/scikit-hep/hepunits',
    extraLabel: 'hepunits repository',
    steps: [
      [
        'One position too far',
        'With 100 samples, floating-point math evaluates 0.07 × 100 just above seven. Rounding up picked the eighth observation instead of the seventh.',
      ],
      [
        'Search the distribution',
        'I used NumPy to search the same cumulative probabilities the distribution function computes, avoiding a second rounding step.',
      ],
      [
        '161 tests passed',
        'The seventh observation now maps back to itself. I added a regression test at 0.07 and expanded coverage to sample sizes that failed before the fix.',
      ],
    ],
  },
  {
    id: 'python',
    name: 'Python / typeshed',
    kind: '1 merged',
    area: 'Python · Static typing',
    title: 'I corrected two callback signatures in Python’s typeshed.',
    source: 'https://github.com/python/typeshed',
    steps: [
      [
        'One type hid a real difference',
        'The xmltodict stubs didn’t distinguish the values passed to force_cdata and force_list. A postprocessor can change the value before force_list sees it.',
      ],
      [
        'Model each callback',
        'I gave the two callbacks separate types. The text callback receives a string, while the list callback can receive a postprocessed object.',
      ],
      [
        'Stubs match runtime behavior',
        'Type checkers can now distinguish these callback contracts, including the path data available to each function.',
      ],
    ],
  },
  {
    id: 'openmetadata',
    name: 'OpenMetadata',
    kind: '1 merged',
    area: 'Java · TypeScript · Data lineage',
    title: 'I fixed an empty CSV export in Impact Analysis.',
    source: 'https://github.com/open-metadata/OpenMetadata',
    steps: [
      [
        'Rows on screen, empty file',
        'A single-column lineage filter could show matching rows in the table and still produce an empty CSV.',
      ],
      [
        'Keep the filters aligned',
        'I passed the visible filters through the export paths and added regression coverage for both the request and the resulting CSV.',
      ],
      [
        'Backported to 2.1',
        'The export now carries the column selection through to the file. The change was also backported to the 2.1 release line.',
      ],
    ],
  },
  {
    id: 'kartograf',
    name: 'Kartograf',
    kind: '1 merged',
    area: 'Python · Internet routing',
    source: 'https://github.com/asmap/kartograf',
    title: 'I fixed a path bug that could discard routing records.',
    steps: [
      [
        'A misleading folder name',
        'The parser searched an entire path for a registry name. A directory like “marina” contains “arin”, so a RIPE file could be misclassified as ARIN.',
      ],
      [
        'Read only the filename',
        'I limited registry detection to the file’s own name, keeping unrelated directory names out of the decision.',
      ],
      [
        'Records keep their source',
        'A RIPE file now stays RIPE under that same directory. I added a regression test for the path collision.',
      ],
    ],
  },
  {
    id: 'layer5',
    name: 'Layer5 Sistent',
    kind: '1 merged',
    area: 'React · TypeScript · Jest',
    title: 'I made tenant branding optional in WidgetPicker.',
    source: 'https://github.com/layer5io/sistent',
    steps: [
      [
        'One widget, many tenants',
        'The same widget needed to carry a tenant’s identity without changing the default header for existing users.',
      ],
      [
        'Make branding opt-in',
        'I added a header preset, exported the new option and documented it with a Storybook example.',
      ],
      [
        '652 tests passed',
        'All eight tests I added passed alongside the existing suite. Teams can opt in without changing the default experience.',
      ],
    ],
  },
  {
    id: 'mostro',
    name: 'MostroP2P',
    kind: '1 merged · 1 reviewed',
    area: 'Rust · MCP · Trade ratings',
    title: 'I added a counterparty rating tool for AI agents.',
    source: 'https://github.com/MostroP2P/mcp',
    steps: [
      [
        'A missing trade action',
        'The CLI supported counterparty ratings. An agent using Mostro’s MCP server needed a way to submit the same action.',
      ],
      [
        'Expose a bounded action',
        'I contributed a Rust tool that takes a trade ID and a rating from one to five. It handles uncertain responses without automatically resending the rating.',
      ],
      [
        'One tool, three test levels',
        'The integration passed unit, standard I/O and local regtest checks. I separately reviewed CLI work on order chat.',
      ],
    ],
  },
  {
    id: 'jam',
    name: 'JoinMarket Jam',
    kind: '1 merged',
    area: 'Node.js · npm · Build tooling',
    title: 'I fixed installs that failed on supported Node versions.',
    source: 'https://github.com/joinmarket-webui/jam',
    steps: [
      [
        'The stated minimum failed',
        'Jam’s package metadata allowed versions of Node and npm that were too old for its locked dependencies.',
      ],
      [
        'Align the version floor',
        'I raised the declared minimums to Node 26.7.0 and npm 11.19.0 to match the dependency requirements.',
      ],
      [
        'A clear install contract',
        'Developers can check the runtime requirements up front. The change is in Jam’s package metadata.',
      ],
    ],
  },
  {
    id: 'citadel',
    name: 'Citadel Portal',
    kind: '1 merged',
    area: 'React · Rust · OpenSwap',
    source: 'https://github.com/citadel-foss/portal',
    title: 'I added a way to clear suppressed maker records.',
    steps: [
      [
        'No way to clear the list',
        'Users could accumulate suppressed OpenSwap maker records without a control to clear them from the marketplace.',
      ],
      [
        'Connect UI to backend',
        'I contributed the marketplace action and its supporting API types and Rust operation.',
      ],
      [
        'Users control the list',
        'People can clear those records directly from the market page. The merged change spans the interface and backend.',
      ],
    ],
  },
  {
    id: 'nostream',
    name: 'Nostream',
    kind: '1 merged',
    area: 'Documentation · Migrations',
    title: 'I cleaned up file paths in migration instructions.',
    source: 'https://github.com/cameri/nostream',
    steps: [
      [
        'Machine-specific instructions',
        'The migration documentation included internal file paths that made sense only in the original environment.',
      ],
      ['Remove local assumptions', 'I revised the instructions to remove those internal paths.'],
      [
        'More portable guidance',
        'Readers can follow the migration guidance without relying on the original machine’s directory layout.',
      ],
    ],
  },
  {
    id: 'kern',
    name: 'Kern (odudex)',
    kind: 'Co-authored',
    area: 'Simulation · CI · Co-authored',
    title: 'I co-authored automated screenshots for every board.',
    source: 'https://github.com/odudex/Kern',
    steps: [
      [
        'Screenshots needed a window',
        'The simulator needed to render every supported board shape automatically in an environment without a desktop window.',
      ],
      [
        'Render offscreen',
        'I co-authored an offscreen rendering path that captures all board shapes from one build.',
      ],
      [
        'Published through CI',
        'The continuous integration workflow publishes the screenshots with the project site so readers can inspect each layout.',
      ],
    ],
  },
];
