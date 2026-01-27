import React, { useState, useEffect } from 'react';
import { 
  Trash2, Eye, X, RefreshCw, MessageSquare, AlertTriangle, 
  Star, Check, Ban, Calendar, User, Mail, Phone, Layers, Loader2, MapPin 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// ✅ Ensure these services are exported from your api.js
import { FeedbackService, ComplaintService, ReviewService } from '../../../../service/api';

const PRIMARY_COLOR = "#2F3293";

const UsefulLinksManager = () => {
  const [activeTab, setActiveTab] = useState('feedback'); // feedback | complaints | reviews
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- FETCH DATA ---
  const fetchData = async () => {
    setLoading(true);
    try {
      let res;
      switch (activeTab) {
        case 'feedback': res = await FeedbackService.getAll(); break;
        case 'complaints': res = await ComplaintService.getAll(); break;
        case 'reviews': res = await ReviewService.getAllAdmin(); break;
        default: res = await FeedbackService.getAll();
      }

      const payload = res.data.data || res.data.reviews || res.data || [];
      setData(Array.isArray(payload) ? payload : []);

    } catch (err) {
      console.error("Fetch error:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // --- TOGGLE REVIEW APPROVAL STATUS ---
  const handleToggleStatus = async (id) => {
    try {
      const res = await ReviewService.toggleStatus(id);
      if(res.data.success) {
        toast.success("Status updated");
        fetchData(); 
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  // --- DELETE HANDLER ---
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this record?`)) return;
    try {
      let res;
      switch (activeTab) {
        case 'feedback': res = await FeedbackService.delete(id); break;
        case 'complaints': res = await ComplaintService.delete(id); break;
        case 'reviews': res = await ReviewService.delete(id); break;
        default: return;
      }
      
      if(res.data.success) {
        toast.success("Record deleted successfully");
        fetchData();
      }
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const handleView = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 md:p-8 bg-[#F8FAFC] min-h-screen font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Useful Links Manager</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Manage user feedbacks, complaints and testimonials</p>
          </div>
          <button 
            onClick={fetchData} 
            className="mt-4 md:mt-0 flex items-center px-5 py-2.5 bg-slate-50 text-slate-700 rounded-xl hover:bg-slate-100 transition-all font-bold text-sm border border-slate-200 active:scale-95"
          >
            <RefreshCw size={18} className={`mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 mb-8">
          {[
            { id: 'feedback', label: 'Feedbacks', icon: MessageSquare, color: '#3b82f6' },
            { id: 'complaints', label: 'Complaints', icon: AlertTriangle, color: '#ef4444' },
            { id: 'reviews', label: 'Reviews', icon: Star, color: '#f59e0b' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)} 
              className={`p-4 md:p-6 rounded-2xl flex flex-col md:flex-row items-center justify-center gap-3 font-bold transition-all border-2 ${
                activeTab === tab.id 
                ? 'bg-white shadow-xl translate-y-[-4px]' 
                : 'bg-white/50 text-slate-400 border-transparent hover:bg-white'
              }`}
              style={{ borderColor: activeTab === tab.id ? tab.color : 'transparent' }}
            >
              <tab.icon size={24} style={{ color: activeTab === tab.id ? tab.color : '#94a3b8' }} />
              <span className={activeTab === tab.id ? 'text-slate-800' : ''}>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* List Table Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800 capitalize">{activeTab} Records</h2>
            <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                <Layers size={14} className="text-slate-400"/>
                <span className="text-slate-600 text-xs font-bold">{data.length} Total</span>
            </div>
          </div>
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
                <Loader2 size={40} className="animate-spin text-slate-300 mb-4" />
                <p className="text-slate-400 font-medium">Fetching records...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 text-[11px] uppercase tracking-widest font-bold">
                    <th className="p-5 border-b border-slate-50">Date</th>
                    <th className="p-5 border-b border-slate-50">User Info</th>
                    <th className="p-5 border-b border-slate-50">{activeTab === 'reviews' ? 'Rating/City' : 'Contact'}</th>
                    {activeTab === 'reviews' && <th className="p-5 border-b border-slate-50">Status</th>}
                    <th className="p-5 border-b border-slate-50">Content Preview</th>
                    <th className="p-5 border-b border-slate-50 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-20 text-slate-400 font-medium italic">No {activeTab} data available.</td></tr>
                  ) : (
                    data.map((item) => (
                      <tr key={item.id || item._id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="p-5 text-sm font-semibold text-slate-500 whitespace-nowrap">
                          {new Date(item.created_at || item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-5">
                          <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
                                {item.name ? item.name.charAt(0) : 'A'}
                             </div>
                             <span className="font-bold text-slate-700 text-sm">{item.name || 'Anonymous'}</span>
                          </div>
                        </td>
                        <td className="p-5 text-sm font-medium text-slate-600">
                          {activeTab === 'reviews' ? (
                              <div className="flex flex-col gap-1">
                                <div className="flex text-amber-400">
                                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < (item.rating || 0) ? "currentColor" : "none"} className={i < (item.rating || 0) ? "" : "text-slate-200"}/>)}
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                                  <MapPin size={10}/> {item.city || 'N/A'}
                                </span>
                              </div>
                          ) : (
                              <div className="flex flex-col gap-0.5">
                                <span className="text-xs text-slate-800">{item.email || 'No Email'}</span>
                                <span className="text-[10px] text-slate-400">{item.mobile || ''}</span>
                              </div>
                          )}
                        </td>

                        {activeTab === 'reviews' && (
                            <td className="p-5">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-tighter border ${
                                    item.is_approved || item.isApproved 
                                    ? 'bg-green-50 text-green-600 border-green-100' 
                                    : 'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                    {(item.is_approved || item.isApproved) ? 'Approved' : 'Pending'}
                                </span>
                            </td>
                        )}

                        <td className="p-5 text-sm text-slate-500 max-w-xs truncate">
                          {item.message || item.description || item.comment || '-'}
                        </td>
                        
                        <td className="p-5 text-right space-x-2">
                          {activeTab === 'reviews' && (
                             <button 
                                onClick={() => handleToggleStatus(item.id || item._id)} 
                                className={`p-2 rounded-xl transition-all border ${
                                    (item.is_approved || item.isApproved) 
                                    ? 'text-rose-500 bg-rose-50 border-rose-100 hover:bg-rose-100' 
                                    : 'text-emerald-600 bg-emerald-50 border-emerald-100 hover:bg-emerald-100'
                                }`}
                                title={(item.is_approved || item.isApproved) ? "Reject Review" : "Approve Review"}
                             >
                                {(item.is_approved || item.isApproved) ? <Ban size={16} /> : <Check size={16} />}
                             </button>
                          )}

                          <button onClick={() => handleView(item)} className="text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 p-2 rounded-xl transition-all">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => handleDelete(item.id || item._id)} className="text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 p-2 rounded-xl transition-all">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* View Details Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all">
            <div className="p-6 flex justify-between items-center border-b border-slate-50">
              <h3 className="text-xl font-bold capitalize text-slate-800 flex items-center gap-2">
                <Layers size={20} style={{ color: PRIMARY_COLOR }}/> {activeTab} Details
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-all"><X size={24} /></button>
            </div>
            
            <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-6">
                <DetailBox icon={Calendar} label="Received Date" value={new Date(selectedItem.created_at || selectedItem.createdAt).toLocaleString()} />
                <DetailBox icon={User} label="User Name" value={selectedItem.name || 'Anonymous'} />
                
                {activeTab !== 'reviews' && (
                    <>
                        <DetailBox icon={Mail} label="Email Address" value={selectedItem.email || 'N/A'} />
                        <DetailBox icon={Phone} label="Mobile No." value={selectedItem.mobile || 'N/A'} />
                    </>
                )}
                
                {activeTab === 'reviews' && (
                    <>
                        <DetailBox icon={MapPin} label="Location City" value={selectedItem.city || 'N/A'} />
                        <div className="flex flex-col gap-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rating</p>
                            <div className="flex text-amber-400 text-lg">
                                {[...Array(5)].map((_, i) => <Star key={i} size={18} fill={i < (selectedItem.rating || 0) ? "currentColor" : "none"} className={i < (selectedItem.rating || 0) ? "" : "text-slate-200"} />)}
                            </div>
                        </div>
                    </>
                )}
              </div>

              {activeTab === 'reviews' && (
                <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Display Status</p>
                    <p className={`font-extrabold text-sm ${(selectedItem.is_approved || selectedItem.isApproved) ? 'text-green-600' : 'text-amber-600'}`}>
                        {(selectedItem.is_approved || selectedItem.isApproved) ? 'LIVE ON SITE' : 'PENDING APPROVAL'}
                    </p>
                </div>
              )}

              <div className="pt-6 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Message / Comment Content</p>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                  {selectedItem.message || selectedItem.description || selectedItem.comment || 'No content provided.'}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button onClick={() => setIsModalOpen(false)} style={{ backgroundColor: PRIMARY_COLOR }} className="px-8 py-2.5 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-900/10 hover:opacity-90 active:scale-95 transition-all">Close Modal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailBox = ({ icon: Icon, label, value }) => (
    <div className="flex flex-col gap-1">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Icon size={12}/> {label}
        </p>
        <p className="font-bold text-slate-800 text-sm break-words">{value}</p>
    </div>
);

export default UsefulLinksManager;