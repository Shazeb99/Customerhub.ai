'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Country {
  name: string;
  code: string;
  flag: string;
  currency: string;
  cities: string[];
}

export const countries: Country[] = [
  { name: 'India', code: 'IN', flag: '🇮🇳', currency: 'INR', cities: ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Kolkata'] },
  { name: 'USA', code: 'US', flag: '🇺🇸', currency: 'USD', cities: ['New York', 'Chicago', 'Los Angeles', 'Houston'] },
  { name: 'UK', code: 'GB', flag: '🇬🇧', currency: 'GBP', cities: ['London', 'Manchester', 'Birmingham'] },
  { name: 'UAE', code: 'AE', flag: '🇦🇪', currency: 'AED', cities: ['Dubai', 'Abu Dhabi'] },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', currency: 'CAD', cities: ['Toronto', 'Vancouver'] },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', currency: 'AUD', cities: ['Sydney', 'Melbourne'] },
];

interface LocationContextType {
  country: string;
  city: string;
  currency: string;
  isModalOpen: boolean;
  deliveryEstimate: string;
  setOpen: (open: boolean) => void;
  updateLocation: (country: string, city: string) => void;
  autoDetectLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('Delhi');
  const [currency, setCurrency] = useState('INR');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deliveryEstimate, setDeliveryEstimate] = useState('Delivery in 2-5 days');

  useEffect(() => {
    const savedCountry = localStorage.getItem('deliveryCountry');
    const savedCity = localStorage.getItem('deliveryCity');
    
    if (savedCountry && savedCity) {
      setCountry(savedCountry);
      setCity(savedCity);
      const countryData = countries.find(c => c.name === savedCountry);
      if (countryData) setCurrency(countryData.currency);
    } else {
      // Try to auto-detect on first visit
      autoDetectLocation();
    }
  }, []);

  const updateLocation = (newCountry: string, newCity: string) => {
    setCountry(newCountry);
    setCity(newCity);
    const countryData = countries.find(c => c.name === newCountry);
    if (countryData) setCurrency(countryData.currency);
    
    localStorage.setItem('deliveryCountry', newCountry);
    localStorage.setItem('deliveryCity', newCity);
    setIsModalOpen(false);
  };

  const autoDetectLocation = async () => {
    try {
      const res = await fetch('https://ipapi.co/json/');
      const data = await res.json();
      
      if (data.country_name && data.city) {
        // Find matching country in our list
        const matchedCountry = countries.find(c => 
          c.name.toLowerCase() === data.country_name.toLowerCase() || 
          c.code.toLowerCase() === data.country.toLowerCase()
        );

        if (matchedCountry) {
          // If the city from IP is in our list, use it, otherwise use the first city
          const cityExists = matchedCountry.cities.includes(data.city);
          const finalCity = cityExists ? data.city : matchedCountry.cities[0];
          updateLocation(matchedCountry.name, finalCity);
        }
      }
    } catch (error) {
      console.error('Failed to auto-detect location:', error);
    }
  };

  return (
    <LocationContext.Provider value={{ 
      country, 
      city, 
      currency, 
      isModalOpen, 
      deliveryEstimate,
      setOpen: setIsModalOpen,
      updateLocation,
      autoDetectLocation
    }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
