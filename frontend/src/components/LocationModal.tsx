'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSearch, FiMapPin, FiGlobe, FiChevronRight, FiNavigation } from 'react-icons/fi';
import { useLocation, countries, Country } from '@/contexts/LocationContext';

export default function LocationModal() {
  const { isModalOpen, setOpen, country, city, updateLocation, autoDetectLocation, deliveryEstimate } = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [step, setStep] = useState<'country' | 'city'>('country');
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      setStep('country');
      setSearchTerm('');
      const current = countries.find(c => c.name === country);
      if (current) setSelectedCountry(current);
    }
  }, [isModalOpen, country]);

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCountrySelect = (c: Country) => {
    setSelectedCountry(c);
    setStep('city');
  };

  const handleCitySelect = (cityName: string) => {
    if (selectedCountry) {
      updateLocation(selectedCountry.name, cityName);
    }
  };

  const handleAutoDetect = async () => {
    setIsDetecting(true);
    await autoDetectLocation();
    setIsDetecting(false);
  };

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Header */}
        <div className="bg-[#0f172a] text-white p-6 relative">
          <button 
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <FiX size={24} />
          </button>
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-[#6366f1]/20 p-2 rounded-lg">
              <FiGlobe className="text-[#6366f1]" size={24} />
            </div>
            <h2 className="text-xl font-bold">Select Delivery Location</h2>
          </div>
          <p className="text-slate-400 text-sm">Choose your location to see delivery options and local pricing.</p>
        </div>

        {/* Auto Detect Button */}
        <div className="p-4 border-b border-slate-100">
          <button 
            onClick={handleAutoDetect}
            disabled={isDetecting}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-semibold transition-all group disabled:opacity-50"
          >
            <FiNavigation className={`text-[#6366f1] ${isDetecting ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`} />
            {isDetecting ? 'Detecting location...' : 'Use current location'}
          </button>
        </div>

        {/* Search & Breadcrumb */}
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <button 
              onClick={() => setStep('country')}
              className={`${step === 'country' ? 'text-[#6366f1]' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Country
            </button>
            {step === 'city' && (
              <>
                <FiChevronRight className="text-slate-300" />
                <span className="text-[#6366f1]">{selectedCountry?.name}</span>
              </>
            )}
          </div>

          {step === 'country' && (
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search country..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-slate-900 focus:ring-2 focus:ring-[#6366f1] outline-none"
              />
            </div>
          )}
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-2 min-h-[300px]">
          <AnimatePresence mode="wait">
            {step === 'country' ? (
              <motion.div
                key="countries"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-1"
              >
                {filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleCountrySelect(c)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{c.flag}</span>
                      <span className="font-medium text-slate-700">{c.name}</span>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs text-slate-400 uppercase">{c.currency}</span>
                      <FiChevronRight className="text-slate-300" />
                    </div>
                  </button>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="cities"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-1"
              >
                {selectedCountry?.cities.map((cityName) => (
                  <button
                    key={cityName}
                    onClick={() => handleCitySelect(cityName)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors group ${
                      city === cityName ? 'bg-[#6366f1]/10 text-[#6366f1]' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FiMapPin className={city === cityName ? 'text-[#6366f1]' : 'text-slate-300'} />
                      <span className="font-medium">{cityName}</span>
                    </div>
                    {city === cityName && (
                      <div className="w-2 h-2 rounded-full bg-[#6366f1]" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
          <div className="flex flex-col">
            <span className="text-slate-400">Currency: <span className="text-slate-700 font-medium">{selectedCountry?.currency || 'USD'}</span></span>
            <span className="text-[#6366f1] font-semibold mt-0.5">{deliveryEstimate}</span>
          </div>
          <span className="font-medium text-slate-400 bg-white px-2 py-1 rounded border border-slate-200">Secure Delivery</span>
        </div>
      </motion.div>
    </div>
  );
}
