import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { loanApi } from "../api/client";

const STATUS_LABEL = { pending: "Under review", approved: "Approved", rejected: "Not approved" };
const pkr = (n) => `PKR ${Number(n || 0).toLocaleString()}`;
const date = (d) => (d ? new Date(d).toLocaleDateString() : "—");

export default function ApplicationDetail() {
  const { id } = useParams();
  const [loan, setLoan] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Application detail | Qarz-e-Hasna";
    let cancelled = false;
    loanApi.detail(id)
      .then((res) => { if (!cancelled) setLoan(res.loan); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  return (
    <Layout>
      <Link to="/dashboard" className="text-sm font-semibold text-green-800 underline">&larr; Back to dashboard</Link>
      {loading ? <p className="text-ink-soft mt-8">Loading application…</p>
        : error ? <p className="mt-8 p-4 bg-brick-100 text-brick-700 rounded-sm text-sm border border-brick-700/20">{error}</p>
        : loan && (
          <>
            <p className="ledger-tag mt-8 mb-2">{loan.token} · {STATUS_LABEL[loan.status]}</p>
            <h1 className="font-display text-3xl font-semibold text-green-950 mb-8">{loan.category}{loan.subcategory ? ` — ${loan.subcategory}` : ""}</h1>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
              {[["Amount", pkr(loan.amount)], ["Term", `${loan.termYears} years`],
                ["Paid so far", pkr(loan.summary?.totalPaid)], ["Remaining", pkr(loan.summary?.remaining)]].map(([label, value]) => (
                <div key={label} className="ticket rounded-sm p-3 sm:p-4 text-center">
                  <p className="font-mono text-base sm:text-lg font-semibold text-green-950">{value}</p>
                  <p className="ledger-tag mt-1 text-[10px] sm:text-xs">{label}</p>
                </div>
              ))}
            </div>

            {loan.status === "approved" && (
              <p className="ticket rounded-sm p-5 mb-8 text-sm">
                {loan.summary?.fullyRepaid
                  ? "This loan is fully repaid. Nothing is due."
                  : <>Next due: <strong>{pkr(loan.summary?.nextDueAmount)}</strong> by <strong>{date(loan.summary?.nextDueDate)}</strong>. Monthly instalment {pkr(loan.summary?.monthlyInstalment)}, no interest.</>}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section>
                <h2 className="font-display text-2xl font-semibold text-green-950 mb-4">Timeline</h2>
                <ol className="space-y-0">
                  {(loan.timeline || []).map((item, i) => (
                    <li key={i} className="relative pl-6 pb-5 border-l border-green-800/25 last:pb-0">
                      <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-brass-500" />
                      <p className="font-semibold text-sm">{item.label}</p>
                      <p className="font-mono text-xs text-ink-soft">{date(item.at)}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section>
                <h2 className="font-display text-2xl font-semibold text-green-950 mb-4">Repayment history</h2>
                {(loan.repayments || []).length === 0
                  ? <p className="text-ink-soft text-sm">No repayments recorded yet. Repayments are marked here by the office after you pay.</p>
                  : <ul className="space-y-3">{loan.repayments.map((r, i) => (
                      <li key={i} className="ticket rounded-sm p-4 flex justify-between gap-3 text-sm">
                        <span>{date(r.paidAt)}{r.note ? <span className="block text-ink-soft text-xs mt-0.5">{r.note}</span> : null}</span>
                        <strong className="font-mono">{pkr(r.amount)}</strong>
                      </li>))}</ul>}

                <h2 className="font-display text-2xl font-semibold text-green-950 mt-8 mb-4">Guarantors</h2>
                <ul className="space-y-3">
                  {(loan.guarantors || []).map((g, i) => (
                    <li key={i} className="ticket rounded-sm p-4 text-sm">
                      <p className="font-semibold">{g.name}</p>
                      <p className="text-ink-soft break-all">{g.email} · {g.location}</p>
                      <p className="font-mono text-xs text-ink-soft mt-1">CNIC {g.cnic}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
    </Layout>
  );
}
