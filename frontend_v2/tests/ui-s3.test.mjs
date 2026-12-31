import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

// Exercise the actual handlers without mounting browser portals.
function overlay(name, props, file = name, dom = {}) {
  const code = ts.transpileModule(source("components/ui/" + file + ".tsx"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const jsx = (type, props) => ({ type, props });
  const mocks = new Proxy({
    jsx, jsxs: jsx, useRef: current => ({ current }), useId: () => "form-1",
    dialogSizes: { lg:"max-w-lg" }, useOverlayFocus: () => ({}),
  }, { get: (obj, key) => obj[key] ?? key });
  new Function("require", "exports", "document", "HTMLElement", code)(() => mocks, exports, dom.document, dom.HTMLElement);
  return exports[name](props);
}

test("Radix menutup drawer sebelum merekam fokus dan melewati pemicu yang tidak tersedia", () => {
  let restored = 0;
  class Trigger {
    isConnected = true;
    hidden = false;
    closest() { return this.hidden ? this : null; }
    focus() { restored++; }
  }
  const trigger = new Trigger();
  const document = {
    activeElement: null,
    querySelector(selector) {
      assert.equal(selector, 'dialog[data-slot="navigation-drawer"][open]');
      return { close() { document.activeElement = trigger; } };
    },
  };
  const focus = overlay("useOverlayFocus", {}, "dialog", { document, HTMLElement: Trigger });
  focus.onOpenAutoFocus();
  const event = new Event("close", { cancelable: true });
  trigger.hidden = true;
  focus.onCloseAutoFocus(event);
  trigger.hidden = false;
  trigger.isConnected = false;
  focus.onCloseAutoFocus(event);
  assert.equal(event.defaultPrevented, false);
  trigger.isConnected = true;
  focus.onCloseAutoFocus(event);
  focus.onCloseAutoFocus(event);
  assert.equal(restored, 1);
  assert.equal(event.defaultPrevented, true);
});
function find(element, type) {
  if (element?.type === type) return element.props;
  for (const child of [element?.props?.children].flat()) {
    if (child?.props) {
      const found = find(child, type);
      if (found) return found;
    }
  }
}

test("FormDialog mengikat submit, mencegah pengiriman ganda dan menahan penutupan", async () => {
  const response = Promise.withResolvers();
  let saves = 0, closes = 0;
  const root = overlay("FormDialog", { submit: () => { saves++; return response.promise; }, close: () => closes++ });
  const form = find(root, "form");
  const submit = find(root, "DialogFooter").children[1].props;
  assert.equal(submit.form, form.id);
  assert.equal(submit.type, "submit");
  const event = { preventDefault() {}, stopPropagation() {}, currentTarget: {} };
  const first = form.onSubmit(event);
  await form.onSubmit(event);
  root.props.onOpenChange(false);
  assert.deepEqual([saves, closes], [1, 0]);
  response.resolve();
  await first;
  root.props.onOpenChange(false);
  assert.equal(closes, 1);
});

test("Konfirmasi hanya berjalan lewat aksi eksplisit dan mengunci saat menyimpan", async () => {
  const response = Promise.withResolvers();
  let writes = 0, closes = 0;
  const props = { confirm: () => { writes++; return response.promise; }, close: () => closes++ };
  const root = overlay("ConfirmDialog", props);
  assert.equal(find(root, "AlertDialogCancel").children, "Batal");
  const action = find(root, "DialogFooter").children[1].props;
  assert.equal(action.variant, "destructive");
  const first = action.onClick();
  await action.onClick();
  root.props.onOpenChange(false);
  assert.deepEqual([writes, closes], [1, 0]);
  response.resolve();
  await first;
  root.props.onOpenChange(false);
  assert.deepEqual([writes, closes], [1, 1]);
  for (const state of [{busy:true}, {disabled:true}]) {
    await find(overlay("ConfirmDialog", {...props,...state}), "DialogFooter").children[1].props.onClick();
  }
  assert.equal(writes, 1);
});

test("Sheet dan dialog menolak Escape berulang, komposisi dan penyimpanan aktif", () => {
  for (const [name, content] of [["AppSheet","SheetContent"],["Modal","DialogContent"],["ConfirmDialog","AlertDialogContent"]]) {
    for (const state of [{busy:true}, {repeat:true}, {isComposing:true}, {}]) {
      const root = overlay(name === "Modal" ? "DialogFrame" : name, { ...state, close() {}, children: () => null }, name);
      const node = find(root, content);
      let blocked = false;
      node.onEscapeKeyDown({ ...state, preventDefault() { blocked = true; } });
      assert.equal(blocked, Object.keys(state).length > 0);
    }
  }
});

test("Task mempertahankan panel 60/40 dan pratinjau memakai akses privat", () => {
  const drawer = source("features/target/presentation/TaskDialogs.tsx");
  assert.match(drawer, /<AppSheet/);
  assert.match(drawer, /minmax\(0,3fr\)_minmax\(0,2fr\)/);
  assert.match(source("features/activity/presentation/Attachments.tsx"), /ImagePreviewDialog title=\{label\} src=\{href\+"\?preview=1"\}/);
  assert.match(source("features/attendance/presentation/components/AttendanceDetailModal.tsx"), /ImagePreviewDialog src=\{attendanceRepository.photoUrl/);
});
