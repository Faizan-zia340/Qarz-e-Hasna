import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import { loanApi } from "../api/client";

const STATUS_STYLES = {
  pending: "bg-brass-100 text-brass-700 border-brass-500/30",
  approved: "bg-green-100 text-green-800 border-green-700/30",
  rejected: "bg-brick-100 text-brick-700 border-brick-700/30",
};

const AdminDashboard = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [payAmounts, setPayAmounts] = useState({});
  const [notice, setNotice] = useState("");

  const fetchLoans = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await loanApi.all();
      setLoans(res.loans);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await loanApi.updateStatus(id, status);
      setLoans((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const markPaid = async (loan) => {
    const amount = Number(payAmounts[loan._id] || loan.summary?.nextDueAmount);
    if (!amount || amount <= 0) return setError("Enter a repayment amount above 0");
    setUpdatingId(loan._id); setError(""); setNotice("");
    try {
      const res = await loanApi.markPaid(loan._id, amount);
      setLoans((prev) => prev.map((l) => (l._id === loan._id ? { ...l, ...res.loan, user: l.user } : l)));
      setPayAmounts((prev) => ({ ...prev, [loan._id]: "" }));
      setNotice(`Repayment marked paid for ${loan.token}. Remaining PKR ${Number(res.loan.summary.remaining).toLocaleString()}.`);
    } catch (err) { setError(err.message); } finally { setUpdatingId(null); }
  };

  const summary = {
    total: loans.length,
    pending: loans.filter((l) => l.status === "pending").length,
    approved: loans.filter((l) => l.status === "approved").length,
    rejected: loans.filter((l) => l.status === "rejected").length,
  };

  const ActionButtons = ({ loan }) => (
    <div className="flex gap-2">
      <motion.button
        whileTap={{ scale: 0.95 }}
        disabled={loan.status === "approved" || updatingId === loan._id}
        onClick={() => updateStatus(loan._id, "approved")}
        className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-green-800 text-white hover:bg-green-700 disabled:opacity-40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass-600"
      >
        Approve
      </motion.button>
      <motion.button
        whileTap={{ scale: 0.95 }}
        disabled={loan.status === "rejected" || updatingId === loan._id}
        onClick={() => updateStatus(loan._id, "rejected")}
        className="px-3 py-1.5 text-xs font-semibold rounded-sm border border-brick-700 text-brick-700 hover:bg-brick-100 disabled:opacity-40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass-600"
      >
        Reject
      </motion.button>
      {loan.status === "approved" && loan.summary?.remaining > 0 && (
        <span className="flex items-center gap-2 flex-wrap">
          <input type="number" min="1" inputMode="numeric" aria-label={`Repayment amount for ${loan.token}`}
            placeholder={String(loan.summary.nextDueAmount || "")}
            value={payAmounts[loan._id] || ""}
            onChange={(e) => setPayAmounts((prev) => ({ ...prev, [loan._id]: e.target.value }))}
            className="w-28 px-2 py-1.5 text-xs border border-ink/20 rounded-sm bg-white" />
          <button disabled={updatingId === loan._id} onClick={() => markPaid(loan)}
            className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-brass-500 text-green-950 hover:bg-brass-600 disabled:opacity-40 transition-colors">
            Mark paid
          </button>
          <span className="font-mono text-[11px] text-ink-soft">Remaining PKR {Number(loan.summary.remaining).toLocaleString()}</span>
        </span>
      )}
      {loan.status === "approved" && loan.summary?.remaining === 0 && (
        <span className="font-mono text-[11px] text-green-800 font-semibold">Fully repaid</span>
      )}
    </div>
  );

  ActionButtons.propTypes = {
    loan: PropTypes.shape({
      _id: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      token: PropTypes.string,
      summary: PropTypes.shape({ remaining: PropTypes.number, nextDueAmount: PropTypes.number }),
    }).isRequired,
  };

  return (
    <Layout>
      <div className="flex items-center gap-3 mb-8">
        <Logo className="w-11 h-11 shrink-0" />
        <div>
          <p className="ledger-tag mb-1">Administration</p>
          <h1 className="font-display text-3xl font-semibold text-green-950">The full ledger</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-10">
        {[
          ["Total entries", summary.total],
          ["Pending", summary.pending],
          ["Approved", summary.approved],
          ["Rejected", summary.rejected],
        ].map(([label, value]) => (
          <div key={label} className="ticket rounded-sm p-3 sm:p-4 text-center">
            <p className="font-mono text-xl sm:text-2xl font-semibold text-green-950">{value}</p>
            <p className="ledger-tag mt-1 text-[10px] sm:text-xs">{label}</p>
          </div>
        ))}
      </div>

      {notice && (
        <p className="mb-6 p-4 bg-green-100 text-green-800 rounded-sm text-sm border border-green-700/20">{notice}</p>
      )}
      {error && (
        <p className="mb-6 p-4 bg-brick-100 text-brick-700 rounded-sm text-sm border border-brick-700/20">{error}</p>
      )}

      {loading ? (
        <p className="text-ink-soft">Loading ledger entries…</p>
      ) : loans.length === 0 ? (
        <p className="text-ink-soft">No applications have been submitted yet.</p>
      ) : (
        <>
          {/* Mobile: stacked cards */}
          <div className="space-y-3 md:hidden">
            {loans.map((loan) => (
              <div key={loan._id} className="ticket rounded-sm p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-mono text-sm text-green-800 font-semibold">{loan.token}</p>
                    <p className="font-medium text-sm mt-0.5 truncate">{loan.user?.name}</p>
                    <p className="text-xs text-ink-soft break-all">{loan.user?.email}</p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 rounded-sm text-xs font-semibold border ${STATUS_STYLES[loan.status]}`}
                  >
                    {loan.status}
                  </span>
                </div>
                <div className="flex justify-between text-sm border-t border-ink/10 pt-2 mb-3">
                  <span className="text-ink-soft">{loan.category}</span>
                  <span className="font-mono">PKR {Number(loan.amount).toLocaleString()}</span>
                </div>
                <ActionButtons loan={loan} />
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block overflow-x-auto border border-green-950/10 rounded-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-green-950 text-white/80 font-mono text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Token</th>
                  <th className="text-left px-4 py-3">Applicant</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-950/10">
                {loans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-green-50/60">
                    <td className="px-4 py-3 font-mono text-green-800">{loan.token}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{loan.user?.name}</p>
                      <p className="text-xs text-ink-soft">{loan.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">{loan.category}</td>
                    <td className="px-4 py-3 font-mono">PKR {Number(loan.amount).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-sm text-xs font-semibold border ${STATUS_STYLES[loan.status]}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ActionButtons loan={loan} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  );
};

export default AdminDashboard;
