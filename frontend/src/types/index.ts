export interface User {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  weight: number;
  goal: 'lose' | 'gain' | 'maintain';
  allergies?: string[];
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  servingSize?: number;
  servingUnit?: string;
}

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  imageUrl?: string;
  items?: FoodItem[];
}

export interface NutritionGoal {
  dailyCalories: number;
  dailyProtein: number;
  dailyCarb: number;
  dailyFat: number;
  goalType: 'lose' | 'gain' | 'maintain';
}

export interface MacroSummary {
  calories: number;
  protein: number;
  carb: number;
  fat: number;
}
