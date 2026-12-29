import { useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";

export default function NotFound() {
  useEffect(() => {
    document.title = "404 Page Not Found | Qarz-e-Hasna";
  }, []);
  return (
    <Layout>
      <div className="text-center py-20">
        <p className="ledger-tag mb-3">Entry not found</p>
        <h1 className="font-display text-6xl font-semibold text-green-950 mb-4">404</h1>
        <p className="text-ink-soft mb-8">There&apos;s no ledger line at this address.</p>
        <Link to="/" className="bg-green-800 hover:bg-green-700 text-white font-semibold py-3 px-7 rounded-sm transition-colors">
          Return to the ledger
        </Link>
      </div>
    </Layout>
  );
}
