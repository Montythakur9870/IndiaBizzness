import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Upload, MapPin, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { City } from 'country-state-city'; 
import axios from 'axios';
import { SERVER_URL } from '../../../../service/api'; 

const CityManager = () => {
    const [dbCities, setDbCities] = useState([]); 
    const [allIndianCities, setAllIndianCities] = useState([]); 
    const [loading, setLoading] = useState(false);
    
    // Form States
    const [selectedCityName, setSelectedCityName] = useState('');
    const [image, setImage] = useState(null);
    const [priority, setPriority] = useState(0);

    // 1. Load Data on Mount
    useEffect(() => {
        loadStaticCities();
        fetchDbCities();
    }, []);

    // Package se India ki cities lana
    const loadStaticCities = () => {
        const cities = City.getCitiesOfCountry('IN'); // 'IN' = India code
        setAllIndianCities(cities);
    };

    // Database (MySQL) se featured cities lana
    const fetchDbCities = async () => {
        try {
            const res = await axios.get(`${SERVER_URL}/api/cities`);
            if (res.data.success) {
                setDbCities(res.data.cities);
            }
        } catch (error) {
            console.error("Error fetching cities:", error);
        }
    };

    // 2. Handle Submit (Add City)
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!selectedCityName || !image) {
            return toast.error("Please select a city and image!");
        }

        // Check duplicate
        const exists = dbCities.find(c => c.name.toLowerCase() === selectedCityName.toLowerCase());
        if (exists) return toast.error("City already added to homepage!");

        const formData = new FormData();
        formData.append('name', selectedCityName);
        formData.append('cityImage', image); // Backend me 'upload.single("cityImage")' hai
        formData.append('priority', priority);

        setLoading(true);
        try {
            const token = localStorage.getItem('token'); // Auth Token
            await axios.post(`${SERVER_URL}/api/cities/add`, formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            toast.success("City Added Successfully!");
            fetchDbCities(); // Refresh List
            // Reset Form
            setSelectedCityName('');
            setImage(null);
            setPriority(0);
        } catch (error) {
            console.error(error);
            toast.error("Failed to add city");
        } finally {
            setLoading(false);
        }
    };

    // 3. Handle Delete
    const handleDelete = async (id) => {
        if(!window.confirm("Are you sure you want to remove this city?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${SERVER_URL}/api/cities/delete/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success("City Removed");
            fetchDbCities();
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    return (
        <div className="p-6 max-w-[1400px] mx-auto animate-in fade-in zoom-in-95 duration-300">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <MapPin className="text-[#2F3293]" /> Homepage City Manager
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* --- LEFT: ADD FORM --- */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 h-fit">
                    <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-700">
                        <Plus size={18}/> Add New City
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        
                        {/* 1. Dropdown from NPM Package */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Select City (From List)</label>
                            <div className="relative mt-1">
                                <select 
                                    className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 bg-white" 
                                    value={selectedCityName} 
                                    onChange={(e) => setSelectedCityName(e.target.value)}
                                >
                                    <option value="">-- Choose City --</option>
                                    {allIndianCities.map((c, index) => (
                                        <option key={`${c.name}-${index}`} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">Select from {allIndianCities.length} Indian cities.</p>
                        </div>

                        {/* 2. Image Upload */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">City Image</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 relative mt-1 transition-colors">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={(e) => setImage(e.target.files[0])} 
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <Upload className="mx-auto text-gray-400 mb-2" size={24}/>
                                <p className="text-xs text-gray-500 font-medium">
                                    {image ? <span className="text-green-600">{image.name}</span> : "Click to upload image"}
                                </p>
                            </div>
                        </div>

                        {/* 3. Priority */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Priority Order</label>
                            <input 
                                type="number" 
                                placeholder="0"
                                className="w-full border p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-100" 
                                value={priority} 
                                onChange={(e) => setPriority(e.target.value)} 
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Higher number shows first.</p>
                        </div>

                        <button disabled={loading} className="w-full bg-[#2F3293] text-white py-3 rounded-lg font-bold hover:bg-[#1a1c5e] transition-colors shadow-lg shadow-blue-900/20">
                            {loading ? "Uploading..." : "Add to Homepage"}
                        </button>
                    </form>
                </div>

                {/* --- RIGHT: ACTIVE CITIES LIST --- */}
                <div className="lg:col-span-2">
                    <h3 className="font-bold mb-4 text-gray-700">Active Featured Cities ({dbCities.length})</h3>
                    
                    {dbCities.length === 0 ? (
                        <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400">
                            No cities added yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                            {dbCities.map((city) => (
                                <div key={city.id} className="relative group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
                                    <div className="h-32 w-full overflow-hidden">
                                        <img 
                                            src={`${SERVER_URL}/${city.image}`} // URL from MySQL
                                            alt={city.name} 
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    </div>
                                    
                                    <div className="p-3 text-center">
                                        <h4 className="font-bold text-gray-800 truncate">{city.name}</h4>
                                        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full mt-1 inline-block">
                                            Priority: {city.priority}
                                        </span>
                                    </div>

                                    {/* Delete Button */}
                                    <button 
                                        onClick={() => handleDelete(city.id)}
                                        className="absolute top-2 right-2 bg-white/90 text-red-500 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 shadow-sm"
                                        title="Remove"
                                    >
                                        <Trash2 size={16}/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default CityManager;