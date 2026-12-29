import { useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import { authApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    cnic: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [website, setWebsite] = useState("");
  const startedAt = useRef(Date.now());
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email");
      return false;
    }
    const cnicRegex = /^(\d{13}|\d{5}-\d{7}-\d{1})$/;
    if (!cnicRegex.test(formData.cnic)) {
      setError("Please enter a valid CNIC (e.g. 12345-1234567-1)");
      return false;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = formData;
      const data = await authApi.register({ ...payload, website, formStartedAt: startedAt.current });
      login(data.token, data.user);
      navigate("/");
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
          <p className="ledger-tag text-center mb-2">New account</p>
          <h2 className="font-display text-3xl font-semibold text-green-950 text-center mb-8">
            Open your ledger
          </h2>

          <div className="ticket rounded-sm p-8 shadow-sm">
            {error && (
              <p className="text-brick-700 bg-brick-100 border border-brick-700/20 rounded-sm px-3 py-2 text-sm mb-5">
                {error}
              </p>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <div>
                <label className="block text-sm font-semibold mb-1">Full name</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Email address</label>
                <input type="email" autoComplete="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">CNIC</label>
                <input type="text" name="cnic" value={formData.cnic} onChange={handleInputChange} placeholder="12345-1234567-1" className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none font-mono text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Password</label>
                  <input type="password" name="password" autoComplete="new-password" value={formData.password} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Confirm</label>
                  <input type="password" name="confirmPassword" autoComplete="new-password" value={formData.confirmPassword} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-ink/20 rounded-sm bg-white focus:border-green-700 outline-none" required />
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-800 text-white rounded-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-60"
              >
                {loading ? "Registering…" : "Open account"}
              </motion.button>
            </form>
          </div>

          <p className="text-center text-sm text-ink-soft mt-6">
            Already registered?{" "}
            <Link to="/login" className="text-green-800 font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </motion.div>
      </div>
    </Layout>
  );
};

export default RegisterPage;
