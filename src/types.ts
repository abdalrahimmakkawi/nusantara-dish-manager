// ============================================
// TYPE DEFINITIONS
// ============================================
// This file defines all TypeScript types and interfaces used throughout the application.
// TypeScript provides type safety - it catches errors at compile time before the code runs.

// ============================================
// DISH CATEGORY ENUM
// ============================================
// These are the 8 Indonesian food categories from the CSV data file.
// Enums restrict values to specific options, preventing invalid data.
// TO MODIFY: Add more categories here if you want to expand the food types
export enum DishCategory {
  AYAM = 'ayam',      // Chicken dishes
  IKAN = 'ikan',      // Fish dishes
  KAMBING = 'kambing', // Goat dishes
  SAPI = 'sapi',      // Beef dishes
  TAHU = 'tahu',      // Tofu dishes
  TELUR = 'telur',    // Egg dishes
  TEMPE = 'tempe',    // Tempeh dishes
  UDANG = 'udang',    // Shrimp dishes
}

// ============================================
// CATEGORY LABELS FOR UI DISPLAY
// ============================================
// This maps the enum values to user-friendly labels with English translations.
// Used in the UI to show readable category names instead of the enum codes.
// TO MODIFY: Update labels if you change the enum values or want different display text
export const DISH_CATEGORY_LABELS: Record<DishCategory, string> = {
  [DishCategory.AYAM]: 'Ayam (Chicken)',
  [DishCategory.IKAN]: 'Ikan (Fish)',
  [DishCategory.KAMBING]: 'Kambing (Goat)',
  [DishCategory.SAPI]: 'Sapi (Beef)',
  [DishCategory.TAHU]: 'Tahu (Tofu)',
  [DishCategory.TELUR]: 'Telur (Egg)',
  [DishCategory.TEMPE]: 'Tempe (Tempeh)',
  [DishCategory.UDANG]: 'Udang (Shrimp)',
};

// ============================================
// DISH INTERFACE
// ============================================
// This defines the structure of a Dish object - what properties it must have.
// It matches the Supabase database table structure (column names are snake_case in DB, camelCase here).
// TO MODIFY: Add or remove fields here if you change the database schema
export interface Dish {
  id: string;              // Primary key from Supabase (UUID)
  dishId: string;          // Custom dish ID (e.g., "R001")
  title: string;           // Dish name (e.g., "Rendang Sapi")
  titleCleaned: string;    // Lowercase title for search
  category: DishCategory;  // Food category (from enum above)
  ingredients: string;     // Raw ingredients text (with "--" separators)
  ingredientsCleaned: string; // Cleaned ingredients (comma-separated)
  totalIngredients: number; // Count of ingredients
  steps: string;           // Cooking instructions/recipe steps
  totalSteps: number;      // Count of cooking steps
  loves: number;           // Number of likes from source
  sourceUrl: string;       // URL to original recipe (e.g., Cookpad)
  photoUrl: string;        // URL to dish image
  price: number;           // Price in Indonesian Rupiah (IDR)
  userId: string;          // ID of user who owns this dish (for RLS)
  createdAt: string;       // ISO timestamp when dish was created
  updatedAt: string;       // ISO timestamp when dish was last updated
}

// ============================================
// OPERATION TYPE ENUM
// ============================================
// Used for error tracking - identifies what type of database operation failed.
// Helps with debugging and logging.
export enum OperationType {
  CREATE = 'create',  // Insert operation
  UPDATE = 'update',  // Update operation
  DELETE = 'delete',  // Delete operation
  LIST = 'list',      // Read multiple rows
  GET = 'get',        // Read single row
  WRITE = 'write',    // General write operation
}

// ============================================
// ERROR INFO INTERFACE
// ============================================
// Structure for error information when database operations fail.
// Includes the error message, operation type, table name, and user auth info.
// TO MODIFY: Add more fields if you need additional error context
export interface SupabaseErrorInfo {
  error: string;                    // Error message
  operationType: OperationType;     // What operation was being performed
  table: string | null;            // Which table was being accessed
  authInfo: {                       // User authentication context
    userId?: string | null;
    email?: string | null;
  }
}
