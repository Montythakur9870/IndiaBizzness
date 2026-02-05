import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border-b border-gray-200 last:border-none">
      <button
        className="w-full py-5 flex justify-between items-center text-left hover:bg-gray-50 transition-colors duration-200 px-4 focus:outline-none"
        onClick={onClick}
      >
        <span className={`text-lg font-medium ${isOpen ? "text-blue-600" : "text-gray-800"}`}>
          {question}
        </span>
        {isOpen ? (
          <ChevronUp className="text-blue-600 w-5 h-5 flex-shrink-0" />
        ) : (
          <ChevronDown className="text-gray-400 w-5 h-5 flex-shrink-0" />
        )}
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px opacity-100 mb-5" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 text-gray-600 leading-relaxed text-base">
          {answer}
        </div>
      </div>
    </div>
  );
};

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqData = [
    {
      q: "1. What is IndiaBizzness?",
      a: "IndiaBizzness is a digital B2B business promotion and listing platform designed to help Indian businesses, startups, professionals, and service providers establish a strong online presence, reach more customers, and grow their business digitally.",
    },
    {
      q: "2. Who can join IndiaBizzness?",
      a: (
        <div>
          <p className="mb-2">Any individual or organization can join IndiaBizzness, including:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Small & Medium Businesses (SMEs) </li>
            <li>Startups </li>
            <li>Manufacturers & Traders </li>
            <li>Service Providers </li>
            <li>Professionals (Consultants, Freelancers, Agencies) </li>
            <li>Retailers & Wholesalers </li>
          </ul>
        </div>
      ),
    },
    {
      q: "3. How does IndiaBizzness help my business?",
      a: (
        <ul className="list-disc list-inside space-y-1">
          <li>Providing online business listing & visibility </li>
          <li>Promoting your products and services </li>
          <li>Helping customers find you easily </li>
          <li>Enhancing digital presence & brand credibility </li>
          <li>Generating genuine business leads </li>
        </ul>
      ),
    },
    {
      q: "4. Is it free to register on IndiaBizzness?",
      a: "Yes, basic registration on IndiaBizzness is free. However, we also offer premium plans that provide enhanced visibility, priority listing, marketing support, and additional features.",
    },
    {
      q: "5. How can I register my business on IndiaBizzness?",
      a: "Visit www.indiabizzness.com → Click on Sign In → Fill in your business details → Submit the form → Verify your Email and mobile no. → Create your Seller account and submit your listings, 24, 25, 26, 27. Your listings will be reviewed and published.",
    },
    {
      q: "6. What information is required to list my business?",
      a: (
        <ul className="list-disc list-inside space-y-1">
          <li>Business Name </li>
          <li>Contact Person Name </li>
          <li>Phone Number & Email </li>
          <li>Business Address </li>
          <li>Business Category </li>
          <li>Description of Products/Services </li>
          <li>Website & Social Media links (optional) </li>
        </ul>
      ),
    },
    {
      q: "7. How long does it take for my listing to go live?",
      a: "Listings are usually reviewed and published within 24–48 working hours after submission, subject to verification.",
    },
    {
      q: "8. Can I edit or update my business information later?",
      a: "Yes. You can update your business details anytime by logging into your account or by contacting our support team.",
    },
    {
      q: "9. What are the benefits of premium listing?",
      a: (
        <ul className="list-disc list-inside space-y-1">
          <li>Top or featured placement </li>
          <li>Higher visibility & reach </li>
          <li>Better lead generation </li>
          <li>Dedicated promotional support </li>
          <li>Faster approval & priority display </li>
        </ul>
      ),
    },
    {
      q: "10. Does IndiaBizzness guarantee business leads?",
      a: "IndiaBizzness provides enhanced visibility and promotional tools, which increase the chances of lead generation, but actual results depend on factors such as product quality, pricing, customer response, and market demand.",
    },
    {
      q: "11. Is my personal and business data safe?",
      a: "Yes. We take data security seriously and ensure that your information is handled safely and in accordance with our Privacy Policy. We do not sell or misuse user data.",
    },
    {
      q: "12. Can customers contact me directly through IndiaBizzness?",
      a: "Yes. Customers can contact you directly via the contact details shared on your business listing.",
    },
    {
      q: "13. What types of businesses are not allowed?",
      a: (
        <ul className="list-disc list-inside space-y-1">
          <li>Illegal or unethical businesses </li>
          <li>Misleading or false information </li>
          <li>Adult or prohibited content </li>
          <li>Spam or duplicate listings </li>
        </ul>
      ),
    },
    {
      q: "14. Can multiple business listings be created by one user?",
      a: "Yes. You can list multiple businesses, provided each listing contains genuine and unique business information.",
    },
    {
      q: "15. Do you offer digital marketing or website services?",
      a: "Yes. IndiaBizzness also offers digital services such as Website development, Digital marketing & promotions, SEO & branding support, and Business growth consulting, 67, 68, 69.",
    },
    {
      q: "16. How can I promote my business more aggressively?",
      a: "You can opt for featured business plans, homepage promotions, social media promotions, and banner advertisements, 73, 74, 75. For custom plans, contact our support team.",
    },
    {
      q: "17. What if I face any issues or need support?",
      a: "You can reach us through our Contact Us page, support email, or phone/WhatsApp support. Our team will assist you at the earliest, 80, 81, 82.",
    },
    {
      q: "18. Can I delete my business listing?",
      a: "Yes. You may request deletion or temporary suspension of your listing by contacting our support team.",
    },
    {
      q: "19. Are there any hidden charges?",
      a: "No. All charges are clearly mentioned in our pricing plans. There are no hidden costs.",
    },
    {
      q: "20. Why should I choose IndiaBizzness over other platforms?",
      a: (
        <ul className="list-disc list-inside space-y-1">
          <li>Focus on Indian businesses </li>
          <li>Affordable & flexible plans </li>
          <li>Personalized support </li>
          <li>Easy-to-use platform </li>
          <li>Growth-oriented digital solutions </li>
        </ul>
      ),
    },
];

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-full mb-4">
            <HelpCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl mb-4 tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600">
            IndiaBizzness के बारे में वह सब कुछ जो आप जानना चाहते हैं।
          </p>
        </div>

        {/* FAQ List */}
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
          {faqData.map((item, index) => (
            <FAQItem
              key={index}
              question={item.q}
              answer={item.a}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
            />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center bg-blue-600 rounded-2xl p-8 text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-2">अभी भी कोई सवाल है?</h2>
          <p className="mb-6 opacity-90">हम मदद के लिए यहाँ हैं। हमारे सपोर्ट टीम से संपर्क करें।</p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors shadow-md">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
};

export default FAQ;