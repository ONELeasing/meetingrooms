// GitHub Pages has no SPA rewrites: serve the app for unknown paths (deep links / refresh)
import { copyFileSync } from "node:fs";
copyFileSync("dist/index.html", "dist/404.html");
console.log("dist/404.html created (SPA fallback)");
