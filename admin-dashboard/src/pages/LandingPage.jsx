import React from 'react';
import { Link } from 'react-router-dom';
import { Map, Users, BellRing, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B1523] font-sans text-white overflow-x-hidden selection:bg-brand-500/30 selection:text-white">
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0B1523]/80 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white shadow-orange-glow">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase transition-transform hover:scale-[1.02]">
              Resilience<span className="text-brand-500">Net</span>
            </span>
          </div>

          <div className="flex items-center gap-8">
            <Link 
              to="/login" 
              className="text-sm font-bold text-white/70 hover:text-brand-500 transition-colors"
            >
              Log in
            </Link>
            <Link 
              to="/login" 
              className="bg-brand-500 text-white px-6 py-3 rounded-2xl text-sm font-extrabold shadow-orange-glow hover:bg-brand-600 transition-all active:scale-[0.98]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 relative bg-[#0B1523]">
        <div className="absolute inset-0 z-0 pointer-events-none opacity-10">
           <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(#f97316 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        </div>

        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
          <div className="animate-fade-in [animation-delay:200ms]">
            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-8 border border-brand-100">
              <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
              Live Deployment Active
            </div>
            <h1 className="text-6xl md:text-7xl font-black leading-[1.05] tracking-tight mb-8 text-white">
              Real-time <br />
              <span className="text-brand-500 underline decoration-8 decoration-brand-500/20 underline-offset-8">disaster</span> awareness
            </h1>
            <p className="text-xl text-white/70 font-medium leading-relaxed max-w-lg mb-10">
              ResilienceNet connects citizens, responders, and official data sources to predict, report, and respond to local disasters — floods, fires, heatwaves, and more.
            </p>
            
          </div>

          <div className="relative group animate-fade-in [animation-delay:400ms]">
            <div className="absolute -inset-4 bg-brand-200 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
            <div className="relative aspect-[4/3] rounded-[2.2rem] overflow-hidden border-8 border-white shadow-2xl">
              {/* Note: In a real environment, user would replace this image */}
              <img 
                src="https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&q=80&w=1200" 
                alt="Disaster Resilience" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-resilience-navy/40 to-transparent"></div>
              
              {/* Stylized Badge Overlay */}
              <div className="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1,2,3].map(i => (
                    <div key={i} className={`w-10 h-10 rounded-full border-2 border-white bg-surface-200 overflow-hidden`}>
                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-white text-sm font-black">2,400+ Verified Responders</p>
                  <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Active in Mumbai Region</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Row */}
      <section className="pt-10 pb-32 px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-12">
          {features.map((f, i) => (
            <div key={i} className="group p-8 rounded-[2rem] border border-white/5 bg-white/5 hover:border-brand-500/50 hover:bg-white/10 hover:shadow-[0_20px_40px_-15px_rgba(249,115,22,0.15)] transition-all animate-fade-in" style={{ animationDelay: `${600 + i * 150}ms` }}>
              <div className={`w-16 h-16 ${f.bg} rounded-2xl flex items-center justify-center mb-8 transition-transform group-hover:-translate-y-2`}>
                <f.icon size={32} className={f.color} />
              </div>
              <h3 className="text-lg font-black mb-4 tracking-tight text-white">{f.title}</h3>
              <p className="text-white/60 font-medium leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer / Stats */}
      <footer className="py-20 border-t border-white/10 bg-black/20 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="text-sm font-bold text-white/30">
            &copy; 2026 Resilience<span className="text-white/40">Net</span>. Mission Control Tech.
          </div>
          <div className="flex gap-10">
            <span className="text-xs font-black uppercase tracking-widest text-white/30">AWS Certified</span>
            <span className="text-xs font-black uppercase tracking-widest text-white/30">99.9% Uptime</span>
            <span className="text-xs font-black uppercase tracking-widest text-white/30">GDPR Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    title: 'Live Risk Maps',
    desc: 'Interactive holographic maps with multi-source data feeds from satellites and ground sensors.',
    icon: Map,
    bg: 'bg-brand-50',
    color: 'text-brand-500',
  },
  {
    title: 'Community Reporting',
    desc: 'AI-verified reporting from citizens ensures that ground-level truth reaches commanders in seconds.',
    icon: Users,
    bg: 'bg-brand-50',
    color: 'text-brand-500',
  },
  {
    title: 'Instant Alerts',
    desc: 'Targeted broadcast engine that hits exactly who is in harms way without causing city-wide panic.',
    icon: BellRing,
    bg: 'bg-brand-50',
    color: 'text-brand-500',
  },
];
