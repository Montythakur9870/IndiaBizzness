import React, { useEffect, useState } from 'react';
import { 
  BarChart3, Activity, Eye, MousePointer, Users, Loader2, Calendar 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { getDashboardStats } from '../../../../service/api'; 

const WebsiteTrafficAnalytics = () => {
  const [filter, setFilter] = useState('week');
  const [loading, setLoading] = useState(true);
  const [trafficData, setTrafficData] = useState({
    totalVisits: 0, uniqueVisitors: 0, dailyVisits: 0, 
    conversionRate: 0, graphData: []
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await getDashboardStats(filter);
        if (res.data && res.data.success) {
            setTrafficData({
                totalVisits: res.data.totalVisits || 0,
                uniqueVisitors: res.data.uniqueVisitors || 0,
                dailyVisits: res.data.dailyVisits || 0,
                conversionRate: res.data.conversionRate || 0,
                graphData: res.data.graphData || []
            });
        }
      } catch (error) {
        console.error("Failed to fetch traffic stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filter]);

  return (
    <div className="p-6 md:p-8 min-h-screen bg-slate-50 font-sans space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
           <h2 className="text-3xl font-black text-[#0B0F19] tracking-tight flex items-center gap-3">
             <BarChart3 className="text-blue-600" size={32}/> Website Analytics
           </h2>
           <p className="text-slate-500 text-sm font-medium tracking-wide mt-1">Detailed traffic and visitor insights</p>
        </div>
        
        {/* Filter Tabs */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm flex gap-1">
            {[
                { label: '24 Hours', val: 'day' },
                { label: 'Weekly', val: 'week' },
                { label: 'Monthly', val: 'month' },
                { label: 'Yearly', val: 'year' }
            ].map((tab) => (
                <button 
                    key={tab.val} 
                    onClick={() => setFilter(tab.val)} 
                    className={`px-4 py-2 text-[11px] font-bold uppercase tracking-widest rounded-lg transition-all ${filter === tab.val ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                    {tab.label}
                </button>
            ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
            { label: 'Total Visits', val: trafficData.totalVisits, icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Unique Users', val: trafficData.uniqueVisitors, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: 'Visits Today', val: trafficData.dailyVisits, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Conversion Rate', val: `${trafficData.conversionRate}%`, icon: MousePointer, color: 'text-orange-600', bg: 'bg-orange-50' }
        ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                    <div className={`${stat.bg} ${stat.color} w-12 h-12 rounded-2xl flex items-center justify-center`}>
                        <stat.icon size={24}/>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg">{filter}</span>
                </div>
                <h4 className="text-3xl font-black text-slate-800">{loading ? '...' : stat.val.toLocaleString()}</h4>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-1">{stat.label}</p>
            </div>
        ))}
      </div>

      {/* Main Chart Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden p-1">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-black text-slate-800">Traffic Overview</h3>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <Calendar size={14}/> Data for {filter}
            </div>
        </div>

        <div className="relative h-[500px] w-full p-4 md:p-8">
            {loading && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-[2.5rem]">
                    <Loader2 className="animate-spin text-blue-600" size={40} />
                </div>
            )}

            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData.graphData}>
                    <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} 
                        dy={15} 
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} 
                        dx={-15} 
                    />
                    <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', backgroundColor: '#0f172a', color: '#fff', padding: '12px 20px' }} 
                        itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                        cursor={{ stroke: '#2563eb', strokeWidth: 2 }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="Visits" 
                        stroke="#2563eb" 
                        strokeWidth={4} 
                        fill="url(#chartGrad)" 
                        animationDuration={1500} 
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default WebsiteTrafficAnalytics;