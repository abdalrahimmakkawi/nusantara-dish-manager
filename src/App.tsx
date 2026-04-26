// ============================================
// MAIN APP COMPONENT
// ============================================
// This is the root component of the application.
// It manages:
// - User authentication state
// - Active tab/page navigation
// - Dish data fetching via real-time subscription
// - Modal state for adding/editing dishes
// TO MODIFY: Add new tabs/pages or change the default active tab

import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Overview } from './components/Overview';
import { DishList } from './components/DishList';
import { ImportExport } from './components/ImportExport';
import { DishForm } from './components/DishForm';
import { dishService } from './services/dishService';
import { Dish } from './types';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  // user: Currently authenticated user (null if not logged in)
  // loading: True while checking authentication status
  // activeTab: Which page/tab is currently displayed
  // dishes: Array of dishes fetched from database
  // isFormOpen: Whether the add/edit dish modal is open
  // editingDish: The dish being edited (null if adding new dish)
  // TO MODIFY: Add more state variables as needed for new features
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  // ============================================
  // AUTHENTICATION STATE EFFECT
  // ============================================
  // Checks if user is already logged in when app loads.
  // Listens for auth state changes (login/logout).
  // This ensures the UI updates immediately when user logs in or out.
  // TO MODIFY: Add additional auth-related logic if needed
  useEffect(() => {
    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Cleanup subscription when component unmounts
    return () => subscription.unsubscribe();
  }, []);

  // ============================================
  // DISH DATA SUBSCRIPTION EFFECT
  // ============================================
  // Subscribes to real-time updates for the user's dishes.
  // When user logs in, it starts listening for dish changes.
  // When user logs out, it clears the dishes array.
  // TO MODIFY: Add filtering or sorting logic here
  useEffect(() => {
    if (user) {
      // Subscribe to real-time dish updates for this user
      const unsubscribe = dishService.subscribeToDishes(setDishes);
      return () => unsubscribe();
    }
    // Clear dishes when user logs out
    setDishes([]);
  }, [user]);

  // ============================================
  // EVENT HANDLERS
  // ============================================
  // handleEdit: Opens the form modal with the selected dish for editing
  // handleAddNew: Opens the form modal with empty state for adding a new dish
  // TO MODIFY: Add additional handlers for other actions
  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingDish(null);
    setIsFormOpen(true);
  };

  // ============================================
  // LOADING STATE
  // ============================================
  // Shows a loading spinner while checking authentication
  // TO MODIFY: Customize the loading UI
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Initializing Nusantara system...</p>
      </div>
    );
  }

  // ============================================
  // LOGIN SCREEN
  // ============================================
  // If no user is logged in, show the Login component
  // TO MODIFY: Add a different login screen or redirect
  if (!user) {
    return <Login />;
  }

  // ============================================
  // MAIN APP UI
  // ============================================
  // Renders the main app layout with:
  // - Sidebar navigation
  // - Top bar with page title
  // - Content area based on active tab
  // - Dish form modal (when open)
  // TO MODIFY: Change the layout or add new sections
  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden font-sans">
      {/* Navigation sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main content area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top navigation bar with page title */}
        <TopBar title={activeTab === 'overview' ? 'Overview' : activeTab === 'inventory' ? 'Inventory' : activeTab === 'search' ? 'Search & Sort' : 'Data Management'} />
        
        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto p-8 perspective-[1000px]">
          <div className="max-w-7xl mx-auto">
            {/* Page header with title and action button */}
            <header className="flex items-center justify-between mb-10">
              <div>
                <motion.h2 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-3xl font-extrabold text-foreground tracking-tight"
                >
                  {activeTab === 'overview' && 'Welcome back, ' + (user.user_metadata?.full_name?.split(' ')[0] || user.email?.split('@')[0] || 'Admin')}
                  {activeTab === 'inventory' && 'Dish Inventory'}
                  {activeTab === 'search' && 'Search & Filtering'}
                  {activeTab === 'import' && 'Batch Operations'}
                  {activeTab === 'settings' && 'Account Settings'}
                </motion.h2>
                <p className="text-muted-foreground text-lg">
                  {activeTab === 'overview' && 'Real-time synchronization active for your culinary database.'}
                  {activeTab === 'inventory' && 'Efficiently manage and monitor your menu items.'}
                  {activeTab === 'search' && 'Locate specific items with intelligent criteria filters.'}
                  {activeTab === 'import' && 'Streamline data ingestion via standardized formats.'}
                  {activeTab === 'settings' && 'Customize your operational environment.'}
                </p>
              </div>

              {(activeTab === 'inventory' || activeTab === 'overview' || activeTab === 'search') && (
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddNew}
                  className="flex items-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-xl shadow-primary/20 hover:opacity-90 transition-all group"
                >
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                  Add New Item
                </motion.button>
              )}
            </header>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, rotateX: -10, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, rotateX: 10, y: -40, scale: 0.96 }}
                transition={{ 
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  mass: 1
                }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {activeTab === 'overview' && <Overview dishes={dishes} />}
                {activeTab === 'inventory' && <DishList dishes={dishes} onEdit={handleEdit} />}
                {activeTab === 'search' && <DishList dishes={dishes} onEdit={handleEdit} />}
                {activeTab === 'import' && <ImportExport />}
                {activeTab === 'settings' && (
                  <div className="bg-white border border-border rounded-2xl p-24 text-center text-muted-foreground shadow-sm">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                       <Plus className="w-8 h-8 text-slate-300 rotate-45" />
                    </div>
                    <p className="text-xl font-semibold text-foreground">Operational Settings Offline</p>
                    <p className="mt-2">Core system preferences are currently managed by organization admins.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      <DishForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        editingDish={editingDish} 
      />
    </div>
  );
}
