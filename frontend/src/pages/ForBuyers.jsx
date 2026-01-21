import React from 'react';
import { Search, ClipboardList, CheckCircle, ShieldCheck, Zap, ArrowRight, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const ForBuyers = () => {
  return (
    <div className="bg-white min-h-screen">
      
      {/* --- HERO SECTION --- */}
      <div className="relative bg-slate-900 py-20 overflow-hidden">
        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-30">
            <img src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1920&q=80" alt="bg" className="w-full h-full object-cover" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                Find the Best <span className="text-orange-500">Suppliers</span> for Your Business
            </h1>
            <p className="text-gray-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
                Connect with verified manufacturers, wholesalers, and exporters. Get quotes instantly and seal the deal.
            </p>

            {/* Big Search Bar */}
            <div className="max-w-3xl mx-auto bg-white p-2 rounded-lg shadow-2xl flex flex-col md:flex-row gap-2">
                <div className="flex-1 flex items-center px-4 bg-gray-50 rounded border border-gray-200">
                    <Search className="text-gray-400" />
                    <input type="text" placeholder="Enter product name (e.g. Textile Machinery)" className="w-full p-3 bg-transparent outline-none text-gray-700 font-medium" />
                </div>
                <button className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded font-bold text-lg transition-all shadow-lg">
                    Get Quotes
                </button>
            </div>
            
            <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-gray-400">
                <span className="flex items-center gap-2"><CheckCircle size={16} className="text-green-500"/> Verified Suppliers</span>
                <span className="flex items-center gap-2"><CheckCircle size={16} className="text-green-500"/> Best Prices</span>
                <span className="flex items-center gap-2"><CheckCircle size={16} className="text-green-500"/> 24/7 Support</span>
            </div>
        </div>
      </div>

      {/* --- HOW IT WORKS --- */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-slate-800">How It Works</h2>
                <div className="w-16 h-1 bg-teal-600 mx-auto mt-4 rounded"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Step 1 */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center hover:-translate-y-2 transition-transform duration-300">
                    <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ClipboardList size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-3">1. Post Your Requirement</h3>
                    <p className="text-gray-500">Tell us what you need. Be specific about quantity and specifications.</p>
                </div>
                {/* Step 2 */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center hover:-translate-y-2 transition-transform duration-300">
                    <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <MessageSquare size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-3">2. Get Quotes</h3>
                    <p className="text-gray-500">Receive quotes from multiple verified suppliers directly in your inbox.</p>
                </div>
                {/* Step 3 */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center hover:-translate-y-2 transition-transform duration-300">
                    <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-3">3. Choose & Deal</h3>
                    <p className="text-gray-500">Compare prices, chat with sellers, and finalize the deal securely.</p>
                </div>
            </div>
        </div>
      </div>

      {/* --- CATEGORY GRID (Visual) --- */}
      <div className="py-16">
         <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8 text-slate-800">Popular Categories for Buyers</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {["Industrial Machinery", "Electronics", "Chemicals", "Packaging", "Construction", "Apparel", "Medical", "Food & Beverage", "Furniture", "Automotive", "Solar Power", "Lab Equipment"].map((cat, idx) => (
                    <Link key={idx} to="#" className="p-4 border border-gray-200 rounded-lg hover:border-teal-500 hover:shadow-md hover:bg-teal-50 transition-all text-center">
                        <span className="font-semibold text-gray-700 text-sm">{cat}</span>
                    </Link>
                ))}
            </div>
         </div>
      </div>

      {/* --- CTA BANNER --- */}
      <div className="bg-teal-700 py-16">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">Ready to grow your business?</h2>
            <p className="text-teal-100 mb-8 max-w-xl mx-auto">Post your requirement now and let the suppliers come to you. It's fast, free, and easy.</p>
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg flex items-center gap-2 mx-auto transition-all">
                Post Buy Requirement <ArrowRight />
            </button>
        </div>
      </div>

    </div>
  );
};

export default ForBuyers;