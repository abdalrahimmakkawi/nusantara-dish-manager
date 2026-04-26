// ============================================
// LOGIN COMPONENT
// ============================================
// This component handles user authentication.
// It provides two login methods:
// 1. Google OAuth (via Supabase)
// 2. Email/Password (via Supabase)
// TO MODIFY: Add more auth providers (Facebook, GitHub, etc.)

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Utensils, LogIn, ChevronRight, Check, Mail, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function Login() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  // email: User's email address for email/password login
  // password: User's password for email/password login
  // loading: True while authentication is in progress
  // useEmail: Toggle between Google login and email/password login
  // TO MODIFY: Add more state for remember me, forgot password, etc.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [useEmail, setUseEmail] = useState(false);

  // ============================================
  // GOOGLE OAUTH LOGIN
  // ============================================
  // Initiates Google OAuth login via Supabase.
  // Redirects to Google sign-in page, then back to app.
  // The redirectTo ensures user returns to the correct URL after auth.
  // TO MODIFY: Add additional OAuth providers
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

  // ============================================
  // EMAIL/PASSWORD LOGIN
  // ============================================
  // Authenticates user with email and password.
  // Uses Supabase's signInWithPassword method.
  // Shows alert on failure for user feedback.
  // TO MODIFY: Add form validation before submission
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // EMAIL/PASSWORD SIGN UP
  // ============================================
  // Creates a new user account with email and password.
  // User may need to confirm email depending on Supabase settings.
  // TO MODIFY: Add email confirmation handling
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
      alert('Sign up successful! Please check your email to confirm your account.');
    } catch (error) {
      console.error('Sign up failed', error);
      alert('Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // APP FEATURES LIST
  // ============================================
  // Displayed on the left side of the login screen
  // Shows key features of the application
  // TO MODIFY: Update feature descriptions
  const perks = [
    'Secure inventory management',
    'Real-time data synchronization',
    'Custom dish categorization',
    'Advanced search & sorting'
  ];

  // ============================================
  // LOGIN UI RENDER
  // ============================================
  // Two-column layout:
  // - Left: App branding and features
  // - Right: Login form (Google or Email/Password)
  // TO MODIFY: Change the layout or add more branding elements
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[32px] shadow-2xl overflow-hidden">
        {/* Left side: Branding and features */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Nusantara Dish Manager</h1>
          </div>
          <p className="text-slate-300 text-lg mb-12 leading-relaxed">
            Professional inventory management for Indonesian culinary businesses. Track recipes, ingredients, and pricing with precision.
          </p>
          <div className="space-y-4">
            {perks.map((perk, i) => (
              <motion.div
                key={perk}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 text-slate-200"
              >
                <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="font-medium">{perk}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right side: Login form */}
        <div className="p-12 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-500 mb-8">Sign in to access your dish inventory</p>

          {/* Toggle between Google login and Email/Password login */}
          {!useEmail ? (
            <>
              {/* Google OAuth login button */}
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-semibold hover:bg-slate-50 transition-all shadow-sm mb-4"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-slate-400">or</span>
                </div>
              </div>

              {/* Switch to email/password login */}
              <button
                onClick={() => setUseEmail(true)}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-semibold hover:bg-slate-200 transition-all"
              >
                <Mail className="w-5 h-5" />
                Sign in with Email
              </button>
            </>
          ) : (
            <>
              {/* Email/Password login form */}
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover transition-all disabled:opacity-50"
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignUp}
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Sign Up'}
                  </button>
                </div>
              </form>

              {/* Back to Google login */}
              <button
                onClick={() => setUseEmail(false)}
                className="w-full mt-4 text-sm text-slate-500 hover:text-slate-700 transition-colors"
              >
                ← Back to Google Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
