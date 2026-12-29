// Security helpers with no extra dependencies: headers, CORS allowlist,
// rate limits, bot checks and NoSQL injection guards.

const buckets = new Map();

export function rateLimit({ windowMs, max, key = (req) => req.ip }) {
  return (req, res, next) => {
    const id = `${req.path}:${key(req)}`;
    const now = Date.now();
    const hits = (buckets.get(id) || []).filter((t) => now - t < windowMs);
    if (hits.length >= max) {
      return res.status(429).json({ message: "Too many requests. Please wait and try again." });
    }
    hits.push(now);
    buckets.set(id, hits);
    if (buckets.size > 10000) buckets.clear();
    next();
  };
}

export function securityHeaders(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-site",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  next();
}

const allowedOrigins = (process.env.CORS_ORIGINS ||
  "https://qarz-e-hasna.vercel.app,http://localhost:5173,http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function corsOptions() {
  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  };
}

function hasUnsafeKey(value, depth = 0) {
  if (depth > 6 || value === null || typeof value !== "object") return false;
  for (const [k, v] of Object.entries(value)) {
    if (k.startsWith("$") || k.includes(".") || k === "__proto__" || k === "constructor" || k === "prototype") {
      return true;
    }
    if (hasUnsafeKey(v, depth + 1)) return true;
  }
  return false;
}

export function rejectUnsafeKeys(req, res, next) {
  if (hasUnsafeKey(req.body) || hasUnsafeKey(req.query) || hasUnsafeKey(req.params)) {
    return res.status(400).json({ message: "Invalid request" });
  }
  next();
}

// Honeypot field must stay empty and the form must not be submitted
// faster than a person can fill it. Missing fields are allowed so
// older clients keep working, filled or instant ones are blocked.
export function botCheck(req, res, next) {
  const { website, formStartedAt } = req.body || {};
  if (website) return res.status(400).json({ message: "Invalid request" });
  if (formStartedAt && Date.now() - Number(formStartedAt) < 1500) {
    return res.status(400).json({ message: "Please wait a moment and try again." });
  }
  if (req.body) {
    delete req.body.website;
    delete req.body.formStartedAt;
  }
  next();
}

const DISPOSABLE = new Set([
  "mailinator.com", "tempmail.com", "temp-mail.org", "guerrillamail.com",
  "10minutemail.com", "throwawaymail.com", "yopmail.com", "sharklasers.com",
  "getnada.com", "maildrop.cc", "fakeinbox.com", "trashmail.com",
  "dispostable.com", "mintemail.com", "mohmal.com", "emailondeck.com",
]);

export function isDisposableEmail(email) {
  const domain = String(email || "").toLowerCase().split("@")[1];
  return DISPOSABLE.has(domain);
}

export function cleanString(value, max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
