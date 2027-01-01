import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { calculate } = require("../lib/reuse/agrodias/salary-math.cjs");

test("copied AgroDias salary helper calculates daily pay and overtime", () => {
  const result = calculate({
    method: "day",
    base: 60,
    standardHours: 8,
    ordinaryHours: 8,
    overtimeHours: 2,
    factor: 1.5
  });
  assert.equal(result.total, 82.5);
  assert.equal(result.hourRate, 7.5);
  assert.equal(result.overtime, 22.5);
});

test("copied AgroDias salary helper calculates box and kilogram work", () => {
  assert.equal(calculate({ method: "box", quantity: 10, unitRate: 2, overtimeHours: 0, factor: 1 }).total, 20);
  assert.equal(calculate({ method: "kg", quantity: 5, unitRate: 3, overtimeHours: 0, factor: 1 }).total, 15);
});

test("copied AgroDias salary helper rejects invalid rates and overtime factors", () => {
  assert.equal(calculate({ method: "hour", hourlyRate: 0, ordinaryHours: 8, overtimeHours: 0, factor: 1 }), null);
  assert.equal(calculate({ method: "day", base: 60, standardHours: 8, ordinaryHours: 8, overtimeHours: 1, factor: 4 }), null);
});
