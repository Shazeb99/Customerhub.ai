'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Star, Gift, Share2, 
  ChevronRight, History, Sparkles,
  Zap, ShieldCheck, Crown, Gem
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import SpinWheel from '@/components/rewards/SpinWheel';
import ScratchCard from '@/components/rewards/ScratchCard';

export default function HubRewardsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [appliedItems, setAppliedItems] = useState<number[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  const fetchRewardData = async () => {
    try {
      const response = await api.get('/rewards/status/');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewardData();
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products/');
        setProducts(data.results || data);
      } catch (err) {
        console.error('Failed to fetch products for rewards:', err);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const account = data?.account || { points: 0, lifetime_points: 0, tier: 'bronze', cashback_earned: 0 };
  
  const tiers = [
    { name: 'Bronze', icon: <Star className="text-orange-400" />, min: 0, color: 'from-orange-400 to-orange-600' },
    { name: 'Silver', icon: <ShieldCheck className="text-slate-300" />, min: 500, color: 'from-slate-300 to-slate-500' },
    { name: 'Gold', icon: <Crown className="text-yellow-400" />, min: 2000, color: 'from-yellow-400 to-yellow-600' },
    { name: 'Platinum', icon: <Gem className="text-indigo-400" />, min: 5000, color: 'from-indigo-400 to-indigo-600' },
  ];

  const currentTierIndex = tiers.findIndex(t => t.name.toLowerCase() === account.tier.split(' ')[0].toLowerCase());
  const nextTier = tiers[currentTierIndex + 1];
  const progress = nextTier ? (account.lifetime_points / nextTier.min) * 100 : 100;

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans">
      
      <main className="max-w-7xl mx-auto px-4 py-8 relative">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] -z-10" />

        {/* Header section */}
        <div className="mb-10">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400 mb-2"
          >
            Hub Rewards
          </motion.h1>
          <p className="text-slate-400 text-lg">Your loyalty, amplified by intelligence.</p>
        </div>

        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Points Balance */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="relative overflow-hidden group rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles size={120} className="text-indigo-500" />
            </div>
            <div className="relative z-10">
              <p className="text-slate-400 font-medium mb-1">Available Hub Points</p>
              <div className="flex items-center gap-3">
                <span className="text-5xl font-bold tracking-tight">{account.points}</span>
                <div className="bg-indigo-500/20 p-1.5 rounded-full">
                  <Zap size={24} className="text-indigo-400 fill-indigo-400" />
                </div>
              </div>
              <div 
                className="mt-6 flex items-center gap-2 text-sm text-indigo-300 font-medium hover:text-indigo-200 cursor-pointer transition-colors"
                onClick={() => {
                  setSelectedCoupon({ title: 'Any Discount', code: 'GENERAL', cost: 'Var' });
                  setAppliedItems([]);
                  setShowRedeemModal(true);
                }}
              >
                Redeem for discounts <ChevronRight size={16} />
              </div>
            </div>
          </motion.div>

          {/* Membership Tier */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <p className="text-slate-400 font-medium mb-1">Current Membership</p>
            <div className="flex items-center gap-3 mb-4">
              <span className={`text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${tiers[currentTierIndex]?.color}`}>
                {account.tier_display || account.tier}
              </span>
              {tiers[currentTierIndex]?.icon}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">Next: {nextTier?.name || 'Maxed'}</span>
                <span className="text-indigo-400">{Math.min(progress, 100).toFixed(0)}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  className={`h-full bg-gradient-to-r ${tiers[currentTierIndex]?.color}`}
                />
              </div>
              <p className="text-[10px] text-slate-500 italic mt-2">
                Earn {nextTier ? nextTier.min - account.lifetime_points : 0} more points for {nextTier?.name}
              </p>
            </div>
          </motion.div>

          {/* Cashback & Referrals */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-xl"
          >
            <p className="text-slate-400 font-medium mb-1">Cashback Earned</p>
            <div className="text-4xl font-bold mb-4">₹{account.cashback_earned}</div>
            <div className="flex items-center gap-4">
               <button className="flex-1 bg-white/10 hover:bg-white/20 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2">
                 <Share2 size={16} /> Invite
               </button>
               <button className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-2 rounded-xl text-sm font-medium transition-all">
                 Cash Out
               </button>
            </div>
          </motion.div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 bg-white/5 p-1.5 rounded-2xl w-fit border border-white/5">
          {['dashboard', 'spin', 'scratch', 'badges'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activity */}
                <div className="rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-xl">
                  <div className="flex items-center gap-2 mb-6">
                    <History size={20} className="text-indigo-400" />
                    <h3 className="text-xl font-bold">Reward History</h3>
                  </div>
                  <div className="space-y-4">
                    {data?.recent_activities?.length > 0 ? data.recent_activities.map((activity: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                        <div>
                          <p className="font-medium">{activity.description}</p>
                          <p className="text-xs text-slate-500">{new Date(activity.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className={`font-bold ${activity.points > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {activity.points > 0 ? '+' : ''}{activity.points}
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-10 text-slate-500">No recent activity</div>
                    )}
                  </div>
                </div>

                {/* Exclusive Offers */}
                <div className="rounded-3xl p-8 bg-white/5 border border-white/10 backdrop-blur-xl">
                  <div className="flex items-center gap-2 mb-6">
                    <Gift size={20} className="text-purple-400" />
                    <h3 className="text-xl font-bold">Exclusive Coupons</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { title: 'Extra 10% OFF', code: 'HUBGOLD10', cost: 500, color: 'border-yellow-500/30 bg-yellow-500/5' },
                      { title: 'Free Delivery', code: 'FREESHIP', cost: 200, color: 'border-indigo-500/30 bg-indigo-500/5' },
                      { title: '₹500 Discount', code: 'SAVE500', cost: 1500, color: 'border-purple-500/30 bg-purple-500/5' },
                    ].map((coupon, i) => (
                      <div key={i} className={`p-6 rounded-2xl border ${coupon.color} flex items-center justify-between group`}>
                        <div>
                          <h4 className="font-bold text-lg">{coupon.title}</h4>
                          <p className="text-xs text-slate-400 mb-2">Use code: {coupon.code}</p>
                          <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-indigo-300 font-bold">{coupon.cost} Points</span>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedCoupon(coupon);
                            setAppliedItems([]);
                            setShowRedeemModal(true);
                          }}
                          className="bg-white/10 hover:bg-white text-white hover:text-slate-900 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                        >
                          Redeem
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'spin' && (
              <div className="flex flex-col items-center justify-center py-10">
                <h2 className="text-3xl font-bold mb-2">Spin & Win</h2>
                <p className="text-slate-400 mb-10">Try your luck once every day!</p>
                <SpinWheel onWin={fetchRewardData} />
              </div>
            )}

            {activeTab === 'scratch' && (
              <div className="flex flex-col items-center justify-center py-10">
                <h2 className="text-3xl font-bold mb-2">Lucky Scratch</h2>
                <p className="text-slate-400 mb-10">Reveal your hidden treasure!</p>
                <ScratchCard onScratch={fetchRewardData} />
              </div>
            )}

            {activeTab === 'badges' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-10">
                 {data?.badges?.length > 0 ? data.badges.map((b: any, i: number) => (
                   <motion.div 
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center group"
                   >
                     <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all">
                        <Trophy className="text-white" size={32} />
                     </div>
                     <h4 className="font-bold">{b.badge.name}</h4>
                     <p className="text-xs text-slate-500 mt-1">{b.badge.description}</p>
                   </motion.div>
                 )) : (
                   <div className="col-span-full text-center py-20 text-slate-500">
                     <p>You haven't earned any badges yet.</p>
                     <p className="text-xs">Complete orders to unlock achievements!</p>
                   </div>
                 )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Redeem Modal */}
      {showRedeemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0f172a] border border-white/10 p-8 rounded-3xl max-w-2xl w-full shadow-2xl relative overflow-hidden"
          >
            <button 
              onClick={() => { setShowRedeemModal(false); setAppliedItems([]); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            <div className="mb-6 border-b border-white/10 pb-4">
              <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <Gift className="text-indigo-400" />
                Redeem: {selectedCoupon?.title}
              </h3>
              <p className="text-slate-400 text-sm">
                This coupon can be applied to the following eligible products.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {products.length > 0 ? products.slice(0, 4).map((product, idx) => (
                <div 
                  key={product.id || idx} 
                  onClick={() => {
                    toast.loading(`Opening ${product.name}...`, { 
                      style: { borderRadius: '10px', background: '#1e293b', color: '#fff' } 
                    });
                    setTimeout(() => {
                      window.location.href = `/products/${product.slug}?coupon=${selectedCoupon?.code || ''}`;
                    }, 500);
                  }}
                  className="flex gap-4 items-center bg-white/5 p-3 rounded-2xl border border-white/10 hover:bg-white/20 transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 bg-slate-800 rounded-xl overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                    <img src={product.image || '/images/appliances.png'} alt={product.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white truncate max-w-[120px] group-hover:text-indigo-300 transition-colors">{product.name}</h4>
                    <p className="text-xs text-indigo-400 font-bold mt-1">₹{product.price}</p>
                    <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded mt-1 inline-block">{product.category_name || 'Store Item'}</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!appliedItems.includes(idx)) {
                        setAppliedItems([...appliedItems, idx]);
                        toast.success(`Coupon applied! Redirecting to ${product.name}...`, { 
                          icon: '✅', 
                          style: { borderRadius: '10px', background: '#1e293b', color: '#fff' } 
                        });
                        setTimeout(() => {
                           window.location.href = `/products/${product.slug}?coupon=${selectedCoupon?.code || ''}`;
                        }, 1200);
                      }
                    }}
                    className={`ml-auto text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                      appliedItems.includes(idx) 
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {appliedItems.includes(idx) ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
              )) : (
                <div className="col-span-full py-10 text-center text-slate-500">
                  Loading eligible products...
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
               <button 
                 onClick={() => { setShowRedeemModal(false); setAppliedItems([]); }}
                 className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-xl font-bold transition-colors"
               >
                 Close
               </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
