import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { loanApi } from "../api/client";

const STATUS_STYLES = {
  pending: "bg-brass-100 text-brass-700 border-brass-500/30",
  approved: "bg-green-100 text-green-800 border-green-700/30",
  rejected: "bg-brick-100 text-brick-700 border-brick-700/30",
};

const STATUS_LABEL = {
  pending: "Under review",
  approved: "Approved",
  rejected: "Not approved",
};

export default function MyApplications() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await loanApi.myApplications();
        if (!cancelled) setLoans(res.loans);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Layout>
      <p className="ledger-tag mb-2">Your account</p>
      <h1 className="font-display text-3xl font-semibold text-green-950 mb-8">My applications</h1>

      {error && (
        <p className="mb-6 p-4 bg-brick-100 text-brick-700 rounded-sm text-sm border border-brick-700/20">{error}</p>
      )}

      {loading ? (
        <p className="text-ink-soft">Loading your applications…</p>
      ) : loans.length === 0 ? (
        <div className="ticket rounded-sm p-8 text-center">
          <p className="text-ink-soft mb-4">You haven&apos;t submitted a loan application yet.</p>
          <Link
            to="/loan-application"
            className="inline-block bg-green-800 hover:bg-green-700 text-white font-semibold py-2.5 px-6 rounded-sm transition-colors"
          >
            Apply for a loan
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan, i) => (
            <motion.div
              key={loan._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="ticket rounded-sm p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center"
            >
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-display text-lg font-semibold text-green-950">{loan.category}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-sm text-xs font-semibold border ${STATUS_STYLES[loan.status]}`}
                  >
                    {STATUS_LABEL[loan.status]}
                  </span>
                </div>
                {loan.subcategory && <p className="text-sm text-ink-soft mb-2">{loan.subcategory}</p>}
                <dl className="font-mono text-xs text-ink-soft flex flex-wrap gap-x-6 gap-y-1">
                  <div>
                    <dt className="inline">Token: </dt>
                    <dd className="inline text-green-800 font-semibold">{loan.token}</dd>
                  </div>
                  <div>
                    <dt className="inline">Amount: </dt>
                    <dd className="inline text-ink">PKR {Number(loan.amount).toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="inline">Term: </dt>
                    <dd className="inline text-ink">{loan.termYears} years</dd>
                  </div>
                  <div>
                    <dt className="inline">Submitted: </dt>
                    <dd className="inline text-ink">{new Date(loan.createdAt).toLocaleDateString()}</dd>
                  </div>
                </dl>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}   