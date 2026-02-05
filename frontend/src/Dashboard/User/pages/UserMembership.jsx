import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Crown, Check, X, Clock, Zap, Star, Shield, AlertCircle, Info, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMyProfileApi, getPublicPlansApi, upgradeMembershipApi } from '../../../service/api'; 
import { useAuth } from '../../../context/AuthContext';

const UserMembership = () => {
    const { user, setUser } = useAuth(); 
    const location = useLocation(); 
    const [allPlans, setAllPlans] = useState([]);
    const [activeDuration, setActiveDuration] = useState(365); // Default to Yearly
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    
    const durations = [
        { label: 'Monthly', days: 30 },
        { label: 'Quarterly', days: 90 },
        { label: 'Half Yearly', days: 180 },
        { label: 'Yearly', days: 365, badge: 'Best Value' },
    ];

    const tiers = [
        { id: 'Basic', color: 'blue', icon: Star },
        { id: 'Standard', color: 'purple', icon: Zap },
        { id: 'Premium', color: 'orange', icon: Crown }
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [plansRes, userRes] = await Promise.all([
                    getPublicPlansApi(),
                    getMyProfileApi()
                ]);

                if (plansRes.data.success) setAllPlans(plansRes.data.plans);
                
                if (userRes.data.success && setUser) {
                    setUser(userRes.data.user);
                    localStorage.setItem('user', JSON.stringify(userRes.data.user));
                }
            } catch (error) {
                toast.error("Failed to load plans.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [setUser]);

    useEffect(() => {
        if (!loading && location.state?.targetPlanId && allPlans.length > 0) {
            const targetPlan = allPlans.find(p => p.id === location.state.targetPlanId);
            if (targetPlan) {
                setActiveDuration(targetPlan.duration_days);
                toast('Please confirm your selection below.', { icon: '👇' });
                window.history.replaceState({}, document.title);
            }
        }
    }, [loading, location.state, allPlans]);

   // --- Modified Helper: Find plan based on Tier & Duration ---
    // --- Updated Helper: Safe Mapping ---
    const getPlanData = (tierName) => {
        if (!allPlans || allPlans.length === 0) return { found: false };

        // 1. Exact Match (Tier + Duration)
        // Note: activeDuration number hai aur duration_days DB se string ya number ho sakta hai
        const plan = allPlans.find(p => 
            p.tier?.toLowerCase() === tierName.toLowerCase() && 
            Number(p.duration_days) === Number(activeDuration)
        );

        if (plan) return { ...plan, found: true };

        // 2. Fallback: Agar exact match nahi mila to us Tier ka koi bhi plan (Optional)
        const fallback = allPlans.find(p => p.tier?.toLowerCase() === tierName.toLowerCase());
        return fallback ? { ...fallback, found: false } : { found: false };
    };

    const handleAction = async (planId, planName, actionType) => {
        if (!planId) return;
        if (!window.confirm(`${actionType} your membership to ${planName}?`)) return;

        setProcessingId(planId);
        try {
            const res = await upgradeMembershipApi(planId);
            if (res.data.success) {
                toast.success(`Plan updated to ${planName}!`);
                if(setUser) setUser(res.data.user);
                localStorage.setItem('user', JSON.stringify(res.data.user));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Server Error");
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-[60vh]">
            <Loader2 className="animate-spin text-[#2F3293]" size={40} />
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto pb-12 animate-in fade-in duration-500">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">My Membership</h2>
                <p className="text-sm text-gray-500">View your current limits and upgrade your business reach.</p>
            </div>

            {/* --- CURRENT ACTIVE PLAN DASHBOARD --- */}
            <div className="bg-gradient-to-br from-[#2F3293] to-[#4e52c2] rounded-3xl p-8 text-white shadow-2xl mb-12 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="text-center md:text-left">
                        <span className="bg-white/20 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-white/20 mb-4 inline-block">
                            Current Status
                        </span>
                        <h3 className="text-4xl font-black mb-2">{user?.plan_name || 'Free Plan'}</h3>
                        
                        {user?.plan_expiry_date ? (
                            <div className="flex items-center gap-2 text-blue-100 text-sm bg-black/20 px-4 py-2 rounded-xl w-fit">
                                <Clock size={16}/> 
                                Valid until: <span className="font-bold text-white">{new Date(user.plan_expiry_date).toLocaleDateString()}</span>
                            </div>
                        ) : (
                            <p className="text-blue-200 text-sm font-medium">Standard Access Mode</p>
                        )}
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
                        {[
                            { label: 'Products', val: user?.product_limit === -1 ? '∞' : user?.product_limit },
                            { label: 'Leads Used', val: `${user?.leads_consumed || 0}/${user?.lead_limit === -1 ? '∞' : user?.lead_limit}` },
                            { label: 'Access', val: user?.lead_access ? <Check size={24} className="mx-auto text-green-400"/> : <X size={24} className="mx-auto text-red-300"/> }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl text-center min-w-[100px]">
                                <span className="block text-2xl font-black">{stat.val}</span>
                                <span className="text-[9px] uppercase font-bold text-blue-200 tracking-tighter">{stat.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- DURATION SELECTOR --- */}
            <div className="flex justify-center mb-12">
                <div className="bg-white p-1.5 rounded-full shadow-xl border border-gray-100 inline-flex gap-1 overflow-x-auto">
                    {durations.map((d) => (
                        <button key={d.days} onClick={() => setActiveDuration(d.days)} className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeDuration === d.days ? 'bg-[#2F3293] text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}>
                            {d.label} {d.badge && <span className="ml-1 text-[8px] bg-green-500 text-white px-1.5 py-0.5 rounded-full uppercase">{d.badge}</span>}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- CARDS --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {tiers.map((tier) => {
                    const plan = getPlanData(tier.id);
                    const isCurrentPlan = Number(user?.plan_id) === Number(plan.id);
                    const Icon = tier.icon;

                    return (
                        <div key={tier.id} className={`bg-white rounded-3xl p-8 border-2 transition-all flex flex-col ${isCurrentPlan ? 'border-[#2F3293] shadow-2xl scale-105' : 'border-gray-100 shadow-xl hover:border-blue-200'}`}>
                            <div className="text-center mb-6">
                                <div className={`inline-flex p-4 rounded-2xl bg-${tier.color}-50 text-${tier.color}-600 mb-4`}><Icon size={32} /></div>
                                <h3 className="text-xl font-black text-gray-800 uppercase">{tier.id}</h3>
                                <div className="mt-4 flex items-center justify-center">
                                    <span className="text-4xl font-black text-gray-900">₹{plan.found ? Number(plan.price).toLocaleString() : '--'}</span>
                                </div>
                                <span className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1 block">Valid for {activeDuration} Days</span>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3 text-sm font-bold text-gray-600">
                                    <Check className="text-green-500" size={18}/> 
                                    <span>{plan.product_limit === -1 ? 'Unlimited' : plan.product_limit} Products</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm font-bold text-gray-600">
                                    <Check className="text-green-500" size={18}/> 
                                    <span>{plan.lead_limit === -1 ? 'Unlimited' : plan.lead_limit} Leads</span>
                                </li>
                                <li className="flex items-center gap-3 text-sm font-bold text-gray-600">
                                    {plan.lead_access ? <Check className="text-green-500" size={18}/> : <X className="text-red-400" size={18}/>}
                                    <span className={!plan.lead_access ? 'text-gray-300' : ''}>Direct Contact Access</span>
                                </li>
                            </ul>

                            <button 
                                onClick={() => handleAction(plan.id, tier.id, isCurrentPlan ? 'Extend' : 'Upgrade')} 
                                disabled={!plan.found || processingId === plan.id} 
                                className={`w-full py-4 rounded-2xl font-black transition-all active:scale-95 flex items-center justify-center gap-2 ${
                                    isCurrentPlan ? 'bg-green-500 text-white shadow-green-200 shadow-lg' : 'bg-gray-900 text-white hover:bg-black shadow-xl'
                                } ${!plan.found ? 'opacity-20 cursor-not-allowed' : ''}`}
                            >
                                {processingId === plan.id ? <Loader2 className="animate-spin" size={20}/> : isCurrentPlan ? 'Current Plan' : 'Select Plan'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default UserMembership;