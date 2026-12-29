import test from "node:test";
import assert from "node:assert/strict";
import { maskCnic, repaymentSummary, canViewLoan, publicLoan, dashboardSummary } from "../utils/loanView.js";

const loan = {
  _id: "l1", user: { _id: "u1", name: "A", email: "a@example.com", cnic: "35202-1234567-1", password: "hash" },
  category: "Education Loans", amount: 120000, termYears: 1, status: "approved",
  createdAt: "2026-01-01", approvedAt: "2026-01-02",
  guarantors: [{ name: "G", email: "g@example.com", location: "Lahore", cnic: "3520212345671" }],
  statusHistory: [{ status: "approved", at: "2026-01-02", by: "admin1" }],
  repayments: [{ amount: 10000, paidAt: "2026-02-02", markedBy: "admin1" }],
};

test("CNIC is masked", () => {
  assert.equal(maskCnic("35202-1234567-1"), "35202-*******-1");
  assert.equal(maskCnic(""), "****");
});

test("repayment summary: remaining and next due", () => {
  const s = repaymentSummary(loan);
  assert.equal(s.totalPaid, 10000);
  assert.equal(s.remaining, 110000);
  assert.equal(s.monthlyInstalment, 10000);
  assert.equal(s.nextDueAmount, 10000);
  assert.equal(new Date(s.nextDueDate).getMonth(), 2); // March: approval + 2 months
});

test("fully repaid has no next due", () => {
  const s = repaymentSummary({ ...loan, repayments: [{ amount: 120000 }] });
  assert.equal(s.remaining, 0);
  assert.equal(s.nextDueDate, null);
  assert.equal(s.fullyRepaid, true);
});

test("only owner or admin can view", () => {
  assert.equal(canViewLoan(loan, { id: "u1", role: "user" }), true);
  assert.equal(canViewLoan(loan, { id: "u2", role: "user" }), false);
  assert.equal(canViewLoan(loan, { id: "x", role: "admin" }), true);
  assert.equal(canViewLoan(null, { id: "u1", role: "user" }), false);
});

test("public loan hides full CNIC, password and marker", () => {
  const out = publicLoan(loan);
  const text = JSON.stringify(out);
  assert.ok(!text.includes("1234567"));
  assert.ok(!text.includes("hash"));
  assert.ok(!text.includes("admin1"));
  assert.equal(out.timeline.length, 3);
});

test("dashboard summary totals pending and approved", () => {
  const s = dashboardSummary([loan, { status: "pending", amount: 50000, termYears: 2, repayments: [] }]);
  assert.equal(s.pendingAmount, 50000);
  assert.equal(s.approvedAmount, 120000);
  assert.equal(s.remaining, 110000);
});
