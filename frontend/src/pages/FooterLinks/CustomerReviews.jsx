import React, { useState, useEffect } from 'react';
import { 
  Star, Plus, X, Camera, Loader2, MapPin, BadgeCheck, 
  ChevronRight, Send, MessageCircle
} from 'lucide-react';
import { ReviewService, SERVER_URL } from '../../service/api'; 
import { toast } from 'react-hot-toast';

const PRIMARY_COLOR = "#2F3293"; 

const CustomerReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [visibleCount, setVisibleCount] = useState(9);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({ name: '', rating: 5, message: '', city: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${SERVER_URL}/${path.replace(/\\/g, '/')}`;
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await ReviewService.getPublic();
      setReviews(res.data.data || res.data.reviews || []);
    } catch (err) {
      console.error("Failed to load reviews", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('rating', form.rating);
    formData.append('message', form.message);
    formData.append('city', form.city);
    if (imageFile) formData.append('image', imageFile); 

    try {
      const res = await ReviewService.create(formData);
      if (res.data.success) {
        toast.success("Review submitted for verification!");
        setForm({ name: '', rating: 5, message: '', city: '' });
        setImageFile(null);
        setImagePreview(null);
        setShowModal(false);
        fetchReviews();
      }
    } catch (err) {
      toast.error("Submit failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      
      {/* 🚀 Header Area */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
                        <MessageCircle className="text-[#2F3293]" size={28} /> User Reviews
                    </h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium italic">Genuine feedback from our business community</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)} 
                    className="w-full md:w-auto bg-[#2F3293] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    <Plus size={16} strokeWidth={3} /> Rate Your Experience
                </button>
            </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-10">
        {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#2F3293]" size={40} /></div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {reviews.slice(0, visibleCount).map((review) => (
                    <div key={review.id || review._id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-blue-300 transition-all group">
                        <div>
                            {/* User Info & Rating */}
                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-100 shrink-0">
                                        <img 
                                            src={review.image ? getFullUrl(review.image) : `https://ui-avatars.com/api/?name=${review.name}&background=f1f5f9&color=2F3293&size=100`} 
                                            alt={review.name} 
                                            className="w-full h-full object-cover" 
                                        />
                                    </div>
                                    <div className="overflow-hidden">
                                        <h3 className="font-black text-slate-800 text-[13px] truncate uppercase leading-none">{review.name}</h3>
                                        <p className="text-[10px] font-bold text-slate-400 mt-1 flex items-center gap-1">
                                            <MapPin size={10} /> {review.city || 'India'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className="flex text-amber-400">
                                        {[...Array(5)].map((_, i) => <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "" : "text-slate-200"} />)}
                                    </div>
                                    <span className="text-[9px] font-bold text-emerald-500 mt-1 flex items-center gap-0.5">
                                        <BadgeCheck size={10} /> Verified
                                    </span>
                                </div>
                            </div>
                            
                            {/* Review Body */}
                            <p className="text-slate-600 text-[13px] leading-relaxed font-medium line-clamp-4">
                                {review.message}
                            </p>
                        </div>
                        
                        {/* Footer - Date/System */}
                        <div className="mt-5 flex items-center justify-between text-[9px] font-bold text-slate-300 uppercase tracking-widest">
                            <span>Posted on Indiabizzness</span>
                            <span>#Review</span>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {reviews.length > visibleCount && (
            <div className="mt-12 text-center">
                <button 
                    onClick={() => setVisibleCount(prev => prev + 6)}
                    className="px-10 py-3 rounded-full border-2 border-slate-200 bg-white text-slate-600 font-black text-xs uppercase tracking-widest hover:border-[#2F3293] hover:text-[#2F3293] transition-all"
                >
                    Show More Reviews
                </button>
            </div>
        )}
      </div>

      {/* 🖼️ Professional Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#2F3293]">Write a Review</h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Your Name</label>
                    <input type="text" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#2F3293] rounded-lg outline-none font-bold text-sm" placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Your City</label>
                    <input type="text" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#2F3293] rounded-lg outline-none font-bold text-sm" placeholder="City" value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
                  </div>
              </div>

              <div className="space-y-2 text-center py-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">Rating</label>
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button type="button" key={star} onClick={() => setForm({...form, rating: star})} className={`transition-all ${star <= form.rating ? 'text-amber-400 scale-110' : 'text-slate-200'}`}>
                        <Star size={22} fill={star <= form.rating ? "currentColor" : "none"} strokeWidth={2} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">Comment</label>
                <textarea required rows="3" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:border-[#2F3293] rounded-lg outline-none resize-none font-bold text-sm" placeholder="Share your experience..." value={form.message} onChange={e => setForm({...form, message: e.target.value})}></textarea>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                  <label className="w-full cursor-pointer flex items-center justify-between px-4 py-3 bg-slate-50 rounded-xl border border-dashed border-slate-300 hover:border-[#2F3293]">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-white shadow-sm flex items-center justify-center overflow-hidden">
                          {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" /> : <Camera size={16} className="text-slate-300" />}
                        </div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Add Photo</span>
                    </div>
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                  </label>
                  
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#2F3293] text-white font-black py-4 rounded-xl shadow-lg active:scale-95 disabled:opacity-50 uppercase text-xs tracking-widest flex items-center justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Send size={14} />} Submit Review
                  </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerReviews;