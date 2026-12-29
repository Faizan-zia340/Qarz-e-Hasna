import { useEffect } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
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
  terms: {
    tag: "Terms of use",
    title: "The terms behind every Qarz-e-Hasna loan",
    intro: "These terms explain how accounts, loan applications and repayments work on this site. Please read them before you apply.",
    sections: [
      ["Who can apply", "You need an account with your own name, email address and CNIC to apply. Give correct details for yourself and your two guarantors, and only share guarantor details with their permission."],
      ["Interest-free loans", "Qarz-e-Hasna loans carry no interest. The amount you repay is the amount approved for you, paid back in monthly instalments over the term agreed for your loan."],
      ["Approval is not guaranteed", "Submitting an application does not guarantee approval. The review team checks each application and can approve or decline it. Your dashboard shows the current status of your applications."],
      ["Repayments", "Pay each instalment by its due date through the office running this service. After payment is received, the office records it and it appears in your repayment history with your remaining balance and next due date."],
      ["Your account", "Keep your password private. Activity under your account is treated as yours. Your dashboard shows only your own applications, and your CNIC is shown in masked form."],
      ["Fair use", "Do not submit false information, apply in someone else's name, or try to access another person's account or applications. Accounts that misuse the service can be closed and applications declined."],
      ["Changes", "These terms can be updated as the service changes. The version on this page is the one that applies when you use the site."],
    ],
  },
};

export default function LegalPage({ type }) {
  const page = pages[type];
  const others = [
    { to: "/privacy-policy", label: "Privacy Policy", key: "privacy" },
    { to: "/cookies", label: "Cookies", key: "cookies" },
    { to: "/terms", label: "Terms of Use", key: "terms" },
  ].filter((l) => l.key !== type);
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
          Also read: {others.map((l, i) => (
            <span key={l.key}>{i > 0 && " · "}<Link className="font-semibold text-green-800 underline" to={l.to}>{l.label}</Link></span>
          ))}
        </p>
      </main>
    </Layout>
  );
}

LegalPage.propTypes = { type: PropTypes.oneOf(["privacy", "cookies", "terms"]).isRequired };
