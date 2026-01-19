import React from 'react';
import { TrendingUp, Users, ShoppingBag, DollarSign, ArrowUpRight } from 'lucide-react';

const DashboardOverview = () => {
  // Mock Data for stats
  const stats = [
    { title: 'Total Revenue', value: '₹4.2L', icon: DollarSign, color: 'bg-green-500', trend: '+12%' },
    { title: 'Active Sellers', value: '1,240', icon: Users, color: 'bg-blue-500', trend: '+4%' },
    { title: 'Total Products', value: '8,430', icon: ShoppingBag, color: 'bg-orange-500', trend: '+18%' },
    { title: 'New Leads', value: '342', icon: TrendingUp, color: 'bg-purple-500', trend: '+22%' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</h3>
              </div>
              <div className={`${stat.color} p-3 rounded-lg text-white shadow-sm`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600 font-medium">
              <ArrowUpRight size={16} className="mr-1" />
              <span>{stat.trend} from last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Inquiries</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="py-3 px-4">Buyer Name</th>
                <th className="py-3 px-4">Requirement</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-3 px-4 font-medium text-gray-800">Rahul Enterprises</td>
                <td className="py-3 px-4 text-gray-600">Need 500kg Industrial Steel</td>
                <td className="py-3 px-4"><span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">Pending</span></td>
                <td className="py-3 px-4 text-right text-gray-500 text-sm">2 hours ago</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-800">Krystal Movies</td>
                <td className="py-3 px-4 text-gray-600">Video Wall Setup</td>
                <td className="py-3 px-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">Completed</span></td>
                <td className="py-3 px-4 text-right text-gray-500 text-sm">5 hours ago</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;