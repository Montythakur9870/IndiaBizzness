import React, { useState, useEffect } from 'react';
import { Search, RefreshCcw, Trash2, Edit, ChevronLeft, ChevronRight, Filter, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getAllUsersApi, deleteUserApi, updateUserApi } from '../../../service/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [roleFilter, setRoleFilter] = useState(''); // '' | 'admin' | 'user' | 'seller'

  // Edit Modal State
  const [editingUser, setEditingUser] = useState(null);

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

  return (
    <div className="p-6 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-300">
        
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
                        type="text" placeholder="Search name, email, company..." 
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
                            <th className="px-6 py-4">Membership</th>
                            <th className="px-6 py-4">Credits/Score</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? <tr><td colSpan="5" className="text-center py-10">Loading...</td></tr> : users.map(user => (
                            <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-bold text-gray-800">{user.name}</div>
                                    <div className="text-xs text-gray-500">{user.email}</div>
                                    {user.company_name && <div className="text-xs text-blue-600 mt-1 font-medium">{user.company_name}</div>}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${user.role==='admin'?'bg-red-100 text-red-700': user.is_seller ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {user.role === 'user' && user.is_seller ? 'Seller' : user.role}
                                    </span>
                                    <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                                        {user.is_verified ? <CheckCircle size={12} className="text-green-500"/> : <XCircle size={12} className="text-red-500"/>}
                                        {user.is_verified ? 'Verified' : 'Unverified'}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    {user.is_seller ? (
                                        <span className={`px-2 py-1 rounded text-xs font-bold capitalize border ${
                                            user.membership_type === 'platinum' ? 'bg-slate-800 text-white border-slate-800' :
                                            user.membership_type === 'gold' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                            'bg-gray-100 text-gray-600 border-gray-200'
                                        }`}>
                                            {user.membership_type} Plan
                                        </span>
                                    ) : <span className="text-gray-400">-</span>}
                                </td>
                                <td className="px-6 py-4">
                                    {user.is_seller ? (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold">Credits: {user.credits}</span>
                                            <span className="text-xs text-gray-500">Score: {user.ranking_score}</span>
                                        </div>
                                    ) : <span className="text-gray-400">-</span>}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <button onClick={()=>setEditingUser(user)} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit size={16}/></button>
                                    <button onClick={()=>handleDelete(user.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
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

        {/* Edit Modal */}
        {editingUser && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in zoom-in-95">
                    <h2 className="text-xl font-bold mb-4">Edit User: {editingUser.name}</h2>
                    <form onSubmit={handleUpdateUser} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500">Membership Type</label>
                            <select className="w-full border p-2 rounded" value={editingUser.membership_type} onChange={(e)=>setEditingUser({...editingUser, membership_type: e.target.value})}>
                                <option value="free">Free</option>
                                <option value="silver">Silver</option>
                                <option value="gold">Gold</option>
                                <option value="platinum">Platinum</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500">Credits</label>
                                <input type="number" className="w-full border p-2 rounded" value={editingUser.credits} onChange={(e)=>setEditingUser({...editingUser, credits: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Ranking Score</label>
                                <input type="number" className="w-full border p-2 rounded" value={editingUser.ranking_score} onChange={(e)=>setEditingUser({...editingUser, ranking_score: e.target.value})}/>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" checked={editingUser.is_premium} onChange={(e)=>setEditingUser({...editingUser, is_premium: e.target.checked ? 1 : 0})} />
                            <label className="text-sm font-bold">Premium User</label>
                        </div>
                        
                        <div className="flex gap-3 mt-6">
                            <button className="flex-1 bg-slate-900 text-white py-2 rounded-lg font-bold">Save Changes</button>
                            <button type="button" onClick={()=>setEditingUser(null)} className="flex-1 border py-2 rounded-lg font-bold hover:bg-gray-50">Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default UserManagement;