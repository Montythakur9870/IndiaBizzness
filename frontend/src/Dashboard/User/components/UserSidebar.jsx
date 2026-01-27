import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, UserCircle, MessageSquare, 
  PlusCircle, LogOut, X, ChevronLeft, ChevronRight, Crown, Box, Send 
} from 'lucide-react';

const UserSidebar = ({ isOpen, isCollapsed, toggleCollapse, onClose, logout }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    
    // --- Product Management ---
    { icon: PlusCircle, label: 'Add New Product', path: '/dashboard/add-product' },
    { icon: Box, label: 'My Products', path: '/dashboard/products' },
    
    // --- Requirements ---
    { icon: Send, label: 'Post Requirement', path: '/dashboard/post-requirement' },
    { icon: MessageSquare, label: 'My Inquiries', path: '/dashboard/inquiries' },

    // --- Profile & Plans ---
    { icon: Crown, label: 'Membership Plan', path: '/dashboard/membership' }, 
    { icon: UserCircle, label: 'My Profile', path: '/dashboard/profile' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose} 
      />

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 text-gray-700
        transition-all duration-300 ease-in-out shadow-xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}>
        
        {/* Header / Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-100">
          <div className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-full opacity-100'}`}>
            <span className="text-xl font-bold text-[#2F3293] whitespace-nowrap">
              India<span className="text-orange-500">Bizz</span>
            </span>
          </div>
          
          {isCollapsed && (
             <div className="w-full flex justify-center font-bold text-[#2F3293] text-xl">I<span className="text-orange-500">B</span></div>
          )}

          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-[#2F3293]">
            <X size={24} />
          </button>
        </div>

        {/* Quick Action Button (Dynamic) */}
        <div className={`px-4 py-4 transition-all duration-300 ${isCollapsed ? 'px-2' : ''}`}>
           <NavLink 
             to="/dashboard/add-product" 
             className={`
               flex items-center justify-center gap-2 w-full bg-[#2F3293] text-white 
               rounded-lg hover:bg-[#1a1c5e] shadow-sm font-medium transition-all
               ${isCollapsed ? 'p-3' : 'py-3'}
             `}
             title="Add Product"
           >
              <PlusCircle size={20} /> 
              {!isCollapsed && <span>List New Product</span>}
           </NavLink>
        </div>

        {/* Navigation Menu */}
        <nav className="px-3 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)] custom-scrollbar">
          {menuItems.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path} 
              end={item.path === '/dashboard'} 
              onClick={() => window.innerWidth < 1024 && onClose()}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative
                ${isActive ? 'bg-blue-50 text-[#2F3293] font-bold border-r-4 border-[#2F3293]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
            >
              <item.icon size={22} className={`min-w-[22px] transition-colors ${isCollapsed ? '' : ''}`} />
              
              <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                {item.label}
              </span>

              {/* Tooltip for Collapsed Mode */}
              {isCollapsed && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-md">
                  {item.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="absolute bottom-0 w-full p-3 border-t border-gray-100 space-y-2 bg-gray-50/50">
           <button 
             onClick={toggleCollapse}
             className="hidden lg:flex items-center justify-center w-full p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
           >
             {isCollapsed ? <ChevronRight size={20}/> : <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider"><ChevronLeft size={16}/> Collapse Menu</div>}
           </button>

           <button 
             onClick={logout} 
             className={`flex items-center gap-3 w-full px-3 py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors ${isCollapsed ? 'justify-center' : ''}`}
             title="Sign Out"
           >
             <LogOut size={22} />
             <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
               Sign Out
             </span>
           </button>
        </div>

      </div>
    </>
  );
};

export default UserSidebar;