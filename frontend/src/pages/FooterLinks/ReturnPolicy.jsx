import React from 'react';

const ReturnRefundPolicy = () => {
  const lastUpdated = "January 22, 2026";

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-gray-700">
      <div className="max-w-7xl mx-auto bg-white shadow-md rounded-lg overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-[#2F3293] py-10 px-6 text-center text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Return & Refund Policy</h1>
          <p className="text-blue-100 italic">Building trust in every transaction</p>
        </div>

        <div className="p-8 md:p-12 space-y-10">
          
          {/* Section 1: Introduction */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 border-b-2 border-blue-100 pb-2">
              1. Hassle-Free Returns & Transparent Refunds [cite: 3]
            </h2>
            <p className="mb-4">
              At <span className="font-bold text-blue-600">IndiaBizzness</span>, we stand by the quality of the trade connections we facilitate. [cite: 4] 
              We understand that in the world of B2B trade, precision is everything. [cite: 5] 
              Whether you are a buyer sourcing raw materials or a manufacturer shipping across India, our Return and Refund Policy is designed to protect your interests. [cite: 6]
            </p>
            <p className="bg-blue-50 p-4 rounded-md border-l-4 border-blue-500 italic">
              We follow a fair, structured process to resolve disputes and ensure that every business on our platform can trade with peace of mind. [cite: 7]
            </p>
          </section>

          {/* Section 2: Policy Categories */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">2. Policy Categories [cite: 8]</h2>
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Return Window */}
              <div className="border border-gray-200 p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-[#2F3293] mb-4">Return Window [cite: 9]</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span><strong>Standard Products:</strong> Must be reported within <strong>7 business days</strong> of delivery. [cite: 10]</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span><strong>Industrial Machinery/Heavy Equipment:</strong> Must be reported within <strong>15 business days</strong> to allow for installation and testing. [cite: 11]</span>
                  </li>
                </ul>
              </div>

              {/* Non-Returnable Items */}
              <div className="border border-gray-200 p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-red-600 mb-4">Non-Returnable Items [cite: 12]</h3>
                <p className="text-sm mb-3 font-medium">To maintain hygiene and safety standards: [cite: 13]</p>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <span className="text-red-500 mr-2">•</span>
                    <span className="text-sm">Customized or personalized business merchandise. [cite: 14]</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-red-500 mr-2">•</span>
                    <span className="text-sm">Perishable goods and chemicals with broken seals. [cite: 15]</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-red-500 mr-2">•</span>
                    <span className="text-sm">"Final Sale" or clearance inventory. [cite: 16]</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 3: The Refund Process */}
          <section className="bg-gray-900 text-white p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-2">3. The Refund Process [cite: 17]</h2>
            <h3 className="text-blue-400 font-semibold mb-6">How Your Money is Protected [cite: 18]</h3>
            <p className="mb-6 text-gray-300 text-sm">Once a return is approved by the seller and verified by the IndiaBizzness Trust Team, the refund is processed as follows: [cite: 19]</p>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold text-blue-400">1</div>
                <p><span className="font-bold">Approval:</span> Verification of claim (including photos/videos of defects) within 48 hours. </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold text-blue-400">2</div>
                <p><span className="font-bold">Method:</span> Refunds to original payment method or IndiaBizzness Trade Credit for your next purchase. </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold text-blue-400">3</div>
                <p><span className="font-bold">Timeline:</span> Most refunds reflect within 7–10 working days after goods reach the supplier's warehouse. [cite: 22]</p>
              </div>
            </div>
          </section>

          {/* Section 4: Cancellation Policy */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">4. Cancellation Policy [cite: 23]</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-5 border-l-4 border-green-500 bg-green-50">
                <h4 className="font-bold text-green-800 mb-2">Before Dispatch [cite: 24]</h4>
                <p className="text-sm">Orders can be cancelled for a full refund if the seller has not yet initiated shipping. [cite: 24]</p>
              </div>
              <div className="p-5 border-l-4 border-orange-500 bg-orange-50">
                <h4 className="font-bold text-orange-800 mb-2">After Dispatch [cite: 25]</h4>
                <p className="text-sm">Cancellations post-shipping may incur a nominal restocking fee or deduction of two-way shipping costs. [cite: 25]</p>
              </div>
            </div>
          </section>

          <div className="mt-12 pt-6 border-t border-gray-100 text-center text-xs text-gray-400">
            Last Updated: {lastUpdated}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnRefundPolicy;