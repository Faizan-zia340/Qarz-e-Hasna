import { useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import Layout from "../components/Layout";
import { loanApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  { title: "Wedding Loans", subcategories: "Valima,Furniture,Valima Food,Jahez" },
  { title: "Home Construction Loans", subcategories: "" },
  { title: "Business Startup Loans", subcategories: "Buy Stall,Advance Rent for Shop,Shop Assets,Shop Machinery" },
  { title: "Education Loans", subcategories: "University Fees,Child Fees Loan" },
];

const inputClass = "w-full px-3 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none text-sm";
const labelClass = "block text-sm font-semibold mb-1";

export default function LoanApplication() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState({
    category: "",
    subcategory: "",
    amount: "",
    termYears: "",
    address: "",
    phone: "",
    guarantors: [
      { name: "", email: "", location: "", cnic: "" },
      { name: "", email: "", location: "", cnic: "" },
    ],
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [slip, setSlip] = useState(null);
  const [website, setWebsite] = useState("");
  const startedAt = useRef(Date.now());

  const selectedCategory = CATEGORIES.find((c) => c.title === data.category);

  const onInput = (e, field, idx = null) => {
    if (idx !== null) {
      const g = [...data.guarantors];
      g[idx][field] = e.target.value;
      setData((s) => ({ ...s, guarantors: g }));
    } else {
      setData((s) => ({ ...s, [field]: e.target.value }));
    }
  };

  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const validCNIC = (v) => /^(\d{13}|\d{5}-\d{7}-\d{1})$/.test(v);
  const validPhone = (v) => /^0\d{10,11}$/.test(v);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: {
          from: "/loan-application",
          notice: "Please log in first. The loan form cannot be submitted without an account.",
        },
      });
      return;
    }

    if (!data.category) return setError("Please select a loan category");
    if (!data.amount || Number(data.amount) <= 0 || Number(data.amount) > 1000000) return setError("Enter a loan amount up to PKR 10 lakh");
    if (!data.termYears || Number(data.termYears) < 1 || Number(data.termYears) > 5) return setError("Loan term must be 1 to 5 years");
    if (!data.address) return setError("Address required");
    if (!validPhone(data.phone)) return setError("Enter valid phone (e.g. 03XXXXXXXXX)");
    for (const g of data.guarantors) {
      if (!g.name || !validEmail(g.email) || !g.location || !validCNIC(g.cnic)) {
        return setError("Please enter valid guarantor info for both guarantors");
      }
    }

    setLoading(true);
    try {
      const payload = {
        category: data.category,
        subcategory: data.subcategory,
        amount: Number(data.amount),
        termYears: Number(data.termYears),
        address: data.address,
        phone: data.phone,
        guarantors: data.guarantors,
        website,
        formStartedAt: startedAt.current,
      };
      const res = await loanApi.submit(payload);
      setSlip({
        token: res.loan.token,
        appointment: {
          date: new Date().toLocaleDateString(),
          time: "10:00 AM",
          location: "Microfinance Office",
        },
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted && slip) {
    return (
      <Layout>
        <div className="flex flex-col items-center py-8">
          <p className="ledger-tag mb-2">Application received</p>
          <h1 className="font-display text-3xl font-semibold text-green-950 mb-8 text-center">
            Your entry has been logged
          </h1>

          <div className="ticket rounded-sm p-8 w-full max-w-sm shadow-lg">
            <div className="stamp inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wide mb-6">
              Received
            </div>
            <dl className="font-mono text-sm space-y-3 mb-6">
              <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
                <dt className="text-ink-soft">Token</dt>
                <dd className="font-semibold text-green-800">{slip.token}</dd>
              </div>
              <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
                <dt className="text-ink-soft">Appointment</dt>
                <dd>{slip.appointment.date}</dd>
              </div>
              <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
                <dt className="text-ink-soft">Time</dt>
                <dd>{slip.appointment.time}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Office</dt>
                <dd>{slip.appointment.location}</dd>
              </div>
            </dl>
            <div className="flex justify-center bg-white p-3 rounded-sm border border-ink/10 mb-6">
              <QRCodeSVG value={slip.token} size={128} />
            </div>
            <button
              className="w-full bg-green-800 hover:bg-green-700 text-white font-semibold py-2.5 rounded-sm transition-colors"
              onClick={() => window.print()}
            >
              Print slip
            </button>
            <Link
              to="/my-applications"
              className="block w-full text-center mt-3 border border-ink/20 text-ink-soft hover:text-ink hover:border-ink/40 font-semibold py-2.5 rounded-sm transition-colors"
            >
              View my applications
            </Link>
            <Link
              to="/"
              className="block w-full text-center mt-2 text-ink-soft hover:text-ink text-sm transition-colors"
            >
              &larr; Back to home
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <p className="ledger-tag mb-2">New entry</p>
        <h1 className="font-display text-3xl font-semibold text-green-950 mb-2">Loan Application</h1>
        <p className="text-ink-soft mb-8">Every field below becomes a line in your account ledger.</p>

        {!isAuthenticated && (
          <p className="mb-6 p-4 bg-brass-100 text-brass-700 rounded-sm text-sm border border-brass-500/30">
            Please <Link to="/login" className="underline font-semibold">log in</Link> or{" "}
            <Link to="/register" className="underline font-semibold">open an account</Link> to submit an application.
          </p>
        )}

        {error && (
          <p className="mb-6 p-4 bg-brick-100 text-brick-700 rounded-sm text-sm border border-brick-700/20">{error}</p>
        )}

        <form onSubmit={onSubmit} className="ticket rounded-sm p-6 sm:p-8 space-y-8">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} />
          <div>
            <p className="ledger-tag mb-3">01 &middot; Category</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Loan category</label>
                <select
                  value={data.category}
                  onChange={(e) => setData((s) => ({ ...s, category: e.target.value, subcategory: "" }))}
                  className={inputClass}
                  required
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.title} value={c.title}>{c.title}</option>
                  ))}
                </select>
              </div>
              {selectedCategory?.subcategories && (
                <div>
                  <label className={labelClass}>Subcategory</label>
                  <select value={data.subcategory} onChange={(e) => onInput(e, "subcategory")} className={inputClass}>
                    <option value="">Select a subcategory</option>
                    {selectedCategory.subcategories.split(",").map((s) => (
                      <option key={s} value={s.trim()}>{s.trim()}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="ledger-tag mb-3">02 &middot; Terms</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Loan amount (PKR)</label>
                <input type="number" value={data.amount} onChange={(e) => onInput(e, "amount")} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Loan term (years)</label>
                <input type="number" value={data.termYears} onChange={(e) => onInput(e, "termYears")} className={inputClass} required />
              </div>
            </div>
          </div>

          <div>
            <p className="ledger-tag mb-3">03 &middot; Contact</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Address</label>
                <input value={data.address} onChange={(e) => onInput(e, "address")} className={inputClass} placeholder="Enter your address" required />
              </div>
              <div>
                <label className={labelClass}>Phone number</label>
                <input value={data.phone} onChange={(e) => onInput(e, "phone")} className={inputClass} placeholder="03XXXXXXXXX" required />
              </div>
            </div>
          </div>

          <div>
            <p className="ledger-tag mb-3">04 &middot; Guarantors</p>
            <div className="space-y-4">
              {data.guarantors.map((g, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-green-50/60 rounded-sm border border-green-800/10">
                  <input value={g.name} onChange={(e) => onInput(e, "name", i)} className={inputClass} placeholder={`Guarantor ${i + 1} name`} required />
                  <input value={g.email} onChange={(e) => onInput(e, "email", i)} className={inputClass} placeholder="Email" required />
                  <input value={g.location} onChange={(e) => onInput(e, "location", i)} className={inputClass} placeholder="Location" required />
                  <input value={g.cnic} onChange={(e) => onInput(e, "cnic", i)} className={inputClass} placeholder="CNIC" required />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-green-800 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Submitting…" : "Submit application"}
          </button>
        </form>
      </div>
    </Layout>
  );
}