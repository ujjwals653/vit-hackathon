import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  User, 
  Lock, 
  Map, 
  BellRing, 
  Activity, 
  WifiOff, 
  Zap 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { signInWithPassword, signUp } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (isSignUp) {
        const metadata = {};
        if (fullName.trim()) metadata.full_name = fullName.trim();
        if (phone.trim()) metadata.phone = phone.trim();

        const { data, error } = await signUp(email, password, metadata);
        if (error) throw error;
        // Supabase often requires email verify if session is null
        if (!data.session) {
          setSuccessMsg('Sign up successful! Please check your email to verify your account.');
          return; // Stop here, don't clear the success message or reload.
        }
      } else {
        const { error } = await signInWithPassword(email, password);
        if (error) throw error;
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Activity, title: 'Real-time Prediction', desc: 'Predicting disasters using multi-source and simulated data.' },
    { icon: Map, title: 'Geo-tagged Reporting', desc: 'Community-driven incident mapping and situational awareness.' },
    { icon: BellRing, title: 'Targeted Alerts', desc: 'Rapid notifications and warnings for high-risk zones.' },
    { icon: WifiOff, title: 'Offline-Capable', desc: 'Resilient functionality even in low-connectivity scenarios.' }
  ];

  return (
    <div className="flex min-h-screen w-full bg-white selection:bg-brand-500 selection:text-white">
      
      {/* LEFT PANEL: Login Form */}
      <div className="relative flex w-full flex-col justify-center px-6 py-12 md:w-[40%] lg:w-[35%] lg:px-12 xl:px-16 bg-[#f8fafc]">
        {/* Subtle Background Orbs just for the left side */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-[10%] -left-[10%] h-[50%] w-[50%] rounded-full bg-brand-200/20 blur-[120px]" />
          <div className="absolute -bottom-[10%] -right-[10%] h-[50%] w-[50%] rounded-full bg-brand-400/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto w-full max-w-md animate-fade-in flex flex-col justify-center">
          
          {/* Header */}
          <div className="mb-10 w-full">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 shadow-orange-glow">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-surface-900">
              Welcome Back
            </h1>
            <p className="mt-2 text-surface-500 font-medium">
              {isSignUp ? 'Create an account for the' : 'Sign in to'} ResQ<span className="text-brand-500 font-bold">Net</span> Admin Dashboard
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700 outline outline-1 outline-red-200">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-6 rounded-xl bg-green-50 p-4 text-sm font-bold text-green-700 outline outline-1 outline-green-200">
              {successMsg}
            </div>
          )}

          {/* Auth Form directly on the background (no card border needed if the whole side is the container, but we can keep it inside a clean card) */}
          <div className="w-full overflow-hidden rounded-[2rem] border border-surface-200 bg-white/80 p-10 shadow-soft backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {isSignUp && (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-sm font-semibold text-surface-700 ml-1">
                    Display Name
                  </label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                    <input
                      type="text"
                      required={isSignUp}
                      placeholder="John Doe"
                      className="input-field pl-12"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-surface-700 ml-1">
                  Email
                </label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                  <input
                    type="email"
                    required
                    placeholder="Enter email"
                    className="input-field pl-12"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-surface-700 ml-1">
                  Password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                  <input
                    type="password"
                    required
                    placeholder="Enter password"
                    className="input-field pl-12 tracking-widest"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {isSignUp && (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-sm font-semibold text-surface-700 ml-1">
                    Phone Number <span className="text-surface-400 font-normal">(Optional)</span>
                  </label>
                  <div className="relative group">
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className="input-field"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full h-14 text-lg font-bold group mt-4"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>{isSignUp ? 'Signing up...' : 'Signing in...'}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>{isSignUp ? 'Secure Sign Up' : 'Secure Sign In'}</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </div>
                )}
              </button>
            </form>
            
            <div className="mt-8 text-center text-sm font-medium text-surface-500">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button 
                type="button" 
                onClick={() => { 
                  setIsSignUp(!isSignUp); 
                  setErrorMsg(''); 
                  setSuccessMsg('');
                  setFullName('');
                  setPhone('');
                }}
                className="font-bold text-brand-600 hover:text-brand-700 transition"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* RIGHT PANEL: Promotional Info */}
      <div className="hidden md:flex flex-1 lg:w-[65%] bg-surface-900 border-l border-surface-800 relative overflow-hidden flex-col justify-center">
        {/* Dynamic dark gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 z-0"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-brand-500/10 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/3 z-0"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[150px] translate-y-1/3 -translate-x-1/4 z-0"></div>
        
        {/* Content Wrapper */}
        <div className="relative z-10 w-full max-w-3xl px-12 xl:px-20 animate-fade-in mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-bold tracking-wide mb-6">
            <Zap size={18} />
            <span>Hyper-Local Disaster Resilience Network</span>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-6">
            Community-driven <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-orange-300">
              prediction and response
            </span>
          </h2>
          
          <p className="text-surface-300 text-lg lg:text-xl leading-relaxed mb-10 max-w-2xl">
            Urban regions frequently face localized disasters. We bridge the gap with a platform designed for timely, geo-tagged reporting and integrated real-time hazard predictions—mitigating damage and accelerating action.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
            {features.map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-2xl bg-surface-800 border border-surface-700 text-brand-400">
                  <item.icon size={24} />
                </div>
                <div>
                  <h3 className="text-white text-lg font-bold mb-1">{item.title}</h3>
                  <p className="text-surface-400 text-sm lg:text-base leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Login;
