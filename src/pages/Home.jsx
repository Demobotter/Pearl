import { MessageCircle, Search, Shield, Heart } from 'lucide-react';

export default function Home({ onNavigate }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Hero */}
      <div className="text-center px-6 pt-16 pb-10">
        <div className="text-7xl mb-4">🦪</div>
        <h1 className="text-4xl font-bold text-amber-900 mb-3">Meet Pearl</h1>
        <p className="text-xl text-amber-700 max-w-md mx-auto leading-relaxed">
          Your friendly AI companion — always here for a chat, and quietly keeping an eye out for you.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => onNavigate('chat')} className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-colors flex items-center justify-center gap-2">
            <MessageCircle size={22} /> Chat with Pearl
          </button>
          <button onClick={() => onNavigate('check')} className="bg-white hover:bg-amber-50 border-2 border-amber-300 text-amber-800 font-semibold px-8 py-4 rounded-2xl text-lg transition-colors flex items-center justify-center gap-2">
            <Search size={22} /> Check a message
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-2xl mx-auto px-6 pb-16 grid gap-4">
        {[
          { icon: MessageCircle, title: 'Always here for a chat', desc: "Tell Pearl about your day, ask a question, or just say hello. She's always listening.", color: 'amber' },
          { icon: Search, title: 'Check any message instantly', desc: "Got an email or text that feels a bit off? Paste it in and Pearl will check it for you.", color: 'blue' },
          { icon: Shield, title: 'Quietly keeping you safe', desc: "Pearl gently notices warning signs and asks the right questions — no lectures, no alarms.", color: 'green' },
          { icon: Heart, title: 'Family stays in the loop', desc: "If Pearl spots something serious, your family can be notified so you're never alone.", color: 'rose' },
        ].map((f, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex gap-4 items-start">
            <div className={`w-12 h-12 rounded-xl bg-${f.color}-100 flex items-center justify-center flex-shrink-0`}>
              <f.icon className={`text-${f.color}-500`} size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">{f.title}</h3>
              <p className="text-gray-500 text-sm mt-1">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
