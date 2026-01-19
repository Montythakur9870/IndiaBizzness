import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Filter, Star, MapPin, Send, ShieldCheck, CheckCircle2 } from 'lucide-react';

// Mock Products
const products = [
  { id: 'p1', name: 'High Performance Gaming Laptop 16GB RAM', price: '₹45,000 - ₹55,000', minOrder: '10 Pieces', location: 'Mumbai, India', rating: 4.5, verified: true, img: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=300&q=80' },
  { id: 'p2', name: 'Ultra Slim Business Notebook', price: '₹35,000', minOrder: '5 Pieces', location: 'Delhi, India', rating: 4.2, verified: true, img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=300&q=80' },
  { id: 'p3', name: 'Rugged Educational Laptop', price: '₹25,000', minOrder: '100 Pieces', location: 'Bangalore, India', rating: 4.8, verified: false, img: 'https://images.unsplash.com/photo-1593642632823-8f78536788c6?auto=format&fit=crop&w=300&q=80' },
  { id: 'p4', name: 'Convertible Touchscreen 360', price: '₹65,000', minOrder: '1 Piece', location: 'Pune, India', rating: 4.0, verified: true, img: 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&w=300&q=80' },
];

const ProductListing = () => {
  const { subCategoryId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-8 font-sans ">
      <div className="max-w-[1440px] mx-auto px-4 flex flex-col lg:flex-row gap-6">
        
        {/* --- Sticky Sidebar Filters --- */}
        <div className="hidden lg:block w-[280px] shrink-0">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm sticky top-24">
                <div className="flex items-center gap-2 font-bold text-slate-800 mb-5 border-b border-gray-100 pb-3">
                    <Filter size={18} className="text-[#2F3293]" /> Filter Results
                </div>
                
                {/* Filter Group: Price */}
                <div className="mb-6">
                    <h4 className="font-bold text-xs uppercase text-slate-400 mb-3 tracking-wider">Price Range (₹)</h4>
                    <div className="flex gap-2 mb-3">
                        <input type="number" placeholder="Min" className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#2F3293] transition-colors" />
                        <input type="number" placeholder="Max" className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#2F3293] transition-colors" />
                    </div>
                    <button className="w-full bg-white border border-[#2F3293] text-[#2F3293] py-1.5 rounded-lg text-xs font-bold hover:bg-[#2F3293] hover:text-white transition-all">Go</button>
                </div>

                {/* Filter Group: Checkboxes */}
                <div className="mb-6">
                    <h4 className="font-bold text-xs uppercase text-slate-400 mb-3 tracking-wider">Supplier Type</h4>
                    <label className="flex items-center gap-3 text-sm text-slate-600 mb-2 cursor-pointer hover:text-[#2F3293]">
                        <input type="checkbox" className="accent-[#2F3293] w-4 h-4 rounded" /> Verified Supplier
                    </label>
                    <label className="flex items-center gap-3 text-sm text-slate-600 cursor-pointer hover:text-[#2F3293]">
                        <input type="checkbox" className="accent-[#2F3293] w-4 h-4 rounded" /> Trade Assurance
                    </label>
                </div>
                
                <button className="w-full bg-[#2F3293] text-white py-3 rounded-lg font-bold text-sm shadow-lg shadow-blue-900/20 hover:shadow-xl hover:-translate-y-0.5 transition-all">Apply Filters</button>
            </div>
        </div>

        {/* --- Product Grid --- */}
        <div className="flex-1">
          <div className="flex justify-between items-end mb-6">
             <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Showing results for</p>
                <h2 className="text-2xl font-extrabold text-slate-800 capitalize">{subCategoryId?.replace(/-/g, ' ')}</h2>
             </div>
             <div className="text-sm text-slate-500 font-medium">{products.length} Items found</div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {products.map((item) => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/product/${item.id}`)}
                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] hover:border-blue-100 transition-all duration-300 cursor-pointer group flex flex-col"
              >
                {/* Image Area */}
                <div className="h-52 overflow-hidden relative rounded-t-xl bg-gray-50">
                  <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                  
                  {/* Rating Badge */}
                  <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm border border-gray-100">
                    <Star size={10} className="text-orange-500 fill-orange-500" /> {item.rating}
                  </div>
                  
                  {/* Verified Badge */}
                  {item.verified && (
                      <div className="absolute top-2 left-2 bg-blue-50 text-[#2F3293] px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 border border-blue-100">
                          <ShieldCheck size={12} /> Verified
                      </div>
                  )}
                </div>
                
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex-1">
                     <h3 className="font-bold text-slate-800 text-[15px] leading-snug mb-2 line-clamp-2 group-hover:text-[#2F3293] transition-colors">{item.name}</h3>
                     <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-lg font-extrabold text-slate-900">{item.price}</span>
                        <span className="text-xs text-slate-400 font-medium">/ piece</span>
                     </div>
                     <p className="text-xs text-slate-500 bg-slate-50 inline-block px-2 py-1 rounded border border-gray-100">Min. Order: {item.minOrder}</p>
                  </div>
                  
                  <div className="border-t border-dashed border-gray-200 my-3"></div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                      <MapPin size={13} className="text-slate-400" /> {item.location}
                    </div>
                    <button className="bg-gradient-to-r from-[#ff6a00] to-[#ee5a00] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md shadow-orange-500/20 group-hover:shadow-lg group-hover:shadow-orange-500/30 transition-all hover:-translate-y-0.5">
                      <Send size={12} /> Contact Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductListing;