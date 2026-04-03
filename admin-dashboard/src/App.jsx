import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Alerts from './pages/Alerts';
import Advice from './pages/Advice';

function App() {
  const [activePage, setActivePage] = useState('dashboard');

  return (
    <div className="flex h-screen overflow-hidden bg-surface-100 text-surface-800">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="flex-1 overflow-y-auto p-8 relative animate-fade-in">
        <div className="max-w-7xl mx-auto">
          {activePage === 'dashboard' && <Dashboard />}
          {activePage === 'reports' && <Reports />}
          {activePage === 'alerts' && <Alerts />}
          {activePage === 'advice' && <Advice />}
        </div>
      </main>
    </div>
  );
}

export default App;
