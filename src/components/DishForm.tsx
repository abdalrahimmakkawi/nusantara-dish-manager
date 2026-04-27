// ============================================
// DISH FORM COMPONENT
// ============================================
// This component is a modal form for adding or editing dishes.
// It contains fields for:
// - Dish ID
// - Title
// - Category (Indonesian food types)
// - Price (IDR)
// - Ingredients (raw and cleaned)
// - Cooking steps
// - Source URL
// - Photo URL
//
// TEACHER NOTE: This is the form users see when they click "Edit" or "Add New"
// When editing, the form is pre-filled with existing dish data.
// When the user changes the price or name and clicks "Save",
// the handleSubmit function calls dishService.updateDish() to save changes.
//
// TO MODIFY: Add more fields or change validation

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, Plus } from 'lucide-react';
import { Dish, DishCategory, DISH_CATEGORY_LABELS } from '../types';
import { dishService } from '../services/dishService';

interface DishFormProps {
  isOpen: boolean;              // Whether the modal is open
  onClose: () => void;         // Callback to close the modal
  editingDish: Dish | null;    // Dish being edited (null for new dish)
}

export function DishForm({ isOpen, onClose, editingDish }: DishFormProps) {
  // ============================================
  // FORM DATA STATE
  // ============================================
  // Contains all form field values.
  // When editing, populated with existing dish data.
  // When adding new, starts with default values.
  // TO MODIFY: Add more fields or change defaults
  const [formData, setFormData] = useState({
    dishId: '',
    title: '',
    category: DishCategory.AYAM,
    price: 0,
    ingredients: '',
    ingredientsCleaned: '',
    steps: '',
    sourceUrl: '',
    photoUrl: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ============================================
  // POPULATE FORM ON EDIT
  // ============================================
  // When editingDish changes, populate form with dish data.
  // When modal opens with no dish, reset to empty form.
  // TO MODIFY: Add data transformation if needed
  useEffect(() => {
    if (editingDish) {
      setFormData({
        dishId: editingDish.dishId,
        title: editingDish.title,
        category: editingDish.category,
        price: editingDish.price,
        ingredients: editingDish.ingredients,
        ingredientsCleaned: editingDish.ingredientsCleaned,
        steps: editingDish.steps,
        sourceUrl: editingDish.sourceUrl,
        photoUrl: editingDish.photoUrl
      });
    } else {
      setFormData({
        dishId: '',
        title: '',
        category: DishCategory.AYAM,
        price: 0,
        ingredients: '',
        ingredientsCleaned: '',
        steps: '',
        sourceUrl: '',
        photoUrl: ''
      });
    }
  }, [editingDish, isOpen]);

  // ============================================
  // FORM SUBMIT HANDLER
  // ============================================
  // Validates and submits the form.
  // Calls updateDish if editing, addDish if adding new.
  // Closes modal on success, shows alert on error.
  // TO MODIFY: Add form validation before submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingDish) {
        await dishService.updateDish(editingDish.id, formData);
      } else {
        await dishService.addDish(formData as any);
      }
      onClose();
    } catch (error) {
      alert('Failed to save dish. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-slate-50">
              <h2 className="text-lg font-semibold text-text-main">
                {editingDish ? 'Edit Dish Information' : 'Add New Dish'}
              </h2>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-text-muted" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Dish ID</label>
                  <input
                    required
                    type="text"
                    value={formData.dishId}
                    onChange={(e) => setFormData({ ...formData, dishId: e.target.value })}
                    placeholder="e.g. R001"
                    className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Dish Title</label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Rendang Sapi"
                    className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as DishCategory })}
                    className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    {Object.entries(DISH_CATEGORY_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price (IDR)</label>
                  <input
                    required
                    type="number"
                    value={formData.price || ''}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    placeholder="45000"
                    step="1000"
                    min="0"
                    className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Ingredients</label>
                <textarea
                  rows={2}
                  value={formData.ingredients}
                  onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                  placeholder="500gr daging sapi--400ml santan--2 batang serai..."
                  className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Cleaned Ingredients (comma-separated)</label>
                <textarea
                  rows={2}
                  value={formData.ingredientsCleaned}
                  onChange={(e) => setFormData({ ...formData, ingredientsCleaned: e.target.value })}
                  placeholder="daging sapi, santan, serai, daun jeruk..."
                  className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Steps / Recipe Directions</label>
                <textarea
                  rows={3}
                  value={formData.steps}
                  onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
                  placeholder="1) Tumis bumbu halus hingga harum. 2) Masukkan daging sapi..."
                  className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Source URL</label>
                  <input
                    type="text"
                    value={formData.sourceUrl}
                    onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                    placeholder="https://cookpad.com/id/resep/..."
                    className="w-full px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">Photo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.photoUrl}
                      onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                      placeholder="https://example.com/photo.jpg"
                      className="flex-1 px-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                    <button 
                      type="button"
                      className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-text-muted transition-colors"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-white border border-border text-text-muted font-medium rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? 'Saving...' : editingDish ? 'Update Dish' : 'Add Dish'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
