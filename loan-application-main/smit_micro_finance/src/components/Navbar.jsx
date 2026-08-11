import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-green-950 text-paper-light border-b-4 border-brass-500">
      <div className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="w-9 h-9 rounded-full border-2 border-brass-500 grid place-items-center text-brass-500 font-display font-semibold text-sm group-hover:bg-brass-500 group-hover:text-green-950 transition-colors">
            QH
          </span>
          <span className="font-display text-xl sm:text-2xl font-semibold text-[#f8f5ec]">
            Qarz-e-Hasna
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
          <Link
            to="/loan-application"
            className="px-4 py-2 bg-brass-500 text-green-950 font-semibold rounded-sm hover:bg-brass-600 transition-colors"
          >
            Apply for a loan
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/my-applications"
                className="px-4 py-2 text-[#f8f5ec] border border-white/20 rounded-sm hover:border-brass-500 hover:text-brass-500 transition-colors"
              >
                My applications
              </Link>
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className="px-4 py-2 text-[#f8f5ec] border border-white/20 rounded-sm hover:border-brass-500 hover:text-brass-500 transition-colors"
                >
                  Admin
                </Link>
              )}
              <span className="px-2 font-mono text-xs text-white/75 hidden sm:inline">
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-[#f8f5ec] border border-white/20 rounded-sm hover:border-brick-600 hover:text-brick-100 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="px-4 py-2 text-[#f8f5ec] border border-white/20 rounded-sm hover:border-brass-500 hover:text-brass-500 transition-colors"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="px-4 py-2 text-[#f8f5ec] border border-white/20 rounded-sm hover:border-brass-500 hover:text-brass-500 transition-colors"
              >
                Log in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;