import React from 'react';
import { motion } from 'motion/react';
import { Utensils, LogIn, ChevronRight, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function Login() {
  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const perks = [
    'Secure inventory management',
    'Real-time data synchronization',
    'Custom dish categorization',
    'Advanced search & sorting'
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[32px] shadow-2xl overflow-hidden">
        {/* Left Side: Branding */}
        <div className="bg-primary p-12 lg:p-16 text-white flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
          
          <div className="flex items-center gap-4 text-2xl font-bold mb-16 relative">
            <div className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center shadow-lg">
              <Utensils className="w-6 h-6" />
            </div>
            Nusantara Manager
          </div>

          <div className="mt-auto relative">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
              Manage your <br/> recipes with <br/> 
              <span className="text-blue-200">precision.</span>
            </h1>
            <p className="text-blue-100 text-lg mb-8 max-w-sm leading-relaxed">
              The all-in-one platform for Indonesian restaurant owners to digitize their culinary database.
            </p>

            <div className="space-y-4">
              {perks.map((perk, idx) => (
                <div key={idx} className="flex items-center gap-3 text-sm font-medium">
                  <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                  {perk}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-12 lg:p-16 flex flex-col justify-center">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-text-main mb-4">Welcome back</h2>
            <p className="text-text-muted">Sign in to manage your dish database and inventory settings.</p>
          </div>

          <div className="space-y-6">
            <button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-4 px-6 py-4 bg-white border-2 border-border rounded-2xl font-semibold text-text-main hover:bg-slate-50 hover:border-slate-300 transition-all group scale-100 hover:scale-[1.02] active:scale-[0.98]"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              Sign in with Google
              <ChevronRight className="w-4 h-4 ml-auto text-text-muted group-hover:text-primary transition-colors" />
            </button>

            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-border"></div>
              <span className="flex-shrink mx-4 text-xs font-bold text-text-muted uppercase tracking-widest">or continue with</span>
              <div className="flex-grow border-t border-border"></div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Username / Email</label>
                <input 
                  type="text" 
                  disabled
                  placeholder="name@restaurant.com"
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Password</label>
                <input 
                  type="password" 
                  disabled
                  placeholder="••••••••"
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
              
              <p className="text-xs text-text-muted text-center italic">
                Email/Password login is currently disabled for security. <br/>
                Please use Google Authentication.
              </p>

              <button 
                disabled
                className="w-full py-4 bg-slate-200 text-slate-400 font-bold rounded-2xl cursor-not-allowed"
              >
                Sign In
              </button>
            </div>
          </div>

          <div className="mt-auto pt-12 text-center text-xs text-text-muted">
            By signing in, you agree to our Terms of Service and Privacy Policy.
            <br/>
            © 2026 Nusantara Restaurant Group.
          </div>
        </div>
      </div>
    </div>
  );
}
