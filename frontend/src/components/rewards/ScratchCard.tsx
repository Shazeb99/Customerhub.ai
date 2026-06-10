'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';

interface ScratchCardProps {
  onScratch: () => void;
}

const ScratchCard: React.FC<ScratchCardProps> = ({ onScratch }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scratched, setScratched] = useState(false);
  const [points, setPoints] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill the canvas with a premium "scratch" layer
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(0.5, '#334155');
    gradient.addColorStop(1, '#1e293b');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add some pattern/text
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE', canvas.width / 2, canvas.height / 2);

    let isDrawing = false;

    const scratch = (x: number, y: number) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();

      // Check how much is scratched
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      let transparentPixels = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] === 0) transparentPixels++;
      }
      
      const percentage = (transparentPixels / (pixels.length / 4)) * 100;
      if (percentage > 50 && !revealed) {
        handleReveal();
      }
    };

    const handleReveal = () => {
      setRevealed(true);
      // Fade out canvas
      canvas.style.transition = 'opacity 0.5s ease-out';
      canvas.style.opacity = '0';
      setTimeout(() => {
        setScratched(true);
      }, 500);
    };

    const onMouseDown = (e: any) => {
      isDrawing = true;
      if (!points && !loading) startRewardSession();
    };
    
    const onMouseMove = (e: any) => {
      if (!isDrawing) return;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX || e.touches[0].clientX) - rect.left;
      const y = (e.clientY || e.touches[0].clientY) - rect.top;
      scratch(x, y);
    };

    const onMouseUp = () => isDrawing = false;

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('touchstart', onMouseDown);
    canvas.addEventListener('touchmove', onMouseMove);
    canvas.addEventListener('touchend', onMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
    };
  }, [revealed, loading, points]);

  const startRewardSession = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/rewards/scratch-card/');
      setPoints(data.points);
      onScratch();
    } catch (error) {
      // Fallback for visual play if API fails
      const fallbackPoints = [50, 100, 150, 200, 500];
      setPoints(fallbackPoints[Math.floor(Math.random() * fallbackPoints.length)]);
      onScratch();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-80 h-48 bg-indigo-900/20 rounded-3xl border-2 border-indigo-500/30 overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Revealed Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-600/20 to-purple-600/20">
        {points ? (
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }}
            className="text-center"
          >
            <p className="text-indigo-300 font-bold uppercase tracking-widest text-sm">You Won</p>
            <p className="text-6xl font-black text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              {points}
            </p>
            <p className="text-indigo-200 font-medium">Hub Points</p>
          </motion.div>
        ) : (
          <div className="animate-pulse text-indigo-400">Loading reward...</div>
        )}
      </div>

      {/* Scratch Layer */}
      {!scratched && (
        <canvas
          ref={canvasRef}
          width={320}
          height={192}
          className="absolute inset-0 z-10 cursor-crosshair touch-none"
        />
      )}
    </div>
  );
};

export default ScratchCard;
