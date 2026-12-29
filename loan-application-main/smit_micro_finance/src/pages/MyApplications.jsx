import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import { loanApi, authApi } from "../api/client";

const STATUS_STYLES = {
  pending: "bg-brass-100 text-brass-700 border-brass-500/30",
  approved: "bg-green-100 text-green-800 border-green-700/30",
  rejected: "bg-brick-100 text-brick-700 border-brick-700/30",
};
const STATUS_LABEL = { pending: "Under review", approved: "Approved", rejected: "Not approved" };
const pkr = (n) => `PKR ${Number(n || 0).toLocaleString()}`;
const date = (d) => (d ? new Date(d).toLocaleDateString() : "—");

export default function MyApplications() {
  const [loans, setLoans] = useState([]);
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Dashboard | Qarz-e-Hasna";
    let cancelled = false;
    (async () => {
      try {
        const [res, me] = await Promise.all([loanApi.myApplications(), authApi.me()]);
        if (!cancelled) { setLoans(res.loans); setSummary(res.summary); setProfile(me.user); }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const cards = summary ? [
    ["Pending", `${summary.pendingCount} · ${pkr(summary.pendingAmount)}`],
    ["Approved", `${summary.approvedCount} · ${pkr(summary.approvedAmount)}`],
    ["Paid so far", pkr(summary.totalPaid)],
    ["Remaining", pkr(summary.remaining)],
    ["Next due", summary.nextDueDate ? `${pkr(summary.nextDueAmount)} · ${date(summary.nextDueDate)}` : "Nothing due"],
  ] : [];

  return (
    <Layout>
      <div className="flex items-center gap-3 mb-8">
        <Logo className="w-11 h-11 shrink-0" />
        <div>
          <p className="ledger-tag mb-1">Your account</p>
          <h1 className="font-display text-3xl font-semibold text-green-950">Dashboard</h1>
        </div>
      </div>

      {error && <p className="mb-6 p-4 bg-brick-100 text-brick-700 rounded-sm text-sm border border-brick-700/20">{error}</p>}
      {loading ? <p className="text-ink-soft">Loading your dashboard…</p> : (
        <>
          {profile && (
            <section className="ticket rounded-sm p-5 sm:p-6 mb-6" aria-label="Your profile">
              <p className="ledger-tag mb-3">Profile</p>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div><dt className="text-ink-soft">Name</dt><dd className="font-semibold">{profile.name}</dd></div>
                <div><dt className="text-ink-soft">Email</dt><dd className="font-semibold break-all">{profile.email}</dd></div>
                <div><dt className="text-ink-soft">CNIC</dt><dd className="font-mono font-semibold">{profile.cnic}</dd></div>
              </dl>
            </section>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-10">
            {cards.map(([label, value]) => (
              <div key={label} className="ticket rounded-sm p-3 sm:p-4 text-center">
                <p className="font-mono text-sm sm:text-base font-semibold text-green-950 break-words">{value}</p>
                <p className="ledger-tag mt-1 text-[10px] sm:text-xs">{label}</p>
              </div>
            ))}
          </div>

          <h2 className="font-display text-2xl font-semibold text-green-950 mb-4">My applications</h2>
          {loans.length === 0 ? (
            <div className="ticket rounded-sm p-8 text-center">
              <p className="text-ink-soft mb-4">You haven&apos;t submitted a loan application yet.</p>
              <Link to="/loan-application" className="inline-block bg-green-800 hover:bg-green-700 text-white font-semibold py-2.5 px-6 rounded-sm transition-colors">Apply for a loan</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {loans.map((loan, i) => (
                <motion.div key={loan._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="ticket rounded-sm p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-display text-lg font-semibold text-green-950">{loan.category}</h3>
                      <span className={`px-2 py-0.5 rounded-sm text-xs font-semibold border ${STATUS_STYLES[loan.status]}`}>{STATUS_LABEL[loan.status]}</span>
                    </div>
                    {loan.subcategory && <p className="text-sm text-ink-soft mb-2">{loan.subcategory}</p>}
                    <dl className="font-mono text-xs text-ink-soft flex flex-wrap gap-x-6 gap-y-1">
                      <div><dt className="inline">Token: </dt><dd className="inline text-green-800 font-semibold">{loan.token}</dd></div>
                      <div><dt className="inline">Amount: </dt><dd className="inline text-ink">{pkr(loan.amount)}</dd></div>
                      {loan.status === "approved" && <>
                        <div><dt className="inline">Remaining: </dt><dd className="inline text-ink">{pkr(loan.summary?.remaining)}</dd></div>
                        <div><dt className="inline">Next due: </dt><dd className="inline text-ink">{loan.summary?.nextDueDate ? `${pkr(loan.summary.nextDueAmount)} · ${date(loan.summary.nextDueDate)}` : "Fully repaid"}</dd></div>
                      </>}
                      <div><dt className="inline">Submitted: </dt><dd className="inline text-ink">{date(loan.createdAt)}</dd></div>
                    </dl>
                  </div>
                  <Link to={`/my-applications/${loan._id}`} className="px-4 py-2 text-sm font-semibold border border-green-800 text-green-800 rounded-sm hover:bg-green-800 hover:text-white transition-colors text-center">View detail</Link>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
