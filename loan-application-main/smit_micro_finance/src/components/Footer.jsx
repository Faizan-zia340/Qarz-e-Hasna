import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-green-950 text-white/70 border-t border-white/10 mt-16">
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-mono text-xs tracking-wide text-center sm:text-left">
          &copy; {new Date().getFullYear()} QARZ-E-HASNA, INTEREST-FREE FINANCING
        </p>
        <nav className="flex items-center gap-5 text-xs font-semibold">
          <Link className="hover:text-white" to="/privacy-policy">Privacy Policy</Link>
          <Link className="hover:text-white" to="/cookies">Cookies</Link>
          <Link className="hover:text-white" to="/terms">Terms</Link>
        </nav>
        <p className="font-mono text-xs tracking-wide text-brass-500">0% INTEREST ON EVERY ENTRY</p>
      </div>
    </footer>
  );
};

export default Footer;
