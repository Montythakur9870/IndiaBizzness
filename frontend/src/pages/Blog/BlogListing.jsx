import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BlogService, SERVER_URL } from '../../service/api';
import { Calendar, User, ArrowRight, Loader2, Sparkles, Newspaper } from 'lucide-react';

const BlogListing = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/1200x800?text=Indiabizzness";
    if (path.startsWith('http')) return path;
    return `${SERVER_URL}/uploads/blogimages/blog/${path.replace(/\\/g, '/')}`;
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const res = await BlogService.getAll();
      if (res.data.success) {
        const activeBlogs = res.data.blogs.filter(b => b.displayflag === 1);
        setBlogs(activeBlogs);
      }
    } catch (error) {
      console.error("Error fetching blogs", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid h-screen place-items-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-4">
            <div className="relative">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-slate-200 border-t-[#2F3293]"></div>
                <Newspaper className="absolute inset-0 m-auto text-[#2F3293] animate-pulse" size={24} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-[#2F3293]">Syncing Insights...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] selection:bg-blue-100 selection:text-[#2F3293]">
      
      {/* --- HERO DECORATION --- */}
      <div className="absolute top-0 left-0 h-[500px] w-full bg-linear-to-b from-blue-50/50 to-transparent pointer-events-none"></div>

      <div className="container relative mx-auto max-w-7xl px-4 py-20">
        
        {/* --- HEADER SECTION --- */}
        <header className="mb-20 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-[#2F3293] ring-1 ring-blue-100">
                <Sparkles size={12} /> The Knowledge Hub
            </div>
            <h1 className="mb-6 text-4xl font-black tracking-tight text-slate-900 md:text-6xl">
                Market <span className="text-[#2F3293]">Insights</span> & News
            </h1>
            <p className="mx-auto max-w-2xl text-lg font-medium leading-relaxed text-slate-500">
                Discover expert perspectives, industry trends, and strategic advice to accelerate your machinery business.
            </p>
        </header>

        {/* --- BLOG GRID --- */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog, index) => (
            <div 
              key={blog.id} 
              onClick={() => navigate(`/blog/${blog.slug}`)}
              className={`group relative flex flex-col overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-2xl shadow-slate-200/50 transition-all duration-500 hover:-translate-y-3 hover:shadow-blue-900/10 cursor-pointer ${
                index === 0 ? "md:col-span-2 lg:flex-row" : ""
              }`}
            >
              {/* Image Section */}
              <div className={`relative overflow-hidden ${index === 0 ? "lg:w-1/2" : "h-64"}`}>
                <img 
                  src={getImageUrl(blog.image)} 
                  alt={blog.title} 
                  className="h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>
                
                {/* Badge */}
                <div className="absolute top-6 left-6 rounded-2xl bg-white/90 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-[#2F3293] backdrop-blur-md shadow-sm">
                  {index === 0 ? "Featured Post" : "Machinery Update"}
                </div>
              </div>

              {/* Content Section */}
              <div className={`flex flex-col p-8 md:p-10 ${index === 0 ? "lg:w-1/2" : ""}`}>
                {/* Meta */}
                <div className="mb-6 flex items-center gap-6 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-blue-500" />
                    <span>{new Date(blog.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-blue-500" />
                    <span>Editorial Team</span>
                  </div>
                </div>

                {/* Title */}
                <h3 className={`font-black text-slate-800 transition-colors group-hover:text-[#2F3293] ${
                    index === 0 ? "mb-6 text-2xl md:text-3xl" : "mb-4 text-xl"
                }`}>
                  {blog.title}
                </h3>

                {/* Description */}
                <p className="mb-8 line-clamp-3 text-sm font-medium leading-relaxed text-slate-500">
                  {blog.meta_description || "Explore deep dives into the latest industrial shifts and machinery innovations affecting the global market today..."}
                </p>

                {/* Action Button */}
                <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#2F3293]">
                    <span className="relative">
                        Read Story
                        <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-[#2F3293] transition-all duration-300 group-hover:w-full"></span>
                    </span>
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-2" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- EMPTY STATE --- */}
        {blogs.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed border-slate-200 py-32 text-center">
                <div className="mb-6 rounded-full bg-slate-50 p-6 text-slate-300">
                    <Newspaper size={48} />
                </div>
                <h3 className="text-2xl font-black text-slate-800">The newsroom is quiet.</h3>
                <p className="mt-2 font-medium text-slate-400">Stay tuned for the latest industry revelations!</p>
            </div>
        )}

        {/* --- NEWSLETTER CTA --- */}
        <div className="mt-32 rounded-[3rem] bg-[#2F3293] p-10 md:p-20 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl"></div>
            <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl"></div>
            
            <div className="relative z-10 mx-auto max-w-3xl">
                <h2 className="mb-6 text-3xl font-black md:text-5xl">Never miss a beat.</h2>
                <p className="mb-10 text-lg font-medium text-blue-100/80">Get the most critical industrial insights delivered straight to your inbox every week.</p>
                <form className="flex flex-col gap-4 sm:flex-row shadow-2xl shadow-black/20 p-2 bg-white/10 rounded-3xl backdrop-blur-md">
                    <input 
                        type="email" 
                        placeholder="business@email.com" 
                        className="flex-1 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-slate-800 outline-none transition-all focus:ring-4 focus:ring-blue-400/30"
                    />
                    <button className="rounded-2xl bg-slate-900 px-8 py-4 text-xs font-black uppercase tracking-widest transition-all hover:bg-black hover:scale-105 active:scale-95">
                        Subscribe Now
                    </button>
                </form>
            </div>
        </div>

      </div>
    </div>
  );
};

export default BlogListing;