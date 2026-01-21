import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Search, Bell, User, ChevronDown } from 'lucide-react';
import AdminSidebar from './components/AdminSidebar';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import ScrollToTop from '../../components/ScrollToTop';

const AdminLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false); 
  const [isCollapsed, setCollapsed] = useState(false); 
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if(searchQuery.trim()) {
        toast.success(`Searching for: "${searchQuery}"`);
    }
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

            {/* Global Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex items-center w-full max-w-md relative">
              <Search className="absolute left-3 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search users, orders, or settings..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-100 rounded-lg outline-none transition-all text-sm"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer group relative">
               <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-gray-700 leading-none">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-gray-400 mt-1">Super Admin</p>
               </div>
               <div className="h-9 w-9 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center border border-orange-200">
                  <User size={18} />
               </div>
               <ChevronDown size={16} className="text-gray-400" />
            </div>
          </div>
        </header>

        {/* --- PAGE CONTENT --- */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
           <ScrollToTop /> {/* ✅ ADDED HERE */}
           <Outlet />
        </main>
        
      </div>
    </div>
  );
};
export default AdminLayout;