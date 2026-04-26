export enum DishCategory {
  AYAM = 'ayam',
  IKAN = 'ikan',
  KAMBING = 'kambing',
  SAPI = 'sapi',
  TAHU = 'tahu',
  TELUR = 'telur',
  TEMPE = 'tempe',
  UDANG = 'udang',
}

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

export interface Dish {
  id: string;
  dishId: string;
  title: string;
  titleCleaned: string;
  category: DishCategory;
  ingredients: string;
  ingredientsCleaned: string;
  totalIngredients: number;
  steps: string;
  totalSteps: number;
  loves: number;
  sourceUrl: string;
  photoUrl: string;
  price: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface SupabaseErrorInfo {
  error: string;
  operationType: OperationType;
  table: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}
