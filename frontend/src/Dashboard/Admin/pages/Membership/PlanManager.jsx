import React, { useState, useEffect } from 'react';
import { 
    getAllPlansAdminApi, createPlanApi, updatePlanApi, deletePlanApi 
} from '../../../../service/api'; 
import { Edit, Trash2, Plus, Check, X, Shield, Crown, Zap, Star, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';

const PlanManager = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);

    // Initial Form State
    const initialForm = {
        tier: 'Basic', 
        durationDays: 30, 
        price: '', 
        productLimit: 20, 
        leadLimit: 50, 
        leadAccess: true, 
        isActive: true,
        features: [] // Array of { text: '', tooltip: '' }
    };
    const [formData, setFormData] = useState(initialForm);

    // Feature Input State
    const [featureInput, setFeatureInput] = useState({ text: '', tooltip: '' });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const res = await getAllPlansAdminApi();
            if (res.data.success) setPlans(res.data.plans);
        } catch (error) {
            toast.error("Error fetching plans");
        } finally {
            setLoading(false);
        }
    };

    const handleAddFeature = () => {
        if (!featureInput.text.trim()) return;
        setFormData({
            ...formData,
            features: [...formData.features, { ...featureInput }]
        });
        setFeatureInput({ text: '', tooltip: '' });
    };

    const handleRemoveFeature = (index) => {
        const updatedFeatures = formData.features.filter((_, i) => i !== index);
        setFormData({ ...formData, features: updatedFeatures });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingPlan) {
                await updatePlanApi(editingPlan.id, formData);
                toast.success("Plan Updated Successfully!");
            } else {
                await createPlanApi(formData);
                toast.success("New Plan Created!");
            }
            setIsModalOpen(false);
            setEditingPlan(null);
            fetchPlans(); 
        } catch (error) {
            toast.error("Operation Failed");
        }
    };

    const handleDelete = async (id) => {
        if(!window.confirm("Warning: Deleting a plan will affect users. Are you sure?")) return;
        try {
            await deletePlanApi(id);
            toast.success("Plan Deleted");
            fetchPlans();
        } catch (error) {
            toast.error("Delete Failed");
        }
    };

    const openModal = (plan = null) => {
        if (plan) {
            setEditingPlan(plan);
            setFormData({
                tier: plan.tier,
                price: plan.price,
                durationDays: plan.duration_days,
                productLimit: plan.product_limit,
                leadLimit: plan.lead_limit,
                leadAccess: plan.lead_access === 1,
                isActive: plan.is_active === 1,
                features: plan.features || []
            });
        } else {
            setEditingPlan(null);
            setFormData(initialForm);
        }
        setIsModalOpen(true);
    };

    const getDurationLabel = (days) => {
        if (days === 30) return 'Monthly';
        if (days === 90) return 'Quarterly';
        if (days === 180) return 'Half-Yearly';
        if (days === 365) return 'Yearly';
        if (days > 1000) return 'Lifetime';
        return `${days} Days`;
    };

    const getTierStyle = (tier) => {
        switch(tier) {
            case 'Free': return { bg: 'bg-gray-100', text: 'text-gray-600', icon: Shield };
            case 'Basic': return { bg: 'bg-blue-50', text: 'text-blue-600', icon: Star };
            case 'Standard': return { bg: 'bg-purple-50', text: 'text-purple-600', icon: Zap };
            case 'Premium': return { bg: 'bg-orange-50', text: 'text-orange-600', icon: Crown };
            default: return { bg: 'bg-gray-50', text: 'text-gray-600', icon: Shield };
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Membership Plans Manager</h2>
                    <p className="text-sm text-gray-500">Create and manage subscription tiers and pricing.</p>
                </div>
                <button 
                    onClick={() => openModal()} 
                    className="bg-[#2F3293] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-900 shadow-lg shadow-blue-900/20 transition-all active:scale-95"
                >
                    <Plus size={20}/> Add Price Variant
                </button>
            </div>

            {/* PLANS TABLE */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="p-5">Tier</th>
                                <th className="p-5">Duration</th>
                                <th className="p-5">Price</th>
                                <th className="p-5">Features Count</th>
                                <th className="p-5 text-center">Status</th>
                                <th className="p-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {plans.map((plan) => {
                                const style = getTierStyle(plan.tier);
                                const Icon = style.icon;
                                return (
                                    <tr key={plan.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-5">
                                            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase ${style.bg} ${style.text}`}>
                                                <Icon size={14} /> {plan.tier}
                                            </span>
                                        </td>
                                        <td className="p-5 font-medium text-gray-700">
                                            {getDurationLabel(plan.duration_days)} 
                                            <span className="text-gray-400 text-xs ml-1">({plan.duration_days} Days)</span>
                                        </td>
                                        <td className="p-5 font-bold text-green-600">₹{Number(plan.price).toLocaleString()}</td>
                                        <td className="p-5 text-gray-600 text-sm">{plan.features?.length || 0} features</td>
                                        <td className="p-5 text-center">
                                            {plan.is_active ? 
                                                <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-green-100" title="Active"></span> : 
                                                <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-400 ring-2 ring-red-100" title="Inactive"></span>
                                            }
                                        </td>
                                        <td className="p-5 text-right flex justify-end gap-2">
                                            <button onClick={() => openModal(plan)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition"><Edit size={18}/></button>
                                            <button onClick={() => handleDelete(plan.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"><Trash2 size={18}/></button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {plans.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="7" className="p-10 text-center text-gray-400 italic">No pricing plans found. Add one to get started.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL FORM */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-2xl p-8 shadow-2xl scale-100 animate-in zoom-in-95 duration-200 h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{editingPlan ? 'Edit Pricing' : 'Add New Pricing'}</h3>
                                <p className="text-sm text-gray-500">Configure tier limits, cost, and features.</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors bg-gray-100 p-2 rounded-full"><X size={20}/></button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="space-y-5">
                            
                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Select Tier</label>
                                    <select 
                                        value={formData.tier} 
                                        onChange={e => setFormData({...formData, tier: e.target.value})}
                                        className="w-full p-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-[#2F3293] outline-none transition"
                                    >
                                        <option value="Free">Free</option>
                                        <option value="Basic">Basic</option>
                                        <option value="Standard">Standard</option>
                                        <option value="Premium">Premium</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Duration</label>
                                    <select 
                                        value={formData.durationDays} 
                                        onChange={e => setFormData({...formData, durationDays: Number(e.target.value)})}
                                        className="w-full p-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-[#2F3293] outline-none transition"
                                    >
                                        <option value={30}>Monthly (30 Days)</option>
                                        <option value={90}>Quarterly (90 Days)</option>
                                        <option value={180}>Half-Yearly (180 Days)</option>
                                        <option value={365}>Yearly (365 Days)</option>
                                        <option value={36500}>Lifetime (Free)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-5">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Price (₹)</label>
                                    <input 
                                        type="number" 
                                        required 
                                        placeholder="e.g. 499"
                                        value={formData.price} 
                                        onChange={e => setFormData({...formData, price: e.target.value})} 
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Prod Limit</label>
                                    <input 
                                        type="number" 
                                        required 
                                        value={formData.productLimit} 
                                        onChange={e => setFormData({...formData, productLimit: e.target.value})} 
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-1">Lead Limit</label>
                                    <input 
                                        type="number" 
                                        required 
                                        value={formData.leadLimit} 
                                        onChange={e => setFormData({...formData, leadLimit: e.target.value})} 
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition"
                                    />
                                </div>
                            </div>

                            {/* DYNAMIC FEATURES SECTION */}
                            <div className="border-t pt-4">
                                <label className="text-sm font-bold text-gray-700 block mb-3">Plan Features</label>
                                
                                <div className="flex gap-2 mb-3">
                                    <input 
                                        type="text" 
                                        placeholder="Feature Name (e.g. 24/7 Support)" 
                                        value={featureInput.text}
                                        onChange={(e) => setFeatureInput({ ...featureInput, text: e.target.value })}
                                        className="flex-1 p-3 border rounded-xl text-sm"
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="Tooltip Description (e.g. Email & Phone support available)" 
                                        value={featureInput.tooltip}
                                        onChange={(e) => setFeatureInput({ ...featureInput, tooltip: e.target.value })}
                                        className="flex-1 p-3 border rounded-xl text-sm"
                                    />
                                    <button type="button" onClick={handleAddFeature} className="bg-green-600 text-white p-3 rounded-xl hover:bg-green-700"><Plus size={20}/></button>
                                </div>

                                <div className="space-y-2 bg-gray-50 p-4 rounded-xl max-h-40 overflow-y-auto border border-gray-100">
                                    {formData.features.map((feat, index) => (
                                        <div key={index} className="flex justify-between items-center bg-white p-2 rounded-lg shadow-sm border border-gray-100">
                                            <div className="flex items-center gap-2">
                                                <Check size={16} className="text-green-500"/>
                                                <div>
                                                    <span className="font-medium text-sm text-gray-800 block">{feat.text}</span>
                                                    {feat.tooltip && <span className="text-xs text-gray-500 flex items-center gap-1"><Info size={10}/> {feat.tooltip}</span>}
                                                </div>
                                            </div>
                                            <button type="button" onClick={() => handleRemoveFeature(index)} className="text-red-400 hover:text-red-600"><X size={16}/></button>
                                        </div>
                                    ))}
                                    {formData.features.length === 0 && <p className="text-xs text-gray-400 text-center italic">No custom features added.</p>}
                                </div>
                            </div>
                            
                            <div className="bg-gray-50 p-4 rounded-xl space-y-3 border border-gray-100">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        checked={formData.leadAccess} 
                                        onChange={e => setFormData({...formData, leadAccess: e.target.checked})} 
                                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                                    />
                                    <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-700">Allow Access to Buyer Leads</span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        checked={formData.isActive} 
                                        onChange={e => setFormData({...formData, isActive: e.target.checked})} 
                                        className="w-5 h-5 text-green-600 rounded focus:ring-green-500 cursor-pointer"
                                    />
                                    <span className="text-sm font-semibold text-gray-700 group-hover:text-green-700">Set Plan as Active (Visible)</span>
                                </label>
                            </div>

                            <button 
                                type="submit" 
                                className="w-full bg-[#2F3293] text-white py-3.5 rounded-xl font-bold text-lg hover:bg-blue-900 shadow-lg shadow-blue-900/20 transition-all active:scale-95"
                            >
                                {editingPlan ? 'Update Plan' : 'Create Plan'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlanManager;