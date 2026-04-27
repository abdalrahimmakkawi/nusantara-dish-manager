// ============================================
// DISH SERVICE
// ============================================
// This service handles all dish-related operations with Supabase.
// It provides CRUD operations for dishes and real-time subscriptions.
//
// TO CHANGE PRICES OR NAMES OF ITEMS:
// 1. Use the updateDish() function (line ~60) to modify existing dishes
// 2. Or edit directly in the database via Supabase Dashboard
// 3. Or use the DishForm component in the web UI to edit items
//
// TO MODIFY: Add more service methods or change the database table name.
// This is a service layer - components don't directly talk to the database, they use this service.

import { supabase } from '../lib/supabase';
import { Dish, DishCategory, OperationType } from '../types';
import { handleSupabaseError } from '../lib/error-handler';

// The name of the database table in Supabase
// TO MODIFY: Change this if you rename the table in Supabase
const TABLE_NAME = 'dishes';

// ============================================
// HELPER: MAP DATABASE ROW TO DISH OBJECT
// ============================================
// Converts database row (snake_case) to TypeScript object (camelCase).
// Supabase uses snake_case for column names, but TypeScript uses camelCase convention.
// TO MODIFY: Update this if you add/remove columns in the database
function mapRowToDish(row: any): Dish {
  return {
    id: row.id,
    dishId: row.dish_id,
    title: row.title,
    titleCleaned: row.title_cleaned,
    category: row.category as DishCategory,
    ingredients: row.ingredients,
    ingredientsCleaned: row.ingredients_cleaned,
    totalIngredients: row.total_ingredients,
    steps: row.steps,
    totalSteps: row.total_steps,
    loves: row.loves,
    sourceUrl: row.source_url,
    photoUrl: row.photo_url,
    price: row.price,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ============================================
// HELPER: MAP DISH OBJECT TO DATABASE ROW
// ============================================
// Converts TypeScript object (camelCase) to database row (snake_case).
// Only includes fields that are actually being updated (partial updates).
// TO MODIFY: Update this if you add/remove columns in the database
function mapDishToRow(dish: Partial<Dish>): any {
  const row: any = {};
  if (dish.dishId !== undefined) row.dish_id = dish.dishId;
  if (dish.title !== undefined) row.title = dish.title;
  if (dish.titleCleaned !== undefined) row.title_cleaned = dish.titleCleaned;
  if (dish.category !== undefined) row.category = dish.category;
  if (dish.ingredients !== undefined) row.ingredients = dish.ingredients;
  if (dish.ingredientsCleaned !== undefined) row.ingredients_cleaned = dish.ingredients_cleaned;
  if (dish.totalIngredients !== undefined) row.total_ingredients = dish.totalIngredients;
  if (dish.steps !== undefined) row.steps = dish.steps;
  if (dish.totalSteps !== undefined) row.total_steps = dish.totalSteps;
  if (dish.loves !== undefined) row.loves = dish.loves;
  if (dish.sourceUrl !== undefined) row.source_url = dish.sourceUrl;
  if (dish.photoUrl !== undefined) row.photo_url = dish.photoUrl;
  if (dish.price !== undefined) row.price = dish.price;
  return row;
}

// ============================================
// DISH SERVICE EXPORT
// ============================================
// This object contains all the methods for dish operations.
// Components import and use these methods to interact with the database.
export const dishService = {
  // ============================================
  // SUBSCRIBE TO DISHES (REAL-TIME)
  // ============================================
  // Sets up a real-time subscription to the user's dishes.
  // When dishes change in the database, the callback is automatically called.
  // Uses Supabase's real-time feature with PostgreSQL change data capture.
  // TO MODIFY: Change the sorting order or add additional filters
  subscribeToDishes(callback: (dishes: Dish[]) => void) {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchAndListen = async () => {
      // Get the currently authenticated user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        callback([]);
        return () => {};
      }

      // Initial fetch - get all dishes for this user, sorted by newest first
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*')
        .eq('user_id', user.id)  // RLS: only get dishes belonging to this user
        .order('created_at', { ascending: false });

      if (error) {
        handleSupabaseError(error, OperationType.LIST, TABLE_NAME);
      }

      callback((data || []).map(mapRowToDish));

      // Real-time subscription - listen for any changes to the dishes table
      channel = supabase
        .channel('dishes-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: TABLE_NAME, filter: `user_id=eq.${user.id}` },
          async () => {
            // When a change occurs, refetch all dishes to get updated data
            const { data: freshData, error: freshError } = await supabase
              .from(TABLE_NAME)
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false });

            if (!freshError) {
              callback((freshData || []).map(mapRowToDish));
            }
          }
        )
        .subscribe();
    };

    fetchAndListen();

    // Return a cleanup function to unsubscribe when component unmounts
    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  },

  // ============================================
  // ADD NEW DISH
  // ============================================
  // Creates a new dish in the database.
  // Automatically adds the user's ID to ensure RLS (Row Level Security).
  // TO MODIFY: Add validation or additional fields before insertion
  async addDish(dish: Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    try {
      // Convert dish object to database row format and add user_id
      const row = { ...mapDishToRow(dish), user_id: user.id };
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .insert(row)
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      handleSupabaseError(error, OperationType.CREATE, TABLE_NAME);
    }
  },

  // ============================================
  // UPDATE EXISTING DISH
  // ============================================
  // Updates an existing dish by its ID.
  // Only updates the fields provided in the updates object (partial update).
  //
  // TEACHER NOTE: This is where price/name changes happen!
  // When a user clicks "Edit" in the web UI and changes a price,
  // this function is called with the new price in the 'updates' object.
  // The function then sends the update to Supabase database.
  // Because of real-time subscription, the UI updates automatically.
  //
  // TO MODIFY: Add validation or permission checks
  async updateDish(id: string, updates: Partial<Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) {
    try {
      const row = mapDishToRow(updates);
      const { error } = await supabase
        .from(TABLE_NAME)
        .update(row)
        .eq('id', id);  // Only update the dish with this ID

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error, OperationType.UPDATE, TABLE_NAME);
    }
  },

  // ============================================
  // DELETE DISH
  // ============================================
  // Deletes a dish from the database by its ID.
  // RLS ensures users can only delete their own dishes.
  // TO MODIFY: Add confirmation or soft delete logic
  async deleteDish(id: string) {
    try {
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('id', id);  // Only delete the dish with this ID

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error, OperationType.DELETE, TABLE_NAME);
    }
  },

  // ============================================
  // IMPORT MULTIPLE DISHES
  // ============================================
  // Batch inserts multiple dishes at once.
  // Used for importing from CSV files or seeding sample data.
  // TO MODIFY: Add batch size limits or progress tracking
  async importDishes(dishes: Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[]) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Convert all dishes to database rows and add user_id to each
    const rows = dishes.map(d => ({ ...mapDishToRow(d), user_id: user.id }));
    const { error } = await supabase
      .from(TABLE_NAME)
      .insert(rows);

    if (error) {
      handleSupabaseError(error, OperationType.WRITE, TABLE_NAME);
    }
  },

  // ============================================
  // SEED SAMPLE DATA
  // ============================================
  // Loads sample Indonesian recipes from masterData.ts and imports them.
  // Used to populate the database with initial data for testing/demo.
  // TO MODIFY: Change the sample data in masterData.ts
  async seedSampleData() {
    const { MASTER_RECIPES } = await import('./masterData');
    return this.importDishes(MASTER_RECIPES);
  }
};
