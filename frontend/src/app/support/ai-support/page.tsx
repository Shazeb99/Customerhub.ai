import { FiCpu, FiMessageSquare } from 'react-icons/fi';

export default function AISupportPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Contact AI Support</h1>
        <p className="text-slate-500 mt-2 text-lg">Our intelligent virtual assistant is here to help you 24/7 with immediate resolutions.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-6">
            <FiCpu size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">Instant Resolutions</h3>
          <p className="text-slate-600 leading-relaxed">
            Our AI is trained on millions of interactions to instantly understand and resolve your issues, from tracking orders to managing returns.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
            <FiMessageSquare size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">Smart Context</h3>
          <p className="text-slate-600 leading-relaxed">
            The AI assistant knows your recent orders and preferences, so you never have to repeat yourself. It provides personalized solutions tailored to your account.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl p-10 text-center text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        
        <div className="relative z-10">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/20">
            <FiMessageSquare size={28} className="text-indigo-300" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Start a Conversation</h2>
          <p className="text-slate-300 mb-8 max-w-lg mx-auto text-lg">
            Click the chat icon in the bottom right corner of your screen to open the CustomerHub AI assistant and get immediate help.
          </p>
          <button className="bg-indigo-500 hover:bg-indigo-400 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/30">
            Open Chat Widget
          </button>
        </div>
      </div>
    </div>
  );
}
