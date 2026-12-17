# Rupesh Kumar V S — Engineering Atlas

A portfolio built from Rupesh’s résumé. The home page includes a procedural Three.js terrain with links to projects, professional experience, open-source contributions, education, and research.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Run `npm run build` to produce the static site in `dist/`. Run `npm run preview` to check the production build. The relative asset paths support deployment at a domain root or a repository subpath.

## Update content

- `src/content.js` contains project details, experience, open-source contributions, and skills.
- `index.html` contains the introduction, education, research, and contact links.
- `src/atlas.js` defines the terrain geometry, trails, and map pins.
- `public/rupesh-kumar-resume.pdf` is the web copy of the résumé with the phone number removed.

Drag on the terrain or focus the map and use the arrow keys. The reset button restores the initial view. Reduced-motion settings disable animated interpolation. The map still shows its four section links when WebGL is unavailable.
