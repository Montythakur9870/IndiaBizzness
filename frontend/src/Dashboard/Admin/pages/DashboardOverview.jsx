import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, Users, Eye, MousePointer, ArrowUpRight, Activity 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { getDashboardStats } from '../../../service/api'; 

const AdminOverview = () => {
  const [data, setData] = useState({
    totalVisits: 0,
    uniqueVisitors: 0,
    dailyVisits: 0,
    graphData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDashboardStats();
        setData(res.data);
      } catch (error) {
        console.error("Stats Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Stats Cards Data
  const stats = [
    { title: 'Total Visits', value: data.totalVisits, icon: Eye, color: 'text-blue-600', bg: 'bg-blue-100', trend: 'All Time' },
    { title: 'Unique Visitors', value: data.uniqueVisitors, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100', trend: 'Distinct IPs' },
    { title: 'Today\'s Traffic', value: data.dailyVisits, icon: Activity, color: 'text-green-600', bg: 'bg-green-100', trend: 'Last 24h' },
    { title: 'Conversion Rate', value: '2.4%', icon: MousePointer, color: 'text-orange-600', bg: 'bg-orange-100', trend: 'Estimated' },
  ];

  if (loading) return <div className="p-10 text-center text-gray-500">Loading Analytics...</div>;

  return (
    <div className="max-w-[1600px] mx-auto animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">Traffic Analytics</h2>
           <p className="text-gray-500 text-sm mt-1">Real-time visitor insights & performance.</p>
        </div>
      </div>
      
      {/* 1. Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-semibold tracking-wide">{stat.title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 mt-2">{stat.value}</h3>
              </div>
              <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs font-medium text-gray-500">
              <TrendingUp size={14} className="mr-1 text-green-500" />
              <span>{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Main Graph Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Traffic Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800">Website Traffic (Last 7 Days)</h3>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.graphData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorUnique" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  
                  {/* Blue Area: Total Visits */}
                  <Area 
                    type="monotone" 
                    dataKey="Visits" 
                    stroke="#2563eb" 
                    fillOpacity={1} 
                    fill="url(#colorVisits)" 
                    strokeWidth={3}
                  />
                  
                  {/* Purple Area: Unique Visitors */}
                  <Area 
                    type="monotone" 
                    dataKey="Unique" 
                    stroke="#9333ea" 
                    fillOpacity={1} 
                    fill="url(#colorUnique)" 
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Status Widget */}
          <div className="bg-slate-900 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden flex flex-col justify-between">
             <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500 rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
             
             <div>
               <h3 className="text-lg font-bold mb-2 relative z-10">Realtime Insight</h3>
               <p className="text-slate-400 text-sm mb-6">Traffic data is updated instantly on every page load.</p>
               
               <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                      <span className="text-slate-300">System Status</span>
                      <span className="text-green-400 font-bold flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                        Live
                      </span>
                  </div>
                  <div className="pt-2">
                      <p className="text-3xl font-bold">{data.dailyVisits}</p>
                      <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Visits Today</p>
                  </div>
               </div>
             </div>

             <div className="mt-6">
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full w-[85%] rounded-full animate-pulse"></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-right">Data Sync: Active</p>
             </div>
          </div>

      </div>
    </div>
  );
};

export default AdminOverview;