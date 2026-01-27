import React, { useMemo, useState } from "react";

const PRIMARY = "#2F3293";

const ShippingandDeliveryPage = () => {
  const [tocOpen, setTocOpen] = useState(false);

  const sections = useMemo(
    () => [
      {
        id: "overview",
        title: "1. Shipping & Delivery Overview",
        body: `Seamless Logistics: Empowering Direct Trade

Connecting India’s best suppliers with global buyers through reliable, seller-managed delivery solutions.

At IndiaBizzness, we facilitate the connection, but the delivery is a commitment between the buyer and the seller. As a dedicated B2B marketplace, we do not provide in-house shipping services. Instead, we empower our verified sellers to manage their own logistics, ensuring that your bulk orders are handled by industry experts who understand the specific needs of your cargo.`,
      },
      {
        id: "how-shipping-works",
        title: "2. How Shipping Works on IndiaBizzness",
        body: 'Use this section to clearly explain the "Seller-Responsible" model to avoid confusion.',
        bullets: [
          "Seller-Managed Logistics: Every supplier on IndiaBizzness is responsible for organizing the transport of goods from their warehouse to your specified location.",
          "Doorstep Delivery: Sellers are encouraged to offer end-to-end shipping solutions, ensuring products reach your factory, warehouse, or office directly.",
          "Negotiable Shipping Terms: Shipping costs and timelines are typically negotiated directly between the buyer and seller during the inquiry stage.",
          "Custom Documentation: For inter-state or international trade, sellers are responsible for providing E-Way bills, invoices, and transit insurance.",
        ],
      },
      {
        id: "buyers-info",
        title: "3. Essential Information for Buyers",
        body: "Ensuring a Smooth Delivery Experience",
        bullets: [
          "Shipping Quotes: Always request a formal shipping quote including freight charges, loading/unloading fees, and estimated transit time before finalizing your payment.",
          "Tracking Your Order: Sellers must share the Consignment Note (LR/GR) or tracking ID after dispatch for real-time monitoring.",
          "Inspection upon Arrival: Inspect the outer packaging for damage before signing the Proof of Delivery (POD).",
        ],
      },
      {
        id: "seller-responsibilities",
        title: "4. Responsibilities of the Seller",
        body: "Our Logistics Standard for Suppliers",
        bullets: [
          "Secure Packaging: Use industry-grade packaging to prevent damage during transit, especially for fragile or heavy machinery.",
          'Accurate Timelines: Provide realistic "Dispatch Time" and "Delivery Time".',
          "Transit Insurance: For high-value bulk shipments, sellers are strongly advised to offer or arrange transit insurance.",
        ],
      },
      {
        id: "faq",
        title: "5. Frequently Asked Questions (Shipping)",
      },
      {
        id: "disclaimer",
        title: "6. Disclaimer & Trust Note",
        body: `Note: While IndiaBizzness does not manage the physical delivery of goods, we monitor seller performance. If a seller consistently fails to meet delivery timelines or provides poor shipping service, their "Verified" status may be revoked.`,
      },
    ],
    []
  );

  const faqs = useMemo(
    () => [
      {
        q: "Does IndiaBizzness provide its own courier?",
        a: "No, IndiaBizzness is a discovery platform. The seller manages all shipping and delivery.",
      },
      {
        q: "Who pays for the shipping costs?",
        a: "This depends on your negotiation (Ex-works, FOB, or CIF). Usually, costs are added to the final invoice.",
      },
      {
        q: "What if my order is delayed?",
        a: "Please contact the seller directly using the contact details on your order summary.",
      },
      {
        q: "Can I arrange my own pickup?",
        a: 'Yes. You can coordinate with the seller for "Self-Pickup" from their warehouse.',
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
            Shipping & Delivery
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Shipping & Delivery
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-white/85">
            Seller-managed logistics for bulk orders, with clear responsibilities
            for buyers and sellers.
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
                  <p className="mt-3 whitespace-pre-line text-sm sm:text-base leading-relaxed text-gray-700">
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

                {s.id === "faq" && (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200">
                    <div className="overflow-x-auto">
                      <table className="min-w-[640px] w-full text-left">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-900">
                              Question
                            </th>
                            <th className="px-4 py-3 text-sm font-semibold text-gray-900">
                              Answer
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white">
                          {faqs.map((f, i) => (
                            <tr key={i} className="border-t border-gray-200">
                              <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                                {f.q}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-700">
                                {f.a}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-3 text-xs text-gray-500 bg-gray-50">
                      Tip: On mobile, swipe horizontally to view the full table.
                    </div>
                  </div>
                )}
              </section>
            ))}

            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-sm sm:text-base text-gray-600 shadow-sm">
              <p>
                Shipping is managed by sellers. Please confirm shipping terms,
                costs and timelines during the inquiry stage.
              </p>
              
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ShippingandDeliveryPage;
