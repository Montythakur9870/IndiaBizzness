import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, UserCircle, MessageSquare, 
  PlusCircle, LogOut, X, ChevronLeft, ChevronRight 
} from 'lucide-react';

const UserSidebar = ({ isOpen, isCollapsed, toggleCollapse, onClose, logout, isSeller }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: UserCircle, label: 'My Profile', path: '/dashboard/profile' },
    ...(isSeller ? [{ icon: ShoppingBag, label: 'My Products', path: '/dashboard/products' }] : []), 
    { icon: MessageSquare, label: isSeller ? 'Inquiries' : 'Requirements', path: '/dashboard/inquiries' },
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
            <span className="text-xl font-bold text-blue-900 whitespace-nowrap">
              India<span className="text-orange-500">Bizz</span>
            </span>
          </div>
          
          {/* Logo Icon when Collapsed */}
          {isCollapsed && (
             <div className="w-full flex justify-center font-bold text-blue-900 text-xl">I<span className="text-orange-500">B</span></div>
          )}

          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-blue-600">
            <X size={24} />
          </button>
        </div>

        {/* Quick Action (Post Requirement/Product) */}
        <div className={`px-4 py-4 transition-all duration-300 ${isCollapsed ? 'px-2' : ''}`}>
           <NavLink 
             // UPDATED LINK: Now points to the dashboard-internal route
             to={isSeller ? "/dashboard/add-product" : "/dashboard/post-requirement"} 
             className={`
               flex items-center justify-center gap-2 w-full bg-blue-600 text-white 
               rounded-lg hover:bg-blue-700 shadow-sm font-medium transition-all
               ${isCollapsed ? 'p-3' : 'py-3'}
             `}
             title={isSeller ? 'Post Product' : 'Post Requirement'}
           >
              <PlusCircle size={20} /> 
              {!isCollapsed && <span>{isSeller ? 'Post Product' : 'Post Requirement'}</span>}
           </NavLink>
        </div>

        {/* Navigation */}
        <nav className="px-3 space-y-1">
          {menuItems.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path} 
              end={item.path === '/dashboard'} 
              onClick={() => window.innerWidth < 1024 && onClose()}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative
                ${isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
            >
              <item.icon size={22} className="min-w-[22px]" />
              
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
           
           {/* Collapse Toggle (Desktop Only) */}
           <button 
             onClick={toggleCollapse}
             className="hidden lg:flex items-center justify-center w-full p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
           >
             {isCollapsed ? <ChevronRight size={20}/> : <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider"><ChevronLeft size={16}/> Collapse</div>}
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