import { FiHelpCircle, FiMail, FiShield, FiGithub, FiTwitter, FiLinkedin } from 'react-icons/fi';
import Link from 'next/link';


export default function Footer() {
  return (
    <footer className="bg-[#0f172a] text-slate-400 py-16 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <h3 className="text-white font-black text-2xl tracking-tighter">
              Customer<span className="text-[#6366f1]">Hub</span>.ai
            </h3>
            <p className="text-sm leading-relaxed">
              Leading the future of retail with AI-integrated multi-vendor intelligence. Smart recommendations for a smarter world.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="hover:text-[#6366f1] transition-colors"><FiTwitter size={20} /></a>
              <a href="#" className="hover:text-[#6366f1] transition-colors"><FiGithub size={20} /></a>
              <a href="#" className="hover:text-[#6366f1] transition-colors"><FiLinkedin size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Marketplace</h4>
            <ul className="space-y-3 text-sm font-medium">
              <li><a href="/products" className="hover:text-white transition-colors">All Products</a></li>
              <li><a href="/products?category=electronics" className="hover:text-white transition-colors">Audio & Tech</a></li>
              <li><a href="/products?category=clothing" className="hover:text-white transition-colors">Smart Wearables</a></li>
            </ul>
          </div>

          {/* Vendors */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Merchants</h4>
            <ul className="space-y-3 text-sm font-medium">
              <li><a href="/register" className="hover:text-white transition-colors">Start Selling</a></li>
              <li><a href="/vendor/dashboard" className="hover:text-white transition-colors">Merchant Console</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Vendor API</a></li>
            </ul>
          </div>

          {/* Support with Icons */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Support Hub</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li>
                <Link href="/support/faq" className="flex items-center gap-3 hover:text-white transition-colors group">
                  <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-[#6366f1] group-hover:text-white transition-all">
                    <FiHelpCircle size={14} />
                  </div>
                  FAQ & Help
                </Link>
              </li>
              <li>
                <Link href="/support/ai-support" className="flex items-center gap-3 hover:text-white transition-colors group">
                  <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-[#6366f1] group-hover:text-white transition-all">
                    <FiMail size={14} />
                  </div>
                  Contact AI Support
                </Link>
              </li>
              <li>
                <Link href="/support/privacy-security" className="flex items-center gap-3 hover:text-white transition-colors group">
                  <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-[#6366f1] group-hover:text-white transition-all">
                    <FiShield size={14} />
                  </div>
                  Privacy & Security
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-500">
          <p>&copy; {new Date().getFullYear()} Customer Hub Intelligence. Neural Systems Active.</p>
          <div className="flex gap-6">
             <a href="#" className="hover:text-[#6366f1]">Terms</a>
             <a href="#" className="hover:text-[#6366f1]">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
