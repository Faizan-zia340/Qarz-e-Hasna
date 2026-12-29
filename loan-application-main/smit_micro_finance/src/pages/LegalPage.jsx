import { useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";

const pages = {
  privacy: {
    tag: "Privacy policy",
    title: "Your information stays with your application",
    intro: "This page explains what Qarz-e-Hasna collects when you open an account or apply for a loan, and why it is needed.",
    sections: [
      ["What we collect", "When you register, we collect your name, email address and CNIC number. When you apply, we also collect your address, phone number, loan amount, loan purpose and the names and contact details of two guarantors."],
      ["Why we collect it", "Your account details let you sign in and see your applications. Loan and guarantor details let the review team check your application and contact you about its result."],
      ["Who can see it", "You can see your own applications after signing in. Admin users can see applications so they can review, approve or reject them. We do not sell your information."],
      ["Passwords", "Your password is stored in hashed form. It is not stored as plain text and admin users cannot read it."],
      ["Your choices", "Use only information you are allowed to share, including guarantor details. If your details change, update them through your account where the site allows it, or contact the team running this service."],
    ],
  },
  cookies: {
    tag: "Cookies",
    title: "How this site remembers your sign in",
    intro: "This page explains the small pieces of data this site stores in your browser.",
    sections: [
      ["Sign in storage", "After you log in, the site stores a sign in token and basic account details in your browser local storage. This keeps you signed in when you move between pages."],
      ["What it is not used for", "This storage is not used to sell advertising or follow you across other websites."],
      ["Removing it", "Logging out removes your sign in details from the site. You can also clear site data in your browser settings. After that, you will need to log in again."],
      ["If storage is blocked", "If your browser blocks local storage, login and protected pages such as the loan form may not work correctly."],
    ],
  },
};

export default function LegalPage({ type }) {
  const page = pages[type];
  const other = type === "privacy"
    ? { to: "/cookies", label: "Cookies" }
    : { to: "/privacy-policy", label: "Privacy Policy" };
  useEffect(() => {
    document.title = `${page.tag} | Qarz-e-Hasna`;
  }, [page.tag]);
  return (
    <Layout>
      <main className="max-w-3xl mx-auto py-14 px-1">
        <p className="ledger-tag mb-3">{page.tag}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-green-950 leading-tight mb-5">{page.title}</h1>
        <p className="text-ink-soft text-lg leading-relaxed mb-10">{page.intro}</p>
        <div className="space-y-8">
          {page.sections.map(([heading, text]) => (
            <section key={heading}>
              <h2 className="font-display text-2xl font-semibold text-green-950 mb-2">{heading}</h2>
              <p className="text-ink-soft leading-relaxed">{text}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 text-sm text-ink-soft">
          Read the <Link className="font-semibold text-green-800 underline" to={other.to}>{other.label}</Link> page.
        </p>
      </main>
    </Layout>
  );
}
