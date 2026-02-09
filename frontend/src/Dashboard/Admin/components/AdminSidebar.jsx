import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, ListTree, Settings, LogOut, 
  X, ShieldAlert, ChevronLeft, ChevronRight, Layers, ChartLine,
  LocateIcon,
  LucideAxis3D,
  Package, // 🔥 Imported Package icon for My Products
  ShoppingBag // For Product Manager (All Products)
} from 'lucide-react';
import { FiFileText } from 'react-icons/fi';

const AdminSidebar = ({ isOpen, isCollapsed, toggleCollapse, onClose, logout }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Admin Overview', path: '/admin' },
    
    // 🔥 NEW: Link for Admin's Own Products
    { icon: Package, label: 'My Products', path: '/admin/my-products' }, 

    { icon: ShoppingBag, label: 'Product Manager', path: '/admin/products' }, // Shows ALL Users' products
    { icon: ListTree, label: 'Category Manager', path: '/admin/categories' },
    { icon: Layers, label: 'Sub-Category Manager', path: '/admin/subcategories' },
    { icon: Users, label: 'Manage Users', path: '/admin/users' },
    { icon: LucideAxis3D, label: 'Leads', path: '/admin/leads' },
    { icon : ChartLine, label: 'Plans', path: '/admin/plans' },
    { icon : FiFileText, label: 'Footer Links', path:'/admin/footer-links' },
    { icon : LocateIcon , label: 'Featured Cities', path: '/admin/featured-cities' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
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
        fixed inset-y-0 left-0 z-50 bg-slate-900 text-white 
        transition-all duration-300 ease-in-out shadow-xl flex flex-col overflow-x-hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 
        ${isCollapsed ? 'w-16' : 'w-64'} 
      `}>
        
        {/* Header / Logo */}
        <div className="flex items-center justify-between h-14 px-3 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-full opacity-100'}`}>
            <span className="text-lg font-bold whitespace-nowrap">
              Admin<span className="text-orange-500">Panel</span>
            </span>
          </div>
          
          {/* Logo Icon when Collapsed */}
          {isCollapsed && (
             <div className="w-full flex justify-center font-bold text-orange-500 text-lg absolute left-0">
                A<span className="text-white">P</span>
             </div>
          )}

          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Navigation (Scrollable Area) */}
        <div className="flex-1 overflow-y-auto py-2 custom-scrollbar overflow-x-hidden">
          <nav className="px-2 space-y-1">
            {menuItems.map((item) => (
              <NavLink 
                key={item.path} 
                to={item.path} 
                end={item.path === '/admin'} 
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group relative text-sm
                  ${isActive ? 'bg-orange-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                  ${isCollapsed ? 'justify-center px-2' : ''}
                `}
              >
                {/* Icon Size Reduced to 18px */}
                <item.icon size={18} className="min-w-[18px]" />
                
                {/* Text Label with Animation */}
                <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                  {item.label}
                </span>

                {/* Tooltip for Collapsed Mode */}
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-md border border-slate-700">
                    {item.label}
                  </div>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-2 bg-slate-950 border-t border-slate-800 space-y-1 shrink-0">
            
           {/* Collapse Toggle */}
           <button 
             onClick={toggleCollapse}
             className="hidden lg:flex items-center justify-center w-full p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-md transition-colors"
           >
             {isCollapsed ? <ChevronRight size={18}/> : <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider"><ChevronLeft size={14}/> Collapse</div>}
           </button>

           {/* Logout */}
           <button 
             onClick={logout} 
             className={`flex items-center gap-3 w-full px-3 py-2 text-red-400 hover:bg-red-950/30 hover:text-red-300 rounded-md transition-colors text-sm ${isCollapsed ? 'justify-center px-2' : ''}`}
             title="Sign Out"
           >
             <LogOut size={18} className="min-w-[18px]" />
             <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
               Sign Out
             </span>
           </button>
        </div>

      </div>
    </>
  );
};

export default AdminSidebar;