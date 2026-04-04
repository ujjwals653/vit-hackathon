import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/shared/Sidebar';
import TopStatusBar from './components/shared/TopStatusBar';
import AlertToastStack from './components/alerts/AlertToastStack';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Alerts from './pages/Alerts';
import Advice from './pages/Advice';
import Predict from './pages/Predict';
import Login from './pages/Login';
import { useOnlineReportsFlush } from './hooks/useOnlineReportsFlush';
import { useAuth } from './context/AuthContext';
import { Navigate } from 'react-router-dom';

function App() {
  const { syncing, message } = useOnlineReportsFlush();
  const { user, loading } = useAuth();
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!user && !isLoginPage) {
    return <Navigate to="/login" replace />;
  }
  if (user && isLoginPage) {
    return <Navigate to="/" replace />;
  }

  // If it's the login page, render only the Login component
  if (isLoginPage) {
    return (
      <>
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
        <AlertToastStack />
      </>
    );
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-surface-100 text-surface-800">
      <Sidebar />
      <main className="relative z-0 flex flex-1 flex-col overflow-y-auto animate-fade-in bg-surface-100">
        <TopStatusBar />

        <div className="mx-auto w-full max-w-7xl p-8 pt-16">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/advice" element={<Advice />} />
          </Routes>
        </div>
      </main>

      <AlertToastStack />

      {(syncing || message) && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <div className="pointer-events-auto rounded-2xl border border-surface-200 bg-white px-5 py-3 text-center shadow-soft-lg">
            <p className="text-sm font-extrabold text-surface-800">
              {syncing ? 'Syncing offline reports…' : message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

