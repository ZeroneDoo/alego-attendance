import test from "node:test";
import assert from "node:assert/strict";
import { wib, span, full } from "../features/correction/presentation/times.ts";

test("WIB preview preserves seconds and rejects non-positive durations",()=>{
  assert.equal(wib("2026-01-01T17:01:02Z"),"00:01:02");
  assert.equal(wib("2026-01-01 09:11:00"),"09:11:00");
  assert.equal(full("08:30"),"08:30:00");
  assert.equal(span("08:30:01","17:00"),"08:29:59");
  assert.equal(span("08:30","08:30"),"Urutan tidak valid");
  assert.equal(span("08:30",""),"—");
});
