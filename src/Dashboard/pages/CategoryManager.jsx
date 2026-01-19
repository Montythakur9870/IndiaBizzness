import React, { useState } from 'react';
import { Upload, Plus, Search, Edit, Trash2, Eye } from 'lucide-react';

const CategoryManager = () => {
  const [activeTab, setActiveTab] = useState('list'); // 'add' or 'list'

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Category Manager</h2>
          <p className="text-gray-500 text-sm">Manage your product categories and sub-categories</p>
        </div>
        <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
          <button 
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'list' ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Total Category
          </button>
          <button 
             onClick={() => setActiveTab('add')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'add' ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            Add Category
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* TAB 1: Total Category List */}
        {activeTab === 'list' && <CategoryList />}

        {/* TAB 2: Add Category Form */}
        {activeTab === 'add' && <AddCategoryForm />}

      </div>
    </div>
  );
};

// --- Sub Component: Add Category Form ---
const AddCategoryForm = () => {
  return (
    <div className="p-6 max-w-2xl">
      <form className="space-y-6">
        {/* Image Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Category Image</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-gray-50">
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <Upload size={24} />
              </div>
              <p className="text-sm text-gray-600 font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-gray-400">SVG, PNG, JPG (max. 800x400px)</p>
            </div>
            <input type="file" className="hidden" />
          </div>
        </div>

        {/* Inputs */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Category Name</label>
            <input 
              type="text" 
              placeholder="e.g. Industrial Machines" 
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4">
          <button type="submit" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm transition-colors flex items-center gap-2">
            <Plus size={18} /> Create Category
          </button>
        </div>
      </form>
    </div>
  );
};

// --- Sub Component: Category List Table ---
const CategoryList = () => {
  // Mock Data
  const categories = [
    { id: 1, name: 'Industrial Plants', status: 'Active', products: 124, date: '2024-01-15' },
    { id: 2, name: 'Electronics & Electrical', status: 'Active', products: 850, date: '2024-01-12' },
    { id: 3, name: 'Building Construction', status: 'Inactive', products: 45, date: '2023-12-20' },
  ];

  return (
    <div>
      {/* Table Filters */}
      <div className="p-4 border-b border-gray-200 flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search categories..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold border-b">Category Name</th>
              <th className="px-6 py-4 font-semibold border-b">Total Products</th>
              <th className="px-6 py-4 font-semibold border-b">Status</th>
              <th className="px-6 py-4 font-semibold border-b">Created At</th>
              <th className="px-6 py-4 font-semibold border-b text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{cat.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{cat.products} items</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    cat.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {cat.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{cat.date}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button className="text-gray-400 hover:text-blue-600 transition-colors"><Edit size={18} /></button>
                  <button className="text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoryManager;