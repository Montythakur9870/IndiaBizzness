import React from 'react';
import { ChevronRight, Trophy } from 'lucide-react';

const rankingData = [
  { id: 1, img: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=300&q=80', name: 'Gaming Keyboards', tag: 'Hot selling' },
  { id: 2, img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=300&q=80', name: 'Off-road Motorcycles', tag: 'Hot selling' },
  { id: 3, img: 'https://images.unsplash.com/photo-1579829366248-204fe8413f31?auto=format&fit=crop&w=300&q=80', name: 'Beginner Drones', tag: 'Hot selling' },
];

const arrivalsData = [
  { id: 1, img: 'https://images.unsplash.com/photo-1585218356055-e1bbc58b11c6?auto=format&fit=crop&w=300&q=80', price: '₹7,516.73', moq: '50', days: '60' },
  { id: 2, img: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=300&q=80', price: '₹1,131.65', moq: '2', days: '60' },
  { id: 3, img: 'https://images.unsplash.com/photo-1615655406736-b37c4fabf923?auto=format&fit=crop&w=300&q=80', price: '₹82.81', moq: '10', days: '60' },
];

const RankingArrivals = () => {
  return (
    <div className="w-full bg-transparent py-2 px-4">
      <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-4">
         
         <div className="w-full lg:w-1/2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Top Ranking</h3>
                    <p className="text-gray-500 text-sm mt-1">Navigate trends with data-driven rankings</p>
                </div>
                <a href="#" className="text-sm text-gray-800 font-medium hover:underline flex items-center">View more <ChevronRight size={16} /></a>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {rankingData.map((item) => (
                    <div key={item.id} className="flex flex-col items-center cursor-pointer group">
                        <div className="bg-gray-50 rounded-lg h-[140px] md:h-[180px] w-full flex items-center justify-center relative mb-3 p-4 transition-transform duration-300 group-hover:scale-105">
                            <img src={item.img} alt={item.name} className="h-full w-full object-contain mix-blend-multiply" />
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-9 bg-[#333] flex flex-col items-center justify-center clip-path-badge z-10 rounded-sm">
                                <span className="text-[7px] text-[#e5c100] font-bold">TOP</span>
                                <Trophy size={10} className="text-[#e5c100]" fill="#e5c100"/>
                            </div>
                        </div>
                        <h4 className="text-sm font-bold text-gray-800 text-center mt-2">{item.name}</h4>
                        <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full mt-1">{item.tag}</span>
                    </div>
                ))}
            </div>
         </div>

         <div className="w-full lg:w-1/2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">New Arrivals</h3>
                    <p className="text-gray-500 text-sm mt-1">Stay ahead with the latest offerings</p>
                </div>
                <a href="#" className="text-sm text-gray-800 font-medium hover:underline flex items-center">View more <ChevronRight size={16} /></a>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {arrivalsData.map((item) => (
                    <div key={item.id} className="flex flex-col cursor-pointer group">
                        <div className="bg-gray-50 rounded-lg h-[140px] md:h-[180px] w-full flex items-center justify-center mb-3 p-4 transition-transform duration-300 group-hover:scale-105">
                            <img src={item.img} alt="New Arrival" className="h-full w-full object-contain mix-blend-multiply" />
                        </div>
                        <div className="flex flex-col items-start px-1">
                            <span className="text-[10px] font-medium text-orange-600 mb-1">Listed in last {item.days} days</span>
                            <span className="text-lg font-bold text-gray-800 leading-tight">{item.price}</span>
                            <span className="text-xs text-gray-500 mt-1">MOQ: {item.moq}</span>
                        </div>
                    </div>
                ))}
            </div>
         </div>

      </div>
    </div>
  );
};

export default RankingArrivals;