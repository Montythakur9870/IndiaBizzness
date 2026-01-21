import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Search, Bell, User, ChevronDown } from 'lucide-react';
import UserSidebar from './components/UserSidebar';
import { useAuth } from '../../context/AuthContext';
import ScrollToTop from '../../components/ScrollToTop';

const UserLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false); 
  const [isCollapsed, setCollapsed] = useState(false); 
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      
      <UserSidebar 
        isOpen={isSidebarOpen} 
        isCollapsed={isCollapsed}
        toggleCollapse={() => setCollapsed(!isCollapsed)}
        onClose={() => setSidebarOpen(false)} 
        logout={logout} 
        isSeller={user?.is_seller} 
      />

      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
        
        {/* --- HEADER --- */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 shadow-sm">
          
          <div className="flex items-center gap-4 flex-1">
             <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                <Menu size={24} />
             </button>

             {/* Search Bar */}
             <div className="hidden md:flex items-center w-full max-w-md relative">
                <Search className="absolute left-3 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search products, leads, or messages..." 
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-full outline-none transition-all text-sm"
                />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                <Bell size={20}/><span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
             </button>
             
             <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer">
                <div className="text-right hidden md:block">
                   <p className="text-sm font-bold text-gray-800 leading-none">{user?.name}</p>
                   <p className="text-xs text-blue-600 mt-1 font-medium">{user?.is_seller ? 'Verified Seller' : 'Buyer Account'}</p>
                </div>
                <div className="h-9 w-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold border border-blue-200">
                   {user?.name?.charAt(0)}
                </div>
                <ChevronDown size={16} className="text-gray-400 hidden md:block" />
             </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
           <ScrollToTop/> 
           <Outlet />
        </main>
      </div>
    </div>
  );
};
export default UserLayout;