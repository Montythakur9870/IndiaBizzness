import React, { useEffect, useState } from 'react';
import { 
  Search, Eye, Trash2, CheckCircle, XCircle, 
  MoreVertical, RefreshCw, Handshake, Phone, Mail, MapPin, Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
  getAllChannelPartnersApi, 
  updateChannelPartnerApi, 
  deleteChannelPartnerApi 
} from '../../../../service/api';

const ChannelPartnerManager = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPartner, setSelectedPartner] = useState(null); // For Modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- Fetch Data ---
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const res = await getAllChannelPartnersApi();
      if (res.data.success) {
        setPartners(res.data.data);
      }
    } catch (error) {
      toast.error("Failed to load partners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  // --- Handlers ---
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await updateChannelPartnerApi(id, { status: newStatus });
      if (res.data.success) {
        toast.success(`Application ${newStatus} successfully`);
        fetchPartners(); // Refresh list
        if (selectedPartner?.id === id) setIsModalOpen(false); // Close modal if open
      }
    } catch (error) {
      toast.error("Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) return;
    try {
      const res = await deleteChannelPartnerApi(id);
      if (res.data.success) {
        toast.success("Deleted successfully");
        setPartners(partners.filter(p => p.id !== id));
      }
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const openDetails = (partner) => {
    setSelectedPartner(partner);
    setIsModalOpen(true);
  };

  // --- Filtering ---
  const filteredPartners = partners.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city_representation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Handshake size={32} className="text-[#2F3293]"/> Channel Partners
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Manage partner applications and approvals</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
            <input 
              type="text" 
              placeholder="Search by name, email or city..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2F3293]/20 focus:border-[#2F3293] outline-none shadow-sm transition-all"
            />
          </div>
          <button onClick={fetchPartners} className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 shadow-sm active:scale-95 transition-all">
            <RefreshCw size={20}/>
          </button>
        </div>
      </div>

      {/* --- TABLE CARD --- */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center flex flex-col items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2F3293] mb-4"></div>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-xs">Loading Applications...</p>
          </div>
        ) : filteredPartners.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-5">Applicant</th>
                  <th className="px-6 py-5">Contact Info</th>
                  <th className="px-6 py-5">Target City</th>
                  <th className="px-6 py-5 text-center">Status</th>
                  <th className="px-6 py-5 text-center">Date</th>
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPartners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#2F3293]/10 text-[#2F3293] flex items-center justify-center font-bold text-lg">
                          {partner.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{partner.name}</p>
                          <p className="text-xs text-slate-500">{partner.company_name || 'Individual'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-600 flex items-center gap-2">
                          <Mail size={12} className="text-slate-400"/> {partner.email}
                        </p>
                        <p className="text-sm font-medium text-slate-600 flex items-center gap-2">
                          <Phone size={12} className="text-slate-400"/> {partner.mobile}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                        <MapPin size={12}/> {partner.city_representation}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={partner.status} />
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-medium text-slate-500">
                      {new Date(partner.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openDetails(partner)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors" title="View Details">
                          <Eye size={18}/>
                        </button>
                        <button onClick={() => handleDelete(partner.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                          <Trash2 size={18}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <Handshake size={32}/>
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Applications Found</h3>
            <p className="text-slate-400">Try adjusting your search query.</p>
          </div>
        )}
      </div>

      {/* --- DETAIL MODAL --- */}
      {isModalOpen && selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                  {selectedPartner.name}
                  <StatusBadge status={selectedPartner.status} />
                </h2>
                <p className="text-slate-500 text-sm mt-1">{selectedPartner.company_name}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-white rounded-full hover:bg-slate-100 border border-slate-200 transition-all text-slate-400 hover:text-slate-600">
                <XCircle size={24}/>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <InfoItem label="Email" value={selectedPartner.email} icon={Mail}/>
                <InfoItem label="Mobile" value={selectedPartner.mobile} icon={Phone}/>
                <InfoItem label="Contact Person" value={selectedPartner.contact_person} icon={CheckCircle}/>
                <InfoItem label="Contact Mobile" value={selectedPartner.contact_mobile || 'N/A'} icon={Phone}/>
                <InfoItem label="City Representation" value={selectedPartner.city_representation} icon={MapPin}/>
                <InfoItem label="Address" value={selectedPartner.address} className="md:col-span-2"/>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Present Activity</h4>
                  <p className="text-slate-700 font-medium leading-relaxed">{selectedPartner.present_activity}</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Experience</h4>
                  <p className="text-slate-700 font-medium leading-relaxed">{selectedPartner.experience}</p>
                </div>
              </div>
            </div>

            {/* Modal Footer (Actions) */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              {selectedPartner.status === 'pending' && (
                <>
                  <button onClick={() => handleStatusUpdate(selectedPartner.id, 'rejected')} className="px-5 py-2.5 bg-white border border-red-200 text-red-600 font-bold rounded-xl hover:bg-red-50 transition-all">
                    Reject Application
                  </button>
                  <button onClick={() => handleStatusUpdate(selectedPartner.id, 'approved')} className="px-5 py-2.5 bg-[#2F3293] text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    Approve Partner
                  </button>
                </>
              )}
              {selectedPartner.status !== 'pending' && (
                 <span className="text-sm font-bold text-slate-400 flex items-center gap-2">
                    Action taken on {new Date(selectedPartner.updated_at).toLocaleDateString()}
                 </span>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

// --- Helper Components ---

const StatusBadge = ({ status }) => {
  const styles = {
    pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    approved: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200'
  };
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${styles[status] || styles.pending}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'approved' ? 'bg-green-500' : status === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
      {status}
    </span>
  );
};

const InfoItem = ({ label, value, icon: Icon, className = "" }) => (
  <div className={className}>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
      {Icon && <Icon size={12}/>} {label}
    </p>
    <p className="font-bold text-slate-800 text-sm md:text-base">{value || 'N/A'}</p>
  </div>
);

export default ChannelPartnerManager;