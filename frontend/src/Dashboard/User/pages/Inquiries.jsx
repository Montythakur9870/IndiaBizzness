import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { MessageCircle } from 'lucide-react';

const Inquiries = () => {
  const { user } = useAuth();
  
  return (
    <div>
       <h2 className="text-2xl font-bold text-gray-800 mb-6">
         {user?.is_seller ? 'Buyer Inquiries' : 'My Requirements Status'}
       </h2>
       
       <div className="space-y-4">
          {/* Mock Inquiry Item */}
          <div className="bg-white p-4 rounded-xl border shadow-sm flex gap-4 hover:shadow-md transition">
             <div className="bg-blue-50 p-3 rounded-full h-fit text-blue-600"><MessageCircle size={24}/></div>
             <div>
                <h4 className="font-bold text-gray-800">{user?.is_seller ? 'Requirement for 500kg Steel' : 'Quote Received: Industrial Drill'}</h4>
                <p className="text-sm text-gray-500 mt-1">
                   {user?.is_seller 
                     ? 'Buyer: Rahul Traders | Location: Delhi | "Please send best quote..."' 
                     : 'Seller: MachTools India | Price: ₹12,000 | "We have stock ready..."'
                   }
                </p>
                <div className="mt-3 text-xs text-gray-400">2 hours ago</div>
             </div>
          </div>
       </div>
    </div>
  );
};
export default Inquiries;