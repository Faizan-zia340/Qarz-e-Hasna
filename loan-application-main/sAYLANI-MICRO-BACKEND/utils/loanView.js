export function maskCnic(cnic = "") {
  const d = String(cnic).replace(/\D/g, "");
  return d.length >= 5 ? `${d.slice(0, 5)}-*******-${d.slice(-1)}` : "****";
}

export function repaymentSummary(loan) {
  const amount = Number(loan.amount) || 0;
  const repayments = loan.repayments || [];
  const totalPaid = repayments.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const remaining = Math.max(0, amount - totalPaid);
  const months = Math.max(1, (Number(loan.termYears) || 1) * 12);
  const monthlyInstalment = Math.ceil(amount / months);
  let nextDueDate = null;
  if (loan.status === "approved" && remaining > 0) {
    const start = new Date(loan.approvedAt || loan.updatedAt || loan.createdAt);
    const paidInstalments = monthlyInstalment ? Math.floor(totalPaid / monthlyInstalment) : 0;
    nextDueDate = new Date(start);
    nextDueDate.setMonth(nextDueDate.getMonth() + paidInstalments + 1);
  }
  return {
    totalPaid, remaining, monthlyInstalment,
    nextDueAmount: remaining > 0 && loan.status === "approved" ? Math.min(monthlyInstalment, remaining) : 0,
    nextDueDate,
    fullyRepaid: loan.status === "approved" && remaining === 0,
  };
}

export function canViewLoan(loan, user) {
  if (!loan || !user) return false;
  const owner = String(loan.user?._id || loan.user || "");
  return user.role === "admin" || owner === String(user.id);
}

// Never send full CNICs (applicant or guarantors) or password hashes to a client.
export function publicLoan(loan) {
  const obj = typeof loan.toObject === "function" ? loan.toObject() : { ...loan };
  if (obj.user && typeof obj.user === "object") {
    obj.user = { _id: obj.user._id, name: obj.user.name, email: obj.user.email, cnic: maskCnic(obj.user.cnic) };
  }
  obj.guarantors = (obj.guarantors || []).map((g) => ({ ...g, cnic: maskCnic(g.cnic) }));
  obj.repayments = (obj.repayments || []).map(({ amount, paidAt, note }) => ({ amount, paidAt, note }));
  obj.summary = repaymentSummary(obj);
  obj.timeline = [
    { label: "Application submitted", at: obj.createdAt },
    ...(obj.statusHistory || []).map((h) => ({
      label: h.status === "approved" ? "Application approved" : h.status === "rejected" ? "Application not approved" : "Back under review",
      at: h.at,
    })),
    ...(obj.repayments || []).map((r) => ({ label: `Repayment received: PKR ${Number(r.amount).toLocaleString()}`, at: r.paidAt })),
  ].filter((t) => t.at).sort((a, b) => new Date(a.at) - new Date(b.at));
  delete obj.statusHistory;
  return obj;
}

export function dashboardSummary(loans) {
  const sum = (list) => list.reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const pending = loans.filter((l) => l.status === "pending");
  const approved = loans.filter((l) => l.status === "approved");
  const parts = approved.map(repaymentSummary);
  const next = parts.filter((p) => p.nextDueDate).sort((a, b) => a.nextDueDate - b.nextDueDate)[0];
  return {
    pendingCount: pending.length, pendingAmount: sum(pending),
    approvedCount: approved.length, approvedAmount: sum(approved),
    rejectedCount: loans.filter((l) => l.status === "rejected").length,
    totalPaid: parts.reduce((s, p) => s + p.totalPaid, 0),
    remaining: parts.reduce((s, p) => s + p.remaining, 0),
    nextDueAmount: next?.nextDueAmount || 0,
    nextDueDate: next?.nextDueDate || null,
  };
}
