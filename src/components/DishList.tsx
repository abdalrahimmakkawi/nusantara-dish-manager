// ============================================
// DISH LIST COMPONENT
// ============================================
// This component displays a list of dishes with:
// - Search functionality
// - Category filtering
// - Sorting options
// - Edit and delete actions
// - Recipe detail modal
// TO MODIFY: Add more filtering options or change the display layout

import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Edit3, 
  Filter, 
  ArrowUpDown,
  MoreVertical,
  UtensilsCrossed,
  BookOpen,
  X,
  Clock,
  ChevronRight,
  Heart
} from 'lucide-react';
import { Dish, DishCategory, DISH_CATEGORY_LABELS } from '../types';
import { dishService } from '../services/dishService';
import { motion, AnimatePresence } from 'motion/react';

// ============================================
// CATEGORY COLORS
// ============================================
// Mapping of dish categories to their respective colors
// Used for category badges in the UI
// TO MODIFY: Change the color scheme or add more categories
const CATEGORY_COLORS: Record<DishCategory, string> = {
  [DishCategory.AYAM]: 'bg-amber-100 text-amber-700',
  [DishCategory.IKAN]: 'bg-blue-100 text-blue-700',
  [DishCategory.KAMBING]: 'bg-red-100 text-red-700',
  [DishCategory.SAPI]: 'bg-orange-100 text-orange-700',
  [DishCategory.TAHU]: 'bg-yellow-100 text-yellow-700',
  [DishCategory.TELUR]: 'bg-lime-100 text-lime-700',
  [DishCategory.TEMPE]: 'bg-emerald-100 text-emerald-700',
  [DishCategory.UDANG]: 'bg-pink-100 text-pink-700',
};

// ============================================
// DISHLIST PROPS
// ============================================
// Props for the DishList component
// TO MODIFY: Add more props for customization
interface DishListProps {
  dishes: Dish[];           // Array of dishes to display
  onEdit: (dish: Dish) => void;  // Callback when edit is clicked
}

export function DishList({ dishes, onEdit }: DishListProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  // searchTerm: Text to search for in dish titles
  // sortOrder: Sort direction (asc or desc)
  // selectedRecipe: Dish currently shown in detail modal
  // TO MODIFY: Add more filter or sort options
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedRecipe, setSelectedRecipe] = useState<Dish | null>(null);

  // ============================================
  // FILTER AND SORT LOGIC
  // ============================================
  // Filters dishes by search term (title, dishId, category)
  // Sorts dishes by price based on sort order
  // TO MODIFY: Add more filtering criteria or sort fields
  const filteredDishes = dishes
    .filter(dish => 
      dish.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      dish.dishId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOrder === 'asc') return a.price - b.price;
      return b.price - a.price;
    });

  // ============================================
  // DELETE HANDLER
  // ============================================
  // Deletes a dish after user confirmation.
  // Uses the dishService to delete from Supabase.
  // TO MODIFY: Add confirmation dialog or soft delete
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this dish?')) {
      await dishService.deleteDish(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative group flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search by name, ID, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-xl text-sm focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-border rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            Price {sortOrder === 'asc' ? 'Low to High' : 'High to Low'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-border">
              <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Dish Details</th>
              <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</th>
              <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Price</th>
              <th className="text-right py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <AnimatePresence mode="popLayout">
              {filteredDishes.length > 0 ? (
                filteredDishes.map((dish) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={dish.id} 
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden border border-border">
                          {dish.photoUrl ? (
                            <img src={dish.photoUrl} alt={dish.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <UtensilsCrossed className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                            {dish.title}
                            <button 
                              onClick={() => setSelectedRecipe(dish)}
                              className="p-1 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded opacity-0 group-hover:opacity-100 transition-all"
                              title="View Recipe"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-xs font-medium text-muted-foreground tracking-tight">{dish.dishId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${CATEGORY_COLORS[dish.category] || 'bg-slate-100 text-slate-700'}`}>
                        {DISH_CATEGORY_LABELS[dish.category] || dish.category}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">
                        Rp {dish.price.toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => onEdit(dish)}
                          className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(dish.id)}
                          className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-24 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                        <UtensilsCrossed className="w-8 h-8 text-slate-200" />
                      </div>
                      <p className="font-bold text-foreground">No menu items found</p>
                      <p className="text-sm">Try adjusting your search or add a new recipe.</p>
                    </div>
                  </td>
                </tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
            >
              <div className="relative h-48 sm:h-64 overflow-hidden">
                <img 
                  src={selectedRecipe.photoUrl || 'https://images.unsplash.com/photo-1495195129352-aec325a55b65?q=80&w=1200'} 
                  alt={selectedRecipe.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <button 
                  onClick={() => setSelectedRecipe(null)}
                  className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-6 left-8 right-8">
                  <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded-lg mb-2 inline-block">
                    {DISH_CATEGORY_LABELS[selectedRecipe.category] || selectedRecipe.category}
                  </span>
                  <h2 className="text-3xl font-extrabold text-white tracking-tight">{selectedRecipe.title}</h2>
                </div>
              </div>

              <div className="p-8 overflow-y-auto max-h-[calc(90vh-16rem)]">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-1 space-y-6">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                        <UtensilsCrossed className="w-4 h-4" />
                        Ingredients
                      </h3>
                      <ul className="space-y-3">
                        {(selectedRecipe.ingredientsCleaned || selectedRecipe.ingredients).split(',').map((ing, i) => (
                          <li key={i} className="flex gap-3 text-sm text-slate-600 leading-relaxed">
                            <span className="text-primary mt-1 flex-shrink-0">•</span>
                            {ing.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        Recipe Directions
                      </h3>
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <p className="text-slate-700 leading-loose whitespace-pre-wrap font-medium italic">
                          "{selectedRecipe.steps}"
                        </p>
                      </div>
                    </div>
                    
                    <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                      <div className="flex items-center gap-4">
                         <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold uppercase tracking-tighter">
                            <Heart className="w-3.5 h-3.5" />
                            {selectedRecipe.loves} Loves
                         </div>
                         <div className="w-1 h-1 rounded-full bg-slate-300" />
                         <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold uppercase tracking-tighter">
                            <Clock className="w-3.5 h-3.5" />
                            {selectedRecipe.totalSteps} Steps
                         </div>
                         <div className="w-1 h-1 rounded-full bg-slate-300" />
                         <div className="text-xs font-bold text-primary uppercase tracking-tighter">
                           Rp {selectedRecipe.price.toLocaleString('id-ID')}
                         </div>
                      </div>
                      <button 
                        onClick={() => {
                          onEdit(selectedRecipe);
                          setSelectedRecipe(null);
                        }}
                        className="flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all"
                      >
                        Edit Item <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
