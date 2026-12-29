// Open an authenticated QA report detail with an owned note in an isolated Chrome profile.
// node tests/browser/nested-dialog.mjs <Chrome debugging port> <local Next.js port>
import assert from "node:assert/strict";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const [debug, app] = process.argv.slice(2).map(Number);
const tabs = await (await fetch("http://127.0.0.1:" + debug + "/json")).json();
const tab = tabs.find(t => t.type === "page" && t.url === "http://127.0.0.1:" + app + "/daily-reports");
assert.ok(tab, "Open the QA report detail first");
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await once(socket, "open");
let id = 0;
async function command(method, params) {
  socket.send(JSON.stringify({ id: ++id, method, params }));
  for (;;) {
    const [event] = await once(socket, "message");
    const response = JSON.parse(event.data);
    if (response.id !== id) continue;
    assert.ifError(response.error);
    return response.result;
  }
}
async function evaluate(expression) {
  const result = await command("Runtime.evaluate", { expression, returnByValue: true });
  assert.ifError(result.exceptionDetails);
  return result.result.value;
}
const count = 'document.querySelectorAll("[data-slot=dialog-content], [data-slot=alert-dialog-content]").length';
async function expectDialogs(expected) {
  for (let i = 0; i < 40; i++) {
    if (await evaluate(count) === expected) return;
    await wait(50);
  }
  assert.equal(await evaluate(count), expected);
}

try {
  assert.equal(await evaluate(count), 1);
  await evaluate(`{
    const button = document.querySelector('[data-slot=dialog-content] button[aria-label="Hapus catatan"]');
    button.focus();
    button.click();
  }`);
  await expectDialogs(2);
  await wait(300);
  for (const type of ["keyDown", "keyUp"]) {
    await command("Input.dispatchKeyEvent", { type, key: "Escape", windowsVirtualKeyCode: 27 });
  }
  await expectDialogs(1);
  await wait(300);
  assert.equal(await evaluate(count), 1);
  assert.equal(await evaluate('document.activeElement.getAttribute("aria-label")'), "Hapus catatan");
  assert.equal(await evaluate('getComputedStyle(document.querySelector("main")).overflowY'), "hidden");
  console.log("PASS nested Escape and focus restoration");
} finally {
  socket.close();
}
