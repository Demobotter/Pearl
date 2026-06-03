import { useState } from 'react';
import { MessageCircle, Search, LayoutDashboard, Home as HomeIcon } from 'lucide-react';
import Home from './pages/Home';
import PearlChat from './pages/PearlChat';
import CheckMessage from './pages/CheckMessage';
import FamilyDashboard from './pages/FamilyDashboard';

const NAV = [
  { key: 'home', label: 'Home', icon: HomeIcon },
  { key: 'chat', label: 'Chat', icon: MessageCircle },
  { key: 'check', label: 'Check', icon: Search },
  { key: 'family', label: 'Family', icon: LayoutDashboard },
];

export default function App() {
  const [page, setPage] = useState('home');
  const user = null; // Would come from auth in production

  const renderPage = () => {
    switch(page) {
      case 'chat': return <PearlChat user={user} />;
      case 'check': return <CheckMessage user={user} />;
      case 'family': return <FamilyDashboard user={user} />;
      default: return <Home onNavigate={setPage} />;
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {renderPage()}
      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setPage(key)}
            className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition-colors ${page === key ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}>
            <Icon size={22} className="mb-0.5" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
