import { useState, useEffect, useRef } from 'react';
import { Send, Shell } from 'lucide-react';

const SESSION_ID = crypto.randomUUID();

export default function PearlChat({ user }) {
  const [messages, setMessages] = useState([
    { role: 'pearl', content: `Hello${user?.full_name ? ', ' + user.full_name.split(' ')[0] : ''}! 😊 I'm Pearl. I'm here for a chat whenever you need me. How are you today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/functions/pearlChat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          senior_user_id: user?.id,
          senior_name: user?.full_name?.split(' ')[0] || 'there',
          session_id: SESSION_ID,
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'pearl', content: data.reply || "I'm sorry, I didn't catch that. Could you say that again?" }]);
    } catch {
      setMessages(prev => [...prev, { role: 'pearl', content: "Oh dear, something went a bit wobbly on my end! Could you try again?" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-amber-50">
      {/* Header */}
      <div className="bg-white border-b border-amber-200 px-6 py-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-amber-400 flex items-center justify-center text-2xl">🦪</div>
        <div>
          <h1 className="text-xl font-semibold text-amber-900">Pearl</h1>
          <p className="text-sm text-amber-600">Your friendly companion</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'pearl' && (
              <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center text-lg mr-2 flex-shrink-0 mt-1">🦪</div>
            )}
            <div className={`max-w-xs lg:max-w-md px-5 py-3 rounded-2xl text-lg leading-relaxed ${
              msg.role === 'user'
                ? 'bg-amber-500 text-white rounded-br-sm'
                : 'bg-white text-gray-800 shadow-sm rounded-bl-sm border border-amber-100'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center text-lg mr-2">🦪</div>
            <div className="bg-white px-5 py-3 rounded-2xl rounded-bl-sm border border-amber-100 shadow-sm">
              <span className="flex gap-1">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{animationDelay:'0ms'}}/>
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{animationDelay:'150ms'}}/>
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{animationDelay:'300ms'}}/>
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-amber-200 px-4 py-4">
        <div className="flex gap-3 max-w-2xl mx-auto">
          <input
            className="flex-1 border-2 border-amber-200 rounded-full px-5 py-3 text-lg focus:outline-none focus:border-amber-400 bg-amber-50"
            placeholder="Say something to Pearl..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="w-12 h-12 bg-amber-400 hover:bg-amber-500 disabled:opacity-40 text-white rounded-full flex items-center justify-center transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
