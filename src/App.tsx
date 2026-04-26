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
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = dishService.subscribeToDishes(setDishes);
      return () => unsubscribe();
    }
    setDishes([]);
  }, [user]);

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingDish(null);
    setIsFormOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Initializing Nusantara system...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <TopBar title={activeTab === 'overview' ? 'Overview' : activeTab === 'inventory' ? 'Inventory' : activeTab === 'search' ? 'Search & Sort' : 'Data Management'} />
        
        <div className="flex-1 overflow-y-auto p-8 perspective-[1000px]">
          <div className="max-w-7xl mx-auto">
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
