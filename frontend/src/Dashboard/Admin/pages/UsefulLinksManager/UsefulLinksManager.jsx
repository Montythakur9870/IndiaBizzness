import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trash2, Eye, X, RefreshCw, MessageSquare, AlertTriangle, 
  Star, Check, Ban, Calendar, User, Mail, Phone, Layers, 
  Loader2, MapPin, Search, ChevronLeft, ChevronRight, Filter
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// ✅ Ensure these services are exported from your api.js
import { FeedbackService, ComplaintService, ReviewService } from '../../../../service/api';

const PRIMARY_COLOR = "#2F3293";
const ITEMS_PER_PAGE = 20;

const UsefulLinksManager = () => {
  const [activeTab, setActiveTab] = useState('feedback'); // feedback | complaints | reviews
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // --- Search & Pagination States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // --- Modal State ---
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
      // Reset pagination/search on new fetch
      setCurrentPage(1);
      setSearchTerm('');

    } catch (err) {
      console.error("Fetch error:", err);
      setData([]);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // --- FILTER & PAGINATION LOGIC ---
  const filteredData = useMemo(() => {
    return data.filter(item => 
      (item.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.message?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.place?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const currentData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // --- HANDLERS ---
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
    <div className="p-4 md:p-8 bg-[#F8FAFC] min-h-screen font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        
        {/* --- HEADER SECTION --- */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Useful Links Manager</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">Monitor user feedbacks, complaints, and reviews.</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <Layers size={14} /> {filteredData.length} Records
             </div>
             <button 
                onClick={fetchData} 
                className="p-2.5 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-all hover:rotate-180"
                title="Refresh Data"
             >
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} /> 
             </button>
          </div>
        </div>

        {/* --- CONTROLS ROW (Tabs + Search) --- */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            
            {/* Smooth Tabs */}
            <div className="flex p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm w-full md:w-auto overflow-x-auto">
                {[
                    { id: 'feedback', label: 'Feedbacks', icon: MessageSquare },
                    { id: 'complaints', label: 'Complaints', icon: AlertTriangle },
                    { id: 'reviews', label: 'Reviews', icon: Star }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                            activeTab === tab.id 
                            ? 'bg-[#2F3293] text-white shadow-md transform scale-105' 
                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                        }`}
                    >
                        <tab.icon size={16} /> {tab.label}
                    </button>
                ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:w-80 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#2F3293] transition-colors" size={18} />
                <input 
                    type="text" 
                    placeholder={`Search ${activeTab}...`} 
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:border-[#2F3293] outline-none font-bold text-slate-700 text-sm shadow-sm transition-all"
                />
            </div>
        </div>

        {/* --- DATA TABLE --- */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px] flex flex-col">
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 flex-1">
                <Loader2 size={48} className="animate-spin text-slate-200 mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Fetching Records...</p>
            </div>
          ) : (
            <>
                <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="bg-slate-50/80 text-slate-400 text-[10px] uppercase tracking-[0.1em] font-black border-b border-slate-100">
                        <th className="p-6">Date</th>
                        <th className="p-6">User Identity</th>
                        <th className="p-6">{activeTab === 'reviews' ? 'Rating & Location' : 'Contact Info'}</th>
                        {activeTab === 'reviews' && <th className="p-6">Status</th>}
                        <th className="p-6 w-1/3">Message Preview</th>
                        <th className="p-6 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                    {currentData.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="text-center py-20">
                                <div className="flex flex-col items-center opacity-50">
                                    <Filter size={40} className="mb-2 text-slate-300"/>
                                    <p className="text-slate-500 font-bold">No records found matching your search.</p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        currentData.map((item) => (
                        <tr key={item.id || item._id} className="hover:bg-slate-50/80 transition-colors group">
                            
                            {/* Date */}
                            <td className="p-6 text-xs font-bold text-slate-500 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} className="text-slate-300"/>
                                    {new Date(item.created_at || item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </div>
                            </td>

                            {/* User Info */}
                            <td className="p-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-[#2F3293] text-sm font-black shadow-sm">
                                        {item.name ? item.name.charAt(0).toUpperCase() : 'A'}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 text-sm">{item.name || 'Anonymous'}</p>
                                        {item.companyName && <p className="text-[10px] text-slate-400 font-bold uppercase">{item.companyName}</p>}
                                    </div>
                                </div>
                            </td>

                            {/* Rating OR Contact */}
                            <td className="p-6">
                                {activeTab === 'reviews' ? (
                                    <div className="space-y-1.5">
                                        <div className="flex text-amber-400">
                                            {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < (item.rating || 0) ? "currentColor" : "none"} className={i < (item.rating || 0) ? "" : "text-slate-200"}/>)}
                                        </div>
                                        {item.city && (
                                            <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                                                <MapPin size={10}/> {item.city}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                            <Mail size={12} className="text-slate-300"/> {item.email || 'N/A'}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                            <Phone size={12} className="text-slate-300"/> {item.mobile || 'N/A'}
                                        </div>
                                    </div>
                                )}
                            </td>

                            {/* Status (Reviews Only) */}
                            {activeTab === 'reviews' && (
                                <td className="p-6">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                                        item.is_approved || item.isApproved 
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                        : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${item.is_approved || item.isApproved ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                        {(item.is_approved || item.isApproved) ? 'Live' : 'Pending'}
                                    </span>
                                </td>
                            )}

                            {/* Message Preview */}
                            <td className="p-6">
                                <p className="text-sm text-slate-500 line-clamp-2 font-medium leading-relaxed max-w-xs">
                                    {item.message || item.description || item.comment || <span className="italic opacity-50">No content provided</span>}
                                </p>
                            </td>
                            
                            {/* Actions */}
                            <td className="p-6 text-right">
                                <div className="flex justify-end gap-2 opacity-100 group-hover:opacity-100 transition-opacity">
                                    {activeTab === 'reviews' && (
                                        <ActionBtn 
                                            onClick={() => handleToggleStatus(item.id || item._id)}
                                            color={item.is_approved || item.isApproved ? "rose" : "emerald"}
                                            icon={item.is_approved || item.isApproved ? Ban : Check}
                                            tooltip={item.is_approved || item.isApproved ? "Unpublish" : "Approve"}
                                        />
                                    )}
                                    <ActionBtn onClick={() => handleView(item)} color="blue" icon={Eye} tooltip="View Details" />
                                    <ActionBtn onClick={() => handleDelete(item.id || item._id)} color="red" icon={Trash2} tooltip="Delete" />
                                </div>
                            </td>
                        </tr>
                        ))
                    )}
                    </tbody>
                </table>
                </div>

                {/* --- PAGINATION FOOTER --- */}
                {filteredData.length > 0 && (
                    <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)} of {filteredData.length}
                        </span>
                        
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            
                            <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-700 shadow-sm">
                                Page {currentPage} of {totalPages}
                            </div>

                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </>
          )}
        </div>
      </div>

      {/* --- MODAL (unchanged logic, updated UI) --- */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden transform transition-all border border-white/50">
            
            {/* Modal Header */}
            <div style={{ backgroundColor: PRIMARY_COLOR }} className="p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm"><Layers size={20} /></div>
                 <div>
                    <h3 className="text-lg font-black uppercase tracking-widest">{activeTab} Details</h3>
                    <p className="text-[10px] opacity-70 font-medium">ID: {selectedItem.id || selectedItem._id}</p>
                 </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-white/60 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"><X size={20} /></button>
            </div>
            
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-5">
                <DetailBox icon={Calendar} label="Date Received" value={new Date(selectedItem.created_at || selectedItem.createdAt).toLocaleString()} />
                <DetailBox icon={User} label="User Name" value={selectedItem.name || 'Anonymous'} />
                
                {activeTab !== 'reviews' && (
                    <>
                        <DetailBox icon={Mail} label="Email" value={selectedItem.email || 'N/A'} />
                        <DetailBox icon={Phone} label="Contact" value={selectedItem.mobile || 'N/A'} />
                        {selectedItem.place && <DetailBox icon={MapPin} label="Location" value={selectedItem.place} />}
                        {selectedItem.companyName && <DetailBox icon={Layers} label="Company" value={selectedItem.companyName} />}
                    </>
                )}
                
                {activeTab === 'reviews' && (
                    <>
                        <DetailBox icon={MapPin} label="Location City" value={selectedItem.city || 'N/A'} />
                        <div className="flex flex-col gap-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rating</p>
                            <div className="flex text-amber-400 text-lg">
                                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill={i < (selectedItem.rating || 0) ? "currentColor" : "none"} className={i < (selectedItem.rating || 0) ? "" : "text-slate-200"} />)}
                            </div>
                        </div>
                    </>
                )}
              </div>

              {activeTab === 'reviews' && (
                <div className="flex flex-col gap-1.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Current Status</p>
                    <div className={`p-3 rounded-xl border border-dashed flex items-center gap-2 font-bold text-sm ${
                        selectedItem.is_approved || selectedItem.isApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}>
                        {(selectedItem.is_approved || selectedItem.isApproved) ? <CheckCircle2 size={16}/> : <AlertTriangle size={16}/>}
                        {(selectedItem.is_approved || selectedItem.isApproved) ? 'PUBLISHED LIVE' : 'PENDING APPROVAL'}
                    </div>
                </div>
              )}

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Content Message</p>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-700 text-sm leading-relaxed font-medium shadow-inner">
                  {selectedItem.message || selectedItem.description || selectedItem.comment || 'No content provided.'}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button onClick={() => setIsModalOpen(false)} style={{ backgroundColor: PRIMARY_COLOR }} className="px-8 py-3 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-900/20 hover:scale-105 active:scale-95 transition-all">Close Window</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- SUB COMPONENTS ---

const ActionBtn = ({ onClick, icon: Icon, color, tooltip }) => {
    const colors = {
        emerald: "text-emerald-600 bg-emerald-50 border-emerald-100 hover:bg-emerald-100",
        rose: "text-rose-600 bg-rose-50 border-rose-100 hover:bg-rose-100",
        blue: "text-blue-600 bg-blue-50 border-blue-100 hover:bg-blue-100",
        red: "text-red-600 bg-red-50 border-red-100 hover:bg-red-100"
    };
    return (
        <button 
            onClick={onClick} 
            className={`p-2.5 rounded-xl border transition-all active:scale-95 ${colors[color] || colors.blue}`}
            title={tooltip}
        >
            <Icon size={16} />
        </button>
    );
};

const DetailBox = ({ icon: Icon, label, value }) => (
    <div className="flex flex-col gap-1.5 p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-blue-100 transition-colors">
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Icon size={12} className="text-blue-400"/> {label}
        </p>
        <p className="font-bold text-slate-800 text-sm break-words leading-tight">{value}</p>
    </div>
);

// Helper for modal icon
import { CheckCircle2 } from 'lucide-react';

export default UsefulLinksManager;