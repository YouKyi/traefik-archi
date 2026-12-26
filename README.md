# Traefik Zero Trust Architecture

<div align="center">

![Traefik Architecture](https://img.shields.io/badge/Traefik-Architecture-blue?style=for-the-badge&logo=traefik)
![GitHub Pages](https://img.shields.io/badge/Deployed%20on-GitHub%20Pages-success?style=for-the-badge&logo=github)

**Interactive visualization of a Zero Trust Architecture using Traefik**

[🚀 **Live Demo**](https://traefik-archi.youkyi.fr/) | [📖 **Documentation**](#features)

</div>

## Features

- Follow a request step by step: a visitor, an attack blocked by the filter, a team member, a stranger on the network
- A live simulation of the filtering, with attacks to launch yourself (`src/flow.js`)
- One threat per protection, from the Internet (WAN) or the internal network (LAN): switch it off and see what it was stopping
- A public DMZ and an internal LAN, each with its own server and site
- English (`/`) and French (`/fr/`), light and dark themes
- A link back to youkyi.fr when the visitor comes from there (`src/origin.js`)

## Development

```sh
npm ci
npm run dev
npm test
npm run build
```

Texts and diagram data live in `src/content.tsx`, technical details in `src/details.ts`.

## Design system

`src/youkyi/` is generated from `@youkyi/ui` 6.4.0: do not edit it. GitHub Actions cannot reach the private registry, so the files this site needs are copied in. To upgrade, unpack the package and run:

```sh
node scripts/sync-ui.mjs <unpacked @youkyi/ui folder>
```

The script also translates the component labels for the English page, and stops if one of them has changed.
