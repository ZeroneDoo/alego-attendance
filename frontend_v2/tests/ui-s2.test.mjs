import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import ts from "typescript";
import { cn } from "../lib/utils.ts";

const require = createRequire(import.meta.url);
function component(name) {
  const source = readFileSync(new URL("../components/ui/" + name + ".tsx", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const resolve = id => id === "@/lib/utils" ? { cn } :
    id.startsWith("@/components/ui/") ? component(id.split("/").pop()) :
    id.startsWith("./") ? component(id.slice(2)) : require(id);
  new Function("require", "exports", outputText)(resolve, exports);
  return exports;
}

const { Button } = component("button");
const { Input } = component("input");
const { NativeSelect: Select } = component("native-select");
const { FormField: Field } = component("FormField");

test("submit tertaut tetap bernama saat sibuk dan aksi biasa tidak mengirim", () => {
  const html = render(h(Button, { loading:true, type:"submit", form:"activity" }, "Simpan"));
  for (const attr of ['type="submit"', 'form="activity"', 'disabled=""', 'aria-busy="true"', "Simpan", "animate-spin"]) assert.ok(html.includes(attr));
  assert.match(render(h(Button, { disabled:true, loading:false })), /disabled=""/);
  assert.match(render(h(Button)), /type="button"/);
  assert.doesNotMatch(render(h(Button, { loading:false })), /disabled=""/);
});

test("Field mengaitkan label, bantuan, validasi dan nilai input", () => {
  const html = render(h(Field, { id:"title", label:"Judul", required:true, description:"Petunjuk", error:"Periksa judul" },
    props => h(Input, { ...props, name:"title", defaultValue:"A & B" })));
  for (const attr of ['for="title"', 'id="title"', 'aria-invalid="true"', 'aria-describedby="title-hint title-error"', 'role="alert"', 'required=""', 'name="title"', 'value="A &amp; B"']) assert.ok(html.includes(attr));
  assert.match(render(h(Input, { value:"0812", readOnly:true })), /value="0812"/);
});

test("Select native dalam dialog mempertahankan pilihan kosong dan ID numerik", () => {
  for (const props of [{ value:null }, { value:12 }, { defaultValue:12 }]) {
    const html = render(h("dialog", { open:true }, h(Select, { name:"division", onChange() {}, ...props },
      h("option", { value:"" }, "Semua"), h("option", { value:12 }, "Tim"))));
    assert.match(html, /^<dialog open=""><span [^>]*><select [^>]*name="division"/);
    assert.ok(html.includes('value="' + (props.value ?? props.defaultValue ?? "") + '" selected=""'));
  }
});

test("Radix mempertahankan nilai awal, nama input dan semantik kontrol", () => {
  const { Checkbox } = component("checkbox");
  const { Switch } = component("switch");
  const { RadioGroup, RadioGroupItem } = component("radio-group");
  for (const [control, role] of [[Checkbox, "checkbox"], [Switch, "switch"]]) {
    const html = render(h("form", null, h(control, { defaultChecked:true, name:"active", "aria-label":"Aktif" })));
    assert.ok(html.includes('role="' + role + '"'));
    assert.match(html, /aria-checked="true"/);
    assert.match(html, /<input [^>]*name="active"/);
  }
  const group = render(h(RadioGroup, { name:"option", defaultValue:"a" },
    h(RadioGroupItem, { value:"a", "aria-label":"A" })));
  assert.match(group, /role="radiogroup"/);
  assert.match(group, /role="radio"[^>]*aria-checked="true"/);
});

test("Button asChild memakai satu tautan tanpa tombol bersarang", () => {
  const html = render(h(Button, { asChild:true }, h("a", { href:"#form" }, "Buka")));
  assert.match(html, /^<a /);
  assert.doesNotMatch(html, /<button/);
});
