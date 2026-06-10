import { FiPlus, FiMessageCircle } from 'react-icons/fi';
import Link from 'next/link';

export default function FAQPage() {
  const faqs = [
    {
      question: "How do I start selling on CustomerHub?",
      answer: "To become a merchant, click on 'Start Selling' in the footer or visit the Vendor Registration page. Once approved, you can access the Merchant Console to manage your products and sales."
    },
    {
      question: "How does the Hub Rewards system work?",
      answer: "Every time you make a purchase, you earn reward points. You can also participate in the daily Spin Wheel to win discounts, free shipping, and extra points."
    },
    {
      question: "What is CustomerHub AI?",
      answer: "Our built-in AI assistant helps you find products quickly, answers your questions about orders, and provides personalized shopping recommendations based on your preferences."
    },
    {
      question: "How long does shipping take?",
      answer: "Standard shipping typically takes 3-5 business days. Merchants may offer expedited shipping options depending on your location and the product."
    },
    {
      question: "What is your return policy?",
      answer: "Most items can be returned within 30 days of delivery. Please check the individual product page for specific return policies set by the merchant."
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">FAQ & Help Center</h1>
        <p className="text-slate-500 mt-2 text-lg">Find answers to common questions about shopping and selling on CustomerHub.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-slate-100 last:border-0 p-6 hover:bg-slate-50 transition-colors">
            <h3 className="text-lg font-bold text-slate-800 flex items-start gap-3">
              <span className="text-indigo-600 mt-1"><FiPlus size={18} /></span>
              {faq.question}
            </h3>
            <p className="text-slate-600 mt-3 ml-7 leading-relaxed">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-8 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Still have questions?</h3>
          <p className="text-slate-600 mt-1">Our AI assistant is available 24/7 to help you.</p>
        </div>
        <Link 
          href="/support/ai-support" 
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md hover:shadow-lg shrink-0"
        >
          <FiMessageCircle size={18} />
          Chat with AI Support
        </Link>
      </div>
    </div>
  );
}
