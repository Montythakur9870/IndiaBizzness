import React, { useState, useEffect } from 'react';
import { Search, RefreshCcw, Trash2, Edit, ChevronLeft, ChevronRight, CheckCircle, XCircle, Eye, Building, Mail, Phone, MapPin, Calendar, CreditCard, LogIn } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
// Import impersonateUserApi
import { getAllUsersApi, deleteUserApi, updateUserApi, impersonateUserApi } from '../../../service/api';

const UserManagement = () => {
  const navigate = useNavigate(); // Initialize hook
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [roleFilter, setRoleFilter] = useState(''); 

  // Modal States
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null); 

  const fetchUsers = async () => {
    setLoading(true);
    try {
        const res = await getAllUsersApi(page, search, roleFilter);
        if(res.data.success) {
            setUsers(res.data.users);
            setTotalPages(res.data.pagination.totalPages);
        }
    } catch (error) { toast.error("Failed to load users"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter]);

  // Handlers
  const handleSearchSubmit = (e) => {
      if(e.key === 'Enter') { setPage(1); fetchUsers(); }
  };

  const handleDelete = async (id) => {
      if(!window.confirm("Permanently delete this user?")) return;
      try {
          await deleteUserApi(id);
          toast.success("User deleted");
          fetchUsers();
      } catch (e) { toast.error("Delete failed"); }
  };

  const handleUpdateUser = async (e) => {
      e.preventDefault();
      try {
          await updateUserApi(editingUser.id, editingUser);
          toast.success("User Updated");
          setEditingUser(null);
          fetchUsers();
      } catch (e) { toast.error("Update failed"); }
  };

  // --- NEW: Login as User Handler ---
  const handleLoginAsUser = async (user) => {
      if (!window.confirm(`Are you sure you want to login as ${user.name}?`)) return;

      try {
          const res = await impersonateUserApi(user.id);
          
          if (res.data.success) {
              // 1. Save Admin Token for later
              const currentToken = localStorage.getItem('token');
              localStorage.setItem('adminToken', currentToken);
              
              // 2. Set User Token
              localStorage.setItem('token', res.data.token);
              
              // 3. Success Message & Redirect
              toast.success(`Logged in as ${user.name}`);
              
              // 4. Force Reload/Redirect to Dashboard
              // Using window.location.href ensures a full reload to clear any admin state in memory
              window.location.href = '/dashboard'; 
          }
      } catch (error) {
          console.error(error);
          toast.error(error.response?.data?.message || "Impersonation Failed");
      }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-in fade-in zoom-in-95 duration-300">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
                <p className="text-sm text-gray-500">Manage buyers, sellers, and admins.</p>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                    <input 
                        type="text" placeholder="Search name, email..." 
                        className="w-full pl-10 pr-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                        value={search} onChange={(e)=>setSearch(e.target.value)} onKeyDown={handleSearchSubmit}
                    />
                </div>
                
                <select className="border p-2 rounded-xl bg-white outline-none" value={roleFilter} onChange={(e)=>{setRoleFilter(e.target.value); setPage(1);}}>
                    <option value="">All Roles</option>
                    <option value="user">Buyers</option>
                    <option value="seller">Sellers</option>
                    <option value="admin">Admins</option>
                </select>

                <button onClick={fetchUsers} className="p-2 border rounded-xl hover:bg-gray-100"><RefreshCcw size={20}/></button>
            </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
                        <tr>
                            <th className="px-6 py-4">User Info</th>
                            <th className="px-6 py-4">Role & Status</th>
                            <th className="px-6 py-4">Current Plan</th>
                            <th className="px-6 py-4">Stats</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? <tr><td colSpan="5" className="text-center py-10">Loading...</td></tr> : users.map(user => (
                            <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 text-lg uppercase">
                                            {user.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-800">{user.name}</div>
                                            <div className="text-xs text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col items-start gap-1">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                            user.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' : 
                                            user.is_seller ? 'bg-orange-50 text-orange-600 border-orange-100' : 
                                            'bg-blue-50 text-blue-600 border-blue-100'
                                        }`}>
                                            {user.role === 'admin' ? 'Administrator' : user.is_seller ? 'Seller Account' : 'Buyer Account'}
                                        </span>
                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                                            {user.is_verified ? <CheckCircle size={12} className="text-green-500"/> : <XCircle size={12} className="text-red-500"/>}
                                            {user.is_verified ? 'Verified' : 'Unverified'}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                                        !user.plan_name || user.plan_name === 'Free' ? 'bg-gray-100 text-gray-600 border-gray-200' :
                                        user.plan_name === 'Standard' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                        user.plan_name === 'Premium' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                        'bg-blue-100 text-blue-700 border-blue-200'
                                    }`}>
                                        {user.plan_name || 'Free Plan'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {user.is_seller ? (
                                        <div className="text-xs space-y-1">
                                            <div className="flex justify-between w-32"><span className="text-gray-500">Credits:</span> <span className="font-bold">{user.credits || 0}</span></div>
                                            <div className="flex justify-between w-32"><span className="text-gray-500">Score:</span> <span className="font-bold">{user.ranking_score || 0}</span></div>
                                        </div>
                                    ) : <span className="text-gray-400 text-xs">-</span>}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        {/* --- LOGIN AS USER BUTTON --- */}
                                        <button 
                                            onClick={() => handleLoginAsUser(user)}
                                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors tooltip"
                                            title="Login as User"
                                        >
                                            <LogIn size={18} />
                                        </button>

                                        <button onClick={()=>setViewingUser(user)} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
                                            <Eye size={18}/>
                                        </button>
                                        <button onClick={()=>setEditingUser(user)} className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors" title="Edit User">
                                            <Edit size={18}/>
                                        </button>
                                        <button onClick={()=>handleDelete(user.id)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete User">
                                            <Trash2 size={18}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Pagination */}
            <div className="p-4 flex justify-between items-center border-t bg-gray-50">
                <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                    <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="p-2 border rounded hover:bg-white disabled:opacity-50"><ChevronLeft size={16}/></button>
                    <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="p-2 border rounded hover:bg-white disabled:opacity-50"><ChevronRight size={16}/></button>
                </div>
            </div>
        </div>

        {/* ... (Keep your existing Modals: viewingUser and editingUser code remains same) ... */}
        {viewingUser && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                    <div className="bg-gray-50 p-6 border-b flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-[#2F3293] text-white flex items-center justify-center text-2xl font-bold uppercase">
                                {viewingUser.name?.charAt(0)}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{viewingUser.name}</h2>
                                <p className="text-sm text-gray-500 flex items-center gap-1"><Mail size={12}/> {viewingUser.email}</p>
                            </div>
                        </div>
                        <button onClick={()=>setViewingUser(null)} className="p-2 bg-white rounded-full border hover:bg-gray-100"><XCircle size={20} className="text-gray-500"/></button>
                    </div>
                    
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Personal Info */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Personal Details</h3>
                            <div className="flex items-center gap-3 text-sm"><Phone size={16} className="text-blue-500"/> <span className="font-medium">{viewingUser.phone || 'N/A'}</span></div>
                            <div className="flex items-center gap-3 text-sm"><MapPin size={16} className="text-blue-500"/> <span className="font-medium">{viewingUser.city}, {viewingUser.state || 'India'}</span></div>
                            <div className="flex items-center gap-3 text-sm"><Calendar size={16} className="text-blue-500"/> <span className="font-medium">Joined: {new Date(viewingUser.created_at).toLocaleDateString()}</span></div>
                        </div>

                        {/* Business Info (If Seller) */}
                        {viewingUser.is_seller && (
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Business Profile</h3>
                                <div className="flex items-center gap-3 text-sm"><Building size={16} className="text-orange-500"/> <span className="font-bold">{viewingUser.company_name || 'N/A'}</span></div>
                                <div className="text-sm text-gray-600"><span className="font-semibold">GST:</span> {viewingUser.gst_number || 'N/A'}</div>
                                <div className="text-sm text-gray-600"><span className="font-semibold">Category:</span> {viewingUser.business_category || 'N/A'}</div>
                            </div>
                        )}

                        {/* Plan Info */}
                        <div className="col-span-1 md:col-span-2 bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><CreditCard size={20}/></div>
                                <div>
                                    <p className="text-xs font-bold text-blue-400 uppercase">Current Plan</p>
                                    <p className="text-lg font-bold text-blue-800">{viewingUser.plan_name || 'Free Plan'}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                {viewingUser.plan_expiry_date ? (
                                    <>
                                        <p className="text-xs text-gray-500">Expires on</p>
                                        <p className="text-sm font-bold text-gray-700">{new Date(viewingUser.plan_expiry_date).toLocaleDateString()}</p>
                                    </>
                                ) : <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Lifetime</span>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- 2. EDIT USER MODAL --- */}
        {editingUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in zoom-in-95">
                    <h2 className="text-xl font-bold mb-4">Edit User: {editingUser.name}</h2>
                    <form onSubmit={handleUpdateUser} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500">Assign Plan (Manual Override)</label>
                            <select className="w-full border p-2.5 rounded-lg mt-1 outline-none focus:border-blue-500" value={editingUser.plan_id || ''} onChange={(e)=>setEditingUser({...editingUser, plan_id: e.target.value})}>
                                <option value="">Select Plan ID</option>
                                {/* Note: Ideally fetch plans list here, hardcoding IDs for demo */}
                                <option value="1">Free Plan (ID: 1)</option>
                                <option value="2">Standard (ID: 2)</option>
                                <option value="3">Premium (ID: 3)</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500">Credits</label>
                                <input type="number" className="w-full border p-2 rounded-lg mt-1" value={editingUser.credits} onChange={(e)=>setEditingUser({...editingUser, credits: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Ranking Score</label>
                                <input type="number" className="w-full border p-2 rounded-lg mt-1" value={editingUser.ranking_score} onChange={(e)=>setEditingUser({...editingUser, ranking_score: e.target.value})}/>
                            </div>
                        </div>
                        
                        <div className="flex gap-3 mt-6">
                            <button className="flex-1 bg-[#2F3293] text-white py-2.5 rounded-lg font-bold hover:bg-[#1a1c5e] transition-colors">Save Changes</button>
                            <button type="button" onClick={()=>setEditingUser(null)} className="flex-1 border py-2.5 rounded-lg font-bold hover:bg-gray-50 transition-colors">Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default UserManagement;