import { supabase } from '../lib/supabase';
import { Dish, DishCategory, OperationType } from '../types';
import { handleSupabaseError } from '../lib/error-handler';

const TABLE_NAME = 'dishes';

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

function mapDishToRow(dish: Partial<Dish>): any {
  const row: any = {};
  if (dish.dishId !== undefined) row.dish_id = dish.dishId;
  if (dish.title !== undefined) row.title = dish.title;
  if (dish.titleCleaned !== undefined) row.title_cleaned = dish.titleCleaned;
  if (dish.category !== undefined) row.category = dish.category;
  if (dish.ingredients !== undefined) row.ingredients = dish.ingredients;
  if (dish.ingredientsCleaned !== undefined) row.ingredients_cleaned = dish.ingredientsCleaned;
  if (dish.totalIngredients !== undefined) row.total_ingredients = dish.totalIngredients;
  if (dish.steps !== undefined) row.steps = dish.steps;
  if (dish.totalSteps !== undefined) row.total_steps = dish.totalSteps;
  if (dish.loves !== undefined) row.loves = dish.loves;
  if (dish.sourceUrl !== undefined) row.source_url = dish.sourceUrl;
  if (dish.photoUrl !== undefined) row.photo_url = dish.photoUrl;
  if (dish.price !== undefined) row.price = dish.price;
  return row;
}

export const dishService = {
  subscribeToDishes(callback: (dishes: Dish[]) => void) {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchAndListen = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        callback([]);
        return () => {};
      }

      // Initial fetch
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        handleSupabaseError(error, OperationType.LIST, TABLE_NAME);
      }

      callback((data || []).map(mapRowToDish));

      // Realtime subscription
      channel = supabase
        .channel('dishes-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: TABLE_NAME, filter: `user_id=eq.${user.id}` },
          async () => {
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

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  },

  async addDish(dish: Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    try {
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

  async updateDish(id: string, updates: Partial<Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) {
    try {
      const row = mapDishToRow(updates);
      const { error } = await supabase
        .from(TABLE_NAME)
        .update(row)
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error, OperationType.UPDATE, TABLE_NAME);
    }
  },

  async deleteDish(id: string) {
    try {
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      handleSupabaseError(error, OperationType.DELETE, TABLE_NAME);
    }
  },

  async importDishes(dishes: Omit<Dish, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[]) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const rows = dishes.map(d => ({ ...mapDishToRow(d), user_id: user.id }));
    const { error } = await supabase
      .from(TABLE_NAME)
      .insert(rows);

    if (error) {
      handleSupabaseError(error, OperationType.WRITE, TABLE_NAME);
    }
  },

  async seedSampleData() {
    const { MASTER_RECIPES } = await import('./masterData');
    return this.importDishes(MASTER_RECIPES);
  }
};
