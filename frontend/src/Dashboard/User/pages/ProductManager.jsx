import React, { useState } from 'react';
import { Package, Plus, Upload, X, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProductManager = () => {
  const [view, setView] = useState('list'); // 'list' or 'add'
  
  // Form State
  const [productData, setProductData] = useState({
     name: '', slug: '', category: '', subCategory: '', 
     price: '', unit: 'Piece', moq: '1', stock: true, 
     stockQty: 0, description: '', images: []
  });

  // Auto Generate Slug
  const handleNameChange = (e) => {
     const name = e.target.value;
     const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
     setProductData({ ...productData, name: name, slug: slug });
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    toast.success("Product Added Successfully!");
    setView('list');
  };

  // --- VIEW 1: PRODUCT LIST ---
  if (view === 'list') {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Products</h2>
          <button onClick={() => setView('add')} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-blue-700 transition">
            <Plus size={18}/> Add New Product
          </button>
        </div>

        <div className="bg-white rounded-xl border shadow-sm overflow-hidden min-h-[400px]">
           {/* Placeholder for list */}
           <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center h-full">
               <div className="bg-blue-50 p-4 rounded-full mb-3">
                 <Package size={40} className="text-blue-400"/>
               </div>
               <h3 className="text-lg font-bold text-gray-800">No Products Found</h3>
               <p className="max-w-xs mx-auto mt-1">Start selling by adding your first product to the marketplace.</p>
           </div>
        </div>
      </div>
    );
  }

  // --- VIEW 2: ADD PRODUCT FORM ---
  return (
    <div className="max-w-4xl mx-auto animate-in slide-in-from-right-8 duration-300">
       <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setView('list')} className="p-2 hover:bg-gray-200 rounded-full transition"><ArrowLeft size={20}/></button>
          <h2 className="text-2xl font-bold text-gray-800">Add New Product</h2>
       </div>

       <form onSubmit={handleSaveProduct} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-8">
          
          {/* Basic Info */}
          <div>
             <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Basic Information</h3>
             <div className="grid md:grid-cols-2 gap-6">
                <div className="col-span-2">
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product Name *</label>
                   <input required value={productData.name} onChange={handleNameChange} className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none" placeholder="e.g. Industrial Hydraulic Pump" />
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product Slug (SEO URL)</label>
                   <input value={productData.slug} readOnly className="w-full p-2.5 bg-gray-50 border rounded-lg text-gray-500 cursor-not-allowed" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price (₹)</label>
                       <input type="number" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none" />
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Unit</label>
                       <select className="w-full p-2.5 border rounded-lg bg-white">
                          <option>Piece</option>
                          <option>Kg</option>
                          <option>Set</option>
                          <option>Meter</option>
                       </select>
                   </div>
                </div>
             </div>
          </div>

          {/* Categorization */}
          <div>
             <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Categorization</h3>
             <div className="grid md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category *</label>
                   <select className="w-full p-2.5 border rounded-lg bg-white">
                      <option>Select Category</option>
                      <option>Industrial Machinery</option>
                      <option>Electronics</option>
                   </select>
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sub Category *</label>
                   <select className="w-full p-2.5 border rounded-lg bg-white">
                      <option>Select Sub-Category</option>
                   </select>
                </div>
             </div>
          </div>

          {/* Inventory & Images */}
          <div className="grid md:grid-cols-2 gap-8">
             <div>
                <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Inventory & Contact</h3>
                <div className="space-y-4">
                   <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg border">
                      <span className="text-sm font-medium">In Stock?</span>
                      <label className="relative inline-flex items-center cursor-pointer ml-auto">
                        <input type="checkbox" className="sr-only peer" checked={productData.stock} onChange={() => setProductData({...productData, stock: !productData.stock})} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Stock Quantity</label>
                       <input type="number" className="w-full p-2.5 border rounded-lg" placeholder="Available Qty" />
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Minimum Order Qty (MOQ)</label>
                       <input type="number" className="w-full p-2.5 border rounded-lg" defaultValue="1" />
                   </div>
                </div>
             </div>

             <div>
                <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Product Images</h3>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-blue-50 hover:border-blue-400 transition cursor-pointer h-[200px] flex flex-col items-center justify-center">
                   <Upload size={32} className="text-blue-400 mb-2" />
                   <p className="text-sm font-medium text-gray-600">Click to Upload Images</p>
                   <p className="text-xs text-gray-400 mt-1">SVG, PNG, JPG (Max 800x800px)</p>
                </div>
             </div>
          </div>

          {/* Description */}
          <div>
             <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">Detailed Description</h3>
             <textarea rows="5" className="w-full p-4 border rounded-lg focus:ring-2 focus:ring-blue-100 outline-none" placeholder="Describe product features, specifications, and warranty details..."></textarea>
          </div>

          <div className="pt-4 border-t flex justify-end gap-4">
             <button type="button" onClick={() => setView('list')} className="px-6 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg">Cancel</button>
             <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-md flex items-center gap-2">
                <Save size={18} /> Publish Product
             </button>
          </div>

       </form>
    </div>
  );
};
export default ProductManager;