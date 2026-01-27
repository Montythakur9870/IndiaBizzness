import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Star, ShieldCheck, MapPin, Building2, Phone, Mail, 
  Share2, Heart, PlayCircle, Image as ImageIcon, X, Loader2 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getProductBySlugApi, postRequirement, SERVER_URL } from '../service/api';

const ProductDetails = () => {
  const { productId } = useParams(); // Should correspond to 'slug' if using /product/:slug
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState({ type: 'image', src: '' });
  const [mediaTab, setMediaTab] = useState('image'); 
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  // Enquiry Form State
  const [enquiryData, setEnquiryData] = useState({
      name: '', mobile: '', email: '', quantity: '', unit: 'Piece', details: ''
  });

  // Helper: Image URL
  const getImageUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${SERVER_URL}/${path.replace(/\\/g, '/')}`;
  };

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
        const res = await getProductBySlugApi(productId);
        if (res.data.success) {
            const prod = res.data.product;
            setProduct(prod);
            // Set initial image
            if (prod.image) {
                setActiveMedia({ type: 'image', src: getImageUrl(prod.image) });
            }
        }
    } catch (error) {
        console.error("Error loading product", error);
        toast.error("Could not load product details");
    } finally {
        setLoading(false);
    }
  };

  const handleEnquiryChange = (e) => {
      setEnquiryData({...enquiryData, [e.target.name]: e.target.value});
  };

  const handleEnquirySubmit = async (e) => {
      e.preventDefault();
      try {
          // Prepare payload
          const payload = {
              ...enquiryData,
              product_id: product?.id,
              seller_id: product?.user_id
          };
          
          const res = await postRequirement(payload);
          if (res.data.success) {
              toast.success("Enquiry Sent Successfully!");
              setShowEnquiryModal(false);
              setEnquiryData({ name: '', mobile: '', email: '', quantity: '', unit: 'Piece', details: '' });
          }
      } catch (error) {
          console.error(error);
          toast.error("Failed to send enquiry");
      }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8 font-sans">
      <div className="max-w-[1300px] mx-auto px-4">
        
        {/* --- MAIN GRID --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* --- LEFT: MEDIA SECTION (5 Cols) --- */}
            <div className="lg:col-span-5 flex flex-col gap-4">
                
                {/* Main Viewport */}
                <div className="h-[400px] md:h-[500px] w-full border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center bg-white relative group">
                    <img src={activeMedia.src} alt="Product" className="w-full h-full object-contain" />
                    
                    {/* Floating Actions */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-red-500"><Heart size={20}/></button>
                        <button className="p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-blue-500"><Share2 size={20}/></button>
                    </div>
                </div>

                {/* Media Tabs (Simplified for Single Image currently - can be expanded) */}
                <div className="flex border-b border-gray-200">
                    <button className="flex-1 py-2 text-sm font-bold flex items-center justify-center gap-2 text-[#2F3293] border-b-2 border-[#2F3293]">
                        <ImageIcon size={16}/> Images
                    </button>
                </div>

                {/* Thumbnails */}
                {product.image && (
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                        <div onClick={() => setActiveMedia({ type: 'image', src: getImageUrl(product.image) })} className={`w-16 h-16 shrink-0 border rounded cursor-pointer overflow-hidden ${activeMedia.src === getImageUrl(product.image) ? 'border-[#2F3293] ring-1 ring-[#2F3293]' : 'border-gray-200'}`}>
                            <img src={getImageUrl(product.image)} className="w-full h-full object-cover" />
                        </div>
                    </div>
                )}
            </div>

            {/* --- MIDDLE: PRODUCT INFO (4 Cols) --- */}
            <div className="lg:col-span-4 flex flex-col">
                <h1 className="text-2xl font-bold text-gray-800 mb-2 leading-tight">{product.name}</h1>
                <p className="text-2xl font-extrabold text-[#2F3293] mb-4">{product.price > 0 ? `₹${Number(product.price).toLocaleString()}` : 'Ask Price'}</p>

                {/* Spec Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden text-sm mb-6">
                    <div className="flex bg-gray-50">
                        <div className="w-1/2 p-2 text-gray-500 font-medium border-r border-gray-100">Company Name</div>
                        <div className="w-1/2 p-2 text-gray-800 font-semibold">{product.company_name}</div>
                    </div>
                    <div className="flex bg-white">
                        <div className="w-1/2 p-2 text-gray-500 font-medium border-r border-gray-100">Location</div>
                        <div className="w-1/2 p-2 text-gray-800 font-semibold">{product.city || 'India'}</div>
                    </div>
                    <div className="flex bg-gray-50">
                        <div className="w-1/2 p-2 text-gray-500 font-medium border-r border-gray-100">Category</div>
                        <div className="w-1/2 p-2 text-gray-800 font-semibold">{product.category_name}</div>
                    </div>
                </div>

                <div className="text-sm text-gray-600 line-clamp-4 mb-4" dangerouslySetInnerHTML={{ __html: product.description }}></div>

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
                        <div className="w-12 h-12 bg-slate-900 text-white rounded flex items-center justify-center font-bold text-xl uppercase">
                            {product.seller_name ? product.seller_name.charAt(0) : 'S'}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 hover:text-blue-600 cursor-pointer">{product.seller_name || product.company_name}</h3>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                <MapPin size={12}/> {product.city || 'India'}
                            </div>
                        </div>
                    </div>

                    {/* Badges */}
                    <ul className="space-y-2 text-xs text-gray-600 mb-6">
                        <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-green-600"/> Verified Seller</li>
                        <li className="flex items-center gap-2"><Building2 size={14} className="text-blue-600"/> {product.company_name}</li>
                    </ul>

                    {/* Contact Actions */}
                    <div className="space-y-3">
                        <button onClick={() => setShowEnquiryModal(true)} className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all">
                            <Phone size={18}/> Contact Supplier
                        </button>
                        <button onClick={() => setShowEnquiryModal(true)} className="w-full border-2 border-gray-300 text-gray-600 hover:bg-gray-50 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all">
                            <Mail size={18}/> Send Email
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* --- BOTTOM: DESCRIPTION --- */}
        <div className="mt-8 bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Product Description</h2>
            <div className="text-gray-700 leading-7 space-y-4" dangerouslySetInnerHTML={{ __html: product.description }}></div>
        </div>

      </div>

      {/* --- ENQUIRY MODAL --- */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
                <button onClick={()=>setShowEnquiryModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 bg-gray-100 rounded-full"><X size={20}/></button>
                
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">Tell us what you need</h3>
                    <p className="text-sm text-gray-500 mb-6">Enter your details and requirements below</p>
                    
                    <form onSubmit={handleEnquirySubmit} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Your Name</label>
                            <input type="text" name="name" required value={enquiryData.name} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter your full name" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Mobile Number</label>
                            <input type="tel" name="mobile" required value={enquiryData.mobile} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter mobile number" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Email</label>
                            <input type="email" name="email" required value={enquiryData.email} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293]" placeholder="Enter email" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Quantity</label>
                                <input type="number" name="quantity" required value={enquiryData.quantity} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-[#2F3293]" placeholder="Qty" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Unit</label>
                                <select name="unit" value={enquiryData.unit} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none bg-white focus:border-[#2F3293]">
                                    <option>Piece</option>
                                    <option>Kg</option>
                                    <option>Box</option>
                                    <option>Set</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-700 block mb-1">Requirement Details</label>
                            <textarea name="details" required value={enquiryData.details} onChange={handleEnquiryChange} className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-1 focus:border-[#2F3293] focus:ring-[#2F3293] outline-none h-20 resize-none" placeholder="Describe your requirement..."></textarea>
                        </div>
                        
                        <button type="submit" className="w-full bg-[#2F3293] hover:bg-[#23256e] text-white py-3 rounded-lg font-bold shadow-lg transition-all mt-2">
                            Submit Requirement
                        </button>
                    </form>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default ProductDetails;