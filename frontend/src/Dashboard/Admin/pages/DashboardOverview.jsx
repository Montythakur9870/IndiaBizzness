import React, { useEffect, useState } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { 
  Users, ShoppingBag, MessageCircle, ShieldCheck, 
  Handshake, ChevronRight, Activity, 
  Layers, GitBranch, Star, MessageSquareWarning, 
  Image as ImageIcon, Mail, BarChart3, Plus, Bell, Clock ,Newspaper
} from 'lucide-react';

import { 
  getDashboardStats, 
  getAllUsersApi, 
  getAllProductsAdminApi, 
  getAllLeadsAdminApi, 
  getAllPlansAdminApi, 
  getAllChannelPartnersApi, 
  getCategories, 
  getSubCategories, 
  getBannersApi, 
  FeedbackService, 
  ComplaintService,
  EnquiryService,
  trackWebsiteVisit,
  BlogService,
} from '../../../service/api'; 

let hasTrackedThisSession = false;

const AdminOverview = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [counts, setCounts] = useState({
    products: 0, users: 0, enquiries: 0, plans: 0, 
    partners: 0, categories: 0, subCategories: 0, 
    feedback: 0, complaints: 0, banners: 0,
    contactInquiries: 0, channelPartner: 0,
    websiteVisits: 0, blogs: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
      if (!hasTrackedThisSession) {
          trackWebsiteVisit().catch(err => console.error("Tracking Error:", err));
          hasTrackedThisSession = true;
      }
  }, []);

  useEffect(() => {
    const fetchAllDashboardData = async () => {
      setLoading(true);
      
      const safeFetch = async (apiCall) => {
        try {
          const res = await apiCall;
          return res.data;
        } catch (err) { return null; }
      };

      const statsRes = await safeFetch(getDashboardStats('week')); 

      const [
        usersRes, productsRes, leadsRes, plansRes, 
        partnersRes, catRes, subRes, feedRes, compRes, bannerRes, contactRes, blogRes
      ] = await Promise.all([
        safeFetch(getAllUsersApi(1, '', '')),
        safeFetch(getAllProductsAdminApi(1, 1)),
        safeFetch(getAllLeadsAdminApi()),
        safeFetch(getAllPlansAdminApi()),
        safeFetch(getAllChannelPartnersApi()),
        safeFetch(getCategories(1, '', 1)),
        safeFetch(getSubCategories(1, '', '', 1)),
        safeFetch(FeedbackService.getAll({})),
        safeFetch(ComplaintService.getAll({})),
        safeFetch(getBannersApi()),
        safeFetch(EnquiryService.getAllContacts()),
        safeFetch(BlogService.getAll())
      ]);

  setCounts({
        users: usersRes?.pagination?.totalItems || usersRes?.total || 0,
        products: productsRes?.total || productsRes?.pagination?.totalProducts || 0,
        enquiries: leadsRes?.total || leadsRes?.leads?.length || 0,
        plans: plansRes?.plans?.length || 0,
        
        // ✅ FIX 1: Check multiple property names (partners, channelPartners, or data)
        partners: partnersRes?.partners?.length || partnersRes?.channelPartners?.length || partnersRes?.data?.length || 0,
        
        categories: catRes?.pagination?.totalRecords || catRes?.total || 0,
        subCategories: subRes?.pagination?.totalRecords || subRes?.total || 0,
        feedback: feedRes?.data?.length || 0,
        complaints: compRes?.data?.length || 0,
        banners: bannerRes?.banners?.length || 0,
        blogs: blogRes?.blogs?.length || 0,
        contactInquiries: contactRes?.data?.length || 0,
        websiteVisits: statsRes?.totalVisits || 0,

        // ✅ FIX 2: Isko bhi update karein ya remove kar dein (kyunki aap UI me 'partners' use kar rahe hain)
        channelPartner: partnersRes?.partners?.length || partnersRes?.channelPartners?.length || 0
      });

      // Mocking Recent Activity from Users & Enquiries for display
      const latestUsers = (usersRes?.users || []).slice(0, 3).map(u => ({
          type: 'User', msg: `New user ${u.name} registered`, time: u.created_date || new Date()
      }));
      const latestLeads = (leadsRes?.leads || []).slice(0, 2).map(l => ({
          type: 'Lead', msg: `New inquiry from ${l.sender_name}`, time: l.created_date || new Date()
      }));
      
      setRecentActivity([...latestUsers, ...latestLeads].sort((a,b) => new Date(b.time) - new Date(a.time)));

      setLoading(false);
    };

    fetchAllDashboardData();
  }, []);

  const modules = [
    { title: 'Products', count: counts.products, path: '/admin/products', icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
    { title: 'Users', count: counts.users, path: '/admin/users', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    { title: 'Buy Leads', count: counts.enquiries, path: '/admin/leads', icon: MessageCircle, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100' },
    { title: 'Contact Form', count: counts.contactInquiries, path: '/admin/contact-inquiries', icon: Mail, color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-100' },
    { title: 'Website Traffic', count: counts.websiteVisits, path: '/admin/analytics', icon: BarChart3, color: 'text-sky-600', bg: 'bg-sky-50', border: 'border-sky-100' },
    { title: 'Banners', count: counts.banners, path: '/admin/banners', icon: ImageIcon, color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' },
    { title: 'Plans', count: counts.plans, path: '/admin/plans', icon: ShieldCheck, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
    { title: 'Partners', count: counts.partners, path: '/admin/channel-partners', icon: Handshake, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-100' },
    { title: 'Categories', count: counts.categories, path: '/admin/categories', icon: Layers, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
    { title: 'Sub-Cats', count: counts.subCategories, path: '/admin/subcategories', icon: GitBranch, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100' },
    { title: 'Feedback', count: counts.feedback, path: '/admin/footer-links', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-100' },
    { title: 'Complaints', count: counts.complaints, path: '/admin/footer-links', icon: MessageSquareWarning, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' },
    { title: 'Blogs', count: counts.blogs, path: '/admin/blogs', icon: Newspaper, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
  ];

  const quickActions = [
      { label: 'Add Product', path: '/admin/add-product', icon: Plus, color: 'bg-blue-600' },
      { label: 'Add Banner', path: '/admin/banners', icon: ImageIcon, color: 'bg-rose-600' },
      { label: 'Check Leads', path: '/admin/leads', icon: MessageCircle, color: 'bg-orange-500' },
  ];

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto space-y-10 animate-in fade-in duration-500 font-sans bg-[#F8FAFC] min-h-screen">
      
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
           <h1 className="text-4xl font-black text-slate-900 tracking-tight">Dashboard</h1>
           <p className="text-slate-500 font-medium mt-1">Welcome back, Admin! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
            <div className="bg-white px-4 py-2.5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
                <div className="relative">
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                    <Bell size={18} className="text-slate-600" />
                </div>
                <span className="text-xs font-bold text-slate-600">Notifications</span>
            </div>
            <div className="bg-white px-4 py-2.5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
                <Activity size={18} className="text-green-500 animate-pulse" />
                <span className="text-xs font-bold text-green-600 uppercase tracking-wider">System Active</span>
            </div>
        </div>
      </div>

      {/* --- STATS GRID --- */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        {modules.map((item, idx) => (
            <div key={idx} onClick={() => navigate(item.path)} className={`group bg-white p-5 rounded-[1.5rem] border ${item.border} shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer relative overflow-hidden`}>
                <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${item.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`}></div>
                
                <div className={`${item.bg} ${item.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4 relative z-10 group-hover:rotate-12 transition-transform`}>
                    <item.icon size={20} />
                </div>
                
                <div className="relative z-10">
                    <span className="text-3xl font-black text-slate-800 block mb-1">{loading ? '-' : item.count}</span>
                    <h4 className="text-slate-400 font-bold text-[11px] uppercase tracking-widest flex items-center gap-1">
                        {item.title} 
                    </h4>
                </div>
                
                <div className="absolute bottom-4 right-4 text-slate-300 group-hover:text-slate-800 transition-colors">
                    <ChevronRight size={18} />
                </div>
            </div>
        ))}
      </div>

      {/* --- LOWER SECTION: Quick Actions & Recent Activity --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quick Actions Card */}
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-lg shadow-slate-100/50">
              <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                  <Star className="text-yellow-500 fill-yellow-500" size={20}/> Quick Actions
              </h3>
              <div className="space-y-4">
                  {quickActions.map((action, i) => (
                      <button 
                        key={i} 
                        onClick={() => navigate(action.path)}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-all group"
                      >
                          <div className="flex items-center gap-4">
                              <div className={`${action.color} w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                                  <action.icon size={20}/>
                              </div>
                              <span className="font-bold text-slate-700">{action.label}</span>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 group-hover:text-slate-900 shadow-sm">
                              <ChevronRight size={16}/>
                          </div>
                      </button>
                  ))}
              </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 p-8 shadow-lg shadow-slate-100/50">
              <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                  <Clock className="text-blue-500" size={20}/> Recent Activity
              </h3>
              <div className="space-y-0">
                  {recentActivity.length > 0 ? (
                      recentActivity.map((act, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors rounded-xl">
                              <div className={`w-2 h-2 rounded-full ${act.type === 'User' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                              <div className="flex-1">
                                  <p className="text-sm font-bold text-slate-700">{act.msg}</p>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                      {new Date(act.time).toLocaleDateString()} • {new Date(act.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </span>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${act.type === 'User' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                                  {act.type}
                              </span>
                          </div>
                      ))
                  ) : (
                      <div className="text-center py-10 text-slate-400 font-medium text-sm">No recent activity found.</div>
                  )}
              </div>
          </div>

      </div>
      
    </div>
  );
};

export default AdminOverview;