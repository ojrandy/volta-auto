// Startup file for cPanel "Setup Node.js App" (Passenger). Not used on Vercel or in `npm run dev`.
/* eslint-disable @typescript-eslint/no-require-imports */
const http = require("http");
const next = require("next");

const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http
    .createServer((req, res) => handle(req, res))
    .listen(process.env.PORT || 3000);
});
