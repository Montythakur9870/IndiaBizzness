import React, { useMemo } from "react";

const PRIMARY = "#2F3293";

const AdvertiseWithUsPage = () => {
  const solutions = useMemo(
    () => [
      {
        title: "Sponsored Search Results",
        bestFor: "Immediate visibility and beating competitors.",
        desc: "Appear at the very top when buyers search for specific keywords in your category.",
      },
      {
        title: "Premium Brand Showcasing",
        bestFor: "Launching new products or building brand recall.",
        desc: "A dedicated banner on the homepage or high-traffic category pages.",
      },
      {
        title: "Direct Trade Alerts & Newsletters",
        bestFor: "Targeted lead generation and bulk order inquiries.",
        desc: 'Feature your business in our weekly "Trade Opportunity" emails sent to 50,000+ verified buyers.',
      },
      {
        title: "Global Export Booster",
        bestFor: "Businesses looking to enter global markets.",
        desc: 'Specialized SEO-optimized landing pages that help you rank for international trade queries (e.g., "Textile exporters in India").',
      },
    ],
    []
  );

  const valuePoints = useMemo(
    () => [
      {
        title: "Targeted Reach",
        desc: "Get your products in front of high-intent visitors searching for industrial supplies, consumer goods, and raw materials.",
      },
      {
        title: "Decision-Maker Access",
        desc: "Reach CEOs, Procurement Managers, and MSME owners ready to close deals.",
      },
      {
        title: "Industry Authority",
        desc: "Align your brand with a trusted name in Indian trade.",
      },
      {
        title: "Measurable ROI",
        desc: "Track clicks, inquiries, and impressions through a transparent advertiser dashboard.",
      },
    ],
    []
  );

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
            Advertise With Us
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Scale Your Business with India’s Fastest Growing B2B Marketplace
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-white/85">
            Connect with high-intent buyers, manufacturers, and exporters. Turn
            your digital presence into a lead-generating powerhouse.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="#solutions"
              className="inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-white sm:w-auto"
              style={{ backgroundColor: PRIMARY }}
            >
              View Advertising Solutions
            </a>
            <a
              href="#contact"
              className="inline-flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-900 sm:w-auto"
            >
              Talk to Sales
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
        {/* Value props */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold" style={{ color: PRIMARY }}>
            Why Advertise with IndiaBizzness?
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {valuePoints.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <p className="text-sm font-semibold text-gray-900">{p.title}</p>
                <p className="mt-1 text-sm text-gray-700 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Solutions */}
        <section
          id="solutions"
          className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="text-lg sm:text-xl font-bold"
                style={{ color: PRIMARY }}
              >
                Our Advertising Solutions
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Choose what fits your growth goals.
              </p>
            </div>
            <span
              className="inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: `${PRIMARY}15`, color: PRIMARY }}
            >
              4 options available
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {solutions.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-gray-900">{s.title}</h3>
                <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                  {s.desc}
                </p>

                <div className="mt-4 rounded-xl bg-gray-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Best for
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {s.bestFor}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section
          id="contact"
          className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                className="text-lg sm:text-xl font-bold"
                style={{ color: PRIMARY }}
              >
                Ready to Advertise?
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Share your category and budget—our team will recommend the best plan.
              </p>
            </div>

            <a
              href="mailto:indiabizzness@gmail.com"
              className="inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-white sm:w-auto"
              style={{ backgroundColor: PRIMARY }}
            >
              Email Sales Team
            </a>
          </div>
        </section>

        {/* Footer note */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-sm text-gray-600 shadow-sm">
         
        </div>
      </div>
    </div>
  );
};

export default AdvertiseWithUsPage;
