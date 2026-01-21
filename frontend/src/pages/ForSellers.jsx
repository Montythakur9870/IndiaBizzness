import React from 'react';
import { Check, TrendingUp, Globe, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ForSellers = () => {
  return (
    <div className="bg-white min-h-screen">
      
      {/* --- HERO SECTION (Split Layout) --- */}
      <div className="relative bg-slate-50 py-12 lg:py-24">
         <div className="container mx-auto px-4 flex flex-col-reverse lg:flex-row items-center gap-12">
            
            {/* Left Content */}
            <div className="lg:w-1/2 space-y-6">
                <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-full uppercase tracking-wider">For Sellers</span>
                <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight">
                    Sell to Crores of <br/>
                    <span className="text-teal-700">Business Buyers</span>
                </h1>
                <p className="text-lg text-gray-600">
                    Create your free catalogue, get unlimited leads, and expand your business globally with IndiaBizzness.
                </p>
                <div className="space-y-3">
                    {["Get Verified Leads", "Create Free Website", "24/7 Seller Support", "Pan India Presence"].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                            <div className="bg-teal-100 p-1 rounded-full"><Check size={14} className="text-teal-700" /></div>
                            <span className="font-medium text-gray-700">{item}</span>
                        </div>
                    ))}
                </div>
                <div className="pt-4 flex gap-4">
                    <button className="bg-teal-700 hover:bg-teal-800 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-teal-700/30 transition-all">
                        Start Selling
                    </button>
                    <button className="bg-white border-2 border-slate-200 hover:border-teal-700 hover:text-teal-700 text-slate-700 px-8 py-3 rounded-lg font-bold transition-all">
                        View Plans
                    </button>
                </div>
            </div>

            {/* Right Image/Form */}
            <div className="lg:w-1/2 w-full">
                <div className="relative">
                    {/* Abstract Shapes */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-orange-200 rounded-full blur-3xl opacity-50"></div>
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-200 rounded-full blur-3xl opacity-50"></div>
                    
                    <img 
                        src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80" 
                        alt="Business Meeting" 
                        className="rounded-2xl shadow-2xl relative z-10 w-full object-cover transform rotate-2 hover:rotate-0 transition-all duration-500"
                    />
                    
                    {/* Floating Badge */}
                    <div className="absolute bottom-10 -left-6 bg-white p-4 rounded-lg shadow-xl z-20 flex items-center gap-3 animate-in slide-in-from-left-4 duration-1000">
                        <div className="bg-green-100 p-2 rounded-full text-green-600"><TrendingUp size={24}/></div>
                        <div>
                            <p className="text-xs text-gray-500">Monthly Growth</p>
                            <p className="font-bold text-slate-800 text-lg">+125%</p>
                        </div>
                    </div>
                </div>
            </div>

         </div>
      </div>

      {/* --- WHY SELL WITH US --- */}
      <div className="py-20 bg-white">
        <div className="container mx-auto px-4">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900">Why Sell on IndiaBizzness?</h2>
                <p className="text-gray-500 mt-2">Grow your business with our powerful tools</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="p-6 border border-gray-100 rounded-xl hover:shadow-xl transition-all">
                    <Globe size={40} className="text-orange-500 mb-4" />
                    <h3 className="text-xl font-bold mb-2">Online Visibility</h3>
                    <p className="text-gray-500 leading-relaxed">Get a professional online presence. Showcase your products to millions of buyers 24x7.</p>
                </div>
                <div className="p-6 border border-gray-100 rounded-xl hover:shadow-xl transition-all">
                    <Users size={40} className="text-teal-600 mb-4" />
                    <h3 className="text-xl font-bold mb-2">Verified Leads</h3>
                    <p className="text-gray-500 leading-relaxed">Get genuine buy leads from verified buyers. Filter leads by location and quantity.</p>
                </div>
                <div className="p-6 border border-gray-100 rounded-xl hover:shadow-xl transition-all">
                    <TrendingUp size={40} className="text-blue-600 mb-4" />
                    <h3 className="text-xl font-bold mb-2">Instant Alerts</h3>
                    <p className="text-gray-500 leading-relaxed">Receive instant notifications via Email and SMS whenever a buyer looks for your product.</p>
                </div>
            </div>
        </div>
      </div>

      {/* --- STATS SECTION --- */}
      <div className="bg-slate-900 text-white py-16">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
                <p className="text-4xl font-bold text-orange-500 mb-2">10M+</p>
                <p className="text-gray-400">Products Listed</p>
            </div>
            <div>
                <p className="text-4xl font-bold text-teal-400 mb-2">5L+</p>
                <p className="text-gray-400">Verified Sellers</p>
            </div>
            <div>
                <p className="text-4xl font-bold text-orange-500 mb-2">25M+</p>
                <p className="text-gray-400">Monthly Visits</p>
            </div>
            <div>
                <p className="text-4xl font-bold text-teal-400 mb-2">100%</p>
                <p className="text-gray-400">Payment Protection</p>
            </div>
        </div>
      </div>

    </div>
  );
};

export default ForSellers;