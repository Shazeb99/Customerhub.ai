import { FiShield, FiLock, FiEye, FiServer } from 'react-icons/fi';

export default function PrivacySecurityPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Privacy & Security</h1>
        <p className="text-slate-500 mt-2 text-lg">Your data protection is our highest priority. Learn how we secure your information.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Our Commitment to Security</h2>
        <div className="grid md:grid-cols-2 gap-8 mt-6">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
              <FiLock size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 mb-2">End-to-End Encryption</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                All sensitive data, including payment information and personal details, are encrypted using bank-level AES-256 encryption both in transit and at rest.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
              <FiEye size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 mb-2">Data Privacy Control</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                You have complete control over your data. We never sell your personal information to third parties, and you can request data deletion at any time.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              <FiServer size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 mb-2">Secure Infrastructure</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Our infrastructure is hosted on isolated, highly secure cloud environments with real-time threat detection and continuous security monitoring.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
              <FiShield size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 mb-2">Fraud Prevention</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Advanced AI algorithms continuously analyze transactions to detect and prevent fraudulent activities, protecting both buyers and merchants.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Privacy Policy Highlights</h2>
        <ul className="space-y-3 text-slate-600 list-disc list-inside marker:text-indigo-600">
          <li>We collect only the information necessary to provide and improve our services.</li>
          <li>Your payment details are processed directly by certified payment gateways.</li>
          <li>We use cookies to personalize your experience and analyze site traffic.</li>
          <li>You can opt-out of marketing communications in your account settings.</li>
        </ul>
        <div className="mt-6">
          <button className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors">
            Read Full Privacy Policy &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
