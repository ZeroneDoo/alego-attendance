import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { randomBytes } from "node:crypto";
import test from "node:test";

const hooks = registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return { shortCircuit: true, url: "data:text/javascript,export{}" };
    return next(name, context);
  },
});
const { resolveSession, SessionForbidden } = await import("../lib/identity.ts");
hooks.deregister();

test("session resolution distinguishes revocation from refusal and outages", async (t) => {
  Object.assign(process.env, {
    NEXTAUTH_URL: "https://client.invalid", LARAVEL_API_URL: "https://api.invalid",
    AUTH_MODE: "credentials", NEXTAUTH_SECRET: randomBytes(32).toString("hex"),
    AUTH_EXCHANGE_SECRET: randomBytes(32).toString("hex"),
  });
  const expires = Math.floor(Date.now() / 1000) + 60;
  let status = 200;
  const request = t.mock.method(globalThis, "fetch", async (_, options) => {
    assert.equal(options.cache, "no-store");
    if (!status) throw new TypeError("offline");
    return Response.json({ success: true, data: { expires, token: "synthetic" } }, { status });
  });
  assert.equal(await resolveSession("test", expires), "synthetic");
  status = 401;
  assert.equal(await resolveSession("test", expires), null);
  status = 403;
  await assert.rejects(resolveSession("test", expires), SessionForbidden);
  status = 503;
  await assert.rejects(resolveSession("test", expires), /unavailable/);
  status = 0;
  await assert.rejects(resolveSession("test", expires), TypeError);
  assert.equal(await resolveSession("test", 1), null);
  assert.equal(request.mock.callCount(), 5);
});

test("offline suspends requests until reconnect starts a fresh page", async (t) => {
  const { watchSessionConnection, sessionSuspended } = await import("../lib/api/session-connection.ts");
  const events = [];
  globalThis.window = Object.assign(new EventTarget(), {
    location: { reload: () => events.push("reload") },
  });
  t.after(() => { delete globalThis.window; });
  const stop = watchSessionConnection(() => events.push("clear"));
  assert.equal(sessionSuspended(), false);
  window.dispatchEvent(new Event("offline"));
  assert.equal(sessionSuspended(), true);
  window.dispatchEvent(new Event("online"));
  assert.equal(sessionSuspended(), true);
  stop();
  window.dispatchEvent(new Event("offline"));
  assert.deepEqual(events, ["clear", "clear", "reload"]);
});
