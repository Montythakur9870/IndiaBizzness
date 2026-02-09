import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BlogService, SERVER_URL } from '../../service/api';
import { 
  Calendar, User, Clock, ChevronRight, Share2, Loader2, 
  AlertCircle, ArrowLeft, Bookmark, Facebook, Twitter, 
  Linkedin, Link2, Eye, ScrollText
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const BlogDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // --- Scroll Progress Logic ---
  const handleScroll = () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const currentProgress = (window.scrollY / totalHeight) * 100;
    setScrollProgress(currentProgress);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/1200x800?text=Indiabizzness";
    if (path.startsWith('http')) return path;
    return `${SERVER_URL}/uploads/blogimages/blog/${path.replace(/\\/g, '/')}`;
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
        try {
            const res = await BlogService.getBySlug(slug);
            if (res.data.success && res.data.blog) {
                setBlog(res.data.blog);
                fetchRelated(res.data.blog.id);
                setLoading(false);
                return;
            }
        } catch (err) { console.warn("Slug fetch failed, trying fallback..."); }

        const allRes = await BlogService.getAll();
        if (allRes.data.success) {
            const foundBlog = allRes.data.blogs.find(b => b.slug === slug);
            if (foundBlog) {
                setBlog(foundBlog);
                fetchRelated(foundBlog.id, allRes.data.blogs);
            } else { setError("Blog not found"); }
        }
    } catch (error) { setError("Failed to load details."); }
    finally { setLoading(false); }
  };

  const fetchRelated = async (currentId, allBlogs = null) => {
      try {
          let blogs = allBlogs;
          if (!blogs) {
              const res = await BlogService.getAll();
              blogs = res.data.success ? res.data.blogs : [];
          }
          setRelatedBlogs(blogs.filter(b => b.id !== currentId && b.displayflag === 1).slice(0, 4));
      } catch (err) { console.error(err); }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  if (loading) return (
    <div className="h-screen bg-slate-50 flex flex-col justify-center items-center">
        <div className="relative flex items-center justify-center">
            <div className="w-20 h-20 border-4 border-slate-200 border-t-[#2F3293] rounded-full animate-spin"></div>
            <Loader2 className="absolute text-[#2F3293] animate-pulse" size={30}/>
        </div>
        <p className="mt-4 font-bold text-[#2F3293] animate-pulse uppercase tracking-[0.2em] text-xs">Loading Insight...</p>
    </div>
  );

  if (error || !blog) return (
    <div className="h-screen flex flex-col justify-center items-center text-center px-4 bg-slate-50">
        <AlertCircle className="text-red-500 mb-4" size={60}/>
        <h2 className="text-3xl font-black text-slate-800">Article Disappeared!</h2>
        <p className="text-slate-500 mt-2 max-w-md">We couldn't find the blog post you're looking for. It might have been moved.</p>
        <button onClick={() => navigate('/blogs')} className="mt-8 px-10 py-4 bg-[#2F3293] text-white rounded-full font-bold shadow-2xl hover:bg-blue-900 transition-all">
            Browse All Blogs
        </button>
    </div>
  );

  return (
    <div className="bg-[#FBFBFE] min-h-screen selection:bg-blue-100">
      {/* 🚀 Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1.5 z-[100] bg-slate-100">
        <div className="h-full bg-linear-to-r from-blue-600 to-[#2F3293] transition-all duration-150" style={{ width: `${scrollProgress}%` }}></div>
      </div>

      {/* 🎭 Hero Header */}
      <header className="relative w-full h-[60vh] flex items-center justify-center overflow-hidden bg-slate-900">
        <img src={getImageUrl(blog.image)} className="absolute w-full h-full object-cover opacity-50 scale-105" alt="Hero" />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
        
        <div className="container mx-auto px-4 relative z-10 text-center text-white max-w-4xl">
            <div className="inline-flex items-center gap-2 bg-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
               <ScrollText size={14}/> Trending Article
            </div>
            <h1 className="text-4xl md:text-6xl font-black leading-tight drop-shadow-2xl">
                {blog.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm font-medium text-white/80">
                <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md border border-white/10"><Calendar size={16} className="text-blue-300"/> {new Date(blog.date).toDateString()}</span>
                <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md border border-white/10"><Clock size={16} className="text-blue-300"/> 6 Mins Read</span>
                <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md border border-white/10"><User size={16} className="text-blue-300"/> By Admin</span>
            </div>
        </div>
      </header>

      {/* 📖 Main Content Grid */}
      <div className="container mx-auto px-4 max-w-7xl flex flex-col lg:flex-row gap-12 mt-[-60px] relative z-20">
        
        {/* LEFT: Content (70%) */}
        <div className="w-full lg:w-[68%]">
            <div className="bg-white rounded-3xl p-6 md:p-12 shadow-2xl shadow-slate-200/50 border border-slate-100 relative">
                
                {/* Floating Share (Desktop Only) */}
                <div className="hidden xl:flex flex-col gap-4 absolute -left-20 top-10">
                    <button onClick={copyLink} className="p-3 bg-white rounded-full shadow-lg text-slate-400 hover:text-blue-600 hover:scale-110 transition-all"><Link2 size={22}/></button>
                    <button className="p-3 bg-white rounded-full shadow-lg text-slate-400 hover:text-blue-700 hover:scale-110 transition-all"><Facebook size={22}/></button>
                    <button className="p-3 bg-white rounded-full shadow-lg text-slate-400 hover:text-sky-500 hover:scale-110 transition-all"><Twitter size={22}/></button>
                </div>

                {/* Article Typography */}
                <article className="prose prose-lg md:prose-xl max-w-none 
                    prose-headings:text-[#2F3293] prose-headings:font-black
                    prose-p:text-slate-600 prose-p:leading-relaxed
                    prose-img:rounded-3xl prose-img:shadow-2xl">
                    <div dangerouslySetInnerHTML={{ __html: blog.comment || "<p>No content available.</p>" }} />
                </article>

                {/* Bottom Tags/Share */}
                <div className="mt-16 pt-8 border-t border-slate-100 flex flex-wrap justify-between items-center gap-6">
                    <div className="flex gap-2">
                        {['Machinery', 'Business', 'Growth'].map(tag => (
                            <span key={tag} className="px-4 py-1.5 bg-slate-50 text-slate-500 text-xs font-bold rounded-lg border border-slate-100">#{tag}</span>
                        ))}
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-slate-400">Share:</span>
                        <div className="flex gap-2">
                             <button onClick={copyLink} className="p-2 bg-blue-50 text-[#2F3293] rounded-lg"><Share2 size={18}/></button>
                             <button className="p-2 bg-blue-50 text-[#2F3293] rounded-lg"><Bookmark size={18}/></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* RIGHT: Sidebar (32%) */}
        <aside className="w-full lg:w-[32%] space-y-8">
            <div className="sticky top-24 space-y-8">
                
              

                {/* 🔥 Recommended Posts */}
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/20">
                    <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center justify-between">
                        Recommended <div className="h-1 w-10 bg-[#2F3293] rounded-full"></div>
                    </h3>
                    <div className="space-y-6">
                        {relatedBlogs.map((item) => (
                            <div 
                                key={item.id} 
                                onClick={() => navigate(`/blog/${item.slug}`)}
                                className="group cursor-pointer flex gap-4 items-center"
                            >
                                <div className="w-20 h-16 shrink-0 rounded-xl overflow-hidden shadow-md">
                                    <img src={getImageUrl(item.image)} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                </div>
                                <div className="flex-1">
                                    <h5 className="text-xs font-black text-slate-700 group-hover:text-[#2F3293] line-clamp-2 transition-colors">{item.title}</h5>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 flex items-center gap-1"><Clock size={10}/> 5 Min</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 📦 Post Requirement CTA */}
                <div className="bg-slate-900 rounded-3xl p-8 text-center text-white relative overflow-hidden group">
                    <img src="https://www.transparenttextures.com/patterns/dark-matter.png" className="absolute inset-0 opacity-30" alt="pattern"/>
                    <h3 className="text-xl font-bold mb-4 relative z-10">Selling Machinery?</h3>
                    <p className="text-slate-400 text-sm mb-6 relative z-10">Get instant quotes from verified buyers across India.</p>
                    <button 
                        onClick={() => navigate('/post-your-requirement')}
                        className="w-full bg-[#2F3293] text-white font-bold py-4 rounded-2xl hover:bg-blue-800 hover:shadow-2xl transition-all relative z-10 flex items-center justify-center gap-2"
                    >
                        Post Listing Now <ChevronRight size={18}/>
                    </button>
                </div>
            </div>
        </aside>
      </div>
      
      {/* 🏁 Footer Spacer */}
      <div className="py-10"></div>
    </div>
  );
};

export default BlogDetails;