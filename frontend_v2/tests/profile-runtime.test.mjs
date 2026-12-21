import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

// Run after npm run build. Only the upstream is simulated, on a private test port.
test("authenticated BFF routes preserve status, multipart data and private images", async (t) => {
  process.env.AUTH_MODE="credentials";
  process.env.AUTH_EXCHANGE_SECRET=randomUUID();
  const sid=randomUUID();
  const expires=Math.floor(Date.now()/1000)+86400;
  const token = randomUUID();
  let status = 200;
  const bytes = Buffer.from([255, 216, 255, 0, 6, 255, 217]);
  const errors = { latitude: ["Invalid latitude"] };
  let received;
  const upstream = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/api/auth/login" && req.method === "POST") {
      const user = { id: 1, role: "employee", name: "Test", is_active: true };
      return res.end(JSON.stringify({ success: true, data: { user, sid, expires } }));
    }
    if (req.url === "/api/internal/auth/session" && req.headers["x-alego-exchange"]===process.env.AUTH_EXCHANGE_SECRET){
      return res.end(JSON.stringify({success:true,data:{token,expires}}));
    }
    if (req.headers.authorization !== "Bearer " + token) {
      return res.writeHead(403).end();
    }
    if (req.url.includes("/daily-reports")) {
      let json = "";
      for await (const chunk of req) json += chunk;
      received = [req.method, req.url, json && JSON.parse(json)];
      return res.writeHead(status).end(JSON.stringify({ success: status < 400, data: {} }));
    }
    if (req.url === "/api/work-schedule") {
      if (req.method === "PUT") {
        let body = "";
        for await (const chunk of req) body += chunk;
        received = JSON.parse(body);
        return res.writeHead(422).end(JSON.stringify({
          success: false, message: "Validation errors", data: { end_time: ["Invalid time"] },
        }));
      }
      return res.end(JSON.stringify({ success: true, data: { id: 1 } }));
    }
    if (req.url.startsWith("/api/attendances") || ["/api/employees", "/api/divisions"].includes(req.url)) {
      received = req.url;
      if (status !== 200) {
        return res.writeHead(status).end(JSON.stringify({ success: false, message: "Rejected", errors }));
      }
      if (req.url.includes("/photos/")) {
        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "public");
        return res.end(bytes);
      }
      if (req.method === "POST") {
        const type = req.headers["content-type"];
        const form = await new Response(req, { headers: { "Content-Type": type } }).formData();
        const file = form.get("photo");
        received = {
          path: req.url, boundary: type.includes("boundary="),
          filename: file.name, identical: bytes.equals(Buffer.from(await file.arrayBuffer())),
          fields: Object.fromEntries([...form].filter(([key]) => key !== "photo")),
        };
        res.statusCode = req.url.endsWith("check-in") ? 201 : 200;
      }
      return res.end(JSON.stringify({ success: true, data: {} }));
    }
    res.statusCode = status;
    res.end(JSON.stringify(status === 200
      ? { success: true, data: { id: 1 } }
      : { success: false, message: "private-upstream-detail" }));
  });
  upstream.listen(0, "127.0.0.1");
  await once(upstream, "listening");
  t.after(() => upstream.close());
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  process.env.LARAVEL_API_URL = "http://127.0.0.1:" + upstream.address().port;
  process.env.NEXTAUTH_URL = base;
  process.env.NEXTAUTH_SECRET = randomUUID();
  const app = next({ dev: false, hostname: "127.0.0.1", port: server.address().port });
  await app.prepare();
  t.after(() => app.close());
  server.on("request", app.getRequestHandler());

  const cookies = new Map();
  async function request(path, body, origin = base, method = body ? "POST" : "GET") {
    const cookie = [...cookies].map(([name, value]) => name + "=" + value).join("; ");
    const response = await fetch(base + path, {
      method, headers: { cookie, origin, ...(typeof body === "string" ? { "Content-Type": "application/json" } : {}) }, body, redirect: "manual",
    });
    for (const header of response.headers.getSetCookie()) {
      const pair = header.split(";")[0];
      cookies.set(pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1));
    }
    return response;
  }
  const profile = () => request("/api/bff/auth/me");
  const attendance = (path = "", body) => request("/api/bff/attendances" + path, body);
  const photo = "/7/photos/check-in";
  assert.equal((await attendance(photo)).status, 401);
  assert.equal((await attendance()).status, 401);
  assert.equal((await request("/api/bff/work-schedule")).status, 401);
  assert.equal((await request("/api/bff/my/daily-reports")).status, 401);
  assert.equal((await profile()).status, 401);
  const { csrfToken } = await (await request("/api/auth/csrf")).json();
  await request("/api/auth/callback/credentials", new URLSearchParams({
    csrfToken, email: "test@example.invalid", password: randomUUID(), json: "true",
  }));
  assert.equal((await profile()).status, 200);
  const publicSession=await (await request("/api/auth/session")).json();
  assert.equal(Date.parse(publicSession.expires),expires*1000);
  for (const secret of [sid,token,process.env.AUTH_EXCHANGE_SECRET])assert.ok(!JSON.stringify(publicSession).includes(secret));
  const clock = t.mock.method(Date, "now", () => (expires - 30) * 1000);
  try {
    const rotated = await (await request("/api/auth/session")).json();
    assert.equal(Date.parse(rotated.expires), expires * 1000);
    clock.mock.mockImplementation(() => expires * 1000);
    assert.equal((await profile()).status, 401);
  } finally {
    clock.mock.restore();
  }
  const mine = "/my/daily-reports";
  const staff = "/daily-reports";
  for (const path of [mine + "/today", mine + "?page=2&date=2031-01-09", mine + "/7", mine + "/7/notes?page=2",
    staff, staff + "/monitoring?status=missed&division_id=4", staff + "/7", staff + "/7/notes"]) {
    const res = await request("/api/bff" + path + (path.includes("?") ? "&" : "?") + "spoof=1");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("cache-control"), /no-store/);
    assert.deepEqual(received, ["GET", "/api" + path, ""]);
  }
  for (const [method, path] of [["POST", mine], ["PUT", mine + "/7"], ["POST", staff + "/7/notes"],
    ["PUT", staff + "/7/notes/8"], ["DELETE", staff + "/7/notes/8"]]) {
    const report = { title: "Title", description: "Text" };
    const note = { note: "Feedback" };
    const body = method === "DELETE" ? undefined : JSON.stringify({ ...report, ...note, user_id: 99, employee_id: 4, _method: "DELETE" });
    assert.equal((await request("/api/bff" + path, body, "https://other.invalid", method)).status, 403);
    status = method === "POST" ? 201 : 200;
    assert.equal((await request("/api/bff" + path, body, base, method)).status, status);
    assert.deepEqual(received, [method, "/api" + path, body ? path.includes("/notes") ? note : report : ""]);
  }
  for (status of [403, 404, 422]) assert.equal((await request("/api/bff" + mine + "/7/notes")).status, status);
  status = 200;
  assert.equal((await request("/api/bff" + staff + "/7/notes/invalid", undefined, base, "DELETE")).status, 404);
  const schedule = await request("/api/bff/work-schedule?ignored=true");
  assert.equal(schedule.status, 200);
  assert.match(schedule.headers.get("cache-control"), /no-store/);
  const invalid = { start_time: "12:00", end_time: "11:00" };
  const rejected = await request("/api/bff/work-schedule", JSON.stringify(invalid), base, "PUT");
  assert.equal(rejected.status, 422);
  assert.deepEqual(received, invalid);
  assert.deepEqual((await rejected.json()).errors.end_time, ["Invalid time"]);
  assert.equal((await request("/api/bff/accounts/1",JSON.stringify({role:"admin"}),base,"PATCH")).status,404);
  assert.equal((await request("/api/bff/employees",JSON.stringify({user_id:7}),base,"POST")).status,422);
  assert.equal((await request("/api/bff/accounts/2/role",JSON.stringify({role:"admin"}),"https://other.invalid","POST")).status,404);
  assert.equal((await request("/api/bff/accounts",JSON.stringify({role:"employee"}),base,"POST")).status,404);
  assert.equal((await request("/api/bff/employees/eligible-accounts")).status,404);
  assert.equal((await request("/api/bff/employees",JSON.stringify({password:"blocked"}),base,"POST")).status,422);
  for (const path of ["/employees", "/divisions"]) {
    assert.equal((await request("/api/bff" + path)).status, 200);
    assert.equal(received, "/api" + path);
  }
  for (const path of ["?page=2&per_page=5", "/7", "/monitoring?week_start=2026-12-14&division_id=2&account_status=all",
    "/my-attendance?date=2026-12-15", "/my-attendance/today", "/my-attendance/7", "/my-attendance/calendar?month=2026-12"]) {
    const result = await attendance(path + (path.includes("?") ? "&" : "?") + "ignored=1");
    assert.equal(result.status, 200);
    assert.equal(received, "/api/attendances" + path);
    assert.match(result.headers.get("cache-control"), /private, no-store/);
  }
  assert.equal((await request("/api/bff/attendances/check-in", new FormData(), "https://other.invalid")).status, 403);
  for (const kind of ["check-in", "check-out"]) {
    const body = new FormData();
    body.append("photo", new Blob([bytes], {type:"image/jpeg"}), "selfie.jpg");
    body.append("latitude", "0");
    body.append("longitude", "0");
    body.append("employee_id", "77");
    body.append("attendance_date", "2000-01-01");
    const fields = { latitude: "0", longitude: "0" };
    if (kind === "check-in") {
      body.append("accuracy", "0");
      fields.accuracy = "0";
    }
    assert.equal((await attendance("/" + kind, body)).status, kind === "check-in" ? 201 : 200);
    assert.deepEqual(received, { path: "/api/attendances/" + kind, filename: "selfie.jpg", boundary:true, identical:true, fields });
  }
  const image = await attendance(photo);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/jpeg");
  assert.equal(image.headers.get("x-content-type-options"), "nosniff");
  assert.match(image.headers.get("cache-control"), /private, no-store/);
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), bytes);
  assert.equal((await attendance("/7/photos/other")).status, 404);
  assert.equal((await attendance("/invalid")).status, 404);
  assert.equal(received, "/api/attendances" + photo);
  for (status of [401, 403, 404]) {
    const failure = await attendance(photo);
    assert.equal(failure.status, status);
    assert.equal((await failure.json()).success, false);
  }
  status = 422;
  const validation = await attendance("/check-in", new FormData());
  assert.equal(validation.status, 422);
  assert.deepEqual((await validation.json()).errors, errors);
  for (status of [401, 403, 500, 503]) {
    const response = await profile();
    assert.equal(response.status, status);
    assert.ok(!(await response.text()).includes("private-upstream-detail"));
  }
  upstream.close();
  await once(upstream, "close");
  assert.equal((await profile()).status, 502);
  assert.equal((await attendance(photo)).status, 502);
});
