# Rupesh Kumar V S — Portfolio

[Live portfolio](https://updatingmyhim.github.io/rupesh-portfolio/)

The portfolio presents six software projects, four roles and contributions to 15 open-source organizations. A 36-second interactive showreel draws each project scene on a canvas. Visitors can pause, scrub, skip projects or open the details behind the current scene. The animations illustrate workflows from the résumé. The mountain panorama and CubeSat are original generated illustrations.

Each organization has a three-step walkthrough with optional playback and links to upstream projects. The [3D globe](https://updatingmyhim.github.io/rupesh-portfolio/#globe) loads on demand from the home page or Open source section.

The `main` branch holds the source. GitHub Pages serves the compiled contents of `dist/` from the root of `gh-pages` with a `.nojekyll` file. Rebuild and publish that branch after changing the source.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Run `npm run build` to produce the static site in `dist/`. Run `npm run preview` to check the production build. The relative asset paths support deployment at a domain root or a repository subpath.

## Update content

- `src/content.js` contains project details, experience, and skills.
- `src/contributions.js` contains the résumé-based contribution walkthroughs and upstream links.
- `index.html` contains the introduction, education, research, and contact links.
- `src/visuals.js` draws the project scenes and `src/reel.js` controls playback.
- `src/globe-menu.js` lists the countries, organizations, work locations and study visits.
- `src/atlas.js` projects the globe, borders and routes from Chennai using Three.js vectors and matrices with a Canvas renderer.
- `public/rupesh-kumar-resume.pdf` is the web copy of the résumé with the phone number removed.

## Globe data

Drag the globe, focus it and use the arrow keys, or press Play to spin. Select a highlighted country, its label or a row in the country directory. Each organization opens the matching walkthrough, work entry or education section. The directory also works without the globe renderer. Reduced motion skips animated transitions.

Markers indicate countries. Routes are visual links from Chennai. Work and academic entries use the locations in the résumé. Open-source organizations use the following documented bases.

- [Juspay](https://juspay.io/about) has its headquarters in Bengaluru, India.
- [Kestra](https://kestra.io/about-us) lists headquarters in both France and the United States.
- [Shopstr Markets](https://github.com/shopstr-eng) and [OpenMetadata](https://github.com/open-metadata) list the United States on GitHub.
- The [Python Software Foundation](https://www.python.org/psf/records/) is domiciled in Delaware, United States.
- [Layer5](https://layer5.io/company/about) has its headquarters in Austin, United States, and an engineering office in Edinburgh, United Kingdom.

Organizations with more than one listed base share the same walkthrough. The Global group holds contributions without a verified organizational country. Personal maintainer locations and research funding sources are excluded.

The geographic data comes from [Natural Earth](https://www.naturalearthdata.com/) at 1:110 million scale, distributed by [world-atlas](https://github.com/topojson/world-atlas). See [third-party notices](public/third-party-notices.txt).

## Brand asset sources

Project icons and organization avatars identify the upstream projects. Kartograf uses the avatar shown by its GitHub organization.

- [citadel](https://raw.githubusercontent.com/citadel-foss/portal/main/src-tauri/icons/128x128.png)
- [jam](https://raw.githubusercontent.com/joinmarket-webui/jam/devel/public/favicon.ico)
- [juspay](https://avatars.githubusercontent.com/u/11497632?v=4&s=160)
- [kartograf](https://avatars.githubusercontent.com/u/182819340?v=4&s=160)
- [kern](https://raw.githubusercontent.com/odudex/Kern/master/branding/kern_logo_256.png)
- [kestra](https://avatars.githubusercontent.com/u/59033362?v=4&s=160)
- [layer5](https://raw.githubusercontent.com/layer5io/sistent/master/src/assets/logo/sistent_colored.svg)
- [mostro](https://raw.githubusercontent.com/MostroP2P/mostro/main/static/logo.png)
- [nostream](https://raw.githubusercontent.com/cameri/nostream/main/.github/assets/logo.png)
- [openmetadata](https://avatars.githubusercontent.com/u/86132257?v=4&s=160)
- [python](https://avatars.githubusercontent.com/u/1525981?v=4&s=160)
- [scikit-hep](https://avatars.githubusercontent.com/u/23454624?v=4&s=160)
- [shopstr](https://avatars.githubusercontent.com/u/143222659?v=4&s=160)
- [stable](https://raw.githubusercontent.com/toneloc/stable-channels/main/ios/StableChannels/StableChannels/Assets.xcassets/AppIcon.appiconset/180.png)
- [tiled](https://raw.githubusercontent.com/mapeditor/tiled/master/src/tiledapp/images/tiled.xcassets/tiled-icon-mac.appiconset/icon_128x128.png)
