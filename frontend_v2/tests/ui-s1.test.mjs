import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {reportClock,timestamp} from "../features/daily-report/presentation/monitoring.ts";

test("daily reports render UTC, explicit WIB and local SQL exactly once",()=>{
  assert.equal(reportClock("2031-01-09T09:46:00.000000Z"),"16:46 WIB");
  assert.equal(reportClock("2031-01-09T09:46:00+07:00"),"09:46 WIB");
  assert.equal(reportClock("2031-01-09 09:46:00"),"09:46 WIB");
  assert.equal(timestamp("2031-01-09T18:30:00Z"),"10 Jan 2031 · 01:30 WIB");
  assert.equal(reportClock("2031-01-09T17:00:00Z"),"00:00 WIB");
});

test("date-only report values remain unchanged and invalid dates are safe",()=>{
  assert.equal(timestamp("2031-01-09"),"2031-01-09");
  for(const input of [null,"","invalid","2031-02-30T09:46:00Z","2031-01-09T24:00:00Z"]){
    assert.equal(timestamp(input),"Tidak tersedia");
    assert.equal(reportClock(input),"—");
  }
});

const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("form dialog contract keeps native submit and footer outside scroll body",()=>{
  const form=source("components/ui/FormDialog.tsx");
  assert.match(form,/<DialogHeader[\s\S]*<form id=\{formId\}[^>]*overflow-y-auto[\s\S]*<\/form>\s*<DialogFooter>/);
  assert.match(form,/type="submit" form=\{formId\}/);
  assert.match(form,/onInvalidCapture=[\s\S]*scrollIntoView/);
  assert.match(form,/if \(busy \|\| disabled \|\| submitting.current\) return;/);
  assert.match(form,/finally \{ submitting.current=false; \}/);
  assert.doesNotMatch(form,/noValidate/);
});
test("activity dialog preserves inline composer and uses a portal independent of the drawer",()=>{
  const activity=source("features/activity/presentation/ActivityForm.tsx");
  assert.match(activity,/if\(!inline&&!deleting\) return <FormDialog/);
  assert.match(activity,/submit=\{submit\} busy=\{busy\} disabled=\{blocked\|\|waiting\}/);
  assert.match(activity,/if\(inline\) return form/);
  const dialog=source("components/ui/dialog.tsx");
  assert.match(dialog,/<DialogPortal>/);
  assert.match(dialog,/<Primitive\.Portal data-slot="dialog-portal" \{\.\.\.props\}/);
  assert.doesNotMatch(dialog,/dialog:modal/);
  assert.match(source("components/layout/admin-layout.tsx"), /data-slot="navigation-drawer"/);
  assert.match(dialog,/onCloseAutoFocus/);
});
