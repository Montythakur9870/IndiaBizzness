import React, { useState, useEffect } from 'react';
import { Quote, Star, CheckCircle2 } from 'lucide-react';

const reviews = [
  { id: 1, name: "Farukh Ahmed", role: "Garment Exporter", text: "I am using indiabizzness.com webportal and it is very much helpful to develop my business in Garments and also created a wide contacts from its usage." },
  { id: 2, name: "Rajesh Gupta", role: "Machinery Manufacturer", text: "Best B2B platform in India. Got authentic leads within 2 days of registration. Highly recommended for small businesses." },
  { id: 3, name: "Sneha Patil", role: "Chemical Supplier", text: "The support team is excellent. They helped me set up my catalog and now I am receiving orders from all over the country." },
];

const AboutTestimonial = () => {
  const [currentReview, setCurrentReview] = useState(0);

  // Auto slide logic
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white py-16 border-b border-gray-100">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          
          {/* LEFT: About Content */}
          <div className="lg:w-3/5 space-y-6">
            <h2 className="text-3xl font-bold text-slate-800">
              India's Leading <span className='text-primary'>B2B Marketplace</span>
            </h2>
            <p className="text-gray-600 leading-relaxed">
              We aim to help customers, firms, companies, and startups with their business needs by our unique business platform. We help them connect with buyers, suppliers, exporters, manufacturers, and distributors in one portal with no extra cost.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Fast, Flexible and easy to connect B2B platform for all types of business to expand nationwide. We believe in delivering the best business solutions helping businesses/entrepreneurs free of cost.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {["Verified Suppliers", "Nationwide Network", "Secure Payments", "Business Insights"].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-green-500" />
                        <span className="font-semibold text-slate-700">{item}</span>
                    </div>
                ))}
            </div>
          </div>

          {/* RIGHT: Testimonial Card (Slider) */}
          <div className="lg:w-2/5 w-full">
            <div className="relative bg-slate-50 p-8 rounded-2xl shadow-lg border border-slate-100">
              {/* Decorative Quote Icon */}
              <div className="absolute -top-6 right-8 w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-md">
                <Quote size={24} />
              </div>

              <div className="text-center mt-4 min-h-[200px] flex flex-col justify-center animate-in fade-in duration-500 key={currentReview}">
                <div className="flex justify-center mb-4 text-yellow-400">
                    <Star fill="currentColor" size={20}/><Star fill="currentColor" size={20}/><Star fill="currentColor" size={20}/><Star fill="currentColor" size={20}/><Star fill="currentColor" size={20}/>
                </div>
                <p className="text-lg text-slate-700 italic mb-6">"{reviews[currentReview].text}"</p>
                <div>
                    <h4 className="font-bold text-slate-900 text-lg">{reviews[currentReview].name}</h4>
                    <span className="text-sm text-orange-500 font-medium">{reviews[currentReview].role}</span>
                </div>
              </div>

              {/* Dots */}
              <div className="flex justify-center gap-2 mt-4">
                {reviews.map((_, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setCurrentReview(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${currentReview === idx ? 'bg-orange-500 w-6' : 'bg-gray-300'}`}
                    />
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AboutTestimonial;