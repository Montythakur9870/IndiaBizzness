import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, ShieldCheck, Truck, MessageCircle, Heart, Share2, Building2, MapPin } from 'lucide-react';

const ProductDetails = () => {
  const { productId } = useParams();
  const [activeImg, setActiveImg] = useState(0);

  // Mock Single Product Data
  const product = {
    id: productId,
    name: 'High Performance Gaming Laptop 16GB RAM 512GB SSD RTX 3060',
    price: '₹55,000',
    originalPrice: '₹62,000',
    unit: 'Piece',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f78536788c6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80'
    ],
    supplier: {
        name: 'TechWorld Solutions Pvt Ltd',
        location: 'Mumbai, Maharashtra',
        type: 'Manufacturer',
        responseRate: '98%',
        joined: '4 Yrs'
    },
    specs: [
        { label: 'Processor', value: 'Intel Core i7 12th Gen' },
        { label: 'RAM', value: '16GB DDR5' },
        { label: 'Storage', value: '512GB NVMe SSD' },
        { label: 'OS', value: 'Windows 11 Pro' }
    ],
    description: 'Experience next-gen gaming with our latest laptop featuring high-speed processors and advanced cooling systems. Perfect for gamers and creators looking for uncompromising performance.'
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-6 font-sans">
      <div className="max-w-[1280px] mx-auto px-4">
        
        {/* --- Main Content Grid --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Images (7 Cols) */}
            <div className="lg:col-span-7 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="h-[350px] md:h-[450px] w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-100 mb-4 relative group">
                    <img src={product.images[activeImg]} alt="Product" className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
                    <button className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md text-gray-400 hover:text-red-500 transition-colors">
                        <Heart size={20} />
                    </button>
                </div>
                {/* Thumbnails */}
                <div className="flex gap-3 overflow-x-auto pb-2">
                    {product.images.map((img, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => setActiveImg(idx)}
                            className={`w-20 h-20 shrink-0 border-2 rounded-lg cursor-pointer overflow-hidden transition-all ${activeImg === idx ? 'border-[#ff6a00]' : 'border-transparent hover:border-gray-300'}`}
                        >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Info & Buy Box (5 Cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
                
                {/* Product Info Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 mb-3">
                        <span className="bg-blue-50 text-[#2F3293] text-[10px] font-extrabold uppercase px-2 py-1 rounded tracking-wide">In Stock</span>
                        <div className="flex items-center gap-1 text-xs font-bold text-orange-500">
                            <Star size={12} fill="currentColor" /> 4.8 (120 reviews)
                        </div>
                    </div>

                    <h1 className="text-xl md:text-2xl font-bold text-slate-800 mb-4 leading-snug">{product.name}</h1>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 mb-6">
                        <p className="text-xs text-slate-500 mb-1 font-medium uppercase">Wholesale Price</p>
                        <div className="flex items-end gap-3">
                            <h2 className="text-3xl font-extrabold text-[#2F3293]">{product.price}</h2>
                            <span className="text-sm text-slate-400 line-through mb-1.5">{product.originalPrice}</span>
                            <span className="text-sm text-slate-500 font-medium mb-1.5">/ {product.unit}</span>
                        </div>
                    </div>

                    {/* Trust Signals */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="flex items-start gap-2.5">
                            <ShieldCheck className="text-green-600 mt-0.5" size={18} />
                            <div>
                                <h4 className="font-bold text-xs text-slate-700">Verified Supplier</h4>
                                <p className="text-[10px] text-slate-400">Business identity checked</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                            <Truck className="text-blue-600 mt-0.5" size={18} />
                            <div>
                                <h4 className="font-bold text-xs text-slate-700">Fast Dispatch</h4>
                                <p className="text-[10px] text-slate-400">Ships within 48 hours</p>
                            </div>
                        </div>
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col gap-3">
                        <button className="w-full bg-[#2F3293] hover:bg-[#20226b] text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 transition-all hover:scale-[1.01]">
                            <MessageCircle size={18} /> Send Inquiry
                        </button>
                        <button className="w-full bg-white border-2 border-[#ff6a00] text-[#ff6a00] hover:bg-[#fff6f0] py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                            Get Latest Price
                        </button>
                    </div>
                </div>

                {/* Seller Card */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Sold By</h3>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-[#2F3293]">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 text-sm">{product.supplier.name}</h4>
                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                                <MapPin size={10} /> {product.supplier.location}
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
                        <div className="text-center">
                            <p className="text-xs text-slate-400">Type</p>
                            <p className="text-xs font-bold text-slate-700">{product.supplier.type}</p>
                        </div>
                        <div className="text-center border-l border-gray-100">
                            <p className="text-xs text-slate-400">Response</p>
                            <p className="text-xs font-bold text-green-600">{product.supplier.responseRate}</p>
                        </div>
                        <div className="text-center border-l border-gray-100">
                            <p className="text-xs text-slate-400">Age</p>
                            <p className="text-xs font-bold text-slate-700">{product.supplier.joined}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* --- Bottom Section: Tabs/Details --- */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-100 mb-6">
                    <button className="px-4 py-2 text-sm font-bold text-[#2F3293] border-b-2 border-[#2F3293]">Description</button>
                    <button className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-[#2F3293] transition-colors">Specifications</button>
                    <button className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-[#2F3293] transition-colors">Company Profile</button>
                </div>
                
                <h3 className="font-bold text-lg text-slate-800 mb-4">Product Overview</h3>
                <p className="text-slate-600 leading-7 text-sm mb-6">{product.description}</p>
                
                <h3 className="font-bold text-lg text-slate-800 mb-4">Key Specifications</h3>
                <div className="bg-slate-50 rounded-xl overflow-hidden border border-gray-100">
                    {product.specs.map((spec, idx) => (
                        <div key={idx} className={`flex p-3 ${idx !== product.specs.length - 1 ? 'border-b border-gray-200' : ''}`}>
                            <span className="w-1/3 text-sm text-slate-500 font-medium">{spec.label}</span>
                            <span className="w-2/3 text-sm text-slate-800 font-semibold">{spec.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetails;