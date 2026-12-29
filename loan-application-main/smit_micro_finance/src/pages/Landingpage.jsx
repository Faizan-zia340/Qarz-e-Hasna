import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "../components/Layout";
import QuranVerses from "../components/QuranVerses";

const categories = [
  {
    title: "Wedding Loans",
    subcategories: "Valima,Furniture,Valima Food,Jahez",
    limit: "PKR 5 Lakh",
    timeperiod: "3",
  },
  {
    title: "Home Construction Loans",
    limit: "PKR 10 Lakh",
    timeperiod: "5",
  },
  {
    title: "Business Startup Loans",
    subcategories: "Buy Stall,Advance Rent for Shop,Shop Assets,Shop Machinery",
    limit: "PKR 10 Lakh",
    timeperiod: "5",
  },
  {
    title: "Education Loans",
    subcategories: "University Fees,Child Fees Loan",
    limit: "Based on requirement",
    timeperiod: "4",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const LandingPage = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [monthlyPayment, setMonthlyPayment] = useState(null);

  const handleCategoryClick = (category) => {
    setSelectedCategory({ ...category, selectedSub: null, customAmount: "" });
    setMonthlyPayment(null);
  };

  const calculatePayment = (e) => {
    e.preventDefault();

    let amount;
    if (selectedCategory.title === "Education Loans") {
      amount = Number(selectedCategory.customAmount);
    } else {
      amount = Number.parseFloat(selectedCategory.limit.replace(/[^0-9]/g, "")) * 100000;
    }

    const termInMonths = Number(selectedCategory.timeperiod) * 12;

    if (amount && termInMonths) {
      const monthly = amount / termInMonths;
      setMonthlyPayment(monthly.toFixed(2));
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center pb-14">
        <div>
          <motion.div
            initial="hidden"
            animate="show"
            custom={0}
            variants={fadeUp}
            className="inline-flex items-center gap-2 bg-green-50 border border-green-800/15 rounded-full pl-2 pr-4 py-1.5 mb-6"
          >
            <span className="w-6 h-6 rounded-full bg-brass-500 grid place-items-center text-green-950 text-xs font-bold">
              ✓
            </span>
            <span className="text-sm font-medium text-green-800">0% interest, always</span>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            custom={1}
            variants={fadeUp}
            className="font-display font-semibold text-4xl sm:text-6xl leading-[1.05] text-green-950 mb-6"
          >
            Borrow with dignity.
            <br />
            Repay without interest.
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            custom={2}
            variants={fadeUp}
            className="text-ink-soft text-base sm:text-lg max-w-lg mb-8 leading-relaxed"
          >
            Whether it&rsquo;s a wedding, a new roof, a shop, or a semester&rsquo;s fees, every
            application here is opened on the same interest-free terms.
          </motion.p>

          <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp} className="flex flex-wrap gap-4">
            <Link
              to="/loan-application"
              className="bg-green-800 hover:bg-green-700 text-white font-semibold py-3 px-7 rounded-sm transition-colors hover:shadow-lg hover:-translate-y-0.5 duration-200"
            >
              Open an application
            </Link>
            <a
              href="#ledger"
              className="py-3 px-7 rounded-sm border border-green-800 text-green-800 hover:bg-green-50 font-semibold transition-all hover:-translate-y-0.5 duration-200"
            >
              View loan ledger
            </a>
          </motion.div>
        </div>

        {/* Passbook stub visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, rotate: 3 }}
          animate={{ opacity: 1, scale: 1, rotate: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ rotate: 0, scale: 1.02 }}
          className="ticket rounded-sm shadow-md p-6 sm:p-8"
        >
          <p className="ledger-tag mb-1">Example entry</p>
          <h3 className="font-display text-2xl text-green-950 mb-4">Business Startup Loan</h3>
          <dl className="font-mono text-sm space-y-2 text-ink-soft">
            <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
              <dt>Principal</dt>
              <dd className="text-ink font-medium">PKR 10,00,000</dd>
            </div>
            <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
              <dt>Term</dt>
              <dd className="text-ink font-medium">5 years</dd>
            </div>
            <div className="flex justify-between border-b border-dashed border-ink/20 pb-2">
              <dt>Interest rate</dt>
              <dd className="text-green-700 font-medium">0.00%</dd>
            </div>
            <div className="flex justify-between pt-1">
              <dt>Monthly instalment</dt>
              <dd className="text-ink font-medium">PKR 16,667</dd>
            </div>
          </dl>
        </motion.div>
      </section>

      {/* Quranic verses on riba, rotating, with audio */}
      <QuranVerses />

      {/* Loan categories, the ledger */}
      <section id="ledger" className="scroll-mt-24">
        <div className="flex items-baseline justify-between mb-8 border-b-2 border-green-950/10 pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-green-950">
            The loan ledger
          </h2>
          <p className="ledger-tag hidden sm:block">Select an entry to estimate</p>
        </div>

        <div className="divide-y divide-green-950/10 border-t border-b border-green-950/10">
          {categories.map((category, i) => (
            <motion.button
              key={category.title}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick(category)}
              className="w-full text-left grid grid-cols-1 sm:grid-cols-[1.5fr_1fr_1fr_auto] gap-2 sm:gap-6 items-center py-5 px-2 hover:bg-green-50 active:bg-green-100 transition-colors group"
            >
              <div>
                <h4 className="font-display text-lg font-semibold text-green-950">{category.title}</h4>
                {category.subcategories && (
                  <p className="text-sm text-ink-soft mt-1">{category.subcategories.split(",").join(" · ")}</p>
                )}
              </div>
              <div>
                <p className="ledger-tag mb-0.5">Maximum</p>
                <p className="font-mono text-sm text-ink">{category.limit}</p>
              </div>
              <div>
                <p className="ledger-tag mb-0.5">Term</p>
                <p className="font-mono text-sm text-ink">{category.timeperiod} years</p>
              </div>
              <span className="justify-self-start sm:justify-self-end text-green-700 font-semibold text-sm group-hover:translate-x-1 transition-transform">
                Estimate &rarr;
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Modal Form */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-green-950/60 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedCategory(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-paper-light rounded-sm p-6 sm:p-8 w-full max-w-md relative border border-ink/10 shadow-xl"
            >
              <button
                className="absolute top-4 right-4 text-ink-soft hover:text-ink font-bold text-xl leading-none transition-colors"
                onClick={() => setSelectedCategory(null)}
                aria-label="Close"
              >
                &times;
              </button>
              <p className="ledger-tag mb-1">Estimator</p>
              <h3 className="font-display text-2xl font-semibold text-green-950 mb-5">{selectedCategory.title}</h3>
              <form onSubmit={calculatePayment} className="space-y-4">
                {selectedCategory.subcategories && (
                  <div>
                    <label className="block text-sm font-semibold mb-1">Select subcategory</label>
                    <div className="flex flex-col gap-2 max-h-40 overflow-y-auto border border-ink/15 rounded-sm p-3 bg-white">
                      {selectedCategory.subcategories.split(",").map((sub, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            name="subcategory"
                            value={sub.trim()}
                            onChange={(e) =>
                              setSelectedCategory((prev) => ({ ...prev, selectedSub: e.target.value }))
                            }
                          />
                          {sub.trim()}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCategory.title === "Education Loans" ? (
                  <div>
                    <label className="block text-sm font-semibold mb-1">Loan amount (PKR)</label>
                    <input
                      type="number"
                      placeholder="Enter required amount"
                      className="w-full border border-ink/20 rounded-sm p-2 bg-white"
                      onChange={(e) =>
                        setSelectedCategory((prev) => ({ ...prev, customAmount: e.target.value }))
                      }
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-semibold mb-1">Loan amount</label>
                    <input type="text" value={selectedCategory.limit} readOnly className="w-full border border-ink/20 rounded-sm p-2 bg-green-50 font-mono text-sm" />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold mb-1">Loan term</label>
                  <input type="text" value={`${selectedCategory.timeperiod} years`} readOnly className="w-full border border-ink/20 rounded-sm p-2 bg-green-50 font-mono text-sm" />
                </div>

                <button
                  type="submit"
                  disabled={
                    (selectedCategory.subcategories && !selectedCategory.selectedSub) ||
                    (selectedCategory.title === "Education Loans" && !selectedCategory.customAmount)
                  }
                  className="w-full py-2.5 rounded-sm text-white font-semibold bg-green-800 hover:bg-green-700 disabled:bg-ink/20 disabled:cursor-not-allowed transition-colors"
                >
                  Calculate instalment
                </button>
              </form>

              <AnimatePresence>
                {monthlyPayment && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <div className="mt-4 p-4 bg-green-50 rounded-sm border border-green-800/20">
                      <p className="ledger-tag mb-1">Estimated monthly instalment</p>
                      <p className="font-mono text-xl text-green-800 font-semibold">PKR {monthlyPayment}</p>
                    </div>
                    <Link
                      to="/loan-application"
                      className="mt-3 block text-center bg-brass-500 hover:bg-brass-600 text-green-950 font-semibold py-2.5 px-4 rounded-sm transition-colors"
                    >
                      Continue to application
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          ["Open an account", "Register with your name, email and CNIC. Your applications stay in your own ledger."],
          ["Submit the application", "Pick a category, add the amount and term, and give two guarantors."],
          ["Visit the office", "You get a token slip with your appointment. Bring it to the microfinance office."],
        ].map(([title, text], i) => (
          <div key={title} className="ticket rounded-sm p-5">
            <p className="ledger-tag mb-2">Step {i + 1}</p>
            <h3 className="font-display text-lg font-semibold text-green-950 mb-2">{title}</h3>
            <p className="text-sm text-ink-soft leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-green-950 mb-5">Common questions</h2>
        <div className="divide-y divide-green-950/10 border-t border-b border-green-950/10">
          {[
            ["Is there really no interest?", "Yes. You repay the amount you borrowed, split over the term. Nothing is added on top."],
            ["What do I need to apply?", "An account, your address and phone number, and two guarantors with their CNIC details."],
            ["How do I know my application status?", "Log in and open My applications. Each entry shows whether it is under review, approved or not approved."],
          ].map(([q, a]) => (
            <details key={q} className="py-4 group">
              <summary className="font-semibold text-green-950 cursor-pointer list-none flex justify-between gap-4">
                {q}<span className="text-brass-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-sm text-ink-soft mt-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default LandingPage;
