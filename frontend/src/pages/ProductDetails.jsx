import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Star, ShieldCheck, MapPin, Building2, Phone, Mail, 
  MessageCircle, Share2, Heart, PlayCircle, Image as ImageIcon, X 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProductDetails = () => {
  const { productId } = useParams();
  
  // Media State
  const [activeMedia, setActiveMedia] = useState({ type: 'image', src: '' });
  const [mediaTab, setMediaTab] = useState('image'); // 'image' | 'video'
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  // Mock Product Data (Replace with API data)
  const product = {
    id: productId,
    name: 'VVS2 Moissanite Rose Gold Initial Diamond Pendants (10 ct)',
    price: '₹ 48,000',
    description: 'High quality rose gold pendant with certified diamonds. Perfect for party wear and special occasions.',
    details: [
        { label: 'Pendant Type', value: 'Initial' },
        { label: 'Style', value: 'Vintage' },
        { label: 'Metal', value: 'Rose Gold' },
        { label: 'Diamond Carat', value: '10 ct' },
        { label: 'Weight', value: '310 Gram' },
        { label: 'Brand', value: 'Trisha Jewels' },
        { label: 'Occasion', value: 'Party Wear' }
    ],
    images: [
      'https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&w=800&q=80', 
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=800&q=80'
    ],
    video: 'https://www.w3schools.com/html/mov_bbb.mp4', // Mock Video
    seller: {
        name: 'JS Enterprise',
        location: 'Gujarat - India',
        rating: 4.5,
        reviews: 33,
        gst: '24DLSPR6448P1ZW',
        trustSeal: true,
        verified: true,
        memberSince: '4 Years'
    }
  };

  // Initialize Active Media on Load
  React.useEffect(() => {
      setActiveMedia({ type: 'image', src: product.images[0] });
  }, []);

  // Handle Thumbnail Click
  const handleThumbnailClick = (src, type) => {
      setActiveMedia({ type, src });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 font-sans">
      <div className="max-w-[1300px] mx-auto px-4">
        
        {/* --- MAIN GRID --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* --- LEFT: MEDIA SECTION (5 Cols) --- */}
            <div className="lg:col-span-5 flex flex-col gap-4">
                
                {/* Main Viewport */}
                <div className="h-[400px] md:h-[500px] w-full border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center bg-black relative group">
                    {activeMedia.type === 'image' ? (
                        <img src={activeMedia.src} alt="Product" className="w-full h-full object-contain" />
                    ) : (
                        <video src={activeMedia.src} controls autoPlay className="w-full h-full object-contain" />
                    )}
                    
                    {/* Floating Actions */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-red-500"><Heart size={20}/></button>
                        <button className="p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-blue-500"><Share2 size={20}/></button>
                    </div>
                </div>

                {/* Media Tabs */}
                <div className="flex border-b border-gray-200">
                    <button 
                        onClick={() => {setMediaTab('image'); handleThumbnailClick(product.images[0], 'image')}}
                        className={`flex-1 py-2 text-sm font-bold flex items-center justify-center gap-2 ${mediaTab==='image' ? 'text-[#2F3293] border-b-2 border-[#2F3293]' : 'text-gray-500'}`}
                    >
                        <ImageIcon size={16}/> Images
                    </button>
                    <button 
                        onClick={() => {setMediaTab('video'); handleThumbnailClick(product.video, 'video')}}
                        className={`flex-1 py-2 text-sm font-bold flex items-center justify-center gap-2 ${mediaTab==='video' ? 'text-[#2F3293] border-b-2 border-[#2F3293]' : 'text-gray-500'}`}
                    >
                        <PlayCircle size={16}/> Video
                    </button>
                </div>

                {/* Thumbnails Slider */}
                {mediaTab === 'image' && (
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                        {product.images.map((img, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => handleThumbnailClick(img, 'image')}
                                className={`w-16 h-16 shrink-0 border rounded cursor-pointer overflow-hidden ${activeMedia.src === img ? 'border-[#2F3293] ring-1 ring-[#2F3293]' : 'border-gray-200 hover:border-gray-400'}`}
                            >
                                <img src={img} className="w-full h-full object-cover" />
                            </div>
                        ))}
                    </div>
                )}
                {mediaTab === 'video' && (
                    <div 
                        onClick={() => handleThumbnailClick(product.video, 'video')}
                        className={`w-20 h-16 border rounded cursor-pointer flex items-center justify-center bg-gray-100 ${activeMedia.type === 'video' ? 'border-[#2F3293]' : ''}`}
                    >
                        <PlayCircle size={24} className="text-gray-600"/>
                    </div>
                )}
            </div>

            {/* --- MIDDLE: PRODUCT INFO (4 Cols) --- */}
            <div className="lg:col-span-4 flex flex-col">
                <h1 className="text-2xl font-bold text-gray-800 mb-2 leading-tight">{product.name}</h1>
                <p className="text-2xl font-extrabold text-[#2F3293] mb-4">{product.price} <span className="text-sm font-normal text-blue-600 underline cursor-pointer ml-2">Get Best Price</span></p>

                {/* Spec Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden text-sm mb-6">
                    {product.details.map((item, index) => (
                        <div key={index} className={`flex ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                            <div className="w-1/2 p-2 text-gray-500 font-medium border-r border-gray-100">{item.label}</div>
                            <div className="w-1/2 p-2 text-gray-800 font-semibold">{item.value}</div>
                        </div>
                    ))}
                </div>

                <p className="text-sm text-gray-600 line-clamp-3 mb-4">{product.description} <span className="text-blue-600 font-medium cursor-pointer">Read more</span></p>

                {/* Primary Actions */}
                <div className="flex gap-3 mt-auto">
                    <button onClick={() => setShowEnquiryModal(true)} className="flex-1 bg-[#00a699] hover:bg-[#008f84] text-white py-3 rounded font-bold transition-colors">
                        Get Latest Price
                    </button>
                    <button onClick={() => setShowEnquiryModal(true)} className="flex-1 bg-[#2F3293] hover:bg-[#23256e] text-white py-3 rounded font-bold transition-colors">
                        Send Enquiry
                    </button>
                </div>
            </div>

            {/* --- RIGHT: SELLER CARD (3 Cols) --- */}
            <div className="lg:col-span-3">
                <div className="border border-gray-200 rounded-xl p-4 sticky top-24 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
                    <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 bg-slate-900 text-white rounded flex items-center justify-center font-bold text-xl">
                            {product.seller.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 hover:text-blue-600 cursor-pointer">{product.seller.name}</h3>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                <MapPin size={12}/> {product.seller.location}
                            </div>
                        </div>
                    </div>

                    {/* Ratings */}
                    <div className="flex items-center gap-2 mb-4 text-sm">
                        <span className="text-orange-500 font-bold flex items-center gap-1">{product.seller.rating} <Star size={12} fill="currentColor"/></span>
                        <span className="text-gray-400">({product.seller.reviews} Reviews)</span>
                    </div>

                    {/* Badges */}
                    <ul className="space-y-2 text-xs text-gray-600 mb-6">
                        <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-green-600"/> TrustSEAL Verified</li>
                        <li className="flex items-center gap-2"><Building2 size={14} className="text-blue-600"/> GST: {product.seller.gst}</li>
                        <li className="flex items-center gap-2"><Share2 size={14} className="text-orange-500"/> Verified Exporter</li>
                    </ul>

                    {/* Contact Actions */}
                    <div className="space-y-3">
                        <button className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all">
                            <Phone size={18}/> Contact Supplier
                        </button>
                        <button className="w-full border-2 border-gray-300 text-gray-600 hover:bg-gray-50 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all">
                            <Mail size={18}/> Send Email
                        </button>
                    </div>
                </div>
            </div>

        </div>

        {/* --- BOTTOM: SIMILAR PRODUCTS / DESCRIPTION --- */}
        <div className="mt-8 bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Product Description</h2>
            <div className="text-gray-700 leading-7 space-y-4">
                <p>Experience the elegance of this VVS2 Moissanite pendant. Crafted with precision, the rose gold finish adds a touch of luxury suitable for any high-end party or event.</p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>Certified Authentic Gemstones</li>
                    <li>Hallmarked 14Kt Gold</li>
                    <li>Lifetime Exchange Policy</li>
                </ul>
            </div>
        </div>

      </div>

      {/* --- ENQUIRY MODAL (UPDATED) --- */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
                <button onClick={()=>setShowEnquiryModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 bg-gray-100 rounded-full"><X size={20}/></button>
                
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">Tell us what you need</h3>
                    <p className="text-sm text-gray-500 mb-6">Enter your details and requirements below</p>
                    
                    <form className="space-y-4">
                        
                        {/* Name Input - NEW */}
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Your Name</label>
                            <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter your full name" />
                        </div>

                        {/* Mobile Number */}
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Mobile Number</label>
                            <div className="flex">
                                <span className="bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg px-3 py-2.5 text-sm text-gray-600 font-medium">+91</span>
                                <input type="tel" className="w-full border border-gray-300 rounded-r-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter mobile number" />
                            </div>
                        </div>

                        {/* Email Input - NEW */}
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Email Address</label>
                            <input type="email" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter your email" />
                        </div>

                        {/* Quantity & Unit */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Quantity</label>
                                <input type="number" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293]" placeholder="Qty" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Unit</label>
                                <select className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none bg-white focus:border-[#2F3293]">
                                    <option>Piece</option>
                                    <option>Kg</option>
                                    <option>Box</option>
                                    <option>Set</option>
                                </select>
                            </div>
                        </div>

                        {/* Requirement Details */}
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Requirement Details</label>
                            <textarea className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-1 focus:border-[#2F3293] focus:ring-[#2F3293] outline-none h-20 resize-none" placeholder="Describe your requirement in detail..."></textarea>
                        </div>
                        
                        <button type="button" onClick={()=>{toast.success("Enquiry Sent Successfully!"); setShowEnquiryModal(false);}} className="w-full bg-[#2F3293] hover:bg-[#23256e] text-white py-3 rounded-lg font-bold shadow-lg transition-all mt-2">
                            Submit Requirement
                        </button>
                    </form>
                </div>
                <div className="bg-gray-50 p-3 text-center text-xs text-gray-500 border-t border-gray-100">
                    Your information is safe with IndiaBizzness
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;