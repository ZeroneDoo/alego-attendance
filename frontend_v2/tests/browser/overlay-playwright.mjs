// Run from frontend_v2 with an external Playwright installation. See QA_CHECKLIST.md.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { buildFixture } from "./overlay-build.mjs";

const { chromium, webkit, devices } = createRequire(join(process.argv[2], "package.json"))("playwright");
const out = mkdtempSync(join(tmpdir(), "alego-webkit-"));
await buildFixture(out);

async function exercise(page, touch) {
  const tap = async selector => {
    const item = page.locator(selector).first();
    if (touch) await item.tap();
    else await item.click();
  };
  const focus = selector => page.waitForFunction(s => document.activeElement.matches(s), selector);
  const escape = () => page.keyboard.press("Escape");
  const closed = async selector => {
    await page.waitForFunction(() => !document.querySelector(
      "[role=dialog],[role=alertdialog],[data-scroll-locked],[inert],#root[aria-hidden=true],:popover-open"
    ) && getComputedStyle(document.body).pointerEvents !== "none" && getComputedStyle(document.body).overflowY !== "hidden");
    await focus(selector);
  };
  const x = '[data-slot=dialog-content] button[aria-label=Tutup]';
  const submit = '[data-slot=dialog-footer] button[type=submit]';
  await page.goto(pathToFileURL(join(out, "index.html")).href);
  for (const id of ["division","employee","customer","target","division","division"]) {
    await tap("#"+id);
    const input = "[role=dialog] input:not([type=hidden],[type=file])";
    await tap(input);
    await focus(input);
    await page.keyboard.insertText("QA");
    await tap(x);
    await closed("#"+id);
  }
  console.log("forms OK");
  await tap("#navigation");
  await tap("#from-navigation");
  await tap(x);
  await closed("#navigation");

  const menu = '[aria-label="Aksi QA"]';
  await tap(menu);
  await tap('[popover] button');
  await page.locator("[data-slot=sheet-content]").waitFor();
  await tap("#form");
  await tap(submit);
  await focus("input[name=name]:invalid");
  const bounds = () => page.evaluate(() => ["header","footer"].map(
    slot => document.querySelector('[data-slot=dialog-'+slot+']').getBoundingClientRect().top));
  const fixed = await bounds();
  await page.locator("input[aria-label=Akhir]").scrollIntoViewIfNeeded();
  assert.ok(await page.locator("form").evaluate(e => e.scrollTop > 0));
  assert.deepEqual(await bounds(), fixed);
  await tap("[role=combobox]");
  await page.locator("[role=option]").waitFor();
  await escape();
  await focus("[role=combobox]");
  await tap("[role=combobox]");
  await tap("[role=option]");
  await tap("input[name=name]");
  await page.keyboard.insertText("QA");
  await tap(submit);
  await focus("#form");
  await tap("#form");
  await tap("[data-slot=dialog-footer] button:first-child");
  await focus("#form");
  console.log("popover, Sheet, Select, validation, scroll OK");

  await tap("#activity");
  await page.selectOption("select[name=type]", {index:1});
  await tap("input[name=title]");
  await page.keyboard.insertText("Aktivitas QA");
  await page.fill("textarea[name=description]", "QA");
  await tap(submit);
  await focus("#activity");
  assert.equal(await page.locator("output").textContent(), "QA,Aktivitas QA");

  await tap("#detail");
  await tap("#preview");
  await page.waitForFunction(() => document.querySelector("img")?.naturalWidth > 0);
  await escape();
  await focus("#preview");
  await tap("#confirm");
  await page.locator("[role=alertdialog]").waitFor();
  await escape();
  await focus("#confirm");
  await tap(x);
  await focus("#detail");
  await escape();
  await closed(menu);
  await tap("#drawer");
  await page.locator("[data-slot=sheet-content]").waitFor();
  await escape();
  await closed("#drawer");
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(engine === chromium ? {channel:"chrome"} : {});
  try {
    for (const mobile of [false,true]) {
      const name = engine.name() + (mobile ? "-mobile" : "-desktop");
      const context = await browser.newContext(mobile
        ? {...devices["iPhone 13"], reducedMotion:"reduce"}
        : {viewport:{width:1280,height:820}});
      await context.route(/^https?:/, route => route.abort());
      await context.tracing.start({snapshots:true});
      const page = await context.newPage();
      page.setDefaultTimeout(4000);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      console.log(name, browser.version(), page.viewportSize());
      try {
        await exercise(page, mobile);
        assert.deepEqual(errors, []);
        console.log(name, "PASS");
      } catch (error) {
        const path = join(out, name+".zip");
        console.error(name, error.stack.split("\n").slice(0,7).join("\n"), errors,
          await page.evaluate(() => [document.activeElement?.outerHTML.slice(0,90),document.body.innerText.slice(0,100)]),path);
        await context.tracing.stop({path});
        process.exitCode = 1;
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
