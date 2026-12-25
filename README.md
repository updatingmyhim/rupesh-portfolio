# Rupesh Kumar V S — Portfolio

[Live portfolio](https://updatingmyhim.github.io/rupesh-portfolio/)

The portfolio presents six software projects, four roles, contributions to 16 open-source organizations and nine examples of projects where Rupesh opened issues. A 36-second interactive showreel draws each project scene on a canvas. Visitors can pause, scrub, skip projects or open the details behind the current scene. The animations illustrate workflows from the résumé. The opening scene moves from a mountain panorama to an exploded CubeSat, then to a ring of 15 organization logos. Scroll either way or use the three scene controls. Hover or focus a logo to see a contribution and its location. Select it to open the corresponding walkthrough. Each project sits in a folder with screenshots, a magnifier and the animated scene from the showreel.

The Three.js CubeSat is a concept model illustrating integration of a 1U satellite. Its optics, solar cells and electronics are illustrative. The brushed metal enclosure and convex glass reflect a virtual lighting studio as the lens turns toward the viewer. The optical head lifts off its mount as the chassis opens. The browser updates the model only while visible. On devices without WebGL 2, three stills rendered from the same model show the assembled satellite, the lens and the separated parts. Reduced motion and short viewports skip the pinned introduction. All the work stays accessible from the main navigation.

The [open-source showcase](https://updatingmyhim.github.io/rupesh-portfolio/#open-source) presents the problem, code change and outcome for each organization. Play highlights runs the Juspay, rs-tiled and Scikit-HEP stories in sequence. Select a metric to jump to the result. Share an individual walkthrough using its permalink, for example [Scikit-HEP](https://updatingmyhim.github.io/rupesh-portfolio/#oss-scikit-hep).

The showcase links to 26 selected commits in 14 projects. Nostream links to the project because the specific commit could not be identified. The résumé supplies the overall pull request counts, including work on shared changes and reviews. The [rs-tiled benchmark](https://github.com/mapeditor/rs-tiled/commit/6a678764de73a8da6222038e248a8db110d6f926) measures a 21% reduction in loading time for 128 objects with 16 points each.

Use the country filter to narrow the list, or select a flag on a walkthrough to locate the organization. The [3D globe](https://updatingmyhim.github.io/rupesh-portfolio/#globe) loads on demand from the home page or Open source section.

The `main` branch holds the source. GitHub Pages serves the compiled contents of `dist/` from the root of `gh-pages` with a `.nojekyll` file. Rebuild and publish that branch after changing the source.

The [Journey](https://updatingmyhim.github.io/rupesh-portfolio/#journey) globe draws routes from Chennai to each stop, with a calendar below it. Three.js and the textures load when the section is close. Without WebGL 2, a still image of the same globe is shown. The [connect page](https://updatingmyhim.github.io/rupesh-portfolio/connect/) shows a QR code for LinkedIn, ready to scan from a phone.

## Prepare photos for review

Open the [photo packer](https://updatingmyhim.github.io/rupesh-portfolio/images/), add up to 24 images, and optionally choose portfolio sections or write notes. Preview the sheets and check for sensitive details before sharing. Use **Download ZIP** to save a batch. All processing runs in your browser. No photos or notes are uploaded to GitHub.

For a quick review, open only `manifest.json` and the small `review-*.jpg` sheets. The numbers match the images in `photos/`, which are sized up to 1920 pixels on the long edge. Keep the original files for any larger crops.

## Run locally

This static site uses Astro 6.3.8. Use Node.js 22.12+ and npm 9.6.5 or newer.

```sh
npm ci
npm run dev
```

Run `npm run build` to produce the static site in `dist/`. Run `npm run preview` to check the production build. Open the server URL at `/rupesh-portfolio/`. The GitHub Pages site and base path are configured in `astro.config.mjs`.

## Update content

Most changes need one file. A field marked optional can be left out and nothing empty appears.

| To change | Edit |
| --- | --- |
| Open to work, email, LinkedIn, headline, quick answers | `src/profile.js`. Set `open: false` to remove every availability label. |
| A trip, the globe, the quote or the calendar | `src/journey.js`. Add a stop with its month and `[latitude, longitude]`. For a new country, add a flag to `public/flags/`. |
| A conference | `src/events.js`. Only `name` and `kind` are required. City, date, note, photo and link are optional. A `badge` shows a real badge that turns over, drawn from three files in `public/events`. |
| LeetCode, Codeforces and CodeChef ratings | `src/ratings.js`. Update `checked` too. The LeetCode line is traced from a screenshot of the contest graph, not exported data. |
| Games | `src/games.js` |
| Slack, Discord, Twitter, Facebook and Roblox links | `socials` in `src/profile.js` |
| Daily streaks | `src/ratings.js` |
| The newspaper feature | `src/press.js` |
| Where photos appear (Experience, People, Gallery) | `placement` in `src/photos.js`. Move an id between lists. |
| Photos in the album, journey and conferences | `src/photos.js`, after running the command below. |
| Project folders, screenshots and experience | `src/content.js` |

```sh
npm run add-photo -- path/to/taipei.jpg taipei
npm run add-screenshot -- path/to/dashboard.png payee-dashboard
```

Both commands create the sizes the site needs, remove location and camera metadata, and print the entry to paste. Use original files from the phone or camera, not screenshots of them. Crop out badge barcodes and ticket numbers first.

The LinkedIn QR code is generated from the `linkedin` address in `src/profile.js` during the build.

### Files

- `src/content.js` contains project details, experience, and skills.
- `src/contributions.js` contains the three steps for each contribution. Keep organization IDs stable for shared links.
- `src/upstream.js` holds selected commit links. The visuals in `src/diagrams.js` illustrate the steps, and `src/walkthrough.js` controls playback.
- `src/pages/index.astro` contains the main layout, education, research, and contact links.
- `src/components/Flight.astro` defines the opening scenes. `src/flight.js` maps scroll position to the model and logo transforms. `src/flight.css` styles the scenes and logo surfaces.
- `src/satellite.js` builds the Three.js geometry and controls the assembly. `src/optics.js` creates the studio lighting, lens, metal and circuit finishes.
- `public/craft.webp`, `public/cubesat.webp` and `public/assembly.webp` use poses `(0, 0)`, `(0.29, 0)` and `(1, 1)` for rotation progress and panel separation. The Experience image is a close crop of the lens pose.
- `src/components/Work.astro` renders the six project folders and `src/folders.js` runs the screenshots, magnifier and tabs.
- `src/components/Experience.astro` lays out the road and `src/experience.js` draws it to fit. `src/iso.js` holds the isometric drawings.
- `src/components/Journey.astro`, `src/journey-view.js` and `src/earth.js` make the globe and calendar.
- `src/components/Album.astro`, `Ratings.astro`, `Events.astro`, `ContactCard.astro` and `Viewer.astro` render the album, ratings, conference passes, LinkedIn card and full-size image viewer.
- `src/halftone.js` prints the dot reveal over photos and screenshots. `src/terrain.js` draws the footer.
- `src/sections.css` and `src/journey.css` style the sections above. Shared colors and type stay in `src/style.css`.
- `src/visuals.js` draws the project scenes and `src/reel.js` controls playback.
- `src/places.js` lists countries and organization connections. `src/globe-menu.js` handles filtering and navigation.
- `src/atlas.js` projects the globe, borders and routes from Chennai using Three.js vectors and matrices with a Canvas renderer.
- `public/rupesh-kumar-resume.pdf` is the web copy of the résumé with the phone number removed.

## Globe data

Drag the globe, focus it and use the arrow keys, or press Play to spin. Select a highlighted country, its label or a row in the country directory. The directory links to contribution walkthroughs, issue-report organizations, experience entries, study visits, project demos and published office directories. The directory also works without the globe renderer. Reduced motion skips animated transitions.

Markers identify countries, using a representative point or a documented location. Routes show connections from Chennai. The number of countries includes the office and platform locations below. It is not a count of countries visited. Work and academic entries use the locations in the résumé. Open-source organizations use the following documented bases.

- [Juspay](https://juspay.io/about) has its headquarters in Bengaluru, India.
- [Kestra](https://kestra.io/about-us) lists headquarters in both France and the United States.
- [Shopstr Markets](https://github.com/shopstr-eng) and [OpenMetadata](https://github.com/open-metadata) list the United States on GitHub.
- The [Python Software Foundation](https://www.python.org/psf/records/) is domiciled in Delaware, United States.
- [Layer5](https://layer5.io/company/about) has its headquarters in Austin, United States, and an engineering office in Edinburgh, United Kingdom.

Organizations with more than one listed base share the same walkthrough. The Global group holds contributions without a verified organizational country. Personal maintainer locations and research funding sources are excluded.

### Other connections

Issue reports are credited separately from pull requests. The résumé supplies the list of organizations and aggregate outcomes. Links point to the organizations or projects, without claiming individual issue numbers. Bitcoin Core appears in the Global group.

- [Hugging Face](https://github.com/huggingface) lists New York and Paris. [Mistral AI](https://mistral.ai/legal/) lists Paris and [Google DeepMind](https://deepmind.google/careers/) lists London.
- [NVIDIA](https://github.com/NVIDIA), [Meta](https://www.sec.gov/Archives/edgar/data/1326801/000132680125000017/meta-20241231.htm), [Jane Street](https://www.janestreet.com/contact-us/) and [Hudson River Trading](https://www.hudsonrivertrading.com/contact/) have US offices.
- [CERN](https://home.cern/contact) has a Geneva address in Switzerland.

The project platform filter connects a project to the organization behind a tool it uses. It does not imply employment, sponsorship or a partnership.

- QNX-TWIG uses [QNX](https://www.qnx.com/company/contact/) from Ottawa, Canada. ContextCourt uses [Atlassian](https://www.atlassian.com/company/contact) Forge from Sydney, Australia.
- Night Shift uses [AWS](https://aws.amazon.com/legal/marketingentities/) from the US. Flag-bisect uses [Flagsmith](https://github.com/Flagsmith) from London, UK.

The other offices filter links to [Juspay](https://juspay.io/about) in Brazil, Ireland, Singapore and the United Arab Emirates and [Straive](https://www.straive.com/contact-us/) in Nicaragua, the Philippines, Singapore and Vietnam. These are selected office locations. Rupesh’s Straive internship was in Chennai, India.

The geographic data comes from [Natural Earth](https://www.naturalearthdata.com/) at 1:110 million scale, distributed by [world-atlas](https://github.com/topojson/world-atlas). See [third-party notices](public/third-party-notices.txt).

The Journey globe uses NASA Blue Marble and Black Marble imagery, with the topography, water and cloud maps bundled with [three-globe](https://github.com/vasturiano/three-globe).

## Brand asset sources

Country flags come from [flag-icons 7.3.2](https://github.com/lipis/flag-icons/tree/v7.3.2) under the [MIT license](public/flags/LICENSE.txt). The Germany and Taiwan flags are from version 7.10.0.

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
- leetcode, codeforces and the icons in `src/icons`, from [Simple Icons](https://github.com/simple-icons/simple-icons), in brand colors
- [redhat](https://github.com/simple-icons/simple-icons/blob/develop/icons/redhat.svg), from Simple Icons, in Red Hat red
- [python](https://avatars.githubusercontent.com/u/1525981?v=4&s=160)
- [scikit-hep](https://avatars.githubusercontent.com/u/23454624?v=4&s=160)
- [shopstr](https://avatars.githubusercontent.com/u/143222659?v=4&s=160)
- [stable](https://raw.githubusercontent.com/toneloc/stable-channels/main/ios/StableChannels/StableChannels/Assets.xcassets/AppIcon.appiconset/180.png)
- [tiled](https://raw.githubusercontent.com/mapeditor/tiled/master/src/tiledapp/images/tiled.xcassets/tiled-icon-mac.appiconset/icon_128x128.png)
- [huggingface](https://avatars.githubusercontent.com/u/25720743?v=4&s=160)
- [deepmind](https://avatars.githubusercontent.com/u/8596759?v=4&s=160)
- [mistral](https://avatars.githubusercontent.com/u/132372032?v=4&s=160)
- [nvidia](https://avatars.githubusercontent.com/u/1728152?v=4&s=160)
- [meta](https://avatars.githubusercontent.com/u/69631?v=4&s=160)
- [janestreet](https://avatars.githubusercontent.com/u/3384712?v=4&s=160)
- [hrt](https://avatars.githubusercontent.com/u/40407330?v=4&s=160)
- [cern](https://avatars.githubusercontent.com/u/320945?v=4&s=160)
- [bitcoin](https://avatars.githubusercontent.com/u/528860?v=4&s=160)
- [atlassian](https://avatars.githubusercontent.com/u/168166?v=4&s=160)
- [qnx](https://avatars.githubusercontent.com/u/29576842?v=4&s=160)
- [tum](https://avatars.githubusercontent.com/u/169093022?v=4&s=160)
- [airbus](https://avatars.githubusercontent.com/u/52286344?v=4&s=160)
- [straive](https://www.straive.com/wp-content/uploads/2024/05/straive-favicon.png)
- [flagsmith](https://avatars.githubusercontent.com/u/58150233?v=4&s=160)
- [aws](https://avatars.githubusercontent.com/u/2232217?v=4&s=160)
