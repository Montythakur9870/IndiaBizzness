import React, { useState, useEffect } from 'react';
import { 
    getAllLeadsAdminApi, getLeadDistributionApi 
} from '../../../../service/api';
import { 
    Eye, Users, Calendar, MapPin, Search, ChevronDown, CheckCircle2, XCircle, Mail 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import moment from 'moment'; // Install moment if not exists: npm i moment

const AdminLeadManager = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedLead, setSelectedLead] = useState(null); // For Modal
    const [distributionList, setDistributionList] = useState([]); // Sellers list for modal
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const res = await getAllLeadsAdminApi();
            if (res.data.success) {
                setLeads(res.data.leads);
            }
        } catch (error) {
            toast.error("Failed to load leads");
        } finally {
            setLoading(false);
        }
    };

    // Open Modal and Fetch Who Received the Lead
    const handleViewDetails = async (lead) => {
        setSelectedLead(lead);
        setDetailsLoading(true);
        setDistributionList([]);
        try {
            const res = await getLeadDistributionApi(lead.id);
            if (res.data.success) {
                setDistributionList(res.data.distribution);
            }
        } catch (error) {
            toast.error("Failed to fetch distribution details");
        } finally {
            setDetailsLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedLead(null);
        setDistributionList([]);
    };

    // Filter Logic
    const filteredLeads = leads.filter(l => 
        l.sender_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.sender_city?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Lead Manager (Admin)</h1>
                    <p className="text-sm text-gray-500">Track all incoming requirements and their distribution.</p>
                </div>
                
                {/* Search Bar */}
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                    <input 
                        type="text" 
                        placeholder="Search by Buyer Name, Product or City..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2F3293]/20 bg-white shadow-sm"
                    />
                </div>
            </div>

            {/* MAIN TABLE */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="p-5">ID & Date</th>
                                <th className="p-5">Buyer Details</th>
                                <th className="p-5">Requirement</th>
                                <th className="p-5">Distribution Status</th>
                                <th className="p-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-10 text-center">Loading Leads...</td></tr>
                            ) : filteredLeads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-blue-50/50 transition-colors group">
                                    <td className="p-5">
                                        <span className="font-bold text-gray-800">#{lead.id}</span>
                                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                            <Calendar size={12}/>
                                            {moment(lead.created_at).format('DD MMM, YYYY')}
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="font-semibold text-gray-800">{lead.sender_name}</div>
                                        <div className="text-xs text-gray-500">{lead.sender_mobile}</div>
                                        <div className="flex items-center gap-1 text-xs text-blue-600 mt-1">
                                            <MapPin size={12}/> {lead.sender_city}
                                        </div>
                                    </td>
                                    <td className="p-5 max-w-xs">
                                        <div className="text-sm text-gray-700 line-clamp-2" title={lead.message}>
                                            {lead.message}
                                        </div>
                                        {lead.is_direct_enquiry === 1 && (
                                            <span className="mt-1 inline-block px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] rounded-full font-bold">
                                                Direct Enquiry
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-5">
                                        {lead.distributed_count > 0 ? (
                                            <div className="flex items-center gap-2 text-green-700 bg-green-50 px-3 py-1.5 rounded-lg w-fit">
                                                <Users size={16}/>
                                                <span className="text-sm font-bold">Sent to {lead.distributed_count} Sellers</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-red-700 bg-red-50 px-3 py-1.5 rounded-lg w-fit">
                                                <XCircle size={16}/>
                                                <span className="text-sm font-bold">Not Distributed</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-5 text-right">
                                        <button 
                                            onClick={() => handleViewDetails(lead)}
                                            className="bg-white border border-gray-200 text-gray-700 hover:text-[#2F3293] hover:border-[#2F3293] px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm flex items-center gap-2 ml-auto"
                                        >
                                            <Eye size={16}/> View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* DISTRIBUTION DETAILS MODAL */}
            {selectedLead && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
                        
                        {/* Modal Header */}
                        <div className="bg-gray-50 p-6 border-b border-gray-100 flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Lead Distribution Report</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Lead ID: #{selectedLead.id} • Buyer: {selectedLead.sender_name}
                                </p>
                            </div>
                            <button onClick={closeModal} className="text-gray-400 hover:text-red-500 bg-white p-2 rounded-full shadow-sm">
                                <XCircle size={24}/>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                            {detailsLoading ? (
                                <div className="text-center py-10 text-gray-500">Loading Sellers list...</div>
                            ) : distributionList.length === 0 ? (
                                <div className="text-center py-10 bg-yellow-50 rounded-xl border border-yellow-100 text-yellow-700">
                                    No sellers received this lead. (Check Plan Limits or Category Mapping)
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                                        Sent to {distributionList.length} Sellers
                                    </h4>
                                    
                                    <div className="grid gap-3">
                                        {distributionList.map((dist, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-blue-50/50 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-[#2F3293]/10 flex items-center justify-center text-[#2F3293] font-bold text-lg">
                                                        {dist.seller_name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h5 className="font-bold text-gray-800">{dist.company_name || dist.seller_name}</h5>
                                                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                                                            <span className="flex items-center gap-1"><Mail size={12}/> {dist.email}</span>
                                                            <span className="flex items-center gap-1"><Phone size={12}/> {dist.phno}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-right">
                                                    {dist.is_read === 1 ? (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                                                            <CheckCircle2 size={14}/> Viewed
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                                                            Delivered
                                                        </span>
                                                    )}
                                                    <div className="text-[10px] text-gray-400 mt-1">
                                                        {moment(dist.assigned_at).fromNow()}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminLeadManager;