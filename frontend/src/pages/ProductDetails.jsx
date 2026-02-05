import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
    MapPin, ShieldCheck, User, CheckCircle2, 
    X, Loader2, PlayCircle, FileText, Image as ImageIcon, 
    Download, ChevronRight, Star, Mail, Phone
} from 'lucide-react';
import { getProductBySlugApi, SERVER_URL } from '../service/api';

// --- Helper: Get Full Image URL ---
const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/600x600?text=No+Image";
    if (path.startsWith('http')) return path;
    const cleanPath = path.replace(/\\/g, '/');
    return encodeURI(`${SERVER_URL}/uploads/${cleanPath}`);
};

// --- Helper: Convert YouTube Watch Link to Embed Link ---
const getYoutubeEmbedUrl = (url) => {
    if (!url) return null;
    // Handles formats: youtu.be, youtube.com/watch?v=, youtube.com/embed/
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
};

const ProductDetails = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEnquiry, setShowEnquiry] = useState(false);

    // --- Media & Tab States ---
    const [activeTab, setActiveTab] = useState('image'); // 'image', 'video', 'brochure'
    const [selectedImage, setSelectedImage] = useState('');
    const [gallery, setGallery] = useState([]);
    const [featuresList, setFeaturesList] = useState([]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await getProductBySlugApi(slug);
                if (res.data.success) {
                    const data = res.data.product;
                    setProduct(data);
                    
                    // --- 1. Gallery Logic (Remove Duplicates) ---
                    const mainImg = data.image || null;
                    let additional = [];
                    try {
                        // Check if gallery_images is a string (JSON) or array
                        if (typeof data.gallery_images === 'string') {
                            additional = JSON.parse(data.gallery_images);
                        } else if (Array.isArray(data.gallery_images)) {
                            additional = data.gallery_images;
                        }
                    } catch (e) { additional = []; }
                    
                    // Combine Main + Additional, remove nulls, remove duplicates
                    const allImages = [mainImg, ...additional].filter(Boolean);
                    const uniqueGallery = [...new Set(allImages)]; 
                    
                    setGallery(uniqueGallery);
                    setSelectedImage(uniqueGallery[0] || '');

                    // --- 2. Smart Feature Parsing (Dynamic Keys) ---
                    let feats = [];
                    let rawFeatures = data.feature;

                    try {
                        // Parse JSON string if needed
                        if (typeof rawFeatures === 'string') {
                            try { rawFeatures = JSON.parse(rawFeatures); } catch(e) {}
                        }
                        // Handle Double Stringified JSON (common DB issue)
                        if (typeof rawFeatures === 'string') {
                            try { rawFeatures = JSON.parse(rawFeatures); } catch(e) {}
                        }

                        // Determine Structure
                        if (typeof rawFeatures === 'object' && rawFeatures !== null) {
                            if (Array.isArray(rawFeatures)) {
                                // Format: [{key: "Color", value: "Red"}]
                                feats = rawFeatures.map(f => ({ 
                                    label: f.key || f.label || 'Feature', 
                                    value: f.value 
                                }));
                            } else {
                                // Format: {"frontend": "reactjs", "backend": "nodejs"}
                                feats = Object.entries(rawFeatures).map(([key, value]) => ({ 
                                    label: key, 
                                    value: value 
                                }));
                            }
                        } else if (typeof rawFeatures === 'string' && rawFeatures.length > 0) {
                            // Format: "Feature1, Feature2"
                            if (rawFeatures.includes(',')) {
                                feats = rawFeatures.split(',').map(f => ({ label: 'Specification', value: f.trim() }));
                            } else {
                                feats = [{ label: 'Detail', value: rawFeatures }];
                            }
                        }
                    } catch (e) { 
                        console.warn("Feature parse failed", e);
                        feats = []; 
                    }
                    setFeaturesList(feats);
                }
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
        window.scrollTo(0, 0);
    }, [slug]);

    if (loading) return <div className="h-screen w-full flex items-center justify-center bg-white"><Loader2 className="animate-spin text-[#2F3293]" size={40}/></div>;
    if (!product) return <div className="h-screen w-full flex items-center justify-center font-bold text-xl">Product Not Found</div>;

    // Derived States
    const embedVideoUrl = getYoutubeEmbedUrl(product.video_url);
    const hasVideo = !!embedVideoUrl;
    const hasBrochure = !!product.brochure_path;

    return (
        <div className="bg-white min-h-screen font-sans text-slate-800 pb-20">
            
            {/* --- 1. Breadcrumb --- */}
            <div className="border-b border-gray-200">
                <div className="max-w-[1400px] mx-auto px-4 h-12 flex items-center text-xs text-gray-500">
                    <Link to="/" className="hover:text-blue-600">Home</Link>
                    <ChevronRight size={12} className="mx-2"/>
                    <Link to={`/category/${product.cat}`} className="hover:text-blue-600 capitalize">{product.category_slug || "Category"}</Link>
                    <ChevronRight size={12} className="mx-2"/>
                    <span className="text-gray-800 font-medium truncate">{product.pname}</span>
                </div>
            </div>

            <main className="max-w-[1400px] mx-auto px-4 py-6">
                
                {/* --- 2. MAIN GRID LAYOUT --- */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* ================= COL 1: MEDIA (Images/Video/Brochure) - Spans 5 ================= */}
                    <div className="lg:col-span-5 space-y-4">
                        
                        {/* A. Main Viewport */}
                        <div className="border border-gray-200 rounded-lg p-2 bg-white shadow-sm">
                            <div className="h-[400px] w-full flex items-center justify-center overflow-hidden bg-white relative">
                                
                                {activeTab === 'image' && (
                                    <img 
                                        src={getImageUrl(selectedImage)} 
                                        alt={product.pname} 
                                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                                    />
                                )}

                                {activeTab === 'video' && hasVideo && (
                                    <iframe 
                                        src={embedVideoUrl} 
                                        title="Product Video"
                                        className="w-full h-full"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                        allowFullScreen
                                    ></iframe>
                                )}

                                {activeTab === 'brochure' && hasBrochure && (
                                    <div className="text-center p-6 bg-slate-50 w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                                        <FileText size={60} className="text-red-500 mb-4"/>
                                        <h3 className="font-bold text-gray-700 text-lg">Product Brochure Available</h3>
                                        <p className="text-sm text-gray-500 mb-6">Click below to view or download the PDF document.</p>
                                        <a href={getImageUrl(product.brochure_path)} target="_blank" rel="noreferrer" className="bg-slate-800 text-white px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-slate-700 transition-colors shadow-lg">
                                            <Download size={16}/> Download PDF
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* B. Thumbnails Slider (Only for Image Tab) */}
                        {activeTab === 'image' && gallery.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                {gallery.map((img, idx) => (
                                    <button 
                                        key={idx} 
                                        onMouseEnter={() => setSelectedImage(img)}
                                        onClick={() => setSelectedImage(img)}
                                        className={`flex-shrink-0 w-16 h-16 border rounded-md overflow-hidden transition-all ${selectedImage === img ? 'border-[#2F3293] ring-2 ring-[#2F3293]/20' : 'border-gray-200 opacity-70 hover:opacity-100'}`}
                                    >
                                        <img src={getImageUrl(img)} className="w-full h-full object-cover" alt="thumb"/>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* C. Media Tabs Control */}
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setActiveTab('image')}
                                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border rounded-md transition-all ${activeTab === 'image' ? 'bg-[#2F3293] text-white border-[#2F3293]' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                            >
                                <ImageIcon size={16}/> Photos
                            </button>

                            {hasVideo && (
                                <button 
                                    onClick={() => setActiveTab('video')}
                                    className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border rounded-md transition-all ${activeTab === 'video' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                                >
                                    <PlayCircle size={16}/> Video
                                </button>
                            )}

                            {hasBrochure && (
                                <button 
                                    onClick={() => setActiveTab('brochure')}
                                    className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border rounded-md transition-all ${activeTab === 'brochure' ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                                >
                                    <FileText size={16}/> Brochure
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ================= COL 2: PRODUCT INFO & SPECS (Center) - Spans 4 ================= */}
                    <div className="lg:col-span-4">
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 leading-snug mb-2 capitalize">
                            {product.pname}
                        </h1>
                        
                        {/* Price Section */}
                        <div className="mb-6 border-b border-gray-100 pb-4">
                            <p className="text-3xl font-black text-[#2F3293]">
                                {product.price > 0 ? `₹ ${Number(product.price).toLocaleString()}` : "Get Best Quote"}
                            </p>
                            {product.price > 0 && <p className="text-xs text-green-600 font-bold mt-1">Latest Price Updated</p>}
                        </div>

                        {/* ✅ Dynamic Specifications Table (KEY | VALUE) */}
                        {featuresList.length > 0 && (
                            <div className="mb-6 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                <table className="w-full text-sm text-left">
                                    <tbody>
                                        {featuresList.slice(0, 8).map((item, index) => (
                                            <tr key={index} className="border-b border-slate-200 last:border-0">
                                                {/* Left Side: Object Key (e.g. Frontend) */}
                                                <td className="px-4 py-3 font-bold text-slate-500 w-2/5 border-r border-slate-200 bg-slate-100 capitalize">
                                                    {item.label.replace(/_/g, ' ')}
                                                </td>
                                                {/* Right Side: Value (e.g. ReactJS) */}
                                                <td className="px-4 py-3 font-semibold text-slate-800 capitalize">
                                                    {item.value}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {product.description && (
                                    <div className="p-2 bg-white text-right border-t border-slate-200">
                                        <a href="#description" className="text-xs text-[#2F3293] font-bold hover:underline">Read full description...</a>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Enquiry Now Button */}
                        <button 
                            onClick={() => setShowEnquiry(true)}
                            className="w-full bg-[#00a699] hover:bg-[#008f83] text-white py-4 rounded-lg font-bold text-lg uppercase tracking-wide shadow-lg flex items-center justify-center gap-2 transition-transform hover:-translate-y-1"
                        >
                            <Mail size={20}/> Send Enquiry Now
                        </button>
                    </div>

                    {/* ================= COL 3: SELLER CARD (Right) - Spans 3 ================= */}
                    <div className="lg:col-span-3">
                        <div className="border border-gray-200 rounded-xl p-5 shadow-lg bg-white sticky top-24">
                            <div className="flex items-start gap-3 mb-4">
                                <div className="w-14 h-14 bg-[#2F3293] rounded-full border-2 border-white shadow-md flex items-center justify-center font-bold text-xl text-white">
                                    {product.seller_name ? product.seller_name[0].toUpperCase() : 'S'}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 leading-tight text-lg">{product.seller_name || product.company_name || "Verified Seller"}</h4>
                                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500 font-medium">
                                        <MapPin size={12} className="text-red-500"/>
                                        {product.city || 'India'}
                                    </div>
                                </div>
                            </div>

                            {/* Ratings & Badges */}
                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-1 bg-yellow-50 w-fit px-2 py-1 rounded">
                                    <Star size={14} className="fill-yellow-400 text-yellow-400"/>
                                    <span className="text-sm font-bold text-slate-700">4.5/5</span>
                                    <span className="text-xs text-gray-400 ml-1">(Member)</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-[10px] font-bold bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100 flex items-center gap-1">
                                        <ShieldCheck size={10}/> TrustSEAL
                                    </span>
                                    <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 flex items-center gap-1">
                                        <CheckCircle2 size={10}/> Verified
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4 space-y-3">
                                <div className="text-xs text-gray-500 flex justify-between">
                                    <span className="font-bold text-slate-700">GST No:</span> 
                                    <span>07AABCU9603R1Z2</span>
                                </div>
                                <div className="text-xs text-gray-500 flex justify-between">
                                    <span className="font-bold text-slate-700">Member Since:</span> 
                                    <span>2015</span>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3">
                                <button 
                                    onClick={() => setShowEnquiry(true)}
                                    className="w-full bg-[#2F3293] hover:bg-[#23256e] text-white py-3 rounded-lg font-bold text-sm shadow-md transition-colors flex items-center justify-center gap-2"
                                >
                                    <Phone size={16}/> View Mobile Number
                                </button>
                                <button 
                                    onClick={() => setShowEnquiry(true)}
                                    className="w-full bg-white border border-[#2F3293] text-[#2F3293] hover:bg-[#2F3293] hover:text-white py-3 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
                                >
                                    <Mail size={16}/> Contact Supplier
                                </button>
                            </div>
                        </div>
                    </div>

                </div>

                {/* --- 3. DESCRIPTION SECTION --- */}
                <div id="description" className="mt-12 bg-white border border-gray-200 rounded-xl p-6 lg:p-10 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 mb-6 border-b pb-4 flex items-center gap-2">
                        <FileText size={20} className="text-[#2F3293]"/> Product Description
                    </h3>
                    <div 
                        className="prose prose-slate max-w-none text-slate-600 leading-relaxed text-sm lg:text-base"
                        dangerouslySetInnerHTML={{ __html: product.description || product.det || "No detailed description available for this product." }}
                    ></div>
                </div>

            </main>

            {/* --- ENQUIRY MODAL --- */}
            {showEnquiry && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 scale-100">
                        <div className="bg-[#2F3293] p-5 flex justify-between items-center text-white">
                            <div>
                                <h3 className="font-bold text-lg">Send Enquiry</h3>
                                <p className="text-xs text-blue-200">To: {product.seller_name || "Supplier"}</p>
                            </div>
                            <button onClick={() => setShowEnquiry(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <div className="p-6 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Your Requirement</label>
                                <textarea 
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:border-[#2F3293] focus:ring-1 focus:ring-[#2F3293] outline-none text-sm h-28 resize-none bg-gray-50" 
                                    defaultValue={`Hi, I am interested in ${product.pname}. Please send me the best price and details.`}
                                ></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Name</label>
                                    <input type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:border-[#2F3293] outline-none text-sm bg-gray-50" placeholder="Your Name" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Mobile</label>
                                    <input type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:border-[#2F3293] outline-none text-sm bg-gray-50" placeholder="+91 XXXXX XXXXX" />
                                </div>
                            </div>
                            <button className="w-full bg-[#00a699] hover:bg-[#008f83] text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                                Send Enquiry Now
                            </button>
                            <p className="text-[10px] text-center text-gray-400">By clicking send, you agree to our Terms & Conditions.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetails;