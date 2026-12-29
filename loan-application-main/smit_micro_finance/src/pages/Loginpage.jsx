import { useRef, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import { authApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [website, setWebsite] = useState("");
  const startedAt = useRef(Date.now());
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const notice = location.state?.notice;
  const returnTo = location.state?.from;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError("All fields are required");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await authApi.login({ ...formData, website, formStartedAt: startedAt.current });
      login(data.token, data.user);
      navigate(data.user.role === "admin" ? "/admin" : returnTo || "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="flex justify-center mb-4"><Logo className="w-14 h-14" /></div>
          <p className="ledger-tag text-center mb-2">Account access</p>
          <h2 className="font-display text-3xl font-semibold text-green-950 text-center mb-8">
            Log in to your ledger
          </h2>

          <div className="ticket rounded-sm p-8 shadow-sm">
            {notice && !error && (
              <p className="text-brass-700 bg-brass-100 border border-brass-500/30 rounded-sm px-3 py-2 text-sm mb-5">
                {notice}
              </p>
            )}
            {error && (
              <p className="text-brick-700 bg-brick-100 border border-brick-700/20 rounded-sm px-3 py-2 text-sm mb-5">
                {error}
              </p>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <div>
                <label className="block text-sm font-semibold mb-1">Email address</label>
                <input
                  type="email" autoComplete="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Password</label>
                <input
                  type="password" autoComplete="current-password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none"
                  required
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-800 text-white rounded-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-60"
              >
                {loading ? "Logging in…" : "Log in"}
              </motion.button>
            </form>
          </div>

          <p className="text-center text-sm text-ink-soft mt-6">
            New here?{" "}
            <Link to="/register" className="text-green-800 font-semibold hover:underline">
              Open an account
            </Link>
          </p>
        </motion.div>
      </div>
    </Layout>
  );
};

export default LoginPage;
