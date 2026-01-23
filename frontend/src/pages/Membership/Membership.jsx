import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Star, Zap, Crown, Shield, Info } from 'lucide-react';
import { getPublicPlansApi } from '../../service/api'; 
import { useAuth } from '../../context/AuthContext';

const MembershipPage = () => {
    const [allPlans, setAllPlans] = useState([]); 
    const [activeDuration, setActiveDuration] = useState(30); // Default: Monthly (30 days)
    const [loading, setLoading] = useState(true);
    
    const { user } = useAuth();
    const navigate = useNavigate();

    // --- 1. CONFIGURATION: DURATION TABS ---
    const durations = [
        { label: 'Monthly', days: 30 },
        { label: 'Quarterly', days: 90 },
        { label: 'Half Yearly', days: 180 },
        { label: 'Yearly', days: 365, badge: 'Best Value' },
    ];

    // --- 2. CONFIGURATION: TIERS UI (Styling Only - Data is Dynamic) ---
    const tiers = [
        { id: 'Free', color: 'gray', icon: Shield },
        { id: 'Basic', color: 'blue', icon: Star },
        { id: 'Standard', color: 'purple', icon: Zap },
        { id: 'Premium', color: 'orange', icon: Crown }
    ];

    // --- 3. FETCH DATA ---
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await getPublicPlansApi();
                if (res.data.success) {
                    setAllPlans(res.data.plans);
                }
            } catch (error) {
                console.error("Error fetching plans", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, []);

    // --- 4. HELPER: FIND PLAN PRICE & DATA ---
    const getPlanDetails = (tierName, durationDays) => {
        if (!allPlans || !tierName) return { found: false };

        // 1. FREE PLAN LOGIC
        if (tierName === 'Free') {
            const freePlan = allPlans.find(p => p.tier === 'Free');
            return freePlan ? { ...freePlan, found: true } : { found: false };
        }

        // 2. PAID PLANS LOGIC
        const plan = allPlans.find(p => p.tier === tierName && p.duration_days === durationDays);
        return plan ? { ...plan, found: true } : { found: false };
    };

    // --- HANDLE BUY CLICK ---
    const handleBuy = (planId) => {
        if (!planId) return;
        
        if (user) {
            // User is logged in -> Go to Dashboard to confirm purchase
            navigate('/dashboard/membership', { state: { targetPlanId: planId } });
        } else {
            // User NOT logged in -> Go to Login
            navigate('/login', { state: { message: "Please login to purchase a membership plan." } });
        }
    };

    // --- 5. HELPER COMPONENT FOR DYNAMIC FEATURES ---
    const FeatureItem = ({ text, tooltip, color }) => (
        <li className="flex items-start justify-between gap-3 text-sm text-gray-600 group relative">
            <div className="flex items-start gap-3 flex-1">
                <div className={`p-1 rounded-full bg-${color}-50 shrink-0 mt-0.5`}>
                    <Check size={14} className={`text-${color}-600`} strokeWidth={3}/>
                </div>
                <span className="leading-tight">{text}</span>
            </div>
            
            {/* Info Icon with Tooltip */}
            {tooltip && (
                <div className="relative group/tip shrink-0">
                    <Info size={16} className="text-gray-400 cursor-help hover:text-gray-600 transition-colors"/>
                    <div className="absolute bottom-full right-0 mb-2 w-52 bg-gray-800 text-white text-xs p-3 rounded-lg shadow-xl opacity-0 group-hover/tip:opacity-100 pointer-events-none transition-all duration-200 z-50 transform translate-y-2 group-hover/tip:translate-y-0">
                        {tooltip}
                        {/* Tooltip Arrow */}
                        <div className="absolute top-full right-1.5 w-2 h-2 bg-gray-800 rotate-45 -mt-1"></div>
                    </div>
                </div>
            )}
        </li>
    );

    return (
        <div className="bg-gray-50 min-h-screen font-sans pb-20">
            
            {/* --- HERO HEADER --- */}
            <div className="bg-[#2F3293] text-white pt-20 pb-48 px-6 text-center relative overflow-hidden rounded-b-[50px] shadow-2xl">
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6">
                        Simple Pricing for <br/> <span className="text-orange-400">Every Business</span>
                    </h1>
                    <p className="text-lg text-blue-100 max-w-2xl mx-auto">
                        Choose the duration that fits your budget. Upgrade anytime.
                    </p>
                </div>
            </div>

            {/* --- DURATION TABS (PILLS) --- */}
            <div className="relative z-20 -mt-36 flex justify-center mb-12 px-4">
                <div className="bg-white p-2 rounded-full shadow-xl inline-flex flex-wrap justify-center gap-2 border border-gray-100">
                    {durations.map((d) => (
                        <button
                            key={d.days}
                            onClick={() => setActiveDuration(d.days)}
                            className={`
                                relative px-6 py-3 rounded-full text-sm font-bold transition-all duration-300
                                ${activeDuration === d.days 
                                    ? 'bg-orange-500 text-white shadow-md transform scale-105' 
                                    : 'text-gray-600 hover:bg-gray-50'
                                }
                            `}
                        >
                            {d.label}
                            {d.badge && (
                                <span className="absolute -top-3 right-0 bg-[#2F3293] text-white text-[9px] px-2 py-0.5 rounded-full animate-pulse">
                                    {d.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- PRICING CARDS GRID --- */}
            <div className="max-w-7xl mx-auto px-6">
                {loading ? (
                    <div className="text-center py-20">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p>Loading Pricing...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        {tiers.map((tier) => {
                            // Fetch dynamic plan data
                            const plan = getPlanDetails(tier.id, activeDuration);
                            const isFree = tier.id === 'Free';
                            const Icon = tier.icon;
                            
                            return (
                                <div 
                                    key={tier.id} 
                                    className={`
                                        relative bg-white rounded-2xl p-6 flex flex-col transition-all duration-300 group
                                        ${tier.id === 'Premium' ? 'border-2 border-orange-400 shadow-2xl scale-105 z-10' : 'border border-gray-100 shadow-lg hover:shadow-xl'}
                                    `}
                                >
                                    {tier.id === 'Premium' && (
                                        <div className="absolute top-0 inset-x-0 -mt-3 flex justify-center">
                                            <span className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                                                <Crown size={12} fill="currentColor"/> Recommended
                                            </span>
                                        </div>
                                    )}

                                    {/* Header */}
                                    <div className="mb-4 text-center">
                                        <div className={`inline-flex p-3 rounded-2xl bg-${tier.color}-50 text-${tier.color}-600 mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
                                            <Icon size={28} strokeWidth={2} />
                                        </div>
                                        <h3 className={`text-xl font-bold uppercase tracking-wider text-${tier.color}-600`}>
                                            {tier.id}
                                        </h3>
                                        <div className="mt-4 flex items-baseline justify-center">
                                            {isFree ? (
                                                <span className="text-4xl font-extrabold text-gray-800">Free</span>
                                            ) : (
                                                <>
                                                    <span className="text-xl font-bold text-gray-500 mr-1">₹</span>
                                                    <span className="text-4xl font-extrabold text-gray-800">
                                                        {plan.found ? Number(plan.price).toLocaleString() : '--'}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2 font-medium bg-gray-50 inline-block px-3 py-1 rounded-full">
                                            {isFree ? 'Lifetime Validity' : `per ${durations.find(d => d.days === activeDuration)?.label.toLowerCase().replace('ly', '')}`}
                                        </p>
                                    </div>

                                    {/* Divider */}
                                    <div className="w-full h-px bg-gray-100 mb-6"></div>

                                    {/* Dynamic Features List */}
                                    <ul className="space-y-3 mb-8 flex-1">
                                        {/* 1. Core Limits (Product & Leads) */}
                                        <li className="flex items-center gap-3 text-sm text-gray-700 font-medium">
                                            <div className={`p-1 rounded-full bg-${tier.color}-50 shrink-0`}>
                                                <Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/>
                                            </div>
                                            <span>List <b>{plan.product_limit || 0}</b> Products</span>
                                        </li>
                                        <li className="flex items-center gap-3 text-sm text-gray-700 font-medium">
                                            <div className={`p-1 rounded-full bg-${tier.color}-50 shrink-0`}>
                                                <Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/>
                                            </div>
                                            <span>Get <b>{plan.lead_limit || 0}</b> Leads</span>
                                        </li>
                                        
                                        <li className="flex items-center gap-3 text-sm text-gray-700 font-medium">
                                            <div className={`p-1 rounded-full ${plan.lead_access ? `bg-${tier.color}-50` : 'bg-red-50'} shrink-0`}>
                                                {plan.lead_access 
                                                    ? <Check size={14} className={`text-${tier.color}-600`} strokeWidth={3}/> 
                                                    : <X size={14} className="text-red-500" strokeWidth={3}/>
                                                }
                                            </div>
                                            <span className={!plan.lead_access ? "text-gray-400" : ""}>
                                                {plan.lead_access ? 'Lead Access Enabled' : 'No Lead Access'}
                                            </span>
                                        </li>

                                        {/* 2. Custom Dynamic Features from DB */}
                                        {plan.features && plan.features.length > 0 ? (
                                            plan.features.map((feat, idx) => (
                                                <FeatureItem 
                                                    key={idx} 
                                                    text={feat.text} 
                                                    tooltip={feat.tooltip} 
                                                    color={tier.color}
                                                />
                                            ))
                                        ) : (
                                            !isFree && <li className="text-xs text-center text-gray-400 italic pt-2">Standard features included</li>
                                        )}
                                    </ul>

                                    {/* Action Button */}
                                    <button 
                                        onClick={() => handleBuy(plan.id)}
                                        disabled={!plan.found && !isFree}
                                        className={`
                                            w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95
                                            ${isFree 
                                                ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' 
                                                : tier.id === 'Premium'
                                                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:shadow-orange-500/40'
                                                    : 'bg-[#2F3293] text-white hover:bg-blue-900 shadow-blue-900/20'
                                            }
                                            ${(!plan.found && !isFree) ? 'opacity-50 cursor-not-allowed bg-gray-200 text-gray-400 shadow-none' : ''}
                                        `}
                                    >
                                        {!plan.found && !isFree 
                                            ? 'Coming Soon' 
                                            : isFree ? 'Get Started' : 'Subscribe Now'
                                        }
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* --- ADMIN NOTE --- */}
            <div className="text-center mt-16 text-gray-400 text-xs px-4">
                <p>Prices and features are subject to change. VAT may apply.</p>
            </div>

        </div>
    );
};

export default MembershipPage;