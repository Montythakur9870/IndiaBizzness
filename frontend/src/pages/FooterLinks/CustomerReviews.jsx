import React, { useState, useEffect } from 'react';
import { 
  Star, Quote, Plus, X, CheckCircle, Camera, Loader2, MessageSquare, Calendar, Send, Award, ThumbsUp, UserCheck, MapPin 
} from 'lucide-react';
import { ReviewService, SERVER_URL } from '../../service/api'; 
import { toast } from 'react-hot-toast';

const PRIMARY_COLOR = "#2F3293"; 

const CustomerReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form States - Added city
  const [form, setForm] = useState({ name: '', rating: 5, message: '', city: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitStatus, setSubmitStatus] = useState(null); 
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getFullUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const cleanPath = path.replace(/\\/g, '/');
    return `${SERVER_URL}/${cleanPath}`;
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await ReviewService.getPublic();
        const reviewsData = res.data.data || res.data.reviews || [];
        setReviews(reviewsData);
      } catch (err) {
        console.error("Failed to load reviews", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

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
    formData.append('city', form.city); // ✅ Append city
    if (imageFile) formData.append('image', imageFile); 

    try {
      const res = await ReviewService.create(formData);
      if (res.data.success) {
        setSubmitStatus('success');
        toast.success("Review sent successfully!");
        setForm({ name: '', rating: 5, message: '', city: '' });
        setImageFile(null);
        setImagePreview(null);
        setTimeout(() => { setShowModal(false); setSubmitStatus(null); }, 2500);
      }
    } catch (err) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans pb-24 text-[#1A1A1A]">
      <div className="bg-slate-900 py-16 text-center relative overflow-hidden border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-white">
            <h1 className="text-4xl md:text-6xl font-black mb-6">Partner Testimonials</h1>
            <button onClick={() => setShowModal(true)} className="bg-white text-[#2F3293] flex items-center gap-3 px-10 py-4 rounded-2xl font-black shadow-2xl hover:scale-105 transition-all mx-auto uppercase text-xs">
              <Plus size={18} /> Share Your Review
            </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-10 relative z-20 space-y-12">
        {reviews.slice(0, visibleCount).map((review) => (
          <div key={review.id || review._id} className="bg-white rounded-[3rem] p-8 md:p-14 shadow-xl border-4 border-white flex flex-col md:flex-row gap-10 relative group">
            <div className="shrink-0 flex flex-col items-center">
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-[2.5rem] overflow-hidden border-[10px] border-slate-50 shadow-2xl mb-5">
                  <img src={review.image ? getFullUrl(review.image) : `https://ui-avatars.com/api/?name=${review.name}&background=2F3293&color=fff&size=200`} alt={review.name} className="w-full h-full object-cover" />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                  <UserCheck size={12} fill="currentColor" className="text-white" /> Verified
              </div>
            </div>

            <div className="flex-1 text-center md:text-left flex flex-col justify-center">
              <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                  <div>
                    <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase">{review.name}</h3>
                    {/* ✅ Display City */}
                    {review.city && (
                      <div className="flex items-center justify-center md:justify-start gap-2 mt-2 text-slate-500 font-bold text-xs">
                        <MapPin size={14} className="text-[#2F3293]" /> {review.city}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 text-amber-400 bg-white shadow-lg px-4 py-2 rounded-2xl border border-slate-100">
                    {[...Array(5)].map((_, i) => <Star key={i} size={18} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "" : "text-amber-200"} />)}
                  </div>
              </div>
              <p className="text-slate-600 text-xl leading-relaxed italic font-medium mb-10">"{review.message}"</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-white/20">
            <div style={{ backgroundColor: PRIMARY_COLOR }} className="px-8 py-5 text-white flex justify-between items-center shrink-0">
                <h3 className="text-sm font-black uppercase tracking-[0.2em]">Post Experience</h3>
                <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity</label>
                    <input type="text" required className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-xl outline-none font-bold text-slate-800 text-sm shadow-inner" placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                    <input type="text" required className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-xl outline-none font-bold text-slate-800 text-sm shadow-inner" placeholder="e.g. Noida" value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
                  </div>
              </div>
              <div className="space-y-1.5 text-center">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Select Rating</label>
                <div className="flex gap-2.5 justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button type="button" key={star} onClick={() => setForm({...form, rating: star})} className={`transition-all ${star <= form.rating ? 'text-amber-400 scale-110' : 'text-slate-200'}`}><Star size={24} fill={star <= form.rating ? "currentColor" : "none"} /></button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Message</label>
                <textarea required rows="2" className="w-full px-5 py-3 bg-slate-50 border-2 border-transparent focus:border-[#2F3293] focus:bg-white rounded-xl outline-none resize-none font-bold text-slate-800 text-sm shadow-inner" placeholder="Trade experience..." value={form.message} onChange={e => setForm({...form, message: e.target.value})}></textarea>
              </div>
              <div className="flex items-center gap-5">
                  <label className="flex-1 cursor-pointer flex items-center gap-3 bg-slate-50 p-2 rounded-xl border-2 border-dashed border-slate-200">
                    <div className="w-10 h-10 rounded bg-white flex items-center justify-center shrink-0">
                      {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" /> : <Camera size={18} className="text-slate-300" />}
                    </div>
                    <span className="text-[9px] font-black text-[#2F3293] uppercase">Logo/Photo</span>
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                  </label>
                  <button type="submit" disabled={isSubmitting} style={{ backgroundColor: PRIMARY_COLOR }} className="flex-1 text-white font-black py-4 rounded-xl shadow-xl shadow-blue-900/20 active:scale-95 disabled:opacity-50 uppercase text-[10px] tracking-widest">
                    {isSubmitting ? "..." : "Publish Review"}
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