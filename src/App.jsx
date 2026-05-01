import React, { useState, useEffect } from 'react';

const GoldTrackerApp = () => {
  const [data, setData] = useState({
    xauusd: 0,
    usdinr: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('Fetching...');

  // Base Calculations
  const TROY_OUNCE = 31.1035;
  const IMPORT_DUTY = 1.06; // 6% standard duty
  
  const base24k = data.xauusd && data.usdinr ? (data.xauusd * data.usdinr) / TROY_OUNCE : 0;
  const price24k = base24k * IMPORT_DUTY; 
  const price22k = price24k * (22 / 24);

  const markups = [0.005, 0.01, 0.015, 0.02, 0.025, 0.03];

  // REAL LIVE DATA FETCH (Browser & CORS Friendly APIs)
  const fetchLiveRates = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // 1. Fetch Live Gold using CoinGecko (Extremely browser friendly)
      const goldResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=pax-gold&vs_currencies=usd');
      const goldData = await goldResponse.json();
      const liveGold = parseFloat(goldData['pax-gold'].usd);

      // 2. Fetch Live USD to INR using ExchangeRate-API (Browser friendly)
      const inrResponse = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const inrData = await inrResponse.json();
      const liveInr = parseFloat(inrData.rates.INR);

      if (!liveGold || !liveInr) throw new Error("Data missing");

      setData({
        xauusd: liveGold,
        usdinr: liveInr
      });
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error(err);
      setError("Connection blocked or failed. Retrying...");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch immediately on load, then auto-refresh every 20 seconds
  useEffect(() => {
    fetchLiveRates();
    const interval = setInterval(fetchLiveRates, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1A1A1A] font-sans p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-4xl space-y-6">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#1A1A1A]">Live Gold Rate</h1>
            <p className="text-[#777777] font-medium mt-1">XAUUSD → INR</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-[#777777] uppercase tracking-wider">Last Updated</p>
              <p className="text-sm font-medium text-[#1A1A1A]">{lastUpdated}</p>
            </div>
            <button 
              onClick={fetchLiveRates}
              disabled={isLoading}
              className="p-3 bg-white rounded-full shadow-sm border border-[#EAEAEA] hover:bg-[#FAFAFA] transition-all active:scale-95 disabled:opacity-50"
            >
              <svg className={`w-5 h-5 text-[#D4AF37] ${isLoading ? 'animate-spin' : ''}`} fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-[12px] flex justify-between items-center">
            <span className="text-sm font-medium">{error}</span>
            <button onClick={fetchLiveRates} className="text-sm font-bold hover:underline">Retry</button>
          </div>
        )}

        {/* TOP CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-[14px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#EAEAEA] flex flex-col justify-center">
            <p className="text-sm text-[#777777] font-medium mb-1">XAUUSD</p>
            {data.xauusd === 0 ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <p className="text-2xl font-bold transition-all duration-300">${data.xauusd.toFixed(2)}</p>
            )}
          </div>

          <div className="bg-white p-5 rounded-[14px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#EAEAEA] flex flex-col justify-center">
            <p className="text-sm text-[#777777] font-medium mb-1">USDINR</p>
            {data.usdinr === 0 ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <p className="text-2xl font-bold transition-all duration-300">₹{data.usdinr.toFixed(3)}</p>
            )}
          </div>

          <div className="bg-[#FFF4CC] p-5 rounded-[14px] shadow-[0_4px_15px_rgba(212,175,55,0.15)] border-2 border-[#D4AF37] flex flex-col justify-center relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#D4AF37] opacity-10 rounded-full blur-xl"></div>
            <p className="text-sm text-[#D4AF37] font-bold mb-1">24K Gold Price</p>
            {data.xauusd === 0 ? (
              <div className="h-8 w-32 bg-[#D4AF37] opacity-20 animate-pulse rounded mt-1"></div>
            ) : (
              <p className="text-2xl font-bold text-[#1A1A1A] transition-all duration-300">
                ₹{price24k.toFixed(2)} <span className="text-sm font-medium text-[#777777]">/ gram</span>
              </p>
            )}
          </div>
        </div>

        {/* MINI SUMMARY CARD */}
        <div className="bg-white p-6 rounded-[14px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#EAEAEA] flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#1A1A1A]">Best Estimated 22K Price</h2>
            <p className="text-sm text-[#777777]">Based on standard 2% jewelry markup</p>
          </div>
          <div className="text-right">
             {data.xauusd === 0 ? (
              <div className="h-10 w-40 bg-gray-200 animate-pulse rounded"></div>
            ) : (
              <p className="text-3xl font-extrabold text-[#D4AF37] transition-all duration-300">
                ₹{(price22k * 1.02).toFixed(2)} <span className="text-base font-medium text-[#1A1A1A]">/ g</span>
              </p>
            )}
          </div>
        </div>

        {/* GOLD PRICE TABLE */}
        <div className="bg-white rounded-[14px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#EAEAEA] overflow-hidden">
          <div className="p-5 border-b border-[#EAEAEA]">
            <h2 className="text-lg font-bold text-[#1A1A1A]">Price Breakdown by Markup</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] text-[#777777] text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">Markup %</th>
                  <th className="p-4 font-semibold">24K Price (₹/g)</th>
                  <th className="p-4 font-semibold">22K Price (₹/g)</th>
                </tr>
              </thead>
              <tbody className="text-sm md:text-base">
                {markups.map((markup, index) => {
                  const isHighlighted = markup === 0.02;
                  const final24k = price24k * (1 + markup);
                  const final22k = price22k * (1 + markup);
                  
                  return (
                    <tr 
                      key={markup} 
                      className={`
                        border-b border-[#EAEAEA] last:border-0 transition-colors duration-200
                        ${isHighlighted ? 'bg-[#FFF4CC] bg-opacity-40 border-l-4 border-l-[#D4AF37]' : index % 2 === 0 ? 'bg-white' : 'bg-[#FCFCFC]'}
                        hover:bg-[#FFF4CC] hover:bg-opacity-60
                      `}
                    >
                      <td className={`p-4 font-medium ${isHighlighted ? 'text-[#D4AF37] font-bold' : 'text-[#1A1A1A]'}`}>
                        {(markup * 100).toFixed(1)}%
                        {isHighlighted && <span className="ml-2 text-xs bg-[#D4AF37] text-white px-2 py-0.5 rounded-full">Standard</span>}
                      </td>
                      <td className="p-4 text-[#1A1A1A]">
                         {data.xauusd === 0 ? <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div> : `₹${final24k.toFixed(2)}`}
                      </td>
                      <td className={`p-4 ${isHighlighted ? 'font-bold text-[#1A1A1A]' : 'text-[#1A1A1A]'}`}>
                         {data.xauusd === 0 ? <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div> : `₹${final22k.toFixed(2)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* FOOTER INFO */}
        <div className="pt-4 flex flex-col gap-1 text-center md:text-left text-xs text-[#777777]">
          <p>Formula: (XAUUSD × USDINR) / 31.1035 × 1.06 × (1 + markup)</p>
          <p>Data Sources: CoinGecko (PAXG) & ExchangeRate-API</p>
        </div>

      </div>
    </div>
  );
};

export default GoldTrackerApp;