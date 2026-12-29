import PropTypes from "prop-types";

const Logo = ({ className = "w-10 h-10", dark = false }) => (
  <svg className={className} viewBox="0 0 64 64" role="img" aria-label="Qarz-e-Hasna logo">
    <rect x="10" y="8" width="44" height="48" rx="4" fill={dark ? "#f7f0df" : "#173f2c"} />
    <path d="M20 8v48M28 22h16M28 32h16M28 42h10" stroke="#c49a3a" strokeWidth="4" />
    <circle cx="47" cy="47" r="6" fill={dark ? "#173f2c" : "#f7f0df"} stroke="#c49a3a" strokeWidth="3" />
  </svg>
);

Logo.propTypes = {
  className: PropTypes.string,
  dark: PropTypes.bool,
};

export default Logo;
