import { readFileSync } from "fs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const index = read("../index.js");
const auth = read("../routers/Auth.mjs");
const loans = read("../routers/loans.js");
const security = read("../middleware/security.js");
const view = read("../utils/loanView.js");
const checks = [
  ["cors allowlist", index.includes("corsOptions()") && !index.includes("cors()")],
  ["body size limit", index.includes('limit: "32kb"')],
  ["security headers", index.includes("securityHeaders")],
  ["global rate limit", index.includes("max: 300")],
  ["no error leak", !index.includes("error: err.message") && !auth.includes("error: error.message") && !loans.includes("error: error.message")],
  ["register rate limit", auth.includes("max: 5")],
  ["login rate limit", auth.includes("max: 10")],
  ["disposable email block", auth.includes("isDisposableEmail")],
  ["password 8 plus", auth.includes("min: 8")],
  ["role never from body", !auth.includes("role: req.body") && !auth.includes("req.body.role")],
  ["loan rate limit per user", loans.includes("req.user.id") && loans.includes("max: 5")],
  ["category whitelist", loans.includes("CATEGORIES[category]")],
  ["amount bound", loans.includes("1000000")],
  ["object id check", loans.includes("isValidObjectId")],
  ["nosql key guard", security.includes("startsWith(\"$\")")],
  ["honeypot", security.includes("website")],
  ["health degraded 503", index.includes("503")],
  ["own loan only", loans.includes("canViewLoan(loan, req.user)")],
  ["repayment admin only", loans.includes('"/:id/repayments", requireAuth, requireAdmin')],
  ["cnic masked", view.includes("maskCnic") && auth.includes("maskCnic(user.cnic)")],
  ["profile route auth", auth.includes('"/me", requireAuth')],
];
let fail = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) fail++;
}
process.exit(fail ? 1 : 0);
