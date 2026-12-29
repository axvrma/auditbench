import assert from "node:assert/strict";
import test from "node:test";
import { auditSavings } from "../server/src/lighthouse.js";

test("classic audits keep their overall savings", () => {
  assert.deepEqual(
    auditSavings({
      details: { overallSavingsMs: 1350, overallSavingsBytes: 280000 },
      metricSavings: { FCP: 1300, LCP: 1300 },
    }),
    { savingsMs: 1350, savingsBytes: 280000 },
  );
});

test("Lighthouse 13 insights use metric savings and wasted bytes", () => {
  assert.deepEqual(auditSavings({ metricSavings: { FCP: 3650, LCP: 3700 } }), {
    savingsMs: 3700,
    savingsBytes: 0,
  });
  assert.deepEqual(
    auditSavings({
      details: { debugData: { wastedBytes: 625309 } },
      metricSavings: { LCP: 3000 },
    }),
    { savingsMs: 3000, savingsBytes: 625309 },
  );
});

test("audits without savings report zero", () => {
  assert.deepEqual(auditSavings({}), { savingsMs: 0, savingsBytes: 0 });
});
