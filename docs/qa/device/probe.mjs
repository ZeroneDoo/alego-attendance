import { readFileSync } from "node:fs";
import { join } from "node:path";

const origin = process.env.NEXTAUTH_URL;
const cookies = new Map();
let secure = false;
const api = "/api/bff/attendances";
function verify(value, name) {
  if (!value) throw new Error(name);
  console.log("PASS " + name);
}
async function request(path, body, source = origin) {
  const response = await fetch(origin + path, {
    method: body ? "POST" : "GET", redirect: "manual", body,
    headers: { origin: source, cookie: Array.from(cookies, ([k,v]) => k + "=" + v).join("; ") },
    signal: AbortSignal.timeout(30000),
  });
  for (const header of response.headers.getSetCookie()) {
    const [name, value] = header.split(";")[0].split("=");
    if (name.startsWith("__Secure-next-auth.session-token") && value) {
      secure = /; Secure/i.test(header) && /; HttpOnly/i.test(header) && /SameSite=Lax/i.test(header);
    }
    if (value) cookies.set(name, value);
    else cookies.delete(name);
  }
  return response;
}
const csrf = async () => (await (await request("/api/auth/csrf")).json()).csrfToken;
const diagnostics = await request("/__qa");
verify(diagnostics.ok && (await diagnostics.text()).includes("window.isSecureContext"), "halaman pemeriksaan perangkat");
verify((await request("/login")).ok, "halaman login HTTPS");
verify((await request(api)).status === 401, "TLS terverifikasi dan tamu ditolak");
await request("/api/auth/callback/credentials", new URLSearchParams({
  csrfToken: await csrf(), email: "probe@example.test", password: process.env.PROBE_PASSWORD, json: "true",
}));
verify(secure, "cookie Secure HttpOnly SameSite=Lax");
const session = await (await request("/api/auth/session")).json();
verify(session.user?.role === "employee" && !/token|bearer/i.test(JSON.stringify(session)), "sesi tanpa token");
verify((await request("/api/bff/auth/me")).ok, "profil BFF");
verify((await request(api + "/monitoring")).status === 403, "monitoring ditolak");
const png = readFileSync(join(process.env.ALEGO_QA_DIR, "probe.png"));
function upload(size) {
  const body = new FormData();
  body.set("latitude", "0");
  body.set("longitude", "0");
  body.set("photo", new Blob([png, Buffer.alloc(size - png.length)], { type: "image/png" }), "probe.png");
  return body;
}
const limit = 5 * 1024 * 1024;
verify((await request(api + "/check-in", upload(png.length), "https://foreign.invalid")).status === 403, "origin asing ditolak");
const large = await request(api + "/check-in", upload(limit + 1));
verify(large.status === 422 && (await large.json()).errors?.photo, "5 MiB + 1 ditolak");
const saved = await request(api + "/check-in", upload(limit));
verify(saved.status === 201, "multipart 5 MiB");
const id = (await saved.json()).data.id;
const path = api + "/" + id + "/photos/check-in";
const photo = await request(path);
verify(photo.ok && photo.headers.get("content-type") === "image/jpeg" &&
  /private/.test(photo.headers.get("cache-control")) && /no-store/.test(photo.headers.get("cache-control")) &&
  (await photo.arrayBuffer()).byteLength > 200, "JPEG privat no-store");
verify((await request(api + "/check-out", upload(png.length))).ok, "check-out");
verify((await request("/api/bff/auth/logout", new URLSearchParams())).ok, "logout Laravel");
verify((await request(path)).status === 401, "foto ditolak setelah pencabutan token");
await request("/api/auth/signout", new URLSearchParams({ csrfToken: await csrf(), json: "true" }));
verify(![...cookies.keys()].some(k => k.includes("session-token")) && (await request("/api/bff/auth/me")).status === 401, "logout NextAuth");
