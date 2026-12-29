const Footer = () => {
  return (
    <footer className="bg-green-950 text-white/70 border-t border-white/10 mt-16">
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="font-mono text-xs tracking-wide">
          &copy; {new Date().getFullYear()} QARZ-E-HASNA, INTEREST-FREE FINANCING
        </p>
        <p className="font-mono text-xs tracking-wide text-brass-500">0% INTEREST ON EVERY ENTRY</p>
      </div>
    </footer>
  );
};

export default Footer;
