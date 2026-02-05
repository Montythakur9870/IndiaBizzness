import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, DollarSign, Calculator, Loader2, RefreshCw } from 'lucide-react';

const CurrencyWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [amount, setAmount] = useState(1);
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('INR');
    const [exchangeRate, setExchangeRate] = useState(null);
    const [convertedAmount, setConvertedAmount] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currencies, setCurrencies] = useState([]);
    const [lastUpdated, setLastUpdated] = useState('');

    useEffect(() => {
        const fetchCurrencies = async () => {
            try {
                const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
                const data = await res.json();
                const currencyList = Object.keys(data.rates).sort(); 
                setCurrencies(currencyList);
                setLastUpdated(new Date(data.date).toLocaleDateString());
            } catch (error) {
                console.error("Error fetching currencies", error);
            }
        };
        fetchCurrencies();
    }, []);

    useEffect(() => {
        if (isOpen) {
            getExchangeRate();
        }
    }, [fromCurrency, toCurrency, isOpen]);

    useEffect(() => {
        if (exchangeRate) {
            setConvertedAmount((amount * exchangeRate).toFixed(2));
        }
    }, [amount, exchangeRate]);

    const getExchangeRate = async () => {
        setLoading(true);
        try {
            const res = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
            const data = await res.json();
            const rate = data.rates[toCurrency];
            setExchangeRate(rate);
            setConvertedAmount((amount * rate).toFixed(2));
        } catch (error) {
            console.error("Error fetching rate", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSwap = () => {
        setFromCurrency(toCurrency);
        setToCurrency(fromCurrency);
    };

    return (
        // 🔥 FIX 1: Parent div par 'pointer-events-none' lagaya.
        // Isse ye div clicks ko block nahi karega, clicks piche pass ho jayenge.
        <div className="fixed bottom-25 right-6 z-[9999] font-sans flex flex-col items-end gap-4 pointer-events-none">
            
            {/* --- CONVERTER POPUP CARD --- */}
            <div 
                // 🔥 FIX 2: Jab open ho to 'pointer-events-auto' taaki user conversion kar sake.
                // Jab close ho to 'pointer-events-none' (jo pehle se tha).
                className={`w-[320px] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300 origin-bottom-right ${
                    isOpen ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto' : 'scale-0 opacity-0 translate-y-10 pointer-events-none'
                }`}
            >
                {/* Header */}
                <div className="bg-[#2F3293] px-5 py-4 text-white flex justify-between items-center shadow-md">
                    <div>
                        <h3 className="font-bold text-base flex items-center gap-2 tracking-wide">
                            <Calculator size={18}/> Currency Converter
                        </h3>
                    </div>
                    <button 
                        onClick={() => setIsOpen(false)} 
                        className="p-1 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                    >
                        <X size={16}/>
                    </button>
                </div>

                {/* Body */}
                <div className="p-5 space-y-4">
                    
                    {/* Amount Input */}
                    <div>
                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">Enter Amount</label>
                        <div className="relative mt-1">
                            <span className="absolute left-3 top-2.5 text-gray-400 font-semibold">$</span>
                            <input 
                                type="number" 
                                value={amount} 
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full pl-7 pr-3 h-10 bg-gray-50 border border-gray-200 rounded-lg font-bold text-gray-800 focus:ring-1 focus:ring-[#2F3293] focus:border-[#2F3293] outline-none transition-all text-sm"
                            />
                        </div>
                    </div>

                    {/* Currency Selection Row (Compact) */}
                    <div className="flex items-end gap-2">
                        {/* From */}
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-gray-400 ml-1">FROM</label>
                            <select 
                                value={fromCurrency} 
                                onChange={(e) => setFromCurrency(e.target.value)}
                                className="w-full h-10 mt-1 pl-2 pr-6 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 outline-none focus:border-[#2F3293] cursor-pointer shadow-sm appearance-none"
                                style={{ backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23007CB2%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right .7em top 50%", backgroundSize: ".65em auto" }}
                            >
                                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        {/* Swap Button */}
                        <button 
                            onClick={handleSwap} 
                            className="mb-1 p-2 bg-blue-50 text-[#2F3293] rounded-full hover:bg-[#2F3293] hover:text-white transition-all border border-blue-100 hover:rotate-180 duration-300 shadow-sm"
                        >
                            <ArrowRightLeft size={16}/>
                        </button>

                        {/* To */}
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-gray-400 ml-1">TO</label>
                            <select 
                                value={toCurrency} 
                                onChange={(e) => setToCurrency(e.target.value)}
                                className="w-full h-10 mt-1 pl-2 pr-6 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 outline-none focus:border-[#2F3293] cursor-pointer shadow-sm appearance-none"
                                style={{ backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23007CB2%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right .7em top 50%", backgroundSize: ".65em auto" }}
                            >
                                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Result Card */}
                    <div className="mt-2 bg-[#2F3293] rounded-xl p-4 text-center text-white shadow-inner relative overflow-hidden">
                        {loading ? (
                            <div className="flex justify-center py-1"><Loader2 className="animate-spin" size={20}/></div>
                        ) : (
                            <>
                                <p className="text-[10px] text-blue-200 mb-0.5">{amount} {fromCurrency} =</p>
                                <h2 className="text-2xl font-extrabold tracking-tight">
                                    {Number(convertedAmount).toLocaleString()} <span className="text-sm font-medium opacity-90">{toCurrency}</span>
                                </h2>
                                <div className="mt-2 text-[9px] text-blue-100 flex justify-center items-center gap-1 opacity-80">
                                    <RefreshCw size={8}/> 1 {fromCurrency} = {exchangeRate} {toCurrency}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="text-center border-t border-gray-100 pt-2">
                        <p className="text-[9px] text-gray-400">
                            Rates updated: {lastUpdated || 'Today'}
                        </p>
                    </div>
                </div>
            </div>

            {/* --- FLOATING TOGGLE BUTTON --- */}
            {/* 🔥 FIX 3: Button par 'pointer-events-auto' lagaya taaki ye click ho sake */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-white pointer-events-auto ${
                    isOpen ? 'bg-red-500 rotate-90' : 'bg-[#2F3293] hover:bg-[#23256e]'
                }`}
                title="Currency Converter"
            >
                {isOpen ? (
                    <X size={24} className="text-white"/>
                ) : (
                    <DollarSign size={24} className="text-white"/>
                )}
            </button>
        </div>
    );
};

export default CurrencyWidget;