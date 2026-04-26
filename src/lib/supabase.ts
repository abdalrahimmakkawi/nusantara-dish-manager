// ============================================
// SUPABASE CLIENT CONFIGURATION
// ============================================
// This file initializes the Supabase client that connects our app to the Supabase backend.
// Supabase is a Firebase alternative that provides:
// - Authentication (Google OAuth, Email/Password)
// - Database (PostgreSQL)
// - Real-time subscriptions
// - Storage (for images/files)

import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials from environment variables
// These are set in Vercel dashboard or local .env file
// TO MODIFY: Add your Supabase project URL and anon key in Vercel environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Error handling if credentials are missing
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.');
}

// Create and export the Supabase client instance
// This is used throughout the app for all database and auth operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
