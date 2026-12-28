"use strict";
/** A small local server for dist/ that compresses text the way the live site does. Used by the page speed check. */
const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path"),
  zlib = require("node:zlib"),
  crypto = require("node:crypto");
const root = path.resolve(__dirname, "../dist"),
  port = Number(process.argv[2] || 8000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json"
};
http
  /** Serves one file from dist/, compressed as the live site does. Anything outside it is not found. */
  .createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, "http://x").pathname),
      file = path.join(root, name.endsWith("/") ? name + "index.html" : name);
    if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404).end("Not found");
      return;
    }
    const type = types[path.extname(file)] || "application/octet-stream",
      bytes = fs.readFileSync(file);
    const small = /text|javascript|json|svg/.test(type) && /gzip/.test(request.headers["accept-encoding"] || "");
    // Like the live site: a file that hasn't changed is answered with "still the same" instead of the whole file.
    const tag = '"' + crypto.createHash("sha1").update(bytes).digest("hex") + '"';
    if (request.headers["if-none-match"] === tag) {
      response.writeHead(304, { ETag: tag }).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type": type,
      ETag: tag,
      "Cache-Control": "public, max-age=0, must-revalidate",
      ...(small ? { "Content-Encoding": "gzip" } : {})
    });
    response.end(small ? zlib.gzipSync(bytes) : bytes);
  })
  .listen(port, "127.0.0.1");
