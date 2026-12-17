// Walkthrough descriptions are based on the résumé. Links go to verified upstream projects.
export const contributions = [
  {
    id: 'juspay', name: 'Juspay', kind: '3 merged', area: 'Kolu · Olai',
    title: 'Made background cleanup and keyboard navigation predictable.',
    source: 'https://github.com/juspay/kolu', sourceLabel: 'Kolu repository',
    extraSource: 'https://github.com/juspay/olai', extraLabel: 'Olai repository',
    steps: [
      ['Stalled file writes', 'In Kolu, completed work could pile up beyond the retention cap when file writes stalled.'],
      ['Bounded retention', 'I fixed three retention race conditions in Kolu and corrected keyboard focus across all seven Olai menus.'],
      ['Deterministic checks', 'Fixed-clock tests covered Kolu’s retention behavior. Olai used Chromium end-to-end tests and deterministic idle-deadline tests.'],
    ],
  },
  {
    id: 'kestra', name: 'Kestra', kind: '4 merged', area: 'Docker runner · Workflow graph',
    title: 'Made runner failures explicit and graph edges collision-safe.',
    source: 'https://github.com/kestra-io/kestra',
    steps: [
      ['Missing mounts', 'Missing Docker mounts needed an early failure. The workflow graph also needed edge keys immune to collisions.'],
      ['Validation and keys', 'I added fail-fast mount validation and changed how the graph generates its edge keys.'],
      ['46 new tests', 'I added 46 Vitest tests. Four pull requests were merged.'],
    ],
  },
  {
    id: 'tiled', name: 'rs-tiled', kind: '4 merged', area: 'Map parsing · Rust',
    title: 'Reduced allocations during map loading.',
    source: 'https://github.com/mapeditor/rs-tiled',
    steps: [
      ['Map loading', 'Parsing allocated more than it needed to, and the object-bounds API needed consistent behavior.'],
      ['Parsing and bounds', 'I cut parsing allocations, aligned the object-bounds API, and added UV helpers.'],
      ['Up to 27% faster', 'Median map load time improved by up to 27%, according to the measurements listed in my résumé.'],
    ],
  },
  {
    id: 'stable', name: 'Stable Channels', kind: '3 merged', area: 'Android · iOS · Charts',
    title: 'Corrected date handling across both mobile apps.',
    source: 'https://github.com/toneloc/stable-channels',
    steps: [
      ['UTC inconsistencies', 'UTC date bugs affected Android labels and iOS cache keys. The LTTB chart algorithm also had a rounding issue.'],
      ['Cross-platform fixes', 'I corrected date handling in Kotlin and Swift and fixed chart rounding.'],
      ['3 merged PRs', 'Three pull requests were merged covering date handling and chart rounding.'],
    ],
  },
  {
    id: 'shopstr', name: 'Shopstr', kind: '2 merged', area: 'Currency conversion · Search',
    title: 'Preserved correct prices when exchange rates were missing.',
    source: 'https://github.com/shopstr-eng/shopstr',
    steps: [
      ['Missing FX rates', 'When an exchange rate was unavailable, pricing needed to retain the listing’s native currency. Sub-satoshi rates also needed special handling.'],
      ['Currency and search', 'I kept native currency when rates were missing, corrected sub-satoshi conversion, and contributed NIP-19 search support.'],
      ['Corrected conversion', 'One résumé example is a 50,000 KRW listing converting to 35,714 satoshis. Two pull requests were merged.'],
    ],
  },
  {
    id: 'scikit-hep', name: 'scikit-hep', kind: '2 merged', area: 'resample · hepunits',
    title: 'Fixed numerical behavior and extended SI unit support.',
    source: 'https://github.com/scikit-hep/resample',
    extraSource: 'https://github.com/scikit-hep/hepunits', extraLabel: 'hepunits repository',
    steps: [
      ['Inverse and units', 'The exact quantile/CDF inverse needed correction in resample. hepunits needed additional SI units for Pint.'],
      ['Python fixes', 'I corrected the inverse calculation and added kelvin, mole, and candela support.'],
      ['2 merged PRs', 'Changes were merged into resample and hepunits.'],
    ],
  },
  {
    id: 'python', name: 'Python / typeshed', kind: '1 merged', area: 'Python typings',
    title: 'Corrected xmltodict callback signatures.',
    source: 'https://github.com/python/typeshed',
    steps: [
      ['Stub mismatch', 'The xmltodict stubs needed to describe callback arguments consistently with the library.'],
      ['Callback types', 'I corrected callback types for force_list and force_cdata.'],
      ['Merged upstream', 'The corrected stubs were merged into typeshed.'],
    ],
  },
  {
    id: 'openmetadata', name: 'OpenMetadata', kind: '1 merged', area: 'Lineage · CSV export',
    title: 'Restored Impact Analysis exports for a single-column filter.',
    source: 'https://github.com/open-metadata/OpenMetadata',
    steps: [
      ['Empty CSV', 'Impact Analysis could produce an empty CSV when a lineage filter selected a single column.'],
      ['Single-column export', 'I fixed the single-column lineage filter case so the export includes its matching results.'],
      ['Backported to 2.1', 'The change merged upstream and was backported to version 2.1.'],
    ],
  },
  {
    id: 'kartograf', name: 'Kartograf', kind: '1 merged', area: 'asmap · IRR parsing',
    source: 'https://github.com/asmap/kartograf',
    title: 'Fixed registry detection for paths containing “arin”.',
    steps: [
      ['Path match', 'The IRR parser treated all registries as ARIN when the path contained “arin”.'],
      ['Registry parsing', 'I corrected the registry parsing logic for those paths.'],
      ['Regression coverage', 'I added a regression test and the fix merged.'],
    ],
  },
  {
    id: 'layer5', name: 'Layer5 Sistent', kind: '1 merged', area: 'Design system · Widget',
    title: 'Added an opt-in tenant-branded widget header.',
    source: 'https://github.com/layer5io/sistent',
    steps: [
      ['Tenant branding', 'The widget needed a way to display tenant-specific branding.'],
      ['Opt-in header', 'I added a tenant-branded header that can be enabled as needed.'],
      ['652 tests passed', 'All 652 Jest tests passed, including eight new tests for the change.'],
    ],
  },
  {
    id: 'mostro', name: 'MostroP2P', kind: '1 merged · 1 reviewed', area: 'MCP · CLI',
    title: 'Added an MCP tool for counterparty ratings.',
    source: 'https://github.com/MostroP2P/mostro',
    steps: [
      ['Trade ratings', 'AI agents needed a tool for submitting trade counterparty ratings.'],
      ['Rust MCP tool', 'I contributed a rating tool and reviewed order chat in mostro-cli.'],
      ['Merged and reviewed', 'The MCP contribution merged. The order-chat contribution was a review.'],
    ],
  },
  {
    id: 'jam', name: 'JoinMarket Jam', kind: '1 merged', area: 'Node.js · Installation',
    title: 'Aligned the supported runtime with the dependency lockfile.',
    source: 'https://github.com/joinmarket-webui/jam',
    steps: [
      ['Broken installs', 'The documented minimum versions of Node and npm could fail with the locked dependencies.'],
      ['Version alignment', 'I aligned the minimum versions with what the dependencies require.'],
      ['Merged upstream', 'The installation fix was merged into Jam.'],
    ],
  },
  {
    id: 'citadel', name: 'Citadel Portal', kind: '1 merged', area: 'OpenSwap · User controls',
    source: 'https://github.com/citadel-foss/portal',
    title: 'Let users clear suppressed maker records.',
    steps: [
      ['Suppressed records', 'Users needed a way to clear OpenSwap maker records that had been suppressed.'],
      ['Clear control', 'I added a user control to clear those records.'],
      ['Merged upstream', 'The change was merged into Citadel Portal.'],
    ],
  },
  {
    id: 'nostream', name: 'Nostream', kind: '1 merged', area: 'Migration documentation',
    title: 'Removed internal paths from migration instructions.',
    source: 'https://github.com/cameri/nostream',
    steps: [
      ['Internal file paths', 'Migration documentation exposed internal file paths.'],
      ['Documentation fix', 'I corrected the affected migration instructions.'],
      ['Merged upstream', 'The documentation fix was merged into Nostream.'],
    ],
  },
  {
    id: 'kern', name: 'Kern (odudex)', kind: 'Co-authored', area: 'Simulator · CI',
    title: 'Made simulator screenshots available for every board.',
    source: 'https://github.com/odudex/Kern',
    steps: [
      ['Board previews', 'The project needed consistent simulator screenshots across its board configurations.'],
      ['Offscreen capture', 'I co-authored offscreen simulator screenshot generation for every board.'],
      ['Published by CI', 'The screenshots are generated and published through continuous integration.'],
    ],
  },
];
