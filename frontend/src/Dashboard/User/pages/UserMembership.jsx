import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Crown, Check, X, Clock, Zap, Star, Shield, AlertCircle, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMyProfileApi, getPublicPlansApi, upgradeMembershipApi } from '../../../service/api'; 
import { useAuth } from '../../../context/AuthContext';

const UserMembership = () => {
    const { user, setUser } = useAuth(); // Global User Context
    const location = useLocation(); 
    const [allPlans, setAllPlans] = useState([]);
    const [activeDuration, setActiveDuration] = useState(30); 
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    
    // --- 1. CONFIGURATION: DURATION TABS ---
    const durations = [
        { label: 'Monthly', days: 30 },
        { label: 'Quarterly', days: 90 },
        { label: 'Half Yearly', days: 180 },
        { label: 'Yearly', days: 365, badge: 'Best Value' },
    ];

    // --- 2. CONFIGURATION: TIERS UI (Styling Only) ---
    const tiers = [
        { id: 'Basic', color: 'blue', icon: Star },
        { id: 'Standard', color: 'purple', icon: Zap },
        { id: 'Premium', color: 'orange', icon: Crown }
    ];

    // --- 3. FETCH DATA ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Plans and latest User Profile in parallel
                const [plansRes, userRes] = await Promise.all([
                    getPublicPlansApi(),
                    getMyProfileApi()
                ]);

                if (plansRes.data.success) {
                    setAllPlans(plansRes.data.plans);
                }
                
                // Sync Context with latest Server Data on Load
                if (userRes.data.success && setUser) {
                    setUser(userRes.data.user);
                    // Update Local Storage to keep data fresh on refresh
                    localStorage.setItem('user', JSON.stringify(userRes.data.user));
                }

            } catch (error) {
                console.error("Error loading data", error);
                toast.error("Failed to load plans.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        // eslint-disable-next-line
    }, []);

    // --- 4. HANDLE REDIRECT FROM PUBLIC PAGE ---
    useEffect(() => {
        if (!loading && location.state?.targetPlanId && allPlans.length > 0) {
            const targetPlan = allPlans.find(p => p.id === location.state.targetPlanId);
            if (targetPlan) {
                setActiveDuration(targetPlan.duration_days);
                toast('Please confirm your upgrade below.', { icon: '👇' });
                // Clear state history
                window.history.replaceState({}, document.title);
            }
        }
    }, [loading, location.state, allPlans]);

    // --- 5. LOGIC: Find specific plan based on Tier & Duration ---
    const getPlanData = (tierName) => {
        const plan = allPlans.find(p => p.tier === tierName && p.duration_days === activeDuration);
        return plan ? { ...plan, found: true } : { found: false, price: 0, product_limit: 0, lead_limit: 0 };
    };

    // --- 6. ACTION: UPGRADE / EXTEND ---
    const handleAction = async (planId, planName, actionType) => {
        if (!planId) return;
        
        const confirmMsg = actionType === 'Extend' 
            ? `Extend your ${planName} plan?`
            : `Upgrade to ${planName}?`;

        if (!window.confirm(confirmMsg)) return;

        setProcessingId(planId);
        try {
            const res = await upgradeMembershipApi(planId);
            
            if (res.data.success) {
                toast.success(`Success! Plan updated to ${planName}`);
                
                // --- CRITICAL FIX: Update Global State Immediately ---
                if(setUser) {
                    setUser(res.data.user);
                }
                localStorage.setItem('user', JSON.stringify(res.data.user));
                
            } else {
                toast.error(res.data.message || "Action failed");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Server Error");
        } finally {
            setProcessingId(null);
        }
    };

    // --- TOOLTIP COMPONENT ---
    const FeatureWithTooltip = ({ text, tooltip, color }) => (
        <li className="flex items-center justify-between text-sm text-gray-600 group relative py-1">
            <div className="flex items-center gap-3">
                <div className={`p-1 rounded-full bg-${color}-50 shrink-0`}>
                    <Check size={14} className={`text-${color}-600`} strokeWidth={3}/>
                </div>
                <span className="leading-tight">{text}</span>
            </div>
            {tooltip && (
                <div className="relative group/tip ml-2">
                    <Info size={14} className="text-gray-400 cursor-help hover:text-gray-600"/>
                    <div className="absolute bottom-full right-0 mb-2 w-48 bg-gray-800 text-white text-xs p-2 rounded shadow-lg opacity-0 group-hover/tip:opacity-100 transition pointer-events-none z-50">
                        {tooltip}
                        <div className="absolute top-full right-1 w-2 h-2 bg-gray-800 rotate-45 -mt-1"></div>
                    </div>
                </div>
            )}
        </li>
    );

    if (loading) return (
        <div className="flex justify-center items-center h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2F3293]"></div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto pb-12 animate-in fade-in zoom-in-95 duration-500">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">My Membership</h2>
                <p className="text-sm text-gray-500">Manage your subscription, upgrade plan, or extend validity.</p>
            </div>

            {/* --- CURRENT ACTIVE PLAN DASHBOARD --- */}
            <div className="bg-gradient-to-r from-[#2F3293] to-[#5b5fd8] rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-blue-900/20 mb-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm border border-white/10 flex items-center gap-1">
                                <Crown size={12} className="text-yellow-300 fill-yellow-300"/> Active Plan
                            </span>
                        </div>
                        {/* Dynamic User Plan Name */}
                        <h3 className="text-4xl font-extrabold mb-2 tracking-tight">{user?.plan_name || 'Free Plan'}</h3>
                        
                        {user?.plan_expiry_date ? (
                            <p className="text-blue-100 flex items-center gap-2 text-sm font-medium bg-blue-900/30 px-3 py-1.5 rounded-lg w-fit mt-2">
                                <Clock size={16} className="text-blue-200"/> 
                                Expires on: <span className="text-white">{new Date(user.plan_expiry_date).toLocaleDateString()}</span>
                            </p>
                        ) : (
                            <p className="text-blue-200 text-sm mt-1">Lifetime Validity</p>
                        )}
                    </div>
                    
                    {/* Dynamic User Stats */}
                    <div className="flex gap-4 bg-white/10 p-5 rounded-xl backdrop-blur-md border border-white/10 w-full md:w-auto justify-around md:justify-start">
                        <div className="text-center min-w-[80px]">
                            <span className="block text-3xl font-bold">{user?.product_limit}</span>
                            <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Products</span>
                        </div>
                        <div className="w-px bg-white/20"></div>
                        <div className="text-center min-w-[80px]">
                            <span className="block text-3xl font-bold">{user?.lead_limit}</span>
                            <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Leads</span>
                        </div>
                        <div className="w-px bg-white/20"></div>
                        <div className="text-center min-w-[80px]">
                            <span className="block text-3xl font-bold flex justify-center items-center h-[36px]">
                                {user?.lead_access ? <Check className="text-green-400" size={28}/> : <X className="text-red-300 opacity-70" size={24}/>}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Access</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- DURATION TABS --- */}
            <div className="flex justify-center mb-10 sticky top-20 z-30">
                <div className="bg-white p-1.5 rounded-full shadow-lg border border-gray-100 inline-flex flex-wrap justify-center gap-1">
                    {durations.map((d) => (
                        <button key={d.days} onClick={() => setActiveDuration(d.days)} className={`relative px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${activeDuration === d.days ? 'bg-[#2F3293] text-white shadow-md scale-105' : 'text-gray-500 hover:text-[#2F3293] hover:bg-gray-50'}`}>
                            {d.label}
                            {d.badge && activeDuration !== d.days && <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[9px] px-1.5 py-0.5 rounded-full shadow-sm animate-pulse hidden md:block">{d.badge}</span>}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- PLAN CARDS --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {tiers.map((tier) => {
                    const plan = getPlanData(tier.id);
                    
                    // SAFE ID COMPARISON (Number vs String Fix)
                    const isCurrentPlan = Number(user?.plan_id) === Number(plan.id);
                    const Icon = tier.icon;

                    let buttonText = 'Upgrade Now';
                    let actionType = 'Upgrade';
                    let isButtonDisabled = false;
                    
                    if (!plan.found) {
                        buttonText = 'Unavailable';
                        isButtonDisabled = true;
                    } else if (isCurrentPlan) {
                        buttonText = 'Extend Plan';
                        actionType = 'Extend';
                    }

                    return (
                        <div key={tier.id} className={`relative bg-white rounded-2xl p-6 border flex flex-col transition-all duration-300 ${isCurrentPlan ? 'border-blue-600 ring-4 ring-blue-50 shadow-none' : 'border-gray-200 shadow-lg hover:shadow-xl hover:-translate-y-1'} ${tier.id === 'Premium' && !isCurrentPlan ? 'border-orange-200 shadow-orange-100' : ''}`}>
                            
                            {tier.id === 'Premium' && !isCurrentPlan && (
                                <div className="absolute top-0 inset-x-0 -mt-3 flex justify-center"><span className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">Recommended</span></div>
                            )}

                            {/* Header */}
                            <div className="mb-6 text-center">
                                <div className={`inline-flex p-3 rounded-2xl bg-${tier.color}-50 text-${tier.color}-600 mb-4 shadow-sm`}><Icon size={28} strokeWidth={2} /></div>
                                <h3 className={`text-xl font-bold uppercase tracking-wider text-${tier.color}-700`}>{tier.id}</h3>
                                <div className="mt-4 flex items-center justify-center gap-1">
                                    {plan.found ? <><span className="text-2xl text-gray-400 font-bold">₹</span><span className="text-5xl font-extrabold text-gray-800 tracking-tight">{Number(plan.price).toLocaleString()}</span></> : <span className="text-2xl font-bold text-gray-400 py-3 block">--</span>}
                                </div>
                                <p className="text-xs text-gray-400 mt-2 font-medium bg-gray-50 inline-block px-3 py-1 rounded-full">per {durations.find(d => d.days === activeDuration)?.label.toLowerCase().replace('ly', '')}</p>
                            </div>

                            <div className="w-full h-px bg-gray-100 mb-6"></div>

                            {/* Features */}
                            <ul className="space-y-3 mb-8 flex-1">
                                <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><div className={`p-1 rounded-full bg-${tier.color}-50 shrink-0`}><Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/></div><span>List <b>{plan.product_limit || 0}</b> Products</span></li>
                                <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><div className={`p-1 rounded-full bg-${tier.color}-50 shrink-0`}><Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/></div><span>Get <b>{plan.lead_limit || 0}</b> Leads</span></li>
                                <li className="flex items-center gap-3 text-sm text-gray-700 font-medium"><div className={`p-1 rounded-full ${plan.lead_access ? `bg-${tier.color}-50` : 'bg-red-50'} shrink-0`}>{plan.lead_access ? <Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/> : <X size={14} className="text-red-500" strokeWidth={3}/>}</div><span className={!plan.lead_access ? "text-gray-400" : ""}>{plan.lead_access ? 'Lead Access Enabled' : 'No Lead Access'}</span></li>
                                
                                {plan.features && plan.features.map((feat, i) => (
                                    <FeatureWithTooltip key={i} text={feat.text} tooltip={feat.tooltip} color={tier.color} />
                                ))}
                            </ul>

                            <button onClick={() => handleAction(plan.id, tier.id, actionType)} disabled={isButtonDisabled || processingId === plan.id} className={`w-full py-4 rounded-xl font-bold text-sm transition-all flex justify-center items-center gap-2 ${isCurrentPlan ? `bg-${tier.color}-600 text-white hover:bg-${tier.color}-700 shadow-lg` : `bg-gray-800 text-white hover:bg-gray-900 shadow-lg`} ${isButtonDisabled ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : ''}`}>
                                {processingId === plan.id && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                                {buttonText}
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className="mt-12 bg-blue-50 rounded-lg p-4 flex gap-3 items-start border border-blue-100">
                <AlertCircle className="text-blue-600 shrink-0 mt-0.5" size={20}/>
                <p className="text-sm text-blue-800"><strong>Note:</strong> Extending a plan will reset your quota and extend the expiry date by the selected duration from today.</p>
            </div>
        </div>
    );
};

export default UserMembership;