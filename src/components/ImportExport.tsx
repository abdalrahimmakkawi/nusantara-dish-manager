// ============================================
// IMPORT/EXPORT COMPONENT
// ============================================
// This component handles data import and export operations:
// - Import dishes from CSV files
// - Seed sample Indonesian recipes
// - Export dishes to CSV (future feature)
// TO MODIFY: Add export functionality or change file format

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Info, UtensilsCrossed, Plus } from 'lucide-react';
import { dishService } from '../services/dishService';
import { DishCategory } from '../types';
import { mapCategoryToType } from '../services/masterData';

// ============================================
// STATE MANAGEMENT
// ============================================
// isImporting: True while importing from file
// importStatus: Success or error message to display
// TO MODIFY: Add more state for export functionality
export function ImportExport() {
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);

  // ============================================
  // FILE IMPORT HANDLER
  // ============================================
  // Reads a CSV file and imports dishes.
  // Expected CSV format: Indonesian Food Recipes CSV format
  // Uses dishService.importDishes to batch insert to Supabase.
  // TO MODIFY: Change CSV format or add validation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter(l => l.trim().length > 0);
        
        // Check if first line is header
        const startIdx = lines[0]?.toLowerCase().includes('title') ? 1 : 0;
        
        const dishesToImport = lines.slice(startIdx).map(line => {
          // Support Indonesian_Food_Recipes.csv format
          const parts = line.split(',').map(s => s.trim());
          return {
            dishId: '',
            title: parts[0] || '',
            category: mapCategoryToType(parts[5] || 'ayam'),
            price: Number(parts[3]) || 0,
            ingredients: parts[1] || '',
            steps: parts[2] || '',
            sourceUrl: parts[4] || '',
            photoUrl: '',
            ingredientsCleaned: parts[8] || '',
            totalIngredients: Number(parts[7]) || 0,
            totalSteps: Number(parts[9]) || 0,
            loves: Number(parts[4]) || 0,
            titleCleaned: (parts[6] || parts[0] || '').toLowerCase(),
          };
        });

        await dishService.importDishes(dishesToImport as any);
        setImportStatus({ success: true, message: `Successfully imported ${dishesToImport.length} dishes.` });
      } catch (error) {
        setImportStatus({ success: false, message: 'Failed to parse file. Ensure it follows the required format.' });
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const handleSeedSamples = async () => {
    setIsImporting(true);
    setImportStatus(null);
    try {
      await dishService.seedSampleData();
      setImportStatus({ success: true, message: 'Successfully seeded 11 authentic Indonesian recipes.' });
    } catch (error) {
      setImportStatus({ success: false, message: 'Failed to seed sample data.' });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-border rounded-2xl p-8 shadow-card flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
            <Upload className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Import Dish Data</h2>
          <p className="text-muted-foreground mb-8 max-w-md text-sm">
            Upload a CSV file to batch add dishes to your inventory. Supports Indonesian Food Recipes CSV format.
          </p>

          <label className="relative cursor-pointer">
            <input 
              type="file" 
              accept=".txt,.csv" 
              className="hidden" 
              onChange={handleFileUpload}
              disabled={isImporting}
            />
            <div className={`px-6 py-2.5 bg-white border border-border text-foreground font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-3 ${isImporting ? 'opacity-50 pointer-events-none' : ''}`}>
              {isImporting ? 'Processing...' : (
                <>
                  <FileText className="w-4 h-4" />
                  Choose File
                </>
              )}
            </div>
          </label>
        </div>

        <div className="bg-white border border-border rounded-2xl p-8 shadow-card flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Sample Presets</h2>
          <p className="text-muted-foreground mb-8 max-w-md text-sm">
            Populate your database with 11 authentic Indonesian signature recipes across all categories.
          </p>

          <button
            onClick={handleSeedSamples}
            disabled={isImporting}
            className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-hover transition-all flex items-center gap-3 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Seed Sample Dishes
          </button>
        </div>
      </div>

      {importStatus && (
        <div className={`flex items-center gap-2 p-4 rounded-xl text-sm ${importStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {importStatus.success ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {importStatus.message}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex gap-4">
        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg max-h-fit">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h3 className="font-bold text-blue-900">Format Instructions</h3>
          <p className="text-blue-800/80 text-sm leading-relaxed">
            Upload the <strong>Indonesian_Food_Recipes.csv</strong> file directly, or a custom CSV with columns:
            Title, Ingredients, Steps, Price, Category, URL.
            <br />
            <strong>Supported categories:</strong> <code className="bg-blue-100/50 px-1 rounded">ayam, ikan, kambing, sapi, tahu, telur, tempe, udang</code>
          </p>
        </div>
      </div>
    </div>
  );
}
