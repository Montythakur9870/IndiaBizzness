import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, Users, Eye, MousePointer, Calendar, Filter, ArrowUp, ArrowDown, Activity 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { getDashboardStats } from '../../../service/api'; 

const AdminOverview = () => {
  const [filter, setFilter] = useState('week'); // options: 'day', 'week', 'month', 'year'
  const [loading, setLoading] = useState(true);
  
  // State for data
  const [statsData, setStatsData] = useState({
    totalVisits: 0,
    uniqueVisitors: 0,
    dailyVisits: 0,
    conversionRate: 2.4,
    graphData: []
  });

  // --- Mock Function to Simulate Graph Data Change based on Filter ---
  // (In real scenario, pass 'filter' to your API)
  const fetchGraphData = (selectedFilter) => {
    // Note: Replace this logic with actual API call: await getDashboardStats(selectedFilter)
    const baseData = [
      { name: 'Mon', Visits: 4000, Unique: 2400 },
      { name: 'Tue', Visits: 3000, Unique: 1398 },
      { name: 'Wed', Visits: 2000, Unique: 9800 },
      { name: 'Thu', Visits: 2780, Unique: 3908 },
      { name: 'Fri', Visits: 1890, Unique: 4800 },
      { name: 'Sat', Visits: 2390, Unique: 3800 },
      { name: 'Sun', Visits: 3490, Unique: 4300 },
    ];
    
    // Simulating data changes for effect
    return baseData.map(item => ({
        ...item,
        Visits: selectedFilter === 'day' ? Math.random() * 500 : item.Visits * (selectedFilter === 'month' ? 4 : 1),
        Unique: selectedFilter === 'day' ? Math.random() * 300 : item.Unique * (selectedFilter === 'month' ? 4 : 1)
    }));
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Pass filter to API if your backend supports it: getDashboardStats(filter)
        const res = await getDashboardStats();
        
        // Simulating graph update based on filter locally
        const dynamicGraph = fetchGraphData(filter);

        setStatsData({
            ...res.data,
            graphData: dynamicGraph // Overriding with dynamic data for demo
        });
      } catch (error) {
        console.error("Stats Error:", error);
      } finally {
        setTimeout(() => setLoading(false), 500); // Small delay for animation
      }
    };
    fetchData();
  }, [filter]);

  // --- Configuration for Cards ---
  const cards = [
    { 
        title: 'Total Visits', 
        value: statsData.totalVisits.toLocaleString(), 
        icon: Eye, 
        gradient: 'from-blue-500 to-blue-600', 
        shadow: 'shadow-blue-200',
        trend: '+12.5%', 
        isUp: true 
    },
    { 
        title: 'Unique Visitors', 
        value: statsData.uniqueVisitors.toLocaleString(), 
        icon: Users, 
        gradient: 'from-purple-500 to-purple-600', 
        shadow: 'shadow-purple-200',
        trend: '+8.2%', 
        isUp: true 
    },
    { 
        title: 'Realtime Traffic', 
        value: statsData.dailyVisits.toLocaleString(), 
        icon: Activity, 
        gradient: 'from-emerald-500 to-emerald-600', 
        shadow: 'shadow-emerald-200',
        trend: '-2.4%', 
        isUp: false 
    },
    { 
        title: 'Conversion Rate', 
        value: `${statsData.conversionRate}%`, 
        icon: MousePointer, 
        gradient: 'from-orange-500 to-orange-600', 
        shadow: 'shadow-orange-200',
        trend: '+4.1%', 
        isUp: true 
    },
  ];

  // --- Filter Options ---
  const filters = [
    { label: '24 Hours', value: 'day' },
    { label: '7 Days', value: 'week' },
    { label: '30 Days', value: 'month' },
    { label: '12 Months', value: 'year' },
  ];

  if (loading) return (
    <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2F3293]"></div>
    </div>
  );

  return (
    <div className="max-w-[1600px] mx-auto pb-10 animate-in fade-in zoom-in-95 duration-500">
      
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
           <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">Dashboard Overview</h2>
           <p className="text-gray-500 mt-1 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
             System updated just now
           </p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
            {filters.map((f) => (
                <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        filter === f.value 
                        ? 'bg-[#2F3293] text-white shadow-md' 
                        : 'text-gray-500 hover:bg-gray-50 hover:text-[#2F3293]'
                    }`}
                >
                    {f.label}
                </button>
            ))}
        </div>
      </div>
      
      {/* --- 1. STATS CARDS (Professional Design) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, index) => (
          <div 
            key={index} 
            className="group relative bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
          >
            {/* Decorative Background Blob */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-10 group-hover:opacity-20 transition-opacity`}></div>

            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                    <card.icon size={22} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${card.isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {card.isUp ? <ArrowUp size={12}/> : <ArrowDown size={12}/>}
                    {card.trend}
                </div>
            </div>

            <div>
                <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                <h3 className="text-3xl font-extrabold text-gray-800 mt-1 tracking-tight">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* --- 2. MAIN GRAPH & WIDGET SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Traffic Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg shadow-gray-100/50 border border-gray-100 p-6 md:p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Traffic Analysis</h3>
                    <p className="text-sm text-gray-400">Comparing total visits vs unique visitors</p>
                </div>
                <button className="text-sm text-[#2F3293] font-bold bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2">
                    <Calendar size={16}/> Report
                </button>
            </div>
            
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={statsData.graphData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2F3293" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2F3293" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorUnique" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ fontWeight: '600' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle"/>
                  
                  {/* Primary Area */}
                  <Area 
                    name="Total Visits"
                    type="monotone" 
                    dataKey="Visits" 
                    stroke="#2F3293" 
                    fillOpacity={1} 
                    fill="url(#colorVisits)" 
                    strokeWidth={3}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                    animationDuration={1500}
                  />
                  
                  {/* Secondary Area */}
                  <Area 
                    name="Unique Users"
                    type="monotone" 
                    dataKey="Unique" 
                    stroke="#ec4899" 
                    fillOpacity={1} 
                    fill="url(#colorUnique)" 
                    strokeWidth={3}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dark Live Widget */}
          <div className="bg-[#1e1b4b] rounded-2xl shadow-xl p-8 text-white relative overflow-hidden flex flex-col justify-between group">
              {/* Background Animations */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[80px] opacity-20 -mr-20 -mt-20 animate-pulse"></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500 rounded-full blur-[60px] opacity-20 -ml-10 -mb-10"></div>
              
              <div>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md">
                        <Activity size={20} className="text-blue-300"/>
                    </div>
                    <h3 className="text-lg font-bold relative z-10">Realtime Insight</h3>
                </div>
                
                <div className="space-y-6 relative z-10">
                   {/* Meter 1 */}
                   <div>
                       <div className="flex justify-between text-sm mb-2 text-blue-200">
                           <span>Server Load</span>
                           <span className="font-bold">24%</span>
                       </div>
                       <div className="w-full bg-blue-900/50 h-2 rounded-full overflow-hidden">
                           <div className="bg-blue-400 h-full w-[24%] rounded-full shadow-[0_0_10px_rgba(96,165,250,0.5)]"></div>
                       </div>
                   </div>

                   {/* Meter 2 */}
                   <div>
                       <div className="flex justify-between text-sm mb-2 text-purple-200">
                           <span>Active Sessions</span>
                           <span className="font-bold text-white">{statsData.dailyVisits}</span>
                       </div>
                       <div className="w-full bg-purple-900/50 h-2 rounded-full overflow-hidden">
                           <div className="bg-purple-400 h-full w-[65%] rounded-full shadow-[0_0_10px_rgba(192,132,252,0.5)]"></div>
                       </div>
                   </div>
                </div>
              </div>

              <div className="mt-8 relative z-10">
                 <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-blue-200 uppercase font-bold tracking-wider">Status</p>
                        <p className="text-green-400 font-bold flex items-center gap-2 mt-1">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            Operational
                        </p>
                    </div>
                    <Activity className="text-green-400 opacity-50" size={32}/>
                 </div>
              </div>
          </div>

      </div>
    </div>
  );
};

export default AdminOverview;