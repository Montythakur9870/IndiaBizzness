import React, { useMemo, useState } from "react";

const PRIMARY = "#2F3293";

const PrivacyPolicyPage = () => {
  const [tocOpen, setTocOpen] = useState(false);

  const sections = useMemo(
    () => [
      {
        id: "commitment",
        title: "1. Our Commitment to Your Business Privacy",
        body: `At IndiaBizzness, we understand that your data is your business’s most valuable asset. This Privacy Policy outlines how we collect, use, and safeguard the information of our manufacturers, suppliers, and buyers. We are committed to maintaining a secure B2B ecosystem that complies with global data protection standards and the latest Indian digital privacy regulations.`,
      },
      {
        id: "data-we-collect",
        title: '2. Data We Collect (The "What" and "Why")',
        body: "To facilitate seamless trade, we collect specific categories of data:",
        bullets: [
          "Business Profile Information: Company name, GST/Udyam details, trade licenses, and office addresses to ensure supplier verification.",
          "Contact Details: Names, job titles, work emails, and phone numbers of authorized business representatives.",
          "Transaction & Inquiry Data: Details of buy leads, product inquiries, and RFQs (Request for Quotations) sent through our platform.",
          "Technical Data: IP addresses, browser types, and device information used to optimize your user experience and prevent fraudulent activity.",
        ],
      },
      {
        id: "how-we-use",
        title: "3. How We Use Your Information",
        body: "Your data is used strictly to power your business growth:",
        bullets: [
          "Connecting Buyers & Sellers: To share your business contact information with relevant trade partners when an inquiry is made.",
          "Platform Personalization: To recommend products or suppliers based on your previous search intent and industry interests.",
          "Trust & Safety: To conduct background checks and verify the authenticity of businesses listed on IndiaBizzness.com.",
          "Communication: To send trade alerts, newsletter updates, and critical account notifications.",
        ],
      },
      {
        id: "sharing",
        title: "4. Data Sharing & Third-Party Disclosure",
        body: "We do not sell your personal data to third-party telemarketers. We only share information with:",
        bullets: [
          "Verified Trade Partners: When you explicitly request to contact a supplier or buyer.",
          "Service Providers: Secure partners who assist with cloud hosting, payment processing, and SMS/Email notifications.",
          "Legal Authorities: Only when required by law to prevent financial crimes or protect our community’s safety.",
        ],
      },
      {
        id: "rights",
        title: "5. Your Rights & Control (Your Data, Your Choice)",
        body: "As an IndiaBizzness user, you have full control over your digital footprint:",
        bullets: [
          "Access & Correction: You can update your business profile and contact details anytime via your dashboard.",
          "Data Portability: You may request a copy of the data we hold about your business.",
          "The Right to be Forgotten: You can request the deletion of your account and associated data, subject to legal record-keeping requirements.",
          'Opt-Out: You can unsubscribe from marketing emails at any time by clicking the "Unsubscribe" link in our footers.',
        ],
      },
      {
        id: "security",
        title: "6. Security Measures",
        body: "We employ enterprise-grade security protocols, including SSL encryption, multi-factor authentication (MFA) for account logins, and regular security audits to protect your trade secrets and sensitive information.",
      },
      {
        id: "cookies",
        title: "7. Cookies & Tracking Technologies",
        body: "We use cookies to remember your preferences and analyze site traffic. You can manage your cookie settings through your browser, though this may affect some features of the marketplace.",
      },
      {
        id: "contact",
        title: "8. Contact Our Grievance Officer",
        body: "If you have questions regarding this policy or your data privacy, please contact to us:",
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
      {/* Top Header */}
      <div
        className="w-full"
        style={{
          background: `linear-gradient(135deg, ${PRIMARY} 0%, #1f226a 100%)`,
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-white" />
            Privacy Policy
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-2 text-white/80 text-sm sm:text-base">
            Last Updated: <span className="font-semibold">January 22, 2026</span>
          </p>

          <p className="mt-5 max-w-3xl text-sm sm:text-base leading-relaxed text-white/85">
            This policy explains how IndiaBizzness collects, uses, and protects
            your business information on our B2B platform.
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

      {/* Content */}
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

          {/* Main article */}
          <main className="space-y-6">
            {/* Info card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Need help regarding privacy?
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Contact our grievance officer for privacy-related queries.
                  </p>
                </div>
                <button
                  onClick={() => scrollToSection("contact")}
                  className="inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white sm:w-auto"
                  style={{ backgroundColor: PRIMARY }}
                >
                  Contact details
                </button>
              </div>
            </div>

            {/* Sections */}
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

                {s.id === "contact" && (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Email
                      </p>
                      <a
                        className="mt-1 block font-semibold break-all"
                        style={{ color: PRIMARY }}
                        href="mailto:indiabizzness@gmail.com"
                      >
                        indiabizzness@gmail.com
                      </a>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Contact
                      </p>
                      <p className="mt-1 font-semibold text-gray-900">
                        +91 - 9818-327-437
                      </p>
                      <p className="font-semibold text-gray-900">
                        +91 - 8750-052-475
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Address
                      </p>
                      <p className="mt-1 text-sm sm:text-base font-medium text-gray-900">
                        Regd. & Administrative Office: D-252, 3rd Floor,
                        Sushant Lok-II, Gurugram- 122011 (Haryana) India
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Response Time
                      </p>
                      <p className="mt-1 text-sm sm:text-base text-gray-700">
                        We aim to address all privacy-related queries within{" "}
                        <span className="font-semibold text-gray-900">
                          48 business hours
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Footer note */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-sm sm:text-base text-gray-600 shadow-sm">
              <p>
                By using IndiaBizzness, you acknowledge that you have read and
                understood this Privacy Policy.
              </p>           
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
