import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { 
  Menu, Search, Bell, User, ChevronDown, 
  Box, Layers, Tag, Loader2, X 
} from 'lucide-react';
import AdminSidebar from './components/AdminSidebar';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import ScrollToTop from '../../components/ScrollToTop';

// API Imports for Global Search
import { 
  getAllProductsAdminApi, 
  getCategories, 
  getSubCategories,
  SERVER_URL 
} from '../../service/api';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // Sidebar State
  const [isSidebarOpen, setSidebarOpen] = useState(false); 
  const [isCollapsed, setCollapsed] = useState(false); 
  
  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Ref to detect clicks outside search box
  const searchRef = useRef(null);

  // --- 1. Handle Click Outside to Close Dropdown ---
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- 2. Global Search Logic (Debounced) ---
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 1) {
        setIsSearching(true);
        setShowSuggestions(true);
        try {
          // Run all 3 search APIs in parallel
          const [productsRes, catsRes, subCatsRes] = await Promise.all([
            getAllProductsAdminApi(1, 5, searchQuery), // Limit 5 products
            getCategories(1, searchQuery, 5),          // Limit 5 categories
            getSubCategories(1, searchQuery, '', 5)    // Limit 5 subcategories
          ]);

          const combinedResults = [];

          // Format Products
          if (productsRes.data?.success) {
            productsRes.data.products.forEach(p => {
              combinedResults.push({
                id: p.id,
                name: p.name,
                type: 'Product',
                image: p.image,
                link: `/admin/edit-product/${p.id}` // Link to Edit Product
              });
            });
          }

          // Format Categories
          if (catsRes.data?.success) {
            catsRes.data.categories.forEach(c => {
              combinedResults.push({
                id: c.id,
                name: c.name,
                type: 'Category',
                image: c.image,
                link: `/admin/categories` // Link to Category Manager (List)
              });
            });
          }

          // Format SubCategories
          if (subCatsRes.data?.success) {
            subCatsRes.data.subcategories.forEach(s => {
              combinedResults.push({
                id: s.id,
                name: s.name,
                type: 'SubCategory',
                image: s.image,
                link: `/admin/subcategories` // Link to SubCategory Manager (List)
              });
            });
          }

          setSearchResults(combinedResults);
        } catch (error) {
          console.error("Global Search Error:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowSuggestions(false);
      }
    }, 400); // 400ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // --- 3. Handle Navigation on Click ---
  const handleResultClick = (result) => {
    setSearchQuery(""); // Clear search
    setShowSuggestions(false);
    navigate(result.link);
    
    // Optional: Show toast for better UX
    if(result.type === 'Product') toast.success(`Opening Product: ${result.name}`);
    else toast.success(`Navigating to ${result.type} Manager`);
  };

  // Helper to get Icon based on type
  const getTypeIcon = (type) => {
    switch(type) {
      case 'Product': return <Box size={14} className="text-blue-500"/>;
      case 'Category': return <Layers size={14} className="text-orange-500"/>;
      case 'SubCategory': return <Tag size={14} className="text-green-500"/>;
      default: return <Search size={14}/>;
    }
  };

  // Helper for Images
  const getImageUrl = (path) => {
      if (!path) return null;
      return path.startsWith('http') ? path : `${SERVER_URL}/uploads/${path.replace('uploads/', '')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      {/* Sidebar Component */}
      <AdminSidebar 
        isOpen={isSidebarOpen} 
        isCollapsed={isCollapsed}
        toggleCollapse={() => setCollapsed(!isCollapsed)}
        onClose={() => setSidebarOpen(false)} 
        logout={logout} 
      />

      {/* Main Content Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
        
        {/* --- HEADER --- */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 shadow-sm">
          
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu size={24} />
            </button>

            {/* 🔥 FUNCTIONAL GLOBAL SEARCH BAR */}
            <div className="relative w-full max-w-lg" ref={searchRef}>
              <div className="relative flex items-center">
                <Search className="absolute left-3 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search Products, Categories, Sub-Categories..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
                  className="w-full pl-10 pr-10 py-2.5 bg-gray-100 border-transparent focus:bg-white focus:border-[#2F3293] focus:ring-2 focus:ring-blue-100 rounded-xl outline-none transition-all text-sm font-medium text-slate-700"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3 text-gray-400 hover:text-gray-600">
                        <X size={16}/>
                    </button>
                )}
              </div>

              {/* 🔥 SEARCH SUGGESTIONS DROPDOWN */}
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                    
                    {isSearching ? (
                        <div className="p-4 flex items-center justify-center text-gray-500 gap-2">
                            <Loader2 size={18} className="animate-spin text-[#2F3293]"/> Searching...
                        </div>
                    ) : searchResults.length > 0 ? (
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar py-2">
                            <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                Top Results
                            </div>
                            {searchResults.map((item, index) => (
                                <div 
                                    key={`${item.type}-${item.id}`} 
                                    onClick={() => handleResultClick(item)}
                                    className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 border-b border-gray-50 last:border-0 transition-colors group"
                                >
                                    {/* Thumbnail or Icon Placeholder */}
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0 border border-gray-200">
                                        {getImageUrl(item.image) ? (
                                            <img src={getImageUrl(item.image)} className="w-full h-full object-cover" alt="thumb"/>
                                        ) : (
                                            getTypeIcon(item.type)
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <h4 className="text-sm font-bold text-gray-800 group-hover:text-[#2F3293] transition-colors line-clamp-1">
                                            {item.name}
                                        </h4>
                                        <span className="text-[10px] inline-flex items-center gap-1 text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border mt-0.5">
                                            {getTypeIcon(item.type)} {item.type}
                                        </span>
                                    </div>

                                    <ChevronDown className="-rotate-90 text-gray-300 group-hover:text-[#2F3293]" size={16}/>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500 text-sm">
                            No results found for "<span className="font-bold text-gray-800">{searchQuery}</span>"
                        </div>
                    )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer group relative">
               <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-gray-700 leading-none">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-gray-400 mt-1">{user?.role === 'admin' ? 'Super Admin' : 'User'}</p>
               </div>
               <div className="h-9 w-9 bg-[#2F3293]/10 text-[#2F3293] rounded-lg flex items-center justify-center border border-[#2F3293]/20">
                  <User size={18} />
               </div>
               <ChevronDown size={16} className="text-gray-400" />
            </div>
          </div>
        </header>

        {/* --- PAGE CONTENT --- */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
           <ScrollToTop />
           <Outlet />
        </main>
        
      </div>
    </div>
  );
};

export default AdminLayout;