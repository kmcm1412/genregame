# Genre Game

Classroom genre game for Class 431, live at https://genregame.netlify.app.

- `/` students join with a 4-digit code
- `/host` teacher hosts a join-code game
- `/present` play on the board with teams, no devices

Netlify Functions (`netlify/functions/api.mts`) and Netlify Blobs store the games. `node build.mjs` writes the icons and copies the QR code library and question bank into `public/`.

Pushing to `main` deploys to production automatically.
