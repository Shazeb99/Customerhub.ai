'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, Brain, 
  BarChart3, PieChart as PieChartIcon, 
  Activity, Eye, ShoppingBag, Target,
  Sparkles, Bot, LineChart as LineChartIcon
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement, Filler
);

export default function AIInsightsPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [vendorData, setVendorData] = useState<any>(null);
  const [adminData, setAdminData] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Prediction Modal State
  const [showModal, setShowModal] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);

  const handlePrediction = () => {
    setShowModal(true);
    setIsPredicting(true);
    setPredictionResult(null);
    
    // Simulate AI processing time
    setTimeout(() => {
      setIsPredicting(false);
      setPredictionResult({
        recommendedAction: 'WAIT',
        waitTime: '4 Days',
        expectedDrop: '15%',
        targetPrice: '₹2,499',
        confidence: '94%'
      });
    }, 2500);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role === 'vendor') {
          const { data } = await api.get('/analytics/vendor/');
          setVendorData(data);
        } else if (user?.role === 'admin') {
          const { data } = await api.get('/analytics/admin/');
          setAdminData(data);
        }
        
        const recResponse = await api.get('/ai/recommendations/personalized/');
        setRecommendations(recResponse.data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  // Common styles for charts
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
      }
    },
    scales: {
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#64748b' } },
      x: { grid: { display: false }, ticks: { color: '#64748b' } }
    }
  };

  const revenueTrendData = vendorData ? {
    labels: vendorData.revenue_trend.map((d: any) => d.date),
    datasets: [{
      label: 'Revenue',
      data: vendorData.revenue_trend.map((d: any) => d.revenue),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#6366f1'
    }]
  } : null;

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans pb-20">
      
      <main className="max-w-7xl mx-auto px-4 py-10 relative">
        {/* Animated AI Core Background */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[150px] -z-10 animate-pulse" />
        <div className="absolute top-40 left-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-[150px] -z-10" />

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-500/20 rounded-xl">
              <Brain className="text-indigo-400" size={28} />
            </div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl font-black tracking-tight"
            >
              Intelligence Hub
            </motion.h1>
          </div>
          <p className="text-slate-400 max-w-2xl">
            Leveraging advanced neural networks to provide real-time sales analytics, predictive trends, and personalized commerce intelligence.
          </p>
        </div>

        {/* AI Analytics Section (Merchant Only) */}
        {(user?.role === 'vendor' || user?.role === 'admin') && (
          <section className="mb-16">
             <div className="flex items-center gap-2 mb-8">
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
               <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400 px-4">Sales Analytics Engine</span>
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {[
                  { label: 'Conversion Rate', value: '4.2%', icon: Target, trend: '+0.5%', color: 'text-emerald-400' },
                  { label: 'Best Selling Category', value: 'Electronics', icon: ShoppingBag, trend: 'Stable', color: 'text-indigo-400' },
                  { label: 'Customer Growth', value: '+124', icon: Activity, trend: '+12%', color: 'text-blue-400' },
                  { label: 'Revenue Forecast', value: '₹24.5k', icon: TrendingUp, trend: '+8%', color: 'text-purple-400' },
                ].map((stat, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ scale: 1.02 }}
                    className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
                        <stat.icon size={20} />
                      </div>
                      <span className={`text-xs font-bold ${stat.color}`}>{stat.trend}</span>
                    </div>
                    <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold">{stat.value}</h3>
                  </motion.div>
                ))}
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-md h-[400px] flex flex-col">
                   <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <BarChart3 size={20} className="text-indigo-400" />
                        Revenue Intelligence
                      </h3>
                      <div className="flex gap-2">
                        {['Day', 'Week', 'Month'].map(t => (
                          <button key={t} className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                            {t}
                          </button>
                        ))}
                      </div>
                   </div>
                   <div className="flex-1 min-h-0">
                      {revenueTrendData ? (
                        <Line data={revenueTrendData} options={chartOptions} />
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-500 italic">
                          Generating AI trend map...
                        </div>
                      )}
                   </div>
                </div>

                <div className="rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-md">
                   <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                     <PieChartIcon size={20} className="text-purple-400" />
                     Market Share
                   </h3>
                   <div className="h-64 relative">
                      {vendorData ? (
                        <Doughnut 
                          data={{
                            labels: Object.keys(vendorData.order_statuses),
                            datasets: [{
                              data: Object.values(vendorData.order_statuses),
                              backgroundColor: ['#6366f1', '#8b5cf6', '#a855f7', '#ec4899'],
                              borderWidth: 0,
                              cutout: '75%'
                            }]
                          }}
                          options={{
                            maintainAspectRatio: false,
                            plugins: { legend: { display: true, position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12 } } }
                          }}
                        />
                      ) : (
                         <div className="h-full flex items-center justify-center text-slate-500 italic text-center">
                           Processing category performance...
                         </div>
                      )}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                         <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Growth</p>
                         <p className="text-xl font-black text-emerald-400">+14%</p>
                      </div>
                   </div>
                </div>
             </div>
          </section>
        )}

        {/* AI Recommendations Section */}
        <section className="mb-16">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400 px-4">AI Recommended For You</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {recommendations.length > 0 ? recommendations.map((product, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="group relative"
              >
                <div className="relative">
                  <Link href={`/products/${product.slug}`}>
                    <div className="aspect-square rounded-2xl overflow-hidden mb-3 border border-white/10 relative">
                      <img 
                        src={product.image || '/placeholder-product.png'} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute top-2 right-2 bg-indigo-600/90 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1">
                        <Sparkles size={8} /> AI PICK
                      </div>
                    </div>
                  </Link>
                  
                  {/* Buy Now / Add to Cart Overlay */}
                  <button 
                    onClick={async (e) => {
                      e.preventDefault();
                      if (!user) {
                        toast.error('Please login to buy');
                        return;
                      }
                      try {
                        await addToCart(product.id, 1);
                        toast.success('Added to Intelligence Cart!');
                      } catch (err) {
                        toast.error('Failed to add to cart');
                      }
                    }}
                    className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[80%] bg-white text-slate-900 py-2 rounded-xl text-xs font-black opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-2xl flex items-center justify-center gap-2 hover:bg-indigo-50"
                  >
                    <ShoppingBag size={14} /> BUY NOW
                  </button>
                </div>

                <Link href={`/products/${product.slug}`}>
                  <h4 className="font-bold text-sm truncate group-hover:text-indigo-400 transition-colors">{product.name}</h4>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-indigo-400 font-bold">₹{product.price}</span>
                    <span className="text-[10px] text-slate-500">{product.category_name}</span>
                  </div>
                </Link>
              </motion.div>
            )) : (
              <div className="col-span-full py-10 text-center text-slate-500">
                 Predicting your interests...
              </div>
            )}
          </div>
        </section>

        {/* Price Prediction Teaser */}
        <section className="rounded-3xl p-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500">
           <div className="bg-[#020617] rounded-[22px] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-xl">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-6">
                    <LineChartIcon size={14} /> NEW PREDICTION MODEL v2.0
                 </div>
                 <h2 className="text-3xl md:text-4xl font-bold mb-4">AI Price Trend Forecasting</h2>
                 <p className="text-slate-400 mb-6 text-lg">
                    Our neural network analyzes historical price patterns and market demand to predict future price drops. 
                    Wait for the perfect moment to buy.
                 </p>
                 <div className="flex gap-4">
                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                       <TrendingDown className="text-emerald-400" size={20} />
                       <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Avg Saving</p>
                          <p className="font-bold">12.4%</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                       <Eye className="text-indigo-400" size={20} />
                       <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Accuracy</p>
                          <p className="font-bold">94%</p>
                       </div>
                    </div>
                 </div>
              </div>
              <div className="w-full md:w-auto flex flex-col items-center">
                 <div className="relative group cursor-pointer">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full scale-75 group-hover:scale-110 transition-transform duration-500" />
                    <button onClick={handlePrediction} className="relative bg-white text-slate-950 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center gap-3">
                       <Bot size={24} /> Try Prediction Now
                    </button>
                 </div>
                 <p className="text-slate-500 text-xs mt-4">Available on all tech & kitchen products</p>
              </div>
           </div>
        </section>
      </main>

      {/* Prediction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f172a] border border-white/10 p-8 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden"
          >
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            {isPredicting ? (
              <div className="flex flex-col items-center justify-center py-10">
                <div className="relative w-20 h-20 mb-6">
                  <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-2 border-r-2 border-purple-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                  <Bot className="absolute inset-0 m-auto text-indigo-400" size={32} />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">Analyzing Market Trends</h3>
                <p className="text-slate-400 text-sm text-center">Processing historical price data and current demand signals...</p>
              </div>
            ) : predictionResult && (
              <div className="py-2">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400">
                    <TrendingDown size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Prediction Complete</h3>
                    <p className="text-slate-400 text-sm">High confidence signal found</p>
                  </div>
                </div>
                
                <div className="space-y-4 mb-8">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Recommendation</span>
                    <span className="font-bold text-emerald-400">{predictionResult.recommendedAction}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Expected Drop</span>
                    <span className="font-bold text-white">{predictionResult.expectedDrop}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Best Time to Buy</span>
                    <span className="font-bold text-white">In {predictionResult.waitTime}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Target Price</span>
                    <span className="font-bold text-indigo-400">{predictionResult.targetPrice}</span>
                  </div>
                </div>

                <button 
                  onClick={() => setShowModal(false)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Got it
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
