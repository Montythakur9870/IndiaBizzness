import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ChevronRight,
  ArrowRight,
  Loader2,
  Home,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Search,
  BoxSelect,
  Verified,
  ShieldCheck,
} from "lucide-react";
import {
  getCategoryBySlugApi,
  getSubCategories,
  SERVER_URL,
} from "../service/api";

const SubCategoryListing = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const getImageUrl = (imageName) => {
    if (!imageName) return null;
    if (imageName.startsWith("http")) return imageName;
    return `${SERVER_URL}/uploads/categoryimages/${imageName}`;
  };

  useEffect(() => {
    if (categorySlug) fetchData();
    window.scrollTo(0, 0);
  }, [categorySlug]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const catRes = await getCategoryBySlugApi(categorySlug);
      if (catRes.data.success) {
        const catData = catRes.data.category;
        setCategory(catData);
        if (catData?.id) {
          const subRes = await getSubCategories(1, "", catData.id, "all");
          if (subRes.data.success) {
            setSubCategories(subRes.data.subcategories || []);
          }
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSubCategories = subCategories.filter((sub) =>
    sub.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-[#2F3293] mb-4" size={40} />
        <p className="text-gray-400 text-sm font-medium animate-pulse tracking-widest uppercase">
          Loading...
        </p>
      </div>
    );

  if (!category) return null;

  return (
    <div className="min-h-screen bg-[#FDFDFF] font-sans pb-20 overflow-x-hidden">
      {/* ================= HERO SECTION (Mobile Optimized) ================= */}
      <div className="relative w-full min-h-[400px] md:min-h-[500px] flex items-center bg-[#0a0c1a] px-4 py-12 md:py-24">
        {/* Background Effects */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-0 w-[60%] h-[60%] bg-[#2F3293] opacity-20 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-indigo-600 opacity-10 blur-[100px] rounded-full"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row items-center gap-8 md:gap-16">
            {/* --- LEFT: RESPONSIVE IMAGE CARD --- */}
            <div className="w-full max-w-[280px] sm:max-w-[340px] md:max-w-[400px] lg:shrink-0 order-2 lg:order-1">
              <div className="relative z-10 animate-float">
                <div className="absolute -inset-4 md:-inset-6 border-2 border-dashed border-white/10 rounded-[40px] z-0 animate-spin-slow opacity-30"></div>

                <div className="relative aspect-square rounded-[30px] md:rounded-[40px] overflow-hidden bg-white/5 backdrop-blur-xl border border-white/20 p-4 md:p-6 shadow-2xl">
                  <div className="w-full h-full rounded-[25px] bg-white flex items-center justify-center p-4 md:p-8">
                    {category.image ? (
                      <img
                        src={getImageUrl(category.image)}
                        className="w-full h-full object-contain transition-transform duration-700 hover:scale-110"
                        alt={category.name}
                      />
                    ) : (
                      <span className="text-7xl md:text-9xl font-black text-slate-100">
                        {category.name.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Mobile-Friendly Badge */}
                  <div className="absolute -bottom-2 -right-2 md:-bottom-4 md:-right-4 bg-gradient-to-br from-[#ff9f43] to-[#ff6a00] text-white p-3 md:p-5 rounded-2xl md:rounded-3xl shadow-2xl flex items-center gap-3 border-2 md:border-4 border-[#0a0c1a]">
                    <div className="h-8 w-8 md:h-12 md:w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <LayoutGrid size={18} className="md:w-6 md:h-6" />
                    </div>
                    <div className="leading-none">
                      <p className="text-lg md:text-2xl font-black">
                        {subCategories.length}
                      </p>
                      <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-wider opacity-90">
                        Types
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* --- RIGHT: CONTENT (Mobile Centered -> Desktop Left) --- */}
            <div className="flex-1 text-center lg:text-left order-1 lg:order-2">
              <nav className="flex items-center justify-center lg:justify-start gap-2 text-blue-400 text-[10px] md:text-xs font-bold uppercase tracking-widest mb-4 md:mb-6">
                <Link
                  to="/"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <Home size={12} /> Home
                </Link>
                <ChevronRight size={12} className="text-slate-600" />
                <span className="text-white border-b border-orange-500/50 pb-0.5">
                  {category.name}
                </span>
              </nav>

              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight mb-4 md:mb-8 leading-tight capitalize">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-white">
                  {category.name}
                </span>
              </h1>

              <div className="relative pl-0 lg:pl-6 lg:border-l-4 lg:border-orange-500/70 max-w-3xl mx-auto lg:mx-0">
                <div
                  className={`text-slate-300 text-sm md:text-lg leading-relaxed transition-all duration-500 overflow-hidden ${isDescExpanded ? "max-h-[1000px]" : "max-h-20 md:max-h-24"}`}
                >
                  {category.description ? (
                    <div
                      dangerouslySetInnerHTML={{ __html: category.description }}
                      className="prose prose-invert prose-p:text-slate-300 prose-sm md:prose-base max-w-none text-center lg:text-left"
                    />
                  ) : (
                    <p>
                      Verified global manufacturers for {category.name}{" "}
                      solutions.
                    </p>
                  )}
                </div>
                {category.description?.length > 100 && (
                  <button
                    onClick={() => setIsDescExpanded(!isDescExpanded)}
                    className="mt-4 text-[10px] md:text-xs font-bold text-orange-400 uppercase tracking-widest"
                  >
                    {isDescExpanded ? "Show Less" : "Read Full Description"}
                  </button>
                )}
              </div>

              {/* Trust Badges - Hidden on small mobile to save space */}
              <div className="hidden sm:flex mt-8 md:mt-12 flex-wrap justify-center lg:justify-start gap-6 opacity-60">
                <div className="flex items-center gap-2 text-white text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  <Verified size={14} className="text-blue-400" /> Verified
                  Suppliers
                </div>
                <div className="flex items-center gap-2 text-white text-[10px] md:text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck size={14} className="text-green-400" /> Quality
                  Control
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SUB-CATEGORY LISTING ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 md:-mt-12 relative z-20">
        {/* Search Bar - Responsive Padding */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-3 md:p-5 mb-8 md:mb-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg bg-indigo-50 flex items-center justify-center text-[#2F3293]">
              <LayoutGrid size={18} className="md:w-5 md:h-5" />
            </div>
            <h2 className="text-slate-800 font-black text-base md:text-xl">
              Categories
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 md:py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
            />
          </div>
        </div>

        {/* Grid Display - Breakpoints adjusted for all screens */}
        {filteredSubCategories.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8">
            {filteredSubCategories.map((sub, idx) => (
              <div
                key={sub.id}
                onClick={() => navigate(`/product/${categorySlug}/${sub.slug}`)}
                className="group bg-white rounded-2xl md:rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-[#2F3293]/10 overflow-hidden cursor-pointer transition-all duration-500 flex flex-col"
              >
                {/* Responsive Rectangular Box */}
                <div className="h-32 sm:h-40 md:h-48 w-full bg-slate-50 relative overflow-hidden flex items-center justify-center p-4 md:p-6">
                  {sub.image ? (
                    <img
                      src={getImageUrl(sub.image)}
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                      alt={sub.name}
                    />
                  ) : (
                    <BoxSelect size={32} className="text-slate-200" />
                  )}
                </div>

                {/* Card Content */}
                <div className="p-4 md:p-6 flex flex-col items-center text-center relative bg-white flex-grow">
                  <div className="h-1 w-4 bg-slate-100 rounded-full mb-3 group-hover:bg-orange-500 transition-all duration-300"></div>

                  <h3 className="text-xs md:text-sm lg:text-base font-black text-slate-700 group-hover:text-[#2F3293] transition-colors line-clamp-2 leading-tight min-h-[2rem] md:min-h-[2.5rem] mb-2 md:mb-4">
                    {sub.name}
                  </h3>

                  <div className="flex items-center gap-1 text-[8px] md:text-[10px] font-black text-slate-400 group-hover:text-orange-500 uppercase tracking-widest transition-colors">
                    View{" "}
                    <ArrowRight
                      size={10}
                      className="md:w-3 md:h-3 transform group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <Search size={40} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-500 font-bold">No results found.</p>
          </div>
        )}
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .animate-float { animation: float 5s ease-in-out infinite; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 15s linear infinite; }
      `,
        }}
      />
    </div>
  );
};

export default SubCategoryListing;
