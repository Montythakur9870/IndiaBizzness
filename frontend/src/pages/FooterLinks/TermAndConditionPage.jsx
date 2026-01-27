import React, { useMemo, useState } from "react";

const PRIMARY = "#2F3293";

const TermsAndConditionsPage = () => {
  const [tocOpen, setTocOpen] = useState(false);

  const sections = useMemo(
    () => [
      {
        id: "acceptance",
        title: "1. Acceptance of Terms",
        body: `By registering an account or using our services, you confirm that you are a business entity or an authorized representative of a business, at least 18 years of age, and capable of entering into legally binding contracts under the Information Technology Act, 2000 and other applicable Indian laws.`,
      },
      {
        id: "marketplace",
        title: "2. Marketplace Role & Scope",
        bullets: [
          "Facilitator Only: IndiaBizzness acts as a bridge between buyers and sellers. We do not own, sell, or take responsibility for the products listed by third-party suppliers.",
          "Independent Contracts: Any transaction or agreement made between users is strictly between the Buyer and the Seller. IndiaBizzness is not a party to these contracts.",
        ],
      },
      {
        id: "user-conduct",
        title: "3. User Obligations & Conduct",
        body: "To maintain a high-trust environment, all users agree to:",
        bullets: [
          "Provide Accurate Data: All business listings, GST details, and contact information must be truthful and updated.",
          "Prohibited Activities: Users shall not upload infringing, defamatory, or illegal content. Automated bots or scraping trade leads are strictly prohibited.",
          "Verification: While we offer verification badges, users should perform independent due diligence before high-value transactions.",
        ],
      },
      {
        id: "ip",
        title: "4. Intellectual Property Rights",
        bullets: [
          "Our Content: All website design, logos, text, and proprietary software are the exclusive property of IndiaBizzness.",
          "User Content: By posting listings, you grant us a non-exclusive, royalty-free license to display and promote your products on our platform.",
        ],
      },
      {
        id: "liability",
        title: "5. Limitation of Liability",
        body: "IndiaBizzness shall not be liable for any indirect, incidental, or consequential damages arising from:",
        bullets: [
          "Inaccuracies or misrepresentations in third-party listings.",
          "Disputes related to product quality, pricing, or delivery.",
          "Temporary downtime, maintenance, or technical issues of the platform.",
        ],
      },
      {
        id: "termination",
        title: "6. Termination of Service",
        body: `We reserve the right to suspend or terminate any account that violates these terms, engages in fraudulent activity, or harms the integrity of our marketplace, without prior notice.`,
      },
      {
        id: "law",
        title: "7. Governing Law & Dispute Resolution",
        body: `These Terms & Conditions are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in New Delhi, India.`,
      },
    ],
    []
  );

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setTocOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="w-full"
        style={{
          background: `linear-gradient(135deg, ${PRIMARY} 0%, #1f226a 100%)`,
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-white" />
            Legal Information
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Terms & Conditions
          </h1>

          <p className="mt-2 text-white/80 text-sm sm:text-base">
            Effective Date: <span className="font-semibold">January 22, 2026</span>
          </p>

          <p className="mt-4 max-w-3xl text-white/85 text-sm sm:text-base leading-relaxed">
            Please read these Terms & Conditions carefully before using
            www.indiabizzness.com. By accessing our platform, you agree to be
            bound by these terms.
          </p>

          {/* Mobile TOC Button */}
          <div className="mt-6 lg:hidden">
            <button
              onClick={() => setTocOpen((v) => !v)}
              className="w-full rounded-xl bg-white px-4 py-3 text-left text-sm font-semibold shadow-sm"
              style={{ color: PRIMARY }}
            >
              {tocOpen ? "Hide Sections ▲" : "Jump to Section ▼"}
            </button>

            {tocOpen && (
              <div className="mt-3 rounded-xl border border-white/20 bg-white/95 p-3 shadow-sm">
                <div className="space-y-1">
                  {sections.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => scrollToSection(s.id)}
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-gray-800 hover:bg-gray-50"
                    >
                      {s.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          {/* Desktop TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  On this page
                </h2>
                <span
                  className="rounded-full px-2 py-1 text-xs font-semibold"
                  style={{ backgroundColor: `${PRIMARY}15`, color: PRIMARY }}
                >
                  IndiaBizzness
                </span>
              </div>

              <nav className="mt-4 space-y-2">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => scrollToSection(s.id)}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  >
                    {s.title}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Main */}
          <main className="space-y-6">
            {sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm"
              >
                <h2
                  className="text-lg sm:text-xl font-bold"
                  style={{ color: PRIMARY }}
                >
                  {s.title}
                </h2>

                {s.body && (
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-gray-700">
                    {s.body}
                  </p>
                )}

                {Array.isArray(s.bullets) && s.bullets.length > 0 && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm sm:text-base text-gray-700">
                    {s.bullets.map((b, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Footer Note */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-sm sm:text-base text-gray-600 shadow-sm">
              <p>
                By continuing to use IndiaBizzness, you acknowledge that you have
                read, understood, and agreed to these Terms & Conditions.
              </p>
              
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditionsPage;
