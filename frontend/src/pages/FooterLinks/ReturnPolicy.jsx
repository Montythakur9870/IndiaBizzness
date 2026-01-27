import React, { useMemo, useState } from "react";

const PRIMARY = "#2F3293";

const ReturnandRefundPolicy = () => {
  const [tocOpen, setTocOpen] = useState(false);

  const sections = useMemo(
    () => [
      {
        id: "intro",
        title: "1. Hassle-Free Returns & Transparent Refunds",
        body: `Building trust in every transaction. At IndiaBizzness, we stand by the quality of the trade connections we facilitate.

We understand that in the world of B2B trade, precision is everything. Whether you are a buyer sourcing raw materials or a manufacturer shipping across India, our Return & Refund Policy is designed to protect your interests. We follow a fair, structured process to resolve disputes and ensure that every business on our platform can trade with peace of mind.`,
      },
      {
        id: "categories",
        title: "2. Policy Categories (Scannable Sections)",
        blocks: [
          {
            heading: "Return Window",
            bullets: [
              "Standard Products: Must be reported within 7 business days of delivery.",
              "Industrial Machinery / Heavy Equipment: Must be reported within 15 business days to allow for installation and testing.",
            ],
          },
          {
            heading: "Non-Returnable Items",
            body:
              "To maintain hygiene and safety standards, the following are generally non-returnable:",
            bullets: [
              "Customized or personalized business merchandise.",
              "Perishable goods and chemicals with broken seals.",
              '"Final Sale" or clearance inventory.',
            ],
          },
        ],
      },
      {
        id: "refund-process",
        title: "3. The Refund Process",
        body: "How Your Money is Protected",
        bullets: [
          "Approval: Verification of the claim (including photos/videos of defects) within 48 hours.",
          "Method: Refunds are issued to the original payment method or provided as IndiaBizzness Trade Credit for your next purchase.",
          "Timeline: Most refunds reflect in your account within 7–10 working days after the returned goods reach the supplier’s warehouse.",
        ],
      },
      {
        id: "cancellation",
        title: "4. Cancellation Policy",
        bullets: [
          "Before Dispatch: Orders can be cancelled for a full refund if the seller has not yet initiated shipping.",
          "After Dispatch: Cancellations post-shipping may incur a nominal restocking fee or deduction of two-way shipping costs, depending on the seller’s specific terms.",
        ],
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
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-white" />
            Return & Refund Policy
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Return & Refund Policy
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-white/85">
            A fair, structured process designed to protect your interests and
            resolve disputes with clarity.
          </p>

          {/* Mobile TOC */}
          <div className="mt-6 lg:hidden">
            <button
              onClick={() => setTocOpen((v) => !v)}
              className="w-full rounded-xl bg-white px-4 py-3 text-left text-sm font-semibold shadow-sm"
              style={{ color: PRIMARY }}
            >
              {tocOpen ? "Hide Sections ▲" : "Jump to Section ▼"}
            </button>

            {tocOpen && (
              <div className="mt-3 rounded-xl border bg-white p-3 shadow-sm">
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
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          {/* Desktop TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-gray-900">
                On this page
              </h2>
              <nav className="mt-4 space-y-2">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => scrollToSection(s.id)}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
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
                className="rounded-2xl border bg-white p-6 shadow-sm"
              >
                <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>
                  {s.title}
                </h2>

                {s.body && (
                  <p className="mt-3 whitespace-pre-line text-gray-700">
                    {s.body}
                  </p>
                )}

                {s.bullets && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-700">
                    {s.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}

                {s.blocks && (
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {s.blocks.map((blk, i) => (
                      <div
                        key={i}
                        className="rounded-xl border bg-gray-50 p-4"
                      >
                        <p className="font-semibold">{blk.heading}</p>
                        {blk.body && (
                          <p className="mt-2 text-sm text-gray-700">
                            {blk.body}
                          </p>
                        )}
                        {blk.bullets && (
                          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
                            {blk.bullets.map((x, j) => (
                              <li key={j}>{x}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}

            <div className="rounded-2xl border bg-white p-6 text-gray-600 shadow-sm">
              This policy helps ensure transparent and fair resolutions for B2B
              transactions on IndiaBizzness.
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ReturnandRefundPolicy;
