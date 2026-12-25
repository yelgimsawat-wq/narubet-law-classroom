import { test } from "node:test";
import assert from "node:assert/strict";
import { classNoError, needsClassNo, MAX_CLASS_NO } from "./api.js";

// เลขที่ต้องเป็นจำนวนเต็มในช่วงที่กำหนดเท่านั้น
test("classNo accepts whole numbers in range", () => {
  assert.equal(classNoError(1), null);
  assert.equal(classNoError(12), null);
  assert.equal(classNoError(MAX_CLASS_NO), null);
});

test("classNo rejects out-of-range, fractional, and non-numeric input", () => {
  for (const bad of [0, -3, MAX_CLASS_NO + 1, 12.5, NaN, "12", null, undefined]) {
    assert.ok(classNoError(bad), `ควรปฏิเสธค่า: ${String(bad)}`);
  }
});

// ครูและบุคคลทั่วไปไม่ต้องกรอกเลขที่ มีแต่ห้อง ม.6/x
test("only ม.6/x classes require a roll number", () => {
  assert.equal(needsClassNo("ม.6/1"), true);
  assert.equal(needsClassNo("ม.6/16"), true);
  assert.equal(needsClassNo("ครู"), false);
  assert.equal(needsClassNo("บุคคลทั่วไป"), false);
  assert.equal(needsClassNo(""), false);
  assert.equal(needsClassNo(undefined), false);
});
