import { useState } from 'react';
import { Search, AlertTriangle, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';

const MESSAGE_TYPES = [
  { value: 'email', label: '📧 Email' },
  { value: 'text_message', label: '💬 Text message' },
  { value: 'online_relationship', label: '💕 Online message / relationship' },
  { value: 'phone_call', label: '📞 Phone call notes' },
  { value: 'other', label: '📄 Something else' },
];

const verdictConfig = {
  safe: { color: 'green', icon: CheckCircle, label: 'Looks safe', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', iconColor: 'text-green-500' },
  caution: { color: 'yellow', icon: AlertCircle, label: 'Worth being careful', bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', iconColor: 'text-yellow-500' },
  danger: { color: 'red', icon: AlertTriangle, label: 'This looks very suspicious', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', iconColor: 'text-red-500' },
};

export default function CheckMessage({ user }) {
  const [content, setContent] = useState('');
  const [messageType, setMessageType] = useState('other');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyse = async () => {
    if (!content.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch('/api/functions/pearlAnalyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, message_type: messageType, senior_user_id: user?.id }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError("Pearl had trouble checking that. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const cfg = result ? verdictConfig[result.verdict] || verdictConfig.caution : null;

  return (
    <div className="min-h-screen bg-amber-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔍</div>
          <h1 className="text-3xl font-bold text-amber-900">Check a Message</h1>
          <p className="text-amber-700 mt-2 text-lg">Not sure about something you received? Pearl will have a look.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6 space-y-5">
          {/* Type selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">What kind of message is it?</label>
            <div className="relative">
              <select
                value={messageType}
                onChange={e => setMessageType(e.target.value)}
                className="w-full border-2 border-amber-200 rounded-xl px-4 py-3 text-base appearance-none bg-amber-50 focus:outline-none focus:border-amber-400"
              >
                {MESSAGE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none" size={18} />
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Paste the message here</label>
            <textarea
              className="w-full border-2 border-amber-200 rounded-xl px-4 py-3 text-base bg-amber-50 focus:outline-none focus:border-amber-400 resize-none"
              rows={6}
              placeholder="Copy and paste the email, text message, or any message you're unsure about..."
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>

          <button
            onClick={analyse}
            disabled={loading || !content.trim()}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-semibold py-4 rounded-xl text-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <><span className="animate-spin">🦪</span> Pearl is checking...</>
            ) : (
              <><Search size={20} /> Ask Pearl to check it</>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-center">{error}</div>
        )}

        {result && cfg && (
          <div className={`mt-6 ${cfg.bg} border ${cfg.border} rounded-2xl p-6 space-y-4`}>
            {/* Verdict header */}
            <div className="flex items-center gap-3">
              <cfg.icon className={cfg.iconColor} size={32} />
              <div>
                <div className={`text-xl font-bold ${cfg.text}`}>{cfg.label}</div>
                <div className="text-sm text-gray-500">Risk score: {result.risk_score}/100</div>
              </div>
            </div>

            {/* Summary */}
            <p className="text-gray-800 text-lg leading-relaxed">{result.summary}</p>

            {/* Flagged signals */}
            {result.flagged_signals?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">Pearl noticed:</p>
                <div className="flex flex-wrap gap-2">
                  {result.flagged_signals.map((s, i) => (
                    <span key={i} className="bg-white border border-gray-200 text-gray-700 text-sm px-3 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Advice */}
            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <p className="text-sm font-semibold text-gray-500 mb-1">Pearl's advice</p>
              <p className="text-gray-800">{result.advice}</p>
            </div>

            <button onClick={() => { setResult(null); setContent(''); }} className="text-sm text-gray-500 underline">Check another message</button>
          </div>
        )}
      </div>
    </div>
  );
}
