import React, { useEffect, useState } from "react";
import { 
  Search, Trash2, Mail, Phone, MapPin, Building2, 
  Calendar, Loader2, ChevronLeft, ChevronRight, 
  MoreVertical, CheckCircle, Clock, XCircle 
} from "lucide-react";
import { EnquiryService } from "../../../../service/api"; // Adjust import path

const ContactEnquiryManager = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [statusLoading, setStatusLoading] = useState(null);

  // 1. Fetch Data
  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await EnquiryService.getAllContacts();
      if (res.data.success) {
        setEnquiries(res.data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch enquiries", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // 2. Handle Search
  const filteredData = enquiries.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.email.toLowerCase().includes(search.toLowerCase()) ||
    (item.company && item.company.toLowerCase().includes(search.toLowerCase()))
  );

  // 3. Pagination Logic
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  // 4. Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) return;
    try {
      await EnquiryService.deleteContact(id);
      setEnquiries(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      alert("Failed to delete");
    }
  };

  // 5. Handle Status Update
  const handleStatusChange = async (id, newStatus) => {
    setStatusLoading(id);
    try {
      await EnquiryService.updateContact(id, { status: newStatus });
      setEnquiries(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
    } catch (error) {
      alert("Failed to update status");
    } finally {
      setStatusLoading(null);
    }
  };

  // Helper for Status Badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved': return <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center gap-1 w-fit"><CheckCircle size={12}/> Resolved</span>;
      case 'In Progress': return <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1 w-fit"><Loader2 size={12}/> In Progress</span>;
      default: return <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold flex items-center gap-1 w-fit"><Clock size={12}/> New</span>;
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-50 font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#0B0F19]">Contact Inquiries</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Manage website contact form submissions</p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by Name, Email or Company..." 
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none shadow-sm transition-all text-sm font-semibold"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="animate-spin mb-4 text-blue-600" size={40} />
            <span className="font-bold text-sm tracking-widest uppercase">Loading Data...</span>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="p-20 text-center text-slate-400">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-700">No Inquiries Found</h3>
            <p className="text-sm">Try adjusting your search query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider">User Details</th>
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider">Contact Info</th>
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider">Message & Subject</th>
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-5 text-xs font-black text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    
                    {/* Name & Company */}
                    <td className="p-5 align-top">
                      <div className="font-bold text-slate-800">{item.name}</div>
                      {item.company && (
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                          <Building2 size={12}/> {item.company}
                        </div>
                      )}
                    </td>

                    {/* Email, Phone, City */}
                    <td className="p-5 align-top">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Mail size={14} className="text-blue-500"/> {item.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Phone size={14} className="text-green-500"/> {item.phone}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <MapPin size={14} className="text-red-500"/> {item.city}
                        </div>
                      </div>
                    </td>

                    {/* Message */}
                    <td className="p-5 align-top max-w-xs">
                      <div className="inline-block px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600 uppercase mb-2 border border-slate-200">
                        {item.inquiry_type || "General"}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {item.message}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="p-5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <Calendar size={14} /> 
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 pl-6">
                        {new Date(item.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </td>

                    {/* Status Dropdown */}
                    <td className="p-5 align-top">
                      <div className="relative">
                        {statusLoading === item.id ? (
                          <Loader2 className="animate-spin text-slate-400" size={16}/>
                        ) : (
                          <select 
                            value={item.status || 'New'} 
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            className="bg-transparent text-xs font-bold outline-none cursor-pointer py-1 pr-1"
                          >
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        )}
                        <div className="mt-1">{getStatusBadge(item.status)}</div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-5 align-top text-right">
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete Inquiry"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-xs font-bold text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 shadow-sm"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                disabled={page === totalPages} 
                onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-50 hover:bg-slate-50 shadow-sm"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactEnquiryManager;