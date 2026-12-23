import https from "node:https";
import http from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const dir = process.env.ALEGO_QA_DIR;
const site = new URL(process.env.NEXTAUTH_URL);
const allowed = new Set([site.hostname]);
if (process.env.QA_PHONE) allowed.add(process.env.QA_PHONE);
const tls = {
  key: readFileSync(join(dir, "server.key")),
  cert: readFileSync(join(dir, "server.pem")),
  minVersion: "TLSv1.2",
};

const server = https.createServer(tls, (req, res) => {
  const reject = code => { res.writeHead(code, { Connection: "close" }); res.end(); };
  if (!allowed.has(req.socket.remoteAddress) || req.headers.host !== site.host ||
      !req.url.startsWith("/") || req.url.startsWith("//") ||
      (req.headers.origin && req.headers.origin !== site.origin)) return reject(403);
  if (Number(req.headers["content-length"]) > 6 * 1024 * 1024) return reject(413);

  // Only the isolated proxy serves this page. No permission prompt or telemetry.
  if (req.method === "GET" && req.url === "/__qa") {
    const nonce = randomBytes(16).toString("base64");
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; script-src 'nonce-" + nonce + "'; frame-ancestors 'none'",
    });
    return res.end(`<!doctype html><html lang="id"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Alego QA</title><h1>Pemeriksaan browser</h1><ul></ul>
      <p>Pemeriksaan ini tidak meminta izin perangkat.</p><a href="/login">Masuk ke Alego QA</a>
      <script nonce="${nonce}">
        for (const [name, ready] of [
          ["Konteks aman", window.isSecureContext],
          ["API kamera", typeof navigator.mediaDevices?.getUserMedia === "function"],
          ["API lokasi", typeof navigator.geolocation?.getCurrentPosition === "function"]
        ]) {
          const item = document.createElement("li");
          item.textContent = name + (ready ? " tersedia" : " tidak tersedia");
          document.querySelector("ul").append(item);
        }
      </script></html>`);
  }

  const headers = { ...req.headers };
  for (const name of Object.keys(headers)) {
    if (/^(forwarded$|x-forwarded-|x-real-ip|connection$|proxy-|upgrade$|keep-alive$|x-middleware-|x-invoke-)/i.test(name)) {
      delete headers[name];
    }
  }
  headers["x-forwarded-proto"] = "https";
  headers["x-forwarded-host"] = site.host;
  headers["x-forwarded-port"] = site.port;
  headers["x-forwarded-for"] = req.socket.remoteAddress;
  const upstream = http.request({
    hostname: "127.0.0.1", port: 13451, path: req.url, method: req.method, headers,
  }, response => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on("error", () => {
    if (!res.headersSent) reject(502);
    else res.destroy();
  });
  req.on("aborted", () => upstream.destroy());
  req.pipe(upstream);
});
server.on("connection", socket => {
  if (!allowed.has(socket.remoteAddress)) socket.destroy();
});
server.listen(Number(site.port), site.hostname);
