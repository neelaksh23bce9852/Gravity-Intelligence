import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import RiskInputForm from './pages/RiskInputForm';
import DatasetUpload from './pages/DatasetUpload';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import { Shield, Activity, AlertTriangle, Database, TrendingUp } from 'lucide-react';

import SplineScene from './components/SplineScene';

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') setActiveTab('dashboard');
    else if (path === '/predict') setActiveTab('predict');
    else if (path === '/upload') setActiveTab('upload');
    else if (path === '/analytics') setActiveTab('analytics');
  }, [location]);

  return (
    <div className="min-h-screen">
      <nav className="glass-card mx-4 mt-4 px-6 py-4 sticky top-4 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-indigo-400" />
            <span className="text-xl font-bold gradient-text">GravityShield</span>
          </div>
          <div className="flex gap-4 flex-wrap">
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'dashboard'
                  ? 'bg-indigo-600/30 text-indigo-300'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <Activity className="w-4 h-4" />
              Dashboard
            </Link>
            <Link
              to="/predict"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'predict'
                  ? 'bg-indigo-600/30 text-indigo-300'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Risk Assessment
            </Link>
            <Link
              to="/upload"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'upload'
                  ? 'bg-indigo-600/30 text-indigo-300'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <Database className="w-4 h-4" />
              Dataset Upload
            </Link>
            <Link
              to="/analytics"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'analytics'
                  ? 'bg-indigo-600/30 text-indigo-300'
                  : 'text-slate-400 hover:text-white'
                }`}
            >
              <TrendingUp className="w-4 h-4" />
              Analytics
            </Link>
          </div>
        </div>
      </nav>

      <main className="p-6 pt-10 max-w-7xl mx-auto">
        {location.pathname === '/' && <SplineScene />}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/predict" element={<RiskInputForm />} />
          <Route path="/upload" element={<DatasetUpload />} />
          <Route path="/analytics" element={<AnalyticsDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
