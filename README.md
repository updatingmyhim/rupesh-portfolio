# Rupesh Kumar V S — Engineering Atlas

A portfolio built from Rupesh’s résumé. The home page includes a procedural Three.js terrain with links to projects, professional experience, open-source contributions, education, and research. Open-source contributions have interactive three-step walkthroughs with manual stepping and optional playback.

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
- `src/atlas.js` defines the terrain geometry, trails, and map pins.
- `public/rupesh-kumar-resume.pdf` is the web copy of the résumé with the phone number removed.

Drag on the terrain or focus the map and use the arrow keys. The reset button restores the initial view. Reduced-motion settings disable animated interpolation. The map still shows its four section links when WebGL is unavailable.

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
