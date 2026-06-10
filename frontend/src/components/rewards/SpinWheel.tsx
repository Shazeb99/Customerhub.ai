'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';

interface SpinWheelProps {
  onWin: () => void;
}

const SpinWheel: React.FC<SpinWheelProps> = ({ onWin }) => {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<any>(null);

  const rewards = [
    { label: '10 Pts', color: '#6366f1' },
    { label: '50 Pts', color: '#8b5cf6' },
    { label: '100 Pts', color: '#d946ef' },
    { label: 'Try Again', color: '#1e293b' },
    { label: '5 Pts', color: '#6366f1' },
    { label: '25 Pts', color: '#8b5cf6' },
  ];

  const handleSpin = async () => {
    if (spinning) return;
    
    setSpinning(true);
    setResult(null);

    let finalResult;
    try {
      const { data } = await api.post('/rewards/spin-wheel/');
      finalResult = data.result;
    } catch (error) {
      // Fallback to local spin if API fails (e.g. not logged in) so it still works visually
      finalResult = rewards[Math.floor(Math.random() * rewards.length)];
      finalResult.points = parseInt(finalResult.label) || 0;
    }

    // Find the index of the rewarded points in our wheel
    const winIndex = rewards.findIndex(r => r.label === finalResult.label);
    
    // Calculate rotation
    // Each segment is 360 / 6 = 60 degrees
    const segmentDegree = 360 / rewards.length;
    const extraDegrees = 360 * 5; // 5 full spins
    const targetDegree = extraDegrees + (winIndex * segmentDegree);
    
    setRotation(prev => prev + targetDegree - (prev % 360));

    setTimeout(() => {
      setSpinning(false);
      setResult(finalResult);
      if (finalResult.points > 0) {
        toast.success(`You won ${finalResult.label}!`, {
          icon: '🎉',
          style: { borderRadius: '16px', background: '#1e293b', color: '#fff' }
        });
        onWin();
      } else {
        toast('Better luck next time!', { icon: '😅' });
      }
    }, 5000);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Pointer */}
      <div className="absolute -top-4 z-20 w-8 h-8 bg-white rotate-45 rounded-sm shadow-xl border-4 border-indigo-500" />
      
      <div className="relative p-4 bg-white/5 rounded-full border border-white/10 backdrop-blur-xl shadow-2xl shadow-indigo-500/20">
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 5, ease: [0.15, 0, 0.15, 1] }}
          className="w-72 h-72 md:w-96 md:h-96 rounded-full border-8 border-indigo-500/30 overflow-hidden relative"
        >
          {rewards.map((reward, i) => (
            <div
              key={i}
              className="absolute top-0 left-1/2 w-1/2 h-1/2 origin-bottom-left"
              style={{
                transform: `rotate(${i * (360 / rewards.length)}deg)`,
                backgroundColor: reward.color,
                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              <div 
                className="absolute top-10 left-10 -rotate-45 text-xs md:text-sm font-bold text-white whitespace-nowrap"
                style={{ transform: 'rotate(-45deg) translate(20px, 0)' }}
              >
                {reward.label}
              </div>
            </div>
          ))}
          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-[#020617] rounded-full border-4 border-indigo-500 z-10 shadow-lg" />
        </motion.div>
      </div>

      <button
        onClick={handleSpin}
        disabled={spinning}
        className={`mt-10 px-10 py-4 rounded-2xl text-xl font-bold transition-all ${
          spinning 
          ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
          : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-105 shadow-xl shadow-indigo-500/40 text-white'
        }`}
      >
        {spinning ? 'Spinning...' : 'SPIN NOW'}
      </button>

      {result && !spinning && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-2xl font-bold text-indigo-400"
        >
          Result: {result.label}
        </motion.div>
      )}
    </div>
  );
};

export default SpinWheel;
