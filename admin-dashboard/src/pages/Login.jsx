import React, { useState } from 'react';
import { Mail, Lock, ShieldCheck, ArrowRight, Eye, EyeOff, Smartphone, Hash, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  // Toggle between login and signup
  const [isLogin, setIsLogin] = useState(true);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // New user state
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate auth for now (either login or signup)
    setTimeout(() => {
      setIsLoading(false);
      navigate('/');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#f8fafc] p-6 selection:bg-brand-500 selection:text-white">
      {/* Background Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] h-[50%] w-[50%] rounded-full bg-brand-200/20 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[50%] w-[50%] rounded-full bg-brand-400/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up flex flex-col items-center justify-center">
        {/* Logo/Brand Section */}
        <div className="mb-8 text-center w-full">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-500 shadow-orange-glow">
            {isLogin ? <ShieldCheck className="h-10 w-10 text-white" /> : <UserPlus className="h-10 w-10 text-white" />}
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-surface-900">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="mt-2 text-surface-500 font-medium">
            Admin Dashboard
          </p>
        </div>

        {/* Auth Card */}
        <div className="w-full overflow-hidden rounded-[2.5rem] border border-surface-200 bg-white/80 p-10 shadow-soft-lg backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {isLogin ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700 ml-1">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      className="input-field pl-12"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between ml-1">
                    <label className="text-sm font-semibold text-surface-700">
                      Password
                    </label>
                    <button 
                      type="button" 
                      className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      className="input-field pl-12 pr-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-1">
                  <input 
                    type="checkbox" 
                    id="remember" 
                    className="h-5 w-5 rounded-lg border-surface-300 text-brand-500 focus:ring-brand-500/20 transition-all cursor-pointer"
                  />
                  <label htmlFor="remember" className="text-sm font-medium text-surface-600 cursor-pointer select-none">
                    Remember me for 30 days
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700 ml-1">
                    Mobile Number
                  </label>
                  <div className="relative group">
                    <Smartphone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      placeholder="10-digit mobile number"
                      className="input-field pl-12"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700 ml-1">
                    4-Digit OTP Code
                  </label>
                  <div className="relative group">
                    <Hash className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-surface-400 transition-colors group-focus-within:text-brand-500" />
                    <input
                      type="text"
                      required
                      maxLength={4}
                      pattern="[0-9]{4}"
                      placeholder="Dummy code (e.g. 1234)"
                      className="input-field pl-12 tracking-widest"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full h-14 text-lg font-bold group mt-2"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>{isLogin ? 'Signing in...' : 'Registering...'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </div>
              )}
            </button>
          </form>

          <div className="mt-8 text-center pt-2 border-t border-surface-200/50">
            {isLogin ? (
              <p className="text-sm font-medium text-surface-500">
                New to the platform?{' '}
                <button 
                  onClick={() => setIsLogin(false)}
                  className="font-bold text-brand-600 hover:text-brand-700 transition-colors underline decoration-brand-600/30 underline-offset-4"
                >
                  Register Here
                </button>
              </p>
            ) : (
              <p className="text-sm font-medium text-surface-500">
                Already have an account?{' '}
                <button 
                  onClick={() => setIsLogin(true)}
                  className="font-bold text-brand-600 hover:text-brand-700 transition-colors underline decoration-brand-600/30 underline-offset-4"
                >
                  Login Here
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-8 text-center text-xs font-semibold text-surface-400 uppercase tracking-widest">
          Sovereign Security Protocol • V 2.4.0
        </p>
      </div>
    </div>
  );
};

export default Login;
