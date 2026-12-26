# Rio de Janeiro Music Map

An interactive map showcasing the musical heritage of Rio de Janeiro's neighborhoods, featuring famous artists from each area.

![Rio Artists Map](rio-artists.gif)

🔗 **[Access the app here](https://rio-artists.vercel.app/)**

## Features

- Interactive map of Rio de Janeiro neighborhoods
- Visual representation of artist density per neighborhood
- Clickable neighborhoods with artist information
- Spotify player integration for selected artists
- Search functionality for neighborhoods
- Hover effects to highlight neighborhoods

## Tech Stack

- React
- TypeScript
- Leaflet for map visualization
- Ant Design for UI components
- Spotify Embed API

## Components

### MapDisplay
- Renders the interactive map using Leaflet
- Displays neighborhood polygons with varying opacity based on artist count
- Shows tooltips and popups with artist information
- Handles neighborhood highlighting and selection

### SpotifyPlayer
- Embeds Spotify player for selected artists
- Positioned as a floating widget in the bottom right corner
- Responsive design with fixed dimensions

### Data Structure
- Neighborhood data stored in GeoJSON format
- Artist data organized by neighborhood
- Each artist entry includes name and Spotify ID

## Usage

1. Browse the map to explore Rio's neighborhoods
2. Hover over neighborhoods to see their names
3. Click on neighborhoods to view associated artists
4. Click on an artist's name to open their Spotify player
5. Use the search bar to find specific neighborhoods

## Data Sources

- Neighborhood boundaries from Data.Rio (cached from https://pgeo3.rio.rj.gov.br/arcgis/rest/services/Cartografia/Limites_administrativos/MapServer/4/query?where=1%3D1&outFields=*&outSR=4326&f=json)
- Artist information generated using AI and manually verified
- Spotify API integration for fetching artist IDs and music playback
- Custom script for automated Spotify artist ID retrieval using their API

## Dependency security and reproducible builds

Use the Node.js 24 LTS version in `.nvmrc` locally and the exact npm version in
`package.json`. Vercel selects maintained 24.x patches; its install command
runs the same checked bootstrap used locally:

```sh
nvm use
node scripts/install-locked.mjs
npm run test:security
npm run build
```

The installer validates the lockfile before fetching anything, bootstraps
the exact npm tarball only after verifying its reviewed SHA-512 digest, and
runs `npm ci` without dependency lifecycle scripts. Direct package versions
are exact pins matching the existing lockfile, not fresh upgrades. Packages are fetched
over HTTPS from the official npm registry; git, arbitrary tarball and local
file/directory dependencies are not accepted. The esbuild platform package
needed by Vite is already installed by npm; esbuild and fsevents install
scripts are not run.

For intentional updates, use the pinned npm version. Keep the 7-day minimum
release age enabled, review all lockfile entries and install scripts that
changed, and run `npm run check:lock`, `npm audit`,
`npm audit signatures`, the tests and a production build before merging.
Never run `npm audit fix --force` or automatically publish a dependency
upgrade. An unavailable registry or audit service is not evidence that a
package is safe. Signatures and provenance confirm origin/integrity where
available, not the absence of malicious code. Review relevant advisory and
supply-chain incident reports as well. A new npm version must update both the
package-manager pin and its independently reviewed tarball digest.
