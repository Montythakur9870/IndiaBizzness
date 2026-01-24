import React from 'react';

const PrivacyPolicy = () => {
  const lastUpdated = "January 22, 2026"; // [cite: 3]

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto bg-white shadow-md rounded-lg overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-[#2F3293] py-10 px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Privacy Policy</h1> {/* [cite: 2] */}
          <p className="text-blue-100 text-sm">Last Updated: {lastUpdated}</p> {/* [cite: 3] */}
        </div>

        <div className="p-8 md:p-12 space-y-10 text-gray-700 leading-relaxed">
          
          {/* Section 1: Introduction */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Our Commitment to Your Business Privacy</h2> {/* [cite: 4] */}
            <p>
              At <span className="font-bold text-blue-600">IndiaBizzness</span>, we understand that your data is your business’s most valuable asset. [cite: 5] 
              This policy outlines how we collect, use, and safeguard the information of our manufacturers, suppliers, and buyers. [cite: 6] 
              We are committed to a secure B2B ecosystem that complies with global standards and Indian digital privacy regulations. [cite: 7]
            </p>
          </section>

          {/* Section 2: Data Collection */}
          <section className="bg-gray-50 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Data We Collect (The "What" and "Why")</h2> {/* [cite: 8] */}
            <ul className="list-disc ml-5 space-y-3">
              <li><strong>Business Profile:</strong> Company name, GST/Udyam details, and office addresses for supplier verification. [cite: 10]</li>
              <li><strong>Contact Details:</strong> Names, job titles, emails, and phone numbers of representatives. [cite: 11]</li>
              <li><strong>Transaction Data:</strong> Buy leads, product inquiries, and RFQs sent through the platform. [cite: 12]</li>
              <li><strong>Technical Data:</strong> IP addresses and device info to prevent fraud and optimize experience. [cite: 13]</li>
            </ul>
          </section>

          {/* Section 3: Usage */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. How We Use Your Information</h2> {/* [cite: 14] */}
            <p className="mb-4 text-gray-600 italic">Your data is used strictly to power your business growth: [cite: 15]</p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-md shadow-sm">
                <h4 className="font-bold text-blue-600 mb-1">Connecting Partners</h4>
                <p className="text-sm text-gray-600">Sharing contact info with relevant trade partners during inquiries. [cite: 16]</p>
              </div>
              <div className="p-4 border rounded-md shadow-sm">
                <h4 className="font-bold text-blue-600 mb-1">Trust & Safety</h4>
                <p className="text-sm text-gray-600">Conducting background checks to verify business authenticity. [cite: 18]</p>
              </div>
            </div>
          </section>

          {/* Section 4: Data Sharing */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Sharing & Disclosure</h2> {/* [cite: 20] */}
            <p className="mb-3 italic text-red-600 font-medium italic">We do not sell your personal data to third-party telemarketers. [cite: 21]</p>
            <p>We only share info with verified trade partners, secure service providers (hosting, payments), and legal authorities when required by law. [cite: 22, 23, 24]</p>
          </section>

          {/* Section 5: User Rights */}
          <section className="bg-blue-50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Your Rights & Control</h2> {/* [cite: 25] */}
            <div className="space-y-4">
              <p><strong>Access & Correction:</strong> Update your profile anytime via your dashboard. [cite: 27]</p>
              <p><strong>Right to be Forgotten:</strong> Request account and data deletion at any time. [cite: 29]</p>
              <p><strong>Opt-Out:</strong> Unsubscribe from marketing emails via the "Unsubscribe" link. [cite: 30]</p>
            </div>
          </section>

          {/* Section 6 & 7: Security & Cookies */}
          <section className="grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Security Measures</h2> {/* [cite: 31] */}
              <p className="text-sm">We use SSL encryption, multi-factor authentication (MFA), and regular audits to protect your trade secrets. [cite: 32]</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Cookies</h2> {/* [cite: 33] */}
              <p className="text-sm">We use cookies to remember preferences and analyze traffic. You can manage this in your browser. [cite: 34, 35]</p>
            </div>
          </section>

          <hr className="my-10" />

          {/* Section 8: Contact */}
          <section className="text-center bg-gray-900 text-white p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">8. Contact Our Grievance Officer</h2> {/* [cite: 36] */}
            <p className="mb-6 text-gray-300">Questions about your data privacy? Reach out to us: [cite: 37]</p>
            <div className="space-y-2 text-sm md:text-base">
              <p><span className="text-blue-400 font-semibold">Email:</span> indiabizzness@gmail.com</p> {/* [cite: 38] */}
              <p><span className="text-blue-400 font-semibold">Contact:</span> +91-9818-327-437 | +91-8750-052-475</p> {/* [cite: 39] */}
              <p className="mt-4 text-gray-400 italic">Address: D-252, 3rd Floor, Sushant Lok-II, Gurugram-122011, India</p> {/* [cite: 40] */}
            </div>
            <div className="mt-6 inline-block bg-blue-600 px-4 py-1 rounded-full text-xs uppercase tracking-wide">
              Response Time: 48 Business Hours {/* [cite: 41] */}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;