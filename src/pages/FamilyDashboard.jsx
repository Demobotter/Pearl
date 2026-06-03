import { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, AlertCircle, Clock, User, TrendingUp } from 'lucide-react';

const riskConfig = {
  high: { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', icon: AlertTriangle, label: 'High Risk' },
  medium: { color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', icon: AlertCircle, label: 'Medium Risk' },
  low: { color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', icon: AlertCircle, label: 'Low Risk' },
};

function AlertCard({ alert, onResolve }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = riskConfig[alert.risk_level] || riskConfig.low;
  const Icon = cfg.icon;

  return (
    <div className={`${cfg.bg} border ${cfg.border} rounded-2xl p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <Icon className={`${cfg.color} mt-0.5 flex-shrink-0`} size={20} />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</span>
              <span className="text-xs text-gray-400">{new Date(alert.created_date).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <p className="font-semibold text-gray-800 mt-1">{alert.title}</p>
            <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
          </div>
        </div>
        {alert.status !== 'resolved' && (
          <button onClick={() => onResolve(alert.id)} className="text-xs bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-3 py-1.5 rounded-lg flex-shrink-0">
            Mark resolved
          </button>
        )}
      </div>

      {alert.escalation_steps?.length > 0 && (
        <div className="mt-3">
          <button onClick={() => setExpanded(!expanded)} className="text-sm text-gray-500 underline">
            {expanded ? 'Hide' : 'Show'} what to do
          </button>
          {expanded && (
            <ol className="mt-3 space-y-2">
              {alert.escalation_steps.map((step, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700">
                  <span className="font-bold text-gray-400 flex-shrink-0">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

export default function FamilyDashboard({ user }) {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('alerts');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // In production these would filter by family_link to only show linked seniors
      const [alertRes, summaryRes] = await Promise.all([
        fetch('/api/entities/Alert?sort=-created_date&limit=20'),
        fetch('/api/entities/WeeklySummary?sort=-created_date&limit=1'),
      ]);
      const alertData = await alertRes.json();
      const summaryData = await summaryRes.json();
      setAlerts(Array.isArray(alertData) ? alertData : alertData.items || []);
      setSummary(Array.isArray(summaryData) ? summaryData[0] : summaryData.items?.[0]);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
    // Would call entity update in production
  };

  const openAlerts = alerts.filter(a => a.status !== 'resolved');
  const highRisk = openAlerts.filter(a => a.risk_level === 'high');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">🦪 Pearl <span className="text-slate-400 font-normal text-base">Family Dashboard</span></h1>
          </div>
          {highRisk.length > 0 && (
            <div className="bg-red-100 text-red-700 font-semibold text-sm px-3 py-1.5 rounded-full flex items-center gap-1">
              <Bell size={14} /> {highRisk.length} urgent alert{highRisk.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Open alerts', value: openAlerts.length, icon: Bell, color: 'text-amber-600' },
            { label: 'Urgent', value: highRisk.length, icon: AlertTriangle, color: 'text-red-600' },
            { label: 'This week', value: summary?.checks_run || 0, icon: TrendingUp, color: 'text-green-600', sub: 'checks run' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4 text-center shadow-sm">
              <stat.icon className={`${stat.color} mx-auto mb-1`} size={20} />
              <div className="text-2xl font-bold text-slate-800">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.sub || stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-5">
          {['alerts', 'summary'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {t === 'alerts' ? `🔔 Alerts (${openAlerts.length})` : '📊 Weekly Summary'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading...</div>
        ) : tab === 'alerts' ? (
          <div className="space-y-4">
            {openAlerts.length === 0 ? (
              <div className="text-center py-16">
                <CheckCircle className="text-green-400 mx-auto mb-3" size={48} />
                <p className="text-slate-500 text-lg">No open alerts — all looking good! 🎉</p>
              </div>
            ) : (
              openAlerts.map(alert => (
                <AlertCard key={alert.id} alert={alert} onResolve={resolveAlert} />
              ))
            )}
            {alerts.filter(a => a.status === 'resolved').length > 0 && (
              <details className="mt-4">
                <summary className="text-sm text-slate-400 cursor-pointer">Show resolved alerts</summary>
                <div className="mt-3 space-y-3">
                  {alerts.filter(a => a.status === 'resolved').map(alert => (
                    <div key={alert.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 opacity-60">
                      <p className="text-sm font-medium text-slate-600">{alert.title}</p>
                      <p className="text-xs text-slate-400 mt-1">Resolved</p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ) : (
          <div>
            {summary ? (
              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="text-sm text-slate-400">Week of {new Date(summary.week_start).toLocaleDateString('en-AU', { day: 'numeric', month: 'long' })}</div>
                <p className="text-gray-800 text-lg leading-relaxed">{summary.summary_text}</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Checks run', value: summary.checks_run },
                    { label: 'Chats', value: summary.conversations_count },
                    { label: 'Flags raised', value: summary.flags_raised },
                    { label: 'High risk', value: summary.high_risk_count },
                  ].map((s, i) => (
                    <div key={i} className="bg-slate-50 rounded-xl p-3 text-center">
                      <div className="text-2xl font-bold text-slate-700">{s.value ?? 0}</div>
                      <div className="text-xs text-slate-500">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400">No weekly summary yet — check back after the first week!</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
